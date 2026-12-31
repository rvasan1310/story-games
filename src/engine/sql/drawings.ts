/** Shows what each part of a query does, with the real number of rows after every step. */
import type { Database } from 'sql.js';
import { query, statements, type Table } from '.';
import { escapeHtml } from '../text';

const PARTS = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'];
const SETS = /^(union all|union|except|intersect)$/i;

/** Cuts SQL into pieces: texts in quotes, whole ( ), and everything else. ( ) and quotes stay together. */
function tokens(sql: string): string[] {
  const out: string[] = [];
  let depth = 0;
  for (const piece of sql.split(/('(?:[^']|'')*'|[()])/)) {
    if (piece === ')') depth--;
    if (depth > 0 || piece === ')') out[out.length - 1] += piece;
    else out.push(piece);
    if (piece === '(') depth++;
  }
  return out;
}
const clean = (sql: string) => sql.trim().replace(/;\s*$/, '').replace(/\s+/g, ' ');
/** Cuts at these words, but only outside of ( ) and quotes. */
const cutAt = (sql: string, words: RegExp) =>
  tokens(sql).reduce<string[]>(
    (all, piece) => {
      if (/^['(]/.test(piece)) all[all.length - 1] += piece;
      else {
        const [first, ...more] = piece.split(words);
        all[all.length - 1] += first;
        all.push(...more);
      }
      return all;
    },
    [''],
  );

/** Cuts "SELECT a FROM b WHERE c" into { SELECT: 'a', FROM: 'b', WHERE: 'c' }. */
export function clauses(sql: string): Record<string, string> {
  const found: Record<string, string> = {};
  let part = '';
  for (const piece of cutAt(
    clean(sql),
    /\b(select|from|where|group by|having|order by|limit)\b/i,
  )) {
    if (PARTS.includes(piece.toUpperCase())) part = piece.toUpperCase();
    else if (part) found[part] = (found[part] || '') + piece;
  }
  return Object.fromEntries(Object.entries(found).map(([name, value]) => [name, value.trim()]));
}

/** "WITH a AS (...), b AS (...) SELECT ..." into the small tables, and the question after them. */
export function smallTables(sql: string): {
  tables: [name: string, inside: string][];
  rest: string;
} {
  const text = clean(sql);
  if (!/^with\b/i.test(text)) return { tables: [], rest: text };
  const tables: [string, string][] = [];
  const pieces = tokens(text);
  let at = 0;
  let name = pieces[0].replace(/^with\b/i, '');
  for (; at < pieces.length; at++) {
    const inside = pieces[at + 1];
    const named = name.match(/^[\s,]*(\w+)\s+as\s*$/i);
    if (!named || !inside?.startsWith('(')) break;
    tables.push([named[1], inside.slice(1, -1)]);
    at++;
    name = pieces[at + 1] ?? '';
    if (!/^\s*,/.test(name))
      return {
        tables,
        rest: pieces
          .slice(at + 1)
          .join('')
          .trim(),
      };
  }
  return { tables: [], rest: text };
}

const rowsText = (n: number) => `${n} row${n === 1 ? '' : 's'}`;
const short = (text: string, most = 46) =>
  escapeHtml(text.length > most ? text.slice(0, most - 3) + '...' : text);
const line = (piece: string, means: string, i: number) =>
  `<span class="node arrives" style="--i:${i / 2}">${escapeHtml(piece)}</span><small>${means}</small>`;
const DONE: Record<string, string> = {
  'UNION ALL': 'puts both lists under each other',
  UNION: 'puts both lists under each other, and shows everything only once',
  EXCEPT: 'takes away everything that is in the second list too',
  INTERSECT: 'keeps only what is in both lists',
};

/** What the rules of a column mean. */
const RULES: [RegExp, string][] = [
  [/\bprimary key\b/i, 'the number that every row is found by, never twice'],
  [/\bnot null\b/i, 'may not be empty'],
  [/\bunique\b/i, 'never the same twice'],
  [/\bdefault\s+('[^']*'|[\w.]+)/i, 'if you say nothing: '],
  [/\breferences\s+(\w+)/i, 'has to be a row in '],
  [/\bcheck\s*\((.*)\)/i, 'only if '],
];
function rules(column: string): string {
  const kind = /\bint/i.test(column)
    ? 'a number'
    : /\b(text|char|varchar)/i.test(column)
      ? 'a text'
      : '';
  const found = RULES.map(([rule, says]) => {
    const match = column.match(rule);
    return match && says + (match[1] ? escapeHtml(match[1]) : '');
  });
  return [kind, ...found].filter(Boolean).join(', ') || 'a rule for the table';
}
/** Everything that builds, instead of asking. */
function drawBuild(one: string): string[][] | undefined {
  const text = clean(one);
  const name = (rest: string) =>
    text.match(new RegExp(`${rest}\\s+(?:if not exists\\s+)?(\\w+)`, 'i'))?.[1] || '';
  if (/^begin\b/i.test(text)) return [['BEGIN', 'from here on, nothing is final']];
  if (/^(commit|end)\b/i.test(text))
    return [['COMMIT', 'now everything since BEGIN counts, all at once']];
  if (/^rollback\b/i.test(text)) return [['ROLLBACK', 'everything since BEGIN never happened']];
  if (/^create table/i.test(text)) {
    const inside =
      tokens(text)
        .find((piece) => piece[0] === '(')
        ?.slice(1, -1) || '';
    const columns = cutAt(inside, /,/)
      .map((column) => column.trim())
      .filter(Boolean);
    return [
      ['CREATE TABLE', `a new table, <b>${name('table')}</b>, with nothing in it yet`],
      ...columns.map((column) => [column.split(' ')[0], rules(column.slice(column.indexOf(' ')))]),
    ];
  }
  if (/^alter table/i.test(text)) {
    const column = text.replace(/^.*?\badd\s+(column\s+)?/i, '');
    return [
      ['ALTER TABLE', `changes <b>${name('table')}</b> itself. The rows stay`],
      [column.split(' ')[0], `a new column: ${rules(column.slice(column.indexOf(' ')))}`],
    ];
  }
  if (/^create (unique )?index/i.test(text))
    return [
      [
        /unique/i.test(text) ? 'CREATE UNIQUE INDEX' : 'CREATE INDEX',
        `a sorted list, like at the end of a book: <b>${name('index')}</b>`,
      ],
      ['ON', escapeHtml(text.replace(/^.*?\bon\s+/i, ''))],
      ...(/unique/i.test(text) ? [['UNIQUE', 'and nothing may be in it twice']] : []),
    ];
  if (/^create view/i.test(text))
    return [
      [
        'CREATE VIEW',
        `gives a question the name <b>${name('view')}</b>. It has no rows of its own`,
      ],
      ['AS', short(text.replace(/^.*?\bas\s+/i, ''), 80)],
    ];
}

export function drawQuery(
  db: Database,
  sql: string,
  result: Table,
  open = false,
): [string, string] | undefined {
  const all = statements(sql);
  const built = all.map(drawBuild);
  if (built.some(Boolean)) {
    const steps = all.flatMap(
      (one, i) =>
        built[i] || [
          [one.split(/\s/)[0].toUpperCase(), short(clean(one).replace(/^\w+\s*/, ''), 60)],
        ],
    );
    const control = all.some((one) => /^(begin|commit|end|rollback)\b/i.test(one));
    return [
      !control
        ? 'This does not ask. It <b>builds</b>, and it stays.'
        : open
          ? 'You are <b>in the middle</b> of it. Nobody else sees this yet.'
          : 'All of it, or nothing. There is <b>no half</b>.',
      `<div class="pieces">${steps.map(([piece, means], i) => line(piece, means, i)).join('')}</div>`,
    ];
  }
  const plan = sql.match(/^\s*explain query plan\s+([\s\S]*)/i);
  if (plan) {
    const how = String(result.rows[0]?.at(-1) ?? '');
    const scan = /^SCAN/.test(how);
    return [
      `This does not run the question. It says <b>how</b> the database would do it.`,
      `<div class="pieces">${line(how.split(' ')[0], scan ? 'reads <b>every</b> row, from the first to the last' : 'goes <b>straight there</b>', 0)}${/INDEX (\w+)/.test(how) ? line('INDEX', `with the help of <b>${how.match(/INDEX (\w+)/)![1]}</b>`, 1) : line('INDEX', 'there is none that helps', 1)}</div>`,
    ];
  }
  const changed = sql.trim().match(/^(insert|update|delete)\s+(?:into\s+|from\s+)?(\w+)/i);
  if (changed) {
    const says: Record<string, string> = {
      insert: 'adds a new row to',
      update: 'changes rows in',
      delete: 'takes rows out of',
    };
    const where = sql
      .match(/\bwhere\b([\s\S]*)/i)?.[1]
      .replace(/;\s*$/, '')
      .trim();
    const kind = changed[1].toLowerCase();
    return [
      open
        ? 'This <b>changes</b> the rows. But it began with BEGIN, so you can still go back.'
        : 'This does not ask. It <b>changes</b> the rows, and there is no undo.',
      `<div class="pieces">${[
        line(changed[1].toUpperCase(), `${says[kind]} <b>${escapeHtml(changed[2])}</b>`, 0),
        kind !== 'insert'
          ? line(
              'WHERE',
              where ? `only where ${escapeHtml(where)}` : '<b>no WHERE: every row!</b>',
              1,
            )
          : '',
      ].join('')}</div>`,
    ];
  }
  if (!/^\s*(select|with)\b/i.test(sql)) return;
  const { tables, rest } = smallTables(sql);
  // Every count needs the small tables in front of it.
  const before = tables.length
    ? `WITH ${tables.map(([name, inside]) => `${name} AS (${inside})`).join(', ')} `
    : '';
  // Counting runs the question again, so nothing is counted twice. On a big table that takes time.
  const counted = new Map<string, number>();
  const count = (text: string) => {
    const key = clean(text).replace(/^select \* from/i, 'SELECT 1 FROM');
    if (!counted.has(key))
      counted.set(key, Number(query(db, `${before}SELECT COUNT(*) FROM (${text})`).rows[0][0]));
    return counted.get(key)!;
  };
  const steps: string[] = [];
  const add = (piece: string, means: string) => steps.push(line(piece, means, steps.length));
  const answer = `The answer has <b>${rowsText(result.rows.length)}</b>.`;
  const pieces = () => `<div class="pieces">${steps.join('')}</div>`;
  try {
    for (const [name] of tables)
      add(
        'WITH',
        `makes a small table, <b>${escapeHtml(name)}</b>: ${rowsText(count(`SELECT * FROM ${name}`))}`,
      );

    // Two lists that become one.
    const lists = cutAt(rest, /\b(union all|union|except|intersect)\b/i);
    if (lists.length > 2) {
      lists.forEach((list, i) => {
        if (SETS.test(list)) return add(list.toUpperCase(), DONE[list.toUpperCase()]);
        // ORDER BY at the end belongs to all of them.
        const { SELECT, FROM, 'ORDER BY': sorted } = clauses(list);
        const own = sorted && i ? list.replace(/\border by\b[^()]*$/i, '') : list;
        add(
          i ? 'the other list' : 'one list',
          `${short(`${SELECT}${FROM ? `, ${FROM}` : ''}`)}: ${rowsText(count(own))}`,
        );
      });
      return [`Two questions, and <b>one</b> answer. ${answer}`, pieces()];
    }

    const part = clauses(rest);
    if (!part.FROM) return;
    /** A question inside of ( ) is answered first. If it needs the row outside, it is asked for every row. */
    const inside = (text: string) => {
      for (const piece of tokens(text)) {
        const question = piece.match(/^\((\s*select\b[\s\S]*)\)$/i)?.[1];
        if (!question) continue;
        let found: Table | undefined;
        try {
          found = query(db, before + question);
        } catch {
          // It talks about a table that is only outside.
        }
        if (!found) add('( )', 'is asked again for <b>every row</b>');
        else if (found.rows.length === 1 && found.columns.length === 1)
          add('( )', `is answered first: <b>${short(String(found.rows[0][0]))}</b>`);
        else add('( )', `is answered first: a list of ${rowsText(found.rows.length)}`);
      }
    };
    const joining = cutAt(part.FROM, /\b(?=(?:left |inner )join\b|(?<!left |inner )join\b)/i);
    const [first, ...joins] = joining;
    const small = first.trim().match(/^\((\s*select\b[\s\S]*)\)(.*)$/i);
    let so = `SELECT 1 FROM ${part.FROM}`;
    if (small)
      add('( )', `is answered first, and becomes a small table: ${rowsText(count(small[1]))}`);
    add(
      'FROM',
      `${small ? 'that small table' : `${short(first.trim())}: ${rowsText(count(`SELECT 1 FROM ${first}`))}`}`,
    );
    if (joins.length)
      add(
        joins.some((join) => /^left/i.test(join)) ? 'LEFT JOIN' : 'JOIN',
        `each one with its row in ${short(joins.map((join) => join.replace(/^.*?join /i, '').split(' ')[0]).join(', '))}: ${rowsText(count(so))}`,
      );
    if (part.WHERE) {
      inside(part.WHERE);
      so += ` WHERE ${part.WHERE}`;
      // If nothing comes after WHERE, these are the rows of the answer, and we have them already.
      const last =
        !part['GROUP BY'] &&
        !part.LIMIT &&
        !/^distinct\b|\b(count|sum|avg|min|max|total|group_concat)\s*\(/i.test(part.SELECT);
      if (last) counted.set(clean(so), result.rows.length);
      add('WHERE', `only where ${short(part.WHERE)}: ${rowsText(count(so))}`);
    }
    if (part['GROUP BY']) {
      so += ` GROUP BY ${part['GROUP BY']}`;
      // The name after AS belongs to SELECT, and is not known here yet.
      const piles = count(`SELECT ${part.SELECT} ${so.replace(/^SELECT 1 /, '')}`);
      add('GROUP BY', `one pile for each ${short(part['GROUP BY'])}: ${piles} piles`);
    }
    if (part.HAVING) {
      so += ` HAVING ${part.HAVING}`;
      const piles = count(`SELECT ${part.SELECT} ${so.replace(/^SELECT 1 /, '')}`);
      add('HAVING', `only the piles where ${short(part.HAVING)}: ${piles}`);
    }
    const columns = part.SELECT.replace(/^distinct /i, '');
    inside(columns);
    add(
      'SELECT',
      columns === '*'
        ? 'every column'
        : `${/^distinct/i.test(part.SELECT) ? 'each different ' : ''}${short(columns, 70)}${/count\(\*\)/i.test(columns) ? ' (how many)' : ''}`,
    );
    // A window keeps all the rows, and lets each one look at the others.
    if (/\bover\s*\(/i.test(columns))
      add(
        'OVER',
        `${/partition by/i.test(columns) ? `begins again for each ${short(columns.match(/partition by\s+([\w.]+)/i)?.[1] || 'group')}, and ` : ''}keeps <b>every</b> row: ${rowsText(result.rows.length)}`,
      );
    if (part['ORDER BY'])
      add(
        'ORDER BY',
        `sorted by ${short(part['ORDER BY'].replace(/ (desc|asc)$/i, ''))}${/desc$/i.test(part['ORDER BY']) ? ', the biggest first' : ''}`,
      );
    if (part.LIMIT) add('LIMIT', `only the first ${escapeHtml(part.LIMIT)}`);
  } catch {
    return;
  }
  return [
    `The database works in <b>this</b> order, and not in the order that you type. ${answer}`,
    pieces(),
  ];
}
