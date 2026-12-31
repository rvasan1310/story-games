/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is inside the walls?',
  what: 'Every office, school and hospital has cabinets full of switches. Somebody has to set them up, and find out why floor nine is offline.',
  who: 'Network technicians and system administrators. The switch language here is close to what Cisco switches use, and those are in very many buildings.',
  after: 'find a broken connection layer by layer, set up a switch with vlans, and stop a loop.',
  chapters: [
    '"The internet is broken" can mean a loose cable or a wrong address. Going floor by floor, you find out which one in minutes.',
    'A page does not open. Is the computer off, is the program not running, or does a firewall block it? One knock tells you.',
    'Your first day in a new office: a cabinet, a switch, and no plan. This is how you find out what is plugged in where.',
    'The cameras, the guests and the payment machines hang on the same switch, and must never see each other.',
    'A loop between switches can stop a whole hospital. It really happened, in Boston, in 2002, and it took days.',
  ],
};
