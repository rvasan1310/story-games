/** The Night Shift: part 2 of the cybersecurity game. */
import { say, tip } from '../../engine/print';
import { completePath, prompt, runShell, shellState, visibleFiles } from '../../engine/shell';
import { state } from '../../engine/state';
import type { Game, Task } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { alarmTools, textTools } from './commands';
import { review } from './review';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

const game: Game = {
  id: 'cyber2',
  partOf: 'cyber',
  song: 'cyber',
  mode: 'line',
  title: 'The Night Shift',
  topic: 'Cybersecurity, part 2',
  pitch:
    'Four alarms are ringing at the zoo, and three of them are nothing. Read alerts and logs the way a security team does.',
  blurb:
    'Sort real alarms from false ones, follow a thief through the logs, and find out how it began.',
  meter: 'Coffee',
  sheetTitle: 'Night shift skills',
  counted: 'ideas learned',
  theme: () => 'owl',
  realNote:
    'The searching and sorting commands are real, and so is the way of working. The alarm system is made up, but every security team has a queue like it.',
  outOfMeter: [
    'Out of coffee',
    'You put your head down for one minute. When you lift it, it is light outside, there is a keyboard printed on your face, and a very old parrot is missing.',
  ],
  lowMeter: 'You are running out of coffee.',
  shareQuestion: 'Four alarms, and three are nothing. Could you find the real one?',
  glossary,
  concepts: [
    'alert',
    'false alarm',
    'severity',
    'escalate',
    'baseline',
    'timeline',
    'cat a b',
    'outgoing traffic',
    'default password',
    'report',
    'clean backup',
    'cut',
    'uniq -c',
    'head -n 1',
    'sort -n -k',
  ],
  review,
  chapters,
  poster,
  crop: '560 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  showsCommands: true,
  drawings,
  forget: { 1: ['locked', 'watched'], 2: ['hand'], 3: ['admiral'], 4: ['camera'] },
  newState: (c) => ({
    ...shellState({ d: { [c.cwd[0]]: c.files() } }, c.cwd, 'larkspur'),
    blocked: [],
    ...c.setup?.(),
  }),
  commands: { ...textTools, ...alarmTools },
  onForbidden: () =>
    say('You think better of it. It is the middle of the night, and you are tired.'),
  prompt,
  complete: completePath,
  extraChips: visibleFiles,
  currentGoal: () => [state.task?.goal || '', ''],
  showHint() {
    const task: Task = state.task;
    tip('Hint: ' + (task.hintText ? task.hintText() : `type <code>${task.hint}</code>`));
  },
  run: runShell,
};
export default game;
