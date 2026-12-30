/** Wake up, Pod 7: the Linux game. */
import {
  runShell,
  completePath,
  shellState,
  visibleFiles,
  folder,
  prompt,
} from '../../engine/shell';
import { output, print, tip } from '../../engine/print';
import { escapeHtml } from '../../engine/dom';
import { chapter } from '../../engine/story';
import type { Game } from '../../types';
import { state } from '../../engine/state';
import { poster, scene } from './art';
import { chapters, orin } from './chapters';
import { review } from './review';
import { words, wordsAt } from './words';

const linux: Game = {
  id: 'linux',
  mode: 'line',
  title: 'Wake up, Pod 7',
  topic: 'Linux',
  pitch: 'You wake on a dying spaceship. The only thing working is an old terminal.',
  blurb: "Type real Linux commands. Decide who to trust. Get everyone home, or don't.",
  meter: 'Air',
  sheetTitle: 'Commands you know',
  counted: 'commands learned',
  theme: (n) => (n === 5 ? 'blue' : n ? 'teal' : 'red'),
  realNote: 'These are real commands. They work in a Linux or Mac terminal too.',
  outOfMeter: [
    'Out of breath',
    'The last of the air thins out. Your fingers slip off the keys. Somewhere, a camera turns away.',
  ],
  shareQuestion: "Would you trust the ship's AI?",
  glossary: {
    ls: 'lists what is in a folder',
    'ls -a': 'also shows hidden files',
    cat: 'prints what is in a file',
    cd: 'moves you to another folder',
    grep: 'finds lines that contain a word',
    'chmod +x': 'lets a file run as a program',
    './file': 'runs a program in this folder',
    who: 'shows who is logged in',
    'ps aux': 'lists every running program',
    kill: 'stops a program by its number',
    tail: 'shows the last lines of a file',
    find: 'searches folders for a file name',
    '|': "sends one command's output into the next",
    'ls -l': 'shows owners and permissions',
    'chmod +r': 'lets a file be read',
    mv: 'moves or renames a file',
    cp: 'copies a file',
    echo: 'prints the words you give it',
    '>': 'puts output in a file, replacing it',
    '>>': 'adds output to the end of a file',
  },
  review,
  chapters,
  poster,
  showsCommands: true,
  crop: '600 0 460 460',
  wideCrop: '270 40 800 330',
  scene,
  words,
  wordsAt,
  forget: { 1: ['radio'], 2: ['ghost'], 4: ['vale'] },
  newState: (c, n) => ({
    ...shellState(folder({ ship: folder(c.files()) }), ['ship', ...c.cwd], 'halcyon'),
    who: c.who,
    procs: c.procs?.() || [
      ['orin', 88, 'orin --watch'],
      ['orin', 91, 'air_control'],
      ['you', 204, 'bash'],
    ],
    lit: n > 1,
    off: false,
  }),
  prompt,
  complete: completePath,
  extraChips: visibleFiles,
  currentGoal: () => chapter().goal(),
  showHint: () => tip('Hint: ' + chapter().goal()[1]),
  onForbidden: (command) =>
    orin(
      command === 'sudo'
        ? 'Nice try. I have been told about this.'
        : 'Please do not delete parts of the ship you are standing in.',
    ),
  run(input) {
    if (state.ask) {
      print(prompt(true) + ' ' + escapeHtml(input), 'cmd');
      chapter().ask(input);
    } else runShell(input);
  },
};
export default linux;
