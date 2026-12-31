/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  alias: [
    'Another name for a column or a table. It only counts in this one query.',
    'Your query gets shorter, and the people who read the answer understand it.',
    'FROM runs r\nAVG(r.late) AS average',
    '',
  ],
  'filter rows, filter groups': [
    'WHERE throws away rows, before anything is counted. HAVING throws away groups, after that.',
    'It is one of the questions that nearly every SQL interview asks.',
    'WHERE     late > 5\nGROUP BY  train\nHAVING    AVG(late) > 5',
    '',
  ],
  spread: [
    'How far apart the values are.',
    'Two trains can have the same average. One is always late, and the other only when there is fog.',
    '11, 11, 11    average 11\n0, 2, 31      average 11',
    '',
  ],
  // Chapter 2
  'join path': [
    'The way from one table to another, from number to number.',
    'If you can draw it, you can write it. Every arrow is one JOIN.',
    'stations <- stops -> runs',
    '',
  ],
  'computed column': [
    'A column that is not in the table. You work it out while you ask.',
    'The table stays small, and everybody still gets the words that they need.',
    "CASE WHEN late > 5\n  THEN 'late' ELSE 'on time' END",
    '',
  ],
  dialect: [
    'Every database speaks SQL a little differently, most of all with dates.',
    'What you learn here works nearly everywhere. If a date does not, look up that one word.',
    "SQLite      strftime('%w', day)\nPostgreSQL  EXTRACT(DOW FROM day)\nMySQL       DAYOFWEEK(day)",
    '',
  ],
  // Chapter 3
  subquery: [
    'A question inside of another question, in brackets.',
    'You do not have to know the average. The database asks for it itself, and it is right tomorrow too.',
    'late < (SELECT AVG(late) FROM runs)',
    '',
  ],
  'correlated subquery': [
    'An inner question that looks at the row outside, so it is asked for every row again.',
    'It can say very exact things, such as "there is nothing at all for this one". On big tables it can be slow.',
    'WHERE NOT EXISTS (... = s.id)',
    '',
  ],
  // Chapter 4
  'self join': [
    'A table that is joined with itself, under two names.',
    'Bosses and workers, this month and last month: both are rows of the same table.',
    'staff s   the person\nstaff b   the boss',
    '',
  ],
  'set operations': [
    'UNION, INTERSECT and EXCEPT: what is in one of the lists, in both, or only in the first.',
    'Who bought last year, and not this year? That is one line.',
    'A UNION B       one or both\nA INTERSECT B   both\nA EXCEPT B      only in A',
    '',
  ],
  // Chapter 5
  'fan-out': [
    'One row finds many partners in a JOIN, so it is there many times, and every sum gets too big.',
    'It gives no error. It is probably the most expensive mistake in all of SQL.',
    '3 tickets, 9 coins, same day\nJOIN: 27 rows',
    '',
  ],
  CTE: [
    'The small table after WITH. It means "common table expression", and nobody says that.',
    'A long question becomes a few short ones with names, and you can read it from top to bottom.',
    'WITH sold AS ( ... )\nSELECT ... FROM sold',
    '',
  ],
  'sanity check': [
    'Asking if a number is even possible, before you show it to anybody.',
    'Count the rows before and after a JOIN. If there are suddenly more, find out why.',
    '74,715 in February?\nThat is 92 tickets a night.\nThe train has 40 beds.',
    '',
  ],
};
export const wordsAt: WordsAt = {
  1: {
    'The same again, rounded to one place, in a column called average': ['alias'],
    'Keep only the trains with an average of more than 5 minutes': ['filter rows, filter groups'],
    'For every train: the name, the smallest late, the biggest, and how many different values': [
      'spread',
    ],
  },
  2: {
    'For the Vesper (train 4): every station, and its average late, rounded to one place, in the order of km':
      ['join path'],
    "For trip 12: the station, and the word 'late' if it was more than 5 minutes, or 'on time', in the order of km":
      ['computed column'],
    'For the Vesper (train 4): each weekday, and the biggest late on that weekday': ['dialect'],
  },
  3: {
    'Show the day and late of every trip of train 4 that was less late than its own average': [
      'subquery',
    ],
    'Show the name of every station where no stop exists, with NOT EXISTS': ['correlated subquery'],
  },
  4: {
    'Show the name of everybody who has a boss, and the name of that boss': ['self join'],
    'Show every name from tin and from tickets, each one once': ['set operations'],
  },
  5: {
    'What did train 4 earn with tickets, all together? One number': ['fan-out'],
    'For each day: the tickets of train 4, and the tin, side by side. Nothing twice': [
      'CTE',
      'sanity check',
    ],
  },
};
