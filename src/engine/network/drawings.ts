/** What each command does, in one sentence and one picture. */
import { bashDrawings } from '../bash/drawings';
import { cards, flow, node, page, paper, row, rowsOf } from '../draw';
import { arrow, b } from '../show';
import { state } from '../state';
import type { Draw } from '../../types';

const has = (args: string[], ...names: string[]) => args.some((arg) => names.includes(arg));
const some = (text = '', most = 4) => page(rowsOf(text), undefined, most);
const last = (args: string[]) => args.at(-1) || '';
const plain = (args: string[]) => args.filter((arg) => arg[0] !== '-');
const good = (text: string, ...stops: string[]): [string, string] => [text, flow(...stops)];

export const networkDrawings: Record<string, Draw> = {
  $ip({ args, text }) {
    const [what = '', does = ''] = plain(args);
    if (/^l/.test(what)) {
      if (does === 'set')
        return [
          `Switches ${b(plain(args).find((one) => /\d/.test(one)) || '')} <b>${has(args, 'up') ? 'on' : 'off'}</b>.`,
          row(node(has(args, 'up') ? 'on' : 'off', has(args, 'up') ? 'here arrives' : 'stopped')),
        ];
      if (does === 'add')
        return good(
          'Makes a second door on the same cable, for <b>one vlan</b> only.',
          'the cable',
          plain(args).find((one) => /\.\d+$/.test(one)) || '',
        );
      return [
        'Shows the <b>sockets</b> of this computer, and if there is anybody at the other end of the cable.',
        some(text),
      ];
    }
    if (/^a/.test(what))
      return does === 'add' || does === 'del'
        ? [
            does === 'add' ? 'Gives this socket an <b>address</b>.' : 'Takes the address away.',
            flow(plain(args).find((one) => one.includes('/')) || '', plain(args).at(-1) || ''),
          ]
        : ['Shows which <b>addresses</b> this computer has.', some(text)];
    if (/^n/.test(what))
      return [
        'Shows which <b>hardware address</b> belongs to which IP address, on this cable.',
        some(text),
      ];
    if (does === 'get') return ['Asks: which way would you take?', some(text)];
    return /^(add|del|replace)/.test(does)
      ? good('Changes the list of ways.', plain(args)[2] || '', args[args.indexOf('via') + 1] || '')
      : ['Shows <b>which way</b> packets go. The most exact line wins.', some(text)];
  },
  // sudo is only the way in. The command behind it is what matters.
  $sudo: ({ args, ...rest }, data) =>
    (networkDrawings[`$${args[0]}`] || bashDrawings[`$${args[0]}`])?.(
      { ...rest, args: args.slice(1), name: args[0] },
      data,
    ),
  $ping: ({ args, text = '' }) =>
    / 0% packet loss/.test(text)
      ? good(
          `${b(state.pinged?.name || last(args))} answers.`,
          'you',
          state.pinged?.name || '',
          'you',
        )
      : [
          `No answer from ${b(state.pinged?.name || last(args))}.`,
          row(node('you'), arrow, node('?', 'shake')),
        ],
  $traceroute: () => [
    'Shows <b>every router</b> on the way, one after the other.',
    flow(
      'you',
      ...(state.traced?.hops || []).slice(0, 4),
      state.traced?.ok ? state.traced.name : '?',
    ),
  ],
  $nc: () => {
    const { how = 'open', port = '', udp } = state.knocked || {};
    return [
      how === 'open'
        ? `Port ${b(String(port))} is <b>open</b>.${udp ? ' At least, nobody said no.' : ''}`
        : how === 'refused'
          ? `Port ${b(String(port))} is <b>closed</b>. The computer is there, and it says so.`
          : `<b>Silence</b>. Something threw the packet away.`,
      row(
        node('SYN'),
        arrow,
        node(
          how === 'open' ? 'SYN, ACK' : how === 'refused' ? 'RST' : '...',
          how === 'open' ? 'here arrives' : 'shake',
        ),
      ),
    ];
  },
  $ss: ({ args, text }) => [
    has(args, '-tln', '-tlnp', '-lnt', '-tulpn', '-uln')
      ? 'Shows the doors that are <b>open</b> on this computer.'
      : 'Shows the conversations that are <b>going on</b> right now.',
    some(text),
  ],
  $tcpdump: ({ text }) => [
    'Listens on the cable, and shows <b>every packet</b> that goes past.',
    some(text),
  ],
  $dig: ({ args, text = '' }) => [
    `Asks the phone book of the internet for ${b(state.asked?.name || last(args))}.`,
    state.asked?.found?.length ? flow(state.asked.name, state.asked.found[0]) : some(text),
  ],
  $curl: ({ args }) => {
    const { how, name, problem } = state.fetched || {};
    return [
      how !== 'open'
        ? 'There is no answer.'
        : problem && !has(args, '-k')
          ? 'Stops, because it is not sure <b>who that is</b>.'
          : `Fetches a page from ${b(name || '')}.`,
      how === 'open' && !(problem && !has(args, '-k'))
        ? flow('you', name, 'the page')
        : row(node('you'), arrow, node('?', 'shake')),
    ];
  },
  $ssh: ({ args }) => good('Opens the console of another device.', 'you', plain(args)[0] || ''),
  $openssl: ({ text }) => [
    'Looks at the <b>certificate</b>: who is it for, who signed it, and until when.',
    some(text),
  ],
  $certbot: ({ text }) => [
    has([...(text || '').split(' ')], 'Congratulations,') || /Congrat/.test(text || '')
      ? 'Gets a <b>new certificate</b>, for ninety days.'
      : 'Shows your certificates.',
    some(text),
  ],
  $wg: ({ args, text }) =>
    args[0] === 'genkey'
      ? good('Makes a <b>secret key</b>.', 'dice', 'secret')
      : args[0] === 'pubkey'
        ? good(
            'Works out the <b>public key</b> that belongs to it. Nobody can go the other way.',
            'secret',
            'public',
          )
        : [
            'Shows the tunnel. <b>latest handshake</b> means that both sides have talked.',
            some(text),
          ],
  '$wg-quick': ({ args }) =>
    args[0] === 'up'
      ? good('Opens the <b>tunnel</b>. What goes in is locked.', 'you', 'wg0', 'the other end')
      : ['Closes the tunnel.', row(node('wg0', 'stopped'))],
  $iw: ({ text }) => [
    'Listens to the air: which Wi-Fi is there, on which <b>channel</b>, and how loud.',
    some(text),
  ],
  $nginx: () => [
    'Reads the settings without using them, and says if there is a mistake.',
    row(paper('nginx.conf', 'arrives')),
  ],

  /* ---------- on a switch or a router ---------- */

  '$> enable': () =>
    good('Now you may change things. The <b>&gt;</b> became a <b>#</b>.', '>', '#'),
  '$> configure terminal': () =>
    good('Goes to the <b>settings</b>. What you type now works at once.', '#', '(config)#'),
  '$> interface': ({ args }) =>
    good('You are working on <b>one port</b> now.', '(config)#', args.slice(1).join(' ')),
  '$> interface range': ({ args }) =>
    good('You are working on <b>several ports</b> at once.', '(config)#', args.slice(2).join(' ')),
  '$> description': ({ args }) => [
    'Writes down what is behind this port. It changes nothing, and it helps everybody.',
    row(node(args.slice(1).join(' '), 'here arrives')),
  ],
  '$> shutdown': () => ['Switches it <b>off</b>.', row(node('off', 'stopped'))],
  '$> no shutdown': () => ['Switches it <b>on</b>.', row(node('on', 'here arrives'))],
  '$> show interfaces status': ({ text }) => [
    'Shows <b>every port</b>: its name, if something is there, and its vlan.',
    some(text),
  ],
  '$> show mac address-table': ({ text }) => [
    'Shows who is behind which port. The switch <b>learned</b> it from their packets.',
    some(text?.split('-----\n').pop()),
  ],
  '$> show vlan brief': ({ text }) => ['Shows the vlans, and the ports in them.', some(text)],
  '$> show interfaces trunk': ({ text }) => [
    'Shows the cables that carry <b>many vlans</b>.',
    some(text),
  ],
  '$> show spanning-tree': ({ text }) => [
    'Shows who is the root, and which way is <b>closed</b>.',
    page(
      rowsOf(text).filter((line) => /root|BLK|FWD|No span/.test(line)),
      (line) => /BLK/.test(line),
    ),
  ],
  '$> show cdp neighbors': ({ text }) => [
    'Shows which device is at the other end of each cable.',
    some(text),
  ],
  '$> show running-config': ({ text }) => ['Shows all settings, as they are now.', some(text)],
  '$> show running-config interface': ({ text }) => ['Shows the settings of one port.', some(text)],
  '$> vlan': ({ args }) => [
    'Makes a vlan: a network of its own, on the same switch.',
    row(node(`vlan ${args[1] || ''}`, 'here arrives')),
  ],
  '$> name': ({ args }) => [
    'Gives it a name, so that people know what it is for.',
    row(node(args[1] || '', 'here arrives')),
  ],
  '$> switchport access vlan': ({ args }) =>
    good('Puts this port into <b>one vlan</b>.', 'this port', `vlan ${last(args)}`),
  '$> switchport mode access': () =>
    good('For <b>one device</b>, in one vlan.', 'one device', 'one vlan'),
  '$> switchport mode trunk': () => [
    'For a cable to <b>another switch</b>. Every packet gets a label with its vlan.',
    cards(['10', '20', '30']),
  ],
  '$> switchport trunk allowed vlan': ({ args }) => [
    'Only these vlans may use this cable.',
    cards(last(args).split(',')),
  ],
  '$> switchport trunk allowed vlan add': ({ args }) => [
    'These vlans may use this cable as well.',
    cards(last(args).split(',')),
  ],
  '$> spanning-tree vlan': () => [
    'Looks for circles, and <b>closes one way</b> in each of them.',
    row(node('open'), node('open'), node('closed', 'stopped')),
  ],
  '$> no spanning-tree vlan': () => [
    'Does not look for circles any more. That is <b>dangerous</b>.',
    row(node('no protection', 'shake')),
  ],
  '$> spanning-tree vlan root primary': () => [
    'Makes <b>this</b> switch the root: the middle of the network.',
    row(node('root', 'here arrives')),
  ],
  '$> write memory': () =>
    good('Without this, everything is gone after a power cut.', 'now', 'kept'),
  '$> write': () => good('Without this, everything is gone after a power cut.', 'now', 'kept'),
  '$> copy running-config startup-config': () =>
    good('Without this, everything is gone after a power cut.', 'now', 'kept'),
  '$> show ip route': ({ text }) => [
    'Shows every network that it knows. <b>C</b> is its own cable, <b>S</b> was typed in, <b>O</b> and <b>B</b> were told.',
    page(
      rowsOf(text).filter((line) => /^[CSOB][ >]/.test(line)),
      undefined,
      4,
    ),
  ],
  '$> show ip ospf neighbor': ({ text }) => [
    'Shows the routers that it <b>talks to</b>.',
    some(text),
  ],
  '$> ip route': ({ args }) => good('Types in a way <b>by hand</b>.', args[2] || '', last(args)),
  '$> no ip route': ({ args }) => [
    'Takes that way out of the list.',
    row(node(args[3] || '', 'stopped')),
  ],
  '$> router ospf': () => [
    'Routers tell each other what they know, and work out the <b>cheapest</b> way.',
    row(node('router'), arrow, node('router'), arrow, node('router')),
  ],
  '$> network area': ({ args }) => [
    'Uses OSPF on every port with such an address.',
    row(node(args[1] || '', 'here arrives')),
  ],
  '$> no network area': ({ args }) => [
    'Does not use OSPF there any more.',
    row(node(args[2] || '', 'stopped')),
  ],
  '$> no network': ({ args }) => [
    'Does not tell the world about it any more.',
    row(node(args[2] || '', 'stopped')),
  ],
  '$> router bgp': ({ args }) => [
    'Talks to <b>other companies</b>. Every one of them has a number.',
    row(node(`AS ${last(args)}`, 'here arrives')),
  ],
  '$> neighbor remote-as': ({ args }) =>
    good(
      'Expects this neighbour, with <b>exactly</b> this number.',
      args[1] || '',
      `AS ${last(args)}`,
    ),
  '$> network': ({ args }) =>
    good('Tells the world: <b>this network is here</b>.', last(args), 'the internet'),
  '$> show bgp summary': ({ text }) => [
    'Shows who it talks to. A number on the right is good, and a word like <b>Active</b> is not.',
    some(text),
  ],
  '$> show ip bgp': ({ text }) => [
    'Shows <b>all ways</b> that others told us. The &gt; is the one that it uses.',
    page(
      rowsOf(text).filter((line) => /^[ *]/.test(line)),
      undefined,
      4,
    ),
  ],
  '$> show bgp ipv4 unicast': ({ text }) => [
    'Shows <b>all ways</b> that others told us. The &gt; is the one that it uses.',
    page(
      rowsOf(text).filter((line) => /^[ *]/.test(line)),
      undefined,
      4,
    ),
  ],
  '$> show interface brief': ({ text }) => ['Shows every port, and if it is up.', some(text)],
  '$> ip address': ({ args }) => good('Gives this port an address.', last(args), 'this port'),
  '$> ipv6 address': ({ args }) =>
    good('Gives this port an IPv6 address.', last(args), 'this port'),
  '$> ipv6 route': ({ args }) => good('Types in a way for IPv6.', args[2] || '', last(args)),
  '$> show ipv6 route': ({ text }) => ['Shows the ways for IPv6.', some(text)],
  '$> default-information originate': () =>
    good(
      'Tells the other routers that <b>this one</b> knows the way out.',
      'the others',
      'this router',
      'the internet',
    ),
  '$> address-family ipv4 unicast': () => ['Settings for IPv4.', row(node('IPv4', 'here'))],
  '$> end': () => good('Back to the top.', 'settings', '#'),
  '$> exit': () => ['One step back.', row(node('exit', 'here'))],
};
