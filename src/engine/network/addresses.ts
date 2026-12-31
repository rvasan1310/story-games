/** Addresses of both kinds, as numbers. 10.0.12.1 has 32 bits, and 2001:db8::1 has 128. */

export interface Address {
  v: 4 | 6;
  n: bigint;
}
/** An address with a length: 10.0.12.1/30. `n` is the address itself, and not where the network begins. */
export interface Prefix extends Address {
  bits: number;
}
export const sizeOf = (v: 4 | 6) => (v === 4 ? 32 : 128);

function read4(text: string): bigint | null {
  const m = text.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m || m.slice(1).some((part) => +part > 255 || /^0\d/.test(part))) return null;
  return m.slice(1).reduce((sum, part) => sum * 256n + BigInt(part), 0n);
}
function read6(text: string): bigint | null {
  if (!/^[0-9a-f:]+$/i.test(text) || /:::|::.*::/.test(text)) return null;
  const [left, right] = text.split('::');
  const cut = (part = '') => (part ? part.split(':') : []);
  const [a, b] = [cut(left), cut(right)];
  const missing = 8 - a.length - b.length;
  if (text.includes('::') ? missing < 1 : missing !== 0) return null;
  const parts = [...a, ...Array(text.includes('::') ? missing : 0).fill('0'), ...b];
  if (parts.some((part) => !/^[0-9a-f]{1,4}$/i.test(part))) return null;
  return parts.reduce((sum, part) => (sum << 16n) + BigInt('0x' + part), 0n);
}
export function readAddress(text = ''): Address | null {
  const four = read4(text);
  if (four !== null) return { v: 4, n: four };
  const six = text.includes(':') ? read6(text) : null;
  return six === null ? null : { v: 6, n: six };
}
export function readPrefix(text = ''): Prefix | null {
  const m = text.match(/^([^/]+)\/(\d{1,3})$/);
  const address = m && readAddress(m[1]);
  if (!address || +m[2] > sizeOf(address.v)) return null;
  return { ...address, bits: +m[2] };
}

/** The shortest way to write it. For IPv6 the longest row of zeros becomes :: */
export function show({ v, n }: Address): string {
  if (v === 4) return [24n, 16n, 8n, 0n].map((by) => (n >> by) & 255n).join('.');
  const parts = Array.from({ length: 8 }, (_, i) =>
    ((n >> BigInt(112 - i * 16)) & 0xffffn).toString(16),
  );
  let [best, length] = [-1, 1];
  for (let i = 0; i < 8; i++) {
    let end = i;
    while (end < 8 && parts[end] === '0') end++;
    if (end - i > length) [best, length] = [i, end - i];
  }
  if (best < 0) return parts.join(':');
  return `${parts.slice(0, best).join(':')}::${parts.slice(best + length).join(':')}`;
}
export const showPrefix = (p: Prefix) => `${show(p)}/${p.bits}`;

/** Where the network begins: 10.0.12.1/30 is in 10.0.12.0/30. */
export function network(p: Prefix): Prefix {
  const rest = BigInt(sizeOf(p.v) - p.bits);
  return { ...p, n: (p.n >> rest) << rest };
}
export function contains(p: Prefix, a: Address): boolean {
  if (p.v !== a.v) return false;
  const rest = BigInt(sizeOf(p.v) - p.bits);
  return p.n >> rest === a.n >> rest;
}
export const same = (a: Address, b: Address) => a.v === b.v && a.n === b.n;
export const samePrefix = (a: Prefix, b: Prefix) =>
  a.bits === b.bits && same(network(a), network(b));
/** 255.255.255.0 is 24. People who type for routers still use this one. */
export function maskBits(mask: string): number | null {
  const n = read4(mask);
  if (n === null) return null;
  const bits = n.toString(2).padStart(32, '0');
  return /^1*0*$/.test(bits) ? bits.replace(/0/g, '').length : null;
}
