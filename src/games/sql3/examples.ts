/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'CREATE TABLE': [
    'CREATE TABLE books (\n  id INTEGER PRIMARY KEY,\n  title TEXT\n);',
    'Makes an empty table with two columns.',
    'You begin something new, and need a place for it.',
  ],
  'INTEGER, TEXT': [
    'pages INTEGER,\ntitle TEXT',
    'A whole number goes into pages, and words go into title.',
    'You make a table. If you will never calculate with it, take TEXT.',
  ],
  'PRIMARY KEY': [
    'id INTEGER PRIMARY KEY',
    'Every row gets its own number, and SQLite finds the next free one by itself.',
    'Every table should have one. Other tables point at it.',
  ],
  'NOT NULL': [
    'title TEXT NOT NULL',
    'A book without a title is refused, with an error.',
    'Without this value, the row would make no sense.',
  ],
  UNIQUE: [
    'email TEXT UNIQUE',
    'A second account with the same address is refused.',
    'Two rows with the same value would be a mistake.',
  ],
  DEFAULT: [
    "language TEXT DEFAULT 'English'",
    'If you say nothing about the language, it is English.',
    'Nearly all rows have the same value.',
  ],
  'say it once': [
    '',
    'The name of an author is in one row of authors. A hundred books point to it with a number.',
    'You see the same text in many rows. Give it its own table.',
  ],
  REFERENCES: [
    'author_id INTEGER REFERENCES authors (id)',
    'A book can only belong to an author who is really in the list.',
    'A row belongs to a row in another table.',
  ],
  'INSERT ... SELECT': [
    'INSERT INTO archive (id, title)\nSELECT id, title FROM books\nWHERE year < 1950;',
    'Copies the old books into the archive, all at once.',
    'The rows are there already, only in another place.',
  ],
  'ALTER TABLE': [
    'ALTER TABLE books ADD COLUMN pages INTEGER;',
    'Every book has a column for its pages now. It is still empty.',
    'The table is full already, and you need one more thing.',
  ],
  CHECK: [
    'price INTEGER CHECK (price > 0)',
    'A price of zero, or less than that, is refused.',
    'You know which values can never be right.',
  ],
  BEGIN: [
    'BEGIN;\nDELETE FROM books WHERE year < 1900;',
    'The rows look deleted, but only for you, and only for now.',
    'You are going to do something that you may want to take back.',
  ],
  COMMIT: [
    'COMMIT;',
    'Everything since BEGIN is final, and everybody can see it.',
    'You have looked at the result, and it is right.',
  ],
  ROLLBACK: [
    'ROLLBACK;',
    'The deleted books are back, as if nothing had happened.',
    'You have looked at the result, and it is terrible.',
  ],
  'all or nothing': [
    '',
    'You buy a ticket. The money goes, and the seat is yours. Never only one of them.',
    'Two changes make sense only together.',
  ],
  'EXPLAIN QUERY PLAN': [
    'EXPLAIN QUERY PLAN\nSELECT * FROM books WHERE year = 1999;',
    'Says SCAN if it reads every row, and SEARCH if it goes straight there.',
    'A question takes too long.',
  ],
  'CREATE INDEX': [
    'CREATE INDEX books_by_year ON books (year);',
    'All questions about a year are fast now, also with millions of books.',
    'People often look for this column, and the table is big.',
  ],
  'ROW_NUMBER( ) OVER': [
    'SELECT title,\n  ROW_NUMBER() OVER (ORDER BY year) AS nr\nFROM books;',
    'Numbers all books, the oldest first, and shows every one.',
    'You want the first of something, or places like in a race.',
  ],
  'PARTITION BY': [
    'ROW_NUMBER() OVER (\n  PARTITION BY author_id ORDER BY year\n)',
    'Begins again with 1 for every author.',
    'You want the newest order of each customer, or the best result of each class.',
  ],
  'SUM( ) OVER': [
    'SELECT day, sold,\n  SUM(sold) OVER (ORDER BY day)\nFROM sales;',
    'Next to every day, how much was sold until then.',
    'You want to see how something grows, day by day.',
  ],
  'CREATE VIEW': [
    'CREATE VIEW new_books AS\nSELECT * FROM books WHERE year > 2020;',
    'After that, SELECT * FROM new_books works, and it is always up to date.',
    'Many people need the same long question.',
  ],
  "''": [
    "WHERE name = 'O''Brien'",
    "Looks for O'Brien, with one quote.",
    "There is a ' in a name or in a text.",
  ],
  'SQL injection': [
    "name = '' OR '1'='1'",
    'The condition is always true, so the program shows all rows, and not one.',
    'You check a program that has a search box or a login.',
  ],
  '?': [
    'db.run(\n  "SELECT * FROM users WHERE name = ?",\n  [name]\n)',
    'Whatever somebody types is only ever a name.',
    'Always, when a value comes from outside. In PostgreSQL it is $1.',
  ],
  'only what they need': [
    'CREATE VIEW for_shop AS\nSELECT id, title FROM books;',
    'The shop sees the titles, and not what the books have cost.',
    'A program or a person needs only a part of the data.',
  ],
  'CREATE UNIQUE INDEX': [
    'CREATE UNIQUE INDEX one_vote\nON votes (person_id, poll_id);',
    'Everybody can vote in many polls, but only once in each.',
    'It is the combination of two columns that may not be there twice.',
  ],
};
