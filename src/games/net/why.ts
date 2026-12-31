/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is networking?',
  what: 'How computers find each other and talk. It is what happens between your phone and a website.',
  who: 'The people who keep the internet working in schools, hospitals and offices. Security teams need it too.',
  after: 'find out why something is offline, one step at a time.',
  chapters: [
    '"The internet is not working." The first thing that a technician does is ping, to see how far it still works.',
    'When a video call is slow, traceroute shows the way that your data takes, and where it gets stuck.',
    'A new printer or server that nobody can reach often has one wrong number in its address.',
    'When a website has moved and people still land on the old one, the reason is often DNS, the phone book of the internet.',
    'Every open port is a door. Before a server goes online, somebody checks which ones are open, and closes the rest.',
  ],
};
