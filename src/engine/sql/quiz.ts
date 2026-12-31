/** Checks the answers in an SQL review quiz. Every try starts with a fresh database. */
import type { Question, Verdict } from '../../types';
import { escapeHtml } from '../text';
import { compare, drawTable, newDatabase, query } from '.';
import { explain, isForbidden } from './help';

/** `setup` makes the tables, `tables` is their names for the help text, and `place` is who owns them. */
export function sqlQuiz(setup: string, tables: string, place: string, builds = false) {
  /** Runs some SQL on a fresh database and reports what it showed and what it changed. */
  function attempt(sql: string, after?: string) {
    const db = newDatabase(setup);
    try {
      const shown = query(db, sql);
      // A CREATE does not touch any rows, and SQLite would still give the number from before.
      const changed = /\b(insert|update|delete)\b/i.test(sql) ? db.getRowsModified() : 0;
      return { shown, changed, end: after ? query(db, after) : shown };
    } finally {
      db.close();
    }
  }
  return function check(question: Question, sql: string): Verdict {
    if (isForbidden(sql, builds))
      return {
        result: 'free',
        message: builds
          ? `${place} does not allow that one. It can do a lot of damage.`
          : `${place} only needs you to read and write rows.`,
      };
    const { after, answer, ordered } = question;
    let mine;
    try {
      mine = attempt(sql, after);
    } catch (problem: any) {
      return {
        result: 'free',
        output: 'Error: ' + escapeHtml(problem.message),
        message: explain(problem.message, tables) + ' This did not use up a try.',
      };
    }
    const isSelect = /^\s*(select|with)\b/i.test(sql);
    const output = mine.shown.columns.length
      ? escapeHtml(drawTable(mine.shown, 6))
      : isSelect
        ? '(no rows)'
        : builds && !mine.changed
          ? 'Done.'
          : `${mine.changed} row(s) changed`;
    if (after && isSelect)
      return { result: 'free', output, message: 'Looking is free. Now make the change.' };

    const best = attempt(answer, after);
    const same = compare(mine.end, best.end, ordered);
    if (same === true) {
      const right = !question.needs || question.needs.test(sql);
      return right
        ? { result: 'right', output }
        : {
            result: 'wrong',
            output,
            message:
              'Those are the right rows, but only by luck. Try it the way the question asks.',
          };
    }
    if (!after) return { result: 'wrong', output, message: same };
    return {
      result: 'wrong',
      output,
      message:
        mine.changed === best.changed || !best.changed
          ? best.changed
            ? 'That changed the right number of rows, but not in the way the question asks.'
            : 'That worked, but it is not what the question asks. Check the names and the rules.'
          : `It should change ${best.changed} row${best.changed === 1 ? '' : 's'}, but it changed ${mine.changed}.`,
    };
  };
}
