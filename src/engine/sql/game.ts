/** What every SQL story shares: running the player's query, checking it, and undoing mistakes. */
import type { Database } from 'sql.js';
import type { Game } from '../../types';
import { escapeHtml } from '../dom';
import { output, print, tip } from '../print';
import { openPanel } from '../show';
import { game, replaying, state } from '../state';
import { finish, passTask, spendTurn } from '../story';
import { compare, drawTable, loadSql, newDatabase, query, type Table } from '.';
import { drawQuery } from './drawings';
import { explain, isForbidden } from './help';

const undo = () => state.db.run('ROLLBACK TO attempt');
const asks = (sql: string) => /^\s*(select|with|values)\b/i.test(sql);

/** Checks one attempt. Returns true, or a message to show. */
function judge(sql: string, table: Table): boolean | string {
  const task = state.task;
  if (task.final) {
    // Some stories let the player write the ending. `lastLine` says which one it is, or what is wrong.
    const result = game.lastLine();
    if (!(result in game.chapters[state.chapter].endings)) {
      undo();
      return result;
    }
    state.ending = result;
    return true;
  }
  if (task.after) {
    const now = query(state.db, task.after);
    const verdict = compare(now, query(state.db, task.want));
    if (verdict === true) return true;
    undo();
    return (
      task.wrong?.(now.rows.length) ||
      (now.rows.length
        ? verdict
        : `That did not make the change we need, so ${game.book} is back as it was. Check each value.`)
    );
  }
  if (!asks(sql)) {
    undo();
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
    if (isForbidden(sql)) {
      tip(
        `That is real SQL, but ${game.book} does not allow it. Stick to reading and writing rows.`,
      );
      return;
    }
    // Every attempt can be undone, so a wrong answer never damages the tables.
    state.db.run('SAVEPOINT attempt');
    let table;
    try {
      table = query(state.db, sql);
    } catch (problem: any) {
      undo();
      output('Error: ' + escapeHtml(problem.message));
      tip(explain(problem.message, game.tables) + ' Mistakes cost no time.');
      return;
    }
    const drawing = !replaying && drawQuery(state.db, sql, table);
    if (drawing) openPanel(...drawing);
    if (table.columns.length) output(escapeHtml(drawTable(table)));
    else if (asks(sql)) output('(no rows)');
    else output(`${state.db.getRowsModified()} row(s) changed`);
    // Looking around is free when the task is to change something.
    if (asks(sql) && (state.task.after || state.task.final)) return;
    if (!spendTurn()) return;
    const verdict = judge(sql, table);
    if (verdict === true) {
      state.db.run('RELEASE attempt');
      const { ending } = state;
      passTask();
      if (ending) finish(ending);
    } else if (verdict) tip(verdict);
  },
} satisfies Partial<Game>;
