/** The quiz for The Keeper's Logbook. It checks code the same way as part 1. */
import type { Question, Review } from '../../types';
import { check, setText } from '../python/review';
import { escapeHtml } from '../../engine/text';

/** `input` is what somebody types, `files` are files to open, and `writes` is a file to make. */
const questions: Question[] = [
  {
    id: 'ask',
    chapter: 1,
    idea: 'input()',
    ask: 'Ask for a name with the question "Name? " and print Hi and the name, like: Hi Ada',
    answer: 'name = input("Name? ")\nprint("Hi", name)',
    input: ['Ada'],
  },
  {
    id: 'clean',
    chapter: 1,
    idea: '.strip() and .lower()',
    ask: 'Print answer without spaces at the ends, in small letters.',
    answer: 'print(answer.strip().lower())',
    sets: [{ answer: '  YES ' }, { answer: 'No' }],
  },
  {
    id: 'last-letter',
    chapter: 1,
    idea: 'text[0]',
    ask: 'Print the last letter of word.',
    answer: 'print(word[-1])',
    sets: [{ word: 'Python' }, { word: 'cat' }],
  },
  {
    id: 'year',
    chapter: 1,
    idea: 'text[0:4]',
    ask: 'Print only the year, which is the first four letters of date.',
    answer: 'print(date[0:4])',
    sets: [{ date: '2026-12-29' }, { date: '1999-01-02' }],
  },
  {
    id: 'at-sign',
    chapter: 1,
    idea: '"a" in text',
    ask: 'Print True if there is an @ in email, and False if not.',
    answer: 'print("@" in email)',
    sets: [{ email: 'ada@home.org' }, { email: 'ada' }],
  },
  {
    id: 'word-index',
    chapter: 1,
    idea: 'text[0]',
    ask: 'What is "cat"[1]?',
    answer: 'a',
    options: ['c', 'a', 't', 'An error'],
    why: 'Python starts to count at 0, so c is 0 and a is 1.',
  },
  {
    id: 'average',
    chapter: 2,
    idea: 'len()',
    ask: 'Print the average of the numbers in scores.',
    answer: 'print(sum(scores) / len(scores))',
    sets: [{ scores: [4, 8] }, { scores: [1, 2, 6] }],
  },
  {
    id: 'sort',
    chapter: 2,
    idea: 'sorted()',
    ask: 'Print the names in order, from Z to A, as a list.',
    answer: 'print(sorted(names, reverse=True))',
    sets: [{ names: ['Bo', 'Ada', 'Cy'] }, { names: ['A', 'B'] }],
  },
  {
    id: 'different',
    chapter: 2,
    idea: 'set()',
    ask: 'Print how many different colours there are in cars.',
    answer: 'print(len(set(cars)))',
    sets: [{ cars: ['red', 'blue', 'red'] }, { cars: ['red', 'red'] }],
  },
  {
    id: 'count-words',
    chapter: 2,
    idea: '.get()',
    ask: 'Make counts: how often is each word in words? For example {"a": 2, "b": 1}',
    answer: 'counts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1',
    sets: [{ words: ['a', 'b', 'a'] }, { words: ['x'] }],
    look: ['counts'],
  },
  {
    id: 'expensive',
    chapter: 2,
    idea: '.items()',
    ask: 'Print the name of everything in prices that costs more than 10.',
    answer: 'for name, price in prices.items():\n    if price > 10:\n        print(name)',
    sets: [{ prices: { tea: 3, cake: 12, pie: 15 } }, { prices: { gum: 11 } }],
  },
  {
    id: 'nested',
    chapter: 2,
    idea: 'log[0]["boat"]',
    ask: 'users is a list of dictionaries. Print the city of the first one.',
    answer: 'print(users[0]["city"])',
    sets: [
      {
        users: [
          { name: 'Ada', city: 'London' },
          { name: 'Bo', city: 'Oslo' },
        ],
      },
      { users: [{ name: 'C', city: 'Rome' }] },
    ],
  },
  {
    id: 'which-error',
    chapter: 3,
    idea: 'SyntaxError',
    ask: 'A program prints nothing at all, not even its first line. What kind of mistake is it?',
    answer: 'A syntax error',
    options: ['A syntax error', 'A runtime error', 'A logic error'],
    why: 'Python reads the whole program first. If it cannot read it, nothing runs.',
  },
  {
    id: 'logic',
    chapter: 3,
    idea: 'SyntaxError',
    ask: 'The program runs, there is no error, and the answer is wrong. What is that?',
    answer: 'A logic error',
    options: ['A logic error', 'A syntax error', 'A runtime error'],
    why: 'Python did exactly what you wrote. It was just not what you wanted.',
  },
  {
    id: 'safe',
    chapter: 3,
    idea: 'try / except',
    ask: 'Print text as a number. If it is not a number, print oops.',
    answer: 'try:\n    print(int(text))\nexcept ValueError:\n    print("oops")',
    sets: [{ text: '41' }, { text: 'cat' }],
  },
  {
    id: 'none',
    chapter: 3,
    idea: 'None',
    ask: 'Write first(items). It returns the first item, or None if the list is empty.',
    answer: 'def first(items):\n    if not items:\n        return None\n    return items[0]',
    asks: ['first([4, 5])', 'first([]) is None'],
  },
  {
    id: 'raise',
    chapter: 3,
    idea: 'raise',
    ask: 'What does raise ValueError("too old") do?',
    answer: 'It stops with an error on purpose',
    options: [
      'It stops with an error on purpose',
      'It prints a text and goes on',
      'It fixes the value',
    ],
    why: 'Whoever called the function can catch it with try and except.',
  },
  {
    id: 'lines',
    chapter: 4,
    idea: 'open()',
    ask: 'Print how many lines names.txt has.',
    answer:
      'count = 0\nwith open("names.txt") as file:\n    for line in file:\n        count += 1\nprint(count)',
    files: { 'names.txt': 'Ada\nBo\nCy\n' },
  },
  {
    id: 'split',
    chapter: 4,
    idea: '.split()',
    ask: 'row is like "Ada;36". Print only the age.',
    answer: 'print(row.split(";")[1])',
    sets: [{ row: 'Ada;36' }, { row: 'Bo;7' }],
  },
  {
    id: 'sqrt',
    chapter: 4,
    idea: 'import',
    ask: 'Print the square root of area, with the math module.',
    answer: 'import math\nprint(math.sqrt(area))',
    sets: [{ area: 49 }, { area: 16 }],
  },
  {
    id: 'default',
    chapter: 4,
    idea: 'limit=10',
    ask: 'Write add(a, b=1) that returns both added together.',
    answer: 'def add(a, b=1):\n    return a + b',
    asks: ['add(4)', 'add(4, 5)'],
  },
  {
    id: 'write',
    chapter: 4,
    idea: 'file.write()',
    ask: 'Make a file called todo.txt with the text: milk',
    answer: 'with open("todo.txt", "w") as file:\n    file.write("milk")',
    writes: 'todo.txt',
  },
  {
    id: 'scope',
    chapter: 4,
    idea: 'limit=10',
    ask: 'total is made inside a function. Can the rest of the program see it?',
    answer: 'No, only the function can',
    options: ['No, only the function can', 'Yes, always', 'Only if it is a number'],
    why: 'That is called scope. Return it if the rest of the program needs it.',
  },
  {
    id: 'comprehension',
    chapter: 5,
    idea: '[x for x in list]',
    ask: 'Make big: a list with the numbers that are over 10.',
    answer: 'big = [n for n in numbers if n > 10]',
    sets: [{ numbers: [4, 12, 30] }, { numbers: [1] }],
    look: ['big'],
  },
  {
    id: 'assert',
    chapter: 5,
    idea: 'assert',
    ask: 'What happens at: assert 2 + 2 == 5',
    answer: 'It stops with an AssertionError',
    options: ['It stops with an AssertionError', 'It prints False', 'Nothing'],
    why: 'An assert is quiet when it is true, and loud when it is not.',
  },
  {
    id: 'sum-file',
    chapter: 5,
    idea: 'open()',
    ask: 'Every line of coins.txt is a number. Print the total.',
    answer:
      'total = 0\nwith open("coins.txt") as file:\n    for line in file:\n        total += int(line)\nprint(total)',
    files: { 'coins.txt': '5\n10\n1\n' },
  },
  {
    id: 'pieces',
    chapter: 5,
    idea: 'assert',
    ask: 'Your program should read a file, count things and write a report. What do you do first?',
    answer: 'Write the smallest piece, and test it',
    options: [
      'Write the smallest piece, and test it',
      'Write everything, and then run it',
      'Write the report',
    ],
    why: 'If something is wrong, you know that it is in the last few lines.',
  },
];

const code = (text: string) => `<code>${escapeHtml(text)}</code>`;
function note(q: Question): string | undefined {
  if (q.sets) return `Already set for you: ${code(setText(q.sets[0]))}`;
  if (q.input) return `The answer to your question will be: ${code(q.input[0])}`;
  if (q.files)
    return Object.entries(q.files as Record<string, string>)
      .map(
        ([name, text]) =>
          `${code(name)} has these lines: ${text.trim().split('\n').map(code).join(', ')}`,
      )
      .join('<br>');
}

export const review: Review = {
  intro: 'Abel found another box of old papers. You know what to do by now. No hints this time.',
  reference: '',
  questions: questions.map((q) => ({ ...q, note: note(q) })),
  check,
};
