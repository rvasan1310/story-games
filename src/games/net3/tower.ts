/** The computers, the switches and the cables of the tower, as each chapter begins. */
import { dir, text, type Node } from '../../engine/bash/files';
import { cable, newDevice, newLab, type Device, type Port } from '../../engine/network/lab';
import { readAddress, readPrefix } from '../../engine/network/addresses';
import type { Radio } from '../../engine/network/services';

const root = { own: 'root' };
export const PLAN = `The Meridian: who is where

10.13.1.1     the way out
10.13.1.5     files
10.13.1.8     lifts
10.13.1.101   floor 1, reception (you)
10.13.1.112   floor 12, the empty offices
10.13.1.114   floor 14, the empty offices
...
There is no floor 13. There never is.
`;
const disk = (home: Record<string, Node>, etc: Record<string, Node> = {}) =>
  dir(
    { home: dir({ you: dir(home) }, root), etc: dir(etc, root), tmp: dir({}, { mode: 0o777 }) },
    root,
  );
const way = (gateway: string) => [{ to: readPrefix('0.0.0.0/0')!, via: readAddress(gateway)! }];
const pc = (name: string, address: string, more: Partial<Device> = {}, gateway = '') =>
  newDevice(
    name,
    'computer',
    { eth0: address ? [address] : [] },
    { routes: gateway ? way(gateway) : [], ...more },
  );
const open = (...ports: [number, string, ('open' | 'drop')?][]) =>
  Object.fromEntries(ports.map(([port, name, how]) => [`${port}/tcp`, { name, how }]));
const gi = (ports: Record<number, Partial<Port>>) =>
  Object.fromEntries(Object.entries(ports).map(([n, port]) => [`Gi0/${n}`, port]));
const place = (lab: ReturnType<typeof newLab>, extra: Record<string, unknown> = {}) => ({
  root: disk({ 'plan.txt': text(PLAN) }),
  machine: 'front',
  lab,
  names: {},
  ...extra,
});

/** What the old machine on the floor that does not exist can do. */
const EXCHANGE = {
  '1313/tcp': { name: 'exchange' },
  '5060/udp': { name: 'voice' },
};
const LIFTS = open([80, 'panel'], [7000, 'brakes', 'drop']);

/* ---------- chapter 1 and 2: one switch that nobody thinks about ---------- */

const flat = (front: Device) =>
  newLab(
    [
      front,
      pc('files', '10.13.1.5/24', { listens: open([80, 'nginx']) }),
      pc('lifts', '10.13.1.8/24', { listens: { ...LIFTS, '123/udp': { name: 'clock' } } }),
      pc('exchange', '10.13.1.113/24', { listens: EXCHANGE }, '10.13.1.1'),
      newDevice(
        'gate',
        'computer',
        { eth0: ['10.13.1.1/24'], eth1: ['192.0.2.2/30'] },
        { forwards: true, routes: way('192.0.2.1'), listens: { '53/udp': { name: 'dnsmasq' } } },
      ),
      newDevice(
        'world',
        'computer',
        { eth0: ['192.0.2.1/30'], eth1: ['198.51.100.7/24'] },
        {
          forwards: true,
          routes: [{ to: readPrefix('10.13.0.0/16')!, via: readAddress('192.0.2.2')! }],
        },
      ),
      pc('far', '198.51.100.9/24', { listens: open([80, 'nginx']) }, '198.51.100.7'),
      newDevice('sw1', 'switch', gi(Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [n, {}])))),
    ],
    [
      cable('front eth0', 'sw1 Gi0/1'),
      cable('files eth0', 'sw1 Gi0/2'),
      cable('lifts eth0', 'sw1 Gi0/3'),
      cable('exchange eth0', 'sw1 Gi0/4'),
      cable('gate eth0', 'sw1 Gi0/5'),
      cable('gate eth1', 'world eth0'),
      cable('world eth1', 'far eth0'),
    ],
  );
export function layers() {
  const front = pc('front', '');
  front.ports.eth0.up = false;
  return place(flat(front), {
    traffic: [
      { from: 'exchange', to: '10.13.1.1', port: 0, kind: 'arp' },
      {
        from: 'front',
        to: '10.13.1.5',
        port: 80,
        kind: 'tcp',
        says: ['HTTP: GET /plan HTTP/1.1', 'HTTP: HTTP/1.1 200 OK'],
      },
    ],
  });
}
export const talk = () =>
  place(flat(pc('front', '10.13.1.101/24', { listens: open([22, 'sshd']) }, '10.13.1.1')), {
    names: {
      server: '10.13.1.1',
      'exchange.meridian.example': '10.13.1.113',
      'lifts.meridian.example': '10.13.1.8',
    },
    sessions: {
      front: [
        ['ESTAB', 49792, '10.13.1.113:1313'],
        ['TIME-WAIT', 43386, '10.13.1.5:80'],
      ],
    },
    traffic: [
      {
        from: 'front',
        to: '10.13.1.1',
        port: 53,
        kind: 'udp',
        says: ['A? lifts.meridian.example. (43)', 'A 10.13.1.8 (59)'],
      },
      {
        from: 'exchange',
        to: '10.13.1.101',
        port: 5060,
        kind: 'udp',
        says: ['UDP, length 160', ''],
      },
    ],
  });

/* ---------- chapter 3: the switch ---------- */

export const cabinet = () => {
  const ports = gi({
    1: { about: 'reception' },
    2: { about: 'files' },
    3: { about: 'lifts' },
    4: { about: 'bakery', up: false },
    5: { about: 'way out' },
    6: {},
    13: {},
    20: {},
    21: {},
    22: {},
    23: {},
    24: { about: 'to sw2', mode: 'trunk' },
  });
  const lab = flat(pc('front', '10.13.1.101/24', {}, '10.13.1.1'));
  return place(
    newLab(
      [
        ...Object.values(lab.devices).filter((device) => device.name !== 'sw1'),
        pc('bakery', '10.13.1.40/24', { listens: open([80, 'till']) }, '10.13.1.1'),
        pc('office12', '10.13.1.112/24', {}, '10.13.1.1'),
        newDevice('sw1', 'switch', ports),
        newDevice(
          'sw2',
          'switch',
          gi({ 1: { about: 'floor 12' }, 24: { about: 'to sw1', mode: 'trunk' } }),
        ),
      ],
      [
        ...lab.cables.filter(({ a }) => a[0] !== 'exchange'),
        cable('exchange eth0', 'sw1 Gi0/13'),
        cable('bakery eth0', 'sw1 Gi0/4'),
        cable('office12 eth0', 'sw2 Gi0/1'),
        cable('sw1 Gi0/24', 'sw2 Gi0/24'),
      ],
    ),
    { locked: ['sw1'], met: { front: ['10.13.1.113'] } },
  );
};

/* ---------- chapter 4: vlans ---------- */

export const NAMES_OF: Record<number, string> = { 10: 'office', 20: 'guests', 30: 'building' };
export const walls = () => {
  const lab = newLab(
    [
      pc('front', '10.13.10.21/24', {}, '10.13.10.1'),
      pc('files', '10.13.10.5/24', { listens: open([80, 'nginx']) }, '10.13.10.1'),
      pc('tablet', '10.13.20.66/24'),
      pc('lifts', '10.13.30.8/24', { listens: open([80, 'panel']) }, '10.13.30.1'),
      pc('office12', '10.13.10.112/24', {}, '10.13.10.1'),
      pc('doors', '10.13.30.12/24', { listens: open([80, 'locks']) }, '10.13.30.1'),
      newDevice('gate', 'computer', { eth0: [], 'eth0.10': ['10.13.10.1/24'] }, { forwards: true }),
      newDevice(
        'sw1',
        'switch',
        gi({
          1: { about: 'reception' },
          2: { about: 'files' },
          3: { about: 'guest wifi' },
          4: { about: 'lifts' },
          23: { about: 'gate', mode: 'trunk' },
          24: { about: 'to sw2' },
        }),
      ),
      newDevice(
        'sw2',
        'switch',
        gi({
          1: { about: 'floor 12', vlan: 10 },
          2: { about: 'door locks', vlan: 30 },
          24: { about: 'to sw1', mode: 'trunk', allowed: [10, 20] },
        }),
        { vlans: { 1: 'default', ...NAMES_OF } },
      ),
    ],
    [
      cable('front eth0', 'sw1 Gi0/1'),
      cable('files eth0', 'sw1 Gi0/2'),
      cable('tablet eth0', 'sw1 Gi0/3'),
      cable('lifts eth0', 'sw1 Gi0/4'),
      cable('gate eth0', 'sw1 Gi0/23'),
      cable('sw1 Gi0/24', 'sw2 Gi0/24'),
      cable('office12 eth0', 'sw2 Gi0/1'),
      cable('doors eth0', 'sw2 Gi0/2'),
    ],
  );
  const other = (name: string) => ({
    machine: name,
    password: true,
    homes: { you: true },
    root: disk({}),
    hello: name === 'gate' ? 'gate: the way from one network to the next' : `Welcome to ${name}.`,
  });
  return place(lab, {
    root: disk({
      'plan.txt': text(
        'Three groups, three vlans\n\n10  office     10.13.10.x   Gi0/1 and Gi0/2\n20  guests     10.13.20.x   Gi0/3\n30  building   10.13.30.x   Gi0/4   (lifts, doors, lights)\n\nGi0/23 goes to the gate, Gi0/24 goes to sw2.\n',
      ),
    }),
    hosts: { gate: { ip: '10.13.10.1', up: true, machine: 'gate' } },
    machines: { gate: other('gate') },
    traffic: [
      { from: 'tablet', to: '10.13.20.1', port: 0, kind: 'arp' },
      { from: 'lifts', to: '10.13.30.1', port: 0, kind: 'arp' },
    ],
  });
};

/* ---------- chapter 5: a storm, the air, and a floor of its own ---------- */

export const AIR: Radio[] = [
  { name: 'Bakery', channel: 6, signal: -41, lock: 'WPA2' },
  { name: 'Hotel across the street', channel: 1, signal: -47, lock: 'WPA2' },
  { name: 'Meridian-Guests', channel: 4, signal: -38, lock: 'none' },
  { name: 'Dentist', channel: 6, signal: -58, lock: 'WPA2' },
  { name: 'boat', channel: 11, signal: -86, lock: 'WPA2' },
];
export const RADIO = `# The Wi-Fi of the lobby
interface=wlan0
ssid=Meridian-Guests
hw_mode=g
channel=4
wpa=0
`;
export const GOOD_RADIO = `# The Wi-Fi of the lobby
interface=wlan0
ssid=Meridian-Guests
hw_mode=g
channel=11
wpa=2
wpa_key_mgmt=SAE
rsn_pairwise=CCMP
ieee80211w=2
sae_password=welcome to the tower
`;
export const storm = () => {
  const vlans = { 1: 'default', ...NAMES_OF };
  const off = { on: false, priority: 32768 };
  const trunk = (about: string) => ({ about, mode: 'trunk' as const });
  const lab = newLab(
    [
      pc('front', '10.13.10.21/24', {}, '10.13.10.1'),
      pc('files', '10.13.10.5/24', { listens: open([80, 'nginx']) }, '10.13.10.1'),
      pc('office12', '10.13.10.112/24', {}, '10.13.10.1'),
      pc('lifts', '10.13.30.8/24', { listens: open([80, 'panel']) }, '10.13.30.1'),
      pc('exchange', '10.13.13.13/24', { listens: EXCHANGE }, '10.13.13.1'),
      newDevice(
        'gate',
        'computer',
        { eth0: [], 'eth0.10': ['10.13.10.1/24'], 'eth0.30': ['10.13.30.1/24'] },
        { forwards: true },
      ),
      newDevice(
        'sw1',
        'switch',
        gi({
          1: { about: 'reception', vlan: 10 },
          2: { about: 'files', vlan: 10 },
          4: { about: 'lifts', vlan: 30 },
          13: {},
          22: trunk('to sw3'),
          23: trunk('gate'),
          24: trunk('to sw2'),
        }),
        { vlans: { ...vlans }, tree: { ...off } },
      ),
      newDevice(
        'sw2',
        'switch',
        gi({ 1: { about: 'floor 12', vlan: 10 }, 23: trunk('to sw3'), 24: trunk('to sw1') }),
        { vlans: { ...vlans }, tree: { ...off } },
      ),
      newDevice('sw3', 'switch', gi({ 22: trunk('to sw1'), 23: trunk('to sw2') }), {
        vlans: { ...vlans },
        tree: { ...off },
      }),
    ],
    [
      cable('front eth0', 'sw1 Gi0/1'),
      cable('files eth0', 'sw1 Gi0/2'),
      cable('lifts eth0', 'sw1 Gi0/4'),
      cable('exchange eth0', 'sw1 Gi0/13'),
      cable('gate eth0', 'sw1 Gi0/23'),
      cable('sw1 Gi0/24', 'sw2 Gi0/24'),
      cable('sw1 Gi0/22', 'sw3 Gi0/22'),
      cable('sw2 Gi0/23', 'sw3 Gi0/23'),
      cable('office12 eth0', 'sw2 Gi0/1'),
    ],
  );
  return place(lab, {
    root: disk({}, { hostapd: dir({ 'hostapd.conf': text(RADIO, { own: 'you' }) }, root) }),
    hosts: { gate: { ip: '10.13.10.1', up: true, machine: 'gate' } },
    machines: {
      gate: {
        machine: 'gate',
        password: true,
        homes: { you: true },
        root: disk({}),
        hello: 'gate: the way from one network to the next',
      },
    },
    services: {
      hostapd: {
        active: true,
        enabled: true,
        about: 'The Wi-Fi of the lobby',
        log: ['wlan0: AP-ENABLED'],
        stamp: 'Nov 05 21:00:00',
      },
    },
    air: AIR,
  });
};
