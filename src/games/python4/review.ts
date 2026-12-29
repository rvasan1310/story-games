/** The quiz for The Long Week. It checks code the same way as part 1. */
import type { Question, Review } from '../../types';
import { check, setText } from '../python/review';
import { escapeHtml } from '../../engine/text';

/** `input` is what somebody types, `files` are files to open, and `writes` is a file to make. */
const questions: Question[] = [
  {
    id: 'even',
    chapter: 1,
    idea: '%',
    ask: 'Print True if n is even, and False if not.',
    answer: 'print(n % 2 == 0)',
    sets: [{ n: 8 }, { n: 3 }],
  },
  {
    id: 'boxes',
    chapter: 1,
    idea: '//',
    ask: '6 eggs go in a box. Print how many full boxes you can make.',
    answer: 'print(eggs // 6)',
    sets: [{ eggs: 20 }, { eggs: 5 }],
  },
  {
    id: 'count-up',
    chapter: 1,
    idea: 'range(1, 31)',
    ask: 'Print the numbers from 1 to 5, one on each line.',
    answer: 'for n in range(1, 6):\n    print(n)',
  },
  {
    id: 'first-big',
    chapter: 1,
    idea: 'break',
    ask: 'Print only the first number that is over 10.',
    answer: 'for n in numbers:\n    if n > 10:\n        print(n)\n        break',
    sets: [{ numbers: [4, 12, 30] }, { numbers: [11, 2, 50] }],
  },
  {
    id: 'continue',
    chapter: 1,
    idea: 'continue',
    ask: 'What does continue do?',
    answer: 'It skips the rest of this round',
    options: [
      'It skips the rest of this round',
      'It ends the loop',
      'It starts the loop from the beginning',
    ],
    why: 'The loop goes on with the next one. break is the one that ends it.',
  },
  {
    id: 'double-up',
    chapter: 1,
    idea: 'while True',
    ask: 'n starts at 1. Double it again and again until it is over 100, and print it.',
    answer: 'n = 1\nwhile True:\n    n = n * 2\n    if n > 100:\n        break\nprint(n)',
  },
  {
    id: 'dashes',
    chapter: 2,
    idea: 'print(end="")',
    ask: 'Print a - for every item in items, all in one line.',
    answer: 'for item in items:\n    print("-", end="")',
    sets: [{ items: [1, 2, 3] }, { items: [7, 8] }],
  },
  {
    id: 'rounds',
    chapter: 2,
    idea: 'loop in a loop',
    ask: 'for a in range(3): and inside it for b in range(4): print("hi"). How many times do you see hi?',
    answer: '12',
    options: ['12', '7', '4', '3'],
    why: 'The inner loop runs 4 times for each of the 3 rounds.',
  },
  {
    id: 'corner',
    chapter: 2,
    idea: 'sky[1][2]',
    ask: 'Print what is in row 1, column 0 of board.',
    answer: 'print(board[1][0])',
    sets: [
      {
        board: [
          ['a', 'b'],
          ['c', 'd'],
        ],
      },
      { board: [['x'], ['y']] },
    ],
  },
  {
    id: 'grid-sum',
    chapter: 2,
    idea: 'loop in a loop',
    ask: 'Add up all the numbers in grid, and print the total.',
    answer:
      'total = 0\nfor row in grid:\n    for n in row:\n        total = total + n\nprint(total)',
    sets: [
      {
        grid: [
          [1, 2],
          [3, 4],
        ],
      },
      { grid: [[5], [5], [5]] },
    ],
  },
  {
    id: 'dice',
    chapter: 3,
    idea: 'random.randint()',
    ask: 'Which numbers can random.randint(1, 6) give?',
    answer: '1, 2, 3, 4, 5 and 6',
    options: ['1, 2, 3, 4, 5 and 6', '1, 2, 3, 4 and 5', '0, 1, 2, 3, 4 and 5'],
    why: 'Both ends can come up. That is different from range, which stops before the end.',
  },
  {
    id: 'pick',
    chapter: 3,
    idea: 'random.choice()',
    ask: 'Which line picks a random name out of names?',
    answer: 'random.choice(names)',
    options: ['random.choice(names)', 'names.random()', 'random.randint(names)'],
    why: 'choice picks one thing out of a list.',
  },
  {
    id: 'three-tries',
    chapter: 3,
    idea: 'counting tries',
    ask: 'Ask for a code until it is 42, but only 3 times. Print how many tries it took.',
    answer:
      'tries = 0\nwhile tries < 3:\n    tries = tries + 1\n    if input("Code? ") == "42":\n        break\nprint(tries)',
    input: ['7', '42', '9'],
  },
  {
    id: 'where',
    chapter: 4,
    idea: 'for i in range(len())',
    ask: 'Print the position of "x" in letters.',
    answer: 'for i in range(len(letters)):\n    if letters[i] == "x":\n        print(i)',
    sets: [{ letters: ['a', 'b', 'x'] }, { letters: ['x', 'c'] }],
  },
  {
    id: 'swap',
    chapter: 4,
    idea: 'a, b = b, a',
    ask: 'Swap the values of left and right.',
    answer: 'left, right = right, left',
    sets: [
      { left: 1, right: 2 },
      { left: 'a', right: 'b' },
    ],
    look: ['left', 'right'],
  },
  {
    id: 'biggest',
    chapter: 4,
    idea: 'sort it yourself',
    ask: 'Write biggest(numbers), without max(). It returns the biggest number.',
    answer:
      'def biggest(numbers):\n    best = numbers[0]\n    for n in numbers:\n        if n > best:\n            best = n\n    return best',
    asks: ['biggest([4, 9, 2])', 'biggest([-3, -1])'],
  },
  {
    id: 'must-be',
    chapter: 4,
    idea: 'low, high, middle',
    ask: 'When can you use binary search?',
    answer: 'When the list is sorted',
    options: ['When the list is sorted', 'Always', 'When the list is short'],
    why: 'If it is not sorted, you do not know which half to throw away.',
  },
  {
    id: 'thousand',
    chapter: 4,
    idea: 'low, high, middle',
    ask: 'About how many looks does binary search need for 1000 names?',
    answer: '10',
    options: ['10', '500', '1000', '100'],
    why: '1000, 500, 250, 125, and so on. After ten halves, there is one left.',
  },
  {
    id: 'no-way-out',
    chapter: 5,
    idea: 'the way out',
    ask: 'A function calls itself, and never stops. What is missing?',
    answer: 'A base case',
    options: ['A base case', 'A loop', 'A return value', 'A parameter'],
    why: 'It is the case that is so small that the function does not call itself again.',
  },
  {
    id: 'power',
    chapter: 5,
    idea: 'a function that calls itself',
    ask: 'Write double(n): 1 for n = 0, and otherwise 2 times double(n - 1). So double(3) is 8.',
    answer: 'def double(n):\n    if n == 0:\n        return 1\n    return 2 * double(n - 1)',
    asks: ['double(3)', 'double(0)', 'double(10)'],
  },
  {
    id: 'mystery',
    chapter: 5,
    idea: 'a function that calls itself',
    ask: 'def f(n): if n == 0: return 0, and then return n + f(n - 1). What is f(3)?',
    answer: '6',
    options: ['6', '3', '0', 'It never stops'],
    why: '3 + 2 + 1 + 0 is 6.',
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
  intro:
    'Wren has made a quiz out of the back of an old calendar. Pip is not allowed to help. No hints this time.',
  reference: '',
  questions: questions.map((q) => ({ ...q, note: note(q) })),
  check,
};
