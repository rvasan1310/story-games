/** The Missing Hour: part 3 of the Git game, and the last one. */
import { gitGame } from '../../engine/git/game';
import type { Game } from '../../types';
import { card } from './card';
import { examples } from './examples';
import { why } from './why';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...gitGame,
  ...card,
  why,
  examples,
  blurb:
    'Repair mistakes, get lost work back, make a history tidy, and find the one commit that broke it.',
  meter: 'Warmth',
  sheetTitle: 'Git you know, part 3',
  outOfMeter: [
    'Too cold',
    'You cannot feel your fingers, and you have typed the same word three times. Ida takes the keyboard away and gives you a hot stone in a sock. "Ten minutes," she says.',
  ],
  lowMeter: 'You can see your own breath. The keys are very cold.',
  shareQuestion: 'If you could take one hour out of every day, which one would it be?',
  glossary,
  concepts,
  review,
  chapters,
  poster,
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  forget: { 3: ['rule'], 4: ['agnes'] },
};
export default game;
