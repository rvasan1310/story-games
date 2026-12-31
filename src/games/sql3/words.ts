/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  schema: [
    'The plan of a database: which tables there are, with which columns and rules.',
    'If you join a new team, it is the first thing to read. It tells you what the company thinks about.',
    'umbrellas  id, colour, stand\nmembers    id, name, phone, deposit',
    '',
  ],
  constraint: [
    'A rule that the database itself looks after, such as NOT NULL or UNIQUE.',
    'A program can forget to check something. The database never does.',
    'colour TEXT NOT NULL',
    '',
  ],
  // Chapter 2
  normalisation: [
    'Writing every fact down only once, and letting everything else point to it.',
    'If a name is in five places, one of them is wrong sooner or later.',
    'loans    member_id 17\nmembers  17, Ada Moss',
    '',
  ],
  'foreign key': [
    'A column that points at a row in another table.',
    'It keeps the pieces together. Nobody can lend an umbrella that does not exist.',
    'umbrella_id INTEGER\n  REFERENCES umbrellas (id)',
    '',
  ],
  migration: [
    'Changing the plan of a database that is full already.',
    'Companies do it all the time, and very carefully, because the rows have to survive it.',
    'ALTER TABLE umbrellas\n  ADD COLUMN state TEXT',
    '',
  ],
  // Chapter 3
  transaction: [
    'Several steps that count as one. Either all of them happen, or none.',
    'Every time you pay with a card, there is one of these behind it.',
    'BEGIN;\n  -40 here;\n  +40 there;\nCOMMIT;',
    '',
  ],
  ACID: [
    'Four promises of a good database. The A is for atomic: all or nothing. The D is for durable: what is committed stays.',
    'It is a favourite question in interviews. If you can tell the story with the coins, you have answered it.',
    'Atomic, Consistent,\nIsolated, Durable',
    '',
  ],
  // Chapter 4
  'query plan': [
    'How the database is going to look for the answer.',
    'When something is slow, you look here first, and you do not guess.',
    'SCAN    reads everything\nSEARCH  goes straight there',
    '',
  ],
  'database index': [
    'A sorted list of the values in a column, with the way to their rows.',
    'It makes reading much faster, and writing a little slower.',
    'umbrella 312 -> row 5011\numbrella 313 -> row 44',
    '',
  ],
  'window function': [
    'Looks at other rows too, and still keeps every row. You know it by the word OVER.',
    'The newest of each group, a growing sum, first to third place: you need it all the time.',
    'SUM(coins) OVER (ORDER BY day)',
    '',
  ],
  // Chapter 5
  'SQL injection attack': [
    'Typing SQL into a box that is meant for a name, so that the program runs it.',
    'It is in the exam for Security+, and it is on every list of the most dangerous mistakes on the web.',
    "name = '' OR '1'='1'",
    '',
  ],
  'parameterized query': [
    'A command with a ? in it. The value is sent separately, and can never become a command.',
    'This is the real protection. Every language has it, and it is even less to type.',
    'db.run("... WHERE name = ?",\n  [name])',
    '',
  ],
  'least privilege': [
    'Everybody gets only the rights that they need for their work.',
    'Something always goes wrong one day. Then it is small.',
    'GRANT SELECT ON for_stands\n  TO stands',
    '',
  ],
};
export const wordsAt: WordsAt = {
  1: {
    'Make a table called umbrellas, with id (a number), colour (a text) and stand (a text)': [
      'schema',
    ],
    'Make the table umbrellas again. id is the PRIMARY KEY, colour may not be empty, and stand is a text':
      ['constraint'],
  },
  2: {
    "Show every different name in scraps that has the phone number '117'": ['normalisation'],
    'Make a table loans: id (PRIMARY KEY), member_id (a real member), umbrella_id (a real umbrella), day (a text, never empty)':
      ['foreign key'],
    "Add a column state to umbrellas: a text, 'good' if you say nothing, and only 'good', 'broken' or 'lost'":
      ['migration'],
  },
  3: {
    'Say BEGIN, and take the 40 coins out of the Harbour again': ['transaction'],
    'In one transaction: 40 coins out of the Harbour, 40 into the Station, and COMMIT': ['ACID'],
  },
  4: {
    'Ask how the database would find all loans of umbrella 313': ['query plan'],
    'Make an index called loans_by_umbrella, for the column umbrella_id in loans': [
      'database index',
    ],
    'For every loan: umbrella_id, member_id, and its number within the same umbrella, the newest (highest id) first':
      ['window function'],
  },
  5: {
    'Put his words between the two quotes, and show name and deposit of everybody whom the program found':
      ['SQL injection attack'],
    'Write the question with a ? instead of the words. The program will put his words in there': [
      'parameterized query',
    ],
    'Make a view called for_stands, with only the id and the name of the members': [
      'least privilege',
    ],
  },
};
