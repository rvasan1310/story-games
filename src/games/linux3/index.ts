/** The Station Under the Ice: part 3 of the Linux game. */
import { bashGame } from '../../engine/bash/game';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { review } from './review';
import { arrow, b } from '../../engine/show';
import { node, page, row, rowsOf, shut } from '../../engine/draw';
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
  drawings: {
    ...bashGame.drawings,
    $beacon: ({ text }) => [`Asks the beacon how it is.`, page(rowsOf(text))],
    $tune({ args: [channel], text }) {
      if (channel === 'all')
        return [`Tries every channel, one after the other.`, page(rowsOf(text), () => true)];
      const heard = !!text?.trim();
      return [
        `Turns the dial to channel ${b(channel || '?')}. ${heard ? 'Somebody is there.' : 'Nobody answers.'}`,
        row(
          node('you'),
          heard ? arrow : shut,
          node(`channel ${channel || '?'}`, heard ? 'here arrives' : 'stopped'),
        ),
      ];
    },
  },
  forget: { 1: ['letter'], 2: ['paper'], 5: ['careful'] },
};
export default game;
