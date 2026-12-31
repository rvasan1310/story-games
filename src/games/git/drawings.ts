/** What the commands of One Night, Twice do. They stay small, so that the history behind them is in sight. */
import { cards, flow, node, page, paper, row, rowsOf, word } from '../../engine/draw';
import { historyOf, type Repo } from '../../engine/git/small';
import { arrow, b } from '../../engine/show';
import { state } from '../../engine/state';
import type { Draw } from '../../types';

const changes = (text = '') => rowsOf(text).filter((line) => /^[-+](?![-+]{2} )/.test(line));

const steps: Record<string, Draw> = {
  init: () => [
    'Starts to watch this folder. The memory is in a hidden folder called <b>.git</b>.',
    flow('this folder', '.git'),
  ],
  status: ({ text }) => {
    const names = rowsOf(text)
      .filter((line) => /^\s{2,}\S/.test(line) && !/\(use/.test(line))
      .map((line) => line.trim());
    return [
      'Shows what is <b>new or changed</b>, and what is ready to be saved. It changes nothing.',
      names.length ? cards(names) : row(node('nothing new', 'here')),
    ];
  },
  add: ({ args }) => [
    `Puts ${b(args[1] === '.' ? 'every change in this folder' : args[1])} into the next save. It is <b>not saved yet</b>.`,
    flow(args[1] === '.' ? 'all changes' : args[1], 'ready to save'),
  ],
  commit: ({ text = '' }) => [
    `Saves everything that is ready, as ${b(text.match(/([0-9a-f]{7})\]/)?.[1] || 'one moment')}.`,
    flow('ready to save', text.match(/\] (.*)/)?.[1] || 'saved'),
  ],
  diff: ({ text }) => [
    'Compares your files with the <b>last save</b>. Minus was there, and plus is there now.',
    page(changes(text), (line) => line[0] === '+'),
  ],
  log: ({ text }) => [
    `Lists the saved moments, with the <b>newest on top</b>: ${b(String(rowsOf(text).length))}.`,
    page(rowsOf(text)),
  ],
  show: ({ args, text }) => [
    `Opens one moment, ${b(args[1] || 'the last one')}: who, why, and what changed.`,
    page(changes(text), (line) => line[0] === '+'),
  ],
  restore: ({ args }) => [
    `Puts ${b(args.at(-1) || '')} back to how you saved it. The change is <b>gone for good</b>.`,
    row(node('last save'), arrow, paper(args.at(-1) || '', 'arrives')),
  ],
  branch: ({ text }) => [
    'Lists the timelines. The star shows where you are.',
    cards(rowsOf(text).map((line) => line.trim())),
  ],
  switch: ({ args }) => {
    const name = args.at(-1) || '';
    return args.includes('-c')
      ? [
          `Starts a new timeline called ${b(name)}, from this moment, and takes you there.`,
          flow('this moment', name),
        ]
      : [
          `Takes you to ${b(name)}. Your files change to how they are <b>there</b>.`,
          flow('here', name),
        ];
  },
  merge: ({ args, text = '' }) => {
    const name = word(args, 1);
    const repo: Repo = state.repo;
    return /CONFLICT/.test(text)
      ? [
          `Tries to bring ${b(name)} into ${b(repo.head)}. Both changed <b>the same line</b>, so Git stops and asks you.`,
          row(node(repo.head), arrow, node('?', 'shake'), node(name)),
        ]
      : [
          `Brings everything from ${b(name)} into ${b(repo.head)}.`,
          flow(name, `${repo.head} (${historyOf(repo).length} saves)`),
        ];
  },
  revert: ({ args }) => [
    `Makes a <b>new</b> save that does the opposite of ${b(args[1])}. The old one stays in the history.`,
    row(node(args[1]), arrow, node(`the opposite of ${args[1]}`, 'here arrives')),
  ],
};

export const drawings: Record<string, Draw> = {
  $git: (shown, data) => steps[shown.args[0]]?.(shown, data),
};
