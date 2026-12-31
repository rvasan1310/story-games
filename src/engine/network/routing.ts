/** How routers tell each other about networks: OSPF inside, and BGP between companies. */
import { contains, network, samePrefix, show, type Address, type Prefix } from './addresses';
import { addressesOf, hasLink, routesOf, shout, type Device, type Lab, type Route } from './lab';

export interface Ospf {
  /** "network 10.0.0.0/8 area 0" */
  networks: { net: Prefix; area: number }[];
  /** Gives its default route to the others as well. */
  shareDefault?: boolean;
}
export interface Neighbour {
  as: number;
  /** Switched off by hand. */
  off?: boolean;
  /** Puts its own number in the path a few times more, so that this way looks longer. */
  prepend?: number;
}
export interface Bgp {
  as: number;
  neighbours: Record<string, Neighbour>;
  networks: Prefix[];
}
export interface Path {
  to: Prefix;
  /** null: it is our own. */
  via: Address | null;
  path: number[];
  from: string;
  best?: boolean;
  /** Our own networks only count if we really have them. */
  valid: boolean;
}

/* ---------- OSPF ---------- */

const areaOf = (device: Device, port: string): number | null => {
  for (const address of device.ports[port].addresses)
    for (const { net, area } of device.ospf?.networks || [])
      if (contains(net, address)) return area;
  return null;
};
export interface Friend {
  device: string;
  /** My port, their port, and their address. */
  port: string;
  theirs: string;
  address: Prefix;
}
/** Routers on the same cable, in the same area, become neighbours. */
export function ospfFriends(lab: Lab, name: string): Friend[] {
  const me = lab.devices[name];
  if (!me.ospf) return [];
  const friends: Friend[] = [];
  for (const port of Object.keys(me.ports)) {
    const area = areaOf(me, port);
    if (area === null || !hasLink(lab, name, port)) continue;
    const mine = me.ports[port].addresses.find((one) => one.v === 4)!;
    for (const [device, theirs] of shout(lab, name, port).ends) {
      const other = lab.devices[device];
      if (!other.ospf || areaOf(other, theirs) !== area) continue;
      const address = other.ports[theirs].addresses.find((one) => samePrefix(one, mine));
      if (address) friends.push({ device, port, theirs, address });
    }
  }
  return friends;
}
export const costOf = (device: Device, port: string) => device.ports[port].cost ?? 10;

/** The cheapest way to every network, the way Dijkstra thought of it. */
export function ospfRoutes(lab: Lab, name: string): Route[] {
  const me = lab.devices[name];
  if (!me.ospf) return [];
  const cost: Record<string, number> = { [name]: 0 };
  const first: Record<string, Friend> = {};
  const open = new Set([name]);
  const done = new Set<string>();
  const reachable = [name];
  while (open.size) {
    const here = [...open].reduce((a, b) => (cost[b] < cost[a] ? b : a));
    open.delete(here);
    done.add(here);
    for (const friend of ospfFriends(lab, here)) {
      const price = cost[here] + costOf(lab.devices[here], friend.port);
      if (done.has(friend.device) || price >= (cost[friend.device] ?? Infinity)) continue;
      cost[friend.device] = price;
      first[friend.device] = here === name ? friend : first[here];
      open.add(friend.device);
      if (!reachable.includes(friend.device)) reachable.push(friend.device);
    }
  }
  const found: Route[] = [];
  for (const router of reachable) {
    const device = lab.devices[router];
    for (const port of Object.keys(device.ports)) {
      if (areaOf(device, port) === null || !hasLink(lab, router, port)) continue;
      for (const address of device.ports[port].addresses) {
        // A port can have two addresses, and only one of them in OSPF.
        if (!device.ospf!.networks.some(({ net }) => contains(net, address))) continue;
        const to = network(address);
        const metric = cost[router] + costOf(device, port);
        const old = found.findIndex((route) => samePrefix(route.to, to));
        if (old >= 0 && found[old].metric <= metric) continue;
        const route: Route = {
          kind: 'O',
          to,
          metric,
          distance: 110,
          ...(router === name
            ? { dev: port }
            : { via: first[router].address, dev: first[router].port }),
        };
        if (old >= 0) found[old] = route;
        else found.push(route);
      }
    }
    if (
      device.ospf!.shareDefault &&
      router !== name &&
      device.routes.some((route) => route.to.bits === 0)
    ) {
      const metric = 10;
      const old = found.find((route) => route.to.bits === 0);
      if (!old)
        found.push({
          kind: 'O',
          to: { v: 4, n: 0n, bits: 0 },
          metric,
          distance: 110,
          via: first[router].address,
          dev: first[router].port,
        });
    }
  }
  return found;
}

/* ---------- BGP ---------- */

/** Is the conversation up? Both sides have to expect each other, with the right number. */
export function talks(lab: Lab, name: string, address: string): Device | null {
  const me = lab.devices[name];
  const plan = me.bgp?.neighbours[address];
  if (!plan || plan.off) return null;
  for (const [port, mine] of addressesOf(me)) {
    if (!hasLink(lab, name, port)) continue;
    for (const [device, theirs] of shout(lab, name, port).ends) {
      const other = lab.devices[device];
      if (!other.ports[theirs].addresses.some((one) => show(one) === address)) continue;
      const back = other.bgp?.neighbours[show(mine)];
      if (!back || back.off || back.as !== me.bgp!.as || other.bgp!.as !== plan.as) return null;
      return other;
    }
  }
  return null;
}
/** Better means: our own first, then the shorter path, then the neighbour with the lowest address. */
const better = (a: Path, b: Path) =>
  (a.via === null ? 0 : 1) - (b.via === null ? 0 : 1) ||
  a.path.length - b.path.length ||
  (a.via && b.via ? Number(a.via.n - b.via.n) : 0);

/** Everybody tells their neighbours what they know, again and again, until nothing changes. */
let busy = false;
export function bgpTables(lab: Lab): Record<string, Path[]> {
  const speakers = Object.values(lab.devices).filter((device) => device.bgp);
  const tables: Record<string, Path[]> = {};
  busy = true;
  try {
    for (const { name, bgp } of speakers)
      tables[name] = bgp!.networks.map((to) => ({
        to: network(to),
        via: null,
        path: [],
        from: name,
        valid: routesOf(lab, name).some((route) => route.kind !== 'B' && samePrefix(route.to, to)),
      }));
  } finally {
    busy = false;
  }
  const links = speakers.flatMap(({ name, bgp }) =>
    Object.keys(bgp!.neighbours).flatMap((address) => {
      const other = talks(lab, name, address);
      return other ? [{ me: name, other: other.name, address }] : [];
    }),
  );
  const choose = (name: string) => {
    for (const path of tables[name]) path.best = false;
    for (const path of tables[name]) {
      if (!path.valid) continue;
      const rivals = tables[name].filter((one) => one.valid && samePrefix(one.to, path.to));
      path.best = rivals.every((one) => one === path || better(path, one) < 0);
    }
  };
  Object.keys(tables).forEach(choose);
  for (let round = 0; round < 20; round++) {
    const before = JSON.stringify(tables, (_, v) => (typeof v === 'bigint' ? String(v) : v));
    for (const { me, other, address } of links) {
      const theirs = lab.devices[other].bgp!;
      const mine = lab.devices[me].bgp!.as;
      const myAddress = addressesOf(lab.devices[me])
        .map(([, one]) => show(one))
        .find((one) => theirs.neighbours[one]);
      const more = theirs.neighbours[myAddress || '']?.prepend || 0;
      const via = addressesOf(lab.devices[other]).find(([, one]) => show(one) === address)![1];
      tables[me] = tables[me].filter((path) => path.from !== address);
      for (const path of tables[other]) {
        // Nobody takes a path that has their own number in it. That is how circles are avoided.
        if (!path.best || path.path.includes(mine)) continue;
        const long = [theirs.as, ...Array(more).fill(theirs.as), ...path.path];
        tables[me].push({ to: path.to, via, path: long, from: address, valid: true });
      }
      choose(me);
    }
    if (JSON.stringify(tables, (_, v) => (typeof v === 'bigint' ? String(v) : v)) === before) break;
  }
  return tables;
}
export function bgpRoutes(lab: Lab, name: string): Route[] {
  // While we find out what we have ourselves, BGP must not ask itself.
  if (busy || !lab.devices[name].bgp) return [];
  return bgpTables(lab)
    [name].filter((path) => path.best && path.via)
    .map(({ to, via }) => ({
      kind: 'B' as const,
      to,
      via: via!,
      dev: addressesOf(lab.devices[name]).find(([, one]) => contains(one, via!))?.[0],
      distance: 20,
      metric: 0,
    }));
}
