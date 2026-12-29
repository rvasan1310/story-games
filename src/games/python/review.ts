/**
 * The Python review quiz.
 *
 * We run the player's code and our own, then compare what they did. `sets` holds the variables that
 * already exist. With more than one set, the code has to work for all of them, so typing the
 * answer in by hand does not count.
 */
import { runPython } from '../../engine/python';
import { escapeHtml } from '../../engine/text';
import type { Question, Review, Verdict } from '../../types';
import { showValue } from './values';

/** `look` names variables to compare afterwards. `calls` are function calls to try. */
const questions: Question[] = [
  // Chapter 1
  {
    id: 'fstring',
    chapter: 1,
    idea: 'f"..."',
    ask: 'Use both variables to print: Ana ordered 3 cakes',
    sets: [
      { name: 'Ana', cakes: 3 },
      { name: 'Bo', cakes: 12 },
    ],
    answer: 'print(f"{name} ordered {cakes} cakes")',
  },
  {
    id: 'variable',
    chapter: 1,
    idea: 'name = value',
    ask: 'Make a variable called price, with the value 4.',
    look: ['price'],
    answer: 'price = 4',
  },
  {
    id: 'plus',
    chapter: 1,
    idea: '+',
    ask: 'Print the price and the tip added together.',
    sets: [
      { price: 12, tip: 3 },
      { price: 5, tip: 1 },
    ],
    answer: 'print(price + tip)',
  },
  {
    id: 'print',
    chapter: 1,
    idea: 'print()',
    ask: 'Print the word welcome.',
    answer: 'print("welcome")',
  },
  {
    id: 'convert',
    chapter: 1,
    idea: 'int() and str()',
    ask: 'A person typed their age, so it is text. Print the age that they will be next year.',
    sets: [{ age: '15' }, { age: '40' }],
    answer: 'print(int(age) + 1)',
  },
  {
    id: 'types',
    chapter: 1,
    idea: 'type()',
    ask: 'What does type("42") say?',
    options: ['str, because of the quotes', 'int, because it is a number', 'float'],
    answer: 'str, because of the quotes',
    why: 'The quotes make it a string, whatever is between them.',
  },
  {
    id: 'word-variable',
    chapter: 1,
    idea: 'name = value',
    ask: 'What is a variable?',
    options: [
      'A name that remembers a value',
      'A line that prints something',
      'A mistake in the code',
    ],
    answer: 'A name that remembers a value',
    why: 'Like a label on a box. You can put something new in the box later.',
  },
  // Chapter 2
  {
    id: 'elif',
    chapter: 2,
    idea: 'elif',
    ask: 'Print hot if the oven is over 200, warm if it is over 100, and cold otherwise.',
    sets: [{ oven: 150 }, { oven: 220 }, { oven: 20 }],
    answer:
      'if oven > 200:\n    print("hot")\nelif oven > 100:\n    print("warm")\nelse:\n    print("cold")',
  },
  {
    id: 'and',
    chapter: 2,
    idea: 'and / not',
    ask: 'Print serve, but only if the bread is baked and not burnt.',
    sets: [
      { baked: true, burnt: false },
      { baked: true, burnt: true },
      { baked: false, burnt: false },
      { baked: false, burnt: true },
    ],
    answer: 'if baked and not burnt:\n    print("serve")',
  },
  {
    id: 'if',
    chapter: 2,
    idea: 'if',
    ask: 'Print sold out, but only if stock is 0.',
    sets: [{ stock: 0 }, { stock: 5 }],
    answer: 'if stock == 0:\n    print("sold out")',
  },
  {
    id: 'else',
    chapter: 2,
    idea: 'else',
    ask: 'Print early if hour is less than 6. Print open if it is not.',
    sets: [{ hour: 4 }, { hour: 6 }, { hour: 11 }],
    answer: 'if hour < 6:\n    print("early")\nelse:\n    print("open")',
  },
  {
    id: 'word-condition',
    chapter: 2,
    idea: 'if',
    ask: 'Which of these is a condition?',
    options: ['wind > 60', 'wind = 60', 'print(wind)'],
    answer: 'wind > 60',
    why: 'It is a question that is true or false. One = puts a value in a variable.',
  },
  // Chapter 3
  {
    id: 'for',
    chapter: 3,
    idea: 'for',
    ask: 'Print every name in the list, each on its own line.',
    sets: [{ names: ['Ana', 'Bo', 'Cy'] }, { names: ['Dee'] }],
    answer: 'for name in names:\n    print(name)',
  },
  {
    id: 'while',
    chapter: 3,
    idea: 'while',
    ask: 'While boxes is more than 0, print it and then take 1 away from it.',
    sets: [{ boxes: 3 }, { boxes: 1 }],
    answer: 'while boxes > 0:\n    print(boxes)\n    boxes = boxes - 1',
  },
  {
    id: 'range',
    chapter: 3,
    idea: 'range()',
    ask: 'Print the word knead four times, each on its own line. Use a loop.',
    answer: 'for i in range(4):\n    print("knead")',
  },
  {
    id: 'list',
    chapter: 3,
    idea: '[list]',
    ask: 'Make a list called menu, with two words in it: bread, then cake.',
    look: ['menu'],
    answer: 'menu = ["bread", "cake"]',
  },
  {
    id: 'word-loop',
    chapter: 3,
    idea: 'while',
    ask: 'This loop never ends: while charge < 50: print(charge). What is missing?',
    options: ['Something that changes charge', 'A print', 'A list'],
    answer: 'Something that changes charge',
    why: 'The condition stays true for ever if nothing in the loop changes it.',
  },
  // Chapter 4
  {
    id: 'return',
    chapter: 4,
    idea: 'return',
    ask: 'Write a function called double that takes a number and returns it times two.',
    calls: [
      ['double', 4],
      ['double', 15],
    ],
    answer: 'def double(n):\n    return n * 2',
  },
  {
    id: 'append',
    chapter: 4,
    idea: '.append()',
    ask: 'Add the word pie to the end of the orders list.',
    sets: [{ orders: ['cake', 'tea'] }, { orders: [] }],
    look: ['orders'],
    answer: 'orders.append("pie")',
  },
  {
    id: 'def',
    chapter: 4,
    idea: 'def',
    ask: 'Write a function called bell that prints ding. Then call it once.',
    calls: [['bell']],
    answer: 'def bell():\n    print("ding")\n\nbell()',
  },
  {
    id: 'word-parameter',
    chapter: 4,
    idea: 'def',
    ask: 'def double(n): return n * 2. You call double(20). What is n called?',
    options: ['A parameter', 'An argument', 'A loop'],
    answer: 'A parameter',
    why: 'The parameter is the empty box. The 20 that you put in it is the argument.',
  },
  {
    id: 'word-return',
    chapter: 4,
    idea: 'return',
    ask: 'What is the difference between print and return?',
    options: ['return hands the value back to the program', 'They are the same', 'print is faster'],
    answer: 'return hands the value back to the program',
    why: 'print only shows it on the screen. After that, the program cannot use it.',
  },
  // Chapter 5
  {
    id: 'lookup',
    chapter: 5,
    idea: '{"key": value}',
    ask: 'Print the price of cake.',
    sets: [{ prices: { tea: 2, cake: 5 } }, { prices: { cake: 9, pie: 7 } }],
    answer: 'print(prices["cake"])',
  },
  {
    id: 'filter',
    chapter: 5,
    idea: 'for',
    ask: 'Print only the prices that are over 5, each on its own line.',
    sets: [{ prices: [3, 8, 5, 12] }, { prices: [6, 1] }],
    answer: 'for price in prices:\n    if price > 5:\n        print(price)',
  },
  {
    id: 'change',
    chapter: 5,
    idea: '{"key": value}',
    ask: 'The bread is all gone. Change its number in stock to 0.',
    sets: [{ stock: { bread: 6, cake: 2 } }, { stock: { tea: 4, bread: 1 } }],
    look: ['stock'],
    answer: 'stock["bread"] = 0',
  },
];

export const setText = (set: Record<string, any>) =>
  Object.entries(set)
    .map(([name, value]) => `${name} = ${showValue(value)}`)
    .join(', ');
const code = (text: string) => `<code>${escapeHtml(text)}</code>`;

/** Compares one run of the player's code with ours. Returns '' if they did the same. */
function difference(
  mine: any,
  best: any,
  { look = [], calls = [], asks = [], writes, setup }: Question,
): string {
  for (const name of look) {
    const value = mine.v(name);
    if (value === undefined) return `There is no variable called ${code(name)} yet.`;
    if (JSON.stringify(value) !== JSON.stringify(best.v(name)))
      return `${code(name)} should be ${code(showValue(best.v(name)))}, but it is ${code(showValue(value))}.`;
  }
  if (writes && mine.files[writes]?.trim() !== best.files[writes].trim())
    return writes in mine.files
      ? `${code(writes)} should say ${code(best.files[writes])}, but it says ${code(mine.files[writes])}.`
      : `There is no file called ${code(writes)} yet.`;
  // A few lines to try after the program, like Robot("Ivy").name
  for (const line of asks) {
    const [a, b] = [mine.ask(line, setup), best.ask(line, setup)];
    if (a.err) return `${code(line)} stopped with an error: ${escapeHtml(a.err)}`;
    if (JSON.stringify(a.v) !== JSON.stringify(b.v))
      return `${setup ? `After ${code(setup.replace(/\n/g, '; '))}, ` : ''}${code(line)} should give ${code(showValue(b.v))}, but it gave ${code(showValue(a.v))}.`;
  }
  const [got, want] = [mine.out.trimEnd(), best.out.trimEnd()];
  for (const [name, ...values] of calls) {
    if (mine.t(name) !== 'function')
      return `There is no function called ${code(name)} yet. Start with ${code('def')}.`;
    const [a, b] = [mine.call(name, ...values), best.call(name, ...values)];
    const call = code(`${name}(${values.map(showValue).join(', ')})`);
    if (a.err) return `${call} stopped with an error: ${escapeHtml(a.err)}`;
    if (b.v != null && a.v == null)
      return `${call} does not hand anything back. Use ${code('return')}.`;
    if (JSON.stringify(a.v) !== JSON.stringify(b.v))
      return `${call} should give ${code(showValue(b.v))}, but it gave ${code(showValue(a.v))}.`;
    if (b.out && a.out !== b.out) return `${call} should print ${code(b.out.trimEnd())}.`;
    if (b.out && !got) return 'The function is right. Now call it, so that it runs.';
  }
  if (writes || calls.length || asks.length ? !want || got === want : look.length || got === want)
    return '';
  if (!got) return 'That ran, but it did not print anything.';
  if (!want) return `It should print nothing, but it printed ${code(got)}.`;
  return `It should print ${code(want.replace(/\n/g, ' / '))}, but it printed ${code(got.slice(0, 80).replace(/\n/g, ' / '))}.`;
}

export function check(question: Question, typed: string): Verdict {
  if (question.options) return { result: typed === question.answer ? 'right' : 'wrong' };
  const sets: Record<string, any>[] = question.sets || [{}];
  let output = '';
  for (const [i, set] of sets.entries()) {
    const world = { files: question.files, input: question.input };
    const mine = runPython(typed, set, world);
    if (!i) output = escapeHtml(mine.out.split('\n').slice(0, 10).join('\n').trimEnd());
    if (mine.err)
      return {
        result: 'free',
        output: `${output && output + '\n'}line ${mine.err.l}\n${mine.err.t}: ${escapeHtml(mine.err.m)}`,
        message: 'Read the last line first. It says what went wrong. This did not use up a try.',
      };
    const problem = difference(mine, runPython(question.answer, set, world), question);
    if (problem)
      return {
        result: 'wrong',
        output,
        message: i ? `That works here, but not when ${code(setText(set))}. ${problem}` : problem,
      };
  }
  return { result: 'right', output };
}

export const review: Review = {
  intro:
    'Pip has a day job at a bakery now, and would like you to check the programs. No hints this time.',
  reference: '',
  questions: questions.map((q) => ({
    ...q,
    note: q.sets && `Already set for you: ${code(setText(q.sets[0]))}`,
  })),
  check,
};
