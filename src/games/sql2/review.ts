/** The review quiz for Eleven Minutes, with a small cinema instead of the railway. */
import { sqlQuiz } from '../../engine/sql/quiz';
import type { Question, Review } from '../../types';

export const cinema = `
  CREATE TABLE films (id INTEGER, title TEXT, kind TEXT, minutes INTEGER, prize TEXT);
  CREATE TABLE shows (id INTEGER, film_id INTEGER, day TEXT, hall INTEGER);
  CREATE TABLE seats (id INTEGER, show_id INTEGER, price INTEGER);
  CREATE TABLE snacks (id INTEGER, show_id INTEGER, price INTEGER);
  CREATE TABLE members (id INTEGER, name TEXT, brought_by INTEGER);
  CREATE TABLE helpers (id INTEGER, name TEXT);
  INSERT INTO films VALUES
    (1, 'The Long Ladder', 'comedy', 94, NULL), (2, 'Salt', 'drama', 121, 'Golden Reel'),
    (3, 'Nine Hats', 'comedy', 88, NULL), (4, 'Under Ice', 'drama', 143, NULL),
    (5, 'Paper Moon Bay', 'family', 79, 'Silver Star'), (6, 'The Quiet Bus', 'drama', 102, NULL);
  INSERT INTO shows VALUES
    (1, 1, '2026-03-06', 1), (2, 2, '2026-03-06', 2), (3, 1, '2026-03-07', 1), (4, 3, '2026-03-07', 2),
    (5, 5, '2026-03-08', 1), (6, 2, '2026-03-08', 1), (7, 4, '2026-03-13', 2);
  INSERT INTO seats VALUES
    (1, 1, 9), (2, 1, 9), (3, 1, 6), (4, 2, 9), (5, 2, 9), (6, 3, 6), (7, 3, 9), (8, 3, 9), (9, 3, 9),
    (10, 4, 6), (11, 5, 6), (12, 5, 6), (13, 6, 9), (14, 7, 12);
  INSERT INTO snacks VALUES (1, 1, 4), (2, 1, 3), (3, 2, 4), (4, 3, 5), (5, 3, 4), (6, 5, 3), (7, 5, 3), (8, 6, 2);
  INSERT INTO members VALUES
    (1, 'Alma', NULL), (2, 'Bo', 1), (3, 'Cleo', 1), (4, 'Dario', 2), (5, 'Enid', 3), (6, 'Finn', NULL);
  INSERT INTO helpers VALUES (1, 'Bo'), (2, 'Gwen'), (3, 'Enid'), (4, 'Hal');`;

const questions: Question[] = [
  // Chapter 1
  {
    id: 'having',
    chapter: 1,
    idea: 'HAVING',
    ask: 'Show every show_id in seats with more than 2 seats sold, and how many.',
    answer: 'SELECT show_id, COUNT(*)\nFROM seats\nGROUP BY show_id\nHAVING COUNT(*) > 2',
  },
  {
    id: 'average',
    chapter: 1,
    idea: 'AVG( )',
    ask: 'Show each kind of film, and the average minutes of its films.',
    answer: 'SELECT kind, AVG(minutes)\nFROM films\nGROUP BY kind',
  },
  {
    id: 'round',
    chapter: 1,
    idea: 'ROUND( , 1)',
    ask: 'What is the average price in seats? One number, rounded to one place.',
    answer: 'SELECT ROUND(AVG(price), 1) FROM seats',
  },
  {
    id: 'ends',
    chapter: 1,
    idea: 'MIN( ), MAX( )',
    ask: 'Show the minutes of the shortest film, and of the longest one.',
    answer: 'SELECT MIN(minutes), MAX(minutes) FROM films',
  },
  {
    id: 'different',
    chapter: 1,
    idea: 'COUNT(DISTINCT ...)',
    ask: 'How many different kinds of films are there? One number.',
    answer: 'SELECT COUNT(DISTINCT kind) FROM films',
  },
  {
    id: 'name',
    chapter: 1,
    idea: 'AS',
    ask: 'What does FROM films f do?',
    options: [
      'It makes a copy of the table',
      'It gives the table a short name, for this query',
      'It shows only films that begin with f',
    ],
    answer: 'It gives the table a short name, for this query',
    why: 'After that you can write <code>f.title</code>. For a column you write <code>AS</code>: <code>AVG(minutes) AS average</code>.',
  },
  // Chapter 2
  {
    id: 'three',
    chapter: 2,
    idea: 'JOIN ... JOIN',
    ask: 'For every seat that was sold: the title of the film, and the price of the seat.',
    answer:
      'SELECT f.title, x.price\nFROM seats x\nJOIN shows s ON s.id = x.show_id\nJOIN films f ON f.id = s.film_id',
  },
  {
    id: 'case',
    chapter: 2,
    idea: 'CASE WHEN',
    ask: "Show the title of every film, and 'long' if it has more than 100 minutes, or 'short'.",
    answer: "SELECT title,\n  CASE WHEN minutes > 100 THEN 'long' ELSE 'short' END\nFROM films",
  },
  {
    id: 'weekday',
    chapter: 2,
    idea: 'strftime',
    ask: "Show the id of every show, and its weekday as a number (0 is Sunday). It is strftime('%w', ...).",
    answer: "SELECT id, strftime('%w', day) FROM shows",
  },
  {
    id: 'glue',
    chapter: 2,
    idea: "'a' || 'b'",
    ask: "Show every film like this: 'Salt (drama)'. One column.",
    answer: "SELECT title || ' (' || kind || ')' FROM films",
  },
  {
    id: 'empty',
    chapter: 2,
    idea: 'COALESCE',
    ask: "Show the title of every film and its prize. If there is none, show 'no prize'.",
    answer: "SELECT title, COALESCE(prize, 'no prize') FROM films",
  },
  // Chapter 3
  {
    id: 'above',
    chapter: 3,
    idea: '(SELECT ...)',
    ask: 'Show the titles of the films that are longer than the average film.',
    answer: 'SELECT title FROM films\nWHERE minutes > (SELECT AVG(minutes) FROM films)',
  },
  {
    id: 'list',
    chapter: 3,
    idea: 'IN (SELECT ...)',
    ask: 'Show the titles of the films that were shown in hall 2.',
    answer: 'SELECT title FROM films\nWHERE id IN (SELECT film_id FROM shows WHERE hall = 2)',
  },
  {
    id: 'table',
    chapter: 3,
    idea: 'FROM (SELECT ...)',
    ask: 'How many seats are sold for a show, on average? First count for every show_id, then take the average. One number.',
    answer: 'SELECT AVG(n)\nFROM (SELECT COUNT(*) AS n FROM seats GROUP BY show_id)',
  },
  {
    id: 'never',
    chapter: 3,
    idea: 'NOT EXISTS',
    ask: 'Show the title of the film that was never shown.',
    answer:
      'SELECT f.title FROM films f\nWHERE NOT EXISTS (\n  SELECT * FROM shows s WHERE s.film_id = f.id\n)',
  },
  // Chapter 4
  {
    id: 'itself',
    chapter: 4,
    idea: 'JOIN with itself',
    ask: 'In members, brought_by is the id of another member. Show the name of every member who was brought by somebody, and the name of that person.',
    answer: 'SELECT m.name, w.name\nFROM members m\nJOIN members w ON w.id = m.brought_by',
  },
  {
    id: 'all',
    chapter: 4,
    idea: 'UNION',
    ask: 'Show the name of everybody in members and in helpers, each one once.',
    answer: 'SELECT name FROM members\nUNION\nSELECT name FROM helpers',
  },
  {
    id: 'only',
    chapter: 4,
    idea: 'EXCEPT',
    ask: 'Show the names of the helpers who are not members.',
    answer: 'SELECT name FROM helpers\nEXCEPT\nSELECT name FROM members',
  },
  {
    id: 'both',
    chapter: 4,
    idea: 'INTERSECT',
    ask: 'Show the names of the people who are members and helpers.',
    answer: 'SELECT name FROM members\nINTERSECT\nSELECT name FROM helpers',
  },
  {
    id: 'keep',
    chapter: 4,
    idea: 'UNION ALL',
    ask: 'You put the prices from seats and from snacks into one list, to add them up. Why UNION ALL, and not UNION?',
    options: [
      'UNION would throw away prices that are there twice',
      'UNION cannot do numbers',
      'UNION ALL is only another way to write it',
    ],
    answer: 'UNION would throw away prices that are there twice',
    why: 'Two people can pay the same. With <code>UNION</code>, only one of them would count.',
  },
  {
    id: 'sum',
    chapter: 4,
    idea: 'SUM( )',
    ask: 'How much money came in with snacks, all together? One number.',
    answer: 'SELECT SUM(price) FROM snacks',
  },
  // Chapter 5
  {
    id: 'with',
    chapter: 5,
    idea: 'WITH',
    ask: 'What did each film earn with seats? Show the title and the sum. (Try it with a small table first: WITH earned AS (...).)',
    answer:
      'WITH earned AS (\n  SELECT show_id, SUM(price) AS total FROM seats GROUP BY show_id\n)\nSELECT f.title, SUM(e.total)\nFROM films f\nJOIN shows s ON s.film_id = f.id\nJOIN earned e ON e.show_id = s.id\nGROUP BY f.title',
  },
  {
    id: 'twice',
    chapter: 5,
    idea: 'add up, then join',
    ask: 'Show 1 sold 3 seats and 2 snacks. You join seats and snacks on show_id. How many rows do you get for show 1?',
    options: ['2', '3', '5', '6'],
    answer: '6',
    why: 'Every seat is put next to every snack: 3 times 2. If you add up now, every seat counts twice.',
  },
  {
    id: 'side',
    chapter: 5,
    idea: 'add up, then join',
    ask: 'For every show that sold both: the show_id, the sum of its seats, and the sum of its snacks. Nothing twice.',
    answer:
      'WITH a AS (SELECT show_id, SUM(price) AS total FROM seats GROUP BY show_id),\nb AS (SELECT show_id, SUM(price) AS total FROM snacks GROUP BY show_id)\nSELECT a.show_id, a.total, b.total\nFROM a\nJOIN b ON b.show_id = a.show_id',
  },
];

export const check = sqlQuiz(
  cinema,
  '<code>films</code>, <code>shows</code>, <code>seats</code>, <code>snacks</code>, <code>members</code> and <code>helpers</code>',
  'The cinema',
);
export const review: Review = {
  intro:
    'Valentin has opened a very small cinema in Sund, and he has learned one thing: he asks you first. No hints this time.',
  reference: `films    id, title, kind, minutes,
         prize
shows    id, film_id, day, hall
seats    id, show_id, price
snacks   id, show_id, price
members  id, name, brought_by
helpers  id, name`,
  questions,
  check,
};
