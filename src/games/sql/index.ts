/** The Guest in 313: the SQL game. */
import { query } from '../../engine/sql';
import { sqlGame, storyDatabase } from '../../engine/sql/game';
import { state } from '../../engine/state';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { hotel } from './hotel';
import { review } from './review';
import { words, wordsAt } from './words';

const count = (sql: string) => query(state.db, sql).rows[0][0] as number;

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

const game: Game = {
  ...sqlGame,
  id: 'sql',
  title: 'The Guest in 313',
  topic: 'SQL',
  pitch:
    'Your first night at a grand old hotel. The bell is ringing for a room that does not exist.',
  blurb: "Ask a hotel's old ledger the right questions in real SQL, and find out who is upstairs.",
  meter: 'Night',
  sheetTitle: 'SQL you know',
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
  review,
  newState: () => ({ db: storyDatabase(hotel()), opened: false }),
  tables: '<code>rooms</code>, <code>guests</code>, <code>stays</code> and <code>staff</code>',
  book: 'the ledger',
  lastLine,
};
export default game;
