/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What can SQL do that a list cannot?',
  what: 'It can compare, combine and check. A few good lines answer questions that would take a week with paper.',
  who: 'Data analysts, developers, and people who work with numbers at banks, hospitals and shops. These are the topics that SQL interviews ask about.',
  after:
    'ask a question inside a question, join three tables, compare two lists, and notice when a sum is wrong.',
  chapters: [
    '"Which shops sell less than usual?" That is an average for each shop, and HAVING to keep only the bad ones.',
    'Orders, customers and products are in three tables. Every report in a company joins them.',
    '"Which customers have never bought anything again?" Shops ask that every month, and it is one query.',
    'Two companies become one, and have two lists of customers. Who is on both? Who is missing?',
    'A report says that sales have doubled. Often a JOIN has counted things twice. The person who sees that is worth a lot.',
  ],
};
