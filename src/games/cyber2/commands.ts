/**
 * The extra commands of the night shift.
 *
 * cut, uniq and sort copy the real Linux ones, and tests/unit/night-shift.test.ts compares them.
 * `alerts`, `close`, `raise` and `restore` belong to the zoo's own (made up) alarm system.
 */
import { fail, find } from '../../engine/shell';
import { state } from '../../engine/state';

/** Splits options from file names. `takes` lists the options that are followed by a value. */
function options(args: string[], takes: string) {
  const flags: Record<string, string> = {};
  const files: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!/^-[a-z]/.test(arg)) {
      files.push(arg);
      continue;
    }
    for (let j = 1; j < arg.length; j++) {
      if (!takes.includes(arg[j])) flags[arg[j]] = '';
      else {
        flags[arg[j]] = arg.slice(j + 1) || args[++i] || '';
        break;
      }
    }
  }
  return { flags, files };
}

/** The text of the files, or whatever came through the pipe. */
function read(command: string, files: string[], piped?: string): string {
  if (!files.length) {
    if (piped == null)
      fail(
        `${command}: missing file name`,
        `Tell it which file, like <code>${command} signin.log</code>`,
      );
    return piped!;
  }
  return files
    .map((path) => {
      const found = find(path);
      if (found.err)
        fail(`${command}: ${path}: ${found.err}`, 'Check the name with <code>ls</code>.');
      if (found.n.d) fail(`${command}: ${path}: Is a directory`, 'That is a folder.');
      state.events.push(['read', { file: found.parts.at(-1) }]);
      return found.n.t;
    })
    .join('\n');
}

const byCode = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export const textTools: Record<string, (args: string[], piped?: string) => string> = {
  cut(args, piped) {
    const { flags, files } = options(args, 'df');
    const column = parseInt(flags.f);
    if (!(column > 0))
      fail(
        'cut: you must say which column',
        'For example: <code>cut -d " " -f 4 signin.log</code> gives column 4, when a space separates the columns.',
      );
    const between = 'd' in flags ? flags.d : '\t';
    if (between.length !== 1)
      fail('cut: the separator must be one character', 'For a space, write <code>-d " "</code>.');
    return read('cut', files, piped)
      .split('\n')
      .map((line) => (line.includes(between) ? (line.split(between)[column - 1] ?? '') : line))
      .join('\n');
  },
  uniq(args, piped) {
    const { flags, files } = options(args, '');
    const groups: [string, number][] = [];
    for (const line of read('uniq', files, piped).split('\n')) {
      const last = groups.at(-1);
      if (last?.[0] === line) last[1]++;
      else groups.push([line, 1]);
    }
    if (new Set(groups.map(([line]) => line)).size < groups.length)
      state.tips.push(
        '<code>uniq</code> only joins lines that are next to each other, so some of these appear twice. Put <code>sort</code> in front of it.',
      );
    return groups
      .map(([line, count]) => ('c' in flags ? `${String(count).padStart(7)} ${line}` : line))
      .join('\n');
  },
  sort(args, piped) {
    const { flags, files } = options(args, 'k');
    const column = 'k' in flags ? parseInt(flags.k) : 0;
    if ('k' in flags && !(column > 0))
      fail('sort: -k needs a column number', 'For example: <code>sort -n -k 4 outgoing.log</code>');
    /** Like the real sort, a key runs from its column to the end of the line. */
    const key = (line: string) =>
      column ? (line.match(/\s*\S+/g) || []).slice(column - 1).join('') : line;
    const number = (line: string) => parseFloat(key(line)) || 0;
    const compare = (a: string, b: string) =>
      ('n' in flags ? number(a) - number(b) : byCode(key(a), key(b))) || byCode(a, b);
    const lines = read('sort', files, piped).split('\n').sort(compare);
    return ('r' in flags ? lines.reverse() : lines).join('\n');
  },
};

/** Alerts that today's notes explain. */
const INNOCENT: Record<string, string> = {
  '1': 'the new incubator',
  '3': 'the bat camera',
  '4': 'the nightly backup',
};

const alertNumber = (command: string, [n]: string[]) => {
  if (!state.queue) fail(`${command}: there is nothing in the queue right now`);
  if (!Object.hasOwn(state.queue, n || ''))
    fail(
      `${command}: which alert?`,
      `Give it a number from 1 to 4, like <code>${command} 1</code>`,
    );
  if (state.queue[n] !== 'new') fail(`${command}: alert ${n} is already ${state.queue[n]}`);
  return n;
};

export const alarmTools: Record<string, (args: string[]) => string> = {
  close(args) {
    const n = alertNumber('close', args);
    if (!INNOCENT[n])
      fail(
        'You stop yourself.',
        'Nothing in the notes explains number 2. If you cannot explain an alert, you do not get to close it.',
      );
    if (!state.flags.changes)
      fail(
        'You stop yourself.',
        'You might be right, but you would be guessing. Look for a reason first: <code>cat changes.txt</code>',
      );
    state.queue[n] = 'closed';
    return `Alert ${n} closed. Reason: ${INNOCENT[n]}.`;
  },
  raise(args) {
    const n = alertNumber('raise', args);
    if (INNOCENT[n])
      fail(
        'You stop yourself.',
        'You would be waking Priya for nothing. Look for that one in <code>changes.txt</code>.',
      );
    if (!state.flags.staff)
      fail('You stop yourself.', 'Know the facts before you wake somebody up. Where is Finch?');
    state.queue[n] = 'raised';
    return `Alert ${n} raised. Priya's phone is ringing.`;
  },
  restore([name]) {
    const found = name ? find(name) : { err: 'which backup?' };
    if (found.err)
      fail(
        `restore: ${name || ''}${name ? ': ' : ''}${found.err}`,
        'Give it a backup, like <code>restore zoo-12-18.img</code>. <code>ls</code> shows them.',
      );
    const day = found.parts.at(-1).match(/^zoo-(12-\d\d)\.img$/)?.[1];
    if (!day) fail(`restore: ${name}: not a backup`, 'The backups end in <code>.img</code>.');
    state.restored = day;
    return `Rebuilding every system as it was on ${day}... done.`;
  },
  ufw(args) {
    const [action, way, to, address] = args;
    if (action !== 'deny' || way !== 'out' || to !== 'to' || !address)
      fail(
        'ERROR: Invalid syntax',
        'This time you are stopping traffic on its way <b>out</b>: <code>ufw deny out to 198.51.100.23</code>',
      );
    if (!/^\d+(\.\d+){3}$/.test(address))
      fail('ERROR: Bad destination address', 'It needs an address made of four numbers.');
    if (address === '192.0.2.10')
      fail('You stop yourself just in time.', 'That is where the backups go. You will want those.');
    state.blocked.push(address);
    return 'Rule added';
  },
};
