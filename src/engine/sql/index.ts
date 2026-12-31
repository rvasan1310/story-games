/**
 * Runs the player's SQL in a real SQLite database that lives in the browser's memory.
 * SQLite is loaded only when somebody opens the SQL game, because it is a big file.
 */
import type { Database, SqlJsStatic } from 'sql.js';

let SQL: SqlJsStatic;

export async function loadSql() {
  if (SQL) return;
  // This build of SQLite is plain JavaScript, so it works everywhere with nothing extra to download.
  const { default: init } = await import('sql.js/dist/sql-asm.js');
  SQL = await init();
}

export const newDatabase = (setup: string): Database => {
  const db = new SQL.Database();
  db.run(setup);
  return db;
};

export interface Table {
  columns: string[];
  rows: (string | number | null)[][];
}

/** Runs a query and returns the last table it produced. Throws SQLite's own error if it fails. */
export function query(db: Database, sql: string, bind?: string[]): Table {
  const result = db.exec(sql, bind).at(-1);
  return { columns: result?.columns || [], rows: (result?.values as Table['rows']) || [] };
}

/** Cuts "a; b;" into its statements. A ; inside of quotes does not count. */
export const statements = (sql: string): string[] =>
  sql
    .split(/('(?:[^']|'')*')/)
    .map((piece) => (piece[0] === "'" ? piece : piece.replaceAll(';', '\0')))
    .join('')
    .split('\0')
    .map((one) => one.trim())
    .filter(Boolean);

const asText = (rows: Table['rows'], ordered: boolean) => {
  const lines = rows.map((row) => JSON.stringify(row));
  return (ordered ? lines : lines.sort()).join('\n');
};

/**
 * Compares the player's table with the one we want.
 * Returns true, or a message about the first thing that is different.
 */
export function compare(got: Table, want: Table, ordered = false): true | string {
  if (!got.columns.length)
    return want.rows.length ? 'That ran, but it did not show any rows.' : true;
  if (got.columns.length !== want.columns.length)
    return `It should show ${want.columns.length === 1 ? 'one column' : want.columns.length + ' columns'}: <b>${want.columns.join(', ')}</b>. Yours shows ${got.columns.length}.`;
  if (got.rows.length !== want.rows.length)
    return `It should find ${want.rows.length} row${want.rows.length === 1 ? '' : 's'}, but it found ${got.rows.length}.`;
  if (asText(got.rows, ordered) === asText(want.rows, ordered)) return true;
  if (ordered && asText(got.rows, false) === asText(want.rows, false))
    return 'Those are the right rows, but in the wrong order.';
  return `The number of rows is right, but some of the values are not. It should show: <b>${want.columns.join(', ')}</b>.`;
}

/** Draws a table with letters and lines, for the story window. */
export function drawTable({ columns, rows }: Table, most = 9): string {
  const show = (value: unknown) => (value === null ? 'NULL' : String(value));
  const visible = rows.slice(0, most).map((row) => row.map(show));
  const widths = columns.map((name, i) =>
    Math.max(name.length, ...visible.map((row) => row[i].length)),
  );
  const line = (cells: string[]) =>
    cells
      .map((cell, i) => cell.padEnd(widths[i]))
      .join('  ')
      .trimEnd();
  const out = [line(columns), widths.map((w) => '-'.repeat(w)).join('  '), ...visible.map(line)];
  if (rows.length > most) out.push(`... and ${rows.length - most} more`);
  if (!rows.length) out.push('(no rows)');
  return out.join('\n');
}
