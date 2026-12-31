/** The Line to the Valley: part 4 of the Linux game. */
import { bashGame } from '../../engine/bash/game';
import type { Game } from '../../types';
import { card } from './card';
import { examples } from './examples';
import { why } from './why';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...bashGame,
  ...card,
  why,
  examples,
  blurb:
    'Slow computers, full disks, packages, ssh, backups, and scripts that decide. The last night is all yours.',
  meter: 'Power',
  sheetTitle: 'Linux you know, part 4',
  outOfMeter: [
    'The battery is empty',
    'The screen goes dark in the middle of a word. Osk is already on his way up to the solar panels, with a broom. "Half an hour!" he shouts. It is a good time for tea.',
  ],
  lowMeter: 'The lights go a little brown. Osk looks at the battery, and then at you.',
  shareQuestion: 'Would you run up the ladder, stay with the pump, or make soup?',
  glossary,
  concepts,
  review,
  chapters,
  poster,
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  forget: { 1: ['tomas'] },
};
export default game;
