/**
 * The zoo's SIEM: every log in one place, and a search language to ask it questions.
 *
 * The language is Splunk's, and `splunk search` is a real command. This is a small part of it:
 *   index=zoo source=signin action=failure | stats count by src | sort - count | head 5
 * tests/unit/inspector.test.ts checks what it finds.
 */
import { emit, fail } from '../../engine/shell';
import { state } from '../../engine/state';

/** The computer that the attacker uses. */
export const STRANGER = '198.51.100.140';
type Event = Record<string, string>;

const clock = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

/** Everything that was written down between midnight and six on Thursday. No real chance: it is always the same. */
export const events: Event[] = (() => {
  const all: [number, Event][] = [];
  const add = (minute: number, event: Event) => all.push([minute, event]);
  // A quiet night: gadgets that talk to the alarm, guards who open doors, and emails.
  for (let i = 0; i < 720; i++)
    add(i >> 1, {
      source: 'firewall',
      src: '10.0.30.52',
      dest: '10.0.40.20',
      port: '1883',
      action: 'allowed',
    });
  for (let i = 0; i < 96; i++)
    add((i * 37) % 360, {
      source: 'door',
      user: ['bruno', 'mina'][i % 2],
      door: ['east', 'otters', 'kitchen', 'back'][i % 4],
      action: 'opened',
    });
  for (let i = 0; i < 41; i++)
    add((i * 53) % 360, {
      source: 'mail',
      user: ['office', 'vet', 'shop'][i % 3],
      action: 'received',
    });
  for (const [minute, user, ip, action] of [
    [12, 'bruno', '10.0.20.11', 'failure'],
    [13, 'bruno', '10.0.20.11', 'failure'],
    [14, 'bruno', '10.0.20.11', 'success'],
    [31, 'mina', '10.0.20.17', 'failure'],
    [31, 'mina', '10.0.20.17', 'success'],
    [338, 'priya', '10.0.20.4', 'success'],
  ] as [number, string, string, string][])
    add(minute, { source: 'signin', user, src: ip, action });
  // The attack. One password, tried once on everybody.
  const staff =
    'office finch tess vet shop priya bruno mina kitchen garden parking press intern'.split(' ');
  staff.forEach((user, i) =>
    add(268 + (i >> 1), { source: 'signin', user, src: STRANGER, action: 'failure' }),
  );
  add(275, { source: 'signin', user: 'director', src: STRANGER, action: 'success' });
  for (const minute of [276, 279, 283, 288, 294, 299])
    add(minute, { source: 'phone', user: 'director', action: 'denied' });
  add(302, { source: 'phone', user: 'director', action: 'approved' });
  add(306, {
    source: 'mail',
    user: 'director',
    action: 'new_rule',
    forward_to: 'neil@fenwick-transfers.example',
  });
  for (const [minute, dest, port] of [
    [309, '10.0.40.10', '443'],
    [309, '10.0.40.30', '5432'],
    [310, '10.0.40.10', '443'],
  ] as [number, string, string][])
    add(minute, { source: 'firewall', user: 'director', dest, port, action: 'blocked' });
  // The newest first, the way Splunk shows them.
  return all
    .map(([minute, event], i) => ({ minute, i, event: { time: clock(minute), ...event } }))
    .sort((a, b) => b.minute - a.minute || b.i - a.i)
    .map(({ event }) => event);
})();

const line = ({ time, ...event }: Event) =>
  `${time} ${Object.entries(event)
    .map(([name, value]) => `${name}=${value}`)
    .join(' ')}`;
const FIELDS = ['time', 'source', 'user', 'src', 'dest', 'port', 'door', 'action', 'forward_to'];
const known = (name: string, names = FIELDS) => {
  if (!names.includes(name))
    fail(
      `Error in 'search' command: there is no field called '${name}'.`,
      `You can use: ${names.map((field) => `<code>${field}</code>`).join(', ')}.`,
    );
  return name;
};

/** The first part of a search: which events to look at. */
function pick(text: string): Event[] {
  const words = text.match(/(?:[^\s"]|"[^"]*")+/g) || [];
  if (words[0] === 'search') words.shift();
  if (!words.some((word) => word === 'index=zoo' || word === 'index=*'))
    fail(
      'No results found.',
      'Say where to look. All the logs are in <code>index=zoo</code>, so every search starts with that.',
    );
  return events.filter((event) =>
    words.every((word) => {
      const [, name, how, wanted] = word.match(/^(\w+)(!?=)(.*)$/) || [];
      if (!name) {
        if (/^(AND|\*)$/.test(word)) return true;
        return line(event).toLowerCase().includes(word.replace(/"/g, '').toLowerCase());
      }
      if (name === 'index') return true;
      const value = wanted.replace(/"/g, '').toLowerCase();
      const pattern = new RegExp(
        `^${value.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`,
      );
      return pattern.test(event[known(name)] || '') === (how === '=');
    }),
  );
}

/** stats count by user, or stats dc(user) as users by src */
function stats(rows: Event[], text: string): Event[] {
  const [, what, field, , name, by] =
    text.match(/^(count|dc|values)(?:\((\w+)\))?( as (\w+))?(?: by (\w+))?$/i) || [];
  if (!what)
    fail(
      "Error in 'stats' command.",
      'Two ways to use it here: <code>stats count by user</code> counts events, and <code>stats dc(user) by src</code> counts <b>different</b> users.',
    );
  if (what !== 'count' && !field)
    fail(`Error in 'stats' command: ${what} needs a field.`, 'For example: <code>dc(user)</code>');
  if (field) known(field);
  if (by) known(by);
  const groups = new Map<string, Event[]>();
  for (const row of rows) {
    if (by && row[by] === undefined) continue;
    const key = by ? row[by] : '';
    groups.set(key, [...(groups.get(key) || []), row]);
  }
  const column = name || (field ? `${what}(${field})` : 'count');
  return [...groups]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, members]) => {
      const values = [...new Set(members.map((row) => row[field]).filter(Boolean))].sort();
      const result =
        what === 'dc' ? values.length : what === 'values' ? values.join(' ') : members.length;
      return { ...(by ? { [by]: key } : {}), [column]: String(result) };
    });
}

const compare = (a: string, b: string) =>
  isNaN(+a) || isNaN(+b) ? (a < b ? -1 : a > b ? 1 : 0) : +a - +b;

/** Runs a whole search, and says whether the result is a table or a list of events. */
export function search(query: string): { rows: Event[]; table: boolean; steps: string[] } {
  const [first, ...steps] = query.split('|').map((part) => part.trim());
  let rows = pick(first);
  let table = false;
  for (const step of steps) {
    const [name, ...rest] = step.split(/\s+/);
    const text = rest.join(' ');
    const columns = Object.keys(rows[0] || {});
    if (name === 'stats') {
      rows = stats(rows, text);
      table = true;
    } else if (name === 'sort') {
      const [, minus, field] = text.match(/^([-+]?)\s*(\S+)$/) || [];
      if (!field) fail("Error in 'sort' command.", 'The biggest first: <code>sort - count</code>');
      if (rows.length) known(field, columns);
      rows = [...rows].sort((a, b) => compare(a[field], b[field]) * (minus === '-' ? -1 : 1));
    } else if (name === 'head') rows = rows.slice(0, +text || 10);
    else if (name === 'where') {
      const [, field, sign, value] =
        text.match(/^'?([\w()]+?)'?\s*(>=|<=|!=|==?|>|<)\s*"?([^"]+)"?$/) || [];
      if (!field) fail("Error in 'where' command.", 'For example: <code>where users > 5</code>');
      if (rows.length) known(field, columns);
      if (/\(/.test(field) && !text.startsWith("'"))
        fail(
          "Error in 'where' command: the 'dc' function is unsupported or undefined.",
          'Give the column a simple name first: <code>stats dc(user) as users by src</code>',
        );
      rows = rows.filter((row) => {
        const order = compare(row[field], value);
        return (
          (sign.includes('>') && order > 0) ||
          (sign.includes('<') && order < 0) ||
          (/^(>=|<=|==?)$/.test(sign) && order === 0) ||
          (sign === '!=' && order !== 0)
        );
      });
    } else
      fail(
        `Unknown search command '${name || ''}'.`,
        'After a <code>|</code>, use <code>stats</code>, <code>sort</code>, <code>where</code> or <code>head</code>.',
      );
  }
  return { rows, table, steps };
}

const SHOWN = 12;

export function splunk([command, ...rest]: string[]): string {
  if (command !== 'search')
    fail(
      `Command error: '${command || ''}' is not a valid command.`,
      'Every question starts the same way: <code>splunk search "index=zoo"</code>',
    );
  if (!rest.length)
    fail(
      'An argument is missing.',
      'What should it look for? <code>splunk search "index=zoo"</code>',
    );
  const { rows, table, steps } = search(rest.join(' '));
  state.searched = { rows, table, query: rest.join(' ') };
  emit('search', { rows, table, steps, first: rest.join(' ').split('|')[0].trim() });
  if (!rows.length) {
    state.tips.push('Nothing matches. Check the spelling of every value. Small letters count.');
    return 'No results found.';
  }
  if (!table) {
    if (rows.length > SHOWN)
      state.tips.push(
        `<b>${rows.length} events.</b> These are only the newest ${SHOWN}. Ask a smaller question.`,
      );
    return rows.slice(0, SHOWN).map(line).join('\n');
  }
  const names = Object.keys(rows[0]);
  const widths = names.map((name) =>
    Math.max(name.length, ...rows.map((row) => String(row[name]).length)),
  );
  const show = (cells: string[]) =>
    cells
      .map((cell, i) => cell.padEnd(widths[i]))
      .join('  ')
      .trimEnd();
  return [
    show(names),
    show(widths.map((width) => '-'.repeat(width))),
    ...rows.map((row) => show(names.map((name) => row[name]))),
  ].join('\n');
}

/** The player forgot the quotes, so the terminal cut the search in two at the | sign. */
export const unquoted = (name: string) => () =>
  fail(
    `${name}: command not found`,
    'The <code>|</code> has to stay <b>inside</b> the search. Put quotes around all of it: <code>splunk search "index=zoo | stats count by user"</code>',
  );
