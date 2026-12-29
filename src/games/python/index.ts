/** Pip and the Storm: the Python game. */
import { escapeHtml } from '../../engine/dom';
import { runPython } from '../../engine/python';
import { output, print, tip } from '../../engine/print';
import { passTask, spendTurn } from '../../engine/story';
import type { Game, Task } from '../../types';
import { game, log, state } from '../../engine/state';
import { poster, scene } from './art';
import { chapters, errorTips, glossary } from './chapters';
import { review } from './review';
import { showMemory } from './memory';
import { showValue } from './values';
import { basics } from './words';

const MAX_LINES = 14;
const python: Game = {
  id: 'python',
  mode: 'code',
  title: 'Pip and the Storm',
  topic: 'Python',
  pitch: 'A dark lighthouse, a ferry in trouble and a robot that only understands Python.',
  blurb: 'Write real Python to wake a robot, climb a lighthouse and guide a ferry home.',
  meter: 'Battery',
  sheetTitle: 'Python you know',
  counted: 'ideas learned',
  theme: () => 'rust',
  realNote: 'This is real Python. The same code works on any computer that has Python.',
  outOfMeter: [
    'Flat battery',
    "Pip's face fades to a single dot, then to nothing. Out in the dark, the horn sounds once more.",
  ],
  shareQuestion: 'Which two would you save: the light, the horn or the robot?',
  glossary,
  words: basics,
  onRun: (result) => showMemory(result),
  review,
  chapters,
  poster,
  showMiddle: true,
  crop: '520 0 460 460',
  wideCrop: '420 0 640 460',
  scene,
  forget: { 1: ['cold', 'pname'], 2: ['warned'], 4: ['copy', 'forgot'] },
  prompt: () => 'Python',
  currentGoal: () => [state.task?.goal || '', ''],
  /** Python tasks start with some variables already made. Tell the player which ones. */
  onTask(task: Task) {
    if (task.input)
      tip(
        `When your code asks with <code>input()</code>, the answer will be: ${task.input.map((x) => `<code>${escapeHtml(x)}</code>`).join(', then ')}`,
      );
    if (!task.set) return;
    const list = Object.entries(task.set).map(
      ([name, value]) => `<code>${name} = ${escapeHtml(showValue(value))}</code>`,
    );
    tip('Already set for you: ' + list.join(', '));
  },
  /** First press gives a nudge, second press gives one possible answer. */
  showHint() {
    const [nudge, answer] = state.task.hint;
    if (!state.hintsShown) {
      state.hintsShown = 1;
      tip('Hint: ' + nudge);
      tip('Press Hint again to see one way to write it.');
      return;
    }
    tip('One way to write it:');
    output(`<b class="answer">${escapeHtml(answer)}</b>`);
  },
  run(code) {
    print(escapeHtml(code), 'cmd src');
    const task: Task = state.task;
    /** Runs the same code again with other values, or another `world`: files and input. */
    const again = (vars?: Record<string, any>, world = {}) =>
      runPython(code, vars || task.set, {
        files: task.files,
        input: task.input,
        seed: log.length,
        ...world,
      });
    const result = again();
    if (result.shown) {
      const lines = result.shown.replace(/\n$/, '').split('\n');
      const more = lines.length - MAX_LINES;
      output(
        escapeHtml(lines.slice(0, MAX_LINES).join('\n')) +
          (more > 0 ? `\n<i>... and ${more} more lines</i>` : ''),
      );
    }
    if (result.err) {
      output(`line ${result.err.l}\n${result.err.t}: ${escapeHtml(result.err.m)}`);
      tip(
        ((/positional arg|no arguments/.test(result.err.m)
          ? 'Count the values between the brackets, and compare them with the <code>def</code>. Inside a class, the first one is always <code>self</code>.'
          : errorTips[result.err.t]) ||
          'Read the last line of the error first. It says what went wrong.') +
          ' Mistakes cost no battery.',
      );
      return;
    }
    game.onRun?.(result);
    if (!spendTurn()) return;
    const verdict = task.check(result, again);
    if (verdict === true) passTask(result);
    else if (verdict) tip(verdict);
  },
};
export default python;
