/** Friendly words for errors from the network. */
import { state } from '../state';
import { nextWords } from './console';
import type { Lab } from './lab';

const says: [RegExp, string][] = [
  [
    /Operation not permitted|permission to capture/,
    'Changing the network needs admin rights: put <code>sudo</code> in front.',
  ],
  [
    /Destination Host Unreachable/,
    'It got as far as the right street, and nobody opened the door there. The cable, the vlan or the address could be wrong.',
  ],
  [
    /Destination Net Unreachable/,
    'A router on the way does not know this network. <code>traceroute</code> shows which one.',
  ],
  [
    /Network is unreachable/,
    'This computer does not know any way to go there. Look at <code>ip addr</code> and <code>ip route</code>.',
  ],
  [/Connection refused/, 'Somebody is there, and says no: nothing listens on that port.'],
  [/timed out/, 'Silence. Either nobody is there, or a firewall throws it away without a word.'],
  [
    /Nexthop has invalid gateway/,
    'A gateway has to be on your own street. Compare it with <code>ip addr</code>.',
  ],
  [
    /any valid prefix is expected/,
    'That is not an address. It needs four numbers up to 255, and a length: <code>10.0.0.5/24</code>',
  ],
  [/certificate has expired/, 'The certificate is too old, so nobody can be sure who that is.'],
  [/no alternative certificate/, 'The certificate is real, but it belongs to another name.'],
  [/Bad VLAN/, 'Vlans go from 1 to 4094, with commas and no spaces: <code>10,20,30</code>'],
  [
    /Refusing to remove/,
    'It has to be written exactly like the line that is there. Look with <code>show ip route static</code>.',
  ],
  [
    /BGP is already running/,
    'This router has its own number already. <code>show running-config</code> shows it.',
  ],
];
export const networkHelp = (err: string) => says.find(([pattern]) => pattern.test(err))?.[1];

/** Somebody typed a word that this console does not know, or not here. */
export function consoleHelp(): string {
  const { words, bad, short, mode } = state.notUnderstood;
  const lab = state.lab as Lab;
  const me = lab.devices[state.console.device];
  const typed = words.slice(0, short ? words.length : bad).join(' ');
  const next = nextWords(me, mode, typed ? typed + ' ' : '')
    .map(([word]) => word)
    .filter((word) => word !== '<cr>')
    .slice(0, 6);
  if (short && next.length)
    return `There is something missing. What comes next: <b>${next.join(', ').replace(/</g, '&lt;')}</b>`;
  const first = words[0]?.toLowerCase();
  if (mode === 'user' && /^(conf|show|copy|write)/.test(first))
    return 'You may only look a little here. <code>enable</code> lets you do more.';
  if (
    mode === 'exec' &&
    /^(interface|vlan|router|ip|no|network|hostname|spanning-tree)/.test(first)
  )
    return 'To change something, go to the settings first: <code>configure terminal</code>';
  if (mode !== 'exec' && mode !== 'user' && /^(show|sh|ping|write|copy|wr)$/.test(first))
    return 'That belongs one level higher. <code>end</code> brings you there, or put <code>do</code> in front.';
  if (/^(ls|cat|cd|sudo|ip|nano|dig|curl)$/.test(first) && mode === 'exec')
    return 'This is not Linux any more. <code>exit</code> brings you back to your computer.';
  return `A question mark shows what you can type: <code>${typed ? typed.replace(/</g, '&lt;') + ' ' : ''}?</code>`;
}
