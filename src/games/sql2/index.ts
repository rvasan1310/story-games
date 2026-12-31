/** Eleven Minutes: part 2 of the SQL game. */
import { sqlGame, storyDatabase } from '../../engine/sql/game';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { railway } from './railway';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...sqlGame,
  id: 'sql2',
  title: 'Eleven Minutes',
  topic: 'SQL, part 2',
  partOf: 'sql',
  song: 'sql',
  pitch:
    'A night train is eleven minutes late. Every night, for nine years, and nobody complains. Find out where the minutes go.',
  blurb:
    'Questions inside questions, three tables at once, two lists on top of each other, and a number that is eight times too big.',
  meter: 'Patience',
  sheetTitle: 'SQL you know, part 2',
  theme: () => 'timetable',
  realNote:
    'This is real SQL, running in a real SQLite database inside your browser. We ran the same answers in PostgreSQL, a big database that many companies use. Only the weekday is written differently there.',
  outOfMeter: [
    'Director Pell has waited enough',
    'She takes the paper off your desk, and she writes on it herself, with a fountain pen: "Unknown reasons." It is not wrong. That night the Vesper leaves on time, and somewhere, somebody lights a lantern.',
  ],
  shareQuestion: 'Would you have written it down?',
  glossary,
  concepts,
  chapters,
  poster,
  crop: '500 0 460 460',
  wideCrop: '440 0 660 460',
  scene,
  words,
  wordsAt,
  review,
  forget: { 1: ['told'], 2: ['map'], 3: ['ticket', 'helped'], 4: ['counted'] },
  newState: () => ({ db: storyDatabase(railway()) }),
  tables:
    '<code>trains</code>, <code>runs</code>, <code>stops</code>, <code>stations</code>, <code>staff</code>, <code>tickets</code> and <code>tin</code>',
  book: 'the railway',
};
export default game;
