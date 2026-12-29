/** Thirty Lighthouses: part 4 of the Python course, about classes and objects. */
import { state } from '../../engine/state';
import type { Game } from '../../types';
import python from '../python';
import { objects } from '../python/words';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';

const game: Game = {
  // The editor, the hints and the way code runs are the same as in part 1.
  ...python,
  id: 'python3',
  partOf: 'python',
  song: 'python',
  title: 'Thirty Lighthouses',
  topic: 'Python, part 4: objects',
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
  words: objects,
  review,
  chapters,
  poster,
  crop: '560 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  forget: { 1: ['told', 'thirty'], 3: ['loud'] },
  newState: () => ({ built: [], plan: null }),
  /** The picture shows the robots that the player's own code made. */
  onRun(result) {
    const named: any[] = result.objects();
    // An object can keep others in a list, like a coast with its houses.
    const all = named.flatMap((thing) => {
      const inside = Object.values(thing).find((x) => Array.isArray(x) && x[0]?.is) as any[];
      return inside && !named.some((other) => other !== thing) ? inside : [thing];
    });
    const plan = result.classes().at(-1);
    if (plan) {
      const one = named.find((thing) => thing.is === plan.name) || {};
      state.plan = { ...plan, values: Object.keys(one).filter((key) => key !== 'is') };
    }
    // Lighthouses first, then robots, and only then everything else.
    const houses = all.filter((thing) => thing.is === 'Lighthouse');
    const crew = all.filter((thing) => /Robot/.test(thing.is));
    const robots = houses.length ? houses : crew.length ? crew : all;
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
