/** What the commands of the festival do. See engine/draw.ts. */
import { common, flow, node, page, row, rowsOf, shut, word } from '../../engine/draw';
import { arrow, b } from '../../engine/show';
import type { Draw } from '../../types';
import { address, directions } from '../networking/drawings';

const field = (text: string, name: string) =>
  text.match(new RegExp(`${name}:\\s+(\\S+)`))?.[1] || '';

export const drawings: Record<string, Draw> = {
  ...common,
  $ip({ args, text = '' }) {
    const what = args[0] || '';
    if (/^a/.test(what)) {
      const mine = text.match(/eth0\s+inet (\S+)/)?.[1];
      return mine
        ? [`Shows the addresses of <b>this</b> device. The real one is ${b(mine)}.`, address(mine)]
        : undefined;
    }
    if (/^l/.test(what)) {
      if (args[1] === 'set')
        return [
          `Switches one socket ${b(args.at(-1) || '')}: ${b(args[2])}. It is like pulling the cable.`,
          row(
            node(args[2]),
            arrow,
            args.includes('down') ? shut : '',
            node('the network', args.includes('down') ? 'stopped' : 'here'),
          ),
        ];
      return [
        'Asks if the <b>cable</b> is in, and if there is something at the other end.',
        page(rowsOf(text)),
      ];
    }
    if (/^n/.test(what))
      return [
        'Shows who is near: each <b>IP address</b>, and the <b>hardware</b> behind it.',
        page(rowsOf(text)),
      ];
    if (/^r/.test(what) && args[1] && args[1] !== 'show')
      return [
        `Changes the directions: for ${b(args[2] === 'default' ? 'everything else' : args[2])}, go by way of ${b(args[4])}.`,
        flow('this device', args[4], args[2] === 'default' ? 'the internet' : args[2]),
      ];
    if (/^r/.test(what))
      return [
        'Shows the <b>directions</b> that this device follows, one for each network.',
        directions(text),
      ];
  },

  $dhclient: ({ text = '' }) => [
    'Asks for an address, in four short messages.',
    row(
      ['Discover', 'Offer', 'Request', 'Ack']
        .map((step, i) => node(step, 'arrives', i))
        .join(arrow),
    ) + row(node(text.match(/bound to (\S+)/)?.[1] || '', 'here')),
  ],

  $ipcalc: ({ args, text = '' }) => [
    `Works out how big ${b(word(args))} is: room for ${b(field(text, 'Hosts/Net'))} devices.`,
    row(
      node(field(text, 'HostMin'), 'here'),
      '<small>to</small>',
      node(field(text, 'HostMax'), 'here arrives'),
    ),
  ],

  $plan: ({ args, text = '' }) => [
    `Writes ${b(args[1])} into the plan, for ${b(args[0])}.`,
    row(
      node(args[0]),
      arrow,
      node(args[1], 'here arrives'),
      `<small>${text.replace(/^.*?, /, '')}</small>`,
    ),
  ],

  $curl: ({ args, text = '' }) => [
    `Asks a web page on the internet: which address do you see? It says ${b(text.trim())}.`,
    flow('you', 'the router', word(args)),
  ],

  $iptables({ args, text }) {
    if (args.includes('-A')) {
      const from = args[args.indexOf('-s') + 1];
      return [
        `Adds a rule: everybody in ${b(from)} goes out with the <b>router's</b> address.`,
        flow(from, 'the router', 'the internet'),
      ];
    }
    return ['Shows for which networks the router lends out its own address.', page(rowsOf(text))];
  },

  $tcpdump({ args, text = '' }) {
    const rows = rowsOf(text)
      .map((line) => line.match(/IP (\S+) > (\S+): (.*)/))
      .filter(Boolean) as RegExpMatchArray[];
    const only = args.includes('port')
      ? `, but only port ${b(args[args.indexOf('port') + 1])}`
      : '';
    return [
      `Shows the messages that go past${only}: from whom, and to whom.`,
      page(
        rows.map(([, from, , what]) => `${from.replace(/\.\d+$/, '')}: ${what}`),
        (line) => /Offer/.test(line),
      ),
    ];
  },

  $ping({ args, text = '' }) {
    const ok = /[1-9] received/.test(text);
    return [
      `Asks ${b(word(args))}: are you there? <b>${ok ? 'It answers.' : 'Nothing comes back.'}</b>`,
      row(node('you'), arrow, ok ? '' : shut, node(word(args), ok ? 'here arrives' : 'stopped')),
    ];
  },
};
