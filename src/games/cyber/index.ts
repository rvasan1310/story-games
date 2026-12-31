/** Something Is Loose: the cybersecurity game. */
import { diffLines } from '../../engine/git/compare';
import { say, tip } from '../../engine/print';
import { sha256 } from '../../engine/sha256';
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
import { review } from './review';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

const ACCOUNTS = ['priya', 'marlo', 'vet', 'finch', 'you'];

/** Reads one file for a command, or stops with a clear error. */
function readFile(command: string, path: string): string {
  const found = find(path);
  if (found.err) fail(`${command}: ${path}: ${found.err}`, 'Check the name with <code>ls</code>.');
  if (found.n.d)
    fail(`${command}: ${path}: Is a directory`, 'That is a folder. Name a file inside it.');
  state.events.push(['read', { file: found.parts.at(-1) }]);
  return found.n.t;
}

const RESPONSES: Record<string, string> = {
  'isolate.sh': 'Cutting the gate network off from the outside... done.',
  'save-evidence.sh': 'Copying every log to a safe place... done.',
  'restore.sh': 'Wiping the gate system and rebuilding it from the backup... done.',
  'tell-everyone.sh': 'Sending a calm message to staff and visitors... done.',
  'pay.sh': 'Sending payment... done.',
};

const game: Game = {
  id: 'cyber',
  mode: 'line',
  title: 'Something Is Loose',
  topic: 'Cybersecurity',
  pitch:
    'First day in the security office of a zoo. A gate opened by itself at 3 a.m., and there is a penguin at your desk.',
  blurb:
    'Spot the fake email, follow the clues in the logs, and stop an attack before the gates open.',
  meter: 'Coffee',
  sheetTitle: 'Security you know',
  counted: 'ideas learned',
  theme: () => 'jungle',
  realNote:
    'These are real tools and real habits. Security teams use them every day. Some commands need admin rights on a real computer.',
  outOfMeter: [
    'Out of coffee',
    'Your eyes close for one second. When you open them, it is dark outside, and there is an otter in the filing cabinet.',
  ],
  lowMeter: 'You are running out of coffee.',
  shareQuestion: 'Could you stop a zoo from being hacked?',
  glossary,
  concepts: [
    'phishing',
    "sender's address",
    'brute force',
    'hash',
    'passphrase',
    'two-step sign-in',
    'contain',
    'evidence',
    'backup',
  ],
  review,
  chapters,
  poster,
  showMiddle: true,
  crop: '540 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  showsCommands: true,
  drawings,
  forget: { 1: ['kind'], 2: ['octopus'], 3: ['twoStep'], 4: ['photo', 'checked'] },
  newState: (c) => ({
    ...shellState({ d: { desk: { d: c.files() } } }, c.cwd, 'larkspur'),
    blocked: [],
    locked: [],
    ran: [],
  }),
  commands: {
    sha256sum(args, input) {
      if (!args.length && input == null)
        fail('sha256sum: missing file name', 'For example: <code>sha256sum a.txt</code>');
      if (!args.length) return `${sha256(input!)}  -`;
      return args.map((path) => `${sha256(readFile('sha256sum', path))}  ${path}`).join('\n');
    },
    diff(args) {
      if (args.length !== 2)
        fail('diff: it needs two files', 'For example: <code>diff old.txt new.txt</code>');
      const [before, after] = args.map((path) => readFile('diff', path));
      const signs: Record<string, string> = { '-': '< ', '+': '> ' };
      return diffLines(before, after)
        .filter((line) => line[0] !== ' ')
        .map((line) => signs[line[0]] + line.slice(1))
        .join('\n');
    },
    ufw(args) {
      const [action, word, address] = args;
      if (action === 'status')
        return `Status: active\n${state.blocked.map((ip: string) => `DENY   ${ip}`).join('\n') || '(nothing blocked)'}`;
      if (action !== 'deny' || word !== 'from' || !address)
        fail(
          'ERROR: Invalid syntax',
          'It reads like a sentence: <code>ufw deny from 203.0.113.77</code>',
        );
      if (!/^\d+(\.\d+){3}$/.test(address))
        fail('ERROR: Bad source address', 'It needs an address made of four numbers.');
      if (address.startsWith('10.0.8.'))
        fail(
          'You stop yourself just in time.',
          'That address is inside the zoo. You would be locking out your own staff.',
        );
      state.blocked.push(address);
      return 'Rule added';
    },
    usermod(args) {
      const [flag, name] = args;
      if (!['-L', '-U'].includes(flag) || !name)
        fail(
          'Usage: usermod -L ACCOUNT',
          'A capital L locks an account. For example: <code>usermod -L vet</code>',
        );
      if (!ACCOUNTS.includes(name))
        fail(`usermod: user '${name}' does not exist`, `The accounts are ${ACCOUNTS.join(', ')}.`);
      if (name === 'you') fail('You stop yourself just in time.', 'That is your own account.');
      state.locked =
        flag === '-L' ? [...state.locked, name] : state.locked.filter((x: string) => x !== name);
      return '';
    },
  },
  /** The response scripts in chapter 5. Each one can only be used once. */
  runFile(name) {
    if (!(name in RESPONSES)) return '';
    if (state.ran.includes(name)) fail(`${name} has already run`, 'Choose a different one.');
    state.ran.push(name);
    const left = 3 - state.ran.length;
    state.tips.push(
      left
        ? `Six minutes gone. You have time for ${left} more.`
        : 'That was your last six minutes.',
    );
    if (left === 0)
      state.gateOpen =
        !state.ran.includes('restore.sh') ||
        state.ran.includes('pay.sh') ||
        state.ran.indexOf('restore.sh') < state.ran.indexOf('isolate.sh') ||
        !state.ran.includes('isolate.sh');
    return RESPONSES[name];
  },
  onForbidden: () => say('You think better of it. That is how the last computer person left.'),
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
