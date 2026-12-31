/** The network in the stories: it never breaks, whatever people type, and a saved game plays the same again. */
import { expect, it } from 'vitest';
import { games } from './helpers/games';
import { setGame, setState, startLog, state } from '../../src/engine/state';
import { said } from './helpers/page';

function begin(id: string, n: number) {
  const game = games[id];
  setGame(game);
  startLog({});
  setState({
    chapter: n,
    step: 0,
    meter: 9999,
    trust: 0,
    carry: {},
    chips: [],
    task: null,
    choice: null,
    over: false,
    ...game.newState(game.chapters[n]),
  });
}
const odd = (names: string[], rest: string[]) =>
  names.flatMap((name) => rest.map((more) => `${name} ${more}`.trim()));

const tools = odd(
  [
    'ip',
    'ip addr',
    'ip link',
    'ip route',
    'ip neigh',
    'ip -6 addr',
    'ip -6 route',
    'ip addr add',
    'sudo ip addr del',
    'sudo ip link set',
    'sudo ip route add',
    'ping -c 1',
    'ping -6 -c 1',
    'traceroute',
    'nc -zv',
    'nc',
    'ss',
    'dig',
    'curl',
    'curl -v',
    'curl -k',
    'sudo tcpdump',
    'tcpdump -n',
    'openssl',
    'openssl s_client -connect',
    'openssl x509',
    'wg',
    'wg pubkey',
    'sudo wg-quick up',
    'certbot',
    'nginx',
    'iw dev',
    'sudo iw dev wlan0',
    'ssh',
  ],
  [
    '',
    '-x',
    'nothing',
    '1.2.3.4',
    '10.0.0.0/8',
    '10.1.0.1 80',
    '999.1.1.1',
    'fe80::1',
    '::',
    ':::',
    'eth0',
    'dev eth0',
    'default via 10.1.0.1',
    '/',
    '-c',
    'port 80',
    '-h',
  ],
);
const settings = odd(
  [
    'show',
    'show ip',
    'show ip route',
    'show vlan',
    'show interface',
    'show interfaces',
    'show bgp',
    'show running-config',
    'interface',
    'vlan',
    'no vlan',
    'router',
    'router ospf',
    'router bgp',
    'network',
    'no network',
    'neighbor 192.0.2.1',
    'neighbor',
    'no neighbor',
    'ip route',
    'no ip route',
    'ip address',
    'ipv6 address',
    'switchport',
    'switchport access vlan',
    'switchport trunk allowed vlan',
    'spanning-tree',
    'no',
    'do',
    'do show',
    'description',
    'address-family',
    'write',
    'exit',
  ],
  [
    '',
    '?',
    'x',
    '0',
    '10',
    '99999999999',
    '10.0.0.0/8',
    '10.0.0.0/99',
    'eth1',
    'Gi0/1',
    'gi0/1 - 24',
    'brief',
    'add 10-5',
    'remote-as 7',
  ],
);

it.each([
  ['net3', 1],
  ['net3', 2],
  ['net3', 3],
  ['net3', 4],
  ['net3', 5],
  ['net4', 1],
  ['net4', 2],
  ['net4', 3],
  ['net4', 4],
  ['net4', 5],
])('nothing breaks %s, chapter %i', (id, n) => {
  const broken: string[] = [];
  const doors: string[][] = [
    [],
    ...Object.values<any>((begin(id, n), state.lab.devices))
      .filter((device) => device.kind !== 'computer')
      .slice(0, 2)
      .flatMap(({ name }) => [
        [`ssh ${name}`],
        [`ssh ${name}`, 'enable', 'conf t'],
        [
          `ssh ${name}`,
          'enable',
          'conf t',
          name.startsWith('sw') ? 'interface gi0/1' : 'router bgp 64500',
        ],
      ]),
  ];
  const play = (lines: string[]) => {
    begin(id, n);
    for (const line of lines) {
      said.length = 0;
      let crash = '';
      try {
        games[id].run(line);
        for (let i = 0; state.editor && i < 5; i++) games[id].run('^X');
        if (state.running) games[id].run('^C');
        games[id].scene();
        games[id].prompt?.();
      } catch (error) {
        crash = String((error as Error).stack).slice(0, 300);
      }
      const text = said.join(' ');
      if (crash || /undefined|NaN|\[object/.test(text))
        broken.push(`${line}: ${crash || text.slice(0, 200)}`);
    }
    return JSON.stringify(state, (_, v) => (typeof v === 'bigint' ? String(v) : v));
  };
  for (const door of doors) {
    const lines = [...door, ...(door.length ? settings : tools)];
    expect(play(lines)).toBe(play(lines));
  }
  expect(broken).toEqual([]);
});
