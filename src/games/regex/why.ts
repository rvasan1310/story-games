/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is regex?',
  what: 'A way to describe what a text looks like, so that a computer can find it. Like "two letters, a dash and three numbers".',
  who: 'Programmers, security analysts, writers, and people with a very large and messy spreadsheet.',
  after:
    'search for a kind of text instead of one exact word, and change thousands of lines at once.',
  chapters: [
    'Searching a long document for any number, and not for one number, is where most people start.',
    'When a website says "this is not a valid postcode", there is often a pattern like yours behind it.',
    'Analysts search logs with patterns like these, to find every line that starts with an error.',
    'Dates from two countries, in one list? Groups turn them all around in one go.',
    'Forms, search tools and code editors all use patterns that somebody built like this, piece by piece.',
  ],
};
