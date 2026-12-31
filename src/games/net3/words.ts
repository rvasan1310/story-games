/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  'OSI model': [
    'Seven floors that every message goes through: 1 cable, 2 neighbours, 3 addresses, 4 ports, 5 to 7 the program.',
    'When something is broken, people ask "which layer?". It saves hours. It is also in nearly every interview.',
    '7 HTTP\n4 TCP, port 80\n3 IP 10.13.1.5\n2 MAC 52:54:...\n1 cable',
    '',
  ],
  'MAC address': [
    'The number that a network socket gets in the factory. It only counts on its own cable.',
    'Switches do not know IP addresses. They send by MAC address.',
    'link/ether 52:54:00:13:0a:01',
    '',
  ],
  broadcast: [
    'A message for everybody on the same network.',
    'It is how devices find each other. Too many of them make a network slow.',
    'to ff:ff:ff:ff:ff:ff\nWho has 10.13.1.5?',
    '',
  ],
  encapsulation: [
    'Every layer puts its own envelope around what comes from above.',
    'A router opens only the outer envelopes. It does not have to know what is inside.',
    '[MAC [IP [TCP [GET /plan]]]]',
    '',
  ],
  // Chapter 2
  'three-way handshake': [
    'The three short messages at the beginning of every TCP conversation: SYN, SYN-ACK, ACK.',
    'If you see only SYN, again and again, nobody answers. That is the most useful thing in tcpdump.',
    '-> SYN\n<- SYN-ACK\n-> ACK',
    '',
  ],
  'TCP and UDP': [
    'Two ways to send. TCP makes sure that all of it arrives, in order. UDP is quick, and makes no promises.',
    'Web, mail and files use TCP. Calls, games and DNS mostly use UDP.',
    'TCP  a letter that you sign for\nUDP  a postcard',
    '',
  ],
  // Chapter 3
  switch: [
    'A box that connects devices in one building. It learns who is behind which port, and sends only there.',
    'Nearly every cable in every office ends in one.',
    'Gi0/1  reception\nGi0/2  files\nGi0/24 the next switch',
    '',
  ],
  'running config': [
    'The settings that a device uses right now. They are in its memory.',
    'If you do not save them, they are gone when the power goes.',
    'write memory\n[OK]',
    '',
  ],
  // Chapter 4
  vlan: [
    'A virtual network: a part of a switch that acts as if it were a switch of its own.',
    'Guests, cameras and tills should not see each other, and nobody wants to buy three switches.',
    '10 office\n20 guests\n30 building',
    '',
  ],
  trunk: [
    'A cable that carries many vlans. Every packet has a label that says which one it belongs to.',
    'Without it, you would need one cable between two switches for every vlan.',
    'access  one device, no label\ntrunk   another switch, labels',
    '',
  ],
  'inter-VLAN routing': [
    'Letting two vlans talk to each other, through a router.',
    'There you can decide who may talk to whom.',
    'eth0.10  10.13.10.1\neth0.30  10.13.30.1',
    '',
  ],
  // Chapter 5
  'broadcast storm': [
    'A shout that goes round in a circle of switches, and never stops.',
    'One wrong cable can take down a whole building in a second.',
    'sw1 -> sw2 -> sw3 -> sw1 -> ...',
    '',
  ],
  'spanning tree': [
    'What switches do to find circles, and to close one way in each of them. People say STP.',
    'You can have a spare cable, and it is only used when another one breaks.',
    'Gi0/23  Altn BLK   waits',
    '',
  ],
  SSID: [
    'The name of a Wi-Fi network, the one that you see on your phone.',
    'Two networks can have the same channel and disturb each other, also if their names are different.',
    'SSID: Meridian-Guests\nchannel 11',
    '',
  ],
};
export const wordsAt: WordsAt = {
  1: {
    'Floor 1: see if the socket and the cable are fine': ['OSI model'],
    'Floor 2: see which hardware address belongs to 10.13.1.5': ['MAC address'],
    'Listen to everybody who is shouting on the cable': ['broadcast'],
    'Look at a packet with everything on it: listen to port 80': ['encapsulation'],
  },
  2: {
    'Look at what was said on port 80': ['three-way handshake'],
    'Listen to DNS, on port 53': ['TCP and UDP'],
  },
  3: {
    'See all ports of the switch, and what is behind them': ['switch'],
    'Go back to the top, and look at all settings': ['running config'],
  },
  4: {
    'Make three vlans on sw1: 10 office, 20 guests, 30 building': ['vlan'],
    'Make the cable to sw2 (Gi0/24) a trunk': ['trunk'],
    'From the reception, ping the lifts: 10.13.30.8': ['inter-VLAN routing'],
  },
  5: {
    'Stop the storm: open the circle in one place': ['broadcast storm'],
    'Close the circle again, and find a port that is BLK (closed)': ['spanning tree'],
    'Listen to the air: which Wi-Fi is there, and on which channel?': ['SSID'],
  },
};
