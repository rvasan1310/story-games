/** The Thirteenth Floor: part 3 of the networking story. */
import { showList } from '../../engine/network/console';
import { closedPorts, hasLink, rootOf, storm as goesRound } from '../../engine/network/lab';
import { showPrefix } from '../../engine/network/addresses';
import { at, dev, inSettings, net, on, port, typed, works } from '../../engine/network/game';
import { readRadio } from '../../engine/network/services';
import { inside, lines, task, used } from '../../engine/bash/task';
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { cabinet, GOOD_RADIO, layers, NAMES_OF, storm, talk, walls } from './tower';

const dez = speaker('DEZ', 200);
const okafor = speaker('OKAFOR', 330);
const lior = speaker('LIOR', 160);
const ruth = speaker('RUTH', 420);

export const glossary: Record<string, string> = {
  layers:
    'a network is built in floors: cable, neighbours, addresses, ports, and the program on top',
  'ip link': 'shows the sockets, and if there is anybody at the other end of the cable',
  'ip link set': 'switches a socket on or off',
  'ip neigh': 'shows which hardware address (MAC) belongs to which IP address',
  ARP: 'the question "who has this IP address?", shouted to everybody on the cable',
  'tcpdump -e': 'shows every packet with the hardware addresses on it',
  TCP: 'says hello first, counts everything, and sends again what gets lost',
  UDP: 'just sends. Fast, and nobody checks if it arrived',
  'SYN, SYN-ACK, ACK': 'the hello of TCP, in three steps',
  'nc -zv': 'knocks on one port: open, refused, or silence',
  RST: 'the short "no" that you get from a closed port',
  'ss -tn': 'shows the TCP conversations that are going on now',
  dig: 'asks DNS, and shows the whole answer',
  'show interfaces status': 'switch: every port, its name, and if something is plugged in',
  'show mac address-table': 'switch: which hardware address is behind which port',
  enable: 'switch: be allowed to change things. The > becomes a #',
  'configure terminal': 'switch: go to the settings. end brings you back',
  interface: 'switch: work on one port, for example interface gi0/4',
  'no shutdown': 'switch: switch a port on. shutdown switches it off',
  description: 'switch: write down what is behind a port',
  'interface range': 'switch: work on several ports at once',
  'show running-config': 'switch: all settings, as they are now',
  'write memory': 'switch: keep the settings after a power cut',
  vlan: 'switch: a network of its own, on the same switch',
  'show vlan brief': 'switch: all vlans, and the ports in them',
  'switchport access vlan': 'switch: put a port into one vlan',
  'switchport mode trunk': 'switch: a cable that carries many vlans, with a label on every packet',
  'switchport trunk allowed vlan': 'switch: which vlans may use that cable',
  'eth0.10': 'a door on a computer or router, for vlan 10 only',
  'show spanning-tree': 'switch: who is in the middle, and which way is closed',
  'spanning-tree vlan': 'switch: look for circles, and close one way in each',
  'iw scan': 'shows the Wi-Fi around you, with channel and signal',
  'channel 1, 6, 11': 'the three Wi-Fi channels (2.4 GHz) that do not disturb each other',
  WPA3: 'the newest lock for Wi-Fi. WPA2 is still fine, and no lock is not',
};
export const concepts = [
  'layers',
  'ARP',
  'TCP',
  'UDP',
  'SYN, SYN-ACK, ACK',
  'RST',
  'eth0.10',
  'channel 1, 6, 11',
  'WPA3',
  'vlan',
];

const front = () => port('front', 'eth0');
const access = (sw: string, name: string, vlan: number) => {
  const one = port(sw, `Gi0/${name}`);
  return one.mode !== 'trunk' && (one.vlan ?? 1) === vlan;
};
const passes = (sw: string, name: string, ...vlans: number[]) => {
  const one = port(sw, `Gi0/${name}`);
  return (
    one.mode === 'trunk' &&
    vlans.every((vlan) => !one.allowed || one.allowed === 'all' || one.allowed.includes(vlan))
  );
};
const switches = ['sw1', 'sw2', 'sw3'];

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Seven floors',
    line: 'The computer at the reception is dead. Go through it from the cable up, one floor after the other, like in a building.',
    look: 'meridian',
    room: 'lobby',
    teach: ['layers', 'ip link', 'ip link set', 'ip neigh', 'ARP', 'tcpdump -e'],
    know: ['ls', 'cat', 'ip addr', 'ping -c 2'],
    computer: layers,
    intro() {
      say(
        'The Meridian has forty floors, a lobby like a church, and nobody in it. On Monday it opens. Dez asked you to come and "just have a look at the network".',
        'It is Friday, nine in the evening. Half of the lights do not work yet. You have a torch.',
      );
      okafor(
        'I am Mrs. Okafor. This is my building. That is the reception, and that computer says that there is no internet. It has said so since Tuesday.',
      );
      dez('Start at the bottom. A network is like this house: it has floors.');
      tip(
        'People count seven of them, and call it the <b>OSI model</b>. The first is the <b>cable</b>. Then the <b>neighbours</b> on it, then <b>addresses</b>, then <b>ports</b>, and on top the program. If one floor is broken, nothing above it works. So start at the first: <code>ip link</code>',
      );
      chip('ip link', 'plan.txt');
    },
    steps: [
      task(
        'Floor 1: see if the socket and the cable are fine',
        'ip link',
        ['ip link', 'layers'],
        (a) => a.ok && a.name === 'ip' && /state DOWN/.test(a.out),
        () => {
          say(
            '<b>eth0: state DOWN.</b> The cable is in. But somebody has switched the socket off.',
          );
          tip(
            'Switch it on. Changing the network needs <code>sudo</code>: <code>sudo ip link set eth0 up</code>',
          );
          chip('sudo ip link set eth0 up');
        },
      ),
      task(
        'Switch eth0 on',
        'sudo ip link set eth0 up',
        'ip link set',
        () => front().up,
        () => {
          say('A small green light comes on, at the back, where nobody ever looks.');
          tip(
            'Floor 1 is fine. Next: does this computer have an <b>address</b>? <code>ip addr</code>. Yours is in the plan: <code>cat plan.txt</code>',
          );
          chip('sudo ip addr add 10.13.1.101/24 dev eth0');
        },
      ),
      task(
        'Floor 3: give eth0 the address from plan.txt, with /24 behind it',
        'sudo ip addr add 10.13.1.101/24 dev eth0',
        [],
        (a) => {
          const mine = front().addresses.map(showPrefix);
          if (mine.includes('10.13.1.101/24')) return true;
          if (!mine.length) return false;
          return (
            a.ok &&
            `That is ${mine[0]}. The plan says 10.13.1.101 for floor 1, and it needs <code>/24</code>. Take the wrong one away with <code>sudo ip addr del ${mine[0]} dev eth0</code>.`
          );
        },
        () => {
          say('Now you are somebody.');
          tip('Try it: is the computer with the files there? <code>ping -c 2 10.13.1.5</code>');
          chip('ping -c 2 10.13.1.5');
        },
      ),
      task(
        'Ask the computer with the files if it is there',
        'ping -c 2 10.13.1.5',
        [],
        (a) => a.name === 'ping' && state.pinged?.ok && state.pinged.address === '10.13.1.5',
        () => {
          say('It answers. But wait. We went from floor 1 to floor 3. What is on the second?');
          tip(
            'On the cable itself nobody knows IP addresses. There, every socket has a number from the factory, the <b>MAC address</b>. Somebody has to translate. Look at the list: <code>ip neigh</code>',
          );
          chip('ip neigh');
        },
      ),
      task(
        'Floor 2: see which hardware address belongs to 10.13.1.5',
        'ip neigh',
        'ip neigh',
        (a) => a.ok && a.name === 'ip' && /lladdr/.test(a.out),
        () => {
          say(
            '<b>10.13.1.5</b> lives at a number like 52:54 and so on. Your computer found that out by itself, in the moment when you pinged.',
          );
          tip(
            'How? It <b>shouted</b>. Everybody on the cable heard it: "Who has 10.13.1.5?" That question is called <b>ARP</b>. Listen, and you hear the others shout: <code>sudo tcpdump -n -e arp</code>',
          );
          chip('sudo tcpdump -n -e arp');
        },
      ),
      task(
        'Listen to everybody who is shouting on the cable',
        'sudo tcpdump -n -e arp',
        ['ARP', 'tcpdump -e'],
        (a) =>
          used(a, 'tcpdump') &&
          /who-has/.test(a.out) &&
          (/ff:ff:ff:ff:ff:ff/.test(a.out) || 'Add <code>-e</code>, and you see who it is for.'),
        () => {
          say(
            'Read it like an envelope. From one number, to <b>ff:ff:ff:ff:ff:ff</b>. That means: to everybody.',
          );
          say('"Who has 10.13.1.1? Tell <b>10.13.1.113</b>."');
          tip('That is not you. Who is 113? Look at the plan again.');
          chip('cat plan.txt');
        },
      ),
      { choice: 'floor' },
      () => {
        tip(
          'Now see all floors in one packet. Every floor puts its own <b>envelope</b> around the one above. Listen to a web page: <code>sudo tcpdump -n -e port 80</code>',
        );
        chip('sudo tcpdump -n -e port 80');
      },
      task(
        'Look at a packet with everything on it: listen to port 80',
        'sudo tcpdump -n -e port 80',
        ['layers', 'tcpdump -e'],
        (a) =>
          used(a, 'tcpdump') &&
          /HTTP: GET/.test(a.out) &&
          (/ethertype/.test(a.out) || 'Add <code>-e</code> to see the outermost envelope too.'),
        () => {
          say('Find the line with <b>GET</b>, and read it from left to right:');
          output(
            '52:54... > 52:54...      floor 2   which socket\n10.13.1.101 > 10.13.1.5  floor 3   which computer\n.80                      floor 4   which program\nHTTP: GET /plan          floor 7   what it says',
          );
          tip('That is all there is to it. When something is broken, ask: <b>which floor?</b>');
          dez('And outside? Can you get out of the house?');
          chip('sudo ip route add default via 10.13.1.1', 'ping -c 2 198.51.100.9');
        },
      ),
      task(
        'Show this computer the way out (10.13.1.1), and ping 198.51.100.9 in the outside world',
        '',
        [],
        (a) => {
          if (a.name === 'ping' && state.pinged?.ok && state.pinged.address === '198.51.100.9')
            return true;
          return a.name === 'ip' && a.ok && works('front', '198.51.100.9')
            ? 'The way is there. Now ping it.'
            : false;
        },
        () => {
          okafor('It says "welcome". On Tuesday I hit it. That did not help.');
          say(
            'You look up. Past the glass, all forty floors are dark. Nearly all. You count from the bottom.',
          );
        },
        lines('sudo ip route add default via 10.13.1.1', 'ping -c 2 198.51.100.9'),
      ),
      { choice: 'end' },
    ],
    choices: {
      floor: {
        options: [
          [
            '"Mrs. Okafor, who is on the thirteenth floor?"',
            () => {
              state.trust++;
              okafor(
                'Nobody. There is no thirteenth floor. The lift goes from twelve to fourteen. People do not like that number.',
              );
            },
          ],
          [
            '"Maybe the plan is old."',
            () => {
              changeMeter(-2);
              okafor('I made that plan. Yesterday.');
            },
          ],
          [
            'Say nothing, and write it down',
            () => {
              state.trust++;
              say('10.13.1.113. You underline it twice.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Count the floors once more', () => finish('count')],
          ['Take the lift to twelve, and listen', () => finish('listen')],
          ['Ask Dez if this is a joke', () => finish('joke')],
        ],
      },
    },
    endings: {
      count: [
        'Forty, or forty-one',
        'From outside you count forty-one rows of windows. You do it twice. Then you do it the way Mrs. Okafor would, and leave one out.',
      ],
      listen: [
        'Between two floors',
        'On the twelfth floor you put your ear against the ceiling. There is a very soft clicking, and then a voice, too quiet to understand. It sounds patient.',
      ],
      joke: [
        'Not a joke',
        '"I wish," says Dez. "I have been to this building four times. Every time I count the cables, there is one more than there should be."',
      ],
    },
    outro: () =>
      say(
        'In the lift, there is no button between 12 and 14. But there is a place where one could be.',
      ),
  },

  2: {
    name: 'Say hello first',
    line: 'Some programs say hello before they talk, and some just start. Learn to hear the difference, and find out who your computer is talking to.',
    look: 'meridian',
    room: 'wire',
    teach: ['nc -zv', 'SYN, SYN-ACK, ACK', 'TCP', 'RST', 'ss -tn', 'UDP', 'dig'],
    know: ['ping -c 2', 'sudo tcpdump -n', 'ip neigh'],
    computer: talk,
    intro() {
      lior(
        'Lior. I do the lifts. They have a web page now, everything has a web page now. It is on 10.13.1.8, and I would like to know if it is there. Not the computer. The <i>page</i>.',
      );
      tip(
        '<code>ping</code> only asks the computer. A page is on a <b>port</b>. To knock on one door, use <code>nc</code>, a small tool that everybody loves: <code>nc -zv 10.13.1.8 80</code>',
      );
      chip('nc -zv 10.13.1.8 ', 'plan.txt');
    },
    steps: [
      task(
        'Knock on port 80 of the lifts (10.13.1.8)',
        'nc -zv 10.13.1.8 80',
        'nc -zv',
        () => state.knocked?.how === 'open' && state.knocked.port === 80,
        () => {
          say('<b>Succeeded.</b> The door is open.');
          tip(
            'What was said there, in that short moment? Listen to your own knocking: <code>sudo tcpdump -n port 80</code>',
          );
          chip('sudo tcpdump -n port 80');
        },
      ),
      task(
        'Look at what was said on port 80',
        'sudo tcpdump -n port 80',
        ['SYN, SYN-ACK, ACK', 'TCP'],
        (a) => used(a, 'tcpdump') && /Flags \[S\.\]/.test(a.out),
        () => {
          say('Three lines, and they are always the same three:');
          output(
            '[S]    SYN       "Hello, can we talk?"\n[S.]   SYN-ACK   "Yes. Can you hear me?"\n[.]    ACK       "I can."',
          );
          tip(
            'This is <b>TCP</b>. It says hello first. Then it counts every byte, and if something gets lost, it sends it again. Web pages, mail and ssh all do it like this.',
          );
          lior('Good. And port 443? The secure one?');
          chip('nc -zv 10.13.1.8 443');
        },
      ),
      task(
        'Knock on port 443 of the lifts',
        'nc -zv 10.13.1.8 443',
        ['nc -zv', 'RST'],
        () => state.knocked?.how === 'refused' && state.knocked.port === 443,
        () => {
          say(
            '<b>Connection refused.</b> That is an answer too. The computer is there, and it says: nobody works at this door. In tcpdump it is a <b>[R.]</b>, for reset.',
          );
          lior('And 7000? Those are the brakes. I am only asking.');
          tip('Give up after two seconds with <code>-w 2</code>');
          chip('nc -zv -w 2 10.13.1.8 7000');
        },
      ),
      task(
        'Knock on port 7000 of the lifts',
        'nc -zv -w 2 10.13.1.8 7000',
        'nc -zv',
        () => state.knocked?.how === 'silent' && state.knocked.port === 7000,
        () => {
          say('<b>Nothing.</b> Not even a no.');
          tip(
            'Learn these three by heart. <b>Open:</b> somebody works here. <b>Refused:</b> the computer is there, the program is not. <b>Silence:</b> a firewall, or nobody at all.',
          );
        },
      ),
      { choice: 'brakes' },
      () => {
        tip(
          'And your own computer? Who is it talking to, right now? <code>ss -tn</code> shows every open conversation.',
        );
        chip('ss -tn');
      },
      task(
        'See which conversations are going on right now',
        'ss -tn',
        'ss -tn',
        (a) => used(a, 'ss') && /ESTAB/.test(a.out),
        () => {
          say(
            '<b>ESTAB</b>, established. The computer at the reception is talking. To <b>10.13.1.113</b>, on port <b>1313</b>.',
          );
          say(
            'It must have begun in the moment when you switched it on. Nobody has touched it since.',
          );
          tip(
            'There is a name for that address. DNS turns names into numbers, you know that. <code>dig</code> shows the whole answer: <code>dig exchange.meridian.example</code>',
          );
          chip('dig exchange.meridian.example', 'dig lifts.meridian.example');
        },
      ),
      task(
        'Ask DNS about exchange.meridian.example',
        'dig exchange.meridian.example',
        'dig',
        (a) => used(a, 'dig') && /10\.13\.1\.113/.test(a.out),
        () => {
          say('"Exchange". Somebody gave it a name. Somebody was <b>proud</b> of it.');
          tip('Listen how DNS talks: <code>sudo tcpdump -n port 53</code>. Look for the hello.');
          chip('sudo tcpdump -n port 53');
        },
      ),
      task(
        'Listen to DNS, on port 53',
        'sudo tcpdump -n port 53',
        'UDP',
        (a) => used(a, 'tcpdump') && /A\?/.test(a.out),
        () => {
          say('There is no hello. One question, one answer, done.');
          tip(
            'That is <b>UDP</b>. It just sends. If something gets lost, nobody notices. That sounds bad, but it is fast, and for a phone call or a game a lost moment is better than a late one.',
          );
          say(
            'And then your screen shows one more line, which you did not ask for. Something is coming <i>to</i> you.',
          );
          chip('sudo tcpdump -n udp');
        },
      ),
      task(
        'Listen to everything that is UDP',
        'sudo tcpdump -n udp',
        ['UDP', 'tcpdump -e'],
        (a) => used(a, 'tcpdump') && /5060/.test(a.out),
        () => {
          say(
            'From 10.13.1.113 to <b>you</b>. Port 5060, and 160 bytes. You have seen that number before.',
          );
          dez(
            'Port 5060 is for phone calls. And 160 bytes is a fiftieth of a second of somebody’s voice.',
          );
          say('In the empty lobby, on the empty desk, the telephone rings.');
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      brakes: {
        options: [
          [
            '"Good that it does not answer. Leave it like that."',
            () => {
              state.trust++;
              lior(
                'That is what I wanted to hear. You would not believe who has asked me to open it.',
              );
            },
          ],
          [
            '"Shall I try a few more ports?"',
            () => {
              changeMeter(-4);
              lior('On my brakes? On a Friday? No.');
              tip(
                'He is right. Only knock on doors if somebody asked you to. In many countries it is against the law to try the doors of strangers.',
              );
            },
          ],
          [
            '"What is a brake doing on a network?"',
            () => {
              state.trust++;
              lior('It tells me when it is tired. You should have that too.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Pick up the phone', () => finish('up')],
          ['Let it ring, and count', () => finish('ring')],
          ['Say "SYN"', () => finish('syn')],
        ],
      },
    },
    endings: {
      up: [
        'Hello',
        '"Meridian Exchange," says a woman’s voice, friendly and very clear. "Which number, please?" You do not know what to say. "Take your time, love," she says. "Nobody else is calling."',
      ],
      ring: [
        'Thirteen times',
        'It rings thirteen times. Then it stops, and a small light comes on that says that you have a message. The message is forty seconds of somebody breathing, and knitting.',
      ],
      syn: [
        'The shortest joke in the world',
        '"SYN," you say into the phone. There is a short silence. "I do not know that one, dear," says a woman. "But if you are asking if I can hear you: yes. Can you hear me?"',
      ],
    },
    outro: () =>
      say(
        'When you turn around, Mrs. Okafor stands there with a key. "There is a cabinet," she says. "On twelve. I do not go in there."',
      ),
  },

  3: {
    name: 'Twenty-four doors',
    line: 'Behind a grey door there is a switch. All cables of the house end here, and one of them goes to a floor that does not exist.',
    look: 'meridian',
    room: 'cabinet',
    teach: [
      'show interfaces status',
      'show mac address-table',
      'enable',
      'configure terminal',
      'interface',
      'no shutdown',
      'description',
      'interface range',
      'show running-config',
      'write memory',
    ],
    know: ['ip neigh'],
    computer: cabinet,
    intro() {
      say(
        'The cabinet hums. In the middle there is a box with twenty-four sockets, and a small light over each of them: a <b>switch</b>. Everything in this house goes through it.',
      );
      dez(
        'You can sign in to it, like to a computer. But it is not Linux. It speaks its own language, and nearly all switches in the world speak something like it.',
      );
      tip(
        'Go in: <code>ssh sw1</code>. Then type a <b>?</b>, whenever you do not know what to type. That works everywhere, in every line.',
      );
      chip('ssh sw1');
    },
    steps: [
      task(
        'Sign in to the switch sw1',
        'ssh sw1',
        [],
        () => on('sw1'),
        () => {
          say('<b>sw1&gt;</b> it says. The &gt; means: you may look, and not touch.');
          tip(
            'First, who is plugged in where? <code>show interfaces status</code>. You can shorten every word, as long as it is clear: <code>sh int st</code>',
          );
          chip('show interfaces status');
        },
      ),
      task(
        'See all ports of the switch, and what is behind them',
        'show interfaces status',
        'show interfaces status',
        (a) => typed(a, 'show interfaces status'),
        () => {
          say(
            'Reception, files, lifts, all with a name. The bakery is <b>disabled</b>. And port <b>Gi0/13</b> is connected, and has no name at all.',
          );
          say(
            'Is that where 10.13.1.113 lives? The switch does not know IP addresses. It lives on floor 2.',
          );
          tip(
            'But it knows every <b>MAC address</b>, because it has seen their packets. That is how it knows where to send something. <code>show mac address-table</code>. (And the one that you look for is in <code>ip neigh</code>, on your own computer.)',
          );
          chip('show mac address-table', 'exit', 'ip neigh', 'ssh sw1');
        },
        at('sw1', 'show interfaces status'),
      ),
      task(
        'See which hardware address is behind port Gi0/13',
        'show mac address-table',
        'show mac address-table',
        (a) =>
          typed(
            a,
            'show mac address-table',
            'show mac address-table interface',
            'show mac address-table address',
          ) && /Gi0\/13/.test(a.out),
        () => {
          const mac = port('exchange', 'eth0').mac;
          say(
            `<b>${mac.replace(/:/g, '').replace(/(....)(?=.)/g, '$1.')}</b>, on Gi0/13. The same number as in <code>ip neigh</code>, only with other dots. It is the exchange.`,
          );
          say(
            'You find the cable with your torch. It is old, the only one with cloth around it. It goes straight up.',
          );
        },
        at('sw1', 'show mac address-table'),
      ),
      { choice: 'cable' },
      () => {
        okafor('And my bakery? They open at six on Monday. Their till says "no".');
        tip(
          'Port Gi0/4 is <b>disabled</b>: somebody switched it off. To change something, you have to be allowed to: <code>enable</code>. The &gt; becomes a #.',
        );
        chip('enable', 'configure terminal');
      },
      task(
        'Get the right to change things, and go to the settings',
        '',
        ['enable', 'configure terminal'],
        () => on('sw1') && state.console.mode === 'config',
        () => {
          say(
            '<b>sw1(config)#</b>. The switch always tells you where you are. What you type now works <b>at once</b>. There is no "save" and no "are you sure".',
          );
          tip(
            'Go to one port, and switch it on: <code>interface gi0/4</code>, and then <code>no shutdown</code>. With <b>no</b> in front, a command does the opposite.',
          );
          chip('interface gi0/4', 'no shutdown');
        },
        at('sw1', 'enable', 'configure terminal'),
      ),
      task(
        'Switch the port of the bakery on: Gi0/4',
        '',
        ['interface', 'no shutdown'],
        () => port('sw1', 'Gi0/4').up,
        () => {
          say('A green light, second row. Far below you, something beeps in a dark bakery.');
          tip(
            'Now give port 13 a name. Whoever comes after you should know what this is: <code>interface gi0/13</code>, <code>description exchange, do not touch</code>',
          );
          chip('interface gi0/13', 'description ');
        },
        inSettings('sw1', 'interface gi0/4', 'no shutdown'),
      ),
      task(
        'Write down what is behind Gi0/13: give the port a description',
        '',
        'description',
        () => !!port('sw1', 'Gi0/13').about,
        () => {
          say(`It says <b>${port('sw1', 'Gi0/13').about!.replace(/[<>&]/g, '')}</b> now.`);
          say(
            'Then you see them: Gi0/20 to Gi0/23. Four sockets in the lobby wall, where anybody can plug in anything.',
          );
          tip(
            'Switch off what nobody needs. All four at once: <code>interface range gi0/20 - 23</code>. Be careful with 24. That is the cable to the next switch.',
          );
          chip('interface range gi0/20 - 23', 'shutdown');
        },
        inSettings('sw1', 'interface gi0/13', 'description exchange, do not touch'),
      ),
      task(
        'Switch off the four empty ports, Gi0/20 to Gi0/23',
        '',
        'interface range',
        () => {
          if (!port('sw1', 'Gi0/24').up)
            return 'Everything on twelve just went dark! Gi0/24 is the way to the other switch. <code>interface gi0/24</code>, <code>no shutdown</code>';
          const wrong = ['1', '2', '3', '4', '5', '13'].find((n) => !port('sw1', `Gi0/${n}`).up);
          if (wrong)
            return `Not Gi0/${wrong}! Somebody needs that one. Go there, and <code>no shutdown</code>.`;
          return ['20', '21', '22', '23'].every((n) => !port('sw1', `Gi0/${n}`).up);
        },
        () => {
          tip(
            'Back to the top with <code>end</code>, and look at your work: <code>show running-config</code>',
          );
          chip('end', 'show running-config');
        },
        inSettings('sw1', 'interface range gi0/20 - 23', 'shutdown'),
      ),
      task(
        'Go back to the top, and look at all settings',
        '',
        'show running-config',
        (a) => typed(a, 'show running-config', 'show running-config interface'),
        () => {
          say(
            'All of it is there. But it is called <b>running</b>-config. It is only in the memory of the switch. If the light goes out, everything that you did tonight is gone.',
          );
          say('The light flickers.');
          chip('write memory');
          tip(
            '<code>write memory</code>. Many people forget this once in their life, and only once.',
          );
        },
        at('sw1', 'show running-config'),
      ),
      task(
        'Keep the settings, also after a power cut',
        'write memory',
        'write memory',
        () => !!state.kept?.sw1,
        () => {
          say(
            '<b>[OK]</b>. In the same second it gets dark. The humming stops. You stand in a cabinet on the twelfth floor and hear your own heart.',
          );
          say('Then the switch starts again, port after port after port. It knows everything.');
          lior('Sorry! That was me.');
        },
        at('sw1', 'write memory'),
      ),
      { choice: 'end' },
    ],
    choices: {
      cable: {
        options: [
          [
            'Leave it plugged in',
            () => {
              state.trust++;
              state.carry.kind = 1;
              say(
                'Somebody is talking on that cable. You do not pull a cable while somebody is talking.',
              );
            },
          ],
          [
            'Follow it with your torch',
            () => {
              state.trust++;
              say(
                'It goes through a hole in the ceiling, with a rubber ring around it, very neat. The rubber is new.',
              );
            },
          ],
          [
            'Pull it out for a second, to see what happens',
            () => {
              changeMeter(-8);
              say(
                'The light goes out. You count to one. When you plug it in again, your phone rings, and a voice says: "Do not do that, dear. I was talking to a gentleman in Lisbon."',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Look for stairs to thirteen', () => finish('stairs')],
          ['Knock on the ceiling, three times', () => finish('knock')],
          ['Ask Lior about the missing button', () => finish('button')],
        ],
      },
    },
    endings: {
      stairs: [
        'A very thin door',
        'Behind the cabinet there is a door that you had taken for a piece of wall. It has no handle. There is a sign on it, so old that you have to feel the letters: <b>EXCHANGE. QUIET, PLEASE.</b>',
      ],
      knock: [
        'Three times',
        'You knock three times on the ceiling. After a while, somebody knocks back. Twice. And then, a little later, once more. "ACK," you say to nobody.',
      ],
      button: [
        'The wire in the lift',
        '"There is a wire," says Lior. "Behind the panel, between 12 and 14. I always thought that it was left over." He looks at the ceiling. "I measured it last year. It has power."',
      ],
    },
    outro: () =>
      say(
        'On Saturday morning, a guest at the door asks for the Wi-Fi password. Ten minutes later he can see the lifts.',
      ),
  },

  4: {
    name: 'Walls made of numbers',
    line: 'Guests, offices and lifts all hang on one switch, and everybody can hear everybody. Build walls between them, without a single brick.',
    look: 'meridian',
    room: 'walls',
    teach: [
      'show vlan brief',
      'vlan',
      'switchport access vlan',
      'switchport mode trunk',
      'switchport trunk allowed vlan',
      'eth0.10',
    ],
    know: ['ssh sw1', 'show interfaces status', 'configure terminal'],
    computer: walls,
    intro() {
      okafor(
        'A man in the lobby has just told me how heavy my lift is. He read it on his <i>tablet</i>.',
      );
      dez('Everybody is on the same switch. If somebody shouts, everybody hears it.');
      say(
        'You could buy three switches. Or you tell this one to act as if it were three. That is a <b>vlan</b>: a network with a number, and walls made of nothing.',
      );
      tip(
        'The plan is in <code>plan.txt</code>. Then look how it is now: <code>ssh sw1</code>, and <code>show vlan brief</code>',
      );
      chip('cat plan.txt', 'ssh sw1', 'show vlan brief');
    },
    steps: [
      task(
        'On sw1, see which vlans there are',
        '',
        'show vlan brief',
        (a) => typed(a, 'show vlan brief', 'show vlan') && on('sw1'),
        () => {
          say(
            'One vlan, number 1, and everybody is in it. That is how every switch comes out of the box.',
          );
          tip(
            'Make three new ones. In the settings, <code>vlan 10</code> makes one, and <code>name office</code> says what it is for. Then 20 for guests, and 30 for building.',
          );
          chip(
            'configure terminal',
            'vlan 10',
            'name office',
            'vlan 20',
            'name guests',
            'vlan 30',
            'name building',
          );
        },
        at('sw1', 'show vlan brief'),
      ),
      task(
        'Make three vlans on sw1: 10 office, 20 guests, 30 building',
        '',
        'vlan',
        (a) => {
          const { vlans } = dev('sw1');
          const missing = [10, 20, 30].filter((n) => !vlans[n]);
          if (missing.length) return false;
          const unnamed = [10, 20, 30].find((n) => vlans[n].toLowerCase() !== NAMES_OF[n]);
          return (
            !unnamed ||
            (a.ok &&
              state.typed === 'name' &&
              `Vlan ${unnamed} should be called ${NAMES_OF[unnamed]}.`)
          );
        },
        () => {
          say('Three empty rooms. Now put people into them.');
          tip(
            'Go to a port, and say which vlan it is in: <code>interface range gi0/1 - 2</code>, <code>switchport access vlan 10</code>. A port like that is for <b>one</b> device, and it does not even know that vlans exist.',
          );
          chip(
            'interface range gi0/1 - 2',
            'interface gi0/3',
            'interface gi0/4',
            'switchport access vlan ',
          );
        },
        inSettings(
          'sw1',
          'vlan 10',
          'name office',
          'vlan 20',
          'name guests',
          'vlan 30',
          'name building',
        ),
      ),
      task(
        'Put Gi0/1 and Gi0/2 into vlan 10, Gi0/3 into vlan 20, and Gi0/4 into vlan 30',
        '',
        'switchport access vlan',
        () =>
          access('sw1', '1', 10) &&
          access('sw1', '2', 10) &&
          access('sw1', '3', 20) &&
          access('sw1', '4', 30),
        () => {
          say('In the lobby, a man shakes his tablet. The lifts are gone from it.');
          tip(
            'It is the same box and the same cable, but a packet from vlan 20 never comes out of a port in vlan 30.',
          );
        },
        inSettings(
          'sw1',
          'interface range gi0/1 - 2',
          'switchport access vlan 10',
          'interface gi0/3',
          'switchport access vlan 20',
          'interface gi0/4',
          'switchport access vlan 30',
        ),
      ),
      { choice: 'guest' },
      () => {
        okafor('And floor twelve? They are "office" as well. They cannot reach the files.');
        say(
          'Floor twelve hangs on <b>sw2</b>, and between the two switches there is only <b>one</b> cable, on Gi0/24. How do three vlans go through one cable?',
        );
        tip(
          'With a label. A <b>trunk</b> puts the number of the vlan on every packet, and the other side reads it. <code>interface gi0/24</code>, <code>switchport mode trunk</code>',
        );
        chip('interface gi0/24', 'switchport mode trunk');
      },
      task(
        'Make the cable to sw2 (Gi0/24) a trunk',
        '',
        'switchport mode trunk',
        () => port('sw1', 'Gi0/24').mode === 'trunk',
        () => {
          say(
            works('office12', '10.13.10.5')
              ? 'Somebody on twelve shouts "It works!", so loud that you do not need a phone.'
              : 'The light blinks.',
          );
          lior(
            'Not for me! The door locks are on twelve too, in vlan 30. I still cannot see them from here.',
          );
          tip(
            'Office works, and building does not. So the trunk is fine, but it does not let everything through. Look at the <b>other side</b>: <code>end</code>, <code>exit</code>, <code>ssh sw2</code>, <code>show interfaces trunk</code>',
          );
          chip('end', 'exit', 'ssh sw2', 'show interfaces trunk');
        },
        inSettings('sw1', 'interface gi0/24', 'switchport mode trunk'),
      ),
      task(
        'Go to sw2, and see which vlans may use the trunk there',
        '',
        'switchport trunk allowed vlan',
        (a) =>
          on('sw2') &&
          typed(a, 'show interfaces trunk', 'show running-config', 'show running-config interface'),
        () => {
          const allowed = port('sw2', 'Gi0/24').allowed;
          say(
            `Allowed: <b>${Array.isArray(allowed) ? showList(allowed) : 'all'}</b>. Somebody forgot 30.`,
          );
          tip(
            'Add it. And read this twice, because it has woken up a lot of people at night: <code>switchport trunk allowed vlan add 30</code>. Without the word <b>add</b> it does not add. It <b>replaces</b> the whole list.',
          );
          chip('configure terminal', 'interface gi0/24', 'switchport trunk allowed vlan add 30');
        },
        at('sw2', 'show interfaces trunk'),
      ),
      task(
        'On sw2, let vlan 30 through as well',
        '',
        'switchport trunk allowed vlan',
        () => {
          if (passes('sw2', '24', 10, 20, 30)) return true;
          const allowed = port('sw2', 'Gi0/24').allowed;
          return (
            Array.isArray(allowed) &&
            allowed.includes(30) &&
            'Now 30 is in, and the others are out. Floor twelve just went quiet. That is the missing <b>add</b>. Repair it: <code>switchport trunk allowed vlan 10,20,30</code>'
          );
        },
        () => {
          lior('I see my doors! All twelve of them. Hello, doors.');
          okafor(
            'Now I sit here at the reception, and I want to see the lifts. I am <i>allowed</i> to see the lifts.',
          );
          say(
            'You are in vlan 10, and the lifts are in 30. Between two networks you need a <b>router</b>, even if both are on the same switch.',
          );
          tip(
            'The gate is one. It has one cable, with a trunk, and a door for vlan 10 on it: <b>eth0.10</b>. Give it a second one. Go there: <code>ssh gate</code>',
          );
          chip('end', 'exit', 'ssh gate', 'ip addr');
        },
        inSettings('sw2', 'interface gi0/24', 'switchport trunk allowed vlan add 30'),
      ),
      () => {
        // The cable to the gate has been a trunk from the beginning, and now the vlans are there.
        const gate = port('sw1', 'Gi0/23');
        gate.mode = 'trunk';
        gate.allowed = 'all';
      },
      task(
        'On the gate, look at the doors that it has',
        '',
        'eth0.10',
        (a) => state.machine === 'gate' && a.name === 'ip' && /eth0\.10/.test(a.out),
        () => {
          say(
            '<b>eth0.10</b>, with 10.13.10.1. That is the door into vlan 10. You need one with 30.',
          );
          tip(
            'Three steps: make it, switch it on, and give it the address that the lifts already have as their gateway, <b>10.13.30.1</b>.',
          );
          chip(
            'sudo ip link add link eth0 name eth0.30 type vlan id 30',
            'sudo ip link set eth0.30 up',
            'sudo ip addr add 10.13.30.1/24 dev eth0.30',
          );
        },
        at('gate', 'ip addr'),
      ),
      task(
        'Give the gate a door into vlan 30: eth0.30, with the address 10.13.30.1/24',
        '',
        ['eth0.10', 'ip link set'],
        (a) => {
          const door = net().devices.gate.ports['eth0.30'];
          if (!door) return false;
          if (!door.up)
            return (
              a.ok &&
              'It is there, and it is still switched off: <code>sudo ip link set eth0.30 up</code>'
            );
          const mine = door.addresses.map(showPrefix);
          return (
            mine.includes('10.13.30.1/24') ||
            (mine.length ? `It has ${mine[0]}. The lifts look for <b>10.13.30.1/24</b>.` : false)
          );
        },
        () => {
          tip(
            'Go back to the reception with <code>exit</code>, and look for the lifts: <code>ping -c 2 10.13.30.8</code>',
          );
          chip('exit', 'ping -c 2 10.13.30.8');
        },
        at(
          'gate',
          'sudo ip link add link eth0 name eth0.30 type vlan id 30',
          'sudo ip link set eth0.30 up',
          'sudo ip addr add 10.13.30.1/24 dev eth0.30',
        ),
      ),
      task(
        'From the reception, ping the lifts: 10.13.30.8',
        '',
        [],
        (a) =>
          a.name === 'ping' &&
          state.machine === 'front' &&
          state.pinged?.ok &&
          state.pinged.address === '10.13.30.8',
        () => {
          say(
            'It goes up to the gate, through one door in and through the other one out. And the guests? The gate has no door in vlan 20. They can shout as loud as they like.',
          );
          okafor('So there are walls now. I do not see them.');
          dez('That is how you know that they are good.');
        },
        at('front', 'ping -c 2 10.13.30.8'),
      ),
      { choice: 'end' },
    ],
    choices: {
      guest: {
        options: [
          [
            'Tell the man with the tablet why',
            () => {
              state.trust++;
              state.carry.told = 1;
              say(
                '"Oh," he says. "I do that at the hospital. Vlans. I only wanted to see if you had any." He gives you his card.',
              );
            },
          ],
          [
            'Look at him until he puts it away',
            () => {
              changeMeter(-2);
              say('It takes a long time. He is good at it, too.');
            },
          ],
          [
            'Give him the Wi-Fi password for guests',
            () => {
              state.trust++;
              say('"Thank you," he says, and then, quietly: "How heavy <i>is</i> it now?"');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Think about a vlan 13', () => finish('thirteen')],
          ['Draw the walls on paper, for Mrs. Okafor', () => finish('paper')],
          ['Ride the lift, now that you know how heavy it is', () => finish('ride')],
        ],
      },
    },
    endings: {
      thirteen: [
        'A free number',
        '10, 20, 30. There are more than four thousand numbers, and nearly all of them are free. You write 13 in the corner of the plan. Then a small question mark. Then you take the question mark away again.',
      ],
      paper: [
        'Walls on paper',
        'You draw one box, and then you draw three colours through it. Mrs. Okafor looks at it for a long time. "I have been an architect for thirty years," she says. "I have never built a wall for free."',
      ],
      ride: [
        'Between twelve and fourteen',
        'The lift is slower between 12 and 14. You had not noticed it before. It takes exactly as long as one floor.',
      ],
    },
    outro: () =>
      say(
        'On Sunday evening somebody wants to help. He finds a cable with nothing at the end, and plugs it in.',
      ),
  },

  5: {
    name: 'Round and round',
    line: 'One cable too many, and the whole tower stands still. Stop the storm, clean the air, and give the thirteenth floor a place of its own.',
    look: 'meridian',
    room: 'exchange',
    teach: ['show spanning-tree', 'spanning-tree vlan', 'iw scan', 'channel 1, 6, 11', 'WPA3'],
    redo: 'Decide something else about the thirteenth floor',
    know: ['ping -c 2', 'ssh sw1', 'show interfaces status'],
    computer: storm,
    intro() {
      say(
        'Sunday, a quarter to midnight. In nine hours the tower opens. Every light on every switch is on, and none of them blinks. They <b>shine</b>.',
      );
      lior(
        'Everything is dead. Everything! I only helped. There was a cable on fourteen, with nothing at the end. So I plugged it in.',
      );
      tip(
        '<b>The last chapter has fewer hints.</b> Begin like always: is anything there? <code>ping -c 2 10.13.10.5</code>',
      );
      chip('ping -c 2 10.13.10.5', 'show spanning-tree', 'configure terminal');
    },
    steps: [
      task(
        'Ask the files (10.13.10.5) if they are there',
        'ping -c 2 10.13.10.5',
        [],
        (a) => a.name === 'ping' && !state.pinged?.ok,
        () => {
          say('Nothing. They are two metres away from you, on the same switch.');
          say(
            'You draw it. sw1 to sw2. sw1 to sw3. And now, since this evening, sw2 to sw3. It is a <b>circle</b>.',
          );
          tip(
            'When somebody shouts, a switch passes it on to everybody. In a circle it comes back, and is passed on again, for ever. In a second there are millions. That is a <b>broadcast storm</b>. Switches can protect themselves against it. Are they doing it? On sw1: <code>show spanning-tree</code>',
          );
          chip('ssh sw1');
        },
      ),
      task(
        'On sw1, see if it protects itself against circles',
        '',
        'show spanning-tree',
        (a) => typed(a, 'show spanning-tree', 'show spanning-tree vlan'),
        () => {
          say(
            '<b>"No spanning tree instances exist."</b> Somebody has switched it off, on all three.',
          );
          tip(
            'First stop the storm. Take one cable out of the circle: switch off <b>Gi0/22</b>, the way to sw3.',
          );
        },
        at('sw1', 'show spanning-tree'),
      ),
      task(
        'Stop the storm: open the circle in one place',
        '',
        'interface',
        () =>
          !goesRound(net()) &&
          (works('front', '10.13.10.5') ||
            'The storm is over, but the files are gone too. Switch the right port on again, and take a way <b>between two switches</b> out.'),
        () => {
          say(
            'All lights go out at once. And then, one after the other, they begin to <b>blink</b>. It is the most beautiful thing that you have seen this week.',
          );
          tip(
            'But now Lior’s cable does nothing. A second way is a good thing, if one of them breaks. You only need somebody who closes it, and opens it again when it is needed. That is <b>spanning tree</b>: <code>spanning-tree vlan 1-4094</code>, in the settings, on <b>all three</b> switches.',
          );
          chip('spanning-tree vlan 1-4094', 'end', 'exit', 'ssh sw2', 'ssh sw3');
        },
        inSettings('sw1', 'interface gi0/22', 'shutdown'),
      ),
      task(
        'Switch spanning tree on, on sw1, sw2 and sw3',
        '',
        'spanning-tree vlan',
        (a) => {
          if (goesRound(net()))
            return 'The storm is back! The circle was closed too early. Open it again first.';
          const off = switches.filter((name) => !dev(name).tree.on);
          return (
            !off.length ||
            (a.ok && state.typed === 'spanning-tree vlan' && `Now also on ${off.join(' and ')}.`)
          );
        },
        () => {
          tip(
            'Now you can close the circle again: on sw1, switch <b>Gi0/22</b> on. Then look: <code>show spanning-tree</code>',
          );
          chip('interface gi0/22', 'no shutdown', 'show spanning-tree');
        },
        {
          hintText: () =>
            inSettings(
              switches.find((name) => !dev(name).tree.on) || 'sw1',
              'spanning-tree vlan 1-4094',
            ).hintText(),
        },
      ),
      task(
        'Close the circle again, and find a port that is BLK (closed)',
        '',
        'show spanning-tree',
        (a) => {
          if (goesRound(net())) return 'A storm again! Spanning tree has to be on, everywhere.';
          if (!port('sw1', 'Gi0/22').up && !hasLink(net(), 'sw1', 'Gi0/22')) return false;
          if (!typed(a, 'show spanning-tree', 'show spanning-tree vlan')) return false;
          return (
            /BLK/.test(a.out) ||
            `Not on this switch. Here every way is open. Look at the others${closedPorts(net()).size ? '' : ', when all cables are on'}.`
          );
        },
        () => {
          say(
            '<b>Altn BLK.</b> One port is closed, and it waits. If another cable breaks, it opens by itself. Nobody has to get up at night.',
          );
          tip(
            'One more thing. One switch is the <b>root</b>, the middle of the tree. If nobody chooses, it is the one with the lowest number from the factory, and that can be the oldest box in the house. Make it sw1: <code>spanning-tree vlan 1-4094 root primary</code>',
          );
          chip('spanning-tree vlan 1-4094 root primary');
        },
        {
          hintText: () => {
            // First close the circle. Then go to the switch that has closed a port.
            if (!port('sw1', 'Gi0/22').up)
              return inSettings('sw1', 'interface gi0/22', 'no shutdown').hintText();
            const [name = 'sw3'] = [...closedPorts(net())][0]?.split(' ') || [];
            return at(name, 'show spanning-tree').hintText();
          },
        },
      ),
      task(
        'Make sw1 the root',
        '',
        'spanning-tree vlan',
        (a) =>
          (rootOf(net())?.name === 'sw1' && dev('sw1').tree.priority < 32768) ||
          (a.ok &&
            /root/.test(state.typed || '') &&
            `That was ${state.console?.device}. It should be sw1.`),
        () => {
          say('It is one in the morning. The network is calm.');
          okafor('The guests say that the Wi-Fi in the lobby is slow. There are three guests.');
          tip(
            'Wi-Fi is like a room where people talk. Listen who else is there: go back to the reception with <code>exit</code>, and <code>sudo iw dev wlan0 scan</code>',
          );
          chip(
            'end',
            'exit',
            'sudo iw dev wlan0 scan',
            'sudo iw dev wlan0 scan | grep -E "SSID|signal|channel"',
          );
        },
        inSettings('sw1', 'spanning-tree vlan 1-4094 root primary'),
      ),
      task(
        'Listen to the air: which Wi-Fi is there, and on which channel?',
        '',
        'iw scan',
        (a) => /iw dev/.test(a.raw) && /channel/i.test(a.out),
        () => {
          say(
            'The bakery on 6, the hotel on 1. And the lobby on <b>4</b>, right in the middle, so it disturbs <i>both</i>.',
          );
          tip(
            'In the 2.4 GHz band, only <b>1, 6 and 11</b> do not touch each other. The signal is in <b>dBm</b>: -40 is loud, -86 is somebody very far away. So which one is free? And look at the last line: <b>none</b>. No lock at all.',
          );
          chip(
            'nano /etc/hostapd/hostapd.conf',
            'cat /etc/hostapd/hostapd.conf',
            'sudo systemctl restart hostapd',
          );
        },
        at('front', 'sudo iw dev wlan0 scan'),
      ),
      task(
        'In /etc/hostapd/hostapd.conf, choose the free channel, and lock the Wi-Fi with wpa=2 and wpa_key_mgmt=SAE. Then restart hostapd',
        '',
        ['channel 1, 6, 11', 'WPA3'],
        (a) => {
          const radio = readRadio(inside('/etc/hostapd/hostapd.conf'));
          if (!a.saved && !/systemctl/.test(a.raw)) return false;
          if (radio.channel !== '11')
            return /^(1|6)$/.test(radio.channel)
              ? `Channel ${radio.channel} is a good number, but somebody loud is on it already.`
              : `Channel ${radio.channel || '?'} talks into its neighbours. Only 1, 6 and 11 are free of each other, and one of them is nearly empty here.`;
          if (radio.wpa !== '2')
            return 'The channel is right. But there is still no lock: <code>wpa=2</code> switches it on.';
          if (!/SAE/.test(radio.wpa_key_mgmt || ''))
            return 'Now say which lock. <code>wpa_key_mgmt=SAE</code> is WPA3, the newest one.';
          if (!radio.sae_password && !radio.wpa_passphrase)
            return 'A lock needs a key: <code>sae_password=</code> and a few words.';
          return (
            (a.ok && /systemctl (re)?start hostapd|systemctl reload hostapd/.test(a.raw)) ||
            'The file is good. The Wi-Fi reads it when it starts: <code>sudo systemctl restart hostapd</code>'
          );
        },
        () => {
          say(
            'Three guests look up from their phones, surprised, like people who have just been let out of a lift.',
          );
          say(
            'Two in the morning. Everything works. There is only one thing left, on Gi0/13, and it is in no vlan that you know.',
          );
          say('This time you take the stairs. The thin door is open.');
          ruth(
            'Come in, love. Mind the wires. I am <b>Ruth</b>. I have been the exchange for this house since before it was this house.',
          );
        },
        {
          ...lines('nano /etc/hostapd/hostapd.conf', 'sudo systemctl restart hostapd'),
          fill: GOOD_RADIO,
        },
      ),
      { choice: 'ruth' },
      () => {
        say(
          'The room is small and warm. A lamp, a chair, a wall full of old plugs, and one new cable. People from everywhere have a number that somebody gave them once. They dial it at night, when nobody else is awake. She picks up.',
        );
        ruth('On Monday they will find me with all their new machines, won’t they?');
        say('Not if she has a place of her own.');
        tip(
          'Give the exchange its own vlan, <b>13</b>, on sw1, with a name. Then put <b>Gi0/13</b> into it. And give the gate a door there: <b>eth0.13</b>, with <b>10.13.13.1/24</b>. Then her calls still find the way.',
        );
        chip(
          'ssh sw1',
          'vlan 13',
          'name exchange',
          'switchport access vlan 13',
          'ssh gate',
          'sudo ip link add link eth0 name eth0.13 type vlan id 13',
        );
      },
      task(
        'On sw1, make vlan 13 with a name, and put port Gi0/13 into it',
        '',
        ['vlan', 'switchport access vlan'],
        () => {
          const { vlans } = dev('sw1');
          if (!vlans[13] || !access('sw1', '13', 13)) return false;
          return (
            !/^VLAN/.test(vlans[13]) ||
            'It works, but it has no name. <code>vlan 13</code>, <code>name exchange</code>'
          );
        },
        () => {
          say(
            `Vlan 13, <b>${dev('sw1').vlans[13].replace(/[<>&]/g, '')}</b>. It is official now, in the only list that nobody in this house ever reads.`,
          );
          tip('Now the gate.');
        },
        inSettings(
          'sw1',
          'vlan 13',
          'name exchange',
          'interface gi0/13',
          'switchport access vlan 13',
        ),
      ),
      task(
        'On the gate, make a door for vlan 13 (10.13.13.1/24), and ping the exchange (10.13.13.13) from the reception',
        '',
        'eth0.10',
        (a) => {
          if (
            a.name === 'ping' &&
            state.machine === 'front' &&
            state.pinged?.ok &&
            state.pinged.address === '10.13.13.13'
          )
            return true;
          return works('front', '10.13.13.13') && state.machine === 'gate'
            ? 'The door is open. Go back to the reception, and ping her.'
            : false;
        },
        () => {
          say('Upstairs, a small bell rings, once.');
          ruth('There you are. I can hear you very well.');
          say(
            'It gets light behind the harbour. In two hours, a man with big scissors will open this tower, and talk about its forty floors.',
          );
        },
        {
          hintText: () =>
            (works('front', '10.13.13.13')
              ? at('front', 'ping -c 2 10.13.13.13')
              : at(
                  'gate',
                  'sudo ip link add link eth0 name eth0.13 type vlan id 13',
                  'sudo ip link set eth0.13 up',
                  'sudo ip addr add 10.13.13.1/24 dev eth0.13',
                )
            ).hintText(),
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      ruth: {
        options: [
          [
            '"Who calls you?"',
            () => {
              state.trust++;
              ruth(
                'A gentleman in Lisbon. A girl on a night bus. A lorry driver who sings. People who cannot sleep, love. There are more of them than you think.',
              );
            },
          ],
          [
            '"Does anybody know that you are here?"',
            () => {
              state.trust++;
              ruth('The people who need to. And now you.');
            },
          ],
          [
            '"You nearly broke the whole building."',
            () => {
              changeMeter(-3);
              ruth(
                '<i>I</i> did? I have had one cable since 1974. It was the nice young man with the lifts.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Tell nobody. Leave the plan as it is', () => finish('secret')],
          ['Tell Mrs. Okafor the truth', () => finish('truth')],
          ['Ask Lior to connect the wire in the lift', () => finish('lift')],
        ],
      },
    },
    endings: {
      secret: [
        'There never is',
        'You give Mrs. Okafor the plan. Forty floors, three vlans, three switches. She reads it carefully. "And this?" she says, and puts her finger on a very small 13. "That is a number that nobody wants," you say. She looks at you, and at the ceiling. "Good," she says. "Then nobody will look for it."',
      ],
      truth: [
        'Forty-one floors',
        'Mrs. Okafor goes up alone. She is away for an hour. When she comes back, her eyes are red, and she has a cup in her hand that is older than you. "She remembers my mother’s voice," she says. On the new sign in the lobby, in small letters, between 12 and 14, it says: <b>Exchange. Open at night.</b>',
      ],
      lift: [
        'The button',
        'It takes Lior four minutes. The button is old, from a box that he has kept for years, and it glows. "Who is going to press that?" he says. That evening, a girl in a yellow coat gets out of a night bus, goes through the lobby, and presses it, as if she had always known that it would be there.',
      ],
    },
    outro: () =>
      say(
        '<b>The end of part 3.</b> You went from the cable up to the web page. You heard TCP say hello, taught a switch, built walls out of numbers, and stopped a storm. This is what people do who keep the networks of schools, hospitals and airports running.',
      ),
  },
};
