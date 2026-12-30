/** Shows what each part of a query does, with the real number of rows after every step. */
import type { Database } from 'sql.js';
import { query, type Table } from '../../engine/sql';
import { escapeHtml } from '../../engine/text';

const PARTS = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'];

/** Cuts "SELECT a FROM b WHERE c" into { SELECT: 'a', FROM: 'b', WHERE: 'c' }. */
export function clauses(sql: string): Record<string, string> {
  const found: Record<string, string> = {};
  const text = sql.trim().replace(/;\s*$/, '').replace(/\s+/g, ' ');
  const pieces = text.split(
    /('(?:[^']|'')*'|\b(?:select|from|where|group by|having|order by|limit)\b)/i,
  );
  let part = '';
  for (const piece of pieces) {
    if (PARTS.includes(piece.toUpperCase())) part = piece.toUpperCase();
    else if (part) found[part] = (found[part] || '') + piece;
  }
  return Object.fromEntries(Object.entries(found).map(([name, value]) => [name, value.trim()]));
}

const rowsText = (n: number) => `${n} row${n === 1 ? '' : 's'}`;

export function drawQuery(db: Database, sql: string, result: Table): [string, string] | undefined {
  const line = (piece: string, means: string, i: number) =>
    `<span class="node arrives" style="--i:${i / 2}">${escapeHtml(piece)}</span><small>${means}</small>`;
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
      `This does not ask. It <b>changes</b> the ledger, and there is no undo.`,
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
  if (!/^\s*select/i.test(sql) || /\(\s*select/i.test(sql)) return;
  const part = clauses(sql);
  if (!part.FROM) return;
  const count = (text: string) => Number(query(db, `SELECT COUNT(*) FROM (${text})`).rows[0][0]);
  const steps: string[] = [];
  const add = (piece: string, means: string) => steps.push(line(piece, means, steps.length));
  try {
    let so = `SELECT 1 FROM ${part.FROM}`;
    const [first, ...joins] = part.FROM.split(
      /\b(?=(?:left |inner )join\b|(?<!left |inner )join\b)/i,
    );
    add('FROM', `${escapeHtml(first.trim())}: ${rowsText(count(`SELECT 1 FROM ${first}`))}`);
    if (joins.length)
      add(
        /left/i.test(joins[0]) ? 'LEFT JOIN' : 'JOIN',
        `each one with its row in ${escapeHtml(joins.map((join) => join.replace(/^.*?join /i, '').split(' ')[0]).join(', '))}: ${rowsText(count(so))}`,
      );
    if (part.WHERE) {
      so += ` WHERE ${part.WHERE}`;
      add('WHERE', `only where ${escapeHtml(part.WHERE)}: ${rowsText(count(so))}`);
    }
    if (part['GROUP BY']) {
      so += ` GROUP BY ${part['GROUP BY']}`;
      add('GROUP BY', `one pile for each ${escapeHtml(part['GROUP BY'])}: ${count(so)} piles`);
    }
  } catch {
    return;
  }
  const columns = part.SELECT.replace(/^distinct /i, '');
  add(
    'SELECT',
    columns === '*'
      ? 'every column'
      : `${/^distinct/i.test(part.SELECT) ? 'each different ' : ''}${escapeHtml(columns)}${/count\(\*\)/i.test(columns) ? ' (how many)' : ''}`,
  );
  if (part['ORDER BY'])
    add(
      'ORDER BY',
      `sorted by ${escapeHtml(part['ORDER BY'].replace(/ (desc|asc)$/i, ''))}${/desc$/i.test(part['ORDER BY']) ? ', the biggest first' : ''}`,
    );
  if (part.LIMIT) add('LIMIT', `only the first ${escapeHtml(part.LIMIT)}`);
  return [
    `The database works in <b>this</b> order, and not in the order that you type. The answer has <b>${rowsText(result.rows.length)}</b>.`,
    `<div class="pieces">${steps.join('')}</div>`,
  ];
}
