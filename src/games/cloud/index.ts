/** The Lemon Cake Incident: the cloud game. */
import { say, tip } from '../../engine/print';
import { completePath, prompt, runShell, shellState, visibleFiles } from '../../engine/shell';
import { state } from '../../engine/state';
import type { Game, Task } from '../../types';
import { textTools } from '../cyber2/commands';
import { aws } from './account';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

const game: Game = {
  id: 'cloud',
  mode: 'line',
  title: 'The Lemon Cake Incident',
  topic: 'Cloud',
  pitch:
    "Your grandmother's bakery is suddenly famous, and her website runs on a smoking laptop. Move it to the cloud.",
  blurb:
    'Rent a computer, hide a secret recipe, find a stolen key and survive two million visitors.',
  meter: 'Sugar',
  sheetTitle: 'Cloud you know',
  counted: 'ideas learned',
  theme: () => 'lemon',
  realNote:
    'These are real AWS commands, with shorter answers. Nothing here is connected to Amazon, and nothing costs money. On a real account it does, so set a budget alarm first.',
  outOfMeter: [
    'Out of sugar',
    'You sit down on a sack of flour, only for a moment. When you wake up, there is a tea towel over you, the way you would do it for a bird, and a slice of cake next to your hand.',
  ],
  lowMeter: 'You have not eaten since breakfast, and you are in a bakery.',
  shareQuestion: 'Could you keep a bakery online while two million people look for one cake?',
  glossary,
  concepts: Object.keys(glossary),
  review,
  chapters,
  poster,
  crop: '540 120 460 340',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  showsCommands: true,
  drawings,
  forget: { 1: ['wall'], 2: ['told'], 3: ['when'], 4: ['wrote'] },
  newState: (c) => ({
    ...shellState({ d: { [c.cwd[0]]: { d: c.files() } } }, c.cwd, 'bakery'),
    account: c.account(),
  }),
  commands: { ...textTools, aws },
  onForbidden: () => say('You think better of it. Nana is watching.'),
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
