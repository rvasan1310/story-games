/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  database: [
    'A place for a lot of information, sorted so that you can find it again quickly.',
    'Your bank, your school and every shop have one. So does this hotel.',
    'tables:\nrooms, guests, stays, staff',
    '',
  ],
  'table, row, column': [
    'A table is like a sheet of paper with lines. Each row is one thing, and each column is one fact about it.',
    'If you know the tables, you know what you can ask.',
    'number  floor  kind\n111     1      single\nOne row, three columns.',
    '',
  ],
  query: [
    'A question to the database.',
    'You say what you want, and not how to find it. The database works that out.',
    'SELECT name, city FROM guests',
    '',
  ],
  condition: [
    'Something that is true or false for each row. Only rows where it is true come back.',
    'You rarely want everything. A shop can have millions of rows.',
    "number = 313\nyear > 1931\nname LIKE 'Elise%'",
    '',
  ],
  // Chapter 2
  'result set': [
    'The rows that come back. Without ORDER BY, they can be in any order.',
    'It looks sorted today, and one day it is not. If the order matters, say so.',
    'ORDER BY year\nORDER BY year DESC   newest first',
    '',
  ],
  'pattern matching': [
    'Searching for something that looks like this, instead of exactly this.',
    'People make typing mistakes, and you often know only a part of the name.',
    "'Elise%'   starts with Elise\n'%son'     ends with son",
    '',
  ],
  duplicate: [
    'The same value more than once.',
    'If you count or list things, you have to know if you want each one, or each different one.',
    'Lisse, Lisse, Ghent, Lisse\nDISTINCT: Lisse, Ghent',
    '',
  ],
  // Chapter 3
  'aggregate function': [
    'It takes many rows, and gives back one number.',
    '"How many?" and "how much?" are what bosses ask most.',
    'COUNT(*)     how many\nSUM(nights)  all together\nMAX(year)    the latest',
    '',
  ],
  grouping: [
    'Making a pile for each value, and counting every pile by itself.',
    'This is behind most charts: sales per month, visitors per country.',
    'floor 1:  6 rooms\nfloor 2:  6 rooms\nfloor 3:  5 rooms',
    '',
  ],
  'top N': [
    'Sort it, and keep only the first few.',
    'The five best customers, the ten slowest pages, the busiest room.',
    'ORDER BY COUNT(*) DESC\nLIMIT 1',
    '',
  ],
  // Chapter 4
  'primary key': [
    'A column with a different value in every row, usually called id.',
    'Two guests can have the same name. They never have the same id.',
    '101  Elise Maron\n102  Elise Marron',
    '',
  ],
  'foreign key': [
    'A column that points to a row in another table.',
    'The name is written down only once. If it changes, you change it in one place.',
    'stays.guest_id = 101\n-> guests.id = 101, Elise Maron',
    '',
  ],
  NULL: [
    'Nothing is known here. It is not zero, and not an empty text.',
    'NULL = NULL is not true, so you have to write IS NULL. Nearly everybody falls for that once.',
    'left_year\n1984   left in 1984\nNULL   still here, or nobody knows',
    '',
  ],
  'data quality': [
    'If the data is complete, and if it fits together.',
    'A stay in a room that does not exist: somebody made a mistake, or hid something.',
    'stays:  room 313\nrooms:  (no 313)',
    '',
  ],
  // Chapter 5
  CRUD: [
    'The four things that you can do with data: create, read, update, delete.',
    'Almost every app is these four, with a nice picture on top.',
    'create   INSERT\nread     SELECT\nupdate   UPDATE\ndelete   DELETE',
    '',
  ],
  'WHERE before you change': [
    'UPDATE and DELETE without WHERE change every row in the table.',
    'It has happened to good people on bad days. Try the same WHERE with a SELECT first.',
    'DELETE FROM guests\nNow there are no guests.',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'Show everything in the rooms table': ['database', 'table, row, column'],
    'Show only the name and city of every guest': ['query'],
    'Look up room 313 in the rooms table': ['condition'],
  },
  2: {
    'Show the stays in room 313, sorted by year': ['result set'],
    'Find every guest whose name starts with Elise': ['pattern matching'],
    'Show each city those guests come from, once': ['duplicate'],
  },
  3: {
    'Count all the rooms': ['aggregate function'],
    'Count the rooms on each floor': ['grouping'],
    'Show only the busiest room and its count': ['top N'],
  },
  4: {
    'Show the guest name and year for each stay in 313': ['primary key', 'foreign key'],
    'Find everybody in staff who has never left': ['NULL'],
    'Find the room in stays that is missing from rooms, once': ['data quality'],
  },
  5: {
    'Put room 313 back: floor 3, a double': ['CRUD'],
    "End Anton's shift: set his left_year to 1984": ['WHERE before you change'],
  },
};
