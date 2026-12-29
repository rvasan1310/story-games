/** Thirty Lighthouses: part 2 of the Python game, about classes and objects. */
import { state } from '../../engine/state';
import type { Game } from '../../types';
import python from '../python';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';

const game: Game = {
  // The editor, the hints and the way code runs are the same as in part 1.
  ...python,
  id: 'python2',
  partOf: 'python',
  draft: true,
  song: 'python',
  title: 'Thirty Lighthouses',
  topic: 'Python, part 2: objects',
  pitch:
    'Thirty dark lighthouses, thirty robots in boxes, and one evening to wake them all. Learn classes and objects.',
  blurb:
    'Pip has thirty robots to build before dark. Draw one, and Python builds the rest. This is object-oriented programming.',
  meter: 'Daylight',
  sheetTitle: 'Objects you know',
  theme: () => 'blueprint',
  outOfMeter: [
    'Too dark to see',
    'The sun goes down behind the rocks. The last boat leaves without its robots, and all along the coast it stays dark.',
  ],
  lowMeter: 'The light outside is turning orange.',
  shareQuestion: 'If you had thirty robots to name, what would you call the last one?',
  glossary,
  review,
  chapters,
  poster,
  crop: '560 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  forget: { 1: ['told', 'thirty'] },
  newState: () => ({ built: [], plan: null }),
  /** The picture shows the robots that the player's own code made. */
  onRun(result) {
    const [plan] = result.classes();
    if (plan) state.plan = plan;
    const robots = result.objects();
    const loose = ['moss', 'fern']
      .map((name) => ({
        name: name[0].toUpperCase() + name.slice(1),
        battery: result.v(`${name}_battery`),
      }))
      .filter((robot) => robot.battery !== undefined);
    if (robots.length || loose.length) state.built = robots.length ? robots : loose;
  },
};
export default game;
