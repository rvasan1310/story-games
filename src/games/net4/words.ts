/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  'static route': [
    'A way that a person has typed into a router. It stays there, whatever happens.',
    'Fine for a small network that never changes. When a cable breaks, it does not notice.',
    'S  10.3.0.0/16 via 10.0.12.2',
    '',
  ],
  'routing protocol': [
    'A language in which routers tell each other what they know.',
    'When something breaks, they find another way by themselves, in seconds.',
    'inside a company:   OSPF\nbetween companies:  BGP',
    '',
  ],
  'administrative distance': [
    'How much a router trusts where it heard something. A lower number wins.',
    'If a route is there and is not used, this is nearly always the reason.',
    'typed in 1\nBGP      20\nOSPF     110',
    '',
  ],
  // Chapter 2
  'autonomous system': [
    'One network that belongs to one company. It has a number, the AS number.',
    'The internet is made of about eighty thousand of them, and nobody is in the middle.',
    'AS 64500  the islands\nAS 64510  north',
    '',
  ],
  'announce a network': [
    'To tell your neighbours: these addresses are here, send me everything for them.',
    'If you stop, you are gone from the internet. In 2021 that happened to Facebook.',
    'network 203.0.113.0/24',
    '',
  ],
  'route hijack': [
    'Somebody announces addresses that belong to somebody else. Mostly it is a mistake.',
    'The most exact way wins, so a small piece is enough to pull people away.',
    '203.0.113.0/24  us\n203.0.113.0/25  not us, and it wins',
    '',
  ],
  // Chapter 3
  IPv6: [
    'The new addresses. They have eight blocks, and there are enough for everything.',
    'The old ones ran out years ago. About half of the people who visit Google already come with a new one.',
    '2001:db8:13:1::9',
    '',
  ],
  'link-local address': [
    'An IPv6 address that every device makes for itself. It only works on its own cable.',
    'It is how a device finds the router, before it has a real address.',
    'fe80::5054:ff:fe01:a09/64',
    '',
  ],
  'dual stack': [
    'Having an old and a new address at the same time.',
    'The world cannot change in one night. So for now, nearly everybody has both.',
    'A     10.3.0.9\nAAAA  2001:db8:13:3::9',
    '',
  ],
  // Chapter 4
  'TLS certificate': [
    'A file that says who a website is. Somebody that your browser trusts has signed it.',
    'Without it you would have a locked line to somebody, and you would not know to whom.',
    "subject  records.islands.example\nissuer   Let's Encrypt\nuntil    Jan 28",
    '',
  ],
  VPN: [
    'A locked tunnel through somebody else’s network.',
    'People use it to work from home, as if they were sitting in the office.',
    'cafe ))) noise ))) clinic',
    '',
  ],
  // Chapter 5
  'load balancer': [
    'One address in front, and many servers behind it. It gives the work to them in turn.',
    'One server can break, or go away for repairs, and nobody notices.',
    '      -> harbour\nyou --> church\n      -> boathouse',
    '',
  ],
  redundancy: [
    'To have two of the important things: two cables, two servers, two ways.',
    'Things break. The question is only if anybody notices.',
    'one cable:  hope\ntwo cables: sleep',
    '',
  ],
};
export const wordsAt: WordsAt = {
  1: {
    'On the router sorrel, see which ways it knows': ['static route'],
    'Switch OSPF on, on all three routers': ['routing protocol'],
    'On sorrel, take all routes away that were typed in by hand, and let OSPF do it': [
      'administrative distance',
    ],
  },
  2: {
    'On sorrel, see how the conversation with the outside world is going': ['autonomous system'],
    'Tell the world that 203.0.113.0/24 is here': ['announce a network'],
    'On the router far, see what the world thinks about our network': ['route hijack'],
  },
  3: {
    'See which IPv6 address your computer has already': ['IPv6', 'link-local address'],
    'Ask DNS for the IPv6 address of school.islands.example': ['dual stack'],
  },
  4: {
    'Open the secure page: https://records.islands.example': ['TLS certificate'],
    'Make a secret key, and save it in private.key': ['VPN'],
  },
  5: {
    'Put the servers 10.1.0.22 and 10.1.0.23 into the upstream list, and check the file with nginx -t':
      ['load balancer'],
    'Listen to the radio, a few times, and find out what the fourth thing is': ['redundancy'],
  },
};
