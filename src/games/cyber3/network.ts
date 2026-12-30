/**
 * The zoo's network, and the tools that look at it: nmap, nc, ufw and apt.
 *
 * The messages are copied from Nmap 7.94, OpenBSD netcat 1.226, ufw 0.36 and Ubuntu's apt.
 * tests/unit/inspector.test.ts checks which computer can reach which.
 */
import { emit, fail } from '../../engine/shell';
import { state } from '../../engine/state';

export interface Host {
  ip: string;
  name: string;
  /** What is listening: [port, service, version]. */
  ports: [number, string, string][];
}
interface Rule {
  from: string;
  to: string;
  port?: number;
  /** The way the player wrote it. */
  line: string;
}

/** Tuesday: everything is in one network. */
export const flat = (): Host[] => [
  { ip: '10.0.8.1', name: 'router', ports: [[443, 'https', '']] },
  {
    ip: '10.0.8.9',
    name: 'gates',
    ports: [
      [22, 'ssh', 'OpenSSH 9.6p1 (protocol 2.0)'],
      [443, 'https', 'nginx 1.28.0'],
    ],
  },
  { ip: '10.0.8.14', name: 'office', ports: [[22, 'ssh', 'OpenSSH 9.2p1 (protocol 2.0)']] },
  { ip: '10.0.8.21', name: 'vet', ports: [[5432, 'postgresql', 'PostgreSQL DB 16.4']] },
  {
    ip: '10.0.8.30',
    name: 'tickets',
    ports: [
      [80, 'http', 'Apache httpd 2.4.49'],
      [443, 'https', 'Apache httpd 2.4.49'],
    ],
  },
  { ip: '10.0.8.52', name: '', ports: [[23, 'telnet', 'BusyBox telnetd']] },
  { ip: '10.0.8.60', name: '', ports: [[80, 'http', 'SingAlong karaoke 1.2']] },
];

/** Wednesday: every kind of thing has a room of its own. */
export const rooms = (): Host[] => [
  { ip: '10.0.30.52', name: 'thermometer', ports: [[23, 'telnet', 'BusyBox telnetd']] },
  { ip: '10.0.40.10', name: 'gates', ports: [[443, 'https', 'nginx 1.28.0']] },
  { ip: '10.0.40.20', name: 'alarm', ports: [[1883, 'mqtt', 'mosquitto 2.0.20']] },
  { ip: '10.0.40.30', name: 'vet', ports: [[5432, 'postgresql', 'PostgreSQL DB 16.4']] },
];

const number = (ip: string) => ip.split('.').reduce((sum, part) => sum * 256 + +part, 0);
const isAddress = (text: string) =>
  /^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(text) &&
  text.split(/[./]/).every((part, i) => +part <= (i === 4 ? 32 : 255));
/** Is this address part of that network? 10.0.20.7 is in 10.0.20.0/24. */
export function inside(ip: string, network: string): boolean {
  const [start, bits = '32'] = network.split('/');
  const size = 2 ** (32 - +bits);
  return Math.floor(number(ip) / size) === Math.floor(number(start) / size);
}

/** What the firewall between the rooms says about a connection. */
export function mayPass(from: string, to: string, port: number): boolean {
  if (state.routed !== 'deny') return true;
  if (inside(from, to.replace(/\d+$/, '0/24'))) return true;
  return state.rules.some(
    (rule: Rule) =>
      inside(from, rule.from) && inside(to, rule.to) && (!rule.port || rule.port === port),
  );
}

const columns = (rows: string[][]) =>
  rows
    .map((row) =>
      row
        .map((cell, i) => cell.padEnd(Math.max(...rows.map((other) => (other[i] || '').length))))
        .join(' ')
        .trimEnd(),
    )
    .join('\n');
const title = (host: Host) => (host.name ? `${host.name}.larkspur.example (${host.ip})` : host.ip);
const NMAP = 'Starting Nmap 7.94 ( https://nmap.org )\n';
const known = () => (state.net as Host[]) || [];

function nmap(args: string[]): string {
  const flags = args.filter((arg) => arg[0] === '-');
  const [target, extra] = args.filter((arg) => arg[0] !== '-');
  for (const flag of flags)
    if (!['-sn', '-sV'].includes(flag))
      fail(
        `nmap: unrecognized option '${flag}'`,
        'Today you need <code>-sn</code> (who is there?) and <code>-sV</code> (which version?). The capital V matters.',
      );
  if (!target)
    fail(
      'WARNING: No targets were specified, so 0 hosts scanned.',
      'What should it look at? The whole network is <code>10.0.8.0/24</code>.',
    );
  if (extra) fail('One target at a time.', 'Give it one address: <code>nmap 10.0.8.52</code>');
  if (!isAddress(target))
    fail(
      `Failed to resolve "${target}".`,
      'Use an address, such as <code>10.0.8.52</code>. The zoo is <code>10.0.8.0/24</code>.',
    );
  const found = known().filter((host) => inside(host.ip, target));
  const done = (total: number) =>
    `Nmap done: ${total} IP address${total === 1 ? '' : 'es'} (${found.length} host${found.length === 1 ? '' : 's'} up)`;
  const total = 2 ** (32 - +(target.split('/')[1] || 32));
  if (!inside(target.split('/')[0], '10.0.0.0/8') || total > 256)
    fail(
      'You take your hands off the keyboard.',
      'That is not your network. Scanning somebody else without permission can be a crime. Stay in <code>10.0.8.0/24</code>.',
    );
  if (!found.length)
    return `${NMAP}Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn\n${done(total)}`;

  if (flags.includes('-sn')) {
    emit('scan', { hosts: found.map(({ ip, name }) => ({ ip, name })) });
    return `${NMAP}${found.map((host) => `Nmap scan report for ${title(host)}\nHost is up.`).join('\n')}\n${done(total)}`;
  }
  const versions = flags.includes('-sV');
  if (found.length === 1) emit('ports', { host: found[0], versions });
  return `${NMAP}${found
    .map((host) => {
      const rows = host.ports.map(([port, service, version]) => [
        `${port}/tcp`,
        'open',
        service,
        ...(versions ? [version] : []),
      ]);
      const top = ['PORT', 'STATE', 'SERVICE', ...(versions ? ['VERSION'] : [])];
      return `Nmap scan report for ${title(host)}\nHost is up.\nNot shown: ${1000 - rows.length} closed tcp ports (conn-refused)\n${columns([top, ...rows])}`;
    })
    .join('\n\n')}\n\n${done(total)}`;
}

function nc(args: string[]): string {
  const flags = args.filter((arg) => arg[0] === '-').join('');
  const at = args.findIndex((arg) => /^-\w*w$/.test(arg));
  const [ip, port, extra] = args.filter((arg, i) => arg[0] !== '-' && !(at >= 0 && i === at + 1));
  const usage = 'Like this: <code>nc -zv 10.0.8.9 443</code>. First the address, then the port.';
  if (!ip) fail('usage: nc [-zv] [-w timeout] [destination] [port]', usage);
  if (!port) fail('nc: missing port number', usage);
  if (extra) fail('usage: nc [-zv] [-w timeout] [destination] [port]', usage);
  if (!isAddress(ip) || ip.includes('/'))
    fail(
      `nc: getaddrinfo for host "${ip}" port ${port}: Name or service not known`,
      'Use the address, such as <code>10.0.8.9</code>.',
    );
  if (!/^\d+$/.test(port)) fail(`nc: port number invalid: ${port}`, usage);
  if (!/z/.test(flags) || !/v/.test(flags))
    fail(
      'nc waits for you to type something.',
      'You only want to knock. <code>-z</code> knocks and leaves, and <code>-v</code> tells you what happened: <code>nc -zv</code>',
    );
  const here = state.here_ip as string;
  const host = known().find((one) => one.ip === ip);
  const service = host?.ports.find(([n]) => n === +port);
  const passes = !!host && mayPass(here, ip, +port);
  const result = !passes ? 'blocked' : service ? 'open' : 'closed';
  emit('knock', { ip, name: host?.name || ip, port, result });
  state.knocked = { ip, port: +port, result };
  if (result === 'open') {
    const listed = { 443: 'https', 5432: 'postgresql', 22: 'ssh', 80: 'http', 23: 'telnet' } as any;
    return `Connection to ${ip} ${port} port [tcp/${listed[port] || '*'}] succeeded!`;
  }
  if (result === 'closed')
    return `nc: connect to ${ip} port ${port} (tcp) failed: Connection refused`;
  return at >= 0
    ? `nc: connect to ${ip} port ${port} (tcp) timed out: Operation now in progress`
    : `nc: connect to ${ip} port ${port} (tcp) failed: Connection timed out`;
}

/** Reads the end of a rule: from A to B port N, in any order that ufw understands. */
function readRule(words: string[], line: string): Rule {
  const rule: Rule = { from: '', to: '', line };
  let last = '';
  for (let i = 0; i < words.length; i += 2) {
    const [name, value] = [words[i], words[i + 1]];
    if (!['from', 'to', 'port', 'proto'].includes(name))
      fail(
        "ERROR: Need 'to' or 'from' clause",
        `<code>${name}</code> does not belong there. The order is: <code>from</code> an address, <code>to</code> an address, <code>port</code> a number.`,
      );
    if (!value) fail('ERROR: Invalid syntax', `Something has to come after <code>${name}</code>.`);
    if (name === 'port') {
      if (!/^\d+$/.test(value)) fail(`ERROR: Bad port '${value}'`, 'A port is a number.');
      if (last !== 'to')
        fail(
          'You stop for a second.',
          'The port belongs to the computer that you are going <b>to</b>, so it comes after that: <code>to 10.0.40.10 port 443</code>',
        );
      rule.port = +value;
    } else if (name !== 'proto') {
      if (value !== 'any' && !isAddress(value))
        fail(
          `ERROR: Bad ${name === 'from' ? 'source' : 'destination'} address`,
          'The addresses are in <code>rooms.txt</code>.',
        );
      rule[name as 'from' | 'to'] = value === 'any' ? '0.0.0.0/0' : value;
      last = name;
    }
  }
  if (!rule.from && !rule.to)
    fail(
      "ERROR: Need 'to' or 'from' clause",
      'Say who may go where: <code>from</code> and <code>to</code>.',
    );
  rule.from ||= '0.0.0.0/0';
  rule.to ||= '0.0.0.0/0';
  return rule;
}

function ufw(args: string[]): string {
  const line = args.join(' ');
  if (args[0] === 'default') {
    const policy = args.find((arg) => /^(allow|deny|reject)$/.test(arg));
    const way = args.find((arg) => /^(incoming|outgoing|routed)$/.test(arg));
    if (!policy) fail('ERROR: Invalid syntax', 'Like this: <code>ufw default deny routed</code>');
    if (way !== 'routed')
      fail(
        'You stop for a second.',
        'That is about traffic to this computer itself. What goes from one room to another is <code>routed</code>.',
      );
    state.routed = policy === 'allow' ? 'allow' : 'deny';
    if (state.routed === 'deny') emit('walls');
    return `Default routed policy changed to '${policy}'\n(be sure to update your rules accordingly)`;
  }
  if (line === 'show added') {
    const rules = state.rules.map((rule: Rule) => `ufw ${rule.line}`);
    emit('rules', { rules: state.rules });
    return `Added user rules (see 'ufw status' for running firewall):\n${rules.join('\n') || '(None)'}`;
  }
  if (args[0] !== 'route')
    fail(
      'ERROR: Invalid syntax',
      'For traffic between two rooms, the rule starts with <code>ufw route allow</code>. To see your rules: <code>ufw show added</code>',
    );
  const removing = args[1] === 'delete';
  const [action, ...rest] = args.slice(removing ? 2 : 1);
  if (action === 'deny' || action === 'reject')
    fail(
      'You stop for a second.',
      'Everything is closed already. Now you only say what may pass: <code>ufw route allow</code>',
    );
  if (action !== 'allow')
    fail('ERROR: Invalid syntax', 'What should it do? <code>ufw route allow from ...</code>');
  const rule = readRule(rest, `route allow ${rest.join(' ')}`);
  const same = (other: Rule) =>
    other.from === rule.from && other.to === rule.to && other.port === rule.port;
  if (removing) {
    if (!state.rules.some(same)) fail('Could not delete non-existent rule');
    state.rules = state.rules.filter((other: Rule) => !same(other));
    return 'Rules updated';
  }
  if (state.rules.some(same)) return 'Skipping adding existing rule';
  state.rules = [...state.rules, rule];
  emit('rule', { rule });
  return 'Rules updated';
}

const NEW_APACHE = '2.4.66';

function apt(args: string[]): string {
  const [command, ...rest] = args;
  const tickets = known().find((host) => host.name === 'tickets');
  const old = tickets?.ports[0][2].includes('2.4.49');
  if (command === 'list')
    return `Listing... Done${rest.includes('--upgradable') && old ? `\napache2/stable-security ${NEW_APACHE}-1 amd64 [upgradable from: 2.4.49-1]` : ''}`;
  if (command === 'update') return 'All packages are up to date.';
  if (command !== 'install')
    fail(
      `E: Invalid operation ${command || ''}`,
      '<code>apt list --upgradable</code> shows what is old, and <code>apt install --only-upgrade</code> with a name replaces it.',
    );
  const name = rest.find((arg) => arg[0] !== '-');
  if (!name)
    fail('E: No packages found', 'Which one? <code>apt install --only-upgrade apache2</code>');
  if (state.machine !== 'tickets')
    fail(
      'You stop for a second.',
      'This is your own computer. The old Apache is on the ticket website.',
    );
  if (name !== 'apache2')
    fail(`E: Unable to locate package ${name}`, 'The package is called <code>apache2</code>.');
  if (!old) return `apache2 is already the newest version (${NEW_APACHE}-1).`;
  tickets!.ports = tickets!.ports.map(([port, service]) => [
    port,
    service,
    `Apache httpd ${NEW_APACHE}`,
  ]);
  emit('upgrade', { name, was: '2.4.49', now: NEW_APACHE });
  return `The following packages will be upgraded:\n  apache2\nUnpacking apache2 (${NEW_APACHE}-1) over (2.4.49-1) ...\nSetting up apache2 (${NEW_APACHE}-1) ...`;
}

export const networkTools = { nmap, nc, ufw, apt };
