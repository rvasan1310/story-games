/** Ten Thousand Phones: part 2 of the networking story. */
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { file } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { readNetwork, toNumber } from './addresses';
import {
  COMPLAINT,
  CONVERSATIONS,
  DEVICES,
  LEASES,
  OLD_CONFIG,
  PACKETS,
  ROGUE,
  ROGUE_MAC,
} from './captures';
import { GROUPS, INTERNET, OUTSIDE, readDhcp } from './commands';

const dez = speaker('DEZ', 200);
const imke = speaker('IMKE', 310);
const noor = speaker('NOOR', 260);

export const glossary: Record<string, string> = {
  DHCP: 'hands out addresses, so nobody has to type them in',
  '169.254': 'an address a device makes up when nobody gives it one',
  lease: 'how long a device may keep its address',
  'dhcp-range': 'the first and last address that DHCP may give away',
  dhclient: 'asks DHCP for an address again',
  ipcalc: 'shows where a network begins, where it ends and how many fit',
  '/22 or /26': 'a smaller number after the slash means a bigger network',
  broadcast: 'the last address of a network. It means "everybody here"',
  'private address': '10.x, 172.16 to 31.x and 192.168.x. Only used on the inside',
  'public address': 'the one the rest of the world sees',
  NAT: 'lets many private addresses share one public address',
  MASQUERADE: 'the rule that switches NAT on for a network',
  'conntrack -L': 'lists who is really behind each outside port',
  tcpdump: 'shows the traffic as it goes past',
  'Discover, Offer, Request, Ack': 'the four steps of getting an address',
  'ip neigh': 'shows the hardware address behind an IP address',
  'bridge fdb show': 'shows which socket a hardware address is plugged in to',
  'ip link set': 'switches one socket on or off',
  'bottom to top': 'check the cable, then the address, the gateway, the outside, the name',
  'ip route replace': 'changes your gateway',
};

/** A file that belongs to the player, so they can write over it. */
const mine = (text: string) => file(text, 'you');
const pinged = (target: string, ok: boolean) => (a: any) =>
  a.name === 'ping' && state.pinged?.target === target && state.pinged.ok === ok;
const home = {
  address: '10.20.4.10/26',
  street: '10.20.4.0/26',
  gateway: '10.20.4.1',
  goodGateway: '10.20.4.1',
};

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'No more numbers',
    line: 'A festival, an island and a long queue at the gate. Every phone has signal, and nobody is online.',
    look: 'lagoon',
    room: 'gate',
    teach: ['DHCP', '169.254', 'dhcp-range', 'lease', 'dhclient'],
    cwd: ['gate'],
    know: ['ls', 'cat', 'ip addr'],
    files: () => ({
      'dhcp.conf': mine(OLD_CONFIG),
      'leases.txt': file(LEASES, 'router'),
    }),
    net: () => ({
      address: '169.254.31.7/16',
      street: '169.254.0.0/16',
      gateway: '192.168.1.1',
      goodGateway: '192.168.1.1',
    }),
    intro() {
      say(
        'Three months after the night the city went dark, you get a day by the sea. Harbor Island, a music festival, ten thousand people. Dez got you the tickets.',
        'Then Dez got you a headset.',
      );
      dez(
        'It is only for an hour. The ticket scanners have stopped working, and there is a queue back to the ferry.',
      );
      imke('I am Imke, this is my festival. The scanners say "connected". They are lying.');
      tip('You have a scanner in your hand. Start with yourself, as always: <code>ip addr</code>');
    },
    steps: [
      {
        goal: "Find the scanner's address",
        hint: 'ip addr',
        learn: '169.254',
        check: (a) => a.ok && a.name === 'ip' && /169\.254/.test(a.text),
        onPass() {
          say(
            '<b>169.254.31.7</b>. You have seen that kind of number before, and it is never good news.',
          );
          tip(
            'Devices normally ask for an address, and something called <b>DHCP</b> gives them one. If nobody answers, they make one up that starts with <b>169.254</b>. It means "I asked, and nobody was there."',
          );
          say('So who should have answered? The router at the gate. Its settings are in a file.');
          chip('dhcp.conf');
        },
      },
      {
        goal: 'Read the DHCP settings',
        hint: 'cat dhcp.conf',
        learn: ['DHCP', 'dhcp-range'],
        check: (a) => a.ok && a.text.includes('dhcp-range='),
        onPass() {
          say(
            'It may give away <b>192.168.1.100</b> to <b>192.168.1.199</b>, and everybody keeps theirs for <b>24 hours</b>.',
            'That is a hundred addresses. You look at the queue.',
          );
          tip(
            'Every address it has given away is one line in <code>leases.txt</code>. Do not read them. Count them: <code>wc -l leases.txt</code>',
          );
          chip('wc -l', 'leases.txt');
        },
      },
      {
        goal: 'Count how many addresses have been given away',
        hint: 'wc -l leases.txt',
        check: (a) => a.ok && /^100\b/.test(a.text.trim()),
        onPass: () =>
          say(
            'One hundred out of one hundred. The first hundred people through the gate took every address on the island, and half of them are watches.',
          ),
      },
      { choice: 'full' },
      {
        goal: 'Write new settings: more addresses, for one hour each',
        hint: 'echo "dhcp-range=192.168.1.10,192.168.1.250,1h" > dhcp.conf',
        learn: 'lease',
        onStart() {
          tip(
            'Two problems, one line. Give away more numbers, and get them back sooner. How long somebody may keep one is called the <b>lease</b>: <code>echo "dhcp-range=192.168.1.10,192.168.1.250,1h" > dhcp.conf</code>',
          );
          chip('echo "dhcp-range=', '> dhcp.conf');
        },
        check(a) {
          if (!a.ok || a.target !== 'dhcp.conf') return false;
          const config = readDhcp(state.root.d.gate.d['dhcp.conf'].t);
          if (!config)
            return 'The router cannot read that. It wants the first address, the last address and the time, with commas and no spaces: <code>dhcp-range=192.168.1.10,192.168.1.250,1h</code>';
          const street = readNetwork('192.168.1.0/24')!;
          if (config.from <= street.first || config.to >= street.last)
            return 'Stay between 192.168.1.1 and 192.168.1.254. The very first and very last address of a network are never given to a device.';
          if (config.from <= toNumber('192.168.1.1')!)
            return 'The router itself lives at 192.168.1.1. Do not give its address to a phone. Start a little higher.';
          if (config.size < 200)
            return `That is only ${Math.max(0, config.size)} addresses. There is room for more than two hundred.`;
          if (config.minutes > 120)
            return 'Better, but they keep them too long. People leave the gate after a few minutes, so an hour is plenty: <code>1h</code>';
          return true;
        },
        onPass() {
          say('The router blinks twice, which is as close as it comes to saying yes.');
          tip('Your scanner still has its made-up address. Ask again: <code>dhclient eth0</code>');
          chip('dhclient eth0');
        },
      },
      {
        goal: 'Ask for an address again',
        hint: 'dhclient eth0',
        learn: 'dhclient',
        check: () => !!state.renewed,
        onPass() {
          say(
            'Discover. Offer. Request. Ack. Four short messages, and you are somebody.',
            'The scanner goes <i>beep</i>. A woman with a tuba walks through the gate, and everybody claps.',
          );
          imke('It works! What did you do?');
          dez('Do not say it yet. How many people are coming tonight?');
          say('You both look at the ferry. It is very low in the water.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      full: {
        options: [
          [
            '"Ask people to switch their phones off."',
            () => {
              changeMeter(-3);
              imke('At a festival. You want me to say that. At a festival.');
            },
          ],
          [
            '"They keep an address all day, even after they walk away."',
            () => {
              state.trust++;
              dez('There it is. It is not only too few. It is too few, for too long.');
            },
          ],
          [
            '"Can we buy more addresses?"',
            () => {
              changeMeter(-2);
              dez('These ones are free. We just told the router to be shy about it.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            '"This will be full again by six o\'clock."',
            () => {
              state.trust++;
              state.carry.honest = 1;
              finish('honest');
            },
          ],
          ['"All fixed! Enjoy the show."', () => finish('fixed')],
          [
            'Hand the headset back to Dez',
            () => {
              changeMeter(-3);
              finish('headset');
            },
          ],
        ],
      },
    },
    endings: {
      honest: [
        'The honest answer',
        'Imke stops smiling, and then, to her credit, she gets out a notebook. "Two hundred and forty addresses," you say, "and nine hundred phones in the first hour." She writes it down. "How long do you need?" she says. It is the best question anybody has asked you all year.',
      ],
      fixed: [
        'All fixed',
        'You get twenty minutes in the sun. You even buy an ice cream. Then two hundred and forty-one people are on the island, and your headset says, in Imke\'s voice, "You said it was fixed."',
      ],
      headset: [
        'Off duty',
        'Dez looks at the headset, and then at you. "I would," Dez says, "but it only fits people who know what 169.254 means." You put it back on.',
      ],
    },
    outro: () =>
      say(
        'A network that ends in /24 has room for 254 devices, whatever you write in the settings. You do not need a better line. You need a bigger network.',
      ),
  },

  2: {
    name: 'Cutting the cake',
    line: 'Nine hundred visitors, fifty crew, twenty-five tills. Give each of them a network that fits.',
    look: 'lagoon',
    room: 'plan',
    teach: ['ipcalc', '/22 or /26', 'broadcast'],
    cwd: ['office'],
    know: ['ipcalc'],
    files: () => ({}),
    net: () => ({ ...home }),
    setup: () => ({ plan: {} }),
    intro() {
      say(
        'The festival office is a shipping container with a fan in it. On the wall, Dez has drawn the island and written one line across it: <b>10.20.0.0/16</b>.',
      );
      dez(
        "All of this is ours. Sixty-five thousand addresses. Do not put everybody in one big room. If a visitor's phone can see the tills, sooner or later one of them will try the handle.",
      );
      tip(
        'The number after the slash says how big a network is. <code>ipcalc</code> does the sums for you. Try the one from the gate: <code>ipcalc 192.168.1.0/24</code>',
      );
      chip('192.168.1.0/24');
    },
    steps: [
      {
        goal: 'See how many devices fit in 192.168.1.0/24',
        hint: 'ipcalc 192.168.1.0/24',
        learn: ['ipcalc', 'broadcast'],
        check: (a) => a.ok && /192\.168\.1\.0\/24/.test(a.text) && /Hosts/.test(a.text),
        onPass() {
          say('<b>254</b>. There are 256 numbers, but two of them are taken.');
          tip(
            'The first address is the name of the network itself. The last one is the <b>broadcast</b> address, which means "everybody here". Devices get what is in between, from HostMin to HostMax.',
          );
          imke('I will have about nine hundred people online at the same time.');
        },
      },
      { choice: 'slash' },
      {
        goal: 'Find a network at 10.20.0.0 that fits 900, without wasting half of it',
        hint: 'ipcalc 10.20.0.0/22',
        learn: '/22 or /26',
        onStart() {
          tip(
            'Each step <b>down</b> makes the network twice as big. /24 fits 254. /23 fits 510. Keep going, and check with <code>ipcalc 10.20.0.0/23</code>.',
          );
          chip('10.20.0.0/');
        },
        check(a) {
          if (!a.ok || a.name !== 'ipcalc') return false;
          const network = readNetwork(a.args[0]);
          if (!network || !a.args[0].startsWith('10.20.')) return false;
          if (network.bits === 22) return true;
          return network.hosts < 900
            ? `That fits ${network.hosts}. Too small for nine hundred. Go down one more.`
            : `That fits ${network.hosts}. Everybody fits, but more than half of it stays empty. Go up one.`;
        },
        onPass() {
          say(
            '<b>1022.</b> Room for everybody, and a hundred to spare. It runs all the way from 10.20.0.1 to <b>10.20.3.254</b>. A big network does not stop at the third dot.',
          );
          tip(
            'Now give each group its own piece. <code>plan visitors 10.20.0.0/22</code> is the first. The crew need 50, and the tills need 25. The next free address is <b>10.20.4.0</b>.',
          );
          chip('plan', 'visitors', 'crew', 'tills', '10.20.4.0/');
        },
      },
      {
        goal: 'Plan three networks: visitors (900), crew (50) and tills (25)',
        hint: '',
        hintText() {
          const next = Object.keys(GROUPS).find((name) => !state.plan[name]);
          if (Object.keys(state.plan).length === 0)
            return 'The biggest one first: <code>plan visitors 10.20.0.0/22</code>';
          if (next === 'visitors') return 'The visitors: <code>plan visitors 10.20.0.0/22</code>';
          if (next === 'crew')
            return 'A /26 fits 62, which is enough for fifty: <code>plan crew 10.20.4.0/26</code>';
          return 'A /27 fits 30. The crew end at 10.20.4.63, so start one later: <code>plan tills 10.20.4.64/27</code>';
        },
        check: () => Object.keys(GROUPS).every((name) => state.plan[name]),
        onPass() {
          say(
            'Three pieces, side by side, and nobody is standing on anybody else. Dez reads it from the wall and says nothing, which is a compliment.',
          );
          const plan = Object.entries(state.plan as Record<string, string>);
          output(plan.map(([name, slice]) => `${name.padEnd(9)} ${slice}`).join('\n'));
        },
      },
      { choice: 'end' },
    ],
    choices: {
      slash: {
        options: [
          [
            '"So we need a bigger number, like /28."',
            () => {
              changeMeter(-3);
              dez(
                'Other way round. That one fits fourteen people. It would be a very quiet festival.',
              );
              say(
                'The number counts the part that is <b>fixed</b>. The more is fixed, the less is left for devices.',
              );
            },
          ],
          [
            '"So we need a smaller number, like /22."',
            () => {
              state.trust++;
              dez('Everybody gets that wrong the first time. Do not look so pleased.');
            },
          ],
          [
            '"Can we use four separate /24s?"',
            () => {
              changeMeter(2);
              dez(
                'You could. Then somebody walks from the bar to the stage, changes network and loses their call. Four next to each other can be one big one.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Paint the plan on the wall, in big letters',
            () => {
              state.trust++;
              state.carry.wall = 1;
              finish('wall');
            },
          ],
          ['Keep it in your head', () => finish('head')],
          [
            'Leave a little space for something nobody has thought of yet',
            () => {
              state.trust++;
              finish('space');
            },
          ],
        ],
      },
    },
    endings: {
      wall: [
        'In big letters',
        'You use the paint from the stage. It is orange, and it does not come off. Eleven people photograph it before dinner, and two of them actually needed it.',
      ],
      head: [
        'Trust me',
        "It is a simple plan, and you will not forget it. At seven o'clock, somebody asks where the medics should plug in. You open your mouth, and there is only a tuba in there.",
      ],
      space: [
        'A little space',
        'You leave everything from 10.20.4.96 empty, and write "WHO KNOWS" next to it. At half past seven the medical tent calls. "Hello," says a voice you recognize. "It is Noor. I am told you have an address for me."',
      ],
    },
    outro: () =>
      say(
        'At eight, the gates open properly. Nine hundred phones ask for an address, and nine hundred phones get one. Then somebody says it. "I am connected. But nothing loads."',
      ),
  },

  3: {
    name: 'One door',
    line: 'Everybody has an address, and nobody can leave the island with it. Then a stranger complains about one of them.',
    look: 'lagoon',
    room: 'door',
    teach: ['private address', 'public address', 'NAT', 'MASQUERADE', 'conntrack -L'],
    cwd: ['router'],
    know: ['ip addr', 'cat'],
    files: () => ({ 'complaint.txt': file(COMPLAINT, 'imke') }),
    net: () => ({ ...home, masquerade: ['10.20.4.0/26'], conversations: CONVERSATIONS }),
    intro() {
      say(
        'The crew can reach the internet. The visitors can reach the island, the router and each other, and that is all.',
      );
      imke('They are writing about it on their phones. Well. They are trying to.');
      dez('Think about it. What does the rest of the world see, when you go outside?');
      tip('First, the address that you have in here: <code>ip addr</code>');
    },
    steps: [
      {
        goal: 'See your own address, on the inside',
        hint: 'ip addr',
        learn: 'private address',
        check: (a) => a.ok && a.name === 'ip' && /10\.20\.4\.10/.test(a.text),
        onPass() {
          say('<b>10.20.4.10</b>.');
          tip(
            'Addresses that start with 10 are <b>private</b>. So are 192.168 and 172.16 to 172.31. Millions of networks use the same ones, so they mean nothing outside. Now ask somebody <b>outside</b> what they see: <code>curl ifconfig.me</code>',
          );
          chip('curl ifconfig.me');
        },
      },
      {
        goal: 'Ask the outside world what your address is',
        hint: 'curl ifconfig.me',
        learn: ['public address', 'NAT'],
        check: (a) => a.ok && a.text.includes(OUTSIDE),
        onPass() {
          say(
            `<b>${OUTSIDE}</b>. Not yours at all. It belongs to the router, and the whole island is standing behind it.`,
          );
          tip(
            'The router crosses out your private address, writes its own <b>public</b> one there, and remembers who asked. When the answer comes back, it swaps them again. This is called <b>NAT</b>. Look at the rules it has: <code>iptables -t nat -L</code>',
          );
          chip('iptables -t nat', '-L');
        },
      },
      {
        goal: 'See which networks the router does this for',
        hint: 'iptables -t nat -L',
        check: (a) => a.ok && a.name === 'iptables' && /MASQUERADE/.test(a.text),
        onPass() {
          say(
            'One rule, for <b>10.20.4.0/26</b>. That is the crew. Nobody ever told it about the visitors, so their traffic leaves with a private address on it, and no answer can ever find its way home.',
          );
          tip(
            `Add a rule for the visitors. <code>eth1</code> is the cable to the outside, and <b>MASQUERADE</b> means "wear my address": <code>iptables -t nat -A POSTROUTING -s 10.20.0.0/22 -o eth1 -j MASQUERADE</code>`,
          );
          chip('-A POSTROUTING', '-s 10.20.0.0/22', '-o eth1', '-j MASQUERADE');
        },
      },
      {
        goal: 'Add the same rule for the visitors, 10.20.0.0/22',
        hint: 'iptables -t nat -A POSTROUTING -s 10.20.0.0/22 -o eth1 -j MASQUERADE',
        learn: 'MASQUERADE',
        check(a) {
          if (!a.ok || a.name !== 'iptables' || !a.args.includes('-A')) return false;
          const added = readNetwork(state.net.masquerade.at(-1))!;
          const visitors = readNetwork('10.20.0.0/22')!;
          if (added.first <= visitors.first && added.last >= visitors.last) return true;
          state.net.masquerade.pop();
          return 'That rule does not cover all of the visitors. They are <b>10.20.0.0/22</b>.';
        },
        onPass: () =>
          say(
            "It takes about a second. Then, all over the island, nine hundred phones remember everything they have missed since four o'clock, at the same time.",
            'It sounds like rain.',
          ),
      },
      { choice: 'rain' },
      {
        goal: 'Read the complaint that just came in',
        hint: 'cat complaint.txt',
        onStart() {
          imke('Somebody is angry with us. I do not understand any of it, so it must be for you.');
          tip('<code>cat complaint.txt</code>');
          chip('complaint.txt');
        },
        check: (a) => a.ok && /41022/.test(a.text),
        onPass() {
          say(
            `They only see <b>${OUTSIDE}</b>. That is everybody. It is nine hundred people in one coat. But they also wrote down a <b>port</b>, and the router remembers which port it used for whom.`,
          );
          tip(
            'That memory is a list. <code>conntrack -L</code> shows it, and <code>grep</code> finds one line in it: <code>conntrack -L | grep 41022</code>',
          );
          chip('conntrack -L', '| grep', '41022');
        },
      },
      {
        goal: 'Find out who is behind outside port 41022',
        hint: 'conntrack -L | grep 41022',
        learn: 'conntrack -L',
        check: (a) =>
          a.ok &&
          (a.text.trim().split('\n').length === 1 && a.text.includes('41022')
            ? true
            : a.text.includes('41022')
              ? 'It is in there somewhere. Keep only the line with that port: add <code>| grep 41022</code>.'
              : false),
        onPass() {
          state.found = true;
          say(
            'The first <b>src</b> is the inside of the coat: <b>10.20.1.77</b>.',
            'Dez walks over to the ferris wheel with a tablet, and comes back with a boy of about twelve, who is trying very hard not to cry. He has made a program that reloads the ferry timetable. Forty times a second. He wanted to know if the last boat was full.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      rain: {
        options: [
          [
            'Take a bow',
            () => {
              changeMeter(2);
              say('Nobody can see you. You are in a shipping container. You do it anyway.');
            },
          ],
          [
            '"Is one address enough for nine hundred people?"',
            () => {
              state.trust++;
              dez(
                'It has sixty-five thousand ports to tell them apart. We will be fine until about nine thousand. Do not tell Imke.',
              );
            },
          ],
          [
            '"So nobody outside can see who we are?"',
            () => {
              state.trust++;
              dez('They cannot. But the router can. It writes everything down.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Show him how to make it ask once a minute',
            () => {
              state.trust++;
              state.carry.boy = 1;
              finish('teach');
            },
          ],
          ['Block his phone for the evening', () => finish('block')],
          [
            'Tell him what the timetable says',
            () => {
              state.trust++;
              finish('tell');
            },
          ],
        ],
      },
    },
    endings: {
      teach: [
        'Once a minute',
        'It is one line. He sees it before you finish pointing. "Oh," he says. "I was being really annoying." You tell him that every good engineer has a story that begins like that. You write to the ferry company, and they write back: "Is he looking for a job?"',
      ],
      block: [
        'Blocked',
        'It stops. He goes back to the ferris wheel, and looks at his phone, and puts it in his pocket. It was the right rule. It does not feel like the right evening.',
      ],
      tell: [
        'The last boat',
        '"Ten past midnight," you say, "and there is room." His whole face changes. His grandmother cannot walk fast, he explains, and he wanted to be sure. He turns the program off himself.',
      ],
    },
    outro: () =>
      say(
        'At half past nine it gets dark, and the lights come on. And over by the food trucks, one phone after another quietly loses the internet.',
      ),
  },

  4: {
    name: 'Two voices',
    line: 'Near the food trucks, phones get the wrong address. Something on the island is answering that should not.',
    look: 'lagoon',
    room: 'truck',
    teach: [
      'tcpdump',
      'Discover, Offer, Request, Ack',
      'ip neigh',
      'bridge fdb show',
      'ip link set',
    ],
    cwd: ['router'],
    know: ['cat', 'grep', 'ip link'],
    files: () => ({}),
    net: () => ({
      ...home,
      packets: PACKETS,
      neighbours: [
        ['10.20.0.31', '02:5a:20:e1:05:33'],
        ['10.20.4.12', '02:5a:1d:77:20:c4'],
        [ROGUE, ROGUE_MAC],
      ],
      devices: DEVICES,
      ports: { port1: 'UP', port2: 'UP', port4: 'UP', port7: 'UP', port8: 'UP' },
      keep: {
        port1: 'That is the main router. Everybody would lose everything.',
        port2: 'That is the main stage. There are four thousand people in front of it.',
        port4: "That is a visitor's network, and it is working fine.",
        port8: 'That is one of the tills, and it is working fine.',
      },
    }),
    intro() {
      say(
        "You are holding a stranger's phone. She is holding a dumpling. The phone says its address is <b>192.168.0.23</b>.",
        'Nothing on this island starts with 192.168.0. You painted the plan yourself.',
      );
      dez('So who gave it that?');
      tip(
        'You can guess, or you can listen. <code>tcpdump -n</code> shows the traffic as it goes past the router, one line for each message.',
      );
      chip('tcpdump -n');
    },
    steps: [
      {
        goal: 'Listen to the traffic',
        hint: 'tcpdump -n',
        learn: 'tcpdump',
        check: (a) => a.ok && a.name === 'tcpdump' && a.text.split('\n').length >= 5,
        onPass() {
          say(
            'It goes past like cars on a motorway. Time, who it came from, an arrow, who it is for.',
          );
          tip(
            'Listen to one thing only. DHCP always uses port <b>67</b>, so you can ask for just that: <code>tcpdump -n port 67</code>',
          );
          chip('port 67');
        },
      },
      {
        goal: 'Listen only to DHCP',
        hint: 'tcpdump -n port 67',
        learn: 'Discover, Offer, Request, Ack',
        check: (a) =>
          a.ok &&
          a.name === 'tcpdump' &&
          /Offer/.test(a.text) &&
          !/tcp/.test(a.text) &&
          a.text.includes(ROGUE),
        onPass() {
          state.suspect = true;
          say(
            'A phone calls out: <b>Discover</b>. Is anybody there? And then there are <b>two</b> offers. One from 10.20.0.1, which is you. And one from <b>192.168.0.1</b>, a tiny bit faster.',
            'The phone takes the first one. Of course it does. It is only a phone.',
          );
          tip(
            'The four steps are <b>Discover, Offer, Request, Ack</b>. Nobody checks who is allowed to make an offer. Anybody who plugs in a box that does DHCP can break your network without knowing it.',
          );
        },
      },
      { choice: 'who' },
      {
        goal: 'Find the hardware address behind 192.168.0.1',
        hint: 'ip neigh | grep 192.168.0.1',
        learn: 'ip neigh',
        onStart() {
          tip(
            'An IP address can be anything. The hardware has a second one, a <b>MAC address</b>, which was put in at the factory. <code>ip neigh</code> shows which belongs to which.',
          );
          chip('ip neigh', ROGUE);
        },
        check: (a) => a.ok && a.text.includes(ROGUE) && a.text.includes(ROGUE_MAC),
        onPass() {
          say(`<b>${ROGUE_MAC}</b>. Now you know its real name. Where is it standing?`);
          tip(
            'The big switch remembers which hardware is behind which socket. Ask it, and search for the end of that address: <code>bridge fdb show | grep 0c:01</code>',
          );
          chip('bridge fdb show', '| grep', '0c:01');
        },
      },
      {
        goal: 'Find which socket it is plugged in to',
        hint: 'bridge fdb show | grep 0c:01',
        learn: 'bridge fdb show',
        check: (a) =>
          a.ok &&
          (/port7/.test(a.text) && a.text.trim().split('\n').length === 1
            ? true
            : /port7/.test(a.text)
              ? `One of these is <b>${ROGUE_MAC}</b>. Add <code>| grep 0c:01</code> to see only that one.`
              : false),
        onPass() {
          say(
            "<b>port7</b>. You look at the label on the cable, and it says, in Imke's handwriting, DUMPLINGS.",
          );
          dez('They brought their own wifi box from home. I would bet the ferry on it.');
          tip(
            'You can walk there, or you can switch off that one socket from here: <code>ip link set port7 down</code>',
          );
          chip('ip link set', 'port7 down');
        },
      },
      {
        goal: 'Switch off that socket, and only that one',
        hint: 'ip link set port7 down',
        learn: 'ip link set',
        check: () => state.net.ports.port7 === 'DOWN',
        onPass: () =>
          say(
            'The second voice stops in the middle of a sentence. The phone in your hand thinks for a moment, asks again, and gets <b>10.20.1.90</b>.',
            'The woman takes it back. "It just needed a rest," she tells her friends.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      who: {
        options: [
          [
            '"Somebody is attacking us."',
            () => {
              changeMeter(-3);
              dez(
                'Maybe. An attacker would do exactly this. So would a man who sells dumplings. Find the box first, and the reason second.',
              );
            },
          ],
          [
            '"Somebody plugged in something from home."',
            () => {
              state.trust++;
              dez('192.168.0.1. That is the number they all come with. I think you are right.');
            },
          ],
          [
            '"Restart everything."',
            () => {
              changeMeter(-4);
              imke('There are four thousand people watching a band. Restart <i>what</i>?');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Go and help them set it up properly',
            () => {
              state.trust++;
              state.carry.dumplings = 1;
              finish('help');
            },
          ],
          ['Leave it off, and say nothing', () => finish('silent')],
          [
            'Take the box away',
            () => {
              changeMeter(-3);
              finish('take');
            },
          ],
        ],
      },
    },
    endings: {
      help: [
        'Dumplings',
        'His name is Mr. Bao, and his card reader only worked with his own box, so he brought his own box. You turn off its DHCP, plug it in a different way, and it behaves perfectly. He will not let you pay for anything, ever again.',
      ],
      silent: [
        'Closed until further notice',
        "It fixes the phones. It also stops the card reader in the dumpling truck, and nobody tells you, because you told nobody. At ten o'clock there is a sign: CASH ONLY SORRY. It takes Imke an hour to find out why.",
      ],
      take: [
        'Evidence',
        'You carry the little box back through the crowd under your arm. You were right. You are also very hungry, and the only food truck without a queue now is the one where nobody will look at you.',
      ],
    },
    outro: () =>
      say(
        'It is a quarter to eleven. In fifteen minutes, the last band goes on. And then the headset says the one word nobody wants to hear. "Tills."',
      ),
  },

  5: {
    name: 'The last song',
    line: 'Fifteen minutes to the last band, and the main till is dead. Check one thing at a time, from the bottom up.',
    look: 'lagoon',
    room: 'stage',
    teach: ['bottom to top', 'ip route replace', '/22 or /26', 'public address'],
    redo: 'Change what you do with the last ten minutes',
    cwd: ['till'],
    know: ['ip link', 'ip addr', 'ip route', 'ping'],
    files: () => ({}),
    net: () => ({
      address: '10.20.4.70/27',
      street: '10.20.4.64/27',
      gateway: '10.20.4.1',
      goodGateway: '10.20.4.65',
      ports: { eth0: 'UP' },
      keep: { eth0: "That is the till's only cable." },
    }),
    intro() {
      imke(
        'The main bar cannot take cards. Four thousand people are thirsty and polite, and one of those is about to stop.',
      );
      noor(
        'And if they do not drink anything, I will have a very full tent. Just so you know. Hello, by the way.',
      );
      say(
        'You are standing at the till. Everybody is looking at you. It would be easy to start changing things.',
      );
      tip(
        'Do not guess. Go from the <b>bottom to the top</b>: the cable, the address, the gateway, the outside, the name. The first one that fails is your problem. The cable first: <code>ip link</code>',
      );
    },
    steps: [
      {
        goal: 'Check the cable',
        hint: 'ip link',
        check: (a) => a.ok && /eth0: state/.test(a.text),
        onPass() {
          say('<b>UP</b>. Something is plugged in, at both ends. One down.');
          tip('Next, the address: <code>ip addr</code>');
        },
      },
      {
        goal: 'Check the address',
        hint: 'ip addr',
        check: (a) => a.ok && /10\.20\.4\.70/.test(a.text),
        onPass() {
          say(
            '<b>10.20.4.70/27</b>. Not made up, and on the right street. DHCP is fine. Two down.',
          );
          tip('Where does it think the door is? <code>ip route</code>');
        },
      },
      {
        goal: 'Check the gateway',
        hint: 'ip route',
        check: (a) => a.ok && /default via/.test(a.text),
        onPass() {
          say(
            'The door is <b>10.20.4.1</b>. And the street is <b>10.20.4.64/27</b>. You read that twice.',
          );
          tip(
            'See if anything gets out. Try an address on the internet: <code>ping 198.51.100.1</code>',
          );
          chip(INTERNET);
        },
      },
      {
        goal: 'Ping something outside',
        hint: `ping ${INTERNET}`,
        check: pinged(INTERNET, false),
        onPass() {
          say('Nothing gets out. So the problem is at the door.');
          tip(
            'Which addresses are on the same street as this till? <code>ipcalc 10.20.4.64/27</code>',
          );
          chip('ipcalc', '10.20.4.64/27');
        },
      },
      {
        goal: "Find out which addresses are on the till's street",
        hint: 'ipcalc 10.20.4.64/27',
        learn: 'bottom to top',
        check: (a) => a.ok && a.name === 'ipcalc' && /10\.20\.4\.64\/27/.test(a.text),
        onPass: () =>
          say(
            "From <b>.65</b> to <b>.94</b>. The door at <b>.1</b> is not on this street at all. That one belongs to the crew, next door. Somebody has told the till to leave through the neighbors' house.",
          ),
      },
      { choice: 'whose' },
      {
        goal: 'Give the till the right gateway',
        hint: 'ip route replace default via 10.20.4.65',
        learn: 'ip route replace',
        onStart() {
          tip(
            'On this island, the gateway is always the first address of the street: <code>ip route replace default via 10.20.4.65</code>',
          );
          chip('ip route replace default via', '10.20.4.65');
        },
        check: () =>
          state.net.gateway === state.net.goodGateway
            ? true
            : state.net.gateway !== '10.20.4.1'
              ? 'That one is on the right street, but nobody is standing there. The gateway is the <b>first</b> one, HostMin.'
              : false,
        onPass: () => tip('Do not celebrate yet. Prove it: <code>ping bank.example</code>'),
      },
      {
        goal: 'Prove that it works, by name',
        hint: 'ping bank.example',
        check: pinged('bank.example', true),
        onPass() {
          state.fixed = true;
          say(
            'It found the name, it found the way, and it got an answer. That is every step, from the cable to the top.',
            'The till prints a long, happy receipt. Behind you, the lights go up, and four thousand people make a sound like the sea.',
          );
          dez('There is one address left with nothing on it. I put your name next to it.');
          say('You have ten minutes. For the first time today, nothing is broken.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      whose: {
        options: [
          [
            '"Who changed this?"',
            () => {
              changeMeter(-2);
              say(
                'Nobody answers. A boy who stacks glasses has gone very red. He copied the settings from the machine next door, because that one worked.',
              );
            },
          ],
          [
            '"Whoever copied this from next door was trying to help."',
            () => {
              state.trust++;
              say(
                'A boy who stacks glasses breathes out. "It worked on the other one," he says. It did, you tell him. On the other street.',
              );
            },
          ],
          [
            '"Is it written down anywhere?"',
            () => {
              state.trust++;
              if (state.carry.wall) dez('In orange paint. A meter high. You can see it from here.');
              else dez('It is in your head. We talked about that.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Write down how it all fits together, for next year', () => finish('next')],
          ['Go and dance', () => finish('dance')],
          ['Stay by the router, in case', () => finish('stay')],
        ],
      },
    },
    endings: {
      next: [
        'For next year',
        () =>
          `Four pages. A plan, a drawing, five steps from bottom to top, and a list of who to call. You finish it during the last song, and you can feel the bass through the paper.${state.carry.dumplings ? ' Mr. Bao brings you a plate without being asked.' : ''} Next summer, somebody you have never met opens it in a shipping container, reads it once, and has a very quiet day.`,
      ],
      dance: [
        'The last song',
        () =>
          `You take off the headset. It is the first time you have heard the music and not the network under it. ${state.carry.boy ? 'The boy from the ferris wheel is dancing with his grandmother, slowly, near the ferry. He waves.' : "Noor is there, in her medic's jacket, dancing very badly."} Everywhere around you, thousands of small lights are in the air, and every one of them has an address.`,
      ],
      stay: [
        'In case',
        'Nothing happens. The lights on the router blink, green, green, green, in time with a drum that you can only just hear. Dez comes back with two paper cups. "You know it works, right?" says Dez. You do. You stay for one more song anyway.',
      ],
    },
    outro() {
      say(
        'The last boat leaves at ten past midnight. There is room.',
        '<b>The end of part 2.</b> You gave out addresses, cut a network into pieces, hid nine hundred people behind one door, caught a second voice, and fixed a till from the bottom up.',
      );
    },
  },
};
