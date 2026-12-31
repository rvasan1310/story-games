/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  AS: [
    'SELECT AVG(price) AS average\nFROM orders o;',
    'The column is now called average, and the table can be called o.',
    'Other people read your answer, or a table name is long.',
  ],
  'AVG( )': [
    'SELECT AVG(price) FROM orders;',
    'Shows what an order costs on average.',
    'One number should stand for many. Look at the smallest and biggest too.',
  ],
  'ROUND( , 1)': [
    'SELECT ROUND(AVG(price), 1) FROM orders;',
    'Shows 12.4, and not 12.384615.',
    'A person is going to read the number.',
  ],
  HAVING: [
    'SELECT city, COUNT(*) FROM customers\nGROUP BY city\nHAVING COUNT(*) > 100;',
    'Shows only the cities with more than 100 customers.',
    'You want some of the groups, and not some of the rows.',
  ],
  'MIN( ), MAX( )': [
    'SELECT MIN(price), MAX(price) FROM orders;',
    'Shows the cheapest and the most expensive order.',
    'You see a table for the first time, and look for values that cannot be right.',
  ],
  'COUNT(DISTINCT ...)': [
    'SELECT COUNT(DISTINCT customer_id) FROM orders;',
    'Counts customers. If somebody has ordered ten times, that is still one.',
    'There are many rows, and you want to know how many people are behind them.',
  ],
  'JOIN ... JOIN': [
    'FROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN products p ON p.id = o.product_id',
    'Every order, with the name of the customer and of the product.',
    'What you need is in three tables. Write one JOIN after the other.',
  ],
  'CASE WHEN': [
    "CASE WHEN price > 100 THEN 'big'\n  ELSE 'small' END",
    'Writes big or small next to every order.',
    'You want words, or groups that are not in the table.',
  ],
  strftime: [
    "strftime('%w', day)   weekday\nstrftime('%Y-%m', day)   month",
    'Takes the weekday or the month out of a date.',
    'You want to count something for every month.',
  ],
  "'a' || 'b'": [
    "SELECT first || ' ' || last FROM people;",
    'Shows Ada Moss in one column.',
    'Two columns belong together on a letter or a label.',
  ],
  COALESCE: [
    "SELECT name, COALESCE(phone, 'no phone')\nFROM customers;",
    'Shows the number, or the words if there is none.',
    'There are empty values, and you do not want to show NULL to people.',
  ],
  '(SELECT ...)': [
    'WHERE price > (SELECT AVG(price) FROM orders)',
    'First finds the average, and then the orders above it.',
    'You compare rows with something that you would have to look up first.',
  ],
  'IN (SELECT ...)': [
    'WHERE id IN (SELECT customer_id FROM orders)',
    'Keeps the customers who are somewhere in the orders.',
    'You have a list, and it comes from another table.',
  ],
  'FROM (SELECT ...)': [
    'SELECT AVG(n) FROM (\n  SELECT COUNT(*) AS n FROM orders\n  GROUP BY customer_id\n);',
    'How many orders does a customer have, on average?',
    'You want to count first, and then do something with the counts.',
  ],
  'NOT EXISTS': [
    'WHERE NOT EXISTS (\n  SELECT * FROM orders o\n  WHERE o.customer_id = c.id\n)',
    'Keeps the customers who have never ordered anything.',
    'You look for what is missing.',
  ],
  'JOIN with itself': [
    'FROM staff s\nJOIN staff b ON b.id = s.boss_id',
    'Every person, next to the boss, who is in the same table.',
    'Rows of one table belong together, or you want to compare two of them.',
  ],
  UNION: [
    'SELECT email FROM customers\nUNION\nSELECT email FROM newsletter;',
    'One list with every address, each one once.',
    'Two lists should become one, for example to send one letter to everybody.',
  ],
  'UNION ALL': [
    'SELECT price FROM shop\nUNION ALL\nSELECT price FROM website;',
    'Puts everything under each other, and keeps what is the same.',
    'You want to add it up or count it. It is faster, too.',
  ],
  EXCEPT: [
    'SELECT email FROM newsletter\nEXCEPT\nSELECT email FROM customers;',
    'People who read the newsletter, and have never bought anything.',
    'What is in this list, and missing in the other one?',
  ],
  INTERSECT: [
    'SELECT email FROM newsletter\nINTERSECT\nSELECT email FROM customers;',
    'People who read the newsletter and buy something.',
    'Who or what is in both lists?',
  ],
  'SUM( )': [
    'SELECT city, SUM(price) FROM orders\nGROUP BY city;',
    'Shows how much money came in from every city.',
    'How much is it, all together? COUNT counts rows, and SUM adds up numbers.',
  ],
  WITH: [
    'WITH big AS (\n  SELECT * FROM orders WHERE price > 100\n)\nSELECT COUNT(*) FROM big;',
    'Makes a small table called big, just for this question.',
    'A query gets so long that you do not understand it any more.',
  ],
  'add up, then join': [
    '',
    'An order has 3 products and 2 payments. Joined, that is 6 rows, and the sum of the payments is three times too big.',
    'You want sums from two lists in one answer. Make one row for each first, using WITH.',
  ],
};
