/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What does a security audit look for?',
  what: 'Somebody from outside checks if you really do what you say: who can read what, what is weak, and how you prove it.',
  who: 'Auditors, insurers, and the security teams that have to answer them. The Security+ exam covers the same five areas.',
  after:
    'lock up secrets, find and fix weak spots, split a network, search logs, and prove all of it.',
  chapters: [
    'Every website with a padlock, every chat app and every software update uses keys, signatures and certificates like these.',
    'Security teams scan their own networks every week. The hard part is not finding holes. It is choosing which one to fix first.',
    'In big attacks on shops and hospitals, one small computer opened the way to all the others. Walls between networks stop that.',
    'This is the daily work of a security analyst: search the logs, follow one person through them, and turn it into an alert.',
    'Every company that wants a big customer, insurance or a certificate has to show risks, rules and evidence like these.',
  ],
};
