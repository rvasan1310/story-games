/** The Thirteenth Floor: part 3 of the networking game. */
import { netGame } from '../../engine/network/game';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...netGame,
  id: 'net3',
  title: 'The Thirteenth Floor',
  topic: 'Networking, part 3',
  pitch:
    'A new tower opens on Monday. It has forty floors, and there is no thirteen. But something on the thirteenth floor is online.',
  blurb:
    'Layers, TCP and UDP, switches, vlans, loops and Wi-Fi: everything that happens inside one building.',
  meter: 'Torch',
  sheetTitle: 'Networking you know, part 3',
  theme: () => 'meridian',
  realNote:
    'The Linux commands are real, and the vlans behave like those of a real switch: we compared both. The switch speaks the language of Cisco switches. We wrote the words from their manuals, and not next to a real one.',
  outOfMeter: [
    'The torch goes out',
    'It gets very dark in a building without people. You stand still and wait for your eyes. Somewhere above you, a telephone rings. Then somebody picks it up.',
  ],
  lowMeter: 'Your torch gets yellow, and then orange.',
  shareQuestion: 'If a building left out one floor, would you look for it?',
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
  forget: { 3: ['kind'], 4: ['told'] },
};
export default game;
