/**
 * Our network against a real one: the same computers, switches, routers and lines.
 * network-answers.json comes from tests/unit/real/network.py, with Linux bridges and FRR routers.
 */
import { describe, expect, it } from 'vitest';
import { readAddress, readPrefix } from '../../src/engine/network/addresses';
import { pingText, tracerouteText } from '../../src/engine/network/answers';
import { consoleLine, openConsole } from '../../src/engine/network/console';
import { newDevice, newLab, cable, reach, type Lab } from '../../src/engine/network/lab';
import { hostIp } from '../../src/engine/network/host';
import { setState, state } from '../../src/engine/state';
import answers from './real/network-answers.json';
import labs from './real/network-labs.json';

const build = ({ devices, cables }: any): Lab =>
  newLab(
    Object.entries<any>(devices).map(([name, { kind, ports, vlans, gateway }]) =>
      newDevice(name, kind, ports, {
        ...(vlans && { vlans: Object.fromEntries([1, ...vlans].map((n: number) => [n, `v${n}`])) }),
        routes: gateway ? [{ to: readPrefix('0.0.0.0/0')!, via: readAddress(gateway)! }] : [],
      }),
    ),
    cables.map(([a, b]: string[]) => cable(a, b)),
  );

function run(lab: Lab, device: string, line: string | string[]): [string, number] {
  let out = '';
  const io = {
    in: null,
    screen: true,
    out: (t: string) => (out += t),
    err: (t: string) => (out += t),
  };
  if (typeof line === 'string' && lab.devices[device].kind === 'computer') {
    const [tool, ...args] = line.split(' ');
    if (tool === 'reach')
      return ['', reach(lab, device, readAddress(args[0])!).how === 'ok' ? 0 : 1];
    const code =
      tool === 'ping'
        ? pingText(lab, device, args, io)
        : tool === 'ip'
          ? hostIp(lab, device, args, io)
          : tracerouteText(lab, device, [args.at(-1)!], io);
    return [out, code];
  }
  openConsole(device);
  let code = 0;
  for (const one of [line].flat()) code = consoleLine(one, io) || code;
  return [out, code];
}

/** Different on purpose. */
const ON_PURPOSE = [
  // For one address without a route FRR prints nothing at all. Cisco says this, and it helps more.
  'routes by hand 14',
  // In the real lab a cable is not dark at once when the other side is switched off.
  'routes by hand 34',
  // Two ways cost the same. FRR takes the one that it heard of first, and that is luck.
  'ospf 9',
  'ospf 17',
  // S or O first: the real one shows what came last.
  'islands 1 28',
  // The native vlan is not on the list of allowed ones. Open vSwitch lets it through, and Cisco does not.
  ...[12, 20, 41, 42].map((i) => `vlans 3 ${i}`),
];
/** The real answers have clocks and counters in them, and columns that we leave out. */
function tidy(line: string | string[], text: string): string {
  const rows = text
    // FRR writes the name of a neighbour next to its address, and then the line is too long for it.
    .replace(/^\w+\((\d[\d.]+)\)/gm, '$1')
    .replace(/(\d)\(\w+\)(\n {40,})?/g, '$1 ')
    .split('\n')
    .map((row) => row.trimEnd());
  if (
    /route$|route (ospf|static|bgp|connected)$/.test(String(line)) &&
    !String(line).startsWith('ip')
  )
    return rows
      .filter((row) => /^[CSOB][ >][ *] /.test(row) || /^%/.test(row))
      .map((row) => row.replace(/, weight 1/, '').replace(/, \d\d:\d\d:\d\d$/, ''))
      .join('\n');
  if (/ip ro(ute)? \d/.test(String(line)))
    return rows
      .filter((row) => row && !/Last update/.test(row))
      .map((row) => row.replace(/, weight 1/, '').replace(/^ +/, '  '))
      .join('\n');
  if (/ospf neighbor/.test(String(line)))
    return rows
      .filter((row) => /^\d/.test(row))
      .map((row) => row.split(/\s+/))
      .map((c) =>
        [
          c[0],
          c[2].split('/')[0],
          ...c.filter((one) => /^\d+\.\d+\.\d+\.\d+$|^\w+:\d/.test(one)).slice(1),
        ].join(' '),
      )
      .sort()
      .join('\n');
  if (/bgp summary/.test(String(line)))
    return rows
      .filter((row) => /^(\d+\.\S+ |%|Total)/.test(row))
      .map((row) =>
        row
          .replace(/ N\/A$/, '')
          .replace(/(Active|Idle|Connect)( \(Admin\))?/, 'down')
          .split(/\s+/),
      )
      .map((c) => (/^\d/.test(c[0]) ? [c[0], c[2], ...c.slice(-2)].join(' ') : c.join(' ')))
      .join('\n');
  if (/show (ip bgp|bgp ipv4 unicast)$/.test(String(line))) {
    let last = '';
    return (
      rows
        .filter(
          (row) => /^[ *][ >=]|^No BGP|^%/.test(row) && !/Network|internal|[Cc]odes/.test(row),
        )
        .filter((row) => /\d+\.\d+|^No|^%/.test(row))
        .map((row) => {
          if (!/^[ *]/.test(row)) return row;
          const c = row.slice(3).trim().split(/\s+/);
          const net = c[0].includes('/') ? (last = c.shift()!) : last;
          const way = c.shift();
          // Metric, preference and weight come before the path. A path only has numbers of companies.
          return `${row.slice(0, 2)} ${net} ${way} ${c.filter((one) => /^64\d\d\d$|^i$/.test(one)).join(' ')}`;
        })
        // Several ways to one network: the real one shows the newest first.
        .sort()
        .join('\n')
    );
  }
  if (/^ping/.test(String(line)))
    return rows
      .filter((row) => row && !/^rtt|^---/.test(row))
      .map((row) =>
        row
          .replace(/time=.*/, '')
          .replace(/, time \d+ms/, '')
          .trim(),
      )
      .join('\n');
  if (/^traceroute/.test(String(line)))
    return (
      rows
        .filter((row) => /^ ?\d/.test(row))
        .slice(0, 5)
        .map((row) =>
          row
            .replace(/\s+[\d.]+ ms(  [\d.]+ ms)*/, '')
            .replace(/^( *\d+) .* !H.*/, '$1  *')
            .replace(/( ms)?( !N)+.*/, ' !')
            .replace(/(\*\s*)+$/, '*')
            .trim(),
        )
        // After the last one that answers, nothing more follows.
        .join('\n')
        .replace(/(\n\d+ +\*)+$/, '\n...')
    );
  return rows
    .join('\n')
    .replace(/ uid 0/, '')
    .trim();
}

for (const lab of labs as any[])
  describe(lab.name, () => {
    it('gives the same answers as a real one', () => {
      setState({ names: {} });
      const ours = build(lab);
      state.lab = ours;
      const wrong: unknown[] = [];
      lab.lines.forEach(([device, line]: [string, string | string[]], i: number) => {
        const [text, code] = run(ours, device, line);
        const [realText, realCode] = (answers as any)[lab.name][i];
        const [a, b] = [tidy(line, text), tidy(line, realText)];
        if (ON_PURPOSE.includes(`${lab.name} ${i}`)) return;
        // vtysh gives back 0 for a mistake in the settings, so there only the words count.
        const sameCode = Array.isArray(line) || (code === 0) === (realCode === 0);
        if (a !== b || !sameCode)
          wrong.push({ i, device, line, ours: [a, code], real: [b, realCode] });
      });
      if (process.env.SHOW && wrong.length)
        console.log(JSON.stringify(wrong, null, 1).replace(/\\n/g, '\n     '));
      expect(wrong.map((one) => JSON.stringify(one))).toEqual([]);
    });
  });
