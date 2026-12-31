/** What the commands of The City Goes Dark do. See engine/draw.ts. */
import { flow, node, page, row, rowsOf, shut, word } from '../../engine/draw';
import { arrow, b } from '../../engine/show';
import { state } from '../../engine/state';
import { escapeHtml } from '../../engine/text';
import type { Draw } from '../../types';

/** Which street an address is on, and which house it is. */
export function address(ip: string): string {
  const [numbers, bits = '24'] = ip.split('/');
  const parts = numbers.split('.');
  if (+bits % 8) {
    // The line between street and house runs through the middle of a number, so show the street itself.
    const size = 2 ** (32 - +bits);
    const all = parts.reduce((sum, part) => sum * 256 + +part, 0);
    const first = Math.floor(all / size) * size;
    const street = [24, 16, 8, 0].map((shift) => Math.floor(first / 2 ** shift) % 256).join('.');
    return row(
      `<span class="named">${node(`${street}/${bits}`, 'here')}<small>the network</small></span>`,
      `<span class="named">${node(numbers, 'arrives')}<small>this device</small></span>`,
    );
  }
  const fixed = +bits / 8;
  return row(
    `<span class="named">${node(parts.slice(0, fixed).join('.'), 'here')}<small>the network</small></span>`,
    `<span class="named">${node(parts.slice(fixed).join('.'), 'arrives')}<small>this device</small></span>`,
  );
}
/** "default via 10.0.0.1 dev eth0" as [where to, by way of]. */
export const routes = (text: string): [string, string][] =>
  rowsOf(text).map((line) => {
    const [to] = line.split(' ');
    return [to === 'default' ? 'everything else' : to, line.match(/via (\S+)/)?.[1] || 'directly'];
  });
export const directions = (text: string, hit = '') =>
  routes(text)
    .slice(0, 4)
    .map(([to, via], i) =>
      row(node(to, hit && to === hit ? 'here' : ''), arrow, node(via, 'arrives', i)),
    )
    .join('');

export const drawings: Record<string, Draw> = {
  $ip({ args, text = '' }) {
    if (/^a/.test(args[0]) && args[1] === 'add')
      return [`Gives this computer the address ${b(args[2])}.`, address(args[2])];
    if (/^a/.test(args[0])) {
      const mine = text.match(/eth0\s+inet (\S+)/)?.[1];
      return mine
        ? [
            `Shows the addresses of <b>this</b> computer. The real one is ${b(mine)}.`,
            address(mine),
          ]
        : undefined;
    }
    if (/^r/.test(args[0]) && args[1] && args[1] !== 'show')
      return [
        `Changes the directions: for ${b(args[2])}, go by way of ${b(args[4])}.`,
        flow(state.host === 'desk' ? 'you' : 'this router', args[4], args[2]),
      ];
    if (/^r/.test(args[0]))
      return [
        'Shows the <b>directions</b> that this device follows, one for each network.',
        directions(text),
      ];
  },

  $ping({ args }) {
    const { ok, ip } = state.reply || {};
    const name = word(args);
    return [
      ok
        ? `Asks ${b(name)}${name === ip ? '' : ` (${escapeHtml(ip)})`} three times: are you there? <b>It answers.</b>`
        : `Asks ${b(name)} three times: are you there? <b>Nothing comes back.</b>`,
      row(node('you'), arrow, ok ? '' : shut, node(name, ok ? 'here arrives' : 'stopped')),
    ];
  },

  $traceroute({ text = '' }) {
    const stops = rowsOf(text)
      .slice(1)
      .map((line) => line.trim().split(/\s+/)[1]);
    const seen = stops.filter((stop) => stop !== '*');
    return [
      `Shows every router on the way. ${stops.length > seen.length ? 'After the last one that answers, there is <b>nobody</b>.' : 'All of them answer.'}`,
      row(
        [node('you'), ...seen.map((stop, i) => node(stop, 'arrives', i))].join(arrow),
        ...(stops.length > seen.length ? [arrow, node('* * *', 'shake')] : []),
      ),
    ];
  },

  $ssh: ({ args, text = '' }) => [
    `Signs you in on ${b(word(args))}. From now on, your keyboard works <b>there</b>.`,
    flow('your keyboard', text.match(/Welcome to (\S+)\./)?.[1] || word(args)),
  ],

  $exit: () => [
    'Signs you out. You are back at your own desk.',
    flow('the other computer', 'your desk'),
  ],

  $nslookup({ args }) {
    const { srv, ip } = state.reply || {};
    return [
      `Asks the DNS server ${b(srv)}: what is the number of ${b(args[0])}?`,
      flow(args[0], srv, ip),
    ];
  },

  $cat: ({ args, text }) => [`Opens ${b(args[0])} and shows every line.`, page(rowsOf(text))],

  $echo({ args }) {
    const line = args.join(' ');
    return /nameserver/.test(line)
      ? [
          'Writes a new DNS server into the file. From now on, this computer asks <b>that one</b>.',
          flow('/etc/resolv.conf', line),
        ]
      : undefined;
  },

  $ss: ({ text }) => [
    'Shows every <b>port</b> where a program is waiting. Each one is a door.',
    row(
      ...rowsOf(text)
        .slice(1)
        .map((line, i) => {
          const [, port, name = ''] = line.split(/\s+/);
          return `<span class="named"><span class="door open"></span>${node(port, 'arrives', i)}<small>${escapeHtml(name)}</small></span>`;
        }),
    ),
  ],

  $ufw({ args }) {
    const [what, port] = args;
    if (what === 'enable')
      return [
        'Switches the firewall <b>on</b>. Only now do your rules count.',
        Object.entries(state.world.rules || {})
          .map(([n, rule]) =>
            row(
              node('outside'),
              arrow,
              rule === 'DENY' ? shut : '',
              node(`port ${n}`, rule === 'DENY' ? 'stopped' : 'here'),
            ),
          )
          .join(''),
      ];
    if (what !== 'allow' && what !== 'deny') return;
    return [
      what === 'allow'
        ? `Writes a rule: people may come in through port ${b(port)}.`
        : `Writes a rule: <b>nobody</b> may come in through port ${b(port)}.`,
      row(
        node('outside'),
        arrow,
        what === 'deny' ? shut : '',
        node(`port ${port}`, what === 'deny' ? 'stopped' : 'here'),
      ),
    ];
  },
};
