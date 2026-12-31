/** The commands of a computer in a network: ip, ping, traceroute, nc, ss, tcpdump, dig and curl. */
import { state } from '../state';
import { tools, type Io } from '../bash/run';
import { stop } from '../bash/text';
import {
  contains,
  network,
  readAddress,
  readPrefix,
  same,
  samePrefix,
  show,
  showPrefix,
  sizeOf,
  type Address,
  type Prefix,
} from './addresses';
import { lookUp, pingText, tracerouteText } from './answers';
import { openConsole } from './console';
import {
  chooseRoute,
  follow,
  hasLink,
  knock,
  reach,
  routesOf,
  senderFor,
  shout,
  type Device,
  type Knock,
  type Lab,
  type Port,
} from './lab';

export const lab = () => state.lab as Lab;
export const me = (): Device => lab().devices[state.machine];

/** Our tools take the place of the simple ones, but only in a game that has a network. */
const inLab = (name: string, does: (args: string[], io: Io) => number | void) => {
  const simple = tools[name];
  tools[name] = (args, io) =>
    state.lab?.devices[state.machine]
      ? does(args, io)
      : simple
        ? simple(args, io)
        : stop(`bash: ${name}: command not found`, 127);
};

/* ---------- ip ---------- */

const NOT_ALLOWED = 'RTNETLINK answers: Operation not permitted';
function flags(net: Lab, device: string, name: string): string {
  if (name === 'lo') return 'LOOPBACK,UP,LOWER_UP';
  const port = net.devices[device].ports[name];
  if (!port.up) return 'BROADCAST,MULTICAST';
  return hasLink(net, device, name)
    ? 'BROADCAST,MULTICAST,UP,LOWER_UP'
    : 'NO-CARRIER,BROADCAST,MULTICAST,UP';
}
const word = (net: Lab, device: string, name: string) =>
  name === 'lo' ? 'UNKNOWN' : hasLink(net, device, name) ? 'UP' : 'DOWN';
/** Every port also gives itself an address that only works on its own cable. It is made from the MAC. */
export function linkLocal(mac: string): Prefix {
  const b = mac.split(':').map((part) => parseInt(part, 16));
  const parts = [b[0] ^ 2, b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]];
  return {
    v: 6,
    n: parts.reduce((sum, part) => (sum << 8n) + BigInt(part), 0xfe80n << 48n),
    bits: 64,
  };
}
const LO: Port = {
  up: true,
  mac: '00:00:00:00:00:00',
  addresses: [readPrefix('127.0.0.1/8')!, readPrefix('::1/128')!],
};

/** `six`: this network speaks IPv6. Then ip shows those addresses too. */
export function hostIp(net: Lab, device: string, args: string[], io: Io): number {
  const here = net.devices[device];
  const small = args.some((arg) => /^-(br|brief)$/.test(arg));
  const only = args.includes('-6') ? 6 : args.includes('-4') ? 4 : undefined;
  const words = args.filter((arg) => !/^-(br|brief|6|4|c|color|s|d)$/.test(arg));
  const [what = '', does = 'show', ...rest] = words;
  const fail = (text: string, code = 2) => (io.err(text + '\n'), code);
  const root = !state.user || state.user === 'root';
  const after = (name: string) => rest[rest.indexOf(name) + 1];
  const dev = rest.includes('dev') ? after('dev') : undefined;
  const all: [string, Port][] = [['lo', LO], ...Object.entries(here.ports)];
  const is = (long: string) => what.length > 0 && long.startsWith(what);
  const shows = /^(s|sh|sho|show|l|ls|list)$/.test(does);

  if (is('link') || is('address')) {
    const addresses = is('address');
    if (shows) {
      const name = dev || rest[0];
      if (name && !all.some(([one]) => one === name))
        return fail(`Device "${name}" does not exist.`, 1);
      all.forEach(([one, port], i) => {
        if (name && one !== name) return;
        const mine = [
          ...port.addresses,
          ...(state.six && one !== 'lo' && port.up ? [linkLocal(port.mac)] : []),
        ].filter((address) => (only ? address.v === only : state.six || address.v === 4));
        if (addresses && only && !mine.length) return;
        const mode = word(net, device, one);
        if (small)
          return io.out(
            `${one.padEnd(16)} ${mode.padEnd(14)} ${addresses ? mine.map(showPrefix).join(' ') : `${port.mac} <${flags(net, device, one)}>`} \n`,
          );
        io.out(
          `${i + 1}: ${one}: <${flags(net, device, one)}> mtu ${one === 'lo' ? 65536 : 1500} state ${mode}\n`,
        );
        if (!addresses || !only)
          io.out(
            `    link/${one === 'lo' ? 'loopback' : 'ether'} ${port.mac} brd ${one === 'lo' ? '00:00:00:00:00:00' : 'ff:ff:ff:ff:ff:ff'}\n`,
          );
        if (addresses)
          for (const address of mine)
            io.out(
              `    inet${address.v === 6 ? '6' : ''} ${showPrefix(address)} scope ${one === 'lo' ? 'host' : address.v === 6 && address.n >> 118n === 0x3fan ? 'link' : 'global'}${address.v === 4 ? ` ${one}` : ''}\n`,
            );
      });
      return 0;
    }
    if (!root) return fail(NOT_ALLOWED);
    if (!addresses) {
      if (does === 'set') {
        const name = dev || rest[0];
        const port = here.ports[name];
        if (!port) return fail(`Cannot find device "${name || ''}"`, 1);
        const way = rest.find((one) => one === 'up' || one === 'down');
        if (!way) return fail('Error: either "up" or "down" is needed here.');
        port.up = way === 'up';
        if (!port.up)
          here.routes = here.routes.filter(
            (route) =>
              route.dev !== name &&
              !(route.via && port.addresses.some((one) => contains(one, route.via!))),
          );
        return 0;
      }
      if (does === 'add') {
        const [on, name, id] = [after('link'), after('name'), after('id')];
        if (!here.ports[on]) return fail(`Cannot find device "${on || ''}"`, 1);
        if (!rest.includes('vlan') || !id || name !== `${on}.${id}`)
          return fail(
            `Error: write it like this: ip link add link ${on} name ${on}.${id || '10'} type vlan id ${id || '10'}`,
          );
        if (here.ports[name]) return fail('RTNETLINK answers: File exists');
        here.ports[name] = { up: false, mac: here.ports[on].mac, addresses: [] };
        return 0;
      }
      if (does === 'del' || does === 'delete') {
        const name = dev || rest[0];
        if (!here.ports[name]) return fail(`Cannot find device "${name || ''}"`, 1);
        if (!name.includes('.')) return fail('RTNETLINK answers: Operation not supported');
        delete here.ports[name];
        return 0;
      }
    } else {
      const text = rest[0] || '';
      const address =
        readPrefix(text) ||
        (readAddress(text) && { ...readAddress(text)!, bits: sizeOf(readAddress(text)!.v) });
      if (!address) return fail(`Error: any valid prefix is expected rather than "${text}".`, 1);
      if (!dev) return fail('Not enough information: "dev" argument is required.', 255);
      if (!here.ports[dev]) return fail(`Cannot find device "${dev}"`, 1);
      const list = here.ports[dev].addresses;
      if (does === 'add' || does === 'a') {
        if (list.some((one) => same(one, address)))
          return fail(
            address.v === 4
              ? 'Error: ipv4: Address already assigned.'
              : 'Error: ipv6: address already assigned.',
          );
        list.push(address);
        return 0;
      }
      if (does === 'del' || does === 'delete') {
        if (!list.some((one) => same(one, address)))
          return fail(`Error: ipv${address.v}: Address not found.`);
        here.ports[dev].addresses = list.filter((one) => !same(one, address));
        here.routes = here.routes.filter((route) => !(route.via && contains(address, route.via)));
        return 0;
      }
    }
    return fail(
      `Command "${does}" is unknown, try "ip ${addresses ? 'address' : 'link'} help".`,
      255,
    );
  }

  if (is('route')) {
    const v = only || 4;
    if (shows) {
      const rows = routesOf(net, device).filter((route) => route.to.v === v && route.best);
      rows.sort((a, b) => a.to.bits - b.to.bits || (a.to.n < b.to.n ? -1 : 1));
      for (const route of rows) {
        const to = route.to.bits ? showPrefix(route.to) : 'default';
        const mine = here.ports[route.dev || '']?.addresses.find((one) => contains(route.to, one));
        io.out(
          route.kind === 'C'
            ? `${to} dev ${route.dev} proto kernel${v === 4 ? ` scope link src ${show(mine!)}` : ' metric 256 pref medium'} \n`
            : `${to}${route.via ? ` via ${show(route.via)}` : ''} dev ${route.dev} \n`,
        );
      }
      if (v === 6)
        for (const [name, port] of Object.entries(here.ports))
          if (hasLink(net, device, name) && port.up)
            io.out(`fe80::/64 dev ${name} proto kernel metric 256 pref medium \n`);
      return 0;
    }
    if (does === 'get') {
      const to = readAddress(rest[0]);
      if (!to)
        return fail(`Error: any valid prefix is expected rather than "${rest[0] || ''}".`, 1);
      const route = chooseRoute(net, device, to);
      const from = senderFor(net, device, to);
      if (!route || !from) return fail('RTNETLINK answers: Network is unreachable');
      io.out(
        `${show(to)}${route.via ? ` via ${show(route.via)}` : ''} dev ${route.dev} src ${show(from)} \n    cache \n`,
      );
      return 0;
    }
    if (!/^(add|del|delete|replace|change)$/.test(does))
      return fail(`Command "${does}" is unknown, try "ip route help".`, 255);
    if (!root) return fail(NOT_ALLOWED);
    const via = rest.includes('via') ? readAddress(after('via')) : undefined;
    if (rest.includes('via') && !via)
      return fail(`Error: inet address is expected rather than "${after('via') || ''}".`, 1);
    const six = only === 6 || via?.v === 6 || /:/.test(rest[0] || '');
    const text = rest[0] === 'default' ? (six ? '::/0' : '0.0.0.0/0') : rest[0] || '';
    const to =
      readPrefix(text) || (readAddress(text) && { ...readAddress(text)!, bits: six ? 128 : 32 });
    if (!to) return fail(`Error: any valid prefix is expected rather than "${text}".`, 1);
    const fits = (route: Device['routes'][number]) =>
      samePrefix(route.to, to) && (!via || (!!route.via && same(route.via, via)));
    if (/^del/.test(does)) {
      if (!here.routes.some(fits)) return fail('RTNETLINK answers: No such process');
      here.routes = here.routes.filter((route) => !fits(route));
      return 0;
    }
    if (dev && !here.ports[dev]) return fail(`Cannot find device "${dev}"`, 1);
    const near =
      via && routesOf(net, device).some((route) => route.kind === 'C' && contains(route.to, via));
    const link = via && via.v === 6 && via.n >> 118n === 0x3fan;
    if (via && !near && !(link && dev)) return fail('Error: Nexthop has invalid gateway.');
    if (!via && !dev) return fail('RTNETLINK answers: No such device');
    if (here.routes.some((route) => samePrefix(route.to, to))) {
      if (does === 'add') return fail('RTNETLINK answers: File exists');
      here.routes = here.routes.filter((route) => !samePrefix(route.to, to));
    }
    here.routes.push({ to: network(to), ...(via && { via }), ...((!via || link) && { dev }) });
    return 0;
  }

  if (is('neighbour') || is('neighbor')) {
    for (const [address, port, mac] of neighbours(net, device))
      if (!only || address.v === only)
        io.out(`${show(address)} dev ${port} ${mac ? `lladdr ${mac} REACHABLE` : 'FAILED'} \n`);
    return 0;
  }
  return fail(
    what
      ? `Object "${what}" is unknown, try "ip help".`
      : 'Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\nwhere  OBJECT := { address | link | neighbour | route }',
    255,
  );
}
/** Who on the same cable has answered, or did not answer. state.met has the addresses that we tried. */
export function neighbours(net: Lab, device: string): [Address, string, string | null][] {
  const met: string[] = state.met?.[device] || [];
  return met.flatMap((text): [Address, string, string | null][] => {
    const to = readAddress(text)!;
    const route = chooseRoute(net, device, to);
    if (!route?.dev) return [];
    const near = route.via || to;
    if (route.via && met.includes(show(route.via))) return [];
    const found = shout(net, device, route.dev).ends.find(([other, port]) =>
      net.devices[other].ports[port].addresses.some((one) => same(one, near)),
    );
    return [[near, route.dev, found ? net.devices[found[0]].ports[found[1]].mac : null]];
  });
}
const meet = (to: Address | null | 'no dns') => {
  if (!to || to === 'no dns') return;
  const met = ((state.met ||= {})[state.machine] ||= []);
  const near = chooseRoute(lab(), state.machine, to)?.via;
  for (const one of near ? [near] : [to]) if (!met.includes(show(one))) met.push(show(one));
};
inLab('ip', (args, io) => hostIp(lab(), state.machine, args, io));
inLab('ping', (args, io) => {
  const name = args.find((arg, i) => arg[0] !== '-' && !/^-[cWiIs]$/.test(args[i - 1] || ''));
  if (name) meet(lookUp(lab(), state.machine, name));
  return pingText(lab(), state.machine, args, io);
});
inLab('traceroute', (args, io) =>
  tracerouteText(
    lab(),
    state.machine,
    args.filter((arg, i) => !/^-[qwm]$/.test(args[i - 1] || '')),
    io,
  ),
);

/* ---------- knocking on doors ---------- */

const NAMES: Record<number, string> = {
  22: 'ssh',
  53: 'domain',
  80: 'http',
  443: 'https',
  25: 'smtp',
  179: 'bgp',
  3306: 'mysql',
};
inLab('nc', (args, io) => {
  const letters = args.filter((arg) => /^-[a-z]+$/.test(arg)).join('');
  const rest = args.filter((arg, i) => arg[0] !== '-' && !/^-[a-z]*w$/.test(args[i - 1] || ''));
  const [name, text] = rest;
  const udp = letters.includes('u');
  const port = +text;
  if (letters.includes('l'))
    stop('nc: here somebody else is listening already. Knock on a door with nc -zv', 1);
  if (!name || !text) stop('usage: nc [-uvz] [-w timeout] [destination] [port]', 1);
  if (!(port > 0 && port < 65536)) stop(`nc: port number invalid: ${text}`, 1);
  const to = lookUp(lab(), state.machine, name);
  if (!to || to === 'no dns')
    return stop(
      `nc: getaddrinfo for host "${name}" port ${port}: ${to ? 'Temporary failure in name resolution' : 'Name or service not known'}`,
      1,
    );
  meet(to);
  const how = knock(lab(), state.machine, to, port, udp ? 'udp' : 'tcp');
  state.knocked = { name, address: show(to), port, how, udp, from: state.machine };
  remember(to, port, how, udp);
  // UDP does not say hello, so silence looks the same as a yes.
  if (how === 'open' || (udp && how === 'silent'))
    return io.err(
      `Connection to ${name} ${port} port [${udp ? 'udp' : 'tcp'}/${NAMES[port] || '*'}] succeeded!\n`,
    );
  if (udp) return 1;
  io.err(
    `nc: connect to ${name} port ${port} (tcp) ${how === 'refused' ? 'failed: Connection refused' : how === 'silent' ? 'timed out: Operation now in progress' : how === 'unreachable' ? 'failed: No route to host' : 'failed: Network is unreachable'}\n`,
  );
  return 1;
});
const remember = (to: Address, port: number, how: Knock, udp = false) => {
  (state.flows ||= []).push({
    from: state.machine,
    to: show(to),
    port,
    kind: udp ? 'udp' : 'tcp',
    how,
    own: true,
  });
};
inLab('ss', (args, io) => {
  const letters = args.join('').replace(/-/g, '');
  const here = me();
  const udp = letters.includes('u') && !letters.includes('t');
  const mine = Object.values(here.ports).flatMap((port) => port.addresses)[0];
  const rows: string[][] = [];
  if (letters.includes('l') || letters.includes('a'))
    for (const [key, service] of Object.entries(here.listens)) {
      const [port, kind] = key.split('/');
      if (port !== '*' && kind === (udp ? 'udp' : 'tcp') && service.how !== 'drop')
        rows.push([
          udp ? 'UNCONN' : 'LISTEN',
          `0.0.0.0:${port}`,
          '0.0.0.0:*',
          letters.includes('p') ? service.name : '',
        ]);
    }
  if (!letters.includes('l') && !udp)
    for (const [mode, port, peer] of state.sessions?.[state.machine] || [])
      if (mode === 'ESTAB' || letters.includes('a'))
        rows.push([mode, `${show(mine)}:${port}`, peer, '']);
  const all = [
    ['State', 'Local Address:Port', 'Peer Address:Port', letters.includes('p') ? 'Process' : ''],
    ...rows,
  ];
  for (const [mode, from, to, who] of all)
    io.out(`${mode.padEnd(10)} ${from.padEnd(21)} ${to.padEnd(21)} ${who}`.trimEnd() + '\n');
});

/* ---------- listening ---------- */

export interface Flow {
  from: string;
  to: string;
  port: number;
  kind: 'tcp' | 'udp' | 'icmp' | 'arp';
  /** What is said, if the door opens. */
  says?: [to: string, back: string];
  /** Nobody can read it. */
  sealed?: boolean;
  own?: boolean;
}
interface Packet {
  mac: [string, string];
  kind: string;
  text: string;
  from: string;
  to: string;
  ports: number[];
  size: number;
}
/** All packets of one conversation, in order. What happens depends on the network as it is now. */
export function packetsOf(net: Lab, flow: Flow, n = 0): Packet[] {
  const to = readAddress(flow.to)!;
  const from = senderFor(net, flow.from, to);
  if (!from) return [];
  const [a, b] = [show(from), flow.to];
  const route = chooseRoute(net, flow.from, to)!;
  const near = route.via || to;
  const mine = net.devices[flow.from].ports[route.dev!].mac;
  const end = shout(net, flow.from, route.dev!).ends.find(([device, port]) =>
    net.devices[device].ports[port].addresses.some((one) => same(one, near)),
  );
  const theirs = end ? net.devices[end[0]].ports[end[1]].mac : '';
  const arp = (text: string, macs: [string, string]): Packet => ({
    mac: macs,
    kind: 'arp',
    text,
    from: a,
    to: show(near),
    ports: [],
    size: 42,
  });
  const ask = arp(`Request who-has ${show(near)} tell ${a}, length 28`, [
    mine,
    'ff:ff:ff:ff:ff:ff',
  ]);
  if (!end) return [ask, ask, ask];
  if (flow.kind === 'arp')
    return [ask, arp(`Reply ${show(near)} is-at ${theirs}, length 28`, [theirs, mine])];
  const door = 40000 + ((n * 7919 + flow.port * 31) % 20000);
  const go = (text: string, size: number, back = false): Packet => ({
    mac: back ? [theirs, mine] : [mine, theirs],
    kind: flow.kind,
    from: back ? b : a,
    to: back ? a : b,
    ports: [door, flow.port],
    size,
    text:
      flow.kind === 'icmp'
        ? `${back ? b : a} > ${back ? a : b}: ${text}`
        : back
          ? `${b}.${flow.port} > ${a}.${door}: ${text}`
          : `${a}.${door} > ${b}.${flow.port}: ${text}`,
  });
  if (flow.kind === 'icmp') {
    const ok = reach(net, flow.from, to).how === 'ok';
    return [
      go('ICMP echo request, seq 1, length 64', 98),
      ...(ok ? [go('ICMP echo reply, seq 1, length 64', 98, true)] : []),
    ];
  }
  const how = knock(net, flow.from, to, flow.port, flow.kind);
  const [said = '', back = ''] = flow.says || [];
  if (flow.kind === 'udp')
    return [
      go(said || 'UDP, length 32', 74),
      ...(how === 'open' && back
        ? [go(back, 90, true)]
        : how === 'refused'
          ? [
              {
                ...go('', 102, true),
                kind: 'icmp',
                text: `${b} > ${a}: ICMP ${b} udp port ${flow.port} unreachable, length 68`,
              },
            ]
          : []),
    ];
  const seq = 1000000 + (((n + 3) * 7368787) % 900000000);
  const start = go(`Flags [S], seq ${seq}, win 64240, length 0`, 74);
  if (how === 'refused')
    return [start, go(`Flags [R.], seq 0, ack ${seq + 1}, win 0, length 0`, 54, true)];
  if (how !== 'open') return [start, start, start];
  const other = 2000000 + (((n + 5) * 5915587) % 900000000);
  const hello = [
    start,
    go(`Flags [S.], seq ${other}, ack ${seq + 1}, win 65160, length 0`, 74, true),
    go('Flags [.], ack 1, win 63, length 0', 66),
  ];
  if (!said) return hello;
  const [x, y] = [said.length + 2, back.length + 2];
  const show1 = (text: string) => (flow.sealed ? '' : `: ${text}`);
  return [
    ...hello,
    go(`Flags [P.], seq 1:${x + 1}, ack 1, win 63, length ${x}${show1(said)}`, 66 + x),
    go(`Flags [P.], seq 1:${y + 1}, ack ${x + 1}, win 64, length ${y}${show1(back)}`, 66 + y, true),
    go(`Flags [F.], seq ${x + 1}, ack ${y + 1}, win 63, length 0`, 66),
    go(`Flags [F.], seq ${y + 1}, ack ${x + 2}, win 64, length 0`, 66, true),
    go(`Flags [.], ack ${y + 2}, win 63, length 0`, 66),
  ];
}
/** The words behind tcpdump: port 80, host 10.0.0.1, arp, icmp, tcp, udp, and, not. */
function filter(words: string[]): (p: Packet) => boolean {
  const tests: ((p: Packet) => boolean)[] = [];
  let not = false;
  for (let i = 0; i < words.length; i++) {
    const one = words[i];
    let test: ((p: Packet) => boolean) | undefined;
    if (one === 'and' || one === '&&') continue;
    if (one === 'not' || one === '!') {
      not = !not;
      continue;
    }
    if (/^(arp|icmp|tcp|udp)$/.test(one)) test = (p) => p.kind === one;
    else if (one === 'port' && /^\d+$/.test(words[i + 1] || ''))
      test = (
        (n) => (p: Packet) =>
          p.ports[1] === n || p.ports[0] === n
      )(+words[++i]);
    else if (one === 'host' && words[i + 1])
      test = (
        (name) => (p: Packet) =>
          p.from === name || p.to === name
      )(words[++i]);
    if (!test) stop("tcpdump: can't parse filter expression: syntax error", 1);
    const [is, no] = [test!, not];
    tests.push((p) => is(p) !== no);
    not = false;
  }
  return (p) => tests.every((test) => test(p));
}
inLab('tcpdump', (args, io) => {
  const takes = /^-\w*[icw]$/;
  const words = args.filter((arg, i) => arg[0] !== '-' && !takes.test(args[i - 1] || ''));
  const letters = args.filter((arg) => /^-[a-z]+$/i.test(arg)).join('');
  const after = (letter: string) =>
    args[args.findIndex((arg) => new RegExp(`^-\\w*${letter}$`).test(arg)) + 1];
  if (state.user !== 'root')
    stop(
      "tcpdump: eth0: You don't have permission to capture on that device\n(socket: Operation not permitted)",
      1,
    );
  const dev = letters.includes('i') ? after('i') : Object.keys(me().ports)[0];
  if (dev !== 'any' && !me().ports[dev])
    stop(`tcpdump: ${dev}: No such device exists\n(No such device exists)`, 1);
  const fits = filter(words);
  const here = state.machine;
  const seen: Packet[] = [];
  const flows: Flow[] = [...(state.traffic || []), ...(state.flows || []).slice(-3)];
  flows.forEach((flow, i) => {
    const to = readAddress(flow.to)!;
    const trip = follow(lab(), flow.from, to);
    const passes =
      flow.from === here || trip.end === here || trip.hops.some((hop) => hop.device === here);
    if (passes) return void seen.push(...packetsOf(lab(), flow, i));
    // A shout reaches everybody on the same network, also if it is not for them.
    const route = chooseRoute(lab(), flow.from, to);
    if (route?.dev && shout(lab(), flow.from, route.dev).ends.some(([device]) => device === here))
      seen.push(
        ...packetsOf(lab(), { ...flow, kind: 'arp' }, i).filter((p) => p.mac[1].startsWith('ff')),
      );
  });
  const most = letters.includes('c') ? +after('c') || 5 : 24;
  const list = seen.filter(fits).slice(0, most);
  io.err(
    `tcpdump: verbose output suppressed, use -v[v]... for full protocol decode\nlistening on ${dev}, link-type EN10MB (Ethernet), snapshot length 262144 bytes\n`,
  );
  list.forEach((p, i) => {
    const at = 41_000 + i * 137;
    const clock = `21:04:${String(10 + Math.floor(i / 6)).padStart(2, '0')}.${String(at).padStart(6, '0')}`;
    io.out(
      letters.includes('e')
        ? `${clock} ${p.mac[0]} > ${p.mac[1]}, ethertype ${p.kind === 'arp' ? 'ARP (0x0806)' : 'IPv4 (0x0800)'}, length ${p.size}: ${p.text}\n`
        : `${clock} ${p.kind === 'arp' ? 'ARP, ' : p.from.includes(':') ? 'IP6 ' : 'IP '}${p.text}\n`,
    );
  });
  io.err(`${list.length} packets captured\n`);
  state.heard = list.map((p) => p.text);
});

/* ---------- names, and web pages ---------- */

inLab('dig', (args, io) => {
  const short = args.includes('+short');
  const words = args.filter((arg) => !/^[+@-]/.test(arg));
  const type = words.find((one) => /^(A|AAAA|MX|TXT|CNAME|NS)$/i.test(one))?.toUpperCase() || 'A';
  const name = words.find((one) => !/^(A|AAAA|MX|TXT|CNAME|NS)$/i.test(one));
  if (!name) return stop('usage: dig [+short] name [type]', 1);
  const server = args.find((arg) => arg[0] === '@')?.slice(1) || state.names.server;
  if (!server) {
    io.err(
      ';; communications error to 127.0.0.1#53: connection refused\n;; no servers could be reached\n',
    );
    return 9;
  }
  if (!readAddress(server)) return stop(`dig: couldn't get address for '${server}': not found`, 10);
  if (reach(lab(), state.machine, readAddress(server)!).how !== 'ok') {
    io.err(`;; communications error to ${server}#53: timed out\n;; no servers could be reached\n`);
    return 9;
  }
  const all = [state.names[name] || []].flat() as string[];
  const found = all.filter((one) =>
    type === 'AAAA' ? one.includes(':') : type === 'A' && !one.includes(':'),
  );
  state.asked = { name, type, found };
  if (short) return io.out(found.map((one) => one + '\n').join(''));
  io.out(
    `;; ->>HEADER<<- opcode: QUERY, status: ${all.length ? 'NOERROR' : 'NXDOMAIN'}\n\n;; QUESTION SECTION:\n;${name}.			IN	${type}\n${found.length ? `\n;; ANSWER SECTION:\n${found.map((one) => `${name}.		300	IN	${type}	${one}\n`).join('')}` : ''}\n;; SERVER: ${server}#53\n`,
  );
});

export interface Certificate {
  names: string[];
  issuer: string;
  /** Days of the story: "2027-11-02". */
  from: string;
  until: string;
  /** Nobody knows who signed it. */
  own?: boolean;
}
export interface Site {
  /** Which computers have it, by address. */
  page: string | ((server: string) => string);
  cert?: Certificate;
}
/** What is wrong with a certificate, the way a browser looks at it. */
export function certProblem(cert: Certificate | undefined, name: string): string | null {
  if (!cert) return 'wrong version number';
  if (cert.own) return 'self-signed certificate';
  if (state.today > cert.until) return 'certificate has expired';
  if (state.today < cert.from) return 'certificate is not yet valid';
  const fits = cert.names.some(
    (one) =>
      one === name || (one[0] === '*' && name.split('.').slice(1).join('.') === one.slice(2)),
  );
  return fits ? null : 'name';
}
inLab('curl', (args, io) => {
  const takes = /^(-[a-zA-Z]*[omwHXA]|--max-time|--resolve)$/;
  const words = args.filter((arg, i) => arg[0] !== '-' && !takes.test(args[i - 1] || ''));
  const letters = args.filter((arg) => /^-[a-zA-Z46]+$/.test(arg)).join('');
  const url = words[0];
  if (!url) return stop("curl: try 'curl --help' for more information", 2);
  const m = url.match(/^(?:(https?):\/\/)?(\[[^\]]+\]|[^/:]+)(?::(\d+))?(\/.*)?$/);
  if (!m) return stop('curl: (3) URL rejected: Malformed input to a URL function', 3);
  const [, scheme = 'http', bare, given] = m;
  const name = bare.replace(/[[\]]/g, '');
  const port = +(given || (scheme === 'https' ? 443 : 80));
  const loud = letters.includes('v');
  const to = lookUp(
    lab(),
    state.machine,
    name,
    letters.includes('6') ? 6 : letters.includes('4') ? 4 : undefined,
  );
  if (!to || to === 'no dns') return stop(`curl: (6) Could not resolve host: ${name}`, 6);
  meet(to);
  const how = knock(lab(), state.machine, to, port);
  remember(to, port, how);
  state.fetched = { url, name, address: show(to), how, code: 0 };
  if (loud) io.err(`*   Trying ${to.v === 6 ? `[${show(to)}]` : show(to)}:${port}...\n`);
  if (how === 'silent') return stop('curl: (28) Connection timed out after 5000 milliseconds', 28);
  if (how !== 'open')
    return stop(
      `curl: (7) Failed to connect to ${name} port ${port} after 0 ms: Couldn't connect to server`,
      7,
    );
  if (loud) io.err(`* Connected to ${name} (${show(to)}) port ${port}\n`);
  const sites: Record<string, Site> = state.sites || {};
  const site = sites[name] || sites[show(to)];
  if (!site) return stop('curl: (52) Empty reply from server', 52);
  const { cert } = site;
  if (scheme === 'https') {
    const problem = certProblem(cert, name);
    if (loud && cert)
      io.err(
        `* TLSv1.3 (OUT), TLS handshake, Client hello (1):\n* TLSv1.3 (IN), TLS handshake, Server hello (2):\n* TLSv1.3 (IN), TLS handshake, Certificate (11):\n* Server certificate:\n*  subject: CN=${cert.names[0]}\n*  start date: ${longDate(cert.from)}\n*  expire date: ${longDate(cert.until)}\n*  issuer: ${cert.issuer}\n`,
      );
    state.fetched.problem = problem;
    if (problem && !letters.includes('k'))
      return stop(
        problem === 'name'
          ? `curl: (60) SSL: no alternative certificate subject name matches target host name '${name}'`
          : problem === 'wrong version number'
            ? 'curl: (35) error:0A00010B:SSL routines::wrong version number'
            : `curl: (60) SSL certificate problem: ${problem}\nMore details here: https://curl.se/docs/sslcerts.html`,
        problem === 'wrong version number' ? 35 : 60,
      );
    if (loud)
      io.err(
        problem
          ? '*  SSL certificate verify result: ' + problem + ', continuing anyway.\n'
          : '*  SSL certificate verify ok.\n',
      );
  }
  const page = typeof site.page === 'function' ? site.page(show(to)) : site.page;
  const code = /^\d{3} /.test(page) ? +page.slice(0, 3) : 200;
  state.fetched.code = code;
  const head = `HTTP/1.1 ${code} ${code === 200 ? 'OK' : page.split('\n')[0].slice(4)}\n`;
  if (letters.includes('I')) return io.out(head);
  if (loud) io.err(`> GET / HTTP/1.1\n> Host: ${name}\n>\n< ${head}`);
  io.out(page.endsWith('\n') ? page : page + '\n');
});
export const longDate = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return `${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m - 1]} ${String(d).padStart(2)} 12:00:00 ${y} GMT`;
};

/* ---------- ssh to a switch or a router ---------- */

const simpleSsh = tools.ssh;
inLab('ssh', (args, io) => {
  const where = args.find((arg) => arg[0] !== '-');
  const name = where?.split('@').pop() || '';
  const device = lab().devices[name];
  // Another computer has files of its own, and the simple ssh knows how to go there.
  if (!where || !device || device.kind === 'computer') return simpleSsh(args, io);
  if (device.kind === 'router') io.out('\nHello, this is FRRouting.\n\n');
  openConsole(name, state.locked?.includes(name) ? 'user' : 'exec');
  state.visited = { name };
});
