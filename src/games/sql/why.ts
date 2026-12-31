/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is SQL?',
  what: 'A language for asking questions about information that is kept in tables. That is how most apps keep it.',
  who: 'Developers, analysts, banks, shops and hospitals. It is one of the most useful skills in an office.',
  after: 'find, count, combine and change information in a database.',
  chapters: [
    'When you look up your order in a shop, something like this runs: show me the orders where the customer is you.',
    'Finding every customer whose name starts with "Mc", without the doubles, is one line of SQL.',
    '"How many did we sell in each city?" Offices answer questions like that with GROUP BY, all day long.',
    'Names are in one table and orders are in another. A JOIN puts them side by side.',
    'An UPDATE without a WHERE changes every row. Many people in tech have done that once, and never again.',
  ],
};
