/** The Guest in 313: the SQL game. */
import { escapeHtml } from '../../engine/dom';
import { output, print, tip } from '../../engine/print';
import { compare, drawTable, loadSql, newDatabase, query } from '../../engine/sql';
import { replaying, state } from '../../engine/state';
import { finish, passTask, spendTurn } from '../../engine/story';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { explain, isForbidden } from './help';
import { hotel } from './hotel';
import { review } from './review';
import { drawQuery } from './drawings';
import { openPanel } from '../../engine/show';
import { words, wordsAt } from './words';

const TABLES = '<code>rooms</code>, <code>guests</code>, <code>stays</code> and <code>staff</code>';

const count = (sql: string) => query(state.db, sql).rows[0][0] as number;
const undo = () => state.db.run('ROLLBACK TO attempt');

/** The last task has three good answers. Works out which ending the player wrote. */
function lastLine(): string {
  const others = count('SELECT COUNT(*) FROM stays WHERE room <> 313');
  const rooms = count('SELECT COUNT(*) FROM rooms');
  const old = count('SELECT COUNT(*) FROM stays WHERE room = 313 AND year < 1984');
  if (others !== 40 || rooms < 23 || count('SELECT COUNT(*) FROM guests') !== 18)
    return "That would wipe out other people's nights too, so you put them back. Be exact with your <code>WHERE</code>.";
  if (rooms === 23 && !count('SELECT COUNT(*) FROM rooms WHERE number = 313')) return 'sealed';
  if (old === 0) return 'free';
  if (count('SELECT COUNT(*) FROM stays WHERE room = 313 AND year = 1984 AND guest_id = 101'))
    return 'stay';
  if (old < 6)
    return 'Some of the old nights are gone, but not all of them. You put them back. Try removing all six at once.';
  if (count('SELECT COUNT(*) FROM stays') > 46)
    return 'That added somebody, but not Elise in 313 tonight. She is guest <b>101</b>, and the year is <b>1984</b>.';
  return '';
}

/** Checks one attempt. Returns true, or a message to show. */
function judge(sql: string, table: ReturnType<typeof query>): boolean | string {
  const task = state.task;
  if (task.final) {
    const result = lastLine();
    if (!(result in chapters[5].endings)) {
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
        : 'That did not make the change we need, so the ledger is back as it was. Check each value.')
    );
  }
  const verdict = compare(table, query(state.db, task.want), task.ordered);
  if (verdict === true && task.needs && !task.needs.test(sql))
    return 'Those are the right rows, but only by luck. Try it the way the task asks.';
  return verdict;
}

const game: Game = {
  id: 'sql',
  mode: 'code',
  title: 'The Guest in 313',
  topic: 'SQL',
  pitch:
    'Your first night at a grand old hotel. The bell is ringing for a room that does not exist.',
  blurb: "Ask a hotel's old ledger the right questions in real SQL, and find out who is upstairs.",
  meter: 'Night',
  sheetTitle: 'SQL you know',
  counted: 'ideas learned',
  theme: () => 'plum',
  realNote: 'This is real SQL, running in a real SQLite database inside your browser.',
  outOfMeter: [
    'Morning',
    'The first tram goes past, and the sun comes in under the door. The bell for 313 stops in the middle of a ring. You will have to wait ten years to try again. Or not.',
  ],
  shareQuestion: 'Would you answer the bell?',
  glossary,
  chapters,
  poster,
  crop: '540 0 460 460',
  wideCrop: '440 0 660 460',
  scene,
  words,
  wordsAt,
  forget: { 1: ['key', 'rang'], 2: ['asked'], 3: ['met'] },
  prepare: loadSql,
  review,
  newState: () => ({ db: newDatabase(hotel()), opened: false }),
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
  run(sql) {
    print(escapeHtml(sql.trim()), 'cmd src');
    if (isForbidden(sql)) {
      tip('That is real SQL, but the ledger does not allow it. Stick to reading and writing rows.');
      return;
    }
    // Every attempt can be undone, so a wrong answer never damages the ledger.
    state.db.run('SAVEPOINT attempt');
    let table;
    try {
      table = query(state.db, sql);
    } catch (problem: any) {
      undo();
      output('Error: ' + escapeHtml(problem.message));
      tip(explain(problem.message, TABLES) + ' Mistakes cost no time.');
      return;
    }
    const drawing = !replaying && drawQuery(state.db, sql, table);
    if (drawing) openPanel(...drawing);
    if (table.columns.length) output(escapeHtml(drawTable(table)));
    else if (/^\s*select/i.test(sql)) output('(no rows)');
    else output(`${state.db.getRowsModified()} row(s) changed`);
    // Looking around is free when the task is to change something.
    if (/^\s*select/i.test(sql) && (state.task.after || state.task.final)) return;
    if (!spendTurn()) return;
    // SQLite shows no column names when nothing matched, so an empty answer is checked by hand.
    const empty = !table.columns.length && /^\s*select/i.test(sql) && !state.task.after;
    const verdict = empty
      ? query(state.db, state.task.want).rows.length === 0 &&
        (!state.task.needs || state.task.needs.test(sql)) &&
        /rooms/i.test(sql) &&
        /313/.test(sql)
        ? true
        : 'Nothing matched. Check the value after your condition.'
      : judge(sql, table);
    if (verdict === true) {
      state.db.run('RELEASE attempt');
      const ending = state.ending;
      passTask();
      if (ending) finish(ending);
    } else if (verdict) tip(verdict);
  },
};
export default game;
