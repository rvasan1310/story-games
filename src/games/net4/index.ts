/** Off the Map: part 4 of the networking game, and the last one. */
import { netGame } from '../../engine/network/game';
import type { Game } from '../../types';
import { poster, scene } from './art';
import { chapters, concepts, glossary } from './chapters';
import { review } from './review';
import { words, wordsAt } from './words';

const game: Game = {
  ...netGame,
  id: 'net4',
  title: 'Off the Map',
  topic: 'Networking, part 4',
  pitch:
    'Three islands, one broken cable in the sea, and forty thousand people. For the rest of the internet, they do not exist any more.',
  blurb:
    'OSPF, BGP, IPv6, certificates, tunnels and load balancing: how the world stays connected.',
  meter: 'Satellite minutes',
  sheetTitle: 'Networking you know, part 4',
  theme: () => 'islands',
  realNote:
    'These are real commands. We built the same three islands with real routers (FRR), and they gave the same answers. IPv6 and WireGuard we could only check on paper.',
  outOfMeter: [
    'The line is dead',
    'The satellite goes behind the hill, and it takes the captain, the doctor and the whole outside world with it. It comes back in ninety minutes. You make tea, and look at the sea.',
  ],
  lowMeter: 'The voice on the satellite phone gets thinner. There are not many minutes left.',
  shareQuestion: 'Did you know that a whole country can fall off the internet?',
  glossary,
  concepts,
  review,
  chapters,
  poster,
  crop: '430 0 460 460',
  wideCrop: '330 0 660 460',
  scene,
  words,
  wordsAt,
  forget: { 2: ['calm'], 4: ['asked'] },
};
export default game;
