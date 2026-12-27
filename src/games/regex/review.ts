/** The review quiz for the regex game. Typed answers are tried out for real, on a small tray. */
import { escapeHtml } from '../../engine/text';
import type { Question, Review, Verdict } from '../../types';
import { compare, compile, light, readTray, search } from './search';

const r = String.raw;

/** A question where the player types a pattern. The tray marks what it has to find. */
const pattern = (
  id: string,
  chapter: number,
  idea: string,
  ask: string,
  answer: string,
  tray: string[],
  extra: Partial<Question> = {},
): Question => ({
  id,
  chapter,
  idea,
  ask,
  answer,
  tray,
  note: escapeHtml(readTray(tray).lines.join('\n')).replace(/\n/g, '<br>'),
  ...extra,
});

function check(question: Question, typed: string): Verdict {
  if (question.swap) {
    const lines = question.tray.map((line: string) =>
      line.replace(new RegExp(question.swap, 'g'), typed.trim()),
    );
    return lines.join() === question.result.join()
      ? { result: 'right' }
      : { result: 'wrong', output: escapeHtml(lines.join('\n')), message: 'That is not it yet.' };
  }
  let found: RegExp;
  try {
    found = compile(typed);
  } catch (problem: any) {
    return { result: 'free', message: `${problem.t} This did not use up a try.` };
  }
  const { lines, wanted } = readTray(question.tray);
  const hits = search(found, lines);
  const output = light(lines, hits);
  const verdict = compare(hits, wanted);
  if (verdict !== true) return { result: 'wrong', output, message: verdict };
  if (question.groups && hits[0].groups.length !== question.groups)
    return {
      result: 'wrong',
      output,
      message: 'You found them. But each piece needs its own brackets.',
    };
  return { result: 'right', output };
}

export const review: Review = {
  intro:
    'The lost and found at the bus station has heard about you. They have nine thousand umbrellas, and a very messy list. No hints this time.',
  reference: 'You see a part of the list. Your pattern runs on each line by itself.',
  check,
  questions: [
    // Chapter 1
    pattern('number', 1, '+', 'Find each whole number.', r`\d+`, [
      'Shelf «12», umbrella',
      '«3» hats',
      'one glove',
      'Locker «2048»',
    ]),
    pattern('any', 1, '.', 'Find bag, bug, and b#g, with one short pattern.', 'b.g', [
      'red «bag»',
      'toy «bug»',
      'wet «b#g»',
      'a loud bang',
    ]),
    pattern('dot', 1, r`\.`, 'Find the real dots.', r`\.`, [
      'Scarf«.» Blue',
      'Hat, green',
      'Mr«.» Lee',
    ]),
    pattern('plain', 1, 'plain text', 'Find every "umbrella".', 'umbrella', [
      'black «umbrella»',
      'cello',
      '«umbrella», broken',
    ]),
    {
      id: 'digit',
      chapter: 1,
      idea: r`\d`,
      ask: r`What does \d find?`,
      options: ['The letter d', 'One digit', 'A whole word', 'A date'],
      answer: 'One digit',
      why: 'Without the backslash, it would be an ordinary d.',
    },
    // Chapter 2
    pattern(
      'ticket',
      2,
      '{3}',
      'Find the ticket numbers: one capital letter, then exactly four digits.',
      r`[A-Z]\d{4}`,
      ['«B7731» coat', 'b7731 coat', 'row 12', '«K0042» shoe'],
    ),
    pattern('set', 2, '[abc]', 'Find hat and hot, but not hut.', 'h[ao]t', [
      'a «hat»',
      'too «hot»',
      'a small hut',
      '«hat» box',
    ]),
    pattern('not', 2, '[^abc]', 'Find each character that is not a digit.', r`[^\d]`, [
      '12«x»4',
      '9981',
      '7«-»7',
      '55«o»0',
    ]),
    pattern(
      'edge',
      2,
      r`\b`,
      'Find the word "key", but not the key in monkey or keyboard.',
      r`\bkey\b`,
      ['a «key»', 'a toy monkey', 'keyboard', '«key» ring'],
    ),
    {
      id: 'range',
      chapter: 2,
      idea: '[A-Z]',
      ask: 'Why does [A-Z] not find anything in "blue scarf"?',
      options: [
        'It only looks at the first letter',
        'It needs a + behind it',
        'There are no capital letters in it',
        'The space stops it',
      ],
      answer: 'There are no capital letters in it',
      why: 'For small letters, write [a-z]. For both, write [A-Za-z].',
    },
    // Chapter 3
    pattern('start', 3, '^', 'Find "Lost", but only at the start of a line.', '^Lost', [
      '«Lost» on Monday',
      'Not Lost, only hiding',
      '«Lost»: one shoe',
    ]),
    pattern('end', 3, '$', 'Find "blue", but only at the end of a line.', 'blue$', [
      'umbrella, «blue»',
      'blue umbrella',
      'coat, dark «blue»',
    ]),
    pattern('or', 3, '|', 'Find glove or scarf.', 'glove|scarf', [
      'one «glove»',
      'a «scarf»',
      'a boot',
      'left «glove»',
    ]),
    pattern('maybe', 3, '?', 'Find color and colour, with one pattern.', 'colou?r', [
      '«color»: red',
      'a collar',
      '«colour»: green',
    ]),
    pattern('rest', 3, '.*', 'Find "found", and everything after it on the line.', 'found.*', [
      'Bag, «found on bus 12»',
      'Ring, lost',
      'Tooth, «found»',
    ]),
    // Chapter 4
    pattern('lazy', 4, '.*?', 'Find each part in < >, by itself.', '<.*?>', [
      '«<red>» hat «<large>»',
      'no label',
      '«<wet>» «<cold>» sock',
    ]),
    {
      id: 'greedy',
      chapter: 4,
      idea: 'greedy',
      ask: 'You look for ".*" in the line: "a" and "b". What does it find?',
      options: [
        'Just "a"',
        'Everything, from the first quote to the last',
        'Nothing',
        '"a" and "b", one by one',
      ],
      answer: 'Everything, from the first quote to the last',
      why: 'The star takes as much as it can. Put a ? behind it to stop early.',
    },
    pattern(
      'groups',
      4,
      '()',
      'Find the times, like 17:45, with a group around the hour and a group around the minutes.',
      r`(\d+):(\d+)`,
      ['Bus at «17:45»', 'Gate 9', '«8:05», cold'],
      { groups: 2 },
    ),
    {
      id: 'swap',
      chapter: 4,
      idea: '$1',
      ask: 'The pattern (\\w+) (\\w+) found "Ruth Osei". Type the replacement that makes it "Osei Ruth".',
      answer: '$2 $1',
      tray: ['Ruth Osei', 'Stella Marsh'],
      result: ['Osei Ruth', 'Marsh Stella'],
      swap: r`(\w+) (\w+)`,
    },
    {
      id: 'word',
      chapter: 4,
      idea: r`\w`,
      ask: r`What does \w+ find in "red-hot tea"?`,
      options: ['red, hot and tea', 'red-hot tea', 'Only the spaces', 'r, h and t'],
      answer: 'red, hot and tea',
      why: 'The dash is not a letter, a digit or a _, so it splits the word.',
    },
    // Chapter 5
    pattern(
      'some',
      5,
      '{2,4}',
      'Find the locker codes: two or three digits, a slash, one digit.',
      r`\d{2,3}/\d`,
      ['«12/4» open', '«207/1» stuck', '5/5 stars'],
    ),
    pattern(
      'space',
      5,
      r`\s`,
      'Find "bus stop", with any number of spaces in between.',
      r`bus\s+stop`,
      ['the «bus stop»', 'the «bus    stop»', 'the busstop', 'the bus will stop'],
    ),
    {
      id: 'pieces',
      chapter: 5,
      idea: 'piece by piece',
      ask: 'You need a long and difficult pattern. What is the best way to begin?',
      options: [
        'Write it all at once, and then look for the mistake',
        'Use .* for everything',
        'Write the first small part, test it, and add the next one',
        'Do it by hand',
      ],
      answer: 'Write the first small part, test it, and add the next one',
      why: 'When it breaks, you know exactly which piece did it.',
    },
  ],
};
