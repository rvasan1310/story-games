/** First Winter: part 2 of the Linux game. */
import { say, tip } from '../../engine/print';
import {
  completePath,
  fail,
  find,
  prompt,
  runShell,
  shellState,
  visibleFiles,
} from '../../engine/shell';
import { state } from '../../engine/state';
import type { Game, Task } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { commands } from './commands';
import { review } from './review';
import { fillIn, runScript, useRunFile } from './script';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

/** Runs ./name from inside a loop or a script. */
function runFile(path: string, args: string[]): string {
  const { err, n } = find(path);
  if (err || n.d) fail(`${path}: ${err || 'Is a directory'}`);
  if (!n.x)
    fail(
      `${path}: Permission denied`,
      `It is not allowed to run yet: <code>chmod +x ${path.slice(2)}</code>`,
    );
  return runScript(n.t, args);
}
useRunFile(runFile);

const game: Game = {
  id: 'linux2',
  partOf: 'linux',
  song: 'linux',
  mode: 'line',
  title: 'First Winter',
  topic: 'Linux, part 2',
  pitch:
    'Forty people, three warm domes and ninety days of snow. Decide who may do what, and keep the heater alive.',
  blurb:
    'Permissions, sudo, services, scripts and schedules, on a planet that wants to freeze you.',
  meter: 'Warmth',
  sheetTitle: 'Linux you know, part 2',
  counted: 'ideas learned',
  theme: () => 'snow',
  realNote:
    'These are real Linux commands, with shorter answers. Only <code>heat</code> and <code>temp</code> belong to this story.',
  outOfMeter: [
    'Too cold to type',
    'Your fingers stop first. June finds you in the morning, wrapped in four blankets, next to a very annoyed boiler. "Bed," she says. You do not argue.',
  ],
  lowMeter: 'You cannot really feel your fingers any more.',
  shareQuestion: 'Would you give the computer one key, all of them, or none?',
  glossary,
  concepts: Object.keys(glossary).filter((name) => name !== 'ls -l' && name !== 'groups'),
  review,
  chapters,
  poster,
  crop: '520 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  showsCommands: true,
  drawings,
  forget: { 1: ['honest'], 2: ['lena'], 3: ['wall'], 4: ['june'] },
  newState: (c) => ({
    ...shellState({ d: { [c.cwd[0]]: { d: c.files() } } }, c.cwd, 'halcyon'),
    people: {
      you: ['you', 'sudo'],
      june: ['june', 'kitchen'],
      osk: ['osk', 'kitchen', 'rescue'],
      maple: ['maple'],
      lena: ['lena', 'heat'],
      heater: ['heater', 'heat'],
    },
    groups: ['kitchen', 'medics', 'rescue', 'heat', 'everybody'],
    cron: [],
    ...c.setup?.(),
  }),
  commands,
  runFile: (_name: string, file: { t: string }, args: string[]) => runScript(file.t, args),
  onForbidden: () => say('You think better of it. There is only one of everything here.'),
  prompt,
  complete: completePath,
  extraChips: visibleFiles,
  currentGoal: () => [state.task?.goal || '', ''],
  showHint() {
    const task: Task = state.task;
    tip('Hint: ' + (task.hintText ? task.hintText() : `type <code>${task.hint}</code>`));
  },
  run(line) {
    // A loop fills in its own variables. Everything else loses them here, as it does in bash.
    const filled = /^\s*for\s/.test(line) ? line : fillIn(line, {});
    runShell(line, filled);
  },
};
export default game;
