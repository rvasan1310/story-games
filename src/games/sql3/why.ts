/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'Who builds a database, and who protects it?',
  what: 'Somebody has to decide which tables there are, and which mistakes are not possible. Here that is you.',
  who: 'Backend developers, database administrators and security teams. SQL injection is also a topic in the Security+ exam.',
  after:
    'design tables with rules, use transactions, make a slow query fast, and explain how SQL injection works and how to stop it.',
  chapters: [
    'Every app begins like this: which tables, which columns, and what must never happen. Changing it later is much more work.',
    'An online shop writes your address once. A thousand orders point to it, and when you move, one row changes.',
    'You send money to a friend, and the server dies in the middle. Transactions are why it is never just gone.',
    'A page takes nine seconds to load. Very often the answer is one index, and somebody looks like a magician.',
    'Real companies have lost the data of millions of customers through one search box. The fix is a question mark.',
  ],
};
