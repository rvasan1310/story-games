/** A New Boat Every Morning: part 2 of the Git game. */
import { gitGame } from '../../engine/git/game';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...gitGame,
  id: 'git2',
  title: 'A New Boat Every Morning',
  topic: 'Git, part 2',
  pitch:
    'Somebody adds a boat to a painting in the museum, every night, behind locked doors. Four people share one case, and they all write in it.',
  blurb:
    'Clone, push, pull, conflicts, pull requests and secrets: everything that happens when you are not alone.',
  meter: 'Coffee',
  sheetTitle: 'Git you know, part 2',
  theme: () => 'gallery',
  outOfMeter: [
    'No more coffee',
    'You close your eyes for one second. When you open them it is light, the museum smells of fresh paint, and Bram is counting boats out loud.',
  ],
  lowMeter: 'You look into your cup. You can see the bottom.',
  shareQuestion: 'Would you wash the boats off, or leave them where they are?',
  glossary,
  concepts,
  review,
  chapters,
  poster,
  crop: '564 0 460 460',
  wideCrop: '440 0 660 460',
  scene,
  words,
  wordsAt,
  forget: { 2: ['count'], 4: ['kind'] },
};
export default game;
