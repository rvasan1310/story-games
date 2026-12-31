/** Nine Hundred Umbrellas: part 3 of the SQL game, and the end of it. */
import { sqlGame, storyDatabase } from '../../engine/sql/game';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { office } from './office';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...sqlGame,
  id: 'sql3',
  title: 'Nine Hundred Umbrellas',
  topic: 'SQL, part 3',
  partOf: 'sql',
  song: 'sql',
  pitch:
    'In a town where it always rains, everybody shares the umbrellas, and the list of them has just washed away. Build a new one, and keep it safe.',
  blurb:
    'Make your own tables, give them rules, survive a power cut, and catch somebody who breaks in through the search box.',
  meter: 'Daylight',
  sheetTitle: 'SQL you know, part 3',
  theme: () => 'drizzle',
  realNote:
    'This is real SQL, running in a real SQLite database inside your browser. Two things look different in PostgreSQL and MySQL: there you write only EXPLAIN, and you have to ask for numbers that count up by themselves.',
  outOfMeter: [
    'It is too dark to read',
    'Odile lights a candle, and puts it next to the laptop. "Tomorrow," she says. You hear the bucket fill. Somewhere out there are nine hundred umbrellas, and tonight nobody knows where.',
  ],
  shareQuestion: 'What would you have done with the raincoat man?',
  glossary,
  concepts,
  chapters,
  poster,
  crop: '560 0 460 460',
  wideCrop: '440 0 660 460',
  scene,
  words,
  wordsAt,
  review,
  forget: { 1: ['kind'], 3: ['calm'], 4: ['print'] },
  builds: true,
  newState: (chapter) => {
    const n = Number(Object.keys(chapters).find((key) => chapters[+key] === chapter));
    return { db: storyDatabase(office(n)), open: false };
  },
  tables:
    '<code>umbrellas</code> and <code>members</code>, and later <code>scraps</code>, <code>loans</code>, <code>boxes</code>, <code>days</code>, <code>typed</code> and <code>payouts</code>',
  book: 'the Umbrella Office',
};
export default game;
