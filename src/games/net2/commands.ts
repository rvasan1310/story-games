/**
 * The festival's network commands. Nothing here touches a real network.
 *
 * What each command shows comes from `state.net`, which every chapter sets up for itself.
 * Only `plan` is made up. The rest are real, and their answers are shortened.
 */
import { fail } from '../../engine/shell';
import { state } from '../../engine/state';
import { overlap, readNetwork, toAddress, toNumber } from './addresses';

export const OUTSIDE = '203.0.113.5';
export const INTERNET = '198.51.100.1';

/** Who needs a network in chapter 2, and for how many devices. */
export const GROUPS: Record<string, number> = { visitors: 900, crew: 50, tills: 25 };

function ip(args: string[]): string {
  const { net } = state;
  const [what, action, ...rest] = args;
  if (/^a(ddr(ess)?)?$/.test(what)) {
    if (action && action !== 'show')
      fail('ip addr: nothing to change here', 'This address comes from somewhere else today.');
    return `1: lo    inet 127.0.0.1/8\n2: eth0  inet ${net.address}`;
  }
  if (/^r(oute)?$/.test(what)) {
    if (!action || action === 'show')
      return `default via ${net.gateway} dev eth0\n${net.street} dev eth0`;
    const at = rest.indexOf('via');
    if (action !== 'replace' || rest[0] !== 'default' || at < 0 || !rest[at + 1])
      fail(
        'Error: that is not a complete route',
        'It reads like a sentence: <code>ip route replace default via 10.20.4.65</code>',
      );
    const street = readNetwork(net.street)!;
    const n = toNumber(rest[at + 1]);
    if (n == null) fail('Error: inet address is expected', 'A gateway is an address.');
    if (n! < street.first || n! > street.last)
      fail(
        'Error: Nexthop has invalid gateway.',
        `A gateway has to live on your own street, <code>${net.street}</code>. Which addresses are those? <code>ipcalc ${net.street}</code>`,
      );
    net.gateway = rest[at + 1];
    return '';
  }
  if (/^n(eigh(bou?r)?)?$/.test(what))
    return (
      (net.neighbours || [])
        .map(([address, mac]: string[]) => `${address} dev br0 lladdr ${mac} REACHABLE`)
        .join('\n') || ''
    );
  if (/^l(ink)?$/.test(what)) {
    const ports: Record<string, string> = net.ports || { eth0: 'UP' };
    if (!action || action === 'show')
      return Object.entries(ports)
        .map(([port, status]) => `${port}: state ${status}`)
        .join('\n');
    const words = rest[0] === 'dev' ? rest.slice(1) : rest;
    const [port, way] = words;
    if (action !== 'set' || !port || !/^(up|down)$/.test(way || ''))
      fail('ip link: not a complete command', 'For example: <code>ip link set port3 down</code>');
    if (!Object.hasOwn(ports, port))
      fail(`Cannot find device "${port}"`, 'See the names with <code>ip link</code>.');
    if (way === 'down' && net.keep?.[port]) fail('You stop yourself just in time.', net.keep[port]);
    ports[port] = way.toUpperCase();
    return '';
  }
  return fail(
    `Object "${what || ''}" is unknown, try "ip help".`,
    'Here you can use <code>ip addr</code>, <code>ip route</code>, <code>ip neigh</code> and <code>ip link</code>.',
  );
}

/** Works out whether an address answers, using the same steps a real computer takes. */
function reach(target: string): string {
  const { net } = state;
  const street = readNetwork(net.street)!;
  const n = toNumber(target)!;
  if (n >= street.first && n <= street.last) return net.silent?.includes(target) ? 'silent' : 'ok';
  // Anything further away goes through the gateway, so the gateway has to be right.
  return net.gateway === net.goodGateway ? 'ok' : 'unreachable';
}

const NAMES: Record<string, string> = {
  'bank.example': '198.51.100.40',
  'ifconfig.me': '198.51.100.7',
};

export const commands: Record<string, (args: string[], piped?: string) => string> = {
  ip,
  ping(args) {
    const words = args.filter((word, i) => word[0] !== '-' && !/^-[cW]$/.test(args[i - 1] || ''));
    const [target] = words;
    if (!target) fail('ping: usage error: Destination address required', 'Ping who?');
    const address = toNumber(target) != null ? target : NAMES[target];
    if (!address) fail(`ping: ${target}: Name or service not known`, 'Check the spelling.');
    const result = reach(address);
    state.pinged = { target, ok: result === 'ok' };
    if (result === 'unreachable')
      return `From ${state.net.address.split('/')[0]}: Destination Host Unreachable\n3 sent, 0 received`;
    if (result === 'silent') return '3 sent, 0 received';
    return `reply from ${address}: time=${toNumber(address)! % 9}.${toNumber(address)! % 7} ms\n3 sent, 3 received`;
  },
  dhclient(args) {
    if (args.some((arg) => arg[0] === '-' && !/^-[vr]$/.test(arg)))
      fail('dhclient: unknown option', 'Just <code>dhclient eth0</code> is enough.');
    const config = readDhcp(state.root.d.gate?.d['dhcp.conf']?.t || '');
    const intro = 'DHCPDISCOVER on eth0 to 255.255.255.255';
    if (!config || config.size <= 100)
      return `${intro}\nDHCPDISCOVER on eth0 to 255.255.255.255\nNo DHCPOFFERS received.`;
    const mine = toAddress(config.from);
    state.net.address = `${mine}/24`;
    state.renewed = true;
    return `${intro}\nDHCPOFFER of ${mine} from 192.168.1.1\nDHCPREQUEST for ${mine}\nDHCPACK of ${mine} from 192.168.1.1\nbound to ${mine}`;
  },
  ipcalc(args) {
    const network = readNetwork(args[0] || '');
    if (!network)
      fail(
        'ipcalc: that is not a network',
        'It needs an address, a slash and a number from 8 to 30: <code>ipcalc 10.20.0.0/24</code>',
      );
    const { bits, first, last, hosts } = network!;
    const mask = toAddress(2 ** 32 - 2 ** (32 - bits));
    return `Network:   ${toAddress(first)}/${bits}\nNetmask:   ${mask}\nHostMin:   ${toAddress(first + 1)}\nHostMax:   ${toAddress(last - 1)}\nBroadcast: ${toAddress(last)}\nHosts/Net: ${hosts}`;
  },
  /** Chapter 2: gives a group its own piece of the island's addresses. */
  plan([name, slice]) {
    if (!state.plan) fail('plan: there is nothing to plan right now');
    if (!Object.hasOwn(GROUPS, name || ''))
      fail(
        'plan: who is it for?',
        `The groups are ${Object.keys(GROUPS).join(', ')}. For example: <code>plan crew 10.20.4.0/26</code>`,
      );
    const network = readNetwork(slice || '');
    if (!network)
      fail('plan: that is not a network', 'For example: <code>plan crew 10.20.4.0/26</code>');
    const { first, bits, hosts, exact } = network!;
    const island = readNetwork('10.20.0.0/16')!;
    if (first < island.first || first > island.last)
      fail('plan: that is not yours', 'The island owns everything that starts with <b>10.20.</b>');
    if (!exact)
      fail(
        `plan: a /${bits} cannot begin there`,
        `Networks start at fixed places. The one around that address begins at <code>${toAddress(first)}/${bits}</code>.`,
      );
    const need = GROUPS[name];
    if (hosts < need)
      fail(
        `plan: ${hosts} addresses for ${need} devices`,
        'Too small. A <b>smaller</b> number after the slash makes a <b>bigger</b> network.',
      );
    if (hosts > need * 3)
      fail(
        `plan: ${hosts} addresses for ${need} devices`,
        'That is a ballroom for a book club. A bigger number after the slash makes a smaller network.',
      );
    for (const [other, taken] of Object.entries(state.plan as Record<string, string>))
      if (other !== name && overlap(network!, readNetwork(taken)!))
        fail(
          `plan: that overlaps with ${other}, who have ${taken}`,
          `Theirs ends at ${toAddress(readNetwork(taken)!.last)}. Start after that.`,
        );
    state.plan[name] = slice;
    return `${name}: ${slice}, room for ${hosts}. ${hosts - need} to spare.`;
  },
  curl(args) {
    const site = args.find((arg) => arg[0] !== '-')?.replace(/^https?:\/\//, '');
    if (!site) fail('curl: no address given', 'For example: <code>curl ifconfig.me</code>');
    if (site !== 'ifconfig.me')
      fail(`curl: (6) Could not resolve host: ${site}`, 'Try <code>curl ifconfig.me</code>.');
    return OUTSIDE;
  },
  conntrack(args) {
    if (args[0] !== '-L')
      fail('conntrack: what should it do?', '<code>conntrack -L</code> lists every conversation.');
    return state.net.conversations.join('\n');
  },
  iptables(args) {
    const has = (...words: string[]) => args.join(' ').includes(words.join(' '));
    if (!has('-t', 'nat'))
      fail(
        'iptables: that is the wrong table',
        'Translating addresses lives in the <b>nat</b> table: start with <code>iptables -t nat</code>',
      );
    if (has('-L') || has('-S'))
      return state.net.masquerade
        .map((source: string) => `-A POSTROUTING -s ${source} -o eth1 -j MASQUERADE`)
        .join('\n');
    if (!has('-A', 'POSTROUTING'))
      fail(
        'iptables: add the rule to which list?',
        'It happens on the way out, <b>after</b> the route is chosen: <code>-A POSTROUTING</code>',
      );
    if (!has('-j', 'MASQUERADE'))
      fail(
        'iptables: and then do what?',
        'Say what should happen to that traffic: <code>-j MASQUERADE</code>',
      );
    if (!has('-o', 'eth1'))
      fail(
        'iptables: through which side?',
        'The cable to the outside world is <code>-o eth1</code>.',
      );
    const source = args[args.indexOf('-s') + 1];
    const network = args.includes('-s') ? readNetwork(source) : readNetwork('10.20.0.0/16');
    if (!network)
      fail(`iptables: bad address ${source}`, 'The visitors are <code>10.20.0.0/22</code>.');
    state.net.masquerade.push(args.includes('-s') ? source : '10.20.0.0/16');
    return '';
  },
  tcpdump(args) {
    const words = args.filter((arg, i) => arg[0] !== '-' && !/^-[ic]$/.test(args[i - 1] || ''));
    let lines: string[] = state.net.packets;
    for (let i = 0; i < words.length; i++) {
      const [word, value] = [words[i], words[i + 1]];
      if (word === 'and') continue;
      if ((word !== 'port' && word !== 'host') || !value)
        fail(
          'tcpdump: syntax error in filter expression',
          'You can listen to one port or one address: <code>tcpdump -n port 67</code>',
        );
      // Addresses in the capture look like 10.20.0.1.67, with the port at the end.
      const exact = value.replace(/\./g, '\\.');
      const pattern = new RegExp(
        word === 'port' ? `\\d\\.${exact}(?=[ :])` : ` ${exact}\\.\\d+(?=[ :])`,
      );
      lines = lines.filter((line) => pattern.test(line));
      i++;
    }
    return lines.length ? lines.join('\n') : '0 packets captured';
  },
  bridge(args) {
    if (!/^fdb( show)?$/.test(args.join(' ')))
      fail('bridge: which list?', '<code>bridge fdb show</code> lists who is behind each port.');
    return state.net.devices
      .map(([mac, port]: string[]) => `${mac} dev ${port} master br0`)
      .join('\n');
  },
  nslookup([name]) {
    if (!name || !NAMES[name])
      fail(`** server can't find ${name || ''}`, 'Try <code>nslookup bank.example</code>.');
    if (reach('198.51.100.53') !== 'ok')
      return ';; connection timed out; no servers could be reached';
    return `Name:    ${name}\nAddress: ${NAMES[name]}`;
  },
};

/** Reads the one line that matters in dhcp.conf. */
export function readDhcp(text: string) {
  const m = text.match(/^dhcp-range=([\d.]+),([\d.]+),(\d+)([hm])$/m);
  if (!m) return null;
  const from = toNumber(m[1]);
  const to = toNumber(m[2]);
  if (from == null || to == null) return null;
  return { from, to, size: to - from + 1, minutes: +m[3] * (m[4] === 'h' ? 60 : 1) };
}
