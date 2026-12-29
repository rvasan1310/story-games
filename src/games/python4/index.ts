/** The Long Week: part 3 of the Python course, about thinking in steps. */
import type { Game } from '../../types';
import python from '../python';
import { steps } from '../python/words';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';

const game: Game = {
  // The editor, the hints and the way code runs are the same as in part 1.
  ...python,
  id: 'python4',
  partOf: 'python',
  song: 'python',
  title: 'The Long Week',
  topic: 'Python, part 3: thinking in steps',
  pitch:
    'A storm, a full house and nothing to do. Build a game, find one key in three hundred, and open a box in a box.',
  blurb:
    'Wren cannot sail home, and she knows a lot of puzzles. Learn to think like a programmer: remainders, grids, chance, searching and recursion.',
  meter: 'Candle',
  sheetTitle: 'Tricks you know',
  theme: () => 'dusk',
  outOfMeter: [
    'The candle is out',
    'It is so dark that you cannot see your own hands. Somebody walks into the pot. "Tomorrow," says Abel.',
  ],
  lowMeter: 'The candle is very short now.',
  shareQuestion:
    'Three hundred keys, and you may only look at nine. How do you find the right one?',
  glossary,
  words: steps,
  review,
  chapters,
  poster,
  crop: '560 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  forget: { 1: ['seven'] },
};
export default game;
