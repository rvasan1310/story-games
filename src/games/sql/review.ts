/**
 * The SQL review quiz.
 *
 * It uses a different database from the story, so players have to understand SQL, not remember
 * the hotel. Every try starts with a fresh copy, so nothing they type can break the next question.
 */
import { sqlQuiz } from '../../engine/sql/quiz';
import type { Question, Review } from '../../types';

export const cafe = `
  CREATE TABLE dishes (id INTEGER, name TEXT, kind TEXT, price INTEGER);
  CREATE TABLE orders (id INTEGER, dish_id INTEGER, day TEXT);
  CREATE TABLE waiters (name TEXT, city TEXT, section TEXT);
  INSERT INTO dishes VALUES
    (1, 'Onion soup', 'starter', 6), (2, 'Fish pie', 'main', 14), (3, 'Apple cake', 'dessert', 7),
    (4, 'Pea soup', 'starter', 5), (5, 'Coffee', 'drink', 2), (6, 'Roast lamb', 'main', 18),
    (7, 'Pancakes', 'dessert', 9), (8, 'Mint tea', 'drink', 3), (9, 'Rice pudding', 'dessert', 4),
    (10, 'Mushroom tart', 'main', 12);
  INSERT INTO orders VALUES
    (1, 2, 'Friday'), (2, 5, 'Friday'), (3, 3, 'Saturday'), (4, 5, 'Saturday'), (5, 1, 'Sunday'),
    (6, 2, 'Sunday'), (7, 7, 'Friday'), (8, 5, 'Sunday'), (9, 10, 'Saturday'), (10, 8, 'Friday'),
    (11, 4, 'Sunday'), (12, 9, 'Saturday');
  INSERT INTO waiters VALUES
    ('Lotte', 'Ghent', 'window'), ('Marco', 'Porto', NULL), ('Signe', 'Bergen', 'garden'),
    ('Yusuf', 'Ghent', NULL), ('Clara', 'York', 'bar');`;

/** `after` is for questions that change the data: we run it afterwards to see what happened. */
const questions: Question[] = [
  // Chapter 1
  {
    id: 'where',
    chapter: 1,
    idea: 'WHERE',
    ask: 'Show every column for the dishes that are a dessert.',
    answer: "SELECT * FROM dishes\nWHERE kind = 'dessert'",
  },
  {
    id: 'columns',
    chapter: 1,
    idea: 'SELECT ... FROM',
    ask: 'Show only the name and price of every dish.',
    answer: 'SELECT name, price FROM dishes',
  },
  {
    id: 'star',
    chapter: 1,
    idea: '*',
    ask: 'Show everything in the waiters table.',
    answer: 'SELECT * FROM waiters',
  },
  // Chapter 2
  {
    id: 'order',
    chapter: 2,
    idea: 'ORDER BY',
    ask: 'Show the name and price of every dish, with the cheapest first.',
    answer: 'SELECT name, price FROM dishes\nORDER BY price',
    ordered: true,
  },
  {
    id: 'like',
    chapter: 2,
    idea: 'LIKE',
    ask: 'Show the names of the dishes that end with the word soup.',
    answer: "SELECT name FROM dishes\nWHERE name LIKE '%soup'",
  },
  {
    id: 'and',
    chapter: 2,
    idea: 'AND / OR',
    ask: 'Show the names of the desserts that cost more than 5.',
    answer: "SELECT name FROM dishes\nWHERE kind = 'dessert' AND price > 5",
  },
  {
    id: 'distinct',
    chapter: 2,
    idea: 'DISTINCT',
    ask: 'Show each city the waiters come from, once.',
    answer: 'SELECT DISTINCT city FROM waiters',
  },
  // Chapter 3
  {
    id: 'group',
    chapter: 3,
    idea: 'GROUP BY',
    ask: 'Count the orders on each day. Show the day, then the count.',
    answer: 'SELECT day, COUNT(*) FROM orders\nGROUP BY day',
  },
  {
    id: 'limit',
    chapter: 3,
    idea: 'LIMIT',
    ask: 'Show the name and price of the most expensive dish, and nothing else.',
    answer: 'SELECT name, price FROM dishes\nORDER BY price DESC\nLIMIT 1',
  },
  {
    id: 'count',
    chapter: 3,
    idea: 'COUNT(*)',
    ask: 'How many orders came in on Friday? Show just the number.',
    answer: "SELECT COUNT(*) FROM orders\nWHERE day = 'Friday'",
  },
  // Chapter 4
  {
    id: 'join',
    chapter: 4,
    idea: 'JOIN',
    ask: 'Show the day of every order and the name of the dish. In orders, dish_id is the id of a dish.',
    answer:
      'SELECT orders.day, dishes.name\nFROM orders\nJOIN dishes ON dishes.id = orders.dish_id',
  },
  {
    id: 'null',
    chapter: 4,
    idea: 'IS NULL',
    ask: 'Show the names of the waiters who have no section yet.',
    answer: 'SELECT name FROM waiters\nWHERE section IS NULL',
  },
  {
    id: 'left',
    chapter: 4,
    idea: 'LEFT JOIN',
    ask: 'Show the name of the dish that nobody has ordered.',
    answer:
      'SELECT dishes.name\nFROM dishes\nLEFT JOIN orders ON orders.dish_id = dishes.id\nWHERE orders.id IS NULL',
  },
  // Chapter 5
  {
    id: 'update',
    chapter: 5,
    idea: 'UPDATE',
    ask: 'Change the price of the Fish pie to 15.',
    answer: "UPDATE dishes\nSET price = 15\nWHERE name = 'Fish pie'",
    after: 'SELECT * FROM dishes',
  },
  {
    id: 'nowhere',
    chapter: 5,
    idea: 'DELETE',
    ask: 'Somebody runs DELETE FROM orders, with nothing after it. What happens?',
    options: [
      'Nothing, because it needs a WHERE to work',
      'It removes the last order',
      'It removes every order',
      'It asks which orders you mean',
    ],
    answer: 'It removes every order',
    why: 'Without a <code>WHERE</code>, the command applies to every row, and SQL does not ask if you are sure.',
  },
  {
    id: 'insert',
    chapter: 5,
    idea: 'INSERT',
    ask: 'Add a new dish: id 11, Lemon ice, a dessert, price 8.',
    answer: "INSERT INTO dishes (id, name, kind, price)\nVALUES (11, 'Lemon ice', 'dessert', 8)",
    after: 'SELECT * FROM dishes',
  },
  {
    id: 'delete',
    chapter: 5,
    idea: 'DELETE',
    ask: 'Remove every order from Sunday.',
    answer: "DELETE FROM orders\nWHERE day = 'Sunday'",
    after: 'SELECT * FROM orders',
  },
];

export const check = sqlQuiz(
  cafe,
  '<code>dishes</code>, <code>orders</code> and <code>waiters</code>',
  'The café',
);

export const review: Review = {
  intro:
    'Mrs. Adler also owns the café next door, and its books are your problem now too. No hints this time.',
  reference: `dishes   id, name, kind, price
         kind: starter, main,
               dessert, drink
orders   id, dish_id, day
waiters  name, city, section`,
  questions,
  check,
};
