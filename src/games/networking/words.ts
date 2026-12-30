/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  network: [
    'Computers that can talk to each other, with cables or without.',
    'Everything needs one: hospitals, traffic lights, the phone in your pocket.',
    'Your home Wi-Fi is a small one. The internet is all of them together.',
    '',
  ],
  router: [
    'A box that joins networks, and passes messages on in the right direction.',
    'Without one, you only reach the computers in your own room.',
    'A crossroads with a very fast policeman.',
    '',
  ],
  packet: [
    'A small piece of data with an address on it. Everything you send is cut into these.',
    'If one gets lost, only that one is sent again, and not the whole film.',
    '"3 sent, 0 received"\nThree packets left. None came back.',
    '',
  ],
  troubleshooting: [
    'Finding a problem step by step, by testing one thing at a time.',
    'Start near you, and go further. The first thing that does not answer is where you look.',
    'my computer   yes\nthe router    yes\nthe server    no   <- here',
    '',
  ],
  // Chapter 2
  hop: [
    'One step on the way, from one router to the next.',
    'If a message gets lost, you want to know after which hop.',
    '1  10.0.0.1\n2  10.0.4.1\n3  * * *',
    '',
  ],
  'remote access': [
    'Working on a computer that is somewhere else.',
    'People look after thousands of servers that they have never seen.',
    'ssh 10.0.4.1\nYour keyboard is here. The computer is on a pier.',
    '',
  ],
  'routing table': [
    'The list of directions in a router: for this network, go that way.',
    'One wrong line, and a whole city goes dark. This has really happened.',
    '10.0.7.0/24 via 10.0.6.1\nfor these    ask this one',
    '',
  ],
  redundancy: [
    'Having a second way, for when the first one breaks.',
    'A slow road is much better than no road.',
    'Two bridges over one river.',
    '',
  ],
  // Chapter 3
  interface: [
    'The place where a computer is joined to a network: a socket for a cable, or the Wi-Fi.',
    'Every one has its own address. A laptop can have two at once.',
    'lo      only the computer itself\neth0    the first cable\nwlan0   often the Wi-Fi',
    '',
  ],
  subnet: [
    'A piece of a network, like one street in a city.',
    'Computers on the same street talk directly. For all others, they need the router.',
    '10.0.5.10/24 and 10.0.5.1\nthe same street\n10.0.55.10/24\nanother street',
    '',
  ],
  misconfiguration: [
    'Nothing is broken, but a setting is wrong.',
    'It is one of the most common reasons for a failure, and it is cheap to fix once you see it.',
    '10.0.5.10    right\n10.0.55.10   one 5 too many',
    '',
  ],
  // Chapter 4
  'domain name': [
    'A name for people, so that they do not have to remember numbers.',
    'Numbers can change, and the name stays the same.',
    'wikipedia.org is easier than 208.80.154.224.',
    '',
  ],
  'DNS spoofing': [
    'Giving somebody the wrong number for a name, so that they land on a false website.',
    'You typed the right name, and you are still in the wrong place.',
    'Somebody changes one page in the phone book, and all calls to the bank go to them.',
    '',
  ],
  'DNS server': [
    'The computer that you ask: what is the number of this name?',
    'If it is down, the internet looks broken, although every cable is fine.',
    'you:     hospital.city?\nserver:  10.0.5.10',
    '',
  ],
  // Chapter 5
  service: [
    'A program on a server that waits behind a port, and answers.',
    'Every one that you do not need is one more door for somebody else.',
    '22   ssh     sign in\n443  https   web pages',
    '',
  ],
  protocol: [
    'The rules for a conversation between computers. Both sides have to speak the same one.',
    'Telnet and ssh do the same job. Only one of them keeps your password secret.',
    'People: "Hello?" "Hello, who is it?"\nComputers have rules for that, too.',
    '',
  ],
  'allow list': [
    'Closing everything, and then opening only what you need.',
    'If you forget something, it stays closed. That is the safe kind of mistake.',
    '22   allow\n443  allow\nall others stay outside',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'Find your own address': ['network'],
    'Ping your gateway': ['router'],
    'Ping the pump server at the hospital': ['packet'],
    "Ping the hospital's own router, 10.0.5.1": ['troubleshooting'],
  },
  2: {
    'Trace the road to the power station': ['hop'],
    'Sign in to the harbour router': ['remote access'],
    "Read the router's directions": ['routing table'],
    'Ping the power station': ['redundancy'],
  },
  3: {
    'Ask the server for its address': ['interface'],
    'Give the server its real address, from the sticker': ['subnet'],
    'Ping the gateway again: the router, 10.0.5.1': ['misconfiguration'],
  },
  4: {
    'Ping hospital.city by name': ['domain name'],
    'Look up hospital.city': ['DNS spoofing'],
    'Ask the real DNS server, 10.0.0.53': ['DNS server'],
  },
  5: {
    'List the open ports': ['service', 'protocol'],
    'Check your rules, then switch the firewall on': ['allow list'],
  },
};
