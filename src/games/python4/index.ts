/** The Long Week: part 3 of the Python course, about thinking in steps. */
import type { Game } from '../../types';
import python from '../python';
import { steps } from '../python/words';
import { card } from './card';
import { examples } from './examples';
import { why } from './why';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';

const game: Game = {
  // The editor, the hints and the way code runs are the same as in part 1.
  ...python,
  ...card,
  why,
  examples,
  song: 'python',
  blurb:
    'Wren cannot sail home, and she knows a lot of puzzles. Learn to think like a programmer: remainders, grids, chance, searching and recursion.',
  meter: 'Candle',
  sheetTitle: 'Tricks you know',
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
  wideCrop: '430 0 660 460',
  scene,
  forget: { 1: ['seven'] },
};
export default game;
