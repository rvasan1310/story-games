/** What each Git command does, in one sentence and one picture. The history itself is behind it. */
import { cards, flow, node, page, paper, row, rowsOf } from '../draw';
import { arrow, b } from '../show';
import type { Draw } from '../../types';

const plain = (args: string[]) => args.slice(1).filter((arg) => arg[0] !== '-');
const changes = (text = '') => rowsOf(text).filter((line) => /^[-+](?![-+]{2} )/.test(line));
const code = (text = '') => text.match(/[ (]([0-9a-f]{7})\]/)?.[1] || 'one commit';
const looks = (text = '', most = 5) => page(rowsOf(text), undefined, most);
const has = (args: string[], ...names: string[]) => args.some((arg) => names.includes(arg));

const steps: Record<string, Draw> = {
  init: () => [
    'Starts to watch this folder. The memory is in the hidden folder <b>.git</b>.',
    flow('this folder', '.git'),
  ],
  config: ({ args }) => {
    const [key, value] = plain(args);
    return value
      ? [
          `Remembers a setting: ${b(key)} is ${b(value)}.`,
          flow(value, has(args, '--global') ? 'for all your projects' : 'for this project'),
        ]
      : ['Shows your settings.', row(node(key || 'settings', 'here'))];
  },
  clone: ({ args }) => [
    'Copies the whole project <b>and its whole history</b> to your computer.',
    flow(
      'the hub',
      plain(args)[1] || plain(args)[0]?.split('/').pop()?.replace('.git', '') || 'here',
    ),
  ],
  remote: ({ text }) => [
    'Shows where the shared copy is. Its short name is <b>origin</b>.',
    looks(text),
  ],
  status: ({ text = '' }) => {
    const names = rowsOf(text)
      .filter((line) => /^\t/.test(line))
      .map((line) => line.trim());
    return [
      'Shows where you are, and what is <b>not saved yet</b>. It changes nothing.',
      names.length ? cards(names) : row(node('nothing new', 'here')),
    ];
  },
  add: ({ args }) => [
    'Puts this into the next commit. It is <b>not saved yet</b>.',
    flow(has(args, '.', '-A') ? 'all changes' : plain(args).join(' '), 'ready to save'),
  ],
  commit: ({ args, text = '' }) =>
    has(args, '--amend')
      ? [
          'Makes the last commit <b>again</b>, with what you changed. It gets a new code.',
          row(node('the last one', 'stopped'), arrow, node(code(text), 'here arrives')),
        ]
      : [
          `Saves everything that was ready, as ${b(code(text))}. For now <b>only on your computer</b>.`,
          flow('ready to save', text.match(/\] (.*)/)?.[1] || 'saved'),
        ],
  log: ({ args, text }) => [
    has(args, '--graph')
      ? 'Draws how the branches split and join. The <b>newest is on top</b>.'
      : args.some((arg) => arg.includes('..'))
        ? 'Shows the commits that are on the <b>second</b> branch, and not on the first.'
        : has(args, '-S') || args.some((arg) => /^-S/.test(arg))
          ? 'Shows the commits where <b>that text</b> came or went.'
          : has(args, '--')
            ? 'Shows only the commits that changed <b>that file</b>.'
            : 'Shows what happened, with the <b>newest on top</b>.',
    looks(text, 2),
  ],
  reflog: ({ text }) => [
    'Shows every place where <b>you</b> have been, also the ones that are in no branch any more.',
    looks(text, 2),
  ],
  blame: ({ text }) => [
    'Shows for every line <b>who</b> wrote it, and in which commit.',
    looks(text, 2),
  ],
  show: ({ text }) => [
    'Opens one commit: who, when, why, and what changed.',
    page(changes(text), (line) => line[0] === '+'),
  ],
  diff: ({ text }) => [
    'Compares. <b>Minus</b> was there, and <b>plus</b> is there now.',
    page(changes(text), (line) => line[0] === '+'),
  ],
  restore: ({ args }) =>
    has(args, '--staged', '-S')
      ? [
          `Takes ${b(plain(args).at(-1) || '')} out of the next commit. The file itself stays as it is.`,
          row(node('next commit', 'stopped'), arrow, paper(plain(args).at(-1) || '', 'arrives')),
        ]
      : [
          `Puts ${b(plain(args).at(-1) || '')} back to how it was saved. What you changed is <b>gone for good</b>.`,
          row(node('saved'), arrow, paper(plain(args).at(-1) || '', 'arrives')),
        ],
  branch: ({ args, text = '' }) =>
    has(args, '-d', '-D')
      ? [
          `Takes away the <b>name</b> ${b(plain(args)[0] || '')}. Commits that are in another branch stay.`,
          row(node(plain(args)[0] || '', 'stopped')),
        ]
      : plain(args).length
        ? [
            `Puts a new name, ${b(plain(args)[0])}, on a commit. You stay where you are.`,
            flow(plain(args)[1] || 'this commit', plain(args)[0]),
          ]
        : [
            'Lists the branches. The star is where you are.',
            cards(rowsOf(text).map((line) => line.trim().slice(0, 34))),
          ],
  switch: ({ args }) => {
    const name = plain(args)[0] || 'back';
    return has(args, '-c', '-C')
      ? [
          `Starts a new branch, ${b(name)}, and takes you there.`,
          flow(plain(args)[1] || 'this commit', name),
        ]
      : has(args, '--detach')
        ? [
            'Takes you to an old commit, <b>only to look</b>. No branch comes along.',
            flow('now', name),
          ]
        : [`Takes you to ${b(name)}. Your files change to how they are there.`, flow('here', name)];
  },
  fetch: () => [
    'Asks the hub what is new. Your own files and branches <b>do not change</b>.',
    flow('the hub', 'origin/main'),
  ],
  pull: ({ args, text = '' }) =>
    /CONFLICT/.test(text)
      ? [
          'Got the new commits, but both of you changed <b>the same line</b>. Now you decide.',
          row(node('yours'), arrow, node('?', 'shake'), node('theirs')),
        ]
      : has(args, '--rebase')
        ? [
            'Fetches, and then puts <b>your</b> commits on top of the new ones.',
            flow('the hub', 'main', 'yours on top'),
          ]
        : [
            'Fetches what is new, <b>and</b> brings it into your branch.',
            flow('the hub', 'origin/main', 'your branch'),
          ],
  push: ({ args }) =>
    has(args, '--force-with-lease', '--force', '-f')
      ? [
          '<b>Replaces</b> the branch on the hub with yours. With lease: only if nobody else was there.',
          row(node('the old one', 'stopped'), arrow, node('yours', 'here arrives')),
        ]
      : has(args, '--delete')
        ? ['Takes the branch away from the hub.', row(node(plain(args).at(-1) || '', 'stopped'))]
        : [
            'Sends your commits to the hub, where <b>the others</b> can get them.',
            flow('your computer', 'the hub'),
          ],
  merge: ({ args, text = '' }) =>
    /CONFLICT/.test(text)
      ? [
          'Both sides changed <b>the same line</b>, so Git stops and asks you.',
          row(node('yours'), arrow, node('?', 'shake'), node(plain(args)[0] || 'theirs')),
        ]
      : has(args, '--abort')
        ? ['Stops the merge. Everything is as it was before.', row(node('the merge', 'stopped'))]
        : [
            `Brings everything from ${b(plain(args)[0] || '')} into your branch.`,
            flow(plain(args)[0] || '', 'your branch'),
          ],
  revert: ({ args }) => [
    'Makes a <b>new</b> commit that does the opposite. The old one stays.',
    row(node(plain(args)[0] || ''), arrow, node('the opposite', 'here arrives')),
  ],
  'cherry-pick': ({ args }) => [
    'Copies <b>one commit</b> to your branch. The rest of that branch stays where it is.',
    flow(plain(args)[0] || 'one commit', 'your branch'),
  ],
  stash: ({ args }) =>
    has(args, 'pop', 'apply')
      ? ['Takes your changes <b>out of the drawer</b> again.', flow('the drawer', 'your files')]
      : has(args, 'list')
        ? ['Shows what is in the drawer.', row(node('the drawer', 'here'))]
        : [
            'Puts your unsaved changes <b>in a drawer</b>. The folder is clean now.',
            flow('your changes', 'the drawer'),
          ],
  reset: ({ args }) =>
    has(args, '--soft')
      ? [
          'Moves the branch back. Everything from those commits is <b>ready to save</b> again.',
          row(node('commits', 'stopped'), arrow, node('ready to save', 'here arrives')),
        ]
      : has(args, '--hard')
        ? [
            'Moves the branch, <b>and your files too</b>. Changes that were not saved are gone.',
            flow('here', plain(args)[0] || 'the last commit'),
          ]
        : [
            'Moves the branch back, or takes files out of the next commit. Your files stay as they are.',
            flow('ready to save', 'your files'),
          ],
  rebase: ({ args, text = '' }) =>
    /CONFLICT/.test(text)
      ? [
          'One of your commits does not fit. Git stops there, and <b>waits for you</b>.',
          row(node('main'), arrow, node('?', 'shake'), node('yours')),
        ]
      : has(args, '--abort')
        ? ['Stops. Everything is as it was before.', row(node('the rebase', 'stopped'))]
        : has(args, '-i')
          ? [
              'Goes through your commits with <b>your list</b>: keep, join, rename or drop.',
              flow('your commits', 'your list', 'new commits'),
            ]
          : [
              'Takes your commits off, and puts them <b>on top</b> of the other branch. They get new codes.',
              flow(plain(args)[0] || 'main', 'yours on top'),
            ],
  bisect: ({ text }) => [
    'Always tries the one <b>in the middle</b>. Every answer throws away half of them.',
    looks(text, 3),
  ],
  tag: ({ args }) => [
    `Puts a name on this commit that <b>never moves</b>.`,
    plain(args).length ? flow('this commit', plain(args)[0]) : row(node('tags', 'here')),
  ],
  describe: ({ text = '' }) => [
    'Says how far you are from the last tag.',
    row(node(text.trim(), 'here')),
  ],
  rm: ({ args }) =>
    has(args, '--cached')
      ? [
          'Git <b>forgets</b> this file from now on. It stays on your computer.',
          row(node('Git', 'stopped'), paper(plain(args)[0] || '')),
        ]
      : ['Deletes the file, and tells Git about it.', row(node(plain(args)[0] || '', 'stopped'))],
  mv: ({ args }) => [
    'Gives the file another name. Git knows that it is <b>the same file</b>.',
    flow(...plain(args).slice(0, 2)),
  ],
  clean: ({ args }) => [
    has(args, '-n')
      ? 'Shows which files Git does not know. <b>Nothing is deleted yet</b>.'
      : 'Deletes the files that Git does not know. <b>They do not come back</b>.',
    row(node('unknown files', has(args, '-n') ? 'here' : 'stopped')),
  ],
};
const pulls: Record<string, Draw> = {
  create: () => [
    'Opens a <b>pull request</b>: please look at my branch before it goes into main.',
    flow('your branch', 'the others', 'main'),
  ],
  view: ({ text }) => ['Shows the request, and what people said about it.', looks(text)],
  list: ({ text }) => ['Shows the requests that are waiting.', looks(text)],
  diff: ({ text }) => [
    'Shows what the request would change.',
    page(changes(text), (line) => line[0] === '+'),
  ],
  review: ({ args }) =>
    has(args, '--approve', '-a')
      ? ['You read it, and you say yes.', flow('you', 'approved')]
      : ['You read it, and you say what should be different.', flow('you', 'please change this')],
  merge: () => [
    'Brings the branch into main, <b>on the hub</b>. You do not have it at home yet.',
    flow('the branch', 'main on the hub'),
  ],
};
export const gitDrawings: Record<string, Draw> = {
  $git: (shown, data) =>
    Object.hasOwn(steps, shown.args[0]) ? steps[shown.args[0]](shown, data) : undefined,
  $gh: (shown, data) =>
    Object.hasOwn(pulls, shown.args[1]) ? pulls[shown.args[1]](shown, data) : undefined,
};
