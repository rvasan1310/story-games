/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'How does the world stay connected?',
  what: 'The internet has no middle. It is thousands of networks that tell each other the way. Here you run one of them.',
  who: 'Network engineers at internet providers, cloud companies and banks, and everybody who runs a website.',
  after:
    'read a routing table, explain BGP and IPv6, repair a certificate, build a tunnel, and share work between servers.',
  chapters: [
    'A digger cuts a cable in the street, and your internet still works. Routers found another way before you noticed.',
    'In 2021 Facebook was gone for six hours, because its routers had stopped telling the world where it was.',
    'Your phone probably has an IPv6 address right now. In many countries most phones do.',
    'The padlock in your browser, and the VPN of your company: how you can talk safely in a cafe.',
    'Big websites are never one computer. And when several things break at once, the calm person with a method wins.',
  ],
};
