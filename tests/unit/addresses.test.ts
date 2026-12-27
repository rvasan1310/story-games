import { BlockList } from 'node:net';
import { beforeEach, expect, it } from 'vitest';
import { setState } from '../../src/engine/state';
import {
  contains,
  overlap,
  readNetwork,
  toAddress,
  toNumber,
} from '../../src/games/net2/addresses';
import { PACKETS } from '../../src/games/net2/captures';
import { commands } from '../../src/games/net2/commands';

it('writes addresses as numbers and back', () => {
  for (const address of ['0.0.0.0', '10.20.3.254', '192.168.1.1', '255.255.255.255'])
    expect(toAddress(toNumber(address)!)).toBe(address);
  for (const wrong of ['', '10.20.3', '10.20.3.256', '10.20.3.4.5', 'a.b.c.d'])
    expect(toNumber(wrong), wrong).toBe(null);
});

it('agrees with Node about what is inside a network', () => {
  for (const text of [
    '10.20.0.0/22',
    '10.20.4.64/27',
    '10.20.4.0/26',
    '172.16.0.0/12',
    '192.168.1.0/30',
  ]) {
    const network = readNetwork(text)!;
    const [address, bits] = text.split('/');
    const list = new BlockList();
    list.addSubnet(address, +bits);
    for (let i = -300; i < 1500; i++) {
      const here = toAddress(network.first + i);
      expect(contains(network, here), `${here} in ${text}`).toBe(list.check(here));
    }
  }
});

it('knows the sizes that every networking book lists', () => {
  const sizes = {
    30: 2,
    29: 6,
    28: 14,
    27: 30,
    26: 62,
    25: 126,
    24: 254,
    23: 510,
    22: 1022,
    16: 65534,
  };
  for (const [bits, hosts] of Object.entries(sizes))
    expect(readNetwork(`10.0.0.0/${bits}`)!.hosts).toBe(hosts);
  expect(commands.ipcalc(['10.20.1.77/22'])).toBe(
    'Network:   10.20.0.0/22\nNetmask:   255.255.252.0\nHostMin:   10.20.0.1\nHostMax:   10.20.3.254\nBroadcast: 10.20.3.255\nHosts/Net: 1022',
  );
  expect(overlap(readNetwork('10.20.0.0/22')!, readNetwork('10.20.3.0/24')!)).toBe(true);
  expect(overlap(readNetwork('10.20.4.0/26')!, readNetwork('10.20.4.64/27')!)).toBe(false);
});

beforeEach(() => setState({ net: { packets: PACKETS }, plan: {}, tips: [], events: [] }));

it('listens to one port or one address, and not to numbers that only look like it', () => {
  const lines = (words: string) => commands.tcpdump(words.split(' ')).split('\n');
  expect(lines('-n')).toHaveLength(PACKETS.length);
  expect(lines('-n port 67')).toHaveLength(5);
  expect(lines('-n host 192.168.0.1')).toHaveLength(2);
  expect(lines('-n port 67 and host 10.20.0.1')).toHaveLength(1);
  expect(lines('-n -i eth0 port 9')).toEqual(['0 packets captured']);
});

it('refuses a bad plan, and says why', () => {
  const tries: [string, string, string][] = [
    ['visitors', '10.20.0.0/24', '254 addresses for 900 devices'],
    ['visitors', '10.20.0.0/16', '65534 addresses for 900'],
    ['visitors', '10.20.1.0/22', 'cannot begin there'],
    ['visitors', '192.168.0.0/22', 'not yours'],
    ['visitors', '10.20.0.0/22', ''],
    ['crew', '10.20.3.0/26', 'overlaps with visitors'],
    ['crew', '10.20.4.0/26', ''],
    ['tills', '10.20.4.32/27', 'overlaps with crew'],
    ['tills', '10.20.4.70/27', 'cannot begin there'],
    ['tills', '10.20.4.64/28', '14 addresses for 25'],
    ['tills', '10.20.4.64/27', ''],
  ];
  for (const [name, slice, problem] of tries) {
    let said = '';
    try {
      commands.plan([name, slice]);
    } catch (error: any) {
      said = error.m;
    }
    if (problem) expect(said, slice).toContain(problem);
    else expect(said, slice).toBe('');
  }
});
