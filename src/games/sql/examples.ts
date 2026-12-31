/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'SELECT ... FROM': [
    'SELECT name, city FROM customers;',
    'Shows two columns, for every customer.',
    'You want to see what is in a table.',
  ],
  '*': [
    'SELECT * FROM customers;',
    'Shows all of the columns.',
    'You see a table for the first time, and want to know what is in it.',
  ],
  WHERE: [
    "SELECT * FROM customers WHERE city = 'Rome';",
    'Shows only the customers from Rome.',
    'You do not want everybody. You want the ones that match.',
  ],
  'ORDER BY': [
    'SELECT * FROM orders ORDER BY price DESC;',
    'Puts the most expensive order first. Without DESC, the cheapest comes first.',
    'You want the newest, the biggest, or A to Z.',
  ],
  LIKE: [
    "SELECT * FROM customers WHERE name LIKE 'Mc%';",
    'Finds McBride and McKay. The % stands for anything.',
    'You only remember how a name begins.',
  ],
  DISTINCT: [
    'SELECT DISTINCT city FROM customers;',
    'Shows each city once, even if a hundred customers live there.',
    'You want to know which cities there are, and not see them again and again.',
  ],
  'AND / OR': [
    "SELECT * FROM customers WHERE city = 'Rome' AND age < 20;",
    'Both have to be true. With OR, one of them is enough.',
    'You are looking for something with two conditions.',
  ],
  'COUNT(*)': [
    'SELECT COUNT(*) FROM orders;',
    'Answers with one number: how many orders there are.',
    'Somebody asks "How many?"',
  ],
  'GROUP BY': [
    'SELECT city, COUNT(*) FROM customers GROUP BY city;',
    'Shows each city, with the number of customers in it.',
    'Somebody asks "How many in each city?", or in each month.',
  ],
  LIMIT: [
    'SELECT * FROM orders ORDER BY price DESC LIMIT 3;',
    'Shows the three most expensive orders.',
    'You want a top three, or only a small look at a huge table.',
  ],
  JOIN: [
    'SELECT customers.name, orders.price\nFROM customers\nJOIN orders ON orders.customer_id = customers.id;',
    'Shows who paid what. The names come from one table, and the prices from another.',
    'The answer is spread over two tables.',
  ],
  'IS NULL': [
    'SELECT * FROM customers WHERE phone IS NULL;',
    'Finds everybody without a phone number. With = NULL, you would find nobody.',
    'You want to know what is missing.',
  ],
  'LEFT JOIN': [
    'SELECT customers.name, orders.price\nFROM customers\nLEFT JOIN orders ON orders.customer_id = customers.id;',
    'Shows every customer, also those who never ordered. Their price is empty.',
    'You want to find who did not buy, come or answer.',
  ],
  INSERT: [
    "INSERT INTO customers (name, city) VALUES ('Ada', 'Rome');",
    'Adds Ada from Rome as a new row.',
    'Somebody fills in a form, and it has to be saved.',
  ],
  UPDATE: [
    "UPDATE customers SET city = 'Paris' WHERE name = 'Ada';",
    'Changes the city of Ada. Without the WHERE, everybody moves to Paris.',
    'Something is wrong, or has changed.',
  ],
  DELETE: [
    'DELETE FROM orders WHERE id = 7;',
    'Removes order 7. Without the WHERE, it removes all of them.',
    'Something should not be there. Run it as a SELECT first, to see what you would lose.',
  ],
};
