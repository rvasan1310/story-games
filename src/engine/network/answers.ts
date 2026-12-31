/** What ping and traceroute say. Computers and routers use the same words. */
import type { Io } from '../bash/run';
import { state } from '../state';
import { readAddress, show, type Address } from './addresses';
import { follow, reach, senderFor, type Lab } from './lab';

/** A name or an address. Names are in state.names, and DNS has to be reachable for them. */
export function lookUp(lab: Lab, from: string, name: string, v?: 4 | 6): Address | null | 'no dns' {
  const address = readAddress(name);
  if (address) return address;
  const local = (state.names?.local || {})[name];
  if (local) return readAddress(local);
  const dns = state.names?.server;
  if (dns && reach(lab, from, readAddress(dns)!).how !== 'ok') return 'no dns';
  const found: string[] = [state.names?.[name] || []].flat();
  const all = found.map((one) => readAddress(one)!);
  return all.find((one) => one.v === (v || 6)) || (v ? null : all[0]) || null;
}
/** The further away it is, the longer it takes. */
const time = (hops: number, n: number) =>
  (0.4 + hops * 3.1 + ((n * 7 + hops * 3) % 10) / 10).toFixed(1);

/** Gives back 0 if somebody answered. */
export function pingText(lab: Lab, from: string, args: string[], io: Io): number {
  const at = args.indexOf('-c');
  const count = Math.min(10, at >= 0 ? +args[at + 1] || 1 : 3);
  const v = args.includes('-6') ? 6 : args.includes('-4') ? 4 : undefined;
  const name = args.find((arg, i) => arg[0] !== '-' && !/^-[cWiIs]$/.test(args[i - 1] || ''));
  if (!name) return (io.err('ping: usage error: Destination address required\n'), 1);
  const to = lookUp(lab, from, name, v);
  if (to === 'no dns') return (io.err(`ping: ${name}: Temporary failure in name resolution\n`), 2);
  if (!to) return (io.err(`ping: ${name}: Name or service not known\n`), 2);
  const answer = reach(lab, from, to);
  state.pinged = {
    name,
    address: show(to),
    ok: answer.how === 'ok',
    from,
    how: answer.how,
    says: answer.says,
  };
  if (answer.how === 'no way out') return (io.err('ping: connect: Network is unreachable\n'), 2);
  const six = to.v === 6;
  io.out(
    six
      ? `PING ${name}(${show(to)}) 56 data bytes\n`
      : `PING ${name} (${show(to)}) 56(84) bytes of data.\n`,
  );
  const hops = answer.there.hops.length;
  for (let n = 1; n <= count; n++)
    if (answer.how === 'ok')
      io.out(
        `64 bytes from ${show(to)}: icmp_seq=${n} ttl=${64 - hops} time=${time(hops, n)} ms\n`,
      );
    else if (answer.says) io.out(`From ${answer.says.by} icmp_seq=${n} ${answer.says.text}\n`);
  const got = answer.how === 'ok' ? count : 0;
  io.out(
    `\n--- ${name} ping statistics ---\n${count} packets transmitted, ${got} received, ${answer.says ? `+${count} errors, ` : ''}${got ? 0 : 100}% packet loss\n`,
  );
  return got ? 0 : 1;
}
export function tracerouteText(lab: Lab, from: string, args: string[], io: Io): number {
  const name = args.find((arg) => arg[0] !== '-');
  if (!name) return (io.err('Usage: traceroute [ -n ] host\n'), 2);
  const to = lookUp(lab, from, name, args.includes('-6') ? 6 : undefined);
  if (to === 'no dns' || !to)
    return (
      io.err(
        `${name}: ${to ? 'Temporary failure in name resolution' : 'Name or service not known'}\nCannot handle "host" cmdline arg \`${name}' on position 1\n`,
      ),
      2
    );
  const answer = reach(lab, from, to);
  if (answer.how === 'no way out') return (io.err('connect: Network is unreachable\n'), 1);
  io.out(`traceroute to ${name} (${show(to)}), 30 hops max, 60 byte packets\n`);
  const row = (n: number, text: string) => io.out(`${String(n).padStart(2)}  ${text}\n`);
  const times = (n: number) => [1, 2, 3].map((i) => `${time(n, i)} ms`).join('  ');
  const { hops } = answer.there;
  state.traced = {
    name,
    address: show(to),
    hops: hops.map((hop) => hop.device),
    ok: answer.how === 'ok',
    from,
  };
  // The router that says no is on the list already.
  const no = answer.says?.text === 'Destination Net Unreachable';
  hops.slice(0, 30).forEach(({ device }, i) => {
    const address = answer.sender && senderFor(lab, device, answer.sender);
    // A router can only answer if it knows the way back to us.
    const back =
      answer.sender &&
      address &&
      follow(lab, device, answer.sender).ok &&
      // A router that throws packets away does that first, and says nothing.
      !(answer.there.why === 'hole' && answer.there.by === device);
    row(
      i + 1,
      back ? `${show(address)}  ${times(i)}${no && i === hops.length - 1 ? ' !N' : ''}` : '* * *',
    );
  });
  if (answer.how === 'ok') row(hops.length + 1, `${show(to)}  ${times(hops.length)}`);
  else if (no || hops.length > 30) return 0;
  else if (answer.says)
    row(hops.length + 1, `${answer.says.by}  ${times(hops.length).replace(/ ms/g, ' ms !H')}`);
  else for (let n = hops.length + 1; n <= hops.length + 3; n++) row(n, '* * *');
  return 0;
}
