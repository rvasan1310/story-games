/** Help with SQL mistakes, shared by the story and the review quiz. */

/** Turns SQLite's error into something a beginner can use. */
export function explain(message: string, tables: string): string {
  if (/no such table/.test(message)) return `The tables here are ${tables}.`;
  if (/no such column/.test(message))
    return 'Check the column name. If it was meant to be text, put it in single quotes.';
  if (/ambiguous/.test(message))
    return 'Both tables have a column with that name. Say which one you mean, like <code>table.column</code>.';
  if (/NOT NULL constraint/.test(message))
    return 'That column has the rule <code>NOT NULL</code>, and you gave it nothing.';
  if (/UNIQUE constraint/.test(message))
    return 'That value is there already, and the rule says that it may be there only once.';
  if (/FOREIGN KEY constraint/.test(message))
    return 'It points at a row in another table, and there is no such row.';
  if (/CHECK constraint/.test(message)) return 'The value breaks a rule of that column.';
  if (/already exists|duplicate column/.test(message))
    return 'You have made that one before. Look at what is there first.';
  if (/within a transaction/.test(message))
    return 'You have said <code>BEGIN</code> already. Finish that one first, with <code>COMMIT</code> or <code>ROLLBACK</code>.';
  if (/no transaction/.test(message))
    return 'Nothing has begun yet. It starts with <code>BEGIN</code>.';
  if (/incomplete/.test(message)) return 'Something is missing at the end.';
  if (/unrecognized token/.test(message)) return 'Look for a quote that is never closed.';
  if (/values for|columns but/.test(message))
    return 'The number of values has to match the number of columns.';
  return 'The problem is usually just before that word: a spelling mistake, a missing comma, or parts in the wrong order.';
}

const NEVER = /\b(drop|attach|detach|pragma|recursive|vacuum|savepoint|release|trigger|reindex)\b/i;
const BUILDS = /\b(alter|create|begin|commit|rollback)\b/i;
/**
 * True for commands that could break the story or freeze the page.
 * Only some stories let the player build tables. The others are about reading and writing rows.
 */
export function isForbidden(sql: string, builds = false): boolean {
  const words = sql.replace(/'[^']*'/g, '');
  return NEVER.test(words) || (!builds && BUILDS.test(words));
}
