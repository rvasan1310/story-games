/** The Room of Lost Letters: the regex game. */
import { escapeHtml } from '../../engine/text';
import { output, print, tip } from '../../engine/print';
import { replaying, state } from '../../engine/state';
import { passTask, spendTurn } from '../../engine/story';
import type { Game, Task } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';
import { compare, compile, light, readTray, search } from './search';
import { openPanel } from '../../engine/show';
import { drawSearch, drawSwap } from './drawings';
import { words, wordsAt } from './words';

/** Something extra to say about this exact mistake, if the chapter has it. */
const slip = (task: Task, typed: string) =>
  task.slips?.find(([pattern]) => pattern.test(typed))?.[1];

/** The player typed a pattern. Returns true, or what to say about it. */
function judgeSearch(task: Task, typed: string): true | string {
  const pattern = compile(typed);
  const tray = readTray(task.tray!);
  const hits = search(pattern, tray.lines);
  output(light(tray.lines, hits));
  if (!replaying) openPanel(...drawSearch(pattern.source, hits.length));
  const verdict = compare(hits, tray.wanted);
  if (verdict !== true) return `${verdict} ${slip(task, typed) || ''}`;
  if (task.groups && hits[0].groups.length !== task.groups)
    return hits[0].groups.length
      ? `You found them all. But that is ${hits[0].groups.length} group${hits[0].groups.length > 1 ? 's' : ''}, and it should be ${task.groups}. Put <code>(</code> and <code>)</code> around each piece.`
      : 'You found them all. Now put <code>(</code> and <code>)</code> around each piece, so that the sorter remembers it.';
  if (task.must && !task.must[0].test(typed)) return task.must[1];
  if (task.more) {
    // The next tray shows whether the pattern was right, or only right by luck.
    const next = readTray(task.more);
    const nextHits = search(pattern, next.lines);
    const again = compare(nextHits, next.wanted);
    if (again !== true) {
      tip('All of them! Then the next tray slides in.');
      output(light(next.lines, nextHits));
      return `${again} ${slip(task, typed) || 'It has to work for letters that you have not seen yet, too.'}`;
    }
  }
  return true;
}

/** The player typed a replacement, like $2 $1. */
function judgeSwap(task: Task, typed: string): true | string {
  const lines = task.tray!.map((line: string) => line.replace(new RegExp(task.swap!, 'g'), typed));
  output(escapeHtml(lines.join('\n')));
  const groups = new RegExp(task.swap!).exec(task.tray![0]);
  if (!replaying) openPanel(...drawSwap(typed, groups?.slice(1) || []));
  if (lines.join() === task.result!.join()) return true;
  return (
    slip(task, typed) ||
    `The first line should be <code>${escapeHtml(task.result![0])}</code>. The groups are <code>$1</code>, <code>$2</code>${task.swap!.split('(').length > 3 ? ' and <code>$3</code>' : ''}, and everything else stays the way you type it.`
  );
}

const game: Game = {
  id: 'regex',
  mode: 'line',
  title: 'The Room of Lost Letters',
  topic: 'Regex',
  pitch:
    'Four million letters that nobody could deliver. For forty years, somebody has been writing to a street that does not exist.',
  blurb: 'Search a whole room of letters with patterns, and find out who Ada Quill is.',
  meter: 'Lamp',
  sheetTitle: 'Patterns you know',
  counted: 'signs learned',
  theme: () => 'post',
  realNote:
    'Your patterns really ran, in the regex engine of your browser. Almost all of these signs work the same way in Python, in code editors and in many other programs.',
  outOfMeter: [
    'The lamp goes out',
    'It is quite dark. You can hear the rain, and the paper, which is never completely quiet. "It happens," says Mr. Pell, from somewhere on your left. "Sit. I will find the matches. I know where everything is."',
  ],
  lowMeter: 'The lamp is getting low.',
  shareQuestion: 'Could you find one person in four million letters?',
  glossary,
  concepts: ['plain text', 'greedy', 'piece by piece', '[abc]', '[^abc]'],
  review,
  chapters,
  poster,
  crop: '564 30 440 400',
  wideCrop: '440 0 660 460',
  scene,
  words,
  wordsAt,
  forget: { 2: ['rode'], 3: ['other'], 4: ['pell'] },
  /** Quick buttons are signs, not words, so they are typed without spaces around them. */
  tightChips: true,
  newState: () => ({}),
  prompt: () => (state.task?.swap ? 'replace with' : 'find'),
  currentGoal: () => [state.task?.goal || '', ''],
  onTask(task: Task) {
    // The new sign gets the first button, right away, because signs are hard to find on a phone.
    const signs = ([] as string[]).concat(task.learn || []);
    const fresh = signs.filter((name) => !game.concepts!.includes(name));
    state.chips = [...new Set([...fresh, ...state.chips])];
    if (task.swap) tip(`The sorter has found: <code>${escapeHtml(task.swap)}</code>`);
    output(escapeHtml(readTray(task.tray!).lines.join('\n')));
  },
  showHint: () => tip(`Hint: type <code>${escapeHtml(state.task.hint)}</code>`),
  run(typed) {
    const task: Task = state.task;
    print(`${task?.swap ? 'replace with' : 'find'} ${escapeHtml(typed)}`, 'cmd');
    if (!task) return;
    let verdict: true | string;
    try {
      verdict = task.swap ? judgeSwap(task, typed) : judgeSearch(task, typed);
    } catch (problem: any) {
      if (!problem.m) throw problem;
      output(escapeHtml(problem.m));
      tip(problem.t);
      return;
    }
    if (!task.free && !spendTurn()) return;
    if (verdict === true) passTask();
    else tip(verdict);
  },
};
export default game;
