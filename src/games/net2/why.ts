/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What does a network engineer do?',
  what: 'They give thousands of phones an address, keep groups apart, and share a single way out to the internet.',
  who: 'The people who set up the wifi at schools, stadiums and airports.',
  after:
    'explain how home wifi works, plan the size of a network, and find a problem from the bottom up.',
  chapters: [
    'Your phone gets an address by DHCP every time it joins a wifi network. When the addresses run out, the wifi shows full bars, and nothing loads.',
    'Offices put guests, workers and payment machines on separate networks, so that a guest cannot reach the money.',
    'Your router at home does this right now. All of your devices share one public address.',
    'When nobody can explain a problem, engineers look at the traffic itself. It shows what the computers really said.',
    'Good technicians do not guess. Cable, address, router, name, and then the app: one thing at a time.',
  ],
};
