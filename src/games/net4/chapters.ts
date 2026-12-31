/** Off the Map: part 4 of the networking story, and the end of it. */
import { readAddress, samePrefix, show, showPrefix } from '../../engine/network/addresses';
import { chooseRoute } from '../../engine/network/lab';
import { bgpTables, ospfFriends, talks } from '../../engine/network/routing';
import { publicOf, tunnelProblem } from '../../engine/network/tls';
import { at, dev, inSettings, net, on, port, typed, works } from '../../engine/network/game';
import { inside, lines, task, used } from '../../engine/bash/task';
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import {
  breakAll,
  certIsGood,
  cut,
  fifth,
  first,
  fourth,
  GATE_SECRET,
  NGINX_GOOD,
  OURS,
  p,
  SCHOOL6,
  second,
  steal,
  third,
} from './islands';

const noor = speaker('NOOR', 260);
const captain = speaker('HALLORAN', 130);
const doctor = speaker('ABIODUN', 210);
const teo = speaker('TEO', 380);

export const glossary: Record<string, string> = {
  'show ip route': 'router: every network that it knows, and the way there',
  'ip route': 'router: type in a way by hand',
  'the way back': 'an answer needs a way too. If only one direction works, you hear nothing',
  'router ospf': 'router: tell the other routers what you know, and find the cheapest way',
  'network ... area 0': 'router: use OSPF on the ports with these addresses',
  'show ip ospf neighbor': 'router: which routers it talks to. Full is good',
  distance:
    'how much a router trusts something: typed in 1, BGP from outside 20, OSPF 110. Lower wins',
  'AS number': 'every company on the internet has one. Ours is 64500',
  'router bgp': 'router: talk to the routers of other companies',
  'neighbor ... remote-as': 'router: who we talk to, and which number they must have',
  'show bgp summary':
    'router: the neighbours. A number is good, and "Active" means that nobody answers',
  'network 203.0.113.0/24': 'router, in BGP: tell the world that this network is here',
  'show ip bgp': 'router: all ways that others told us, with the companies in between',
  'the most exact way wins': 'a /25 beats a /24, whoever says it',
  IPv6: 'the new, long addresses. There are enough for every grain of sand',
  '::': 'stands for a row of zeros, once in every address',
  'fe80::': 'an address that only works on your own cable. Everybody has one',
  'ip -6': 'the same ip command, for IPv6',
  AAAA: 'what DNS calls an IPv6 address. An IPv4 address is an A',
  certificate: 'says who a website is, signed by somebody that your browser trusts',
  'openssl s_client': 'looks at the certificate of a website',
  'certbot renew': 'gets new certificates, before the old ones run out',
  'systemctl reload nginx': 'lets the web server read its settings and certificates again',
  VPN: 'a tunnel through a network that you do not trust',
  'wg genkey': 'makes a secret key. wg pubkey makes the public one from it',
  'wg-quick up': 'opens the tunnel. wg show tells if the other side answers',
  upstream: 'in nginx.conf: the list of servers that share the work',
  'nginx -t': 'checks the settings before you use them',
  'load balancer': 'one address in front, and many servers behind it',
};
export const concepts = [
  'the way back',
  'distance',
  'AS number',
  'the most exact way wins',
  'IPv6',
  '::',
  'fe80::',
  'AAAA',
  'certificate',
  'VPN',
  'upstream',
  'load balancer',
  'network 203.0.113.0/24',
  'network ... area 0',
];

const CLINIC = '10.2.0.9';
const SCHOOL = '10.3.0.9';
const WORLD = '198.51.100.7';
const pinged = (a: any, address: string, ok = true) =>
  a.name === 'ping' && state.pinged?.address === address && state.pinged.ok === ok;
/** Where does this router send a packet for this address? */
const via = (router: string, address: string) => {
  const route = chooseRoute(net(), router, readAddress(address)!);
  return route?.via ? show(route.via) : null;
};
const friends = (router: string) => ospfFriends(net(), router).length;
const announces = (router: string, text: string) =>
  !!bgpTables(net())[router]?.some(
    (path) => !path.via && path.valid && samePrefix(path.to, p(text)),
  );
const file = (name: string) => inside(`/home/you/${name}`);
const OSPF = ['router ospf', 'network 10.0.0.0/8 area 0'];

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Three routers',
    line: 'A cable in the sea is broken, and the school is gone. The way around it is there, but the routers do not know that.',
    look: 'islands',
    room: 'sea',
    teach: [
      'show ip route',
      'ip route',
      'the way back',
      'router ospf',
      'network ... area 0',
      'show ip ospf neighbor',
      'distance',
    ],
    know: ['ping -c 2', 'traceroute', 'ssh sorrel'],
    computer: first,
    intro() {
      say(
        'November. Three small islands, far out: <b>Sorrel</b>, <b>Brae</b> and <b>Tern</b>. Forty thousand people live here, and one of them, Noor, has left the ambulance to run their network. She asked you to come for a week. "It is quiet," she said.',
        'On the second day, there is a storm. You sit in the harbour office on Sorrel, and Teo calls on the radio.',
      );
      teo(
        'This is Tern. The school has no internet, and I have twenty-two children here who have just noticed it.',
      );
      noor(
        'The plan of the network is in <b>islands.txt</b>. The clinic is on Brae, and the school is on Tern.',
      );
      tip(
        'First: what works, and what does not? <code>ping -c 2 10.2.0.9</code> is the clinic, and <code>10.3.0.9</code> is the school.',
      );
      chip('islands.txt', 'ping -c 2 10.2.0.9', 'ping -c 2 10.3.0.9');
    },
    steps: [
      task(
        'Ask the school (10.3.0.9) if it is there',
        'ping -c 2 10.3.0.9',
        [],
        (a) => pinged(a, SCHOOL, false),
        () => {
          say(
            'Read who answers. It is not the school. It is <b>10.0.12.2</b>, the router on <b>Brae</b>, and it says: I do not know how to go on.',
          );
          tip('See the whole way: <code>traceroute 10.3.0.9</code>');
          chip('traceroute 10.3.0.9');
        },
      ),
      task(
        'See how far your packets get',
        'traceroute 10.3.0.9',
        [],
        (a) => a.name === 'traceroute' && /10\.0\.12\.2/.test(a.out),
        () => {
          say(
            'Sorrel, then Brae, and there it ends. You look at the plan. From Brae to Tern there is a cable, at the bottom of the sea. And from Sorrel to Tern there is <b>another one</b>.',
          );
          say('Why does nobody use it?');
          tip(
            'Ask the router on your own island. Go in with <code>ssh sorrel</code>. It speaks like the switch in the tower. Then: <code>show ip route</code>',
          );
          chip('ssh sorrel', 'show ip route');
        },
      ),
      task(
        'On the router sorrel, see which ways it knows',
        '',
        'show ip route',
        (a) => on('sorrel') && (state.typed || '').startsWith('show ip route') && a.ok,
        () => {
          say(
            '<b>C</b> is a cable of its own. <b>S</b> means static: somebody typed it in, years ago. To 10.3.0.0/16, "via 10.0.12.2". Over Brae. Always, whatever happens.',
          );
          tip(
            'Take that line away, and type in a better one: Tern is at the other end of the second cable, <b>10.0.13.2</b>. In the settings: <code>no ip route 10.3.0.0/16 10.0.12.2</code>, and then <code>ip route 10.3.0.0/16 10.0.13.2</code>',
          );
          chip(
            'configure terminal',
            'no ip route 10.3.0.0/16 10.0.12.2',
            'ip route 10.3.0.0/16 10.0.13.2',
          );
        },
        at('sorrel', 'show ip route'),
      ),
      task(
        'On sorrel, send everything for 10.3.0.0/16 straight to Tern (10.0.13.2)',
        '',
        'ip route',
        (a) =>
          via('sorrel', SCHOOL) === '10.0.13.2' ||
          (a.ok &&
            /^ip route/.test(state.typed || '') &&
            'The old line is still there, and it was first. Take it away: <code>no ip route 10.3.0.0/16 10.0.12.2</code>'),
        () => {
          tip(
            'Try it. Go back to your computer with <code>end</code> and <code>exit</code>, and ping the school.',
          );
          chip('end', 'exit', 'ping -c 2 10.3.0.9');
        },
        inSettings('sorrel', 'no ip route 10.3.0.0/16 10.0.12.2', 'ip route 10.3.0.0/16 10.0.13.2'),
      ),
      task(
        'Ping the school again',
        '',
        [],
        (a) => pinged(a, SCHOOL, false) && state.machine === 'noc',
        () => {
          say('Nothing. And this time it is <b>really</b> nothing. No router complains.');
          teo('That is funny. The light here blinks every time. Something <i>arrives</i>.');
          tip(
            'Your question gets there. So who is missing? <b>The answer.</b> It needs a way home too, and Tern still sends everything for you over the broken cable. This is the mistake that costs people the most hours.',
          );
          chip('ssh tern', 'show ip route');
        },
        at('noc', 'ping -c 2 10.3.0.9'),
      ),
      task(
        'On the router tern, show it the way back to you: 10.1.0.0/16 over 10.0.13.1',
        '',
        ['the way back', 'ip route'],
        (a) =>
          works('noc', SCHOOL) ||
          (on('tern') &&
            a.ok &&
            /^ip route/.test(state.typed || '') &&
            'It is not that one yet. You are in 10.1.0.0/16, and the cable from Tern to Sorrel ends at 10.0.13.1.'),
        () => {
          teo('It is back! I have to stop now. Nobody looks at me any more.');
          noor(
            'Good. And tomorrow another cable breaks, and we do this again. At three in the morning, in the rain.',
          );
        },
        inSettings('tern', 'ip route 10.1.0.0/16 10.0.13.1'),
      ),
      { choice: 'night' },
      () => {
        say(
          'What if the routers talked to each other? "I am Brae, I know the clinic. My cable to Tern is broken." Then every one of them could find the best way by itself.',
        );
        tip(
          'That is what <b>OSPF</b> does. It takes two lines, on every router: <code>router ospf</code>, and <code>network 10.0.0.0/8 area 0</code>. That means: talk on all ports whose address begins with 10. Do it on <b>sorrel, brae and tern</b>.',
        );
        chip(
          'router ospf',
          'network 10.0.0.0/8 area 0',
          'end',
          'exit',
          'ssh brae',
          'ssh tern',
          'ssh sorrel',
        );
      },
      task(
        'Switch OSPF on, on all three routers',
        '',
        ['router ospf', 'network ... area 0'],
        (a) => {
          const missing = ['sorrel', 'brae', 'tern'].filter(
            (name) => !dev(name).ospf?.networks.length,
          );
          if (!missing.length)
            return (
              friends('sorrel') === 2 ||
              'All three have it, but they do not all hear each other. Compare: <code>show running-config</code>. The area has to be the same everywhere.'
            );
          return a.ok && state.typed === 'network area' && `Good. Now ${missing.join(' and ')}.`;
        },
        () => {
          tip('On sorrel, see who it talks to now: <code>show ip ospf neighbor</code>');
          chip('show ip ospf neighbor');
        },
        {
          hintText: () =>
            inSettings(
              ['sorrel', 'brae', 'tern'].find((name) => !dev(name).ospf?.networks.length) ||
                'sorrel',
              ...OSPF,
            ).hintText(),
        },
      ),
      task(
        'On sorrel, see which routers it talks to',
        '',
        'show ip ospf neighbor',
        (a) => on('sorrel') && typed(a, 'show ip ospf neighbor') && /Full/.test(a.out),
        () => {
          say('Two neighbours, both <b>Full</b>. They have told each other everything.');
          say(
            'But look at <code>show ip route</code>. For the clinic and the school there is an <b>O</b> now, and it is not used. The <b>S</b> is still there, and the S wins.',
          );
          tip(
            'A router trusts some things more than others. That is called the <b>distance</b>: typed in by a person is 1, and OSPF is 110. The lower number wins. So take the two old lines away: <code>no ip route 10.2.0.0/16 10.0.12.2</code>, and the one for the school.',
          );
          chip(
            'show ip route',
            'configure terminal',
            'no ip route 10.2.0.0/16 10.0.12.2',
            'no ip route 10.3.0.0/16 10.0.13.2',
          );
        },
        at('sorrel', 'show ip ospf neighbor'),
      ),
      task(
        'On sorrel, take all routes away that were typed in by hand, and let OSPF do it',
        '',
        'distance',
        () => !dev('sorrel').routes.length && works('noc', CLINIC) && works('noc', SCHOOL),
        () => {
          captain(
            'Harbour office, this is the <i>Petrel</i>. I have your cable on my deck. Give me ten minutes, and you can have it back.',
          );
          cut(net(), 'brae', 'tern', false);
          say(
            'Ten minutes later, a small line appears on Brae and on Tern, all by itself. Nobody had to call anybody.',
          );
          tip(
            'Now be the storm. Switch off the cable from Sorrel to Tern, <b>eth2</b> on sorrel, and see what happens to the school.',
          );
          chip('interface eth2', 'shutdown', 'end', 'exit', 'traceroute 10.3.0.9');
        },
        {
          hintText: () =>
            inSettings(
              'sorrel',
              ...dev('sorrel').routes.map(
                (route) => `no ip route ${showPrefix(route.to)} ${show(route.via!)}`,
              ),
            ).hintText(),
        },
      ),
      task(
        'Switch off eth2 on sorrel. Then, from your computer, see which way packets go to the school',
        '',
        ['router ospf'],
        (a) => {
          if (port('sorrel', 'eth2').up)
            return (
              a.name === 'traceroute' &&
              'The cable is still on. On sorrel: <code>interface eth2</code>, <code>shutdown</code>'
            );
          return (
            a.name === 'traceroute' &&
            state.traced?.ok &&
            state.traced.address === SCHOOL &&
            state.traced.hops.includes('brae')
          );
        },
        () => {
          say(
            'Sorrel, Brae, Tern. They found the way around, in less time than you need to stand up.',
          );
          teo('Was there something? One child looked up for a second.');
          port('sorrel', 'eth2').up = true;
          say('You switch the cable on again.');
        },
        {
          hintText: () =>
            (port('sorrel', 'eth2').up
              ? inSettings('sorrel', 'interface eth2', 'shutdown')
              : at('noc', 'traceroute 10.3.0.9')
            ).hintText(),
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      night: {
        options: [
          [
            '"I will write down how it works, for next time."',
            () => {
              state.trust++;
              noor('Please. But I would rather have no next time.');
            },
          ],
          [
            '"Can the routers not find that out themselves?"',
            () => {
              state.trust++;
              noor(
                'That is exactly what I asked before I bought them. The man said yes. Then he left.',
              );
            },
          ],
          [
            '"I can do that. I like the rain."',
            () => {
              changeMeter(-4);
              noor('You say that now.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Go to the harbour and watch the ship', () => finish('ship')],
          ['Ask Teo what the children are learning', () => finish('school')],
          ['Look at the map of all cables in the world', () => finish('map')],
        ],
      },
    },
    endings: {
      ship: [
        'The Petrel',
        'The ship lies outside the harbour with all its lights on. On its deck, two people sit under an umbrella and join two ends of glass, each as thin as a hair. It takes them an hour. Captain Halloran stands behind them and holds a torch, and does not say a word.',
      ],
      school: [
        'Twenty-two answers',
        '"What is the internet?" Teo has asked them. He reads you the answers over the radio. "It is in the phone." "It is my brother." And a girl named Ines: "It is a very long cable, and then another one."',
      ],
      map: [
        'Glass at the bottom of the sea',
        'There are more than five hundred of them. Nearly everything that anybody says to somebody on another continent goes through one of these lines. The one that ends here is so thin on the map that you think at first it is a hair on the screen.',
      ],
    },
    outro: () =>
      say(
        'In the night the wind gets stronger. At four, all three islands are fine. It is the rest of the world that is gone.',
      ),
  },

  2: {
    name: 'Off the map',
    line: 'The islands talk to each other, but nobody out there knows that they exist. Tell the world who you are. Then somebody else says that he is you.',
    look: 'islands',
    room: 'world',
    teach: [
      'AS number',
      'show bgp summary',
      'router bgp',
      'neighbor ... remote-as',
      'network 203.0.113.0/24',
      'show ip bgp',
      'the most exact way wins',
    ],
    know: ['ping -c 2', 'ssh sorrel', 'show ip route', 'configure terminal'],
    computer: second,
    intro() {
      say(
        'Four in the morning. The harbour office smells of coffee and wet coats. The three islands reach each other. But the bank, the weather and the whole rest of the internet are gone.',
      );
      noor('It was fine until I changed something. One number. I was tired.');
      say(
        'Between the islands, the routers trust each other. The internet is something else: about eighty thousand companies, and everybody has a network of their own. They talk with <b>BGP</b>. Every one has a number, the <b>AS number</b>. The islands are <b>64500</b>.',
      );
      tip(
        'Try the world first: <code>ping -c 2 198.51.100.7</code>. Then go to sorrel, and ask who it talks to: <code>show bgp summary</code>',
      );
      chip('ping -c 2 198.51.100.7', 'ssh sorrel', 'show bgp summary', 'cat islands.txt');
    },
    steps: [
      task(
        'On sorrel, see how the conversation with the outside world is going',
        '',
        ['show bgp summary', 'AS number'],
        (a) => typed(a, 'show bgp summary', 'show ip bgp summary') && on('sorrel'),
        () => {
          say(
            'One neighbour, 192.0.2.1. On the right it says <b>Active</b>. That sounds good, and it is not. It means: I am trying, and nobody answers.',
          );
          tip(
            'Look at the number under <b>AS</b>. Then look at the plan: <b>north</b> is AS <b>64510</b>. BGP only talks if both sides say exactly the number that the other one expects.',
          );
          chip('configure terminal', 'router bgp 64500', 'neighbor 192.0.2.1 remote-as 64510');
        },
        at('sorrel', 'show bgp summary'),
      ),
      task(
        'On sorrel, correct the number of the neighbour 192.0.2.1: it is 64510',
        '',
        ['router bgp', 'neighbor ... remote-as'],
        () => !!talks(net(), 'sorrel', '192.0.2.1'),
        () => {
          say('64501, 64510. Two digits, the wrong way round. Forty thousand people.');
          tip('Look again: <code>end</code>, <code>show bgp summary</code>');
          chip('end', 'show bgp summary');
        },
        inSettings('sorrel', 'router bgp 64500', 'neighbor 192.0.2.1 remote-as 64510'),
      ),
      task(
        'See if they are talking now',
        '',
        'show bgp summary',
        (a) => typed(a, 'show bgp summary', 'show ip bgp summary') && on('sorrel'),
        () => {
          say(
            'Where it said Active, there is a <b>1</b> now: north has told you about one network. On the real internet that would be a million.',
          );
          say(
            'And on the far right there is a <b>1</b> too: one network that <b>you</b> have told them about. But that is only the same one, back again. Like a child who repeats everything.',
          );
          tip(
            `So the world still does not know that you exist. Say it: <code>address-family ipv4 unicast</code>, and <code>network ${OURS}</code>. That is called to <b>announce</b> a network.`,
          );
          chip(
            'configure terminal',
            'router bgp 64500',
            'address-family ipv4 unicast',
            `network ${OURS}`,
          );
        },
        at('sorrel', 'show bgp summary'),
      ),
      task(
        `Tell the world that ${OURS} is here`,
        '',
        'network 203.0.113.0/24',
        () => announces('sorrel', OURS) && works('noc', WORLD),
        () => {
          say(
            'It takes a moment. Then every phone on three islands makes a sound, all at once. You can hear it through the window.',
          );
          tip('See the way that your packets take: <code>show ip bgp</code>');
          chip('end', 'show ip bgp');
        },
        inSettings('sorrel', 'router bgp 64500', 'address-family ipv4 unicast', `network ${OURS}`),
      ),
      task(
        'On sorrel, see which networks BGP knows, and the way there',
        '',
        'show ip bgp',
        (a) => on('sorrel') && typed(a, 'show ip bgp', 'show bgp ipv4 unicast'),
        () => {
          say(
            'To 198.51.100.0/24 the path is <b>64510 64600</b>. First north, and then a company that is really far away. That is the whole secret of the internet: everybody tells their neighbours what they know, and adds their own number in front.',
          );
          noor('It works. I will never type a number again after midnight.');
        },
        at('sorrel', 'show ip bgp'),
      ),
      { choice: 'mistake' },
      () => {
        steal();
        say('At six it gets light. At ten past six, everything is gone again.');
        noor('I did not touch <i>anything</i>.');
        tip(
          'Look from outside. Many companies have a router where everybody may <b>look</b>. People call it a looking glass. This one is far away: <code>ssh far</code>. There: <code>show ip bgp</code>',
        );
        chip('end', 'exit', 'ping -c 2 198.51.100.7', 'ssh far', 'show ip bgp');
      },
      task(
        'On the router far, see what the world thinks about our network',
        '',
        ['show ip bgp', 'the most exact way wins'],
        (a) => on('far') && a.ok && /203\.0\.113\.0\/25/.test(a.out),
        () => {
          say(
            `There are two lines about you. <b>203.0.113.0/24</b>, by way of 64500. That is us. And <b>203.0.113.0/25</b>, by way of 64530, 64540 and <b>64520</b>. Who is that?`,
          );
          say('Somebody says that half of our network is his. And the world believes him.');
          tip(
            'Routers have one simple rule: <b>the most exact way wins</b>. A /25 is smaller than a /24, so it is more exact, whoever says it. This happens in real life. In 2008 a whole country took YouTube offline like this, by accident, for two hours.',
          );
        },
        at('far', 'show ip bgp'),
      ),
      { choice: 'thief' },
      () => {
        tip(
          'Until somebody picks up the phone there, be <b>just as exact</b>. Announce the two halves yourself. BGP only announces what the router really has, so first give it those: <code>ip route 203.0.113.0/25 lan0</code> and <code>ip route 203.0.113.128/25 lan0</code>. Then announce both.',
        );
        chip(
          'ssh sorrel',
          'configure terminal',
          'ip route 203.0.113.0/25 lan0',
          'ip route 203.0.113.128/25 lan0',
          'router bgp 64500',
          'address-family ipv4 unicast',
          'network 203.0.113.0/25',
          'network 203.0.113.128/25',
        );
      },
      task(
        'On sorrel, announce the two halves of your network: 203.0.113.0/25 and 203.0.113.128/25',
        '',
        ['the most exact way wins', 'network 203.0.113.0/24'],
        () => {
          const { networks } = dev('sorrel').bgp!;
          const said = ['203.0.113.0/25', '203.0.113.128/25'].filter((one) =>
            networks.some((mine) => samePrefix(mine, p(one))),
          );
          if (said.length < 2) return false;
          const have = said.filter((one) => announces('sorrel', one));
          return (
            have.length === 2 ||
            'You say it, but the router does not have it, so nobody hears it. <code>ip route 203.0.113.0/25 lan0</code>, and the same for the other half.'
          );
        },
        () => {
          say(
            works('noc', WORLD)
              ? 'The phones on the islands make their sound again. This time it sounds a little annoyed.'
              : 'You wait.',
          );
          say(
            'Now both of you are equally exact. Then the <b>shorter</b> way wins, the one with fewer companies in it. Ours has two, and theirs has three.',
            'At twenty to seven, a very sleepy man calls. He works at 64520, in a city that you have never heard of. He wanted to block one website, and typed it into the wrong router. "Is it true that you are an <i>island</i>?" he says.',
          );
          output('203.0.113.0/25 by way of 64520: gone');
          const { south } = net().devices;
          south.bgp!.networks = [];
          south.routes = [];
          tip(
            'On the real internet, nobody listens to anything smaller than a /24. Our islands are small, so the story cheats a little. And today many companies <b>sign</b> their networks, so that others can check who is allowed to announce them. That is called <b>RPKI</b>.',
          );
        },
        inSettings(
          'sorrel',
          'ip route 203.0.113.0/25 lan0',
          'ip route 203.0.113.128/25 lan0',
          'router bgp 64500',
          'address-family ipv4 unicast',
          'network 203.0.113.0/25',
          'network 203.0.113.128/25',
        ),
      ),
      task(
        'Go back to your computer, and make sure that the world (198.51.100.7) answers',
        '',
        [],
        (a) => pinged(a, WORLD) && state.machine === 'noc',
        () =>
          say(
            'There it is. Forty thousand people are on the map again, and nearly all of them were asleep.',
          ),
        at('noc', 'ping -c 2 198.51.100.7'),
      ),
      { choice: 'end' },
    ],
    choices: {
      mistake: {
        options: [
          [
            '"Everybody has done this once."',
            () => {
              state.trust++;
              noor(
                'In 2021, one wrong command took Facebook off the internet, for six hours. They could not get into their own building, because the doors were on the network. I think about that a lot.',
              );
            },
          ],
          [
            '"Next time, two people look at it."',
            () => {
              state.trust++;
              noor('Yes. You type, and I read it out loud. That is how we did it with medicine.');
            },
          ],
          [
            '"How can one number do that?"',
            () => {
              changeMeter(-2);
              noor('How can one cable do that? It is a very thin world.');
            },
          ],
        ],
      },
      thief: {
        options: [
          [
            'Call 64520 and ask, politely',
            () => {
              state.trust++;
              state.carry.calm = 1;
              say(
                'It rings for a long time. You leave a message, slow and friendly, with your number, twice. It is six in the morning there too.',
              );
            },
          ],
          [
            'Announce something of <i>theirs</i>',
            () => {
              changeMeter(-10);
              noor('No! Then there are two countries without internet.');
              say('She is right. You take your hands off the keys.');
            },
          ],
          [
            'Write down what you see, with the time',
            () => {
              state.trust++;
              state.carry.calm = 1;
              say(
                '06:10, 203.0.113.0/25, by way of 64530 64540 64520. When people are shouting at each other later, this one line is worth more than anything.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Sleep, finally', () => finish('sleep')],
          ['Send the sleepy man a postcard', () => finish('card')],
          ['Draw the internet on the window', () => finish('window')],
        ],
      },
    },
    endings: {
      sleep: [
        'Under a wet coat',
        'You sleep on the floor of the harbour office, under Noor’s coat. In your dream, a voice reads out numbers, very slowly, and after each one, somebody far away says: "I know them."',
      ],
      card: [
        'Yes, it is an island',
        'On the postcard there is a sheep, in front of a lot of sea. "It is true," you write. Three weeks later one comes back. It shows a very ugly office building. "This is where I sit," it says. "Second window. I am sorry. It looks nice where you are."',
      ],
      window: [
        'It is only neighbours',
        'You draw circles on the wet glass, and lines between them. When you are done, Noor looks at it for a while. "Nobody is in the middle," she says. "No," you say. "It is only neighbours. All the way."',
      ],
    },
    outro: () =>
      say('The next morning a letter comes, by boat. The islands have run out of numbers.'),
  },

  3: {
    name: 'Enough for everybody',
    line: 'There are no addresses left. The new ones are long and strange, and there are so many that nobody will ever have to share again.',
    look: 'islands',
    room: 'stars',
    teach: ['IPv6', 'fe80::', '::', 'ip -6', 'AAAA'],
    know: ['ip addr', 'ping -c 2', 'dig', 'curl'],
    computer: third,
    intro() {
      say(
        '"Dear islands," it says in the letter, "we have no more of the old addresses. Nobody has. Here are some of the new ones." Then there is a line that looks like a mistake: <b>2001:db8:13::/48</b>.',
      );
      noor(
        'An old address has four numbers. There are four billion of them, and that is not even one for every person. This is <b>IPv6</b>.',
      );
      say('Eight blocks, with letters in them. You look at it like at a new alphabet.');
      tip(
        'The surprise is that you already have one. Every device makes one for itself. Look: <code>ip -6 addr</code>',
      );
      chip('ip -6 addr', 'islands.txt');
    },
    steps: [
      task(
        'See which IPv6 address your computer has already',
        'ip -6 addr',
        ['ip -6', 'fe80::', 'IPv6'],
        (a) => a.name === 'ip' && /fe80::/.test(a.out),
        () => {
          say(
            '<b>fe80::</b> and so on. Your computer made it itself, out of its MAC address. It only works on your own cable. It is like calling somebody "you there": fine in a room, useless in a letter.',
          );
          say(
            'For the world you need a real one. The network of the harbour office is <b>2001:db8:13:1::/64</b>, and you get number 9. Written out in full:',
          );
          output('2001:0db8:0013:0001:0000:0000:0000:0009');
          tip(
            'Nobody writes it like that. Two rules make it short. In every block, zeros <b>in front</b> can go: <code>0013</code> becomes <code>13</code>. And <b>one</b> row of blocks that are all zero becomes <code>::</code>. Only one, or nobody knows how long it was.',
          );
          chip('sudo ip -6 addr add ', ' dev eth0');
        },
      ),
      task(
        'Give eth0 that address, as short as you can write it, with /64 behind it',
        'sudo ip -6 addr add 2001:db8:13:1::9/64 dev eth0',
        ['::', 'ip -6'],
        (a) => {
          const mine = port('noc', 'eth0')
            .addresses.filter((one) => one.v === 6)
            .map(showPrefix);
          if (!mine.includes('2001:db8:13:1::9/64'))
            return (
              a.ok &&
              mine.length > 0 &&
              `That is ${mine[0]}, and it should be number 9 in 2001:db8:13:1. Take it away with <code>sudo ip -6 addr del ${mine[0]} dev eth0</code>, and compare block by block.`
            );
          return true;
        },
        () => {
          say('<b>2001:db8:13:1::9</b>. You say it out loud. It is not so bad.');
          say(
            'A /64 is <b>one</b> network, for one office. There is room in it for eighteen quintillion devices. You have four.',
          );
          tip(
            'Is the router there? It is number 1, like always: <code>ping -c 2 2001:db8:13:1::1</code>',
          );
          chip('ping -c 2 2001:db8:13:1::1');
        },
      ),
      task(
        'Ping the router, at 2001:db8:13:1::1',
        'ping -c 2 2001:db8:13:1::1',
        'IPv6',
        (a) => pinged(a, '2001:db8:13:1::1'),
        () => {
          tip(
            'The same steps as always, only longer. Now the way out: <code>sudo ip -6 route add default via 2001:db8:13:1::1</code>',
          );
          chip('sudo ip -6 route add default via 2001:db8:13:1::1');
        },
      ),
      task(
        'Tell your computer that this router is the way out, for IPv6',
        'sudo ip -6 route add default via 2001:db8:13:1::1',
        'ip -6',
        () => dev('noc').routes.some((route) => route.to.v === 6 && route.to.bits === 0),
        () => {
          teo(
            'We have one too! Ines has written it on the board: <b>2001:db8:13:3::9</b>. Can you see us?',
          );
          chip(`ping -c 2 ${SCHOOL6}`, `traceroute ${SCHOOL6}`);
        },
      ),
      task(
        `Ping the school: ${SCHOOL6}`,
        `ping -c 2 ${SCHOOL6}`,
        [],
        (a) => pinged(a, SCHOOL6, false),
        () => {
          say(
            '<b>Time to live exceeded.</b> That is new. Every packet may only pass 64 routers. Yours has done that, on two of them. It goes from Sorrel to Tern, and Tern sends it back, and Sorrel sends it to Tern again.',
          );
          say(
            'Why would Tern send it back? Because it does not know that the school is at its <b>own</b> door. It only knows: everything that I do not know goes to Sorrel.',
          );
          tip(
            'The port <b>lan0</b> on tern has no IPv6 address yet. Give it number 1 in the school’s network: <code>interface lan0</code>, <code>ipv6 address 2001:db8:13:3::1/64</code>',
          );
          chip(
            'ssh tern',
            'show interface brief',
            'configure terminal',
            'interface lan0',
            'ipv6 address 2001:db8:13:3::1/64',
          );
        },
      ),
      { choice: 'loop' },
      task(
        'On the router tern, give lan0 the address 2001:db8:13:3::1/64',
        '',
        'IPv6',
        (a) => {
          const mine = port('tern', 'lan0')
            .addresses.filter((one) => one.v === 6)
            .map(showPrefix);
          return (
            mine.includes('2001:db8:13:3::1/64') ||
            (a.ok &&
              mine.length > 0 &&
              `It has ${mine[0]} now. The children look for 2001:db8:13:3::1.`)
          );
        },
        () => {
          teo('Something happened! Ines says that the board was right all along.');
          tip(
            'Nobody wants to remember such a number, and nobody has to. DNS does it. For IPv4 the answer is an <b>A</b>. For IPv6 it is four times as long, so somebody called it <b>AAAA</b>: <code>dig school.islands.example AAAA</code>',
          );
          chip('end', 'exit', 'dig school.islands.example AAAA', 'dig school.islands.example');
        },
        inSettings('tern', 'interface lan0', 'ipv6 address 2001:db8:13:3::1/64'),
      ),
      task(
        'Ask DNS for the IPv6 address of school.islands.example',
        '',
        'AAAA',
        (a) => a.name === 'dig' && a.out.includes(SCHOOL6),
        () => {
          say(
            'It has both, an A and an AAAA. That is how the whole internet does it for now: the old and the new, next to each other. People call it <b>dual stack</b>. Your browser tries the new one first.',
          );
          chip('curl -6 http://school.islands.example');
          tip(
            'Get their page, and take the new way: <code>curl -6 http://school.islands.example</code>',
          );
        },
        at('noc', 'dig school.islands.example AAAA'),
      ),
      task(
        'Get the page of the school over IPv6',
        '',
        [],
        (a) => a.name === 'curl' && a.ok && state.fetched?.address === SCHOOL6,
        () => {
          say('"Today: maths, fish, and no homework."');
          noor(
            'And no NAT. Do you see that? Every phone has its <b>own</b> address, for the whole world. Nobody hides behind one door any more.',
          );
          say(
            'That is good, because everything is simpler. And it means that the firewall is not a side effect any more. You have to have one.',
          );
        },
        at('noc', 'curl -6 http://school.islands.example'),
      ),
      { choice: 'end' },
    ],
    choices: {
      loop: {
        options: [
          [
            '"Like two people at a door. After you! No, after you!"',
            () => {
              state.trust++;
              noor('And after sixty-four times, somebody loses patience. I like that.');
            },
          ],
          [
            '"Who counts to 64?"',
            () => {
              state.trust++;
              noor(
                'The packet does. Every router takes one away. At zero it is thrown out, and somebody writes you a letter. <code>traceroute</code> uses exactly that.',
              );
            },
          ],
          [
            '"Then we will simply try again."',
            () => {
              changeMeter(-3);
              noor('It will go round again. Sixty-four times. Very politely.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Give every sheep an address', () => finish('sheep')],
          ['Count how many there are for each person', () => finish('count')],
          ['Write to Ines', () => finish('ines')],
        ],
      },
    },
    endings: {
      sheep: [
        '2001:db8:13:5eee::1',
        'There are eleven thousand sheep on Brae. In the evening, every one of them has an address. It does not help the sheep. It does not cost anything, either. Noor finds the list three years later, and does not dare to delete it.',
      ],
      count: [
        'More than enough',
        'You work it out on the back of the letter. For each person on earth there are about forty thousand million million million million. You look at the number. Then you look at the sea, and you think that somebody, once, really did not want to do this a third time.',
      ],
      ines: [
        'Dear Ines',
        '"You were right," you write. "It is a very long cable, and then another one. And the address on the board was right too. The mistake was on our side." The answer comes the next day. It is a drawing of a router. It has a face, and it looks sorry.',
      ],
    },
    outro: () =>
      say(
        'On Thursday you take the boat to the mainland, to buy a plug. In the harbour cafe, Dr. Abiodun calls.',
      ),
  },

  4: {
    name: 'Sealed letters',
    line: 'You sit in a cafe with a Wi-Fi that anybody can listen to, and the clinic needs you. Learn who you can trust, and how to talk so that nobody hears it.',
    look: 'islands',
    room: 'cafe',
    teach: [
      'certificate',
      'openssl s_client',
      'certbot renew',
      'systemctl reload nginx',
      'VPN',
      'wg genkey',
      'wg-quick up',
    ],
    know: ['curl', 'sudo tcpdump -n', 'ssh records'],
    computer: fourth,
    intro() {
      doctor(
        'Good morning. I cannot open my own records. The browser says that I am in danger. I am a doctor, I know what danger is. This is a <i>web page</i>.',
      );
      say(
        'Now and then, somebody at the next table looks at your screen. It is a cafe. The password of the Wi-Fi is on the wall.',
      );
      tip(
        'First see what that means. The old web page of the clinic still uses <b>http</b>, without an s. Listen to port 80: <code>sudo tcpdump -n port 80</code>',
      );
      chip('sudo tcpdump -n port 80', 'curl https://records.islands.example', 'clinic.txt');
    },
    steps: [
      task(
        'Listen to what goes over port 80',
        'sudo tcpdump -n port 80',
        [],
        (a) => used(a, 'tcpdump') && /Ada Moss/.test(a.out),
        () => {
          say(
            '<b>"Ada Moss, 71, heart."</b> You did not even have to try. Anybody in this cafe could read it.',
          );
          doctor('That page is off. As of now. Tell me about the other one.');
          tip('The one with the <b>s</b>: <code>curl https://records.islands.example</code>');
        },
      ),
      task(
        'Open the secure page: https://records.islands.example',
        'curl https://records.islands.example',
        'certificate',
        (a) => a.name === 'curl' && /certificate has expired/.test(a.err),
        () => {
          say('<b>Certificate has expired.</b>');
          tip(
            'HTTPS does two things. It <b>locks</b> what you say. And before that it checks <b>who</b> is there. The site shows a certificate, like a passport, signed by somebody that your browser trusts. Like a passport, it runs out. Look at it: <code>openssl s_client -connect records.islands.example:443 | openssl x509 -noout -dates</code>',
          );
          chip(
            'openssl s_client -connect records.islands.example:443 | openssl x509 -noout -dates',
          );
        },
      ),
      task(
        'See until when the certificate was good',
        'openssl s_client -connect records.islands.example:443 | openssl x509 -noout -dates',
        ['openssl s_client', 'certificate'],
        (a) => used(a, 'openssl') && /NotAfter|notAfter/.test(a.out),
        () => {
          say('Until the thirtieth of October. Today is the fifth of November. Six days.');
          doctor('So nobody broke in?');
          say(
            'Nobody broke in. It is like a passport: the person is still the same. But if you say "never mind, let him through" today, you will say it tomorrow too, when it is somebody else.',
          );
        },
      ),
      { choice: 'skip' },
      () => {
        tip(
          'Get a new one. Go to the server, with <code>ssh records</code>. There is a program for it, <b>certbot</b>: <code>sudo certbot renew</code>',
        );
        chip('ssh records', 'sudo certbot certificates', 'sudo certbot renew');
      },
      task(
        'On the server records, get a new certificate',
        '',
        'certbot renew',
        () => !!state.renewed,
        () => {
          say('Congratulations, it says. Good for ninety days.');
          tip(
            'Try it from outside: <code>exit</code>, and <code>curl https://records.islands.example</code>',
          );
          chip('exit', 'curl https://records.islands.example');
        },
        at('records', 'sudo certbot renew'),
      ),
      task(
        'Go back, and open the page again',
        '',
        [],
        (a) =>
          a.name === 'curl' &&
          state.machine === 'laptop' &&
          state.fetched?.name === 'records.islands.example',
        () => {
          if (certIsGood()) return say('It opens. You have thought of everything.');
          say('Still expired! But you just <i>saw</i> the new one.');
          tip(
            'The new certificate is on the disk. The web server read the old one when it started, weeks ago, and still has it in its hand. Tell it to look again: <code>sudo systemctl reload nginx</code>. In real life this surprises somebody every single day.',
          );
          chip('ssh records', 'sudo systemctl reload nginx');
        },
        at('laptop', 'curl https://records.islands.example'),
      ),
      task(
        'On records, let nginx read its certificates again. Then open the page from your laptop',
        '',
        'systemctl reload nginx',
        (a) => {
          if (!certIsGood()) return false;
          return (
            (a.name === 'curl' && a.ok && state.machine === 'laptop' && !/-\w*k/.test(a.raw)) ||
            (/nginx/.test(a.raw) && 'Good. Now look from outside.')
          );
        },
        () => {
          doctor('"Hello, doctor." That is better. When is it going to do that again?');
          say(
            'In ninety days. You write a small line for her into the crontab, so that nobody has to think of it. You know how that goes.',
          );
          tip('And now listen again, to port 443 this time: <code>sudo tcpdump -n port 443</code>');
          chip('sudo tcpdump -n port 443');
        },
        {
          hintText: () =>
            (certIsGood()
              ? at('laptop', 'curl https://records.islands.example')
              : at('records', 'sudo systemctl reload nginx')
            ).hintText(),
        },
      ),
      task(
        'Listen to port 443',
        'sudo tcpdump -n port 443',
        'certificate',
        (a) => used(a, 'tcpdump') && /\.443/.test(a.out),
        () => {
          say(
            'Lengths, and numbers, and nothing else. The same page about the same Ada Moss, and nobody in this cafe will ever know.',
          );
          say('What they can still see is <b>who</b> you talk to, and how much.');
          doctor(
            'One more thing, please. The scanner has fourteen pictures for me, and somebody has to look at the machine. It is at <b>10.2.0.44</b>, inside the clinic.',
          );
          tip(
            '10.2 is a private address. From a cafe there is no way to it, and that is good. You need a tunnel: a <b>VPN</b>. Outside, it looks like noise. Inside, you are in the clinic. The note is in <code>clinic.txt</code>.',
          );
          chip('cat clinic.txt', 'wg genkey > private.key');
        },
        at('laptop', 'sudo tcpdump -n port 443'),
      ),
      task(
        'Make a secret key, and save it in private.key',
        'wg genkey > private.key',
        ['wg genkey', 'VPN'],
        () => /^[A-Za-z0-9+/]{43}=\s*$/.test(file('private.key')),
        () => {
          tip(
            'Two halves again, like with ssh. What the public one locks, only the secret one opens. Make the public half out of it: <code>wg pubkey &lt; private.key &gt; public.key</code>',
          );
          chip('wg pubkey < private.key > public.key', 'cat public.key');
        },
        at('laptop', 'wg genkey > private.key'),
      ),
      task(
        'Make the public key out of it, and save it in public.key',
        'wg pubkey < private.key > public.key',
        'wg genkey',
        (a) =>
          file('public.key').trim() === publicOf(file('private.key')) ||
          (a.ok &&
            !!file('public.key') &&
            'That is not the public half of private.key. It goes in with <code>&lt;</code> and comes out with <code>&gt;</code>.'),
        () => {
          state.gate.knows.push(file('public.key').trim());
          say(
            'You read it to Dr. Abiodun over the phone, letter by letter. The next table listens. Let them. It is the <b>public</b> one.',
          );
          doctor('Typed in. Your turn.');
          tip(
            'Now your side. Write <b>wg0.conf</b>, with two parts. <b>[Interface]</b> is you: your secret key and your address. <b>[Peer]</b> is the clinic: its public key, where it is, and what is behind it. Everything is in clinic.txt.',
          );
          chip('cat private.key clinic.txt', 'nano wg0.conf');
        },
      ),
      task(
        'Write wg0.conf, with [Interface] (PrivateKey, Address) and [Peer] (PublicKey, Endpoint, AllowedIPs)',
        'nano wg0.conf',
        'VPN',
        (a) => {
          const text = file('wg0.conf');
          if (!text || !a.saved) return false;
          const problem = tunnelProblem(text);
          if (problem) return problem.replace(/</g, '&lt;');
          if (!text.includes(file('private.key').trim()))
            return 'The PrivateKey has to be the one from <code>private.key</code>.';
          if (!text.includes(publicOf(GATE_SECRET)))
            return 'The PublicKey in [Peer] is the one of the <b>clinic</b>, and not yours. It is in clinic.txt.';
          return true;
        },
        () => {
          tip(
            'Open it: <code>sudo wg-quick up ./wg0.conf</code>. And then see if anybody is at the other end: <code>sudo wg show</code>',
          );
          chip('sudo wg-quick up ./wg0.conf', 'sudo wg show');
        },
        {
          fill: () =>
            `[Interface]\nPrivateKey = ${file('private.key').trim()}\nAddress = 10.66.0.9/24\n\n[Peer]\nPublicKey = ${publicOf(GATE_SECRET)}\nEndpoint = 198.51.100.20:51820\nAllowedIPs = 10.2.0.0/16\n`,
        },
      ),
      task(
        'Open the tunnel, and see if the clinic answers: is there a handshake?',
        '',
        'wg-quick up',
        (a) => {
          if (!state.tunnel) return false;
          if (!/wg show|wg$/.test(a.raw))
            return (
              a.ok &&
              'It is open on your side. WireGuard never complains, so look: <code>sudo wg show</code>'
            );
          return (
            /latest handshake/.test(a.out) ||
            'No handshake. One of the keys or the endpoint is not right. Close it with <code>sudo wg-quick down ./wg0.conf</code>, and compare wg0.conf with clinic.txt.'
          );
        },
        () => {
          say(
            '<b>latest handshake: 4 seconds ago.</b> You are sitting in a cafe, and at the same time you are in a clinic on an island.',
          );
          tip('Look at the scanner: <code>curl http://10.2.0.44</code>');
          chip('curl http://10.2.0.44');
        },
        lines('sudo wg-quick up ./wg0.conf', 'sudo wg show'),
      ),
      task(
        'Get the page of the scanner, at 10.2.0.44',
        'curl http://10.2.0.44',
        'VPN',
        (a) => a.name === 'curl' && a.ok && /14 pictures/.test(a.out),
        () => {
          say(
            '"14 pictures wait for somebody to look at them." The paper drawer was open. That was all.',
          );
          doctor(
            'Fourteen people will sleep better tonight. They will never know why. Finish your coffee.',
          );
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      skip: {
        options: [
          [
            '"Do not click on it. Give me ten minutes."',
            () => {
              state.trust++;
              state.carry.asked = 1;
              doctor('I tell my patients the same thing, and they never listen. I will listen.');
            },
          ],
          [
            '"You can click it away. It is only the date."',
            () => {
              changeMeter(-8);
              doctor(
                'I have told four nurses that already. ... Oh. Now they will always click it away, won’t they?',
              );
            },
          ],
          [
            '"Who should have noticed?"',
            () => {
              state.trust++;
              doctor('Somebody who does not exist. We are a very small clinic.');
              say(
                'You write it down: a check that looks at the date, and complains three weeks before.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Close the tunnel, and buy the plug', () => finish('plug')],
          ['Tell the man at the next table about https', () => finish('table')],
          ['Look at the Wi-Fi password on the wall', () => finish('wall')],
        ],
      },
    },
    endings: {
      plug: [
        'What you came for',
        'The shop has the plug. It costs less than the coffee. On the boat back, you hold it in your hand and think that a whole day has gone by, and nobody will ever see anything that you did. It is one of the best days of the year.',
      ],
      table: [
        'The next table',
        'He is not a spy. He writes poems, and he liked the names. "Ada Moss," he says. "That is a poem already." You ask him to forget it. "I have," he says, and he closes his book, and you believe him.',
      ],
      wall: [
        'coffee123',
        'You ask the owner if you may change it. "Why?" he says. "Everybody knows it." You think about that for a while. Then you explain, with two cups and a napkin, and at the end he gives you a cake, and writes a new one on the wall.',
      ],
    },
    outro: () =>
      say(
        'On the last evening of the year, the three islands play music together, and the whole world wants to listen.',
      ),
  },

  5: {
    name: 'Everybody at once',
    line: 'One evening, one song, and a hundred thousand listeners. Then four things break in the same minute. You know all of them.',
    look: 'islands',
    room: 'song',
    teach: [
      'load balancer',
      'upstream',
      'nginx -t',
      'the way back',
      'show ip ospf neighbor',
      'network 203.0.113.0/24',
    ],
    redo: 'End the evening in another way',
    know: ['curl', 'ping -c 2', 'traceroute', 'ssh sorrel', 'ssh brae', 'ssh tern'],
    computer: fifth,
    intro() {
      say(
        'Every year, on the last night, somebody on each island begins to play, and the others join in over the radio. This year Teo has put it on the internet. For the grandmothers, he said.',
      );
      teo(
        'There are <b>a hundred thousand people</b> listening. Or trying to. I do not have that many grandmothers.',
      );
      tip(
        '<b>The last chapter has few hints.</b> See what the people see: <code>curl http://radio.islands.example</code>',
      );
      chip('curl http://radio.islands.example', 'nano /etc/nginx/nginx.conf', 'islands.txt');
    },
    steps: [
      task(
        'Listen to the radio, like everybody else',
        'curl http://radio.islands.example',
        'load balancer',
        (a) => a.name === 'curl' && /503/.test(a.out),
        () => {
          say(
            '<b>503. Too many people are listening.</b> One small computer in the harbour does all of it.',
          );
          noor(
            'There are two more. One in the church, one in the boathouse. <b>10.1.0.22</b> and <b>10.1.0.23</b>. They have nothing to do.',
          );
          tip(
            'Your own computer is the front door: nginx. It takes every listener, and gives them to a server behind it. In <code>/etc/nginx/nginx.conf</code> there is a list, <b>upstream</b>, with only one line in it. Add the other two. Then check it with <code>sudo nginx -t</code>, before you use it.',
          );
        },
      ),
      task(
        'Put the servers 10.1.0.22 and 10.1.0.23 into the upstream list, and check the file with nginx -t',
        '',
        ['upstream', 'nginx -t'],
        (a) => {
          const text = inside('/etc/nginx/nginx.conf');
          const all = ['21', '22', '23'].filter((n) =>
            new RegExp(`^\\s*server\\s+10\\.1\\.0\\.${n}(:80)?\\s*;`, 'm').test(text),
          );
          if (all.length < 3)
            return a.saved
              ? `There should be three servers in the list: 10.1.0.21, 10.1.0.22 and 10.1.0.23. Every line ends with a <code>;</code>`
              : false;
          return (
            (/nginx -t/.test(a.raw) && a.ok) ||
            (a.saved ? 'It looks good. Let nginx check it: <code>sudo nginx -t</code>' : false)
          );
        },
        () => {
          tip(
            'Now let it use the new list, without throwing anybody out: <code>sudo systemctl reload nginx</code>. And then ask three times, one after the other.',
          );
          chip(
            'sudo systemctl reload nginx',
            'for i in 1 2 3; do curl -s http://radio.islands.example; done',
          );
        },
        { ...lines('nano /etc/nginx/nginx.conf', 'sudo nginx -t'), fill: NGINX_GOOD },
      ),
      task(
        'Let nginx use the new list, and listen again until you have heard all three',
        '',
        ['load balancer', 'systemctl reload nginx'],
        (a) => {
          state.heardOf = [
            ...new Set([
              ...(state.heardOf || []),
              ...['harbour', 'church', 'boathouse'].filter((one) => a.out.includes(one)),
            ]),
          ];
          if (state.heardOf.length === 3) return true;
          return a.name === 'curl' && state.balance.servers.length < 3
            ? 'nginx still has the old list in its hand. <code>sudo systemctl reload nginx</code>'
            : false;
        },
        () => {
          say(
            'Harbour. Church. Boathouse. One after the other, like somebody who deals cards. From outside it is one address, and nobody can tell.',
          );
          teo('The numbers go up! It is so <i>loud</i> here, can you hear that?');
          say('You can. For eleven minutes, everything is perfect.');
        },
        lines(
          'sudo systemctl reload nginx',
          'for i in 1 2 3; do curl -s http://radio.islands.example; done',
        ),
      ),
      { choice: 'song' },
      () => {
        breakAll();
        say(
          'Then the lights go out, on all three islands, for one second. When they come back, the music is gone.',
        );
        noor(
          'The clinic is gone. The school is gone. I have a man on the satellite phone who says that <i>we</i> are gone.',
        );
        captain(
          'This is the <i>Petrel</i>. Lightning, on your cable between Brae and Tern. That one needs until tomorrow. The others are fine. I looked.',
        );
        tip(
          'Four things. Do not guess. <b>From the bottom up, and from near to far.</b> First the clinic, on Brae. <code>ping</code>, <code>traceroute</code>, and then go and look: <code>show interface brief</code>, <code>show ip route</code>, <code>show ip ospf neighbor</code>, <code>show running-config</code>.',
        );
        chip(
          'ping -c 2 10.2.0.9',
          'ping -c 2 10.3.0.9',
          'show interface brief',
          'show ip ospf neighbor',
          'show running-config',
        );
      },
      task(
        'Get the clinic on Brae back (10.2.0.9)',
        '',
        ['show ip route', 'show ip ospf neighbor'],
        () => works('noc', CLINIC),
        () => {
          say(
            'A port that was <b>down</b>. The router started again after the lightning, and somebody had never written it to memory. Floor 1.',
          );
          doctor('Thank you. We have candles. It was nearly nice.');
          say('One.');
        },
        inSettings('brae', 'interface eth1', 'no shutdown'),
      ),
      task(
        'Get the school on Tern back (10.3.0.9)',
        '',
        ['show ip ospf neighbor', 'network ... area 0'],
        (a) =>
          works('noc', SCHOOL) ||
          (on('tern') &&
            typed(a, 'show running-config') &&
            'Compare it with sorrel. Two routers only become neighbours if they agree on the <b>area</b>.'),
        () => {
          say(
            'The cable was fine, and the port was up. But Tern said "area 1", and Sorrel said "area 0", and so they did not say anything to each other at all. Floor 3.',
          );
          teo('We are singing without a microphone. It is terrible. It is wonderful.');
          say('Two.');
        },
        inSettings(
          'tern',
          'router ospf',
          'no network 10.0.13.0/30 area 1',
          'network 10.0.13.0/30 area 0',
        ),
      ),
      task(
        'Get the islands back on the map: the world (198.51.100.7) should answer again',
        '',
        ['network 203.0.113.0/24', 'show ip bgp'],
        (a) =>
          (works('noc', WORLD) && works('world', '203.0.113.9')) ||
          (on('sorrel') &&
            typed(a, 'show bgp summary') &&
            'They are talking. But is <b>our own</b> network in <code>show ip bgp</code>?'),
        () => {
          say(
            'Nobody had announced you any more. The world was still there. It only did not know that <b>you</b> were.',
          );
          say('Three. And the fourth?');
          chip('curl http://radio.islands.example');
          tip('Go back to your computer, and listen to the radio, a few times.');
        },
        inSettings('sorrel', 'router bgp 64500', 'address-family ipv4 unicast', `network ${OURS}`),
      ),
      task(
        'Listen to the radio, a few times, and find out what the fourth thing is',
        '',
        ['load balancer', 'upstream'],
        (a) => {
          if (a.name !== 'curl' && !/curl/.test(a.raw)) return false;
          state.after = (state.after || '') + a.out;
          return (
            (state.after.match(/This is the/g) || []).length >= 3 ||
            (a.ok && 'Again. One of them is missing. Which one?')
          );
        },
        () => {
          say(
            'Harbour, boathouse, harbour. The <b>church</b> is missing. The server there is dead.',
          );
          say(
            'And nobody noticed. nginx asked it, got no answer, and went on to the next one. A hundred thousand people did not hear a single gap. That is what the other two are for.',
          );
          noor('So one of the four was not even a problem.');
          say('It <i>was</i> one. You solved it an hour ago.');
          tip(
            'One last thing, before you go out and listen. What happens if there is another lightning? <code>write memory</code>, on <b>all three</b> routers.',
          );
          chip('ssh sorrel', 'ssh brae', 'ssh tern', 'write memory');
        },
        at('noc', 'for i in 1 2 3; do curl -s http://radio.islands.example; done'),
      ),
      task(
        'Keep the settings on sorrel, brae and tern',
        '',
        [],
        (a) => {
          const missing = ['sorrel', 'brae', 'tern'].filter((name) => !state.kept?.[name]);
          return (
            !missing.length ||
            (a.ok && /^(write|copy)/.test(state.typed || '') && `Now ${missing.join(' and ')}.`)
          );
        },
        () => {
          say('Three times <b>[OK]</b>. It is one minute to midnight.');
          say(
            'You open the window. From down at the harbour you hear a violin. From very far away, over the water, somebody answers.',
          );
        },
        {
          hintText: () =>
            at(
              ['sorrel', 'brae', 'tern'].find((name) => !state.kept?.[name]) || 'sorrel',
              'write memory',
            ).hintText(),
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      song: {
        options: [
          [
            'Listen with your eyes closed',
            () => {
              state.trust++;
              say(
                'On Brae somebody plays a very old accordion. It is a quarter of a second behind, because of the sea, and everybody waits for it.',
              );
            },
          ],
          [
            'Look where the listeners are',
            () => {
              state.trust++;
              say(
                'A ship near Iceland. A hospital in Lagos. Somebody in Lisbon, who has not slept. And one, on an address that you know, on a floor that does not exist.',
              );
            },
          ],
          [
            'Check everything once more',
            () => {
              changeMeter(-2);
              noor('It works. You can <i>stop</i> now.');
              say('You know that you cannot.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Go down to the harbour, and sing', () => finish('sing')],
          ['Stay by the window, and count the lights', () => finish('window')],
          ['Call Dez, and hold the phone out of the window', () => finish('dez')],
        ],
      },
    },
    endings: {
      sing: [
        'A quarter of a second',
        'You do not know the words. Nobody minds. Noor pushes a lamp into your hand. Somewhere under your feet, a hundred thousand people go through a cable as thin as a hair, and at midnight all of them, everywhere, breathe in at the same time. Nearly the same time.',
      ],
      window: [
        'Three islands',
        'From up here you can see all three. On Brae, a row of candles. On Tern, one bright window, and small shadows that jump up and down. Between them there is nothing, only black water. But you know what is there. You typed it.',
      ],
      dez: [
        'Can you hear that?',
        '"What is that?" says Dez. "It is an island," you say. "It is three." There is a long silence, and in it a violin. "You said that it would be quiet there," says Dez. "It is," you say. "Listen."',
      ],
    },
    outro: () =>
      say(
        '<b>The end of the networking course.</b> It began with one question: "are you there?" Now you can find a broken cable, teach three routers to talk, put a country on the map, read an address with 32 letters in it, tell who is really there, and stay calm when four things break in one minute. From the bottom up, and from near to far.',
      ),
  },
};
