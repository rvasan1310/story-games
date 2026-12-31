/** The review quiz for Nine Hundred Umbrellas: Juno has a plan for kites. */
import { sqlQuiz } from '../../engine/sql/quiz';
import type { Question, Review } from '../../types';

export const kites = `
  PRAGMA foreign_keys = ON;
  CREATE TABLE children (id INTEGER PRIMARY KEY, name TEXT NOT NULL, stars INTEGER NOT NULL CHECK (stars >= 0));
  CREATE TABLE kites (id INTEGER PRIMARY KEY, colour TEXT, child_id INTEGER REFERENCES children (id));
  CREATE TABLE flights (id INTEGER PRIMARY KEY, kite_id INTEGER REFERENCES kites (id), day TEXT, metres INTEGER);
  CREATE TABLE notes (child TEXT, metres INTEGER, kite_id INTEGER, day TEXT);
  INSERT INTO children VALUES (1, 'Juno', 9), (2, 'Bas', 4), (3, 'Mia D''Arc', 6), (4, 'Olu', 0);
  INSERT INTO kites VALUES (1, 'red', 1), (2, 'blue', 2), (3, 'white', 1), (4, 'red', 3);
  INSERT INTO flights VALUES
    (1, 1, '2027-04-02', 30), (2, 2, '2027-04-02', 22), (3, 1, '2027-04-03', 41),
    (4, 3, '2027-04-04', 18), (5, 2, '2027-04-05', 35), (6, 1, '2027-04-06', 27);
  INSERT INTO notes VALUES ('Bas', 44, 2, '2027-04-07'), ('Mia', 12, 4, '2027-04-07');`;

const columns = (table: string) =>
  `SELECT name, upper(type), pk, "notnull", dflt_value FROM pragma_table_info('${table}')`;
const questions: Question[] = [
  // Chapter 1
  {
    id: 'make',
    chapter: 1,
    idea: 'CREATE TABLE',
    ask: 'Make a table clubs with two columns: title (a text) and town (a text).',
    answer: 'CREATE TABLE clubs (\n  title TEXT,\n  town TEXT\n)',
    after: columns('clubs'),
  },
  {
    id: 'kinds',
    chapter: 1,
    idea: 'INTEGER, TEXT',
    ask: 'Which one should be TEXT, and not INTEGER?',
    options: [
      'A phone number, such as 0301',
      'How many metres a kite flew',
      'How many stars somebody has',
    ],
    answer: 'A phone number, such as 0301',
    why: 'You never add up phone numbers. And as a number, 0301 would lose its first 0.',
  },
  {
    id: 'key',
    chapter: 1,
    idea: 'PRIMARY KEY',
    ask: 'Make a table hills with id (a number, the PRIMARY KEY) and metres (a number).',
    answer: 'CREATE TABLE hills (\n  id INTEGER PRIMARY KEY,\n  metres INTEGER\n)',
    after: columns('hills'),
  },
  {
    id: 'empty',
    chapter: 1,
    idea: 'NOT NULL',
    ask: 'Make a table ropes with one column: colour, a text that may not be empty.',
    answer: 'CREATE TABLE ropes (\n  colour TEXT NOT NULL\n)',
    after: columns('ropes'),
  },
  {
    id: 'unique',
    chapter: 1,
    idea: 'UNIQUE',
    ask: 'Two children want to call their kite "Storm". Every name should be there only once. Which rule belongs behind name TEXT?',
    options: ['UNIQUE', 'NOT NULL', "DEFAULT 'Storm'"],
    answer: 'UNIQUE',
    why: 'The database then refuses the second one, with an error.',
  },
  {
    id: 'default',
    chapter: 1,
    idea: 'DEFAULT',
    ask: 'Make a table prizes with one column: stars, a number that is 1 if you say nothing.',
    answer: 'CREATE TABLE prizes (\n  stars INTEGER DEFAULT 1\n)',
    after: columns('prizes'),
  },
  // Chapter 2
  {
    id: 'once',
    chapter: 2,
    idea: 'say it once',
    ask: 'The name of every child is written next to every flight. What will go wrong?',
    options: [
      'One day a name changes, and some rows still have the old one',
      'The table gets too wide for the screen',
      'SQL cannot compare names',
    ],
    answer: 'One day a name changes, and some rows still have the old one',
    why: 'Write the name in one row, and let the flights point to it with a number.',
  },
  {
    id: 'points',
    chapter: 2,
    idea: 'REFERENCES',
    ask: 'Make a table repairs with id (PRIMARY KEY) and kite_id, a number that has to be a real id in kites.',
    answer:
      'CREATE TABLE repairs (\n  id INTEGER PRIMARY KEY,\n  kite_id INTEGER REFERENCES kites (id)\n)',
    after: `SELECT "table", "from", "to" FROM pragma_foreign_key_list('repairs')`,
  },
  {
    id: 'fill',
    chapter: 2,
    idea: 'INSERT ... SELECT',
    ask: 'Put everything from notes into flights: kite_id, day and metres.',
    answer: 'INSERT INTO flights (kite_id, day, metres)\nSELECT kite_id, day, metres FROM notes',
    after: 'SELECT kite_id, day, metres FROM flights',
  },
  {
    id: 'add',
    chapter: 2,
    idea: 'ALTER TABLE',
    ask: 'The table kites is full already. Add a column tail, a text.',
    answer: 'ALTER TABLE kites\nADD COLUMN tail TEXT',
    after: columns('kites'),
  },
  {
    id: 'check',
    chapter: 2,
    idea: 'CHECK',
    ask: 'The column stars has the rule CHECK (stars >= 0). Olu has 0 stars, and you take one away. What happens?',
    options: ['An error, and nothing changes', 'Olu has -1 stars', 'Olu disappears from the table'],
    answer: 'An error, and nothing changes',
    why: 'The rule belongs to the table. It does not matter who writes, or from which program.',
  },
  // Chapter 3
  {
    id: 'begin',
    chapter: 3,
    idea: 'BEGIN',
    ask: 'You are about to change something dangerous, and you want to be able to go back. What do you type first?',
    answer: 'BEGIN',
    options: ['BEGIN', 'COMMIT', 'EXPLAIN'],
    why: 'After that, nothing is final until you say <code>COMMIT</code>.',
  },
  {
    id: 'move',
    chapter: 3,
    idea: 'COMMIT',
    ask: 'Juno (id 1) gives 3 stars to Olu (id 4). Do both steps in one transaction, and make it final.',
    answer:
      'BEGIN;\nUPDATE children SET stars = stars - 3 WHERE id = 1;\nUPDATE children SET stars = stars + 3 WHERE id = 4;\nCOMMIT;',
    after: 'SELECT id, stars FROM children',
    needs: /begin[\s\S]*;[\s\S]*(commit|end)/i,
  },
  {
    id: 'back',
    chapter: 3,
    idea: 'ROLLBACK',
    ask: 'You typed BEGIN, and then DELETE without a WHERE. What saves you?',
    options: ['ROLLBACK', 'COMMIT', 'Closing your eyes'],
    answer: 'ROLLBACK',
    why: 'Everything since <code>BEGIN</code> never happened. After a <code>COMMIT</code> it would be too late.',
  },
  {
    id: 'half',
    chapter: 3,
    idea: 'all or nothing',
    ask: 'The lights go out between the two steps of a transaction. What do you find when they come back?',
    options: ['Neither of the steps', 'Only the first step', 'Both steps'],
    answer: 'Neither of the steps',
    why: 'There was no <code>COMMIT</code> yet, so for the database it never happened.',
  },
  // Chapter 4
  {
    id: 'plan',
    chapter: 4,
    idea: 'EXPLAIN QUERY PLAN',
    ask: 'Ask SQLite how it would look for all flights of kite 2.',
    answer: 'EXPLAIN QUERY PLAN\nSELECT * FROM flights WHERE kite_id = 2',
    needs: /explain\s+query\s+plan/i,
  },
  {
    id: 'index',
    chapter: 4,
    idea: 'CREATE INDEX',
    ask: 'Make an index called by_kite, for the column kite_id in flights.',
    answer: 'CREATE INDEX by_kite\nON flights (kite_id)',
    after: `SELECT l.name, l."unique", i.name FROM pragma_index_list('flights') l JOIN pragma_index_info(l.name) i`,
  },
  {
    id: 'newest',
    chapter: 4,
    idea: 'ROW_NUMBER( ) OVER',
    ask: 'Number all flights, the longest (metres) first. Show the id, the metres and the number.',
    answer: 'SELECT id, metres,\n  ROW_NUMBER() OVER (ORDER BY metres DESC)\nFROM flights',
  },
  {
    id: 'group',
    chapter: 4,
    idea: 'PARTITION BY',
    ask: 'Now number the flights of each kite separately, the longest first. Show kite_id, metres and the number.',
    answer:
      'SELECT kite_id, metres,\n  ROW_NUMBER() OVER (PARTITION BY kite_id ORDER BY metres DESC)\nFROM flights',
  },
  {
    id: 'grow',
    chapter: 4,
    idea: 'SUM( ) OVER',
    ask: 'Show the id and the metres of every flight, and the sum of all metres up to this id.',
    answer: 'SELECT id, metres,\n  SUM(metres) OVER (ORDER BY id)\nFROM flights',
  },
  {
    id: 'view',
    chapter: 4,
    idea: 'CREATE VIEW',
    ask: 'Save this question as a view called high: all rows of flights with more than 30 metres.',
    answer: 'CREATE VIEW high AS\nSELECT * FROM flights WHERE metres > 30',
    after: "SELECT h.*, m.type FROM high h JOIN sqlite_master m ON m.name = 'high'",
  },
  // Chapter 5
  {
    id: 'quote',
    chapter: 5,
    idea: "''",
    ask: "Show the stars of the child who is called Mia D'Arc.",
    answer: "SELECT stars FROM children\nWHERE name = 'Mia D''Arc'",
    needs: /''/,
  },
  {
    id: 'attack',
    chapter: 5,
    idea: 'SQL injection',
    ask: "A program glues what you type between two quotes. Somebody types ' OR '1'='1 and sees every row. Why?",
    options: [
      'His first quote ends the text, and the rest becomes part of the command',
      'He has guessed the password',
      'The database is too old',
    ],
    answer: 'His first quote ends the text, and the rest becomes part of the command',
    why: "'1'='1' is always true, so the condition is true for every row.",
  },
  {
    id: 'mark',
    chapter: 5,
    idea: '?',
    ask: 'What is the real protection against that?',
    options: [
      'Send the command with a ? in it, and the value separately',
      'Forbid the letter O',
      'Hide the search box',
    ],
    answer: 'Send the command with a ? in it, and the value separately',
    why: "The value can then never become a command. And people like Sean O'Hara can still use the box.",
  },
  {
    id: 'need',
    chapter: 5,
    idea: 'only what they need',
    ask: 'Make a view called names for the notice board, with only the name of every child, and no stars.',
    answer: 'CREATE VIEW names AS\nSELECT name FROM children',
    after: 'SELECT * FROM names',
  },
  {
    id: 'daily',
    chapter: 5,
    idea: 'CREATE UNIQUE INDEX',
    ask: 'Every kite may fly only once on each day. Make a unique index called one_a_day on flights, for kite_id and day together.',
    answer: 'CREATE UNIQUE INDEX one_a_day\nON flights (kite_id, day)',
    after: `SELECT l.name, l."unique", i.name FROM pragma_index_list('flights') l JOIN pragma_index_info(l.name) i`,
  },
];

export const check = sqlQuiz(
  kites,
  '<code>children</code>, <code>kites</code>, <code>flights</code> and <code>notes</code>',
  'The kite club',
  true,
);
export const review: Review = {
  intro:
    'It is dry in Mizzle, for the ninth day. Juno has started a club for kites, and of course it has a database. She has tried to break it, and now it is your turn. No hints this time.',
  reference: `children  id, name, stars
kites     id, colour, child_id
flights   id, kite_id, day, metres
notes     child, metres, kite_id, day`,
  questions,
  check,
};
