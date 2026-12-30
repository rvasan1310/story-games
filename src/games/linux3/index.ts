/** The Station Under the Ice: part 3 of the Linux game. */
import { bashGame } from '../../engine/bash/game';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...bashGame,
  id: 'linux3',
  title: 'The Station Under the Ice',
  topic: 'Linux, part 3',
  pitch:
    'The snow melts, and there is a hatch in the ground. Nine people lived down there. Their computer still knows where they went.',
  blurb:
    'Files, manuals, editors, and the text tools that people use every day: grep, sed, awk and friends.',
  meter: 'Lamp',
  sheetTitle: 'Linux you know, part 3',
  theme: () => 'thaw',
  outOfMeter: [
    'The lamp goes out',
    'It is very dark under a lake. Osk takes your sleeve, and you count the steps of the ladder together, out loud. Thirty-one. Tomorrow you bring two lamps.',
  ],
  lowMeter: 'The lamp gets yellow, and then a little yellower.',
  shareQuestion: 'What would you have left behind on the table?',
  glossary,
  concepts,
  review,
  chapters,
  poster,
  crop: '520 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  forget: { 1: ['letter'], 2: ['paper'], 5: ['careful'] },
};
export default game;
