/** What Linux part 3 and part 4 share. A part only brings its story, its files and its pictures. */
import { say, tip } from '../print';
import { state } from '../state';
import type { Task } from '../../types';
import { bashState, complete, prompt, runLine, visibleFiles } from './index';
import { bashDrawings } from './drawings';
import type { Node } from './files';

export const bashGame = {
  partOf: 'linux',
  song: 'linux',
  mode: 'line' as const,
  bash: true,
  counted: 'ideas learned',
  realNote:
    'These are real Linux commands. We checked hundreds of lines like these against a real Linux computer, and they gave the same answer.',
  showsCommands: true,
  briefDrawings: true,
  drawings: bashDrawings,
  newState: (c: any) => {
    const { root, ...extra } = c.computer() as { root: Node; [key: string]: any };
    return bashState(root, extra);
  },
  onForbidden: () => say('Your finger stops above Enter. That would delete the whole computer.'),
  prompt,
  complete,
  extraChips: visibleFiles,
  currentGoal: (): [string, string] => [state.task?.goal || '', ''],
  showHint() {
    const task: Task = state.task;
    tip('Hint: ' + (task.hintText ? task.hintText() : `type <code>${task.hint}</code>`));
  },
  run: runLine,
};
