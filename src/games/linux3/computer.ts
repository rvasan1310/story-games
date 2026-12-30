/** The computer of Kestrel station, on the day that nine people left it. */
import { at as clock, dir, text, type Node } from '../../engine/bash/files';

const old = (t: string, month: number, day: number, hour = 9, minute = 0): Node =>
  text(t, { time: clock(month, day, hour, minute) });
export const NOW = clock(3, 14, 9, 5);

/** Everything that every Linux computer has, and the station's own folder. */
export const kestrel = (
  station: Record<string, Node>,
  home: Record<string, Node> = {},
  more: Record<string, Node> = {},
) =>
  dir(
    {
      home: dir({ you: dir(home) }, { own: 'root' }),
      station: dir(station),
      tmp: dir({}, { mode: 0o777 }),
      etc: dir({ hostname: text('kestrel\n', { own: 'root' }) }, { own: 'root' }),
      usr: dir({ local: dir({ bin: dir({}, { own: 'root' }) }, { own: 'root' }) }, { own: 'root' }),
      ...more,
    },
    { own: 'root' },
  );
export const computer = (root: Node, extra: Record<string, unknown> = {}) => ({
  root,
  machine: 'kestrel',
  now: NOW,
  ...extra,
});

const photo = (what: string, day: number) => old(`(a picture: ${what})\n`, 2, day);

/** Chapter 1: a folder where nobody ever cleaned up. */
export const messy = () =>
  kestrel({
    'photo-01.jpg': photo('nine people in front of a hatch, squinting at the sun', 3),
    'photo-02.jpg': photo('a cake in the shape of a snow truck', 9),
    'photo-03.jpg': photo('a hole in the ice, and a man pointing at it', 21),
    'photo-04.jpg': photo('steam, a long way off, behind white mountains', 27),
    'log-01.txt': old('Day 1. We are nine. The heat well works. It smells of eggs.\n', 1, 4),
    'log-02.txt': old('Day 30. Tomas cooks. Everybody else washes up.\n', 2, 2),
    'log-03.txt': old('Day 58. The lake makes noises at night. Kofi says ice does that.\n', 3, 2),
    'log-04.txt': old('Day 70. Ines has called everybody together. No joking today.\n', 3, 13),
    'map-FINAL-final2.txt': old(
      'KESTREL STATION\nhatch - hall - kitchen - radio room\n             |\n             lake door\n',
      1,
      20,
    ),
    'a1.tmp': old('0000\n', 2, 11),
    'a2.tmp': old('0000\n', 2, 12),
    'render.tmp': old('0000\n', 3, 1),
    '.letter': old(
      'To whoever opens the hatch.\nWe did not die down here. Please do not be sad in our kitchen.\nThe rest is in the radio room. - W.\n',
      3,
      18,
    ),
    crew: dir(
      Object.fromEntries(
        [
          ['ines', 'captain'],
          ['wren', 'radio'],
          ['abel', 'machines'],
          ['sato', 'doctor'],
          ['tomas', 'cook'],
          ['lio', 'animals'],
          ['mira', 'driver'],
          ['kofi', 'ice'],
          ['petra', 'plants'],
        ].map(([name, job]) => [`${name}.txt`, old(`${name}, ${job}\n`, 1, 4)]),
      ),
    ),
    junk: dir({
      'copy-of-copy.txt': old('?\n', 1, 9),
      games: dir({ 'highscore.txt': old('tomas 99120\ntomas 98400\ntomas 12\n', 2, 20) }),
    }),
  });

/** Chapter 2. */
export const ENGINE =
  [
    '03-01 06:00 pump 1 ok',
    '03-01 12:00 pump 1 ok',
    '03-02 06:00 pump 1 ok',
    '03-04 06:00 pump 2 ok',
    ...[...Array(28)].map(
      (_, i) =>
        `03-${String(5 + (i >> 2)).padStart(2, '0')} ${['00', '06', '12', '18'][i % 4]}:00 pump 2 ok`,
    ),
    '03-13 21:40 abel: we leave the pump on. If the lake wins, set mode=thaw in pump.conf',
    '03-13 21:41 abel: goodbye, pump. You were the best of us',
  ].join('\n') + '\n';
export const PUMP = '# the pump of the lake door\nmode=ice\nspeed=2\n';
export const NOTE = 'RADIO ROOM\nthe beacon is old\nthe beacon is loud\nthe beacon is of\n';
export const typedByCrew = [
  'cd /station/logs',
  'less engine.log',
  'cp -r /station/radio /tmp/truck',
  'beacon --on',
  'beacon --status',
  'exit',
];

/** Chapter 3: a door that writes down everything. */
const CREW = ['ines', 'wren', 'abel', 'sato', 'tomas', 'lio', 'mira', 'kofi', 'petra'];
const two = (n: number) => String(n).padStart(2, '0');
/** day, time, door, who, in or out. The numbers only look random. */
function doorLog(): string {
  const rows: string[] = [];
  let seed = 11;
  const next = (n: number) => (seed = (seed * 7919 + 104729) % 1000003) % n;
  // Wren and Kofi are busy people. Everybody goes through doors, but not equally often.
  const often = ['wren', 'wren', 'wren', 'kofi', 'kofi', 'wren', 'abel', 'lio', ...CREW];
  for (let day = 1; day <= 14; day++)
    for (let i = 0; i < 26; i++) {
      const who = often[next(often.length)];
      const door = [
        'hall',
        'kitchen',
        'radio',
        'store',
        next(4) ? 'hall' : i % 2 ? 'lake' : 'Lake',
      ][next(5)];
      rows.push(
        `03-${two(day)},${two(6 + Math.floor((i * 16) / 26))}:${two(next(60))},${door},${who},${next(2) ? 'in' : 'out'}`,
      );
    }
  // The day they left: eight of them together, and one four days later.
  for (const [i, who] of CREW.filter((name) => name !== 'wren').entries())
    rows.push(`03-14,23:${two(10 + i)},lake,${who},out`);
  for (let day = 15; day <= 17; day++)
    for (const [hour, door] of [
      [8, 'kitchen'],
      [9, 'radio'],
      [21, 'hall'],
    ] as const)
      rows.push(`03-${day},${two(hour)}:0${day % 10},${door},wren,in`);
  rows.push('03-18,05:12,lake,wren,out');
  return rows.join('\n') + '\n';
}
export const DOORS = doorLog();
export const SYSTEM =
  [...Array(60)]
    .map((_, i) => {
      const special: Record<number, string> = {
        13: '03-13 20:00 captain: meeting in the kitchen. All nine.',
        21: '03-14 07:30 error: lake door opened without a card',
        34: '03-14 22:58 lights: off in the hall',
        47: '03-18 04:50 beacon: on',
        52: '03-18 05:12 station: nobody inside. Going to sleep.',
      };
      return special[i] || `03-${two(12 + Math.floor(i / 9))} ${two((i * 3) % 24)}:00 heartbeat ok`;
    })
    .join('\n') + '\n';
export const NOTES = {
  'abel.txt': 'Pump 2 is fine.\nThe lake key hangs behind the clock.\n',
  'sato.txt': 'Vitamin D for everybody. Yes, also for Ines.\n',
  'kofi.txt': '03-09 ice 212 cm\n03-11 ice 180 cm\n03-13 ice 121 cm\nThis is not normal.\n',
  'wren.txt':
    'Somebody has to stay until the beacon runs.\nI said yes before I had finished thinking.\n',
};

/** Chapter 4: files that got wet. */
export const DIARY =
  [
    ...[...Array(38)].map((_, i) => `line ${i + 1}: snow, soup, snow`),
    '03-13 Kofi drilled again. The ice will not hold until summer.',
    '03-13 The lake will come up through the floor. Not today. Soon.',
    '03-13 Mira saw steam in the north. Warm ground. A valley.',
    '03-13 We voted. Nine hands for the valley.',
    ...[...Array(12)].map((_, i) => `line ${i + 43}: packing, packing, soup`),
  ].join('\n') + '\n';
export const ICE = `place thick temp
hatch 340 -21
hall 300 -18
kitchen 210 -9
lake 90 -2
truck 65 -1
north 280 -24
`;
export const FOOD = `soup 90
rice 120
beans 80
tea 14
chocolate 46
`;
export const ROUTE_OLD = `start: Kestrel
north along the shore
over the ice to the island
sleep on the island
north to the valley
`;
export const ROUTE_NEW = `start: Kestrel
north along the shore
stay on land. The ice is too thin
sleep at the red rock
north to the valley
`;
export const wet = () =>
  kestrel({
    'crew.txt': old('ines,wren,abel,sato,tomas,lio,mira,kofi,petra\n', 3, 13),
    'diary.txt': old(DIARY, 3, 13),
    'ice.txt': old(ICE, 3, 13),
    'food.txt': old(FOOD, 3, 14),
    'lake.conf': old(
      '# what to do when the lake comes up\nfloor=ice\nwalls=ice\npump=full\n',
      3,
      1,
    ),
    'route-1.txt': old(ROUTE_OLD, 3, 13),
    'route-2.txt': old(ROUTE_NEW, 3, 14),
    truck: dir({
      'seat.note': old('(1) We take the truck and two sleds.\n', 3, 14),
      'cassette.wav': text('(sound)\n', { size: 48 * 1024 ** 2, time: clock(3, 14, 1) }),
    }),
    kitchen: dir({
      shelf: dir({ 'pan.note': old('(2) Tomas takes the big pan. Do not ask.\n', 3, 14) }),
      'fridge.note': old(
        '(3) If you are hungry: the soup is still good. It will always be good.\n',
        3,
        14,
      ),
    }),
    radio: dir({
      'desk.note': old('(4) Listen on channel 7. We will talk every night. - W.\n', 3, 17),
    }),
  });

export const cast = CREW;
