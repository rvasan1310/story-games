/**
 * The Long Week: the story of part 3.
 *
 * Fewer new commands, and more thinking: remainders, loops in loops, chance, searching and recursion.
 */
import { escapeHtml } from '../../engine/dom';
import { say, speaker, tip, word } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { code, gives, holds, isFunction, prints } from '../python/checks';

const pip = speaker('PIP');
const abel = speaker('ABEL', 180);
const wren = speaker('WREN', 330);

export const glossary: Record<string, string> = {
  '%': 'the rest that is left after dividing: 7 % 3 is 1',
  '//': 'divides, and forgets the rest: 7 // 3 is 2',
  'range(1, 31)': 'counts from 1, and stops just before 31',
  break: 'leaves the loop at once',
  continue: 'skips the rest of this round, and goes on with the next one',
  'while True': 'repeats until a break ends it',
  'print(end="")': 'prints without starting a new line',
  'loop in a loop': 'does the whole inner loop for every round of the outer one',
  'sky[1][2]': 'row 1, and then column 2, in a grid',
  'random.randint()': 'a whole number by chance. randint(1, 6) is a die',
  'random.choice()': 'picks one thing out of a list',
  'counting tries': 'a variable that goes up each round, so that a loop can give up',
  'for i in range(len())': 'goes through the positions of a list, and not the items',
  'a, b = b, a': 'swaps two values',
  'sort it yourself': 'compares two at a time, and swaps them if they are the wrong way around',
  'low, high, middle': 'looks in the middle, and throws half away',
  'a function that calls itself': 'solves a smaller piece of the same problem',
  'the way out': 'the case that is so small that the function does not call itself',
};

const SKY = [
  ['.', '*', '.', '.'],
  ['*', '.', 'R', '.'],
  ['.', '*', '.', '*'],
];
const BOX = {
  name: 'big',
  inside: [
    { name: 'blue', inside: [{ name: 'tin', inside: [] }] },
    { name: 'red', inside: [] },
  ],
};
/** Does this function call itself? Looks for its name inside its own body. */
const callsItself = (r: any, name: string) =>
  new RegExp(`def ${name}\\([^]*?:\\n(?:[ \\t].*\\n?|\\n)*?[ \\t].*\\b${name}\\(`).test(r.src);
const without = (r: any, pattern: RegExp, name: string) =>
  pattern.test(r.src)
    ? `That works, but this time do it without ${code(name)}. You will see how it works inside.`
    : '';

const HINT_FUNCTION = `def compare(secret, guess):
    if guess < secret:
        return "higher"
    if guess > secret:
        return "lower"
    return "yes"
`;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Every seventh second',
    line: 'Wren is home for dinner, and the sea will not let her leave. She knows every light on the coast by its rhythm.',
    look: 'dusk',
    item: 'clock',
    teach: ['%', '//', 'range(1, 31)', 'break', 'continue', 'while True'],
    intro() {
      say(
        'Wren came for dinner on Sunday. She ate for an hour without saying a word. Then the wind turned, and now the waves are higher than the pier.',
      );
      wren('i cannot go back today. or tomorrow. what do you do here all day?');
      pip('I COUNT THINGS.');
      wren('oh good. so do i. there was not much else to do for three years.');
      tip(
        '<code>%</code> gives the rest that is left after dividing. 7 divided by 2 is 3, and 1 is left, so <code>7 % 2</code> is 1.',
      );
    },
    steps: [
      {
        goal: 'Print even if number can be divided by 2, and odd if not',
        set: { number: 7 },
        code: 'print(number % 2)',
        learn: '%',
        hint: [
          'If nothing is left, it is even: <code>if number % 2 == 0:</code>',
          'if number % 2 == 0:\n    print("even")\nelse:\n    print("odd")',
        ],
        check: (r: any, again: any) =>
          prints(r, 'odd') ||
          prints(again({ number: 12 }), 'even') ||
          prints(again({ number: 0 }), 'even') ||
          true,
        onPass: () => wren('that is how i did the washing up. odd days me, even days the birds.'),
      },
      () => word('remainder'),
      {
        goal: 'Put the whole minutes in minutes, and the seconds that are left in rest',
        set: { seconds: 130 },
        code: 'minutes = seconds / 60\nrest = 0\nprint(minutes, rest)',
        learn: '//',
        hint: [
          'Two slashes divide and forget the rest: <code>seconds // 60</code>. The rest is <code>seconds % 60</code>.',
          'minutes = seconds // 60\nrest = seconds % 60\nprint(minutes, rest)',
        ],
        check: (r: any, again: any) =>
          holds(r, 'minutes', 2) ||
          holds(r, 'rest', 10) ||
          holds(again({ seconds: 59 }), 'minutes', 0) ||
          holds(again({ seconds: 59 }), 'rest', 59) ||
          true,
        onPass() {
          pip('TWO MINUTES AND TEN SECONDS. THAT IS HOW LONG YOU HAVE LOOKED AT THE CAKE.');
          say(
            'Outside, it gets dark. One after the other, lights go on along the coast. There are not many of them.',
          );
          wren('every light has its own rhythm. mine is every seventh second.');
        },
      },
      {
        goal: 'Print every second from 1 to 30 that can be divided by 7',
        code: 'for second in range(1, 31):\n    print(second)',
        learn: 'range(1, 31)',
        hint: [
          'It is the same question as before, but inside the loop: is anything left when you divide <code>second</code> by 7?',
          'for second in range(1, 31):\n    if second % 7 == 0:\n        print(second)',
        ],
        check: (r: any) =>
          /^0\n/.test(r.out)
            ? 'Start at 1. Zero can be divided by everything, but nobody has started the clock yet.'
            : prints(r, '7\n14\n21\n28') || true,
        onPass: () =>
          abel(
            'Seven, fourteen, twenty-one. I counted that for three years, and I never thought: seven. That is her.',
          ),
      },
      { choice: 'seven' },
      {
        goal: 'Print each level, but stop the loop at the first 0',
        set: { levels: [4, 6, 0, 5] },
        code: 'for level in levels:\n    print(level)',
        learn: 'break',
        hint: [
          'Check before you print: if the level is 0, then <code>break</code>. It leaves the loop at once.',
          'for level in levels:\n    if level == 0:\n        break\n    print(level)',
        ],
        check: (r: any, again: any) =>
          r.out.trim() === '4\n6\n0'
            ? 'Nearly. It prints the 0 before it stops. Ask first, and print after.'
            : r.out.trim() === '4\n6\n5'
              ? 'That skips the 0 and goes on. When the signal is gone, it is gone: use <code>break</code>.'
              : prints(r, '4\n6') || prints(again({ levels: [0, 1] }), '') || true,
        onPass: () => pip('I STOPPED IN THE MIDDLE. IT FELT RUDE. IT WAS CORRECT.'),
      },
      {
        goal: 'Add up the levels in total, but skip every -1. Use continue',
        set: { heard: [4, -1, 6, -1] },
        code: 'total = 0\nfor level in heard:\n    total = total + level\n\nprint(total)',
        learn: 'continue',
        hint: [
          'If the level is -1, then <code>continue</code>. The rest of this round is skipped, and the loop goes on with the next one.',
          'total = 0\nfor level in heard:\n    if level == -1:\n        continue\n    total = total + level\n\nprint(total)',
        ],
        check: (r: any, again: any) =>
          holds(r, 'total', 10) ||
          holds(again({ heard: [-1, 3] }), 'total', 3) ||
          /\bcontinue\b/.test(r.src) ||
          'Right number. There is more than one way, but try it with <code>continue</code> this time.',
        onPass: () =>
          tip('<code>break</code> goes home. <code>continue</code> only skips one question.'),
      },
      () => word('break and continue'),
      {
        goal: 'Keep asking until somebody types stop. Then print how many other answers there were',
        input: ['tea', 'cake', 'stop'],
        code: 'count = 0\nanswer = input("More? ")\ncount = count + 1\nprint(count)',
        learn: 'while True',
        hint: [
          'A loop that never ends by itself: <code>while True:</code>. Ask inside it, and <code>break</code> when the answer is <code>"stop"</code>, before you count.',
          'count = 0\nwhile True:\n    answer = input("More? ")\n    if answer == "stop":\n        break\n    count = count + 1\n\nprint(count)',
        ],
        check: (r: any, again: any) =>
          !/2\s*$/.test(r.out)
            ? /3\s*$/.test(r.out)
              ? 'It counted the stop, too. Leave the loop before you count.'
              : 'Tea and cake are two answers, so it should print 2.'
            : /1\s*$/.test(again({}, { input: ['soup', 'stop'] }).out) ||
              'That works for two answers, but not for one. Use a loop.',
        onPass() {
          say('The answer was cake, eleven times. Nobody said stop.');
          wren('did you know that the lamp room has thirty windows? i counted on the way up.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      seven: {
        options: [
          [
            '"Why seven?"',
            () => wren('the lamp was broken. seven was the fastest i could turn it by hand.'),
          ],
          [
            '"You must be tired."',
            () => {
              state.trust++;
              say(
                'She looks at her hands. There is a hard line across both of them, where the handle was.',
              );
            },
          ],
          [
            'Turn the lamp here to seven, too',
            () => {
              state.trust++;
              state.carry.seven = 1;
              say(
                'Now there are two lights on the coast with the same rhythm. Abel pretends to clean his glasses.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Go up and count the windows yourself', () => finish('windows')],
          ['Eat the last piece of cake', () => finish('cake')],
          ['Ask Wren to tell you about the birds', () => finish('birds')],
        ],
      },
    },
    endings: {
      windows: [
        'Thirty',
        'There are thirty. Through each one, you see a slightly different piece of the same storm. You sit down in the middle, and time the lightning.',
      ],
      cake: [
        'Zero left',
        'Eleven people could have had a piece, if there had been eleven people. Pip works out the remainder. It is a crumb.',
      ],
      birds: [
        'Odd days',
        'There were four, and they all had names, and one of them stole. She talks until the candle is gone. It is the longest that anybody has spoken in this kitchen for years.',
      ],
    },
    outro: () =>
      say(
        'In the morning, one wall of the lamp room is covered in white dots. Wren is standing on a chair, with a piece of chalk.',
      ),
  },

  2: {
    name: 'The wall of stars',
    line: 'Rows and columns: Wren draws the sky on the wall, and you teach Pip to read it.',
    look: 'dusk',
    item: 'stars',
    teach: ['print(end="")', 'loop in a loop', 'sky[1][2]', '%'],
    intro() {
      wren('this is the sky from my window. i know it by heart. i want pip to have it.');
      pip('I CAN PRINT A STAR. I HAVE PRINTED ONE. IT WAS NOT THE SKY.');
      tip(
        '<code>print()</code> starts a new line every time. If you do not want that, say how it should end: <code>print("*", end="")</code>',
      );
    },
    steps: [
      {
        goal: 'Use a loop to print five stars next to each other: *****',
        code: 'for i in range(5):\n    print("*")',
        learn: 'print(end="")',
        hint: [
          'Give print a second thing: <code>end=""</code>. That is an empty text, so nothing comes after the star.',
          'for i in range(5):\n    print("*", end="")',
        ],
        check: (r: any) =>
          prints(r, '*****') ||
          /\bfor\b|\bwhile\b/.test(r.src) ||
          'It looks right, but do it with a loop. You need the loop in a minute.',
        onPass: () => wren('one row! now the one under it. and the one under that.'),
      },
      {
        goal: 'Print 3 rows with 4 stars each, with a loop inside a loop',
        code: 'for row in range(3):\n    print("*", end="")\n    print()',
        learn: 'loop in a loop',
        hint: [
          'The outer loop is for the rows. Inside it, a second loop prints the four stars, and then <code>print()</code> starts a new line. The second loop needs four more spaces.',
          'for row in range(3):\n    for column in range(4):\n        print("*", end="")\n    print()',
        ],
        check: (r: any) =>
          r.out.trim() === '************'
            ? 'All twelve are there, but in one row. Put an empty <code>print()</code> after the inner loop, and not inside it.'
            : prints(r, '****\n****\n****') ||
              (r.src.match(/\b(for|while)\b/g) || []).length > 1 ||
              'It looks right. Now do it with one loop inside another one.',
        onPass() {
          tip(
            'For <b>every</b> round of the outer loop, the inner loop runs from start to end. 3 rows with 4 stars: 12 stars.',
          );
        },
      },
      () => word('nested loop'),
      {
        goal: 'Print a stair with 4 rows: one star in the first row, four in the last',
        code: 'for row in range(1, 5):\n    for column in range(4):\n        print("*", end="")\n    print()',
        hint: [
          'The inner loop does not have to be the same every time. How many stars does row 1 have? And row 2? Use <code>row</code> in the second <code>range</code>.',
          'for row in range(1, 5):\n    for column in range(row):\n        print("*", end="")\n    print()',
        ],
        check: (r: any) =>
          r.out.trimEnd() === '*\n**\n***'
            ? 'One row is missing. If a range stops before 4, how far do you have to go?'
            : prints(r, '*\n**\n***\n****') || true,
        onPass: () => pip('THIS IS A STAIR. I DO NOT LIKE STAIRS. IT IS A VERY GOOD ONE.'),
      },
      { choice: 'chalk' },
      {
        goal: 'The red star is in row 1, column 2. Print what is there in sky',
        set: { sky: SKY },
        code: 'print(sky)\nprint(sky[0])',
        learn: 'sky[1][2]',
        hint: [
          'A grid is a list of rows, and every row is a list. First take the row, and then the place in it: <code>sky[1]</code>, and then <code>[2]</code>.',
          'print(sky[1][2])',
        ],
        check: (r: any, again: any) => {
          const other = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
          ];
          return r.out.trim().split('\n').at(-1) === 'R'
            ? again({ sky: other }).out.trim().split('\n').at(-1) === 'f' ||
                'Take it out of <code>sky</code>, so that it works for every sky.'
            : 'That is not the red one. The row comes first, and Python counts from 0.';
        },
        onPass: () =>
          wren('that one is not a star. that one was you, dad. this lamp. i did not know it.'),
      },
      () => word('grid'),
      {
        goal: 'Count all the "*" in sky, and print the number',
        set: { sky: SKY },
        code: 'count = 0\nfor row in sky:\n    print(row)\n\nprint(count)',
        hint: [
          'You have the rows already. Go through each one with a second loop: <code>for place in row:</code>, and count if it is a star.',
          'count = 0\nfor row in sky:\n    for place in row:\n        if place == "*":\n            count = count + 1\n\nprint(count)',
        ],
        check: (r: any, again: any) =>
          holds(r, 'count', 4) ||
          holds(again({ sky: [['*'], ['.'], ['*']] }), 'count', 2) ||
          (/4\s*$/.test(r.out) ? true : 'Right. Now print it.'),
        onPass: () => pip('FOUR. PLUS ONE THAT IS ABEL.'),
      },
      {
        goal: 'Find the "R" without looking: print its row and its column, like 1 2',
        set: { sky: SKY },
        code: 'for row in range(len(sky)):\n    for column in range(len(sky[row])):\n        print(row, column, sky[row][column])',
        learn: 'for i in range(len())',
        hint: [
          'This prints every place with its two numbers. You only want the one where <code>sky[row][column] == "R"</code>.',
          'for row in range(len(sky)):\n    for column in range(len(sky[row])):\n        if sky[row][column] == "R":\n            print(row, column)',
        ],
        check: (r: any, again: any) =>
          prints(r, '1 2') ||
          prints(
            again({
              sky: [
                ['.', '.'],
                ['.', '.'],
                ['R', '.'],
              ],
            }),
            '2 0',
          ) ||
          true,
        onPass() {
          tip(
            'A screen, a chess board and a spreadsheet are all grids. You can read every one of them with these two loops.',
          );
          say(
            'Wren gives the chalk to Pip. Pip makes one very small dot in the corner, and writes PIP under it.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      chalk: {
        options: [
          [
            'Add a star of your own',
            () => {
              state.trust++;
              say(
                'You put it a bit too close to another one. "now it is a double star," says Wren. "those are rare."',
              );
            },
          ],
          [
            'Ask Abel if he minds about the wall',
            () => abel('It has been white for forty years. It was waiting.'),
          ],
          [
            'Hold the chair',
            () => {
              state.trust++;
              wren('thank you. i fell off a lot of chairs. nobody said ouch but me.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Turn off the light, and look at it in the dark', () => finish('dark')],
          ['Take a picture of it', () => finish('picture')],
          ['Look for the same stars outside', () => finish('outside')],
        ],
      },
    },
    endings: {
      dark: [
        'Chalk',
        'In the dark, you cannot see it at all. All three of you stand there and look anyway. Pip turns its eyes down, one step at a time, until there is nothing but the wind.',
      ],
      picture: [
        'Twelve by thirty',
        'It becomes the picture on the old computer. From then on, whenever somebody opens a file, they go through the sky from Cove.',
      ],
      outside: [
        'A hole in the clouds',
        'There is one hole in the clouds, for about a minute. In it there are three stars. Wren says their names. You check them on the wall. They are all in the right row.',
      ],
    },
    outro: () =>
      say(
        'Wednesday. Still storm. It has started to rain through the roof, in one place, into a pot. Everybody has an opinion about the sound.',
      ),
  },

  3: {
    name: 'Guess',
    line: 'Nobody can go out, so you make a game. Chance, a secret number, and a loop that knows when to stop.',
    look: 'dusk',
    item: 'dice',
    teach: ['random.randint()', 'random.choice()', 'while True', 'counting tries'],
    intro() {
      wren('at cove i played against myself. i always knew what i was thinking.');
      pip('I NEVER KNOW WHAT I AM THINKING. LET US PLAY.');
      tip(
        'The module <code>random</code> makes chance. <code>random.randint(1, 6)</code> gives a whole number from 1 to 6, and both ends can come up. Run it a few times: it is different every time.',
      );
    },
    steps: [
      {
        goal: 'Roll a die: put a random number from 1 to 6 in roll, and print it',
        code: 'import random\n\nroll = 4\nprint(roll)',
        learn: 'random.randint()',
        hint: [
          'Instead of the 4, write <code>random.randint(1, 6)</code>.',
          'import random\n\nroll = random.randint(1, 6)\nprint(roll)',
        ],
        check(r: any, again: any) {
          const rolls = [...Array(60)].map((_, seed) => again({}, { seed }).v('roll'));
          if (rolls.some((n) => !Number.isInteger(n)))
            return 'Put a whole number in <code>roll</code>.';
          if (new Set(rolls).size === 1)
            return `It is ${rolls[0]} every single time. Pip would notice.`;
          if (Math.min(...rolls) < 1 || Math.max(...rolls) > 6)
            return 'I rolled it sixty times, and got a number that is not on a die. Use 1 and 6.';
          return new Set(rolls).size === 6
            ? r.out.trim()
              ? true
              : 'Now print it.'
            : 'I rolled it sixty times, and some numbers never came up. A die has 1, 2, 3, 4, 5 and 6.';
        },
        onPass: () =>
          pip('I WILL ROLL IT A THOUSAND TIMES TONIGHT, WHEN YOU ARE ASLEEP. FOR SCIENCE.'),
      },
      () => word('random number'),
      {
        goal: 'Let chance decide about dinner: pick one of the meals, and print it',
        set: { meals: ['soup', 'fish', 'eggs'] },
        code: 'import random\n\nprint(meals[0])',
        learn: 'random.choice()',
        hint: [
          '<code>random.choice(meals)</code> picks one thing out of a list.',
          'import random\n\nprint(random.choice(meals))',
        ],
        check(_: any, again: any) {
          const picked = [...Array(40)].map((_, seed) => again(undefined, { seed }).out.trim());
          if (picked.some((meal) => !['soup', 'fish', 'eggs'].includes(meal)))
            return 'It should print exactly one of the meals.';
          return (
            new Set(picked).size === 3 || 'I tried it forty times, and some meals never came up.'
          );
        },
        onPass() {
          abel('Fish.');
          pip('IT SAID SOUP.');
          abel('I know what it said.');
        },
      },
      {
        goal: 'Make compare(secret, guess): return higher, lower, or yes',
        code: 'def compare(secret, guess):\n    return "yes"\n\nprint(compare(7, 3))\nprint(compare(7, 9))\nprint(compare(7, 7))',
        hint: [
          'It says what the player should do. If the guess is smaller than the secret, the answer is <code>"higher"</code>.',
          `${HINT_FUNCTION}\nprint(compare(7, 3))\nprint(compare(7, 9))\nprint(compare(7, 7))`,
        ],
        check: (r: any) =>
          isFunction(r, 'compare') ||
          (r.ask('compare(7, 3)').v === 'lower'
            ? 'It is the other way around. If I guess 3 and the secret is 7, I have to go <b>higher</b>.'
            : '') ||
          gives(r, 'compare(7, 3)', 'higher') ||
          gives(r, 'compare(7, 9)', 'lower') ||
          gives(r, 'compare(7, 7)', 'yes') ||
          true,
        onPass: () => wren('that is the whole brain of the game. it only needs somebody who asks.'),
      },
      { choice: 'secret' },
      {
        goal: 'Make the game: ask for a guess, print what compare says, and stop at yes',
        set: { secret: 7 },
        input: ['3', '9', '7'],
        code: `${HINT_FUNCTION}\nguess = int(input("Guess: "))\nprint(compare(secret, guess))`,
        hint: [
          'Put the asking inside <code>while True:</code>. Keep what <code>compare</code> says in a variable, print it, and <code>break</code> if it is <code>"yes"</code>.',
          `${HINT_FUNCTION}\nwhile True:\n    guess = int(input("Guess: "))\n    result = compare(secret, guess)\n    print(result)\n    if result == "yes":\n        break`,
        ],
        check(r: any, again: any) {
          const said = (x: any) => (x.out.match(/higher|lower|yes/g) || []).join(' ');
          if (said(r) !== 'higher lower yes')
            return `For 3, 9 and 7, it should say: higher, lower, yes. It said: ${escapeHtml(said(r)) || 'nothing'}.`;
          const early = again({ secret: 2 }, { input: ['2', '5'] });
          return said(early) === 'yes' || 'After yes, it should stop. It went on asking.';
        },
        onPass: () => pip('I AM A GAME NOW.'),
      },
      () => word('game loop'),
      {
        goal: 'Only three tries: after the third wrong guess, print the secret and stop',
        set: { secret: 7 },
        input: ['1', '2', '3', '7'],
        code: `${HINT_FUNCTION}\ntries = 0\nwhile True:\n    guess = int(input("Guess: "))\n    result = compare(secret, guess)\n    print(result)\n    if result == "yes":\n        break\n\nprint("It was", secret)`,
        learn: 'counting tries',
        hint: [
          'Count every guess: <code>tries = tries + 1</code>. Then the loop does not go on for ever, but <code>while tries < 3:</code>',
          `${HINT_FUNCTION}\ntries = 0\nwhile tries < 3:\n    tries = tries + 1\n    guess = int(input("Guess: "))\n    result = compare(secret, guess)\n    print(result)\n    if result == "yes":\n        break\n\nprint("It was", secret)`,
        ],
        check(r: any, again: any) {
          const said = (x: any) => (x.out.match(/higher|lower|yes/g) || []).length;
          if (said(r) !== 3)
            return `It let me guess ${said(r)} times. There should be three tries.`;
          if (!/7\s*$/.test(r.out)) return 'At the end, print the secret.';
          return (
            said(again({ secret: 4 }, { input: ['4', '1', '1'] })) === 1 ||
            'If I am right the first time, it should stop.'
          );
        },
        onPass: () => wren('ha. three. now it is a game. before, it was only a question.'),
      },
      {
        goal: 'The real thing: a random secret from 1 to 10, and as many tries as it takes',
        input: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
        code: `import random\n\n${HINT_FUNCTION}\nsecret = 5\n`,
        hint: [
          'You have every piece. Take <code>random.randint(1, 10)</code> for the secret, and the loop with <code>while True:</code> from before.',
          `import random\n\n${HINT_FUNCTION}\nsecret = random.randint(1, 10)\nwhile True:\n    guess = int(input("Guess: "))\n    result = compare(secret, guess)\n    print(result)\n    if result == "yes":\n        break`,
        ],
        check(_: any, again: any) {
          const games = [...Array(40)].map((_, seed) => again({}, { seed }));
          const broken = games.find((x) => x.err);
          if (broken)
            return `I played it forty times, and once it stopped with an error: ${escapeHtml(broken.err.m)}. Can the secret be more than 10?`;
          if (games.some((x) => !/yes\s*$/.test(x.out))) return 'The game should end with yes.';
          const secrets = new Set(
            games.map((x) => (x.out.match(/higher|lower|yes/g) || []).length),
          );
          return (
            secrets.size > 5 || 'I played it forty times, and the secret is nearly always the same.'
          );
        },
        onPass() {
          say(
            'You play until the pot under the roof is full. Pip wins a lot. It says that it is luck.',
          );
          wren('it is not luck. it always guesses in the middle.');
          pip('I WILL EXPLAIN IT TOMORROW.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      secret: {
        options: [
          ['"What do we play for?"', () => abel('The washing up.')],
          [
            '"Pip should not know the secret."',
            () => pip('I WILL CLOSE MY EYES. I WILL ALSO CLOSE THE VARIABLE.'),
          ],
          [
            '"Let Wren go first."',
            () => {
              state.trust++;
              wren('i have never gone first. there was only ever me.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['One more game', () => finish('more')],
          ['Do the washing up, although you won', () => finish('washing')],
          ['Empty the pot', () => finish('pot')],
        ],
      },
    },
    endings: {
      more: [
        'One more',
        'It is never one more. At two in the morning, Abel comes down in his socks to complain, and stays for six rounds. At ten past two, everybody stops for a moment, and nobody says why.',
      ],
      washing: [
        'Even days',
        'Wren dries. She holds each plate up to the light, as if she had forgotten how many there can be.',
      ],
      pot: [
        'Plink',
        'You empty it, and put it back. Plink. Then a pause. Then plink. Pip starts to write down the seconds. "RANDOM," it says after an hour, very happy.',
      ],
    },
    outro: () =>
      say(
        'On Thursday, Abel cannot find the key to the cellar. He is sure that it is on the board. The board has three hundred keys on it.',
      ),
  },

  4: {
    name: 'Three hundred keys',
    line: 'How do you find one thing among many? Search, sort, and then a trick that makes it a hundred times faster.',
    look: 'dusk',
    item: 'keys',
    teach: ['for i in range(len())', 'a, b = b, a', 'sort it yourself', 'low, high, middle'],
    intro() {
      say(
        'Every key has a number on it. They hang where somebody had a free hand, forty years ago.',
      );
      abel('The cellar is two hundred and seventeen. Or it was.');
      pip('I WILL START AT THE FIRST ONE.');
      tip(
        'Until now, Python did this for you: <code>in</code>, <code>min()</code>, <code>sorted()</code>. Today you find out what is inside. It is the kind of thing that people ask in job interviews.',
      );
    },
    steps: [
      {
        goal: 'Make find(keys, wanted) return the position of the key, or -1 if it is not there',
        code: 'def find(keys, wanted):\n    for i in range(len(keys)):\n        print(i, keys[i])\n    return -1\n\nprint(find([40, 7, 217, 3], 217))',
        learn: 'for i in range(len())',
        hint: [
          'When <code>keys[i]</code> is the wanted one, you are done: <code>return i</code>. The <code>-1</code> only comes after the whole loop.',
          'def find(keys, wanted):\n    for i in range(len(keys)):\n        if keys[i] == wanted:\n            return i\n    return -1\n\nprint(find([40, 7, 217, 3], 217))',
        ],
        check: (r: any) =>
          isFunction(r, 'find') ||
          gives(r, 'find([40, 7, 217, 3], 217)', 2) ||
          gives(r, 'find([5], 5)', 0) ||
          (gives(r, 'find([5, 6, 7], 9)', -1) &&
            'If the key is not there, the answer should be -1. Is your last <code>return</code> outside the loop?') ||
          gives(r, 'find([], 1)', -1) ||
          true,
        onPass: () =>
          pip(
            'I LOOKED AT TWO HUNDRED AND NINETY-NINE KEYS. IT WAS THE LAST ONE. IT IS ALWAYS THE LAST ONE.',
          ),
      },
      () => word('linear search'),
      {
        goal: 'Make smallest(numbers) return the smallest number, without min()',
        code: 'def smallest(numbers):\n    best = numbers[0]\n    return best\n\nprint(smallest([40, 7, 217, 3]))',
        hint: [
          'Start with the first one as the best. Go through all of them, and whenever one is smaller than <code>best</code>, it is the new best.',
          'def smallest(numbers):\n    best = numbers[0]\n    for number in numbers:\n        if number < best:\n            best = number\n    return best\n\nprint(smallest([40, 7, 217, 3]))',
        ],
        check: (r: any) =>
          isFunction(r, 'smallest') ||
          without(r, /\bmin\(|sorted\(|\.sort\(/, 'min() or sorted()') ||
          gives(r, 'smallest([40, 7, 217, 3])', 3) ||
          gives(r, 'smallest([1, 2])', 1) ||
          gives(r, 'smallest([-5, -9])', -9) ||
          true,
        onPass: () => abel('You remember the best one so far. That is also how I buy apples.'),
      },
      {
        goal: 'Swap the first and the last key in keys',
        set: { keys: [217, 40, 7, 3] },
        code: 'keys[0] = keys[-1]\nkeys[-1] = keys[0]\nprint(keys)',
        learn: 'a, b = b, a',
        hint: [
          'After the first line, the 217 is gone, and nobody remembers it. Python can do both at once: <code>a, b = b, a</code>',
          'keys[0], keys[-1] = keys[-1], keys[0]\nprint(keys)',
        ],
        check: (r: any, again: any) =>
          JSON.stringify(r.v('keys')) === '[3,40,7,3]'
            ? 'Now there are two 3s, and the 217 is lost. The first line wrote over it. Do both in one line.'
            : holds(r, 'keys', [3, 40, 7, 217]) ||
              holds(again({ keys: [1, 2] }), 'keys', [2, 1]) ||
              true,
        onPass: () =>
          wren('like two cups in your hands. you need a table, or you need to be python.'),
      },
      { choice: 'board' },
      {
        goal: 'Finish sort(numbers): swap two numbers if the later one is smaller',
        code: 'def sort(numbers):\n    for i in range(len(numbers)):\n        for j in range(i + 1, len(numbers)):\n            pass\n    return numbers\n\nprint(sort([40, 7, 217, 3]))',
        learn: 'sort it yourself',
        hint: [
          '<code>j</code> is always further back than <code>i</code>. If <code>numbers[j] < numbers[i]</code>, they are the wrong way around, so swap them.',
          'def sort(numbers):\n    for i in range(len(numbers)):\n        for j in range(i + 1, len(numbers)):\n            if numbers[j] < numbers[i]:\n                numbers[i], numbers[j] = numbers[j], numbers[i]\n    return numbers\n\nprint(sort([40, 7, 217, 3]))',
        ],
        check: (r: any) =>
          isFunction(r, 'sort') ||
          without(r, /sorted\(|\.sort\(/, 'sorted()') ||
          (JSON.stringify(r.ask('sort([40, 7, 217, 3])').v) === '[217,40,7,3]'
            ? 'Sorted, but from high to low. Turn the sign around.'
            : '') ||
          gives(r, 'sort([40, 7, 217, 3])', [3, 7, 40, 217]) ||
          gives(r, 'sort([5, 4, 3, 2, 1])', [1, 2, 3, 4, 5]) ||
          gives(r, 'sort([2, 1, 2])', [1, 2, 2]) ||
          gives(r, 'sort([])', []) ||
          true,
        onPass() {
          say(
            'It takes the whole afternoon to hang three hundred keys in the right order. Pip reads out the numbers. Everybody has a blue thumb.',
          );
          pip('NOW I WILL SHOW YOU HOW I WIN AT GUESSING.');
        },
      },
      () => word('sorting'),
      {
        goal: 'Finish find(keys, wanted) for a sorted list: look in the middle, and drop half each time',
        code: 'def find(keys, wanted):\n    low = 0\n    high = len(keys) - 1\n    while low <= high:\n        middle = (low + high) // 2\n        print("looking at", keys[middle])\n        if keys[middle] == wanted:\n            return middle\n        return -1\n    return -1\n\nprint(find([3, 7, 40, 88, 120, 217, 300], 217))',
        learn: 'low, high, middle',
        hint: [
          'If the middle key is too small, the wanted one is further up: <code>low = middle + 1</code>. If not, it is further down: <code>high = middle - 1</code>. That goes where the wrong <code>return -1</code> is now.',
          'def find(keys, wanted):\n    low = 0\n    high = len(keys) - 1\n    while low <= high:\n        middle = (low + high) // 2\n        print("looking at", keys[middle])\n        if keys[middle] == wanted:\n            return middle\n        if keys[middle] < wanted:\n            low = middle + 1\n        else:\n            high = middle - 1\n    return -1\n\nprint(find([3, 7, 40, 88, 120, 217, 300], 217))',
        ],
        check(r: any) {
          const list = '[n * 2 for n in range(300)]';
          const wrong =
            isFunction(r, 'find') ||
            gives(r, 'find([3, 7, 40, 88, 120, 217, 300], 217)', 5) ||
            gives(r, 'find([3, 7, 40], 3)', 0) ||
            gives(r, 'find([3, 7, 40], 8)', -1) ||
            gives(r, `find(${list}, 598)`, 299);
          if (wrong) return wrong;
          return /\/\/\s*2/.test(r.src) && !/\bin range\b/.test(r.src)
            ? true
            : 'It finds the key, but it looks at every one of them. Look in the middle, and throw half away.';
        },
        onPass() {
          pip('THREE HUNDRED KEYS. I LOOK AT NINE. NEVER MORE THAN NINE.');
          tip(
            'With a million keys, the first way can take a million looks. This one takes 20. It only works because the list is <b>sorted</b>.',
          );
        },
      },
      () => word('binary search', 'efficiency'),
      { choice: 'end' },
    ],
    choices: {
      board: {
        options: [
          [
            '"We should sort them. Then nobody has to search again."',
            () => {
              state.trust++;
              abel('In forty years, nobody has said that. I am a little bit ashamed.');
            },
          ],
          ['"What are all the other keys for?"', () => abel('Doors. I hope.')],
          [
            'Try the key in your pocket',
            () =>
              say('It opens a small cupboard that nobody knew about. There is another key in it.'),
          ],
        ],
      },
      end: {
        options: [
          ['Go down to the cellar with Abel', () => finish('cellar')],
          ['Let Wren open it', () => finish('wren')],
          ['Hang the last key back in its place first', () => finish('order')],
        ],
      },
    },
    endings: {
      cellar: [
        'Two hundred and seventeen',
        'The lock takes three tries, and some oil, and a word that Abel says very quietly. The door is so thick that it opens like a book.',
      ],
      wren: [
        'The first door',
        '"i have not had a door in a while," says Wren. "at cove, there was only one, and i was always on the same side." She turns the key. It opens at once.',
      ],
      order: [
        'In its place',
        'You hang it back between 216 and 218, and it feels better than it should. Then you all remember that you need it, and take it down again.',
      ],
    },
    outro: () =>
      say(
        'The stairs go down a long way. At the bottom, there is a box. It is as tall as you are, and it sounds as if there is something in it.',
      ),
  },

  5: {
    name: 'A box in a box',
    line: 'In the cellar, there is a box. In it, there is a box. Meet the strangest and most beautiful idea in programming.',
    look: 'dusk',
    item: 'boxes',
    teach: ['a function that calls itself', 'the way out', 'loop in a loop'],
    intro() {
      say('You open the box. There is a box in it. You open that one.');
      pip('THERE IS A BOX IN IT.');
      wren('how do you open a box that has a box in it?');
      pip('YOU OPEN IT. THEN YOU OPEN A BOX.');
      tip(
        'A function may call <b>itself</b>. To open box 3, print a 3, and then open box 2, which prints a 2, and then opens box 1. But somebody has to say when it is over. Press Run, and see what happens if nobody does.',
      );
    },
    steps: [
      {
        goal: 'open_box(3) should print 3, 2, 1 and then empty. Give it a way out',
        code: 'def open_box(n):\n    print(n)\n    open_box(n - 1)\n\nopen_box(3)',
        learn: ['a function that calls itself', 'the way out'],
        hint: [
          'Before anything else, ask if there is nothing left to open: <code>if n == 0:</code>, then print <code>empty</code> and <code>return</code>. After a return, the function does not go on.',
          'def open_box(n):\n    if n == 0:\n        print("empty")\n        return\n    print(n)\n    open_box(n - 1)\n\nopen_box(3)',
        ],
        check: (r: any) =>
          prints(r, '3\n2\n1\nempty') ||
          (r.ask('open_box(2)').out.trim() !== '2\n1\nempty' &&
            'That works for 3. For <code>open_box(2)</code>, it should print 2, 1 and empty.') ||
          callsItself(r, 'open_box') ||
          'It prints the right thing. Now let the function call itself: <code>open_box(n - 1)</code>',
        onPass() {
          pip(
            'IT CALLED ITSELF. AND THAT ONE CALLED ITSELF. AND THEN SOMEBODY SAID "EMPTY", AND THEY ALL WENT HOME.',
          );
        },
      },
      () => word('recursion', 'base case'),
      {
        goal: 'Make add_up(n) return n + (n - 1) + ... + 1, by calling itself. add_up(4) is 10',
        code: 'def add_up(n):\n    return n\n\nprint(add_up(4))',
        hint: [
          'Imagine that somebody has already solved <code>add_up(3)</code> for you. Then <code>add_up(4)</code> is 4 plus that. And <code>add_up(0)</code> is 0.',
          'def add_up(n):\n    if n == 0:\n        return 0\n    return n + add_up(n - 1)\n\nprint(add_up(4))',
        ],
        check: (r: any) =>
          isFunction(r, 'add_up') ||
          gives(r, 'add_up(4)', 10) ||
          gives(r, 'add_up(1)', 1) ||
          gives(r, 'add_up(10)', 55) ||
          callsItself(r, 'add_up') ||
          'Right answer. A loop is a good way, too. But this time, let the function call itself.',
        onPass: () =>
          tip(
            'This is the trick: do not think about all of it. Do one small step, and trust the function with the rest.',
          ),
      },
      { choice: 'deeper' },
      () => {
        say(
          'Then you find a box with two boxes in it, and one of those has a box in it. Pip draws it as a dictionary:',
        );
        tip(
          'Every box has a name, and a list with the boxes that are inside. The list can be empty.',
        );
      },
      {
        goal: 'Make count(box) return how many boxes there are, with the big one and everything inside',
        set: { box: BOX },
        code: 'def count(box):\n    total = 1\n    for small in box["inside"]:\n        print(small["name"])\n    return total\n\nprint(count(box))',
        hint: [
          'The box itself is 1. For every box inside, do not add 1, but <code>count(small)</code>: that one counts itself, and everything in it.',
          'def count(box):\n    total = 1\n    for small in box["inside"]:\n        total = total + count(small)\n    return total\n\nprint(count(box))',
        ],
        check: (r: any) =>
          isFunction(r, 'count') ||
          (r.ask('count(box)').v === 3
            ? 'It counts the blue one and the red one. But there is a tin inside the blue one. Use <code>count(small)</code> instead of 1.'
            : '') ||
          gives(r, 'count(box)', 4) ||
          gives(r, 'count({"name": "x", "inside": []})', 1) ||
          gives(r, 'count({"name": "x", "inside": [box, box]})', 9) ||
          true,
        onPass() {
          wren('where is the way out? there is no if.');
          pip('A BOX WITH NOTHING IN IT. THE LOOP HAS NOTHING TO DO. IT GOES HOME.');
        },
      },
      {
        goal: 'Make has(box, name) return True if a box with that name is in there, however deep',
        set: { box: BOX },
        code: 'def has(box, name):\n    if box["name"] == name:\n        return True\n    return False\n\nprint(has(box, "tin"))',
        hint: [
          'Is it this box? If not, ask every box inside: <code>if has(small, name):</code>, then return True. Only when all of them say no, return False.',
          'def has(box, name):\n    if box["name"] == name:\n        return True\n    for small in box["inside"]:\n        if has(small, name):\n            return True\n    return False\n\nprint(has(box, "tin"))',
        ],
        check: (r: any) =>
          isFunction(r, 'has') ||
          gives(r, 'has(box, "tin")', true) ||
          gives(r, 'has(box, "big")', true) ||
          (gives(r, 'has(box, "red")', true) &&
            'It does not find the red one. If the first box inside says no, go on and ask the next one.') ||
          gives(r, 'has(box, "gold")', false) ||
          true,
        onPass() {
          tip(
            'The folders on a computer are boxes in boxes. So are the comments under a post, and every web page.',
          );
          say(
            'The tin is as big as your hand. In it, there is a piece of paper, folded very small. It is a drawing of a robot.',
          );
          pip('THAT IS ME.');
          say(
            'It holds the paper up to its eyes. It is quiet for so long that you hear the pot upstairs.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      deeper: {
        options: [
          [
            '"How long can this go on?"',
            () =>
              tip(
                'Real Python gives up after about 1000 calls, with a <code>RecursionError</code>. If you see that, the way out is missing.',
              ),
          ],
          [
            '"Somebody had a lot of time."',
            () => {
              state.trust++;
              abel('My grandmother. She built the lamp. She built most of this.');
            },
          ],
          [
            'Put the boxes back into each other',
            () => {
              state.trust++;
              say(
                'It is much harder than taking them out. Wren finds the order. "small first," she says. "like the function, on its way home."',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['"Is there only one of you, Pip?"', () => finish('one')],
          ['Give Pip a minute', () => finish('minute')],
          ['Look at what is behind the big box', () => finish('behind')],
        ],
      },
    },
    endings: {
      one: [
        'One drawing',
        '"THERE IS ONE OF ME," says Pip. It turns the paper over. On the back, in very small, neat letters, it says: <i>make thirty</i>.',
      ],
      minute: [
        'A minute',
        'You all look at something else. When you turn around, Pip has folded the paper again, exactly along the old lines, and put it behind the plate on its chest, where the battery is warm.',
      ],
      behind: [
        'Behind the big box',
        'Behind the big box there is a sheet, and under the sheet there are more boxes. They are not inside each other. They stand in rows. Rows and columns. You know how to count that.',
      ],
    },
    outro() {
      say(
        'On Friday, the wind is gone. Wren sails home to Cove. She has a cake, a radio that works, and three hundred opinions about the washing up.',
      );
      say(
        '<b>The end of part 3.</b> You hardly learned any new commands this week. You learned to think in steps: divide, search, sort, and cut a problem into a smaller one of the same kind. It works in every programming language there is.',
      );
      pip('THERE ARE THIRTY BOXES IN THE CELLAR. AND I HAVE A DRAWING.');
    },
  },
};
