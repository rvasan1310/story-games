/** Ten Thousand Phones: part 2 of the networking game. */
import { say, tip } from '../../engine/print';
import { completePath, prompt, runShell, shellState, visibleFiles } from '../../engine/shell';
import { state } from '../../engine/state';
import type { Game, Task } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { commands } from './commands';
import { review } from './review';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

const game: Game = {
  id: 'net2',
  partOf: 'net',
  song: 'net',
  mode: 'line',
  title: 'Ten Thousand Phones',
  topic: 'Networking, part 2',
  pitch:
    'A festival on an island, and the network keeps running out of numbers. Learn DHCP, subnets, NAT and how to listen to traffic.',
  blurb: 'Give out addresses, cut a network into pieces, and find the box that is telling lies.',
  meter: 'Battery',
  sheetTitle: 'Networking you know, part 2',
  counted: 'ideas learned',
  theme: () => 'lagoon',
  realNote:
    'These are real Linux commands, with shorter answers. Only <code>plan</code> was made for this story. On a real computer, most of them need admin rights.',
  outOfMeter: [
    'Flat battery',
    'The headset beeps three times, and then there is only the wind. On the other side of the island, nine hundred people look at their phones, and then, slowly, at each other.',
  ],
  lowMeter: 'Your headset beeps. The battery is nearly empty.',
  shareQuestion: 'Nine hundred phones, and one address. Do you know how that works?',
  glossary,
  concepts: [
    'DHCP',
    '169.254',
    'lease',
    'dhcp-range',
    'dhclient',
    '/22 or /26',
    'broadcast',
    'private address',
    'public address',
    'NAT',
    'MASQUERADE',
    'Discover, Offer, Request, Ack',
    'bottom to top',
    'ip route replace',
    'tcpdump',
    'conntrack -L',
    'bridge fdb show',
    'ip link set',
  ],
  review,
  chapters,
  poster,
  crop: '540 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  words,
  wordsAt,
  showsCommands: true,
  drawings,
  forget: { 1: ['honest'], 2: ['wall'], 3: ['boy'], 4: ['dumplings'] },
  newState: (c) => ({
    ...shellState({ d: { [c.cwd[0]]: { d: c.files() } } }, c.cwd, 'island'),
    net: c.net(),
    ...c.setup?.(),
  }),
  commands,
  onForbidden: () => say('You think better of it. There are ten thousand people on this island.'),
  prompt,
  complete: completePath,
  extraChips: visibleFiles,
  currentGoal: () => [state.task?.goal || '', ''],
  showHint() {
    const task: Task = state.task;
    tip('Hint: ' + (task.hintText ? task.hintText() : `type <code>${task.hint}</code>`));
  },
  run: runShell,
};
export default game;
