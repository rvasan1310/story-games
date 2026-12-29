/** The Keeper's Logbook: part 2 of the Python course, about real programs. */
import type { Game } from '../../types';
import python from '../python';
import { showMemory } from '../python/memory';
import { programs } from '../python/words';
import { state } from '../../engine/state';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';

const game: Game = {
  // The editor, the hints and the way code runs are the same as in part 1.
  ...python,
  id: 'python2',
  partOf: 'python',
  song: 'python',
  title: "The Keeper's Logbook",
  topic: 'Python, part 2: real programs',
  pitch:
    'A wet logbook, a drawer of cards and a radio full of noise. Write programs that read, count and never fall over.',
  blurb:
    'Somebody has sent a light from the east, every night at ten past two. Use text, lists, files and errors to find out who.',
  meter: 'Oil',
  sheetTitle: 'Tools you know',
  theme: () => 'lamplight',
  outOfMeter: [
    'The lamp goes out',
    'The oil is gone, and the kitchen is dark. In the east, something flashes. Nobody can write it down.',
  ],
  lowMeter: 'The lamp starts to smoke. Not much oil left.',
  shareQuestion: 'A light, every night at ten past two. Would you have answered it?',
  glossary,
  words: programs,
  onRun: (result) => showMemory(result, state.chapter === 1),
  review,
  chapters,
  poster,
  crop: '560 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  forget: { 2: ['wren'], 3: ['answered'], 4: ['sure'] },
};
export default game;
