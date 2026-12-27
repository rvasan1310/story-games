/** Understands the five fields of a cron line: minute, hour, day, month, weekday. */

const LIMITS = [
  ['minute', 0, 59],
  ['hour', 0, 23],
  ['day', 1, 31],
  ['month', 1, 12],
  ['weekday', 0, 7],
] as const;

export interface Job {
  fields: string[];
  command: string;
}

/** Reads '0 3 * * * /base/check.sh'. Returns the job, or a message about what is wrong. */
export function readJob(line: string): Job | string {
  const words = line.trim().split(/\s+/);
  if (words.length < 6)
    return `It needs five fields and then a command. This has ${Math.min(5, words.length)} before the command.`;
  const fields = words.slice(0, 5);
  for (const [i, field] of fields.entries()) {
    const [name, low, high] = LIMITS[i];
    const m = field.match(/^(?:\*(?:\/(\d+))?|(\d+)(?:-(\d+))?(?:,\d+)*)$/);
    if (!m) return `The ${name} field says "${field}", and cron does not know what that means.`;
    for (const n of (field.match(/\d+/g) || []).map(Number))
      if (n > high || (!m[1] && n < low) || (m[1] && n === 0))
        return `The ${name} field says "${field}", but ${name === 'hour' ? 'an' : 'a'} ${name} goes from ${low} to ${high}.`;
  }
  return { fields, command: words.slice(5).join(' ') };
}

const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
const two = (text: string) => text.padStart(2, '0');

/** Says in words when a job runs. Good enough for the lines people write in this story. */
export function when({ fields: [minute, hour, day, month, weekday] }: Job): string {
  const plain = (field: string) => /^\d+$/.test(field);
  const step = minute.match(/^\*\/(\d+)$/)?.[1];
  let text: string;
  if (step && hour === '*') text = `every ${step} minutes`;
  else if (minute === '*' && hour === '*') text = 'every single minute';
  else if (minute === '*') text = `every minute, while the hour is ${hour}`;
  else if (plain(minute) && hour === '*') text = `every hour, at ${two(minute)} minutes past`;
  else if (plain(minute) && plain(hour)) text = `at ${two(hour)}:${two(minute)}`;
  else text = `when the minute is ${minute} and the hour is ${hour}`;
  if (weekday !== '*') text += `, on ${plain(weekday) ? DAYS[+weekday] : `weekday ${weekday}`}`;
  if (day !== '*') text += `, on day ${day} of the month`;
  if (month !== '*') text += `, in month ${month}`;
  if (weekday === '*' && day === '*' && month === '*' && /^at/.test(text)) text += ', every day';
  return text;
}
