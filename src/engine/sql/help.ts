/** Help with SQL mistakes, shared by the story and the review quiz. */

/** Turns SQLite's error into something a beginner can use. */
export function explain(message: string, tables: string): string {
  if (/no such table/.test(message)) return `The tables here are ${tables}.`;
  if (/no such column/.test(message))
    return 'Check the column name. If it was meant to be text, put it in single quotes.';
  if (/ambiguous/.test(message))
    return 'Both tables have a column with that name. Say which one you mean, like <code>table.column</code>.';
  if (/incomplete/.test(message)) return 'Something is missing at the end.';
  if (/unrecognized token/.test(message)) return 'Look for a quote that is never closed.';
  if (/values for|columns but/.test(message))
    return 'The number of values has to match the number of columns.';
  return 'The problem is usually just before that word: a spelling mistake, a missing comma, or parts in the wrong order.';
}

/** True for commands that change the tables themselves, or that could freeze the page. */
export const isForbidden = (sql: string) =>
  /\b(drop|alter|create|attach|pragma|recursive|vacuum|begin|commit|rollback|savepoint|release)\b/i.test(
    sql.replace(/'[^']*'/g, ''),
  );
