/** What every SQL story shares: running the player's query, checking it, and undoing mistakes. */
import type { Database } from 'sql.js';
import type { Game } from '../../types';
import { escapeHtml } from '../dom';
import { output, print, tip } from '../print';
import { openPanel } from '../show';
import { game, replaying, state } from '../state';
import { finish, passTask, spendTurn } from '../story';
import { compare, drawTable, loadSql, newDatabase, query, statements, type Table } from '.';
import { drawQuery } from './drawings';
import { explain, isForbidden } from './help';

const asks = (sql: string) => /^\s*(select|with|values|explain)\b/i.test(sql);
const starts = /^begin(\s+(transaction|immediate|exclusive|deferred))*$/i;
const keeps = /^(commit|end)(\s+transaction)?$/i;
const goesBack = /^rollback(\s+transaction)?$/i;
const isControl = (one: string) => [starts, keeps, goesBack].some((kind) => kind.test(one));

/**
 * Every attempt can be undone, so a wrong answer never damages the tables.
 *
 * SQLite can do only one real transaction at a time. So BEGIN, COMMIT and ROLLBACK of the player are
 * savepoints too: `attempt` is ours, on the outside, and `work` is the player's, inside of it.
 */
const save = () => state.db.run('SAVEPOINT attempt');
const undo = () => state.db.run('ROLLBACK TO attempt; RELEASE attempt');
const keep = () => state.db.run('RELEASE attempt');

/** What the player's BEGIN does. A chapter can use it too, if somebody else has typed it. */
export function begin() {
  if (state.open) throw new Error('cannot start a transaction within a transaction');
  save();
  state.db.run('SAVEPOINT work');
  state.open = true;
}
function close(sql: string, name: string) {
  if (!state.open) throw new Error(`cannot ${name} - no transaction is active`);
  state.db.run(sql);
  state.open = false;
}
const commit = () => close('RELEASE work', 'commit');
const rollback = () => close('ROLLBACK TO work; RELEASE work', 'rollback');
/** The lights go out: whatever was not committed is gone. */
export function powerCut() {
  if (!state.open) return;
  rollback();
  keep();
}
/** Tries something without a trace. Returns true, or the error. */
export function probe(sql: string): true | string {
  state.db.run('SAVEPOINT probe');
  try {
    query(state.db, sql);
    return true;
  } catch (problem: any) {
    return problem.message;
  } finally {
    state.db.run('ROLLBACK TO probe; RELEASE probe');
  }
}

/** Runs one statement, or several. */
function runAll(sql: string): Table {
  const all = statements(sql);
  // A ? inside of quotes is only a question mark, and wants no value.
  const open = sql.replace(/'(?:[^']|'')*'/g, '').includes('?');
  if (!all.some(isControl)) return query(state.db, sql, open ? state.task.bind : undefined);
  let table: Table = { columns: [], rows: [] };
  for (const one of all) {
    if (starts.test(one)) begin();
    else if (keeps.test(one)) commit();
    else if (goesBack.test(one)) rollback();
    else table = query(state.db, one);
  }
  return table;
}

/** Checks one attempt. Returns true, or a message to show. */
function judge(sql: string, table: Table): boolean | string {
  const task = state.task;
  // For things that no table shows, such as rules: the task looks for itself.
  if (task.check) return task.check(sql, table);
  if (task.final) {
    // Some stories let the player write the ending. `lastLine` says which one it is, or what is wrong.
    const result = game.lastLine();
    if (!(result in game.chapters[state.chapter].endings)) return result;
    state.ending = result;
    return true;
  }
  if (task.after) {
    const now = query(state.db, task.after);
    const verdict = compare(now, query(state.db, task.want));
    if (verdict === true)
      return (
        !task.needs ||
        task.needs.test(sql) ||
        'The rows are right now. But do it the way the task asks.'
      );
    return (
      task.wrong?.(now.rows.length) ||
      (now.rows.length
        ? verdict
        : `That did not make the change we need, so ${game.book} is back as it was. Check each value.`)
    );
  }
  if (!asks(sql)) {
    return 'This task only needs you to look, so the change is undone. Start with <code>SELECT</code>.';
  }
  // A task can know a typical mistake, and what to say about it.
  const slip = task.slips?.find(([mistake]: [RegExp]) => mistake.test(sql))?.[1];
  // SQLite shows no column names when nothing matched.
  if (!table.columns.length && query(state.db, task.want).rows.length)
    return slip || 'Nothing matched. Check the value after your condition.';
  const verdict = compare(table, query(state.db, task.want), task.ordered);
  if (verdict === true && task.needs && !task.needs.test(sql))
    return 'Those are the right rows, but only by luck. Try it the way the task asks.';
  return verdict === true ? true : slip || verdict;
}

let last: Database | undefined;
/** A fresh database for a chapter. The one before is closed, because it would stay in memory for ever. */
export function storyDatabase(setup: string): Database {
  last?.close();
  return (last = newDatabase(setup));
}

export const sqlGame = {
  sql: true,
  mode: 'code',
  counted: 'ideas learned',
  prepare: loadSql,
  prompt: () => 'SQL',
  currentGoal: () => [state.task?.goal || '', ''],
  showHint() {
    const [nudge, answer] = state.task.hint;
    if (!state.hintsShown) {
      state.hintsShown = 1;
      tip('Hint: ' + nudge);
      tip('Press Hint again to see one way to write it.');
      return;
    }
    tip('One way to write it:');
    output(`<b class="answer">${escapeHtml(answer)}</b>`);
  },
  run(sql: string) {
    print(escapeHtml(sql.trim()), 'cmd src');
    if (isForbidden(sql, game.builds)) {
      tip(
        game.builds
          ? `That is real SQL, but it can do a lot of damage, so ${game.book} does not allow it.`
          : `That is real SQL, but ${game.book} does not allow it. Stick to reading and writing rows.`,
      );
      return;
    }
    const [never, why] = state.task.never || [];
    if (never?.test(sql)) return tip(why);
    // BEGIN and COMMIT make their own savepoints. Everything else gets one here.
    const control = game.builds && statements(sql).some(isControl);
    const wasOpen = state.open;
    if (!control) save();
    let table;
    try {
      table = runAll(sql);
    } catch (problem: any) {
      if (!control) undo();
      else if (!wasOpen && state.open) powerCut();
      output('Error: ' + escapeHtml(problem.message));
      // Sometimes the error is what the player should see.
      if (state.task.fails?.test(problem.message)) return passTask();
      tip(explain(problem.message, game.tables) + ' Mistakes cost no time.');
      return;
    }
    // While the player's own transaction is open, there is nothing of ours to close.
    const inside = control && state.open;
    const drawing = !replaying && drawQuery(state.db, sql, table, state.open);
    if (drawing) openPanel(...drawing);
    if (table.columns.length) output(escapeHtml(drawTable(table)));
    else if (asks(sql)) output('(no rows)');
    else if (/^\s*(insert|update|delete)\b/i.test(statements(sql).at(-1) || ''))
      output(`${state.db.getRowsModified()} row(s) changed`);
    else output('Done.');
    // Looking around is free when the task is to change something.
    if (asks(sql) && (state.task.after || state.task.final)) return inside ? undefined : keep();
    if (!spendTurn()) return;
    const verdict = judge(sql, table);
    if (verdict === true) {
      if (!inside) keep();
      const { ending } = state;
      passTask();
      if (ending) finish(ending);
      return;
    }
    // A wrong step inside of the player's own transaction is taken back too, but the transaction stays open.
    if (!inside) undo();
    if (verdict) tip(verdict);
  },
} satisfies Partial<Game>;
