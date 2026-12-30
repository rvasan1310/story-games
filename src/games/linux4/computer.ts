/** Kestrel again, now that it has work to do, and heron, the computer in the valley. */
import { at as clock, dir, text, type Node } from '../../engine/bash/files';
import { disk } from '../../engine/bash/system';
import { state } from '../../engine/state';

const GB = 1024 ** 3;
const MB = 1024 ** 2;
export const NOW = clock(4, 12, 8, 55);
const root = { own: 'root' };
const run = { mode: 0o755 };

export const kestrel = (
  station: Record<string, Node>,
  home: Record<string, Node> = {},
  log: Record<string, Node> = {},
) =>
  dir(
    {
      home: dir({ you: dir(home) }, root),
      station: dir(station),
      tmp: dir({}, { mode: 0o777 }),
      etc: dir({ hostname: text('kestrel\n', root) }, root),
      var: dir({ log: dir(log, root) }, root),
    },
    root,
  );
export const computer = (all: Node, extra: Record<string, unknown> = {}) => ({
  root: all,
  machine: 'kestrel',
  now: NOW,
  ...extra,
});

/* ---------- chapter 1 ---------- */
const slow = (what: string) => `#!/bin/bash\necho "${what}"\nsleep 600\n`;
export const busy = () =>
  computer(
    kestrel({
      'survey.sh': text(slow('measuring the lake, this takes a while'), run),
      'upload.sh': text(slow('sending the maps to the valley, slowly'), run),
      'listen.sh': text(slow('listening on channel 7, all night'), run),
      logs: dir({ 'april.log': text('fine\n', { size: 90 * MB }) }),
      maps: dir({ 'valley.map': text('(a map)\n', { size: 1.2 * GB }) }),
      cache: dir({
        'tiles-1.bin': text('(old)\n', { size: 9 * GB }),
        'tiles-2.bin': text('(old)\n', { size: 8.4 * GB }),
        'README.txt': text('Everything in here can be made again. Delete it any time. - Abel\n'),
      }),
      songs: dir({ 'truck.wav': text('(sound)\n', { size: 48 * MB }) }),
    }),
    {
      cwd: ['station'],
      procs: [
        { user: 'root', pid: 1, cpu: 0, mem: 0.1, command: '/sbin/init' },
        { user: 'root', pid: 412, cpu: 0.7, mem: 0.4, command: '/usr/sbin/pump --mode thaw' },
        { user: 'root', pid: 415, cpu: 0.3, mem: 0.3, command: '/usr/sbin/beacon --on' },
        {
          user: 'you',
          pid: 1877,
          cpu: 1.2,
          mem: 71.4,
          stubborn: true,
          command: '/station/bin/atlas --all-maps',
        },
        { user: 'you', pid: 2210, cpu: 96.8, mem: 0.6, command: '/usr/games/snake --auto' },
        { user: 'you', pid: 3004, cpu: 0.1, mem: 0.1, command: 'bash' },
      ],
    },
  );

/* ---------- chapter 2 ---------- */
const packed = (files: [string, string][]): Partial<Node> => ({
  size: 6 * MB,
  pack: {
    kind: 'tar',
    files: files.map(([name, t]) => [name, name.endsWith('/') ? dir({}) : text(t)]),
  },
});
export const boxes = () =>
  computer(
    kestrel({
      'gift.tar.gz': text(
        '',
        packed([
          ['gift/', ''],
          ['gift/letter.txt', 'Dear Halcyon. Tomas says this is how you make the soup.\n'],
          ['gift/soup.txt', 'beans, rice, salt, six hours, no hurry\n'],
          ['gift/bees.txt', 'We have bees. Do you want bees?\n'],
        ]),
      ),
      letters: dir({
        'june.txt': text(
          'Dear doctor Sato. How do you treat frostbite without a freezer full of medicine?\n',
        ),
        'osk.txt': text('Dear Tomas. Which pan.\n'),
      }),
      photos: dir({
        'mugs.jpg': text('(a picture: two mugs)\n', { size: 2 * MB }),
        'hatch.jpg': text('(a picture: a hatch, open)\n', { size: 3 * MB }),
      }),
      songs: dir({
        'winter.wav': text('(sound)\n', { size: 30 * MB }),
        'thaw.wav': text('(sound)\n', { size: 28 * MB }),
      }),
      'winter.log': text('04-01 cold\n04-02 cold\n04-03 less cold\n', { size: 80 * MB }),
      reports: dir({
        april: dir({ 'today.txt': text('All is well. Osk has mud in both boots.\n') }),
      }),
    }),
    {
      cwd: ['station'],
      shop: {
        skywatch: {
          version: '2.4',
          about: 'reads a weather station and warns you',
          needsUpdate: true,
        },
        sunclock: { version: '1.1', about: 'says when the sun comes up' },
        rsync: { version: '3.4.1', have: '3.2.7', about: 'fast copying between computers' },
        openssh: { version: '10.2', have: '8.9', about: 'secure connections to other computers' },
        snake: { version: '0.9', have: '0.9', about: 'a game about a hungry snake' },
      },
    },
  );

/* ---------- chapter 3 ---------- */
/** The computer in the valley. Every chapter gets a new one. */
export const heron = () => ({
  machine: 'heron',
  hello: 'heron, in the valley. Mind the goats.\nLast login: yesterday, from the kitchen\n',
  password: true,
  homes: { guest: true, nell: true },
  root: dir(
    {
      home: dir(
        {
          guest: dir(
            {
              'welcome.txt': text(
                'Hello! I am Nell. I am sixteen and I run this computer.\nMira is my grandmother. There are 71 of us now.\nPhotos go in the folder photos, please. We want to see snow.\n',
                { own: 'guest' },
              ),
              photos: dir(
                { 'goat.jpg': text('(a picture: a goat, much too close)\n', { own: 'guest' }) },
                { own: 'guest' },
              ),
            },
            { own: 'guest' },
          ),
        },
        root,
      ),
      tmp: dir({}, { mode: 0o777 }),
    },
    root,
  ),
  procs: [
    { user: 'root', pid: 1, cpu: 0, mem: 0.1, command: '/sbin/init' },
    { user: 'nell', pid: 880, cpu: 3.1, mem: 2.2, command: '/usr/bin/greenhouse' },
  ],
  services: {},
  cron: [],
  jobs: [],
  shop: {},
  ip: '10.4.0.9',
  groups: {},
  users: ['root', 'nell', 'guest'],
  disk: { size: 80 * GB, system: 12 * GB },
  updays: 212,
});
export const network = () => ({
  machines: { heron: heron() },
  hosts: {
    heron: {
      ip: '10.4.0.9',
      up: true,
      ms: 48,
      machine: 'heron',
      web: {
        '/': 'heron: hello\n',
        '/status': '{"place": "valley", "people": 71, "goats": 12, "road": "open"}\n',
      },
    },
    relay: { ip: '10.4.0.2', up: true, ms: 9 },
  },
  ports: [
    [22, 'sshd'],
    [80, 'nginx'],
    [7007, 'beacon'],
  ],
});
export const line = () =>
  computer(
    kestrel({
      'photo-01.jpg': text('(a picture: nine people in front of a hatch)\n', { size: 2 * MB }),
      photos: dir(
        Object.fromEntries(
          ['snow', 'pump', 'kitchen', 'osk-in-mud'].map((name) => [
            `${name}.jpg`,
            text(`(a picture: ${name})\n`, { size: 2 * MB }),
          ]),
        ),
      ),
    }),
    { cwd: ['station'], ...network() },
  );

/* ---------- chapter 4 ---------- */
export const ABEL = `#!/bin/bash
# warns the kitchen when the lake is close
limit=80
level=$(cat /station/level.txt)
if [ "$levle" -gt "$limit" ]; then
  echo "kitchen: boots on"
else
  echo "kitchen: slippers are fine"
fi
`;
export const LEVELS = 'lake 86\nhall 3\nkitchen 0\nroad 41\n';
export const scripts = () =>
  computer(
    kestrel({
      'level.txt': text('86\n'),
      'levels.txt': text(LEVELS),
      'boots.sh': text(ABEL, run),
    }),
    { cwd: ['station'] },
  );

/* ---------- chapter 5 ---------- */
const free = () => disk().free;
export const flood = () => {
  const door =
    [...Array(140)]
      .map(
        (_, i) =>
          `04-29 ${String(18 + Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')} lake door: water at ${200 + i} cm`,
      )
      .join('\n') + '\n';
  return computer(
    kestrel(
      {
        'pump.conf': text('# the pump of the lake door\nmode=thaw\nspeed=2\n'),
        logs: dir({
          'april.log': text('04-28 rain\n04-29 rain, and rain\n'),
          'road.log': text('04-29 17:30 truck: seven people, two goats, leaving the valley\n'),
        }),
        crew: dir({ 'names.txt': text('ines wren abel sato tomas lio mira kofi petra\n') }),
      },
      {},
      {
        'door.log': text(door, { ...root, size: 29.2 * GB }),
        'boot.log': text('ok\n', { ...root, size: 40 * MB }),
      },
    ),
    {
      now: clock(4, 29, 21, 20),
      cwd: ['station'],
      ...network(),
      services: {
        line: {
          about: 'the radio line to the valley and the truck',
          active: false,
          failed: true,
          enabled: true,
          stamp: 'Apr 29 21:40:00',
          log: [
            'Apr 29 20:58:11 line: talking to the truck',
            'Apr 29 21:02:40 line: cannot write /var/lib/line/queue: No space left on device',
            'Apr 29 21:02:41 line: giving up',
          ],
          canStart: () =>
            free() < GB &&
            'Apr 29 21:22:00 line: cannot write /var/lib/line/queue: No space left on device',
        },
        pump: {
          about: 'the pump of the lake door',
          active: true,
          enabled: true,
          stamp: 'Apr 29 21:50:00',
          log: ['Apr 29 06:00:00 pump: ready, speed 2'],
        },
        lamp: {
          about: 'the big lamp on the hatch',
          active: false,
          enabled: false,
          stamp: 'Apr 29 22:10:00',
          log: ['Apr 02 08:00:00 lamp: off, the sun is back'],
        },
      },
    },
  );
};
export const usedNow = () => {
  const { size, used } = disk();
  return Math.ceil((used / size) * 100);
};
/** Runs something with a disk that is this full. */
export function withDisk<T>(percent: number, what: () => T): T {
  const was = state.disk;
  const files = disk().used - was.system;
  state.disk = { ...was, system: (was.size * percent) / 100 - files };
  try {
    return what();
  } finally {
    state.disk = was;
  }
}
