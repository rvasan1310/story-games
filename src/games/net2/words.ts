/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  'static or dynamic': [
    'A static address stays the same for ever. A dynamic one is borrowed for a while.',
    'Servers and printers need one that stays. Phones do not care.',
    'printer   always .20\nphone     .114 today, .37 tomorrow',
    '',
  ],
  'address pool': [
    'All the addresses that may be given away.',
    'If the pool is empty, the next phone gets nothing, although the Wi-Fi works.',
    'from 192.168.1.10 to 192.168.1.250\n241 addresses',
    '',
  ],
  'broadcast message': [
    'A message to everybody in the network at once.',
    'A new device knows nobody yet. So it shouts, and the right one answers.',
    '"Is there a doctor here?"\nTo: 255.255.255.255',
    '',
  ],
  // Chapter 2
  netmask: [
    'It says which part of the address is the street, and which part is the house. /24 is the short way to write it.',
    'Two computers with different masks can be next to each other, and never meet.',
    '/24  is 255.255.255.0\n/26  is 255.255.255.192',
    '',
  ],
  CIDR: [
    'Writing a network as an address, a slash and a number.',
    'The number counts what is fixed. A bigger number means a smaller network.',
    '/22   1022 devices\n/24   254 devices\n/26   62 devices',
    '',
  ],
  segmentation: [
    'Cutting one big network into smaller ones, each for one kind of thing.',
    'Trouble in one of them stays there. Visitors should not meet the tills.',
    'visitors   10.20.0.0/22\ncrew       10.20.4.0/26\ntills      10.20.4.64/27',
    '',
  ],
  // Chapter 3
  'internet provider': [
    'The company that joins you to the internet. Short: ISP.',
    'It gives you your address for the outside, usually only one for the whole house.',
    'Inside: ten devices, ten addresses.\nOutside: one.',
    '',
  ],
  masquerade: [
    'One address goes out for everybody. The router remembers who asked, and brings the answer back.',
    'There are fewer of the old kind of addresses than devices in the world. This is why it still works.',
    'One person buys coffee for the whole office, and remembers who wanted what.',
    '',
  ],
  'source port': [
    'A number for one conversation. It tells the router which phone an answer belongs to.',
    '"Something at your address did it" becomes "that phone did it".',
    '203.0.113.5, port 41022\n-> 10.20.1.77, port 51322',
    '',
  ],
  // Chapter 4
  'packet capture': [
    'Writing down the messages that go past, to look at them.',
    'Programs can be wrong about what they do. The cable cannot. Only do this in your own network.',
    'Not the letter from the bank, but a photo of every envelope.',
    '',
  ],
  'rogue DHCP': [
    'A second box that gives out addresses, and should not be there.',
    'Sometimes it is an attack. Much more often, somebody brought their own router from home.',
    'offer from 10.20.0.1     ours\noffer from 192.168.0.1   who is that?',
    '',
  ],
  'MAC address': [
    'The number of the network card itself. An IP address is where you live, and this is more like who you are.',
    'The IP address changes with the network. This one normally stays.',
    'IP    192.168.0.1\nMAC   02:5a:33:90:0c:01',
    '',
  ],
  switch: [
    'A box with many sockets that joins devices in the same network. It remembers who is behind which one.',
    'That is how you find the one cable out of forty that you have to pull.',
    'port 7   02:5a:33:90:0c:01\nport 8   (empty)',
    '',
  ],
  // Chapter 5
  layers: [
    'Networks are built like a house: cable, address, route, name, program. Each one stands on the one below.',
    'If the cable is out, you can stop thinking about the website.',
    '5  program\n4  name\n3  route\n2  address\n1  cable',
    '',
  ],
  symptom: [
    'What you see. It is not the same as what is wrong.',
    '"The internet is broken" can be a cable, a number, or a bill that nobody paid.',
    'symptom:  no card payments\ncause:    one wrong gateway',
    '',
  ],
  documentation: [
    'Writing down how it is built, and why.',
    'The next person will be tired and in a hurry. It might be you.',
    'A plan on the wall, with names, numbers and a date.',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    "Find the scanner's address": ['static or dynamic'],
    'Write new settings: more addresses, for one hour each': ['address pool'],
    'Ask for an address again': ['broadcast message'],
  },
  2: {
    'See how many devices fit in 192.168.1.0/24': ['netmask'],
    'Find a network at 10.20.0.0 that fits 900, without wasting half of it': ['CIDR'],
    'Plan three networks: visitors (900), crew (50) and tills (25)': ['segmentation'],
  },
  3: {
    'Ask the outside world what your address is': ['internet provider'],
    'Add the same rule for the visitors, 10.20.0.0/22': ['masquerade'],
    'Find out who is behind outside port 41022': ['source port'],
  },
  4: {
    'Listen to the traffic': ['packet capture'],
    'Listen only to DHCP': ['rogue DHCP'],
    'Find the hardware address behind 192.168.0.1': ['MAC address'],
    'Find which socket it is plugged in to': ['switch'],
  },
  5: {
    'Check the cable': ['layers'],
    'Ping something outside': ['symptom'],
    'Prove that it works, by name': ['documentation'],
  },
};
