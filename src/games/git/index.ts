/** One Night, Twice: the Git game. */
import type { Snapshot } from '../../engine/git/compare';
import { runGit, newRepo, type Desk } from '../../engine/git/small';
import { tip } from '../../engine/print';
import { completePath, file, prompt, runShell, shellState, visibleFiles } from '../../engine/shell';
import { state } from '../../engine/state';
import type { Game, Task } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

const asFiles = (texts: Snapshot) =>
  Object.fromEntries(Object.entries(texts).map(([name, text]) => [name, file(text, 'you')]));

/** Lets Git read and change the files the player sees with ls and cat. */
const desk: Desk = {
  read: () =>
    Object.fromEntries(Object.entries<any>(state.root.d.case.d).map(([name, f]) => [name, f.t])),
  write(files) {
    state.root.d.case.d = asFiles(files);
    state.seen.push(...Object.keys(files));
  },
};

const game: Game = {
  id: 'git',
  mode: 'line',
  title: 'One Night, Twice',
  topic: 'Git',
  pitch:
    'A clock has stopped, its keeper is gone, and the night keeps changing. Save it before it does.',
  blurb: 'Use real Git commands to save, split and rewind one very strange night.',
  meter: 'Lamp',
  sheetTitle: 'Git you know',
  counted: 'ideas learned',
  theme: () => 'noir',
  realNote:
    'These are real Git commands. Developers use them every day to save and share their work.',
  outOfMeter: [
    'Lights out',
    'The lamp burns down and goes out. Somewhere below, on the stairs, you hear your own footsteps coming up.',
  ],
  lowMeter: 'The lamp is burning low.',
  shareQuestion: 'If you could undo one night, would you?',
  glossary,
  concepts: ['conflict'],
  review,
  chapters,
  poster,
  crop: '530 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  showsCommands: true,
  briefDrawings: true,
  drawings,
  forget: { 1: ['told'], 2: ['ida'], 3: ['believe'], 4: ['midnight', 'stood'] },
  newState(c) {
    const repo = c.past?.() || null;
    const files: Snapshot = repo ? { ...repo.staged } : c.files;
    return { ...shellState({ d: { case: { d: asFiles(files) } } }, ['case'], 'tower'), repo, desk };
  },
  commands: {
    git(args) {
      if (args[0] === 'init') {
        const again = !!state.repo;
        state.repo ??= newRepo();
        return `${again ? 'Reinitialized existing' : 'Initialized empty'} Git repository in ~/.git/`;
      }
      return runGit(state.repo, desk, args);
    },
  },
  prompt,
  complete: completePath,
  extraChips: visibleFiles,
  currentGoal: () => [state.task?.goal || '', ''],
  showHint() {
    const task: Task = state.task;
    tip(
      'Hint: ' +
        (task.hintText
          ? task.hintText()
          : `type <code>${(task.hint as string).replace(/>/g, '&gt;')}</code>`),
    );
  },
  run: runShell,
};
export default game;
