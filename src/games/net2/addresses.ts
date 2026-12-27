/** Sums with network addresses. An address is really one big number, written in four parts. */

/** '10.20.4.7' becomes a number, or null if it is not an address. */
export function toNumber(address: string): number | null {
  if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(address)) return null;
  const parts = address.split('.').map(Number);
  return parts.some((part) => part > 255) ? null : parts.reduce((sum, part) => sum * 256 + part, 0);
}
export const toAddress = (n: number) =>
  [16777216, 65536, 256, 1].map((size) => Math.floor(n / size) % 256).join('.');

export interface Network {
  /** The number after the slash. */
  bits: number;
  /** The first and last address. Neither can be given to a device. */
  first: number;
  last: number;
  /** How many devices fit. */
  hosts: number;
  /** False if the address was somewhere in the middle, like 10.20.4.7/24. */
  exact: boolean;
}

/** Reads '10.20.4.0/24', or returns null. */
export function readNetwork(text: string): Network | null {
  const [address, slash, extra] = text.split('/');
  const n = toNumber(address);
  const bits = Number(slash);
  if (n == null || extra != null || !/^\d{1,2}$/.test(slash || '') || bits < 8 || bits > 30)
    return null;
  const size = 2 ** (32 - bits);
  const first = Math.floor(n / size) * size;
  return { bits, first, last: first + size - 1, hosts: size - 2, exact: first === n };
}
export const contains = (network: Network, address: string) => {
  const n = toNumber(address);
  return n != null && n >= network.first && n <= network.last;
};
export const overlap = (a: Network, b: Network) => a.first <= b.last && b.first <= a.last;
