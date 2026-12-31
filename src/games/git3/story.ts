/** The project of the tower clock, and what is in it when each chapter begins. */
import { at, dir, type Node } from '../../engine/bash/files';
import { addTo, cloned, folder, past, type Past, type Repo } from '../../engine/git';

export const NOW = at(12, 20, 23, 0);
export const URL = 'git@hub:tower/clock.git';

export const gears = (big = 96, small = 48, moon = 12) =>
  `big wheel    ${big}\nsmall wheel  ${small}\nmoon wheel   ${moon}\n`;
const hammer = (spring = 0) => `hammer  6\nrope    2\nspring  ${spring}\n`;
const HOURS = `#!/bin/bash
# How many hours does this clock have?
big=$(awk '/big/ {print $3}' gears.txt)
small=$(awk '/small/ {print $3}' gears.txt)
moon=$(awk '/moon/ {print $3}' gears.txt)
hours=$(( big * moon / small ))
echo "$hours hours"
[ "$hours" = 24 ]
`;
const NOON = `#!/bin/bash
# How often does the bell strike at noon?
hammer=$(awk '/hammer/ {print $2}' bell.txt)
rope=$(awk '/rope/ {print $2}' bell.txt)
spring=$(awk '/spring/ {print $2}' bell.txt)
strokes=$(( hammer * rope + spring ))
echo "$strokes strokes"
[ "$strokes" = 12 ]
`;
export const MOON = 'The moon wheel turns once a month.\nIt is silver, and it squeaks.\n';
const desk = (files: Record<string, Node>) => dir({ home: dir({ you: dir(files) }) });
const place = (repo: Repo, extra: Record<string, string> = {}, hub: Record<string, Repo> = {}) => ({
  root: desk({ tower: folder(repo, extra) }),
  cwd: ['home', 'you', 'tower'],
  project: repo,
  now: NOW,
  hub,
});

/* ---------- chapter 1 ---------- */

export const FIRST_LAST = 'Oli the big wheel';
export const first = () =>
  place(
    past(NOW, [
      ['Osric', 'Describe the clock', { 'gears.txt': gears(), 'moon.txt': MOON }],
      ['Ida', 'Count the bolts', { 'bolts.txt': 'bolts  31\n' }],
      ['Ida', 'Shorten the text about the moon', { 'moon.txt': 'Moon wheel: ok.\n' }],
      ['you', FIRST_LAST, { 'oil.txt': 'big wheel    oiled\nsmall wheel  dry\n' }],
    ]),
    { 'bolts.txt': 'bolts  32\n' },
  );
export const WIP: Past[] = [
  ['you', 'wip', { 'stairs.txt': 'step 14  loose\n' }],
  ['you', 'wip again', { 'stairs.txt': 'step 14  one nail\n' }],
  ['you', 'now it really works', { 'stairs.txt': 'step 14  two nails, holds\n' }],
];

/* ---------- chapter 2 ---------- */

export const PAGES = [
  'I am the new keeper. The stairs have two hundred steps. I counted twice.',
  'Agnes comes on Sundays, and winds the clock with me. She does not talk much.',
  'I asked her why the night feels short up here. She said: because it is.',
  'She showed me her commits. One of them has no reason in it. I asked. She went home.',
  'Agnes has died. I found out that I still do not know what she did to my clock.',
];
export function second() {
  let diary = '';
  const steps: Past[] = PAGES.map((page, i) => {
    diary += `Page ${i + 1}. ${page}\n`;
    return ['Osric', `Page ${i + 1}`, { 'diary.txt': diary }] as Past;
  });
  const repo = past(NOW, [
    ...steps,
    ['Ida', 'Test the pen', { 'diary.txt': diary + 'asdf asdf pen pen pen\n' }],
  ]);
  addTo(repo, NOW, [
    [
      'Ida',
      'Write down when it snows',
      { 'snow.txt': 'It snows at three. Always at three.\n' },
      { branch: 'snow' },
    ],
  ]);
  repo.been = repo.been.filter((one) => !one.what.includes('snows'));
  return place(repo, {
    'shavings-1.tmp': 'metal\n',
    'shavings-2.tmp': 'metal\n',
    'shavings-3.tmp': 'metal\n',
  });
}

/* ---------- chapter 3 ---------- */

export const LAMP = 'lamp on the stairs   on at five\nlamp at the top      red\n';
const BASE: Past[] = [
  [
    'Osric',
    'Describe the clock',
    {
      'gears.txt': gears(96, 50),
      'lamp.txt': 'lamp on the stairs   on at five\nlamp at the top      white\n',
    },
  ],
  ['Ida', 'Describe the bell', { 'bell.txt': hammer(1) }],
];
export function third() {
  const hub = past(NOW - 600, [
    ...BASE,
    ['you', 'Draw the chime', { 'chime.txt': 'ding\n' }, { branch: 'chime' }],
  ]);
  const repo = cloned(hub, URL, ['main', 'chime']);
  addTo(
    repo,
    NOW,
    [
      ['you', 'Add the low bell', { 'chime.txt': 'ding\ndong\n' }, { branch: 'chime' }],
      ['you', 'Make the top lamp red', { 'lamp.txt': LAMP }, { branch: 'lamp' }],
      ['you', 'rope', { 'ropes.txt': 'rope 1\n' }, { branch: 'ropes' }],
      ['you', 'typo', { 'ropes.txt': 'rope 1  new\n' }, { branch: 'ropes' }],
      ['you', 'forgot one', { 'ropes.txt': 'rope 1  new\nrope 2  new\n' }, { branch: 'ropes' }],
      [
        'you',
        'argh',
        { 'ropes.txt': 'rope 1  new\nrope 2  new\nrope 3  new\n' },
        { branch: 'ropes' },
      ],
      ['Ida', 'Order more oil', { 'shopping.txt': 'oil\n' }],
      [
        'Ida',
        'Save power at the top',
        { 'lamp.txt': 'lamp on the stairs   on at five\nlamp at the top      off\n' },
      ],
    ],
    20,
  );
  // Ida pushed her two commits already.
  for (const id of repo.order) hub.commits[id] ||= { ...repo.commits[id] };
  hub.order = [...repo.order];
  hub.branches.main = repo.tracking['origin/main'] = repo.branches.main;
  repo.head = 'chime';
  return place(repo, {}, { [URL]: hub });
}

/* ---------- chapter 4 ---------- */

const START = { 'gears.txt': gears(), 'bell.txt': hammer(), 'hours.sh': HOURS, 'noon.sh': NOON };
export const HOUR = 'Let the clock breathe';
export const SPRING = 'Tighten the spring';
const NOTES = 'Wind it on Sundays.\n';
export const LONG: Past[] = [
  ['Agnes', 'Put the clock into the Recorder', { ...START, 'notes.txt': NOTES }],
  [
    'Agnes',
    'Write down the storm',
    { 'notes.txt': NOTES + 'The storm came at three. It took until four.\n' },
  ],
  ['Agnes', 'Use smaller wheels', { 'gears.txt': gears(48, 24, 12) }],
  ['Agnes', 'Clean the bell', { 'cleaning.txt': 'bell\n' }],
  ['Agnes', 'Go back to the big wheels', { 'gears.txt': gears() }],
  ['Agnes', 'Clean the small wheel', { 'cleaning.txt': 'bell\nsmall wheel\n' }],
  ['Agnes', HOUR, { 'gears.txt': gears(96, 50) }],
  ['Agnes', 'Keep the notes short', { 'notes.txt': NOTES }],
  ['Osric', 'Say hello', { 'notes.txt': NOTES + 'New keeper: Osric Thane.\n' }],
  ['Osric', 'Feed the cat', { 'cat.txt': 'fed\n' }],
  ['Osric', 'Oil everything', { 'cleaning.txt': 'bell\nsmall wheel\nall of it\n' }],
  ['Osric', 'Feed the cat again', { 'cat.txt': 'fed, fed\n' }],
  ['Ida', SPRING, { 'bell.txt': hammer(1) }],
  [
    'Ida',
    'Say hello too',
    { 'notes.txt': NOTES + 'New keeper: Osric Thane.\nNew keeper: Ida Marsh.\n' },
  ],
  ['Ida', 'Buy a bigger bowl for the cat', { 'cat.txt': 'fed, fed, fat\n' }],
  ['Ida', 'Count the stairs', { 'stairs.txt': '200\n' }],
];
function clock(more: Past[] = []) {
  const repo = past(NOW, [...LONG, ...more], 60 * 24 * 40);
  repo.tags['v1.0'] = { id: repo.order[0], message: 'The clock works' };
  return repo;
}
export const fourth = () => place(clock());

/* ---------- chapter 5 ---------- */

export const GIVE = 'Give the hour back';
export const AGNES = `For whoever winds this clock after me.

The storm came at three, and it took until four, and it took my Tom.
So I took the hour. I put two more teeth on the small wheel, and nobody
ever noticed. They only said that the nights are short up here.

If he comes home, I will put it back. It is ready. I only have to merge it.

Agnes Wren
`;
export function fifth() {
  const hub = clock();
  // Her branch began when she still had the clock, and nobody ever merged it.
  const start = hub.order[7];
  hub.branches.agnes = start;
  const main = hub.branches.main;
  addTo(hub, NOW - 60 * 24 * 300, [
    [
      'Agnes',
      'Stop the bell for one night',
      { 'bell.txt': 'hammer  0\nrope    2\nspring  0\n' },
      { branch: 'agnes' },
    ],
    ['Agnes', GIVE, { 'gears.txt': gears() }, { branch: 'agnes' }],
    ['Agnes', 'A letter', { 'letter.txt': AGNES }, { branch: 'agnes' }],
  ]);
  hub.branches.main = main;
  const repo = cloned(hub, URL);
  repo.been = [{ id: main, what: 'commit: Count the stairs' }];
  addTo(
    repo,
    NOW,
    [
      ['Ida', 'rail', { 'rail.txt': 'rail  half\n' }, { branch: 'stairs' }],
      ['Ida', 'rail again', { 'rail.txt': 'rail  nearly\n' }, { branch: 'stairs' }],
      [
        'Ida',
        'Finish the rail on the stairs',
        { 'rail.txt': 'rail  done, all 200 steps\n' },
        { branch: 'stairs' },
      ],
    ],
    20,
  );
  repo.been = repo.been.filter((one) => !/rail/.test(one.what));
  return place(repo, {}, { [URL]: hub });
}
