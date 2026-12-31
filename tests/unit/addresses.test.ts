/** IPv6 addresses, written short, against Python's ipaddress module. */
import { expect, it } from 'vitest';
import {
  network,
  readAddress,
  readPrefix,
  show,
  showPrefix,
} from '../../src/engine/network/addresses';
import rows from './real/ipv6-addresses.json';

it('writes 300 addresses and networks as Python does', () => {
  for (const [full, short, net] of rows) {
    const read = readPrefix(full)!;
    expect([show(read), showPrefix(network(read))]).toEqual([short, net]);
    expect(show(readAddress(short)!)).toBe(short);
  }
});
it('does not read what is not an address', () => {
  for (const wrong of [
    '2001:db8::1::2',
    '1:2:3',
    ':::',
    '12345::',
    '1.2.3',
    '1.2.3.256',
    'g::1',
    '1:2:3:4:5:6:7:8:9',
    '',
  ])
    expect(readAddress(wrong), wrong).toBeFalsy();
});
