/**
 * What you see when you are signed in to a switch or a router.
 *
 * The language is the one that Cisco made, and that most other companies copied. Every word can be
 * shortened, as long as it is clear: "sh vl br" is "show vlan brief". Our routers answer like FRR,
 * which is free and real. tests/unit/network-real.test.ts compares them.
 */
import { state } from '../state';
import type { Io } from '../bash/run';
import {
  maskBits,
  network,
  readAddress,
  readPrefix,
  same,
  samePrefix,
  show,
  showPrefix,
  type Prefix,
} from './addresses';
import {
  closedPorts,
  hasLink,
  otherEnd,
  rootOf,
  routesOf,
  baseMac,
  chooseRoute,
  shout,
  type Device,
  type Lab,
  type Port,
  type Route,
} from './lab';
import { bgpTables, costOf, ospfFriends, talks } from './routing';
import { pingText, tracerouteText } from './answers';

type Mode = 'user' | 'exec' | 'config' | 'if' | 'vlan' | 'ospf' | 'bgp' | 'af';
interface Console {
  device: string;
  mode: Mode;
  /** The ports, the vlan or the number that we are working on. */
  about: string[];
}
interface Args {
  lab: Lab;
  me: Device;
  io: Io;
  here: Console;
  /** What was typed at the places with < >, in order. */
  words: string[];
}
interface Command {
  on: 'switch' | 'router' | 'both';
  modes: Mode[];
  words: string[];
  help: string;
  run: (a: Args) => void;
}
const list: Command[] = [];
const add = (on: Command['on'], modes: string, words: string, help: string, run: Command['run']) =>
  list.push({ on, modes: modes.split(' ') as Mode[], words: words.split(' '), help, run });

class Wrong {
  constructor(public message: string) {}
}
const wrong = (message: string): never => {
  throw new Wrong(message);
};

/* ---------- names of ports, and lists of numbers ---------- */

/** gi0/3, GigabitEthernet0/3 and "g 0/3" are the same port. */
export function portName(me: Device, text: string): string | null {
  if (me.ports[text]) return text;
  const m = text.toLowerCase().match(/^([a-z]+)\s*(\d.*)$/);
  if (!m) return null;
  return (
    Object.keys(me.ports).find((name) => {
      const [, kind, number] = name.match(/^([A-Za-z]+)(.*)$/)!;
      const long = kind === 'Gi' ? 'gigabitethernet' : kind.toLowerCase();
      return number === m[2] && long.startsWith(m[1]);
    }) || null
  );
}
/** "10,20,30-32" */
export function readList(text: string): number[] | null {
  const numbers: number[] = [];
  for (const part of text.split(',')) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m || +m[1] < 1 || +(m[2] || m[1]) > 4094) return null;
    for (let n = +m[1]; n <= +(m[2] || m[1]); n++) numbers.push(n);
  }
  return numbers;
}
export function showList(numbers: number[]): string {
  const sorted = [...numbers].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    let end = i;
    while (sorted[end + 1] === sorted[end] + 1) end++;
    parts.push(end > i ? `${sorted[i]}${end > i + 1 ? '-' : ','}${sorted[end]}` : `${sorted[i]}`);
    i = end;
  }
  return parts.join(',');
}
const FITS: Record<string, (word: string, me: Device) => boolean> = {
  '<address>': (word) => readAddress(word)?.v === 4,
  '<address6>': (word) => readAddress(word)?.v === 6,
  '<prefix>': (word) => readPrefix(word)?.v === 4,
  '<prefix6>': (word) => readPrefix(word)?.v === 6,
  '<number>': (word) => /^\d+$/.test(word),
  '<list>': (word) => /^(all|none|[\d,-]+)$/.test(word),
  '<port>': (word, me) => portName(me, word) !== null || /^[a-z]+\d/i.test(word),
  '<word>': (word) => word.length > 0,
  '<text>': (word) => word.length > 0,
};
const HELP: Record<string, string> = {
  '<address>': 'A.B.C.D',
  '<address6>': 'X:X::X:X',
  '<prefix>': 'A.B.C.D/M',
  '<prefix6>': 'X:X::X:X/M',
  '<number>': '(1-4294967295)',
  '<list>': 'WORD',
  '<port>': 'IFNAME',
  '<word>': 'WORD',
  '<text>': 'LINE',
};

/* ---------- understanding a line ---------- */

const allowed = (me: Device, mode: Mode) => {
  // Inside "interface" you can also type what belongs one level higher.
  const modes: Mode[] = ['if', 'vlan', 'ospf', 'bgp'].includes(mode)
    ? [mode, 'config']
    : mode === 'af'
      ? ['af', 'bgp', 'config']
      : [mode];
  return modes.map((one) =>
    list.filter(
      (command) => (command.on === 'both' || command.on === me.kind) && command.modes.includes(one),
    ),
  );
};
/** How many words fit, and what stands in the open places. */
function fit(
  command: Command,
  words: string[],
  me: Device,
): { count: number; found: string[]; exact: number } {
  const found: string[] = [];
  let exact = 0;
  for (let i = 0; i < words.length; i++) {
    const want = command.words[i];
    if (want === undefined) return { count: i, found, exact };
    if (want === '<text>')
      return { count: words.length, found: [...found, words.slice(i).join(' ')], exact };
    if (want[0] === '<') {
      if (!FITS[want](words[i], me)) return { count: i, found, exact };
      found.push(words[i]);
    } else if (want.startsWith(words[i].toLowerCase())) exact += +(want === words[i].toLowerCase());
    else return { count: i, found, exact };
  }
  return { count: words.length, found, exact };
}
interface Read {
  command?: Command;
  found: string[];
  /** The first word that nobody understands. */
  bad: number;
  short?: boolean;
  unclear?: boolean;
}
function understand(me: Device, mode: Mode, words: string[]): Read {
  let bad = 0;
  let short = false;
  for (const commands of allowed(me, mode)) {
    const all = commands.map((command) => ({ command, ...fit(command, words, me) }));
    const good = all.filter(({ count }) => count === words.length);
    const full = good.filter(({ command }) => {
      const size = command.words.length;
      return size === words.length || (command.words.at(-1) === '<text>' && words.length >= size);
    });
    if (full.length) {
      const most = Math.max(...full.map(({ exact }) => exact));
      const best = full.filter(({ exact }) => exact === most);
      // Two commands fit equally well, and a real word would make the difference.
      const first = best[0].command.words;
      const other = best.find(({ command }) =>
        command.words.some(
          (word, i) => word !== first[i] && word[0] !== '<' && first[i]?.[0] !== '<',
        ),
      );
      if (other) return { found: [], bad: 0, unclear: true };
      // An open place is less exact than a word.
      best.sort((a, b) => a.found.length - b.found.length);
      return { command: best[0].command, found: best[0].found, bad: 0 };
    }
    if (good.length) short = true;
    bad = Math.max(bad, ...all.map(({ count }) => count));
  }
  return { found: [], bad, short };
}
/** What could come next: for the question mark, and for the Tab key. */
export function nextWords(me: Device, mode: Mode, typed: string): [word: string, help: string][] {
  const words = typed.split(/\s+/);
  const last = words.pop()!;
  const found = new Map<string, string>();
  for (const command of allowed(me, mode).flat()) {
    if (words.length && fit(command, words, me).count < words.length) continue;
    const next = command.words[words.length];
    if (next === undefined) {
      if (!last) found.set('<cr>', '');
      continue;
    }
    if (next[0] === '<' ? !last : next.startsWith(last.toLowerCase()))
      found.set(
        HELP[next] || next,
        command.words.length === words.length + 1
          ? command.help
          : found.get(HELP[next] || next) || ABOUT[next] || command.help,
      );
  }
  return [...found].sort(([a], [b]) => (a < b ? -1 : 1));
}
const ABOUT: Record<string, string> = {
  show: 'Look at something',
  ip: 'IP information',
  bgp: 'BGP information',
  interfaces: 'The ports',
  interface: 'Work on a port',
  switchport: 'What a switch port does',
  'spanning-tree': 'Against circles',
  router: 'Routing between routers',
  neighbor: 'Somebody that we talk to',
  no: 'Undo a command',
  mac: 'Hardware addresses',
  network: 'A network to tell others about',
};

const PROMPT: Record<Mode, string> = {
  user: '>',
  exec: '#',
  config: '(config)#',
  if: '(config-if)#',
  vlan: '(config-vlan)#',
  ospf: '(config-router)#',
  bgp: '(config-router)#',
  af: '(config-router-af)#',
};
export const consolePrompt = () => {
  const { device, mode, about } = state.console as Console;
  return device + (mode === 'if' && about.length > 1 ? '(config-if-range)#' : PROMPT[mode]);
};
export function openConsole(device: string, mode: Mode = 'exec') {
  state.console = { device, mode, about: [] };
}

/** Runs one line. Gives back 0 if it was understood. */
export function consoleLine(raw: string, io: Io): number {
  const here = state.console as Console;
  const lab = state.lab as Lab;
  const me = lab.devices[here.device];
  let line = raw.trim();
  if (!line || line[0] === '!') return 0;
  if (/\?$/.test(line)) {
    const rows = nextWords(me, here.mode, line.slice(0, -1).replace(/^\s+/, ''));
    io.out(
      rows.length
        ? rows.map(([word, help]) => `  ${word.padEnd(18)} ${help}`.trimEnd() + '\n').join('')
        : '% There is no matched command.\n',
    );
    state.asked = true;
    return 0;
  }
  let mode = here.mode;
  const words = line.split(/\s+/);
  if (words[0].toLowerCase() === 'do' && !['user', 'exec'].includes(mode)) {
    words.shift();
    mode = 'exec';
  }
  const { command, found, bad, short, unclear } = understand(me, mode, words);
  const cisco = me.kind === 'switch';
  if (!command) {
    if (unclear)
      io.err(cisco ? `% Ambiguous command:  "${line}"\n` : `% Ambiguous command: ${line}\n`);
    else if (short) io.err(cisco ? '% Incomplete command.\n' : `% Command incomplete: ${line}\n`);
    else if (cisco) {
      const before =
        consolePrompt().length + 1 + words.slice(0, bad).join(' ').length + (bad ? 1 : 0);
      io.err(`${' '.repeat(before)}^\n% Invalid input detected at '^' marker.\n`);
    } else io.err(`% Unknown command: ${line}\n`);
    state.notUnderstood = { words, bad, short: !!short, mode };
    return 1;
  }
  state.typed = command.words.filter((word) => word[0] !== '<').join(' ');
  try {
    command.run({ lab, me, io, here, words: found });
    return 0;
  } catch (problem) {
    if (!(problem instanceof Wrong)) throw problem;
    io.err(problem.message + '\n');
    return 1;
  }
}

/* ---------- going around ---------- */

add('both', 'user', 'enable', 'Be allowed to change things', ({ here }) => (here.mode = 'exec'));
add('both', 'exec', 'disable', 'Only look', ({ here }) => (here.mode = 'user'));
add('both', 'exec', 'configure terminal', 'Change the settings', ({ here, me, io }) => {
  here.mode = 'config';
  if (me.kind === 'switch')
    io.out('Enter configuration commands, one per line.  End with CNTL/Z.\n');
});
for (const word of ['exit', 'quit', 'logout'])
  add('both', 'user exec', word, 'Leave this device', () => {
    state.closing = true;
  });
add('both', 'config if vlan ospf bgp af', 'exit', 'One level up', ({ here }) => {
  here.mode = here.mode === 'config' ? 'exec' : here.mode === 'af' ? 'bgp' : 'config';
  if (here.mode !== 'bgp') here.about = [];
});
add('both', 'config if vlan ospf bgp af', 'end', 'Back to the top', ({ here }) => {
  here.mode = 'exec';
  here.about = [];
});
add('router', 'af', 'exit-address-family', 'One level up', ({ here }) => (here.mode = 'bgp'));
const save = ({ me, io }: Args) => {
  state.kept = { ...state.kept, [me.name]: settings(me) };
  io.out(
    me.kind === 'switch'
      ? 'Building configuration...\n[OK]\n'
      : 'Integrated configuration saved to /etc/frr/frr.conf\n[OK]\n',
  );
};
add('both', 'exec', 'write memory', 'Keep the settings after a restart', save);
add('both', 'exec', 'write', 'Keep the settings after a restart', save);
add(
  'both',
  'exec',
  'copy running-config startup-config',
  'Keep the settings after a restart',
  save,
);
add('both', 'config', 'hostname <word>', 'Give this device a name', () =>
  wrong('% The names on this network are on the doors. Leave them as they are.'),
);

/* ---------- ports ---------- */

const enter = ({ here, me }: Args, text: string) => {
  const name =
    portName(me, text) ??
    wrong(me.kind === 'switch' ? '% Invalid interface' : `% Can't find interface ${text}`);
  here.mode = 'if';
  here.about = [name!];
};
add('both', 'config', 'interface <port>', 'Work on one port', (a) => enter(a, a.words[0]));
add('both', 'config', 'interface <word> <word>', 'Work on one port', (a) =>
  enter(a, a.words.join('')),
);
add(
  'switch',
  'config',
  'interface range <text>',
  'Work on several ports',
  ({ here, me, words }) => {
    const names: string[] = [];
    for (const part of words[0].split(',')) {
      const m = part.trim().match(/^([a-z]+\s*\d+\/)(\d+)\s*(?:-\s*(?:[a-z]+\s*\d+\/)?(\d+))?$/i);
      if (!m) wrong('% Invalid interface range');
      for (let n = +m![2]; n <= +(m![3] || m![2]); n++)
        names.push(portName(me, m![1] + n) ?? wrong('% Invalid interface range')!);
    }
    here.mode = 'if';
    here.about = names;
  },
);
const each = ({ me, here }: Args, does: (port: Port, name: string) => void) =>
  here.about.forEach((name) => does(me.ports[name], name));
add('both', 'if', 'description <text>', 'Say what is behind this port', (a) =>
  each(a, (port) => (port.about = a.words[0])),
);
add('both', 'if', 'no description', 'Take the description away', (a) =>
  each(a, (port) => delete port.about),
);
add('both', 'if', 'shutdown', 'Switch it off', (a) => each(a, (port) => (port.up = false)));
add('both', 'if', 'no shutdown', 'Switch it on', (a) => each(a, (port) => (port.up = true)));
add('switch', 'if', 'switchport mode access', 'For one device, in one vlan', (a) =>
  each(a, (port) => (port.mode = 'access')),
);
add('switch', 'if', 'switchport mode trunk', 'For another switch: many vlans, with labels', (a) =>
  each(a, (port) => (port.mode = 'trunk')),
);
const isVlan = (text: string) =>
  +text >= 1 && +text <= 4094 ? +text : wrong('% Bad VLAN number. It goes from 1 to 4094.')!;
add('switch', 'if', 'switchport access vlan <number>', 'Which vlan this port is in', (a) => {
  const vlan = isVlan(a.words[0]);
  if (!(vlan in a.me.vlans)) {
    a.io.out(`% Access VLAN does not exist. Creating vlan ${vlan}\n`);
    a.me.vlans[vlan] = vlanName(vlan);
  }
  each(a, (port) => (port.vlan = vlan));
});
add('switch', 'if', 'no switchport access vlan', 'Back to vlan 1', (a) =>
  each(a, (port) => (port.vlan = 1)),
);
const numbers = (text: string) => readList(text) ?? wrong('Command rejected: Bad VLAN list')!;
add('switch', 'if', 'switchport trunk allowed vlan <list>', 'Only these vlans may pass', (a) => {
  const [text] = a.words;
  each(a, (port) => (port.allowed = text === 'all' ? 'all' : text === 'none' ? [] : numbers(text)));
});
add('switch', 'if', 'switchport trunk allowed vlan add <list>', 'Let these pass as well', (a) =>
  each(a, (port) => {
    if (port.allowed && port.allowed !== 'all')
      port.allowed = [...new Set([...port.allowed, ...numbers(a.words[0])])];
  }),
);
add('switch', 'if', 'switchport trunk allowed vlan remove <list>', 'Do not let these pass', (a) =>
  each(a, (port) => {
    const all =
      !port.allowed || port.allowed === 'all'
        ? Array.from({ length: 4094 }, (_, i) => i + 1)
        : port.allowed;
    port.allowed = all.filter((vlan) => !numbers(a.words[0]).includes(vlan));
  }),
);
add('switch', 'if', 'no switchport trunk allowed vlan', 'All of them may pass', (a) =>
  each(a, (port) => (port.allowed = 'all')),
);
add(
  'switch',
  'if',
  'switchport trunk native vlan <number>',
  'The vlan that travels without a label',
  (a) => each(a, (port) => (port.native = isVlan(a.words[0]))),
);
add('switch', 'if', 'spanning-tree portfast', 'Do not wait: there is only a computer here', (a) => {
  each(a, (port) => (port.portfast = true));
  a.io.out('%Warning: portfast should only be enabled on ports connected to a single host.\n');
});

/* ---------- vlans and spanning tree ---------- */

const vlanName = (vlan: number) => `VLAN${String(vlan).padStart(4, '0')}`;
add(
  'switch',
  'config',
  'vlan <number>',
  'Make a vlan, or change its name',
  ({ here, me, words }) => {
    const vlan = isVlan(words[0]);
    me.vlans[vlan] ??= vlanName(vlan);
    here.mode = 'vlan';
    here.about = [String(vlan)];
  },
);
add('switch', 'vlan', 'name <word>', 'Say what it is for', ({ here, me, words }) => {
  me.vlans[+here.about[0]] = words[0];
});
add('switch', 'config', 'no vlan <number>', 'Take a vlan away', ({ me, words }) => {
  if (+words[0] === 1) wrong('%Default VLAN 1 may not be deleted.');
  delete me.vlans[+words[0]];
});
add(
  'switch',
  'config',
  'spanning-tree vlan <list>',
  'Watch for circles in these vlans',
  ({ me }) => (me.tree.on = true),
);
add(
  'switch',
  'config',
  'no spanning-tree vlan <list>',
  'Do not watch for circles. Dangerous',
  ({ me }) => (me.tree.on = false),
);
add(
  'switch',
  'config',
  'spanning-tree vlan <list> root primary',
  'Make this switch the root',
  ({ me }) => {
    me.tree.on = true;
    me.tree.priority = 24576;
  },
);
add(
  'switch',
  'config',
  'spanning-tree vlan <list> priority <number>',
  'The lowest number becomes the root',
  ({ me, words }) => {
    if (+words[1] % 4096 || +words[1] > 61440)
      wrong('% Bridge Priority must be in increments of 4096.');
    me.tree.priority = +words[1];
  },
);

/* ---------- looking at a switch ---------- */

const real = (me: Device) => Object.entries(me.ports).filter(([name]) => !/^Vl/.test(name));
const dotted = (mac: string) => mac.replace(/:/g, '').replace(/(....)(?=.)/g, '$1.');
/** Every address that a switch has seen, and through which port. */
export function macTable(lab: Lab, sw: string): { vlan: number; mac: string; port: string }[] {
  const rows: { vlan: number; mac: string; port: string }[] = [];
  for (const device of Object.values(lab.devices)) {
    if (device.kind === 'switch') continue;
    for (const [port, { mac }] of Object.entries(device.ports))
      for (const one of shout(lab, device.name, port).learned)
        if (one.sw === sw && !rows.some((row) => row.mac === mac && row.vlan === one.vlan))
          rows.push({ vlan: one.vlan, mac, port: one.port });
  }
  return rows.sort((a, b) => a.vlan - b.vlan || (a.mac < b.mac ? -1 : 1));
}
const showMacs =
  (fits: (row: { vlan: number; mac: string; port: string }, a: Args) => boolean) => (a: Args) => {
    const rows = macTable(a.lab, a.me.name).filter((row) => fits(row, a));
    a.io.out(
      `          Mac Address Table\n-------------------------------------------\n\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n${rows.map((row) => `${String(row.vlan).padStart(4)}    ${dotted(row.mac)}    DYNAMIC     ${row.port}\n`).join('')}Total Mac Addresses for this criterion: ${rows.length}\n`,
    );
  };
add(
  'switch',
  'user exec',
  'show mac address-table',
  'Who is behind which port',
  showMacs(() => true),
);
add(
  'switch',
  'user exec',
  'show mac address-table vlan <number>',
  'Only this vlan',
  showMacs((row, a) => row.vlan === +a.words[0]),
);
add(
  'switch',
  'user exec',
  'show mac address-table interface <port>',
  'Only this port',
  showMacs((row, a) => row.port === portName(a.me, a.words[0])),
);
add(
  'switch',
  'user exec',
  'show mac address-table address <word>',
  'Only this address',
  showMacs(
    (row, a) => row.mac.replace(/:/g, '') === a.words[0].toLowerCase().replace(/[:.-]/g, ''),
  ),
);

const vlanRows = ({ lab, me, io }: Args) => {
  io.out(
    '\nVLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------\n',
  );
  for (const [vlan, name] of Object.entries(me.vlans)) {
    // A trunk is in no vlan of its own, so it is not in this list.
    const ports = real(me)
      .filter(
        ([one, port]) =>
          (port.vlan ?? 1) === +vlan && !(port.mode === 'trunk' && hasLink(lab, me.name, one)),
      )
      .map(([one]) => one);
    const rows = [];
    for (let i = 0; i < Math.max(1, ports.length); i += 4)
      rows.push(ports.slice(i, i + 4).join(', '));
    io.out(`${vlan.padEnd(4)} ${name.padEnd(32)} active    ${rows[0]}`.trimEnd() + '\n');
    rows.slice(1).forEach((row) => io.out(' '.repeat(48) + row + '\n'));
  }
};
add('switch', 'user exec', 'show vlan brief', 'All vlans, and the ports in them', vlanRows);
add('switch', 'user exec', 'show vlan', 'All vlans, and the ports in them', vlanRows);
export const portStatus = (lab: Lab, me: Device, name: string) =>
  !me.ports[name].up ? 'disabled' : hasLink(lab, me.name, name) ? 'connected' : 'notconnect';
add('switch', 'user exec', 'show interfaces status', 'All ports in one list', ({ lab, me, io }) => {
  io.out('\nPort      Name               Status       Vlan       Duplex  Speed Type\n');
  for (const [name, port] of real(me)) {
    const status = portStatus(lab, me, name);
    const on = status === 'connected';
    const vlan = port.mode === 'trunk' && on ? 'trunk' : String(port.vlan ?? 1);
    io.out(
      `${name.padEnd(9)} ${(port.about || '').slice(0, 18).padEnd(18)} ${status.padEnd(12)} ${vlan.padEnd(10)} ${(on ? 'a-full' : 'auto').padStart(6)} ${(on ? 'a-1000' : 'auto').padStart(6)} 10/100/1000BaseTX\n`,
    );
  }
});
add(
  'switch',
  'user exec',
  'show interfaces trunk',
  'The ports with many vlans',
  ({ lab, me, io }) => {
    const trunks = real(me).filter(
      ([name, port]) => port.mode === 'trunk' && hasLink(lab, me.name, name),
    );
    if (!trunks.length) return;
    const passes = (port: Port) =>
      !port.allowed || port.allowed === 'all' ? '1-4094' : showList(port.allowed) || 'none';
    const closed = closedPorts(lab);
    const active = (port: Port) =>
      Object.keys(me.vlans)
        .map(Number)
        .filter((v) => !port.allowed || port.allowed === 'all' || port.allowed.includes(v));
    io.out(
      `\nPort        Mode             Encapsulation  Status        Native vlan\n${trunks.map(([name, port]) => `${name.padEnd(11)} on               802.1q         trunking      ${port.native ?? 1}\n`).join('')}\nPort        Vlans allowed on trunk\n${trunks.map(([name, port]) => `${name.padEnd(11)} ${passes(port)}\n`).join('')}\nPort        Vlans allowed and active in management domain\n${trunks.map(([name, port]) => `${name.padEnd(11)} ${showList(active(port)) || 'none'}\n`).join('')}\nPort        Vlans in spanning tree forwarding state and not pruned\n${trunks.map(([name, port]) => `${name.padEnd(11)} ${closed.has(`${me.name} ${name}`) ? 'none' : showList(active(port)) || 'none'}\n`).join('')}`,
    );
  },
);
add(
  'switch',
  'user exec',
  'show interfaces <port>',
  'Everything about one port',
  ({ lab, me, io, words }) => {
    const name = portName(me, words[0]) ?? wrong('% Invalid interface');
    const port = me.ports[name!];
    const status = portStatus(lab, me, name!);
    const long = name!.replace('Gi', 'GigabitEthernet');
    io.out(
      `${long} is ${status === 'disabled' ? 'administratively down, line protocol is down (disabled)' : status === 'connected' ? 'up, line protocol is up (connected)' : 'down, line protocol is down (notconnect)'}\n  Hardware is Gigabit Ethernet, address is ${dotted(port.mac)}\n${port.about ? `  Description: ${port.about}\n` : ''}  MTU 1500 bytes, BW 1000000 Kbit/sec\n`,
    );
  },
);
const tree = ({ lab, me, io, words }: Args) => {
  if (!me.tree.on) return io.out('\nNo spanning tree instances exist.\n');
  const root = rootOf(lab)!;
  const closed = closedPorts(lab);
  const vlan = +(words[0] || 1);
  const id = (d: Device) =>
    `Priority    ${d.tree.priority + vlan}\n             Address     ${dotted(baseMac(d))}\n`;
  io.out(
    `\nVLAN${String(vlan).padStart(4, '0')}\n  Spanning tree enabled protocol ieee\n  Root ID    ${id(root)}${root === me ? '             This bridge is the root\n' : ''}\n  Bridge ID  ${id(me)}\nInterface           Role Sts Cost      Prio.Nbr Type\n------------------- ---- --- --------- -------- --------------------------------\n`,
  );
  const toRoot = wayToRoot(lab, me);
  real(me).forEach(([name], i) => {
    if (!hasLink(lab, me.name, name)) return;
    const shut = closed.has(`${me.name} ${name}`);
    const role = shut ? 'Altn BLK' : name === toRoot ? 'Root FWD' : 'Desg FWD';
    io.out(`${name.padEnd(19)} ${role} 4         ${`128.${i + 1}`.padEnd(8)} P2p\n`);
  });
};
/** The port with the way to the root. It is the one that is not closed, and leads to a switch that is nearer. */
export function wayToRoot(lab: Lab, me: Device): string | null {
  const root = rootOf(lab);
  if (!root || root === me) return null;
  const closed = closedPorts(lab);
  const next = (name: string) =>
    Object.keys(lab.devices[name].ports).flatMap((port) => {
      const there = otherEnd(lab, name, port);
      const open =
        there &&
        hasLink(lab, name, port) &&
        !closed.has(`${name} ${port}`) &&
        !closed.has(there.join(' '));
      return open && lab.devices[there[0]].kind === 'switch' ? [{ port, to: there[0] }] : [];
    });
  for (const { port, to } of next(me.name)) {
    const seen = new Set([me.name, to]);
    const queue = [to];
    while (queue.length) {
      const here = queue.shift()!;
      if (here === root.name) return port;
      for (const one of next(here))
        if (!seen.has(one.to)) {
          seen.add(one.to);
          queue.push(one.to);
        }
    }
  }
  return null;
}
add(
  'switch',
  'user exec',
  'show spanning-tree',
  'Who is the root, and which ways are closed',
  tree,
);
add('switch', 'user exec', 'show spanning-tree vlan <number>', 'The same, for one vlan', tree);
for (const word of ['cdp', 'lldp'])
  add(
    'switch',
    'user exec',
    `show ${word} neighbors`,
    'Which device is at the other end of each cable',
    ({ lab, me, io }) => {
      io.out('Device ID        Local Intrfce     Port ID\n');
      for (const [name] of real(me)) {
        const there = otherEnd(lab, me.name, name);
        if (there && hasLink(lab, me.name, name) && lab.devices[there[0]].kind !== 'computer')
          io.out(`${there[0].padEnd(16)} ${name.padEnd(17)} ${there[1]}\n`);
      }
    },
  );

/* ---------- all settings ---------- */

export function settings(me: Device): string {
  let out = `hostname ${me.name}\n!\n`;
  if (me.kind === 'switch') {
    if (!me.tree.on) out += 'no spanning-tree vlan 1-4094\n!\n';
    else if (me.tree.priority !== 32768)
      out += `spanning-tree vlan 1-4094 priority ${me.tree.priority}\n!\n`;
    for (const [vlan, name] of Object.entries(me.vlans))
      if (vlan !== '1') out += `vlan ${vlan}\n name ${name}\n!\n`;
  }
  for (const route of me.routes) out += `${routeLine(route)}\n`;
  if (me.routes.length) out += '!\n';
  for (const [name, port] of Object.entries(me.ports)) {
    const rows = portLines(me, port);
    if (rows.length || me.kind === 'switch')
      out += `interface ${name.replace(/^Gi/, 'GigabitEthernet')}\n${rows.map((row) => ` ${row}\n`).join('')}${me.kind === 'router' ? 'exit\n' : ''}!\n`;
  }
  if (me.bgp) {
    out += `router bgp ${me.bgp.as}\n`;
    for (const [address, { as, off }] of Object.entries(me.bgp.neighbours))
      out += ` neighbor ${address} remote-as ${as}\n${off ? ` neighbor ${address} shutdown\n` : ''}`;
    if (me.bgp.networks.length)
      out += ` !\n address-family ipv4 unicast\n${me.bgp.networks.map((net) => `  network ${showPrefix(net)}\n`).join('')} exit-address-family\n`;
    out += 'exit\n!\n';
  }
  if (me.ospf) {
    out += 'router ospf\n';
    for (const { net, area } of me.ospf.networks)
      out += ` network ${showPrefix(net)} area ${area}\n`;
    if (me.ospf.shareDefault) out += ' default-information originate\n';
    out += 'exit\n!\n';
  }
  return out + 'end\n';
}
const routeLine = (route: Device['routes'][number]) =>
  `${route.to.v === 6 ? 'ipv6' : 'ip'} route ${showPrefix(route.to)} ${route.hole ? 'blackhole' : route.via ? show(route.via) : route.dev}`;
function portLines(me: Device, port: Port): string[] {
  const rows: string[] = [];
  if (port.about) rows.push(`description ${port.about}`);
  if (me.kind === 'switch') {
    if (port.mode === 'trunk') {
      if (port.native && port.native !== 1)
        rows.push(`switchport trunk native vlan ${port.native}`);
      if (port.allowed && port.allowed !== 'all')
        rows.push(`switchport trunk allowed vlan ${showList(port.allowed) || 'none'}`);
      rows.push('switchport mode trunk');
    } else {
      if ((port.vlan ?? 1) !== 1) rows.push(`switchport access vlan ${port.vlan}`);
      rows.push('switchport mode access');
    }
    if (port.portfast) rows.push('spanning-tree portfast');
  } else {
    for (const address of port.addresses)
      rows.push(`${address.v === 6 ? 'ipv6' : 'ip'} address ${showPrefix(address)}`);
    if (port.cost !== undefined) rows.push(`ip ospf cost ${port.cost}`);
  }
  if (!port.up) rows.push('shutdown');
  return rows;
}
add('both', 'exec', 'show running-config', 'All settings, as they are now', ({ me, io }) =>
  io.out(`Building configuration...\n\nCurrent configuration:\n!\n${settings(me)}`),
);
add(
  'switch',
  'exec',
  'show running-config interface <port>',
  'The settings of one port',
  ({ me, io, words }) => {
    const name = portName(me, words[0]) ?? wrong('% Invalid interface');
    io.out(
      `interface ${name!.replace('Gi', 'GigabitEthernet')}\n${portLines(me, me.ports[name!])
        .map((row) => ` ${row}\n`)
        .join('')}end\n`,
    );
  },
);

/* ---------- looking at a router ---------- */

const CODES =
  'Codes: C - connected, S - static, O - OSPF, B - BGP,\n       > - selected route, * - FIB route\n\n';
const routeRow = (route: Route) => {
  const sign = `${route.kind}${route.best ? '>*' : '  '}`;
  const how =
    route.kind === 'C'
      ? 'is directly connected'
      : `[${route.distance}/${route.metric}] ${route.hole ? 'unreachable (blackhole)' : route.via ? `via ${show(route.via)}` : 'is directly connected'}`;
  return `${sign} ${showPrefix(route.to)} ${how}${route.dev ? `, ${route.dev}` : ''}\n`;
};
/** FRR shows the same network in this order. */
const RANK = { S: 0, B: 1, O: 2, C: 3 };
const inOrder = (a: Route, b: Route) =>
  a.to.n < b.to.n ? -1 : a.to.n > b.to.n ? 1 : a.to.bits - b.to.bits || RANK[a.kind] - RANK[b.kind];
const showRoutes =
  (v: 4 | 6, kind?: Route['kind']) =>
  ({ lab, me, io }: Args) => {
    const rows = routesOf(lab, me.name)
      .filter((route) => route.to.v === v && (!kind || route.kind === kind))
      .sort(inOrder);
    if (rows.length) io.out(CODES + rows.map(routeRow).join(''));
  };
add(
  'router',
  'user exec',
  'show ip route',
  'Every network that it knows, and the way there',
  showRoutes(4),
);
add(
  'router',
  'user exec',
  'show ip route ospf',
  'Only what the neighbours told us with OSPF',
  showRoutes(4, 'O'),
);
add('router', 'user exec', 'show ip route bgp', 'Only what came with BGP', showRoutes(4, 'B'));
add(
  'router',
  'user exec',
  'show ip route static',
  'Only what somebody typed in',
  showRoutes(4, 'S'),
);
add('router', 'user exec', 'show ip route connected', 'Only its own cables', showRoutes(4, 'C'));
add('router', 'user exec', 'show ipv6 route', 'The same for IPv6', showRoutes(6));
const KNOWN = { C: 'connected', S: 'static', O: 'ospf', B: 'bgp' };
const oneRoute = ({ lab, me, io, words }: Args) => {
  const exact = readPrefix(words[0]);
  const to = exact || readAddress(words[0])!;
  const all = routesOf(lab, me.name);
  const found = exact
    ? all.find((route) => route.best && samePrefix(route.to, exact))
    : chooseRoute(lab, me.name, to);
  if (!found) return io.out('% Network not in table\n');
  const same = all
    .filter((route) => samePrefix(route.to, found.to))
    .sort((a, b) => a.distance - b.distance);
  for (const route of same)
    io.out(
      `Routing entry for ${showPrefix(route.to)}\n  Known via "${KNOWN[route.kind]}", distance ${route.distance}, metric ${route.metric}${route.best ? ', best' : ''}\n  ${route.best ? '* ' : ''}${route.hole ? 'unreachable (blackhole)' : route.via ? `${show(route.via)}, via ${route.dev}` : `directly connected, ${route.dev}`}\n\n`,
    );
};
add(
  'router',
  'user exec',
  'show ip route <address>',
  'Which way would a packet for this address go',
  oneRoute,
);
add('router', 'user exec', 'show ip route <prefix>', 'The way to exactly this network', oneRoute);
add('router', 'user exec', 'show interface brief', 'All ports in one list', ({ lab, me, io }) => {
  io.out(
    'Interface       Status  VRF             Addresses\n---------       ------  ---             ---------\n',
  );
  for (const [name, port] of Object.entries(me.ports)) {
    const [first = '', ...rest] = port.addresses.map(showPrefix);
    io.out(
      `${name.padEnd(15)} ${(hasLink(lab, me.name, name) ? 'up' : 'down').padEnd(7)} default         ${first}\n`,
    );
    rest.forEach((one) => io.out(' '.repeat(40) + one + '\n'));
  }
  io.out('lo              up      default\n\n');
});
/** A router is called by its highest address. */
export const routerId = (me: Device) =>
  show(
    Object.values(me.ports)
      .flatMap((port) => port.addresses)
      .filter((one) => one.v === 4)
      .reduce((a, b) => (b.n > a.n ? b : a)),
  );
add(
  'router',
  'user exec',
  'show ip ospf neighbor',
  'Which routers we talk to with OSPF',
  ({ lab, me, io }) => {
    if (!me.ospf) return io.out('% OSPF is not enabled in vrf default\n');
    io.out('\nNeighbor ID     Pri State      Address         Interface\n');
    for (const friend of ospfFriends(lab, me.name))
      io.out(
        `${routerId(lab.devices[friend.device]).padEnd(15)}   1 Full       ${show(friend.address).padEnd(15)} ${friend.port}:${show(me.ports[friend.port].addresses[0])}\n`,
      );
    io.out('\n');
  },
);
add(
  'router',
  'user exec',
  'show ip ospf interface <port>',
  'What OSPF does on one port',
  ({ lab, me, io, words }) => {
    const name = portName(me, words[0]) ?? wrong(`No such interface name`);
    const port = me.ports[name!];
    const on = me.ospf?.networks.find(({ net }) =>
      port.addresses.some(
        (one) => one.v === 4 && samePrefix({ ...one, bits: Math.min(net.bits, one.bits) }, net),
      ),
    );
    if (!on)
      return io.out(
        `${name} is ${port.up ? 'up' : 'down'}\n  OSPF not enabled on this interface\n`,
      );
    io.out(
      `${name} is ${hasLink(lab, me.name, name!) ? 'up' : 'down'}\n  Internet Address ${showPrefix(port.addresses[0])}, Area 0.0.0.${on.area}\n  Router ID ${routerId(me)}, Cost: ${costOf(me, name!)}\n  Neighbor Count is ${ospfFriends(lab, me.name).filter((friend) => friend.port === name).length}\n`,
    );
  },
);
const summary = ({ lab, me, io }: Args) => {
  if (!me.bgp) return io.out('% BGP instance not found\n');
  const table = bgpTables(lab)[me.name];
  io.out(
    `\nIPv4 Unicast Summary (VRF default):\nBGP router identifier ${routerId(me)}, local AS number ${me.bgp.as}\n\nNeighbor        V         AS State/PfxRcd   PfxSnt\n`,
  );
  for (const [address, plan] of Object.entries(me.bgp.neighbours)) {
    const other = talks(lab, me.name, address);
    const got = table.filter((path) => path.from === address).length;
    // It tells every neighbour everything, also what it has from them.
    const sent = other ? table.filter((path) => path.best).length : 0;
    io.out(
      `${address.padEnd(15)} 4 ${String(plan.as).padStart(10)} ${String(other ? got : plan.off ? 'Idle (Admin)' : 'Active').padStart(12)} ${String(sent).padStart(8)}\n`,
    );
  }
  io.out(`\nTotal number of neighbors ${Object.keys(me.bgp.neighbours).length}\n`);
};
const table = ({ lab, me, io }: Args) => {
  if (!me.bgp) return io.out('% BGP instance not found\n');
  const rows = bgpTables(lab)[me.name].sort((a, b) =>
    a.to.n < b.to.n ? -1 : a.to.n > b.to.n ? 1 : a.to.bits - b.to.bits || +!!b.via - +!!a.via || 0,
  );
  if (!rows.length) return io.out('No BGP prefixes displayed, 0 exist\n');
  io.out(
    `Local AS ${me.bgp.as}. Status codes: * valid, > best\n\n   Network            Next Hop         Path\n`,
  );
  let last = '';
  for (const path of rows) {
    const name = showPrefix(path.to);
    io.out(
      `${path.valid ? '*' : ' '}${path.best ? '>' : ' '} ${(name === last ? '' : name).padEnd(18)} ${(path.via ? show(path.via) : '0.0.0.0').padEnd(16)} ${[...path.path, 'i'].join(' ')}\n`,
    );
    last = name;
  }
  io.out(
    `\nDisplayed  ${new Set(rows.map((path) => showPrefix(path.to))).size} routes and ${rows.length} total paths\n`,
  );
};
const onePath = ({ lab, me, io, words }: Args) => {
  const exact = readPrefix(words[0]);
  const to = exact ? network(exact) : readAddress(words[0])!;
  const all = me.bgp ? bgpTables(lab)[me.name] : [];
  const fits = all.filter((path) =>
    exact ? samePrefix(path.to, exact) : same(network({ ...to, bits: path.to.bits }), path.to),
  );
  const bits = Math.max(...fits.map((path) => path.to.bits));
  const rows = fits.filter((path) => path.to.bits === bits);
  if (!rows.length) return io.out('% Network not in table\n');
  io.out(
    `BGP routing table entry for ${showPrefix(rows[0].to)}\nPaths: (${rows.length} available)\n`,
  );
  for (const path of rows)
    io.out(
      `  ${path.path.join(' ') || 'Local'}\n    ${path.via ? show(path.via) : '0.0.0.0'} from ${path.via ? path.from : 'this router'}\n      Origin IGP, ${path.valid ? 'valid' : 'invalid: we do not have this network ourselves'}${path.best ? ', best' : ''}\n`,
    );
};
for (const words of ['show bgp summary', 'show ip bgp summary', 'show bgp ipv4 unicast summary'])
  add('router', 'user exec', words, 'The neighbours that we talk to with BGP', summary);
for (const words of ['show ip bgp', 'show bgp ipv4 unicast']) {
  add('router', 'user exec', words, 'Every network that BGP knows, and all ways there', table);
  add('router', 'user exec', `${words} <prefix>`, 'All ways to one network', onePath);
  add('router', 'user exec', `${words} <address>`, 'All ways to one address', onePath);
}
add(
  'router',
  'user exec',
  'ping <text>',
  'Is it there?',
  ({ io, me, words }) => void pingText(state.lab, me.name, [words[0], '-c', '3'], io),
);
add(
  'router',
  'user exec',
  'traceroute <text>',
  'Which way does it go?',
  ({ io, me, words }) => void tracerouteText(state.lab, me.name, [words[0]], io),
);

/* ---------- changing a router ---------- */

const changeRoute =
  (away: boolean) =>
  ({ me, words }: Args) => {
    const to = network(
      readPrefix(words[0]) || {
        ...readAddress(words[0])!,
        bits: maskBits(words[1]) ?? wrong('% Malformed address')!,
      },
    );
    const next = words.at(-1)!;
    const hole = /^(blackhole|null0)$/i.test(next);
    const via = readAddress(next);
    const dev = !hole && !via ? (portName(me, next) ?? undefined) : undefined;
    if (!hole && !via && !dev) wrong(`% Unknown command: ip route ${words.join(' ')}`);
    const fits = (route: Device['routes'][number]) =>
      samePrefix(route.to, to) &&
      !!route.hole === hole &&
      (via ? !!route.via && same(route.via, via) : route.dev === dev);
    if (!away) {
      if (!me.routes.some(fits))
        me.routes.push({ to, ...(hole ? { hole } : via ? { via } : { dev }) });
    } else {
      if (!me.routes.some(fits)) wrong('% Refusing to remove a non-existent route');
      me.routes = me.routes.filter((route) => !fits(route));
    }
  };
add('router', 'config', 'ip route <prefix> <word>', 'Type in a route by hand', changeRoute(false));
add(
  'router',
  'config',
  'ip route <address> <address> <word>',
  'The same, with a mask',
  changeRoute(false),
);
add('router', 'config', 'no ip route <prefix> <word>', 'Take it away', changeRoute(true));
add(
  'router',
  'config',
  'no ip route <address> <address> <word>',
  'Take it away',
  changeRoute(true),
);
add(
  'router',
  'config',
  'ipv6 route <prefix6> <word>',
  'Type in a route by hand',
  changeRoute(false),
);
add('router', 'config', 'no ipv6 route <prefix6> <word>', 'Take it away', changeRoute(true));
const giveAddress = (a: Args) =>
  each(a, (port) => {
    const address = readPrefix(a.words[0])!;
    if (!port.addresses.some((one) => same(one, address))) port.addresses.push(address);
  });
const takeAddress = (a: Args) =>
  each(a, (port) => {
    const address = readPrefix(a.words[0])!;
    if (!port.addresses.some((one) => same(one, address))) wrong("% Can't find address");
    port.addresses = port.addresses.filter((one) => !same(one, address));
  });
add('router', 'if', 'ip address <prefix>', 'Give this port an address', giveAddress);
add('router', 'if', 'no ip address <prefix>', 'Take the address away', takeAddress);
add('router', 'if', 'ipv6 address <prefix6>', 'Give this port an IPv6 address', giveAddress);
add('router', 'if', 'no ipv6 address <prefix6>', 'Take the address away', takeAddress);
add('router', 'if', 'ip ospf cost <number>', 'How expensive this way is', (a) =>
  each(a, (port) => (port.cost = +a.words[0])),
);
add('router', 'if', 'no ip ospf cost', 'As expensive as all others', (a) =>
  each(a, (port) => delete port.cost),
);

add('router', 'config', 'router ospf', 'Tell the other routers what we know', ({ here, me }) => {
  me.ospf ??= { networks: [] };
  here.mode = 'ospf';
});
add('router', 'config', 'no router ospf', 'Stop with OSPF', ({ me }) => delete me.ospf);
add(
  'router',
  'ospf',
  'network <prefix> area <number>',
  'Use OSPF on the ports with these addresses',
  ({ me, words }) => {
    const net = network(readPrefix(words[0])!);
    if (!me.ospf!.networks.some((one) => samePrefix(one.net, net)))
      me.ospf!.networks.push({ net, area: +words[1] });
  },
);
add(
  'router',
  'ospf',
  'no network <prefix> area <number>',
  'Stop on these ports',
  ({ me, words }) => {
    const net = readPrefix(words[0])!;
    me.ospf!.networks = me.ospf!.networks.filter((one) => !samePrefix(one.net, net));
  },
);
add(
  'router',
  'ospf',
  'default-information originate',
  'Tell everybody that we know the way out',
  ({ me }) => (me.ospf!.shareDefault = true),
);
add(
  'router',
  'ospf',
  'no default-information originate',
  'Stop telling them',
  ({ me }) => delete me.ospf!.shareDefault,
);

add('router', 'config', 'router bgp <number>', 'Talk to other companies', ({ here, me, words }) => {
  if (me.bgp && me.bgp.as !== +words[0]) wrong(`BGP is already running; AS is ${me.bgp.as}`);
  me.bgp ??= { as: +words[0], neighbours: {}, networks: [] };
  here.mode = 'bgp';
});
add('router', 'config', 'no router bgp', 'Stop with BGP', ({ me }) => delete me.bgp);
add(
  'router',
  'bgp',
  'neighbor <address> remote-as <number>',
  'Who we talk to, and which number they have',
  ({ me, words }) => {
    me.bgp!.neighbours[words[0]] = { ...me.bgp!.neighbours[words[0]], as: +words[1] };
  },
);
const unknownPeer = '% Specify remote-as or peer-group commands first';
add(
  'router',
  'bgp',
  'no neighbor <address>',
  'Stop talking to them',
  ({ me, words }) => void delete me.bgp!.neighbours[words[0]],
);
add(
  'router',
  'bgp',
  'no neighbor <address> remote-as <number>',
  'Stop talking to them',
  ({ me, words }) => void delete me.bgp!.neighbours[words[0]],
);
add(
  'router',
  'bgp',
  'neighbor <address> shutdown',
  'Switch this conversation off',
  ({ me, words }) => {
    (me.bgp!.neighbours[words[0]] ?? wrong(unknownPeer)!).off = true;
  },
);
add('router', 'bgp', 'no neighbor <address> shutdown', 'Switch it on again', ({ me, words }) => {
  delete (me.bgp!.neighbours[words[0]] ?? wrong(unknownPeer)!).off;
});
add(
  'router',
  'bgp',
  'address-family ipv4 unicast',
  'Settings for IPv4',
  ({ here }) => (here.mode = 'af'),
);
add(
  'router',
  'bgp af',
  'network <prefix>',
  'Tell the world that this network is ours',
  ({ me, words }) => {
    const net = network(readPrefix(words[0])!);
    if (!me.bgp!.networks.some((one) => samePrefix(one, net))) me.bgp!.networks.push(net);
  },
);
add('router', 'bgp af', 'no network <prefix>', 'Stop telling them', ({ me, words }) => {
  const net = readPrefix(words[0])!;
  if (!me.bgp!.networks.some((one) => samePrefix(one, net)))
    wrong("% Can't find static route specified");
  me.bgp!.networks = me.bgp!.networks.filter((one) => !samePrefix(one, net));
});
