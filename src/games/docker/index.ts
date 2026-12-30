/** The Elephant in the Box: the Docker game. */
import { say, tip } from '../../engine/print';
import { completePath, prompt, runShell, shellState, visibleFiles } from '../../engine/shell';
import { state } from '../../engine/state';
import type { Game, Task } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { docker } from './engine';
import { review } from './review';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

const game: Game = {
  id: 'docker',
  mode: 'line',
  title: 'The Elephant in the Box',
  topic: 'Docker',
  pitch:
    'A small circus, a different computer in every town, and a tin elephant who only works on one of them.',
  blurb:
    'Pack programs into boxes that run anywhere, find out why one stopped, and save a guest book.',
  meter: 'Courage',
  sheetTitle: 'Docker you know',
  counted: 'ideas learned',
  theme: () => 'tent',
  realNote:
    'These are real Docker commands, with shorter answers. The lists show fewer columns than usual, which is a setting that Docker really has.',
  outOfMeter: [
    'The show goes on',
    'You sit down behind the curtain and put your head on your knees. After a while, something cold and round leans against your shoulder. It smells of oil. You stay there until the music stops.',
  ],
  lowMeter: 'Your hands are shaking a little. Every performer has that, says Tilda.',
  shareQuestion: 'Could you unpack a whole circus on a computer that you have never seen?',
  glossary,
  concepts: Object.keys(glossary),
  review,
  chapters,
  poster,
  crop: '540 40 440 400',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  showsCommands: true,
  drawings,
  forget: { 4: ['mailed'] },
  newState: (c) => ({
    ...shellState({ d: { [c.cwd[0]]: { d: c.files() } } }, c.cwd, 'circus'),
    ...c.setup(),
  }),
  commands: { docker },
  onForbidden: () => say('You think better of it. The show is in an hour.'),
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
