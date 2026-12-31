/** Three islands, two ways to the rest of the world, and how all of it is when a chapter begins. */
import { dir, text, type Node } from '../../engine/bash/files';
import { readAddress, readPrefix } from '../../engine/network/addresses';
import { certProblem, type Certificate, type Site } from '../../engine/network/host';
import { cable, newDevice, newLab, type Device } from '../../engine/network/lab';
import type { Bgp } from '../../engine/network/routing';
import { nginxFile, readNginx } from '../../engine/network/services';
import { publicOf } from '../../engine/network/tls';
import { state } from '../../engine/state';

const root = { own: 'root' };
const mine = { own: 'you' };
const disk = (home: Record<string, Node> = {}, etc: Record<string, Node> = {}) =>
  dir(
    { home: dir({ you: dir(home) }, root), etc: dir(etc, root), tmp: dir({}, { mode: 0o777 }) },
    root,
  );
export const p = (one: string) => readPrefix(one)!;
const by = (to: string, via: string) => ({ to: p(to), via: readAddress(via)! });
const listens = (...ports: number[]) =>
  Object.fromEntries(ports.map((port) => [`${port}/tcp`, { name: 'nginx' }]));
const pc = (name: string, addresses: string[], gateway: string, more: Partial<Device> = {}) =>
  newDevice(
    name,
    'computer',
    { eth0: addresses },
    { routes: gateway ? [by('0.0.0.0/0', gateway)] : [], ...more },
  );
const area = { networks: [{ net: p('10.0.0.0/8'), area: 0 }] };
export const OURS = '203.0.113.0/24';
const talk = (as: number, neighbours: Record<string, number>, networks: string[] = []): Bgp => ({
  as,
  neighbours: Object.fromEntries(
    Object.entries(neighbours).map(([address, other]) => [address, { as: other }]),
  ),
  networks: networks.map(p),
});

/**
 *   sorrel --- north ------------ far --- world
 *    |   \                         |
 *   brae - tern --- south - east - mid
 */
interface Plan {
  noc?: string[];
  gateway?: string;
  ospf?: boolean;
  bgp?: boolean;
  /** The router at sorrel expects this number from north. */
  expects?: number;
  announce?: boolean;
  more?: Device[];
  cables?: [string, string][];
  /** With IPv6 addresses. */
  six?: boolean;
}
function islands({
  noc = ['10.1.0.9/16'],
  gateway = '10.1.0.1',
  ospf,
  bgp,
  expects = 64510,
  announce,
  more = [],
  cables = [],
  six,
}: Plan) {
  const v6 = (address: string) => (six ? [address] : []);
  const on = ospf ? { ospf: structuredClone(area) } : {};
  return newLab(
    [
      pc('noc', noc, gateway),
      pc('clinic', ['10.2.0.9/16', ...v6('2001:db8:13:2::9/64')], '10.2.0.1', {
        listens: listens(80, 443),
      }),
      pc('school', ['10.3.0.9/16', ...v6('2001:db8:13:3::9/64')], '10.3.0.1', {
        listens: listens(80),
      }),
      newDevice(
        'sorrel',
        'router',
        {
          eth1: ['10.0.12.1/30', ...v6('2001:db8:13:12::1/64')],
          eth2: ['10.0.13.1/30', ...v6('2001:db8:13:13::1/64')],
          eth9: ['192.0.2.2/30'],
          lan0: ['10.1.0.1/16', '203.0.113.1/24', ...v6('2001:db8:13:1::1/64')],
        },
        {
          ...on,
          ...(bgp && { bgp: talk(64500, { '192.0.2.1': expects }, announce ? [OURS] : []) }),
        },
      ),
      newDevice(
        'brae',
        'router',
        {
          eth1: ['10.0.12.2/30', ...v6('2001:db8:13:12::2/64')],
          eth2: ['10.0.23.1/30'],
          lan0: ['10.2.0.1/16', ...v6('2001:db8:13:2::1/64')],
        },
        { ...on },
      ),
      newDevice(
        'tern',
        'router',
        {
          eth1: ['10.0.23.2/30'],
          eth2: ['10.0.13.2/30', ...v6('2001:db8:13:13::2/64')],
          eth9: ['192.0.2.6/30'],
          lan0: ['10.3.0.1/16'],
        },
        { ...on },
      ),
      newDevice(
        'north',
        'router',
        { eth1: ['192.0.2.1/30'], eth2: ['192.0.2.9/30'] },
        { bgp: talk(64510, { '192.0.2.2': 64500, '192.0.2.10': 64600 }) },
      ),
      newDevice(
        'south',
        'router',
        { eth1: ['192.0.2.5/30'], eth2: ['192.0.2.17/30'] },
        { bgp: talk(64520, { '192.0.2.18': 64540 }) },
      ),
      newDevice(
        'east',
        'router',
        { eth1: ['192.0.2.18/30'], eth2: ['192.0.2.21/30'] },
        { bgp: talk(64540, { '192.0.2.17': 64520, '192.0.2.22': 64530 }) },
      ),
      newDevice(
        'mid',
        'router',
        { eth1: ['192.0.2.22/30'], eth2: ['192.0.2.13/30'] },
        { bgp: talk(64530, { '192.0.2.21': 64540, '192.0.2.14': 64600 }) },
      ),
      newDevice(
        'far',
        'router',
        { eth1: ['192.0.2.10/30'], eth2: ['192.0.2.14/30'], lan0: ['198.51.100.1/24'] },
        { bgp: talk(64600, { '192.0.2.9': 64510, '192.0.2.13': 64530 }, ['198.51.100.0/24']) },
      ),
      pc('world', ['198.51.100.7/24'], '198.51.100.1', { listens: listens(80, 443) }),
      ...more,
    ],
    [
      cable('noc eth0', 'sorrel lan0'),
      cable('clinic eth0', 'brae lan0'),
      cable('school eth0', 'tern lan0'),
      cable('sorrel eth1', 'brae eth1'),
      cable('brae eth2', 'tern eth1'),
      cable('sorrel eth2', 'tern eth2'),
      cable('sorrel eth9', 'north eth1'),
      cable('tern eth9', 'south eth1'),
      cable('north eth2', 'far eth1'),
      cable('south eth2', 'east eth1'),
      cable('east eth2', 'mid eth1'),
      cable('mid eth2', 'far eth2'),
      cable('world eth0', 'far lan0'),
      ...cables.map(([a, b]) => cable(a, b)),
    ],
  );
}
export const cut = (lab: ReturnType<typeof islands>, a: string, b: string, broken = true) => {
  for (const one of lab.cables)
    if ([one.a[0], one.b[0]].sort().join() === [a, b].sort().join()) one.cut = broken;
};
export const NOTE = `Three islands, three routers

sorrel  10.1.0.0/16   you, the harbour, the big mast
brae    10.2.0.0/16   the clinic (10.2.0.9)
tern    10.3.0.0/16   the school (10.3.0.9)

sorrel - brae    10.0.12.1 and 10.0.12.2
sorrel - tern    10.0.13.1 and 10.0.13.2
brae   - tern    10.0.23.1 and 10.0.23.2

The world is behind sorrel: north, AS 64510, 192.0.2.1
We are AS 64500, and ${OURS} is ours.
`;
const place = (lab: ReturnType<typeof islands>, extra: Record<string, unknown> = {}) => ({
  root: disk({ 'islands.txt': text(NOTE) }),
  machine: 'noc',
  lab,
  names: {},
  ...extra,
});

/* ---------- chapter 1: the cable between brae and tern is broken ---------- */

export const first = () => {
  const lab = islands({});
  // Everybody typed in their routes by hand, years ago. To tern you went through brae.
  lab.devices.sorrel.routes = [by('10.2.0.0/16', '10.0.12.2'), by('10.3.0.0/16', '10.0.12.2')];
  lab.devices.brae.routes = [by('10.1.0.0/16', '10.0.12.1'), by('10.3.0.0/16', '10.0.23.2')];
  lab.devices.tern.routes = [by('10.1.0.0/16', '10.0.23.1'), by('10.2.0.0/16', '10.0.23.1')];
  cut(lab, 'brae', 'tern');
  return place(lab);
};

/* ---------- chapter 2: the world ---------- */

export const second = () =>
  place(
    islands({
      noc: ['203.0.113.9/24'],
      gateway: '203.0.113.1',
      ospf: true,
      bgp: true,
      expects: 64501,
    }),
  );
/** Far away, somebody says that a half of our network is theirs. */
export function steal() {
  const { south } = (state.lab as ReturnType<typeof islands>).devices;
  south.routes.push({ to: p('203.0.113.0/25'), hole: true });
  south.bgp!.networks.push(p('203.0.113.0/25'));
}

/* ---------- chapter 3: IPv6 ---------- */

export const SCHOOL6 = '2001:db8:13:3::9';
export const third = () => {
  const lab = islands({ ospf: true, six: true });
  const { sorrel, brae, tern, clinic, school } = lab.devices;
  sorrel.routes = [
    by('2001:db8:13:2::/64', '2001:db8:13:12::2'),
    by('2001:db8:13:3::/64', '2001:db8:13:13::2'),
  ];
  brae.routes = [by('::/0', '2001:db8:13:12::1')];
  tern.routes = [by('::/0', '2001:db8:13:13::1')];
  clinic.routes.push(by('::/0', '2001:db8:13:2::1'));
  school.routes.push(by('::/0', '2001:db8:13:3::1'));
  return place(lab, {
    six: true,
    names: {
      server: '10.2.0.9',
      'school.islands.example': ['10.3.0.9', SCHOOL6],
      'clinic.islands.example': ['10.2.0.9'],
    },
    sites: {
      'school.islands.example': { page: 'Tern School. Today: maths, fish, and no homework.\n' },
    },
  });
};

/* ---------- chapter 4: sealed letters ---------- */

const ISSUER = 'C = US, O = Let’s Encrypt, CN = R11'.replace('’', "'");
export const OLD: Certificate = {
  names: ['records.islands.example'],
  issuer: ISSUER,
  from: '2027-08-01',
  until: '2027-10-30',
};
export const GATE_SECRET = 'the secret of the clinic';
export const TUNNEL_NOTE = `The clinic, for people who work from outside

endpoint     198.51.100.20:51820
public key   ${publicOf(GATE_SECRET)}
your address 10.66.0.9/24
allowed ips  10.2.0.0/16

Send your PUBLIC key to Dr. Abiodun. Only the public one.
`;
export const fourth = () => {
  // Today you are not on the islands. You are in a harbour cafe, on the other side of the sea.
  const lab = newLab(
    [
      pc('laptop', ['192.168.4.23/24'], '192.168.4.1'),
      newDevice(
        'cafe',
        'computer',
        { lan0: ['192.168.4.1/24'], eth0: ['198.51.100.30/24'] },
        { forwards: true, listens: { '53/udp': { name: 'dnsmasq' } } },
      ),
      newDevice(
        'records',
        'computer',
        { eth0: ['198.51.100.20/24'], eth1: ['10.2.0.1/16'], wg0: ['10.66.0.1/24'] },
        {
          forwards: true,
          routes: [by('192.168.4.0/24', '198.51.100.30')],
          listens: { ...listens(80, 443), '51820/udp': { name: 'wireguard' } },
        },
      ),
      pc('scanner', ['10.2.0.44/16'], '10.2.0.1', { listens: listens(80) }),
    ],
    [
      cable('laptop eth0', 'cafe lan0'),
      cable('cafe eth0', 'records eth0'),
      cable('records eth1', 'scanner eth0'),
    ],
  );
  const certs: Record<string, Certificate> = { 'records.islands.example': { ...OLD } };
  const sites: Record<string, Site> = {
    'records.islands.example': { page: 'Clinic records. Hello, doctor.\n', cert: { ...OLD } },
    '10.2.0.44': { page: 'Scanner: 14 pictures wait for somebody to look at them.\n' },
  };
  return place(lab, {
    root: disk({ 'clinic.txt': text(TUNNEL_NOTE) }),
    machine: 'laptop',
    names: { server: '192.168.4.1', 'records.islands.example': '198.51.100.20' },
    certs,
    sites,
    hosts: { records: { ip: '198.51.100.20', up: true, machine: 'records' } },
    machines: {
      records: {
        machine: 'records',
        password: true,
        homes: { you: true },
        hello: 'records: the web server of the clinic',
        root: disk({}),
        services: {
          nginx: {
            active: true,
            enabled: true,
            about: 'The web server',
            log: ['ready'],
            stamp: 'Nov 05 21:00:00',
            // It reads the certificates when it starts, and not before.
            canStart: () => {
              for (const [name, cert] of Object.entries(state.certs as Record<string, Certificate>))
                (state.sites as Record<string, Site>)[name].cert = { ...cert };
            },
          },
        },
      },
    },
    traffic: [
      {
        from: 'laptop',
        to: '198.51.100.20',
        port: 80,
        kind: 'tcp',
        says: [
          'HTTP: GET /patient/ada-moss HTTP/1.1',
          'HTTP: HTTP/1.1 200 OK "Ada Moss, 71, heart"',
        ],
      },
      {
        from: 'laptop',
        to: '198.51.100.20',
        port: 443,
        kind: 'tcp',
        says: ['GET /patient/ada-moss HTTP/1.1', 'Ada Moss, 71, heart, and a lot of other things'],
        sealed: true,
      },
    ],
    gate: { device: 'records', address: '10.66.0.1', key: publicOf(GATE_SECRET), knows: [] },
  });
};
export const certIsGood = () =>
  !certProblem(
    (state.sites as Record<string, Site>)['records.islands.example'].cert,
    'records.islands.example',
  );

/* ---------- chapter 5: everybody at once ---------- */

export const NGINX = `events { }
http {
  upstream radio {
    server 10.1.0.21:80;
  }
  server {
    listen 80;
    server_name radio.islands.example;
    location / {
      proxy_pass http://radio;
    }
  }
}
`;
export const NGINX_GOOD = NGINX.replace(
  '    server 10.1.0.21:80;\n',
  '    server 10.1.0.21:80;\n    server 10.1.0.22:80;\n    server 10.1.0.23:80;\n',
);
export const RADIO: Record<string, string> = {
  '10.1.0.21': 'harbour',
  '10.1.0.22': 'church',
  '10.1.0.23': 'boathouse',
};
/** One after the other, like cards. A server that does not answer is left out. */
export function nextServer(): string {
  const { servers } = state.balance;
  const alive = servers.filter(
    ({ address, down }: any) =>
      !down &&
      Object.values((state.lab as ReturnType<typeof islands>).devices).some(
        (d) =>
          d.listens['80/tcp'] &&
          Object.values(d.ports).some((port) =>
            port.addresses.some((one) => one.v === 4 && one.n === readAddress(address)!.n),
          ),
      ),
  );
  if (!alive.length) return '502 Bad Gateway\n';
  if (alive.length < 2) return '503 Service Unavailable\nToo many people are listening.\n';
  state.turn = (state.turn || 0) + 1;
  return `♪ The islands, live. This is the ${RADIO[alive[(state.turn - 1) % alive.length].address]}.\n`;
}
export const fifth = () => {
  const lab = islands({
    ospf: true,
    bgp: true,
    announce: true,
    noc: ['10.1.0.9/16', '203.0.113.9/24'],
    more: [
      pc('radio1', ['10.1.0.21/16'], '10.1.0.1', { listens: listens(80) }),
      pc('radio2', ['10.1.0.22/16'], '10.1.0.1', { listens: listens(80) }),
      pc('radio3', ['10.1.0.23/16'], '10.1.0.1', { listens: listens(80) }),
      newDevice('hub', 'switch', {
        'Gi0/1': {},
        'Gi0/2': {},
        'Gi0/3': {},
        'Gi0/4': {},
        'Gi0/5': {},
      }),
    ],
    cables: [
      ['hub Gi0/5', 'sorrel lan0'],
      ['noc eth0', 'hub Gi0/1'],
      ['radio1 eth0', 'hub Gi0/2'],
      ['radio2 eth0', 'hub Gi0/3'],
      ['radio3 eth0', 'hub Gi0/4'],
    ],
  });
  // The first cable went straight to the router. Now there is a switch in between.
  lab.cables.shift();
  lab.devices.noc.listens = listens(80);
  // Two addresses: one for the islands, and one for the world.
  lab.devices.noc.routes = [by('0.0.0.0/0', '203.0.113.1'), by('10.0.0.0/8', '10.1.0.1')];
  lab.devices.sorrel.routes.push(by('0.0.0.0/0', '192.0.2.1'));
  lab.devices.sorrel.ospf!.shareDefault = true;
  return place(lab, {
    root: disk(
      { 'islands.txt': text(NOTE) },
      { nginx: dir({ 'nginx.conf': text(NGINX, mine) }, root) },
    ),
    names: {
      server: '10.1.0.1',
      'radio.islands.example': '203.0.113.9',
      'world.example': '198.51.100.7',
    },
    balance: readNginx(NGINX),
    sites: { 'radio.islands.example': { page: nextServer }, '203.0.113.9': { page: nextServer } },
    services: {
      nginx: {
        active: true,
        enabled: true,
        about: 'The front door of the radio',
        log: ['ready'],
        stamp: 'Nov 05 21:00:00',
        canStart: () => {
          const found = readNginx(nginxFile());
          if (typeof found === 'string') return found;
          state.balance = found;
        },
      },
    },
  });
};
/** The big one. Four things break in the same minute, on four different floors. */
export function breakAll() {
  const lab = state.lab as ReturnType<typeof islands>;
  lab.devices.brae.ports.eth1.up = false;
  cut(lab, 'brae', 'tern');
  lab.devices.tern.ospf = {
    networks: [
      { net: p('10.0.13.0/30'), area: 1 },
      { net: p('10.3.0.0/16'), area: 0 },
    ],
  };
  lab.devices.sorrel.bgp!.networks = [];
  delete lab.devices.radio2.listens['80/tcp'];
}
