/**
 * A small network: computers, switches and routers, and the cables between them.
 *
 * Nothing in here knows what the right answer of a story is. It only works out where a packet goes,
 * step by step, the way real ones do. tests/unit/network-real.test.ts builds the same networks with
 * real Linux bridges and real routers (FRR), and compares.
 */
import { contains, network, readPrefix, same, show, type Address, type Prefix } from './addresses';
import { bgpRoutes, ospfRoutes, type Bgp, type Ospf } from './routing';

/** One socket. On a switch it is a port, and on everything else it can have addresses. */
export interface Port {
  /** Switched on by somebody. */
  up: boolean;
  mac: string;
  addresses: Prefix[];
  about?: string;
  /** Switches only. */
  mode?: 'access' | 'trunk';
  vlan?: number;
  native?: number;
  allowed?: number[] | 'all';
  portfast?: boolean;
  /** OSPF: how expensive this way is. */
  cost?: number;
}
export interface StaticRoute {
  to: Prefix;
  via?: Address;
  dev?: string;
  /** Throws everything away. */
  hole?: boolean;
}
export interface Service {
  name: string;
  /** Says yes, sends the packet back, or stays silent. */
  how?: 'open' | 'drop';
}
export interface Device {
  name: string;
  kind: 'computer' | 'switch' | 'router';
  ports: Record<string, Port>;
  routes: StaticRoute[];
  /** Passes on packets that are for somebody else. */
  forwards: boolean;
  listens: Record<string, Service>;
  vlans: Record<number, string>;
  /** Spanning tree. */
  tree: { on: boolean; priority: number };
  ospf?: Ospf;
  bgp?: Bgp;
}
export type End = [device: string, port: string];
export interface Lab {
  devices: Record<string, Device>;
  cables: { a: End; b: End; cut?: boolean }[];
}
export interface Route {
  kind: 'C' | 'S' | 'O' | 'B';
  to: Prefix;
  via?: Address;
  dev?: string;
  hole?: boolean;
  distance: number;
  metric: number;
  best?: boolean;
}

/* ---------- building one ---------- */

/** Every socket has an address of its own, from the factory. */
export const macOf = (device: string, port: string): string => {
  let hash = 0x811c9dc5;
  for (const letter of `${device}/${port}`)
    hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193) >>> 0;
  const hex = hash.toString(16).padStart(8, '0');
  return `52:54:${hex.slice(0, 2)}:${hex.slice(2, 4)}:${hex.slice(4, 6)}:${hex.slice(6, 8)}`;
};
export const newPort = (device: string, name: string, more: Partial<Port> = {}): Port => ({
  up: true,
  mac: macOf(device, name),
  addresses: [],
  ...more,
});
export const newDevice = (
  name: string,
  kind: Device['kind'],
  ports: Record<string, string[] | Partial<Port>> = {},
  more: Partial<Device> = {},
): Device => ({
  name,
  kind,
  ports: Object.fromEntries(
    Object.entries(ports).map(([port, what]) => [
      port,
      newPort(
        name,
        port,
        Array.isArray(what)
          ? { addresses: what.map((text) => readPrefix(text)!) }
          : { ...(kind === 'switch' && { mode: 'access', vlan: 1 }), ...what },
      ),
    ]),
  ),
  routes: [],
  forwards: kind === 'router',
  listens: {},
  vlans: { 1: 'default' },
  tree: { on: true, priority: 32768 },
  ...more,
});
export const cable = (a: string, b: string) => ({
  a: a.split(' ') as End,
  b: b.split(' ') as End,
});
export const newLab = (devices: Device[], cables: Lab['cables']): Lab => ({
  devices: Object.fromEntries(devices.map((device) => [device.name, device])),
  cables,
});

/* ---------- cables and switches ---------- */

/** eth0.10 lives on eth0, and only hears what has the label 10 on it. */
export const socketOf = (port: string) => port.replace(/\.\d+$/, '');
const labelOf = (port: string) => (/\.\d+$/.test(port) ? +port.split('.').pop()! : null);

const cableOf = (lab: Lab, device: string, port: string) =>
  lab.cables.find(
    ({ a, b, cut }) =>
      !cut && ((a[0] === device && a[1] === port) || (b[0] === device && b[1] === port)),
  );
export function otherEnd(lab: Lab, device: string, port: string): End | null {
  const found = cableOf(lab, device, port);
  if (!found) return null;
  return found.a[0] === device && found.a[1] === port ? found.b : found.a;
}
/** There is a cable, and both sides are switched on. */
export function hasLink(lab: Lab, device: string, port: string): boolean {
  const socket = socketOf(port);
  const here = lab.devices[device].ports[socket];
  const there = otherEnd(lab, device, socket);
  if (!here?.up || !there || lab.devices[device].ports[port]?.up === false) return false;
  return !!lab.devices[there[0]].ports[there[1]]?.up;
}

const carries = (port: Port, vlan: number) =>
  port.mode === 'trunk'
    ? port.allowed === undefined || port.allowed === 'all' || port.allowed.includes(vlan)
    : (port.vlan ?? 1) === vlan;

/** Which vlan does a frame belong to that comes in here? null: this port does not take it. */
function comesIn(sw: Device, port: Port, label: number | null): number | null {
  const vlan = port.mode === 'trunk' ? (label ?? port.native ?? 1) : (port.vlan ?? 1);
  if (port.mode !== 'trunk' && label !== null && label !== vlan) return null;
  return carries(port, vlan) && vlan in sw.vlans ? vlan : null;
}
const goesOut = (port: Port, vlan: number): number | null =>
  port.mode === 'trunk' && vlan !== (port.native ?? 1) ? vlan : null;

/** The switches choose one of them as the root, and close every way that would make a circle. */
export function closedPorts(lab: Lab): Set<string> {
  const closed = new Set<string>();
  const switches = Object.values(lab.devices).filter((d) => d.kind === 'switch' && d.tree.on);
  const id = (d: Device) => `${String(d.tree.priority).padStart(5, '0')}${baseMac(d)}`;
  const between = lab.cables.filter(
    ({ a, b, cut }) =>
      !cut &&
      switches.some((d) => d.name === a[0]) &&
      switches.some((d) => d.name === b[0]) &&
      hasLink(lab, ...a),
  );
  const root = switches.reduce<Device | null>((x, y) => (!x || id(y) < id(x) ? y : x), null);
  if (!root) return closed;
  const far: Record<string, number> = { [root.name]: 0 };
  const queue = [root.name];
  while (queue.length) {
    const here = queue.shift()!;
    for (const { a, b } of between)
      for (const [x, y] of [
        [a, b],
        [b, a],
      ])
        if (x[0] === here && !(y[0] in far)) {
          far[y[0]] = far[here] + 1;
          queue.push(y[0]);
        }
  }
  // Every switch keeps one way to the root. Of the others, the side that is further away closes.
  const best: Record<string, string> = {};
  const order = (from: End, to: End) =>
    `${far[to[0]]} ${id(lab.devices[to[0]])} ${portNumber(to[1])} ${portNumber(from[1])}`;
  for (const { name } of switches) {
    if (name === root.name) continue;
    const ways = between
      .flatMap(({ a, b }): [End, End][] => [
        [a, b],
        [b, a],
      ])
      .filter(([x]) => x[0] === name && x[0] in far);
    ways.sort((p, q) => (order(...p) < order(...q) ? -1 : 1));
    if (ways.length) best[name] = ways[0][0].join(' ');
  }
  for (const { a, b } of between) {
    const [x, y] = [a.join(' '), b.join(' ')];
    if (best[a[0]] === x || best[b[0]] === y) continue;
    const worse =
      far[a[0]] !== far[b[0]]
        ? far[a[0]] > far[b[0]]
        : id(lab.devices[a[0]]) + portNumber(a[1]) > id(lab.devices[b[0]]) + portNumber(b[1]);
    closed.add(worse ? x : y);
  }
  return closed;
}
const portNumber = (port: string) => (port.match(/\d+$/)?.[0] || '0').padStart(4, '0');
export const baseMac = (d: Device) => macOf(d.name, 'base');
export function rootOf(lab: Lab): Device | null {
  const id = (d: Device) => `${String(d.tree.priority).padStart(5, '0')}${baseMac(d)}`;
  return Object.values(lab.devices)
    .filter((d) => d.kind === 'switch' && d.tree.on)
    .reduce<Device | null>((x, y) => (!x || id(y) < id(x) ? y : x), null);
}

export interface Heard {
  ends: End[];
  /** Which port of each switch it came in through: "sw1 10" to "Gi0/3". */
  learned: { sw: string; vlan: number; port: string }[];
  /** It came back to a switch where it had been already. */
  circle: boolean;
}
/** Shouts into one socket, and says who hears it. This is what an ARP question does. */
export function shout(lab: Lab, device: string, port: string): Heard {
  const heard: Heard = { ends: [], learned: [], circle: false };
  const closed = closedPorts(lab);
  const seen = new Map<string, string>();
  const socket = socketOf(port);
  const queue: [from: End, label: number | null][] = [];
  if (hasLink(lab, device, port)) queue.push([[device, socket], labelOf(port)]);
  while (queue.length) {
    const [from, label] = queue.shift()!;
    const to = otherEnd(lab, ...from);
    if (!to || !hasLink(lab, ...from)) continue;
    const there = lab.devices[to[0]];
    if (there.kind !== 'switch') {
      const name = label === null ? to[1] : `${to[1]}.${label}`;
      if (there.ports[name]?.up) heard.ends.push([to[0], name]);
      continue;
    }
    if (closed.has(to.join(' ')) || closed.has(from.join(' '))) continue;
    const vlan = comesIn(there, there.ports[to[1]], label);
    if (vlan === null) continue;
    const key = `${to[0]} ${vlan}`;
    if (seen.has(key)) {
      if (seen.get(key) !== to[1]) heard.circle = true;
      continue;
    }
    seen.set(key, to[1]);
    heard.learned.push({ sw: to[0], vlan, port: to[1] });
    for (const [name, out] of Object.entries(there.ports))
      if (
        name !== to[1] &&
        carries(out, vlan) &&
        hasLink(lab, to[0], name) &&
        !closed.has(`${to[0]} ${name}`)
      )
        queue.push([[to[0], name], goesOut(out, vlan)]);
  }
  return heard;
}
/** Is there a circle that nobody has closed? Then every shout goes round for ever. */
export const storm = (lab: Lab): boolean =>
  Object.values(lab.devices).some(
    (d) =>
      d.kind !== 'switch' && Object.keys(d.ports).some((port) => shout(lab, d.name, port).circle),
  );

/* ---------- where packets go ---------- */

export function routesOf(lab: Lab, name: string): Route[] {
  const device = lab.devices[name];
  const all: Route[] = [];
  for (const [dev, port] of Object.entries(device.ports))
    if (hasLink(lab, name, dev))
      for (const address of port.addresses)
        all.push({ kind: 'C', to: network(address), dev, distance: 0, metric: 0 });
  const connected = [...all];
  const over = (via: Address) => connected.find((route) => contains(route.to, via))?.dev;
  for (const route of device.routes) {
    const dev = route.dev || (route.via && over(route.via));
    if (route.hole || (dev && hasLink(lab, name, dev)))
      all.push({ ...route, to: network(route.to), dev, kind: 'S', distance: 1, metric: 0 });
  }
  all.push(...ospfRoutes(lab, name));
  all.push(...bgpRoutes(lab, name));
  // For the same network, the one that is trusted most wins.
  for (const route of all)
    route.best = !all.some(
      (other) =>
        other !== route &&
        other.to.bits === route.to.bits &&
        same(other.to, route.to) &&
        (other.distance < route.distance ||
          (other.distance === route.distance && all.indexOf(other) < all.indexOf(route))),
    );
  return all;
}
/** The most exact route that fits. */
export function chooseRoute(lab: Lab, name: string, to: Address): Route | null {
  return routesOf(lab, name)
    .filter((route) => route.best && contains(route.to, to))
    .reduce<Route | null>((a, b) => (!a || b.to.bits > a.to.bits ? b : a), null);
}
export const addressesOf = (device: Device): [port: string, address: Prefix][] =>
  Object.entries(device.ports).flatMap(([port, { addresses }]) =>
    addresses.map((address): [string, Prefix] => [port, address]),
  );
const isMine = (device: Device, to: Address) =>
  addressesOf(device).some(([port, address]) => device.ports[port].up && same(address, to));
/** Which address does this device put on the envelope as the sender? */
export const senderFor = (lab: Lab, name: string, to: Address): Prefix | null => {
  const device = lab.devices[name];
  const route = chooseRoute(lab, name, to);
  if (!route?.dev) return null;
  const mine = device.ports[route.dev].addresses.filter((address) => address.v === to.v);
  // "It is on this cable", typed in by hand, says nothing about the sender. Then it is the first one.
  if (route.kind === 'S' && !route.via) return mine[0] || null;
  return mine.find((address) => contains(address, route.via || to)) || mine[0] || null;
};

export interface Trip {
  ok: boolean;
  /** Every router on the way, and the address that it answers with. */
  hops: { device: string; address: Prefix | null }[];
  /** Why it stopped, and who noticed. */
  why?: 'no route' | 'nobody answers' | 'circle' | 'hole' | 'storm';
  by?: string;
  end?: string;
}
/** One way only. Remember that the answer has to come back too. */
export function follow(lab: Lab, from: string, to: Address): Trip {
  const hops: Trip['hops'] = [];
  let here = from;
  if (isMine(lab.devices[from], to)) return { ok: true, hops, end: from };
  // Every packet may pass 64 routers. After that somebody throws it away, and says so.
  for (let ttl = 0; ttl < 64; ttl++) {
    const route = chooseRoute(lab, here, to);
    if (!route) return { ok: false, hops, why: 'no route', by: here };
    if (route.hole) return { ok: false, hops, why: 'hole', by: here };
    const next = route.via || to;
    const heard = shout(lab, here, route.dev!);
    if (heard.circle) return { ok: false, hops, why: 'storm', by: here };
    // A computer answers for all of its addresses, also for those of its other sockets.
    const found =
      heard.ends.find(([device, port]) =>
        lab.devices[device].ports[port].addresses.some((address) => same(address, next)),
      ) || heard.ends.find(([device]) => isMine(lab.devices[device], next));
    if (!found) return { ok: false, hops, why: 'nobody answers', by: here };
    const [device, port] = found;
    const there = lab.devices[device];
    if (isMine(there, to)) return { ok: true, hops, end: device };
    if (!there.forwards) return { ok: false, hops, why: 'nobody answers', by: here };
    const address = there.ports[port].addresses.find((one) => same(one, next)) || null;
    hops.push({ device, address });
    here = device;
  }
  return { ok: false, hops, why: 'circle', by: here };
}
export interface Answer {
  /** `lost`: it arrived, but the answer did not find the way back. */
  how: 'ok' | 'lost' | 'no way out' | 'unreachable';
  sender: Prefix | null;
  there: Trip;
  end?: string;
  /** For `unreachable`: which router said so, and what it said. */
  says?: {
    by: string;
    text: 'Destination Host Unreachable' | 'Destination Net Unreachable' | 'Time to live exceeded';
  };
}
/** There and back again. */
export function reach(lab: Lab, from: string, to: Address): Answer {
  const there = follow(lab, from, to);
  const sender = senderFor(lab, from, to);
  if (there.why === 'no route' && there.by === from) return { how: 'no way out', sender, there };
  if (there.ok && there.end === from) return { how: 'ok', sender, there, end: from };
  if (!sender) return { how: 'no way out', sender, there };
  if (!there.ok) {
    // A storm drowns everything, and a hole says nothing.
    if (there.why === 'storm' || there.why === 'hole') return { how: 'lost', sender, there };
    // A router says that it did not work, if it can find the way back to tell you.
    if (there.by !== from && !follow(lab, there.by!, sender).ok)
      return { how: 'lost', sender, there };
    // It answers with the address of the port that it uses for the way back.
    const by = there.by === from ? sender : (senderFor(lab, there.by!, sender) ?? sender);
    return {
      how: 'unreachable',
      sender,
      there,
      says: {
        by: show(by),
        text:
          there.why === 'nobody answers'
            ? 'Destination Host Unreachable'
            : there.why === 'circle'
              ? 'Time to live exceeded'
              : 'Destination Net Unreachable',
      },
    };
  }
  const back = follow(lab, there.end!, sender);
  return { how: back.ok ? 'ok' : 'lost', sender, there, end: there.end };
}
/** Knocks on one port. */
export type Knock = 'open' | 'refused' | 'silent' | 'no way out' | 'unreachable';
export function knock(lab: Lab, from: string, to: Address, port: number, kind = 'tcp'): Knock {
  const answer = reach(lab, from, to);
  if (answer.how === 'lost') return 'silent';
  if (answer.how !== 'ok') return answer.how;
  const service = lab.devices[answer.end!].listens[`${port}/${kind}`];
  if (!service)
    return lab.devices[answer.end!].listens[`*/${kind}`]?.how === 'drop' ? 'silent' : 'refused';
  return service.how === 'drop' ? 'silent' : 'open';
}
/** Who has this address, if it can be found from here. */
export const ownerOf = (lab: Lab, to: Address): Device | undefined =>
  Object.values(lab.devices).find((device) => addressesOf(device).some(([, one]) => same(one, to)));
