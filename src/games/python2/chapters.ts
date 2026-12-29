/**
 * The Keeper's Logbook: the story of part 2.
 *
 * From single lines to a whole program: text and input, collections, errors, files, and a project.
 */
import { escapeHtml } from '../../engine/dom';
import { output, say, speaker, tip, word } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { code, gives, holds, isFunction, prints } from '../python/checks';

const pip = speaker('PIP');
const abel = speaker('ABEL', 180);
const cove = speaker('COVE', 330);

export const glossary: Record<string, string> = {
  'input()': 'asks a question, and gives back what was typed, as text',
  '.strip() and .lower()': 'take spaces off the ends, and make every letter small',
  'text[0]': 'one letter or item by its position. The first is 0, the last is -1',
  'text[0:4]': 'a piece: from 0, and stop just before 4',
  '"a" in text': 'asks if something is in a text or a list',
  'len()': 'how many letters or items there are',
  'sorted()': 'gives back a new list, in order',
  'set()': 'keeps every value only once',
  '.get()': 'looks up a key, with something to fall back on',
  '.items()': 'goes through a dictionary in pairs: key and value',
  'log[0]["boat"]': 'opens a list, and then the dictionary inside it',
  SyntaxError: 'Python cannot read the code, so nothing runs',
  'try / except': 'does something risky, and says what to do if it fails',
  None: 'the value that means "nothing here"',
  raise: 'stops with an error on purpose, because something is not allowed',
  'open()': 'opens a file. With with, it also closes it again',
  '.split()': 'cuts a text into a list of pieces',
  import: 'takes a module off the shelf',
  'limit=10': 'a parameter with a default value',
  'file.write()': 'puts text into a file that was opened with "w"',
  '[x for x in list]': 'makes a new list from an old one, in one line',
  assert: 'stops with an error if something is not true. Made for tests',
};

const LOG = 'Mon Tern 12\nTue Juniper 9\n\nWed Gull 4\nThu Juniper 11\n';
const NIGHTS =
  'Mon;Juniper;14\nTue;Tern;3\nWed;Juniper;??\n\nThu;Juniper;11\nFri;Gull\nSat;Tern;6\n';

const PARSE = `def parse(line):
    parts = line.strip().split(";")
    if len(parts) != 3:
        return None
    try:
        minutes = int(parts[2])
    except ValueError:
        return None
    return {"boat": parts[1], "minutes": minutes}
`;
const READ = `
def read_log(name):
    records = []
    with open(name) as file:
        for line in file:
            record = parse(line)
            if record is not None:
                records.append(record)
    return records
`;
const TOTALS = `
def totals(records):
    result = {}
    for record in records:
        boat = record["boat"]
        result[boat] = result.get(boat, 0) + record["minutes"]
    return result
`;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Wet paper',
    line: 'The keeper is back after 1,204 days, and his logbook is soaked. Help Pip to read what is left of it.',
    look: 'lamplight',
    item: 'pages',
    teach: ['input()', '.strip() and .lower()', 'text[0]', 'text[0:4]', '"a" in text'],
    intro() {
      say(
        'The storm is over. The old keeper is called Abel. He sits in the kitchen of the lighthouse with a blanket around him, and a book that drips.',
      );
      abel('My logbook. Every night for forty years. Now look at it.');
      pip('I HAVE SCANNED IT. IT IS TEXT NOW. IT IS VERY MESSY TEXT.');
      tip(
        '<code>input()</code> asks a question, and waits. What the person types comes back, and you can keep it in a variable.',
      );
    },
    steps: [
      {
        goal: 'Ask Abel which page he wants, and print: Opening page 12',
        input: ['12'],
        code: 'page = input("Which page? ")\nprint("Opening")',
        learn: 'input()',
        hint: [
          'His answer is in <code>page</code>. Put it inside the text with an f-string.',
          'page = input("Which page? ")\nprint(f"Opening page {page}")',
        ],
        check(r: any, again: any) {
          if (r.v('page') !== '12')
            return 'Keep the answer in a variable called <code>page</code>.';
          if (!r.out.includes('Opening page 12')) return 'It should print: Opening page 12';
          return again({}, { input: ['7'] }).out.includes('Opening page 7')
            ? true
            : 'That only works for page 12. Use <code>page</code>, so that it works for any answer.';
        },
        onPass: () => abel('Twelve. Yes. Now the one after that.'),
      },
      () => word('input and output'),
      {
        goal: 'Ask for a page, and print the number of the next page',
        input: ['12'],
        code: 'page = input("Which page? ")\nprint(page + 1)',
        hint: [
          'Press Run and read the error. What people type is always text, so turn it into a number first: <code>int(page)</code>',
          'page = int(input("Which page? "))\nprint(page + 1)',
        ],
        check: (r: any, again: any) =>
          !/13\s*$/.test(r.out)
            ? /121\s*$/.test(r.out)
              ? 'That is a 12 with a 1 behind it. Text is glued, and numbers are added. Use <code>int()</code>.'
              : 'After page 12 comes page 13.'
            : /100\s*$/.test(again({}, { input: ['99'] }).out) ||
              'That works for 12, but not for 99. Work it out from <code>page</code>.',
        onPass() {
          say(
            'Page thirteen. The ink has run, and somebody has written in capitals, with spaces all over.',
          );
          pip('I LIKE CAPITALS. BUT I CANNOT SEARCH IN THIS.');
        },
      },
      () => word('type conversion'),
      {
        goal: 'Put a clean version in clean: no spaces at the ends, small letters',
        set: { line: '   LIGHT IN THE EAST, 02:10  ' },
        code: 'clean = line\nprint(clean)',
        learn: '.strip() and .lower()',
        hint: [
          'You can put one behind the other: <code>line.strip()</code> takes off the spaces, and <code>.lower()</code> makes the letters small.',
          'clean = line.strip().lower()\nprint(clean)',
        ],
        check(r: any, again: any) {
          const got = r.v('clean');
          if (got === '   LIGHT IN THE EAST, 02:10  ')
            return 'Nothing changed. <code>line.lower()</code> gives you a <b>new</b> text. Keep it: <code>clean = line.lower()</code>';
          return (
            holds(r, 'clean', 'light in the east, 02:10') ||
            holds(again({ line: ' A B ' }), 'clean', 'a b') ||
            true
          );
        },
        onPass() {
          say('"Light in the east, 02:10." Abel puts his cup down very carefully.');
          abel('I had forgotten that I wrote that down.');
        },
      },
      () => word('method call', 'immutable'),
      { choice: 'east' },
      {
        goal: 'Print the first letter of the name, and then the last one',
        set: { name: 'JUNIPER' },
        code: 'print(name)',
        learn: 'text[0]',
        hint: [
          'Square brackets take one letter. Python starts to count at 0, and <code>-1</code> is the last one.',
          'print(name[0])\nprint(name[-1])',
        ],
        check: (r: any, again: any) =>
          r.out.trim() === 'U\nR'
            ? 'So close. The first letter is number 0, not number 1.'
            : prints(r, 'J\nR') || prints(again({ name: 'TERN' }), 'T\nN') || true,
        onPass() {
          pip('J AND R. IN THE MARGIN OF NEARLY EVERY PAGE, THERE IS A J AND AN R.');
          abel('Juniper. It was a boat. A small one. Red.');
        },
      },
      () => word('index'),
      {
        goal: 'Cut the stamp in two: time is "0210", and boat is "JUNIPER"',
        set: { stamp: '0210-JUNIPER' },
        code: 'time = stamp\nboat = stamp\nprint(time, boat)',
        learn: 'text[0:4]',
        hint: [
          'A slice stops just <b>before</b> its second number. The dash is at position 4, so the name starts at 5.',
          'time = stamp[0:4]\nboat = stamp[5:]\nprint(time, boat)',
        ],
        check: (r: any, again: any) =>
          holds(r, 'time', '0210') ||
          (r.v('boat') === '-JUNIPER' && 'The dash came along. Start one further.') ||
          holds(r, 'boat', 'JUNIPER') ||
          holds(again({ stamp: '0600-TERN' }), 'boat', 'TERN') ||
          true,
        onPass: () => pip('TEN PAST TWO. ALWAYS TEN PAST TWO. IS THAT WHEN BOATS GO TO BED?'),
      },
      () => word('slice'),
      {
        goal: 'Count the pages that mention Juniper, and print the number',
        set: {
          pages: [
            'Fog. No boats.',
            'JUNIPER, 02:10',
            'juniper again',
            'Fish for dinner',
            'The Juniper?',
          ],
        },
        code: 'count = 0\nfor page in pages:\n    if "Juniper" in page:\n        count = count + 1\n\nprint(count)',
        learn: '"a" in text',
        hint: [
          'It only finds the page with exactly this spelling. Make the page small first, and look for the small word: <code>"juniper" in page.lower()</code>',
          'count = 0\nfor page in pages:\n    if "juniper" in page.lower():\n        count = count + 1\n\nprint(count)',
        ],
        check: (r: any, again: any) =>
          r.out.trim() === '1'
            ? 'It found one, but there are three. Capital letters count for Python. What could you do to every page first?'
            : prints(r, '3') || prints(again({ pages: ['JUNIPER', 'x', 'Juniper'] }), '2') || true,
        onPass() {
          say('You let it run over the whole book. Pip reads out the number.');
          pip('ONE THOUSAND, TWO HUNDRED AND FOUR.');
          say('That is how many days Abel was gone.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      east: {
        options: [
          [
            '"What was in the east?"',
            () => {
              state.trust++;
              abel('Rocks. Water. Nothing that should have a light on it.');
            },
          ],
          [
            '"Ten past two in the morning? Do you never sleep?"',
            () => abel('A keeper sleeps in the daytime. Or not at all.'),
          ],
          [
            'Say nothing, and pour more tea',
            () => {
              state.trust++;
              say('He holds the cup with both hands. After a while, he turns the page himself.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['"You went to look for the Juniper."', () => finish('asked')],
          ['Close the book and let him rest', () => finish('rest')],
          ['"Pip, read me every one of them."', () => finish('all')],
        ],
      },
    },
    endings: {
      asked: [
        'One word on every page',
        '"Every day," says Abel. "I rowed out every single day." He does not say who was on it. You do not ask twice.',
      ],
      rest: [
        'The chair by the window',
        'He falls asleep in the chair by the window, with his face to the east. Pip puts a second blanket over him, and then a third, because nobody has told it when to stop.',
      ],
      all: [
        'Reading until dark',
        'It takes until evening. The word is on every page. Sometimes there is nothing else. By the end, even Pip is reading in small letters.',
      ],
    },
    outro() {
      say(
        'Behind the book, there is a drawer full of cards. Forty years of boats, one card for each time that one went by.',
      );
      abel('If you want to understand the book, you have to sort the cards.');
    },
  },

  2: {
    name: 'The names of ships',
    line: 'Thousands of cards, and one boat that was seen after it was gone. Find it with lists, sets and dictionaries.',
    look: 'lamplight',
    item: 'cards',
    teach: ['len()', 'sorted()', 'set()', '.get()', '.items()', 'log[0]["boat"]'],
    intro() {
      say(
        'Pip empties the drawer on the floor. The cards go everywhere. One slides under the stove.',
      );
      pip('I HAVE MADE A LIST. IT IS A LONG LIST.');
      tip(
        'What works for letters in a text also works for items in a list: <code>boats[0]</code>, <code>boats[-1]</code> and <code>boats[0:3]</code>.',
      );
    },
    steps: [
      {
        goal: 'Print how many boats there are, and then the last one in the list',
        set: { boats: ['Tern', 'Gull', 'Marigold', 'Heron'] },
        code: 'print(boats)',
        learn: 'len()',
        hint: [
          '<code>len(boats)</code> counts them. The last item has the index <code>-1</code>.',
          'print(len(boats))\nprint(boats[-1])',
        ],
        check: (r: any, again: any) =>
          prints(r, '4\nHeron') || prints(again({ boats: ['Auk', 'Ibis'] }), '2\nIbis') || true,
        onPass: () => pip('FOUR DOWN. NINE THOUSAND AND SIX TO GO.'),
      },
      {
        goal: 'Print the three highest numbers of minutes as a list, highest first',
        set: { minutes: [3, 11, 7, 14, 2, 9] },
        code: 'print(sorted(minutes))',
        learn: 'sorted()',
        hint: [
          '<code>sorted(minutes, reverse=True)</code> puts the highest first. Then take a slice of three.',
          'print(sorted(minutes, reverse=True)[0:3])',
        ],
        check: (r: any, again: any) =>
          prints(r, '[14, 11, 9]') || prints(again({ minutes: [5, 1, 8, 6] }), '[8, 6, 5]') || true,
        onPass: () => abel('A boat that stays fourteen minutes is not passing by. It is waiting.'),
      },
      {
        goal: 'Print how many different boats were seen',
        set: { seen: ['Tern', 'Juniper', 'Tern', 'Gull', 'Juniper', 'Juniper'] },
        code: 'print(len(seen))',
        learn: 'set()',
        hint: [
          'There are six cards, but not six boats. <code>set(seen)</code> keeps each name only once.',
          'print(len(set(seen)))',
        ],
        check: (r: any, again: any) =>
          r.out.trim() === '6'
            ? 'That counts the cards. Tern is in there twice, and it is one boat.'
            : prints(r, '3') || prints(again({ seen: ['A', 'A'] }), '1') || true,
        onPass: () => pip('THREE BOATS. MANY CARDS. SO WHO COMES BACK THE MOST?'),
      },
      () => word('set'),
      {
        goal: 'Fill counts, so that it says how often each boat was seen',
        set: { seen: ['Tern', 'Juniper', 'Tern', 'Gull', 'Juniper', 'Juniper'] },
        code: 'counts = {}\nfor boat in seen:\n    counts[boat] = 1\n\nprint(counts)',
        learn: '.get()',
        hint: [
          'It should be what was there before, and one more. <code>counts.get(boat, 0)</code> gives the old number, or 0 if the boat is new.',
          'counts = {}\nfor boat in seen:\n    counts[boat] = counts.get(boat, 0) + 1\n\nprint(counts)',
        ],
        check: (r: any, again: any) =>
          holds(r, 'counts', { Tern: 2, Juniper: 3, Gull: 1 }) ||
          holds(again({ seen: ['Auk', 'Auk'] }), 'counts', { Auk: 2 }) ||
          true,
        onPass: () => {
          tip(
            'This is one of the most useful patterns there is. It counts words in a book, votes in an election, and clicks on a website.',
          );
          abel('Now the ones that kept coming.');
        },
      },
      { choice: 'cards' },
      {
        goal: 'Print the name of every boat that was seen more than twice',
        set: { counts: { Tern: 2, Juniper: 1204, Gull: 1, Heron: 3 } },
        code: 'for boat, times in counts.items():\n    print(boat, times)',
        learn: '.items()',
        hint: [
          'Each time around, <code>boat</code> is the key and <code>times</code> is the value. Put an <code>if</code> around the print, and print only the name.',
          'for boat, times in counts.items():\n    if times > 2:\n        print(boat)',
        ],
        check: (r: any, again: any) =>
          prints(r, 'Juniper\nHeron') || prints(again({ counts: { A: 2, B: 3 } }), 'B') || true,
        onPass() {
          pip('HERON: THREE. JUNIPER: ONE THOUSAND, TWO HUNDRED AND FOUR.');
          say(
            'Pip looks at the number again. Then it looks at Abel, and says nothing. That is new.',
          );
        },
      },
      () => word('tuple'),
      {
        goal: "Print the first of Juniper's times, from inside the log",
        set: {
          log: [
            { boat: 'Tern', times: ['0600', '1830'] },
            { boat: 'Juniper', times: ['0210', '0211', '0210'] },
          ],
        },
        code: 'print(log[0])\nprint(log[0]["boat"])',
        learn: 'log[0]["boat"]',
        hint: [
          'Go in one step at a time. <code>log[1]</code> is the Juniper, <code>log[1]["times"]</code> is its list, and that list has a first item.',
          'print(log[1]["times"][0])',
        ],
        check: (r: any) =>
          /0210/.test(r.out) && !/\[|\{/.test(r.out.trim().split('\n').at(-1))
            ? true
            : 'Not yet. Print <code>log[1]</code> first, and look at what is inside. Then go one step further.',
        onPass() {
          pip('ABEL. WHEN DID THE JUNIPER SINK?');
          abel('On the first of March. In the evening.');
          pip('THE CARD SAYS THE SECOND OF MARCH. TEN PAST TWO.');
        },
      },
      () => word('nested data'),
      { choice: 'end' },
    ],
    choices: {
      cards: {
        options: [
          [
            'Get the card from under the stove',
            () => {
              state.trust++;
              say(
                'It is one of the oldest. On the back, a child has drawn a red boat, and a person in it who is bigger than the boat.',
              );
            },
          ],
          [
            'Leave it. One card does not matter',
            () => pip('IT MATTERS TO THE COUNT. I WILL SAY "ABOUT" FROM NOW ON.'),
          ],
          [
            'Ask Pip to get it',
            () => pip('MY ARM IS FORTY CENTIMETRES. THE CARD IS AT FORTY-ONE. LIFE IS LIKE THIS.'),
          ],
        ],
      },
      end: {
        options: [
          ['"Then something else was out there."', () => finish('light')],
          ['"Maybe the clock was wrong."', () => finish('clock')],
          [
            '"Who was on the Juniper, Abel?"',
            () => {
              state.carry.wren = 1;
              finish('who');
            },
          ],
        ],
      },
    },
    endings: {
      light: [
        'Not a boat',
        '"I never saw a boat," says Abel. "I saw a light, at ten past two, for nine minutes or eleven or fourteen. I wrote down what I wanted it to be."',
      ],
      clock: [
        'A good clock',
        'You check it against the radio. It is right to the second. It has been right to the second for forty years. Abel looks almost sorry for you.',
      ],
      who: [
        'Bigger than the boat',
        '"My daughter," says Abel. "Wren. She was going to be back for dinner." He puts the cards in a pile, and makes all the edges line up.',
      ],
    },
    outro() {
      say('In the corner, the old radio makes a noise. It has not made a noise in years.');
      pip('THERE ARE NUMBERS IN IT. AND ALSO THINGS THAT ARE NOT NUMBERS.');
    },
  },

  3: {
    name: 'The broken line',
    line: 'The radio is talking, but half of it is noise. Learn to read errors, and write code that does not fall over.',
    look: 'lamplight',
    item: 'radio',
    teach: ['SyntaxError', 'try / except', 'None', 'raise'],
    intro() {
      say(
        'The radio crackles. Between the crackles, there are numbers: how strong the signal is, once a second.',
      );
      pip(
        'I WROTE A PROGRAM FOR IT. IT DOES NOT RUN. I HAVE READ IT NINE TIMES, AND IT IS PERFECT.',
      );
      tip(
        'Everybody writes code with mistakes in it, every day. What makes a programmer is reading what the error says.',
      );
    },
    steps: [
      {
        goal: "Pip's program does not even start. Find the mistake and fix it",
        set: { signal: 7 },
        code: 'if signal > 5\n    print("strong")\nelse:\n    print("weak")',
        learn: 'SyntaxError',
        hint: [
          'The error says line 1, and what it expected there. Every <code>if</code>, <code>else</code>, <code>for</code> and <code>def</code> ends with the same sign.',
          'if signal > 5:\n    print("strong")\nelse:\n    print("weak")',
        ],
        check: (r: any, again: any) =>
          prints(r, 'strong') || prints(again({ signal: 2 }), 'weak') || true,
        onPass: () => pip('ONE COLON. NINE TIMES. I WOULD LIKE TO GO AND STAND OUTSIDE.'),
      },
      () => word('syntax error'),
      {
        goal: 'This runs, but the average is wrong. It should be 6.0',
        set: { levels: [4, 8, 6] },
        code: 'total = 0\nfor level in levels:\n    total = total + level\n\naverage = total / 2\nprint(average)',
        hint: [
          'Print <code>total</code> first: is that right? Then look at the 2. How many levels are there really?',
          'total = 0\nfor level in levels:\n    total = total + level\n\naverage = total / len(levels)\nprint(average)',
        ],
        check: (r: any, again: any) =>
          r.v('average') === 6
            ? again({ levels: [1, 2, 3, 6] }).v('average') === 3 ||
              'That is right for three numbers, but not for four. Let Python count them: <code>len(levels)</code>'
            : 'Not yet. 4, 8 and 6 are 18 together. Print the variables in the middle, and see where it goes wrong.',
        onPass() {
          pip('NO ERROR. JUST A WRONG ANSWER, WITH A VERY STRAIGHT FACE.');
          say(
            'The numbers go up, and down, and up. This is not weather. Somebody is turning something.',
          );
        },
      },
      () => word('logic error', 'debugging'),
      { choice: 'who' },
      {
        goal: 'Print every number. Where it is not a number, print lost',
        set: { heard: ['12', '??', '30'] },
        code: 'for text in heard:\n    print(int(text))',
        learn: 'try / except',
        hint: [
          'Put the risky line under <code>try:</code>, and what to do instead under <code>except ValueError:</code>. Both go inside the loop.',
          'for text in heard:\n    try:\n        print(int(text))\n    except ValueError:\n        print("lost")',
        ],
        check: (r: any, again: any) =>
          prints(r, '12\nlost\n30') || prints(again({ heard: ['x', '5'] }), 'lost\n5') || true,
        onPass() {
          pip('IT FELL, AND IT GOT UP, AND IT WENT ON. I UNDERSTAND THIS PROGRAM.');
          tip(
            'Name the error that you expect. An <code>except</code> without a name also hides mistakes that you should know about.',
          );
        },
      },
      () => word('runtime error', 'try and except'),
      {
        goal: 'Make read(text) return the number, or None if it is not one',
        code: 'def read(text):\n    return int(text)\n\nprint(read("12"))\nprint(read("??"))',
        learn: 'None',
        hint: [
          'The same <code>try</code> and <code>except</code>, inside the function. In the second one: <code>return None</code>',
          'def read(text):\n    try:\n        return int(text)\n    except ValueError:\n        return None\n\nprint(read("12"))\nprint(read("??"))',
        ],
        check: (r: any) =>
          isFunction(r, 'read') ||
          gives(r, 'read("12")', 12) ||
          gives(r, 'read("??")', null) ||
          gives(r, 'read("")', null) ||
          gives(r, 'read("0")', 0) ||
          true,
        onPass() {
          tip(
            '<code>None</code> is not 0. Zero is a signal that is very weak. None means that you heard nothing at all. Ask for it with <code>is None</code>.',
          );
          abel('Can we answer? The big lamp could answer.');
          pip(
            'THE LAMP TAKES ONE HUNDRED. THE LAST PERSON WHO GAVE IT MORE HAD NO EYEBROWS AFTER.',
          );
        },
      },
      {
        goal: 'Make power(level) return the level, but raise a ValueError above 100',
        code: 'def power(level):\n    return level\n\nprint(power(80))',
        learn: 'raise',
        hint: [
          'Check it before the return: <code>if level > 100:</code>, and then <code>raise ValueError("too much")</code>',
          'def power(level):\n    if level > 100:\n        raise ValueError("too much")\n    return level\n\nprint(power(80))',
        ],
        check(r: any) {
          const wrong =
            isFunction(r, 'power') || gives(r, 'power(80)', 80) || gives(r, 'power(100)', 100);
          if (wrong) return wrong;
          const tooMuch = r.ask('power(101)');
          return tooMuch.kind === 'ValueError'
            ? true
            : tooMuch.kind
              ? `${code('power(101)')} should raise a ValueError, and not a ${escapeHtml(tooMuch.kind)}.`
              : `${code('power(101)')} went through, and there go the eyebrows. It should raise a ValueError.`;
        },
        onPass() {
          tip(
            'A function that refuses bad values is better than one that quietly does something strange. The mistake shows up where it was made.',
          );
          say('The lamp warms up. Ten past two. Abel puts his hand on the switch.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      who: {
        options: [
          [
            '"Is somebody there?" Say it into the radio',
            () => {
              state.trust++;
              say('For three seconds the noise stops completely. Then it starts again.');
            },
          ],
          [
            '"It is probably another ship."',
            () => abel('Ships move. This has not moved in three years.'),
          ],
          [
            'Hit the radio',
            () => {
              say('It gets a little better. Nobody knows why this works.');
              pip('PLEASE DO NOT TELL ANYBODY THAT THIS WORKS.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Flash the lamp three times',
            () => {
              state.carry.answered = 1;
              finish('three');
            },
          ],
          [
            'Leave the lamp on, and wait',
            () => {
              state.carry.answered = 1;
              finish('steady');
            },
          ],
          ['Not yet. Find out where it is first', () => finish('wait')],
        ],
      },
    },
    endings: {
      three: [
        'Three',
        'Three flashes. The whole kitchen counts. Then, far out in the east, very small: three flashes. Abel sits down on the floor.',
      ],
      steady: [
        'A light left on',
        'You leave it on, like somebody does for a person who is coming home late. At ten to three, the numbers on the radio go up to the top, and stay there.',
      ],
      wait: [
        'Ten to three',
        'The numbers stop at ten to three, the way they do every night. "One more night," says Abel. "I have waited longer than that."',
      ],
    },
    outro() {
      say(
        'Pip has written every number into a file. On the same disk, there is an old folder that nobody has opened for years.',
      );
      pip('IT IS CALLED "PRIVATE". IT HAS A LOG IN IT. I DID NOT LOOK. I LOOKED A LITTLE.');
    },
  },

  4: {
    name: 'The drawer',
    line: 'Files, modules, and a light that has a place on the map. Work out exactly where it is.',
    look: 'lamplight',
    item: 'map',
    teach: ['open()', '.split()', 'import', 'limit=10', 'file.write()'],
    intro() {
      say('The folder has one file in it: <b>log.txt</b>. Abel nods. You may open it.');
      output(escapeHtml(LOG.trim()));
      abel('The day, the boat, and how many minutes I saw a light.');
      tip(
        '<code>with open("log.txt") as file:</code> opens it, and closes it again when the lines under it are done. A loop gives you one line at a time.',
      );
    },
    steps: [
      {
        goal: 'Print every line of log.txt that is not empty',
        files: { 'log.txt': LOG },
        code: 'with open("log.txt") as file:\n    for line in file:\n        print(line)',
        learn: 'open()',
        hint: [
          'Every line still has an invisible line break at its end, so print makes two. <code>line.strip()</code> takes it off. An empty text counts as False, so you can write <code>if line:</code>',
          'with open("log.txt") as file:\n    for line in file:\n        line = line.strip()\n        if line:\n            print(line)',
        ],
        check: (r: any, again: any) =>
          /\n\n/.test(r.out.trim())
            ? 'There are still empty lines. Take the line break off with <code>.strip()</code>, and skip a line if nothing is left.'
            : prints(r, 'Mon Tern 12\nTue Juniper 9\nWed Gull 4\nThu Juniper 11') ||
              prints(again({}, { files: { 'log.txt': 'a 1\n\n\nb 2' } }), 'a 1\nb 2') ||
              true,
        onPass: () => pip('FOUR NIGHTS. THE NEXT FILE HAS ONE THOUSAND. THE PROGRAM IS THE SAME.'),
      },
      () => word('file'),
      {
        goal: "Add up Juniper's minutes from the file, and print the total",
        files: { 'log.txt': LOG },
        code: 'total = 0\nwith open("log.txt") as file:\n    for line in file:\n        parts = line.split()\n        print(parts)\n\nprint(total)',
        learn: '.split()',
        hint: [
          '<code>split()</code> gives a list: the day, the boat, the minutes. The empty line gives an empty list, so check <code>if len(parts) == 3 and parts[1] == "Juniper":</code>. The minutes are still text.',
          'total = 0\nwith open("log.txt") as file:\n    for line in file:\n        parts = line.split()\n        if len(parts) == 3 and parts[1] == "Juniper":\n            total = total + int(parts[2])\n\nprint(total)',
        ],
        check: (r: any, again: any) =>
          holds(r, 'total', 20) ||
          holds(again({}, { files: { 'log.txt': 'Mon Juniper 5\nTue Tern 9\n' } }), 'total', 5) ||
          (/20\s*$/.test(r.out) ? true : 'Right. Now print the total at the end.'),
        onPass() {
          abel('Now where. I have two numbers. Nine miles to the east, and twelve to the north.');
          say(
            'He draws them on the table with a wet finger: one line across, one line up. You need the long side.',
          );
        },
      },
      {
        goal: 'Print how far it is in a straight line, with the math module',
        set: { east: 9, north: 12 },
        code: 'import math\n\ndistance = east + north\nprint(distance)',
        learn: 'import',
        hint: [
          'It is the square root of <code>east ** 2 + north ** 2</code>. The module has <code>math.sqrt()</code> for that.',
          'import math\n\ndistance = math.sqrt(east ** 2 + north ** 2)\nprint(distance)',
        ],
        check: (r: any, again: any) =>
          r.v('distance') === 21
            ? 'That is the way around the corner. You want the straight line: the square root of both squares together.'
            : holds(r, 'distance', 15) ||
              holds(again({ east: 3, north: 4 }), 'distance', 5) ||
              true,
        onPass() {
          pip('FIFTEEN MILES. THERE IS ONE THING ON THE MAP THAT IS FIFTEEN MILES FROM HERE.');
          say('It puts a finger on it. A tiny drawing of a tower. The lighthouse at <b>Cove</b>.');
          abel('Cove has been empty since before I was born.');
        },
      },
      () => word('module'),
      { choice: 'cove' },
      {
        goal: 'add_night stops with an error. Give it total too, and return the new total',
        code: 'total = 20\n\ndef add_night(minutes):\n    total = total + minutes\n\nadd_night(14)\nprint(total)',
        hint: [
          'The <code>total</code> inside the function is not the one outside. Hand it in as a parameter, and hand the new one back: <code>def add_night(total, minutes):</code>',
          'total = 20\n\ndef add_night(total, minutes):\n    return total + minutes\n\ntotal = add_night(total, 14)\nprint(total)',
        ],
        check: (r: any) =>
          isFunction(r, 'add_night') ||
          gives(r, 'add_night(20, 14)', 34) ||
          gives(r, 'add_night(0, 5)', 5) ||
          (r.v('total') !== 34 &&
            'The function is right. Now keep what it returns: <code>total = add_night(total, 14)</code>') ||
          true,
        onPass: () =>
          pip('IT HAD THE SAME NAME. IT WAS A DIFFERENT BOX. I HAVE HAD THAT WITH SOCKS.'),
      },
      () => word('scope'),
      {
        goal: 'Make can_reach(miles, fuel=20) return True if there is enough fuel',
        code: 'def can_reach(miles):\n    return miles <= 20\n\nprint(can_reach(15))',
        learn: 'limit=10',
        hint: [
          'Put the usual value behind the parameter: <code>def can_reach(miles, fuel=20):</code>, and compare with <code>fuel</code>.',
          'def can_reach(miles, fuel=20):\n    return miles <= fuel\n\nprint(can_reach(15))',
        ],
        check: (r: any) =>
          isFunction(r, 'can_reach') ||
          gives(r, 'can_reach(15)', true) ||
          gives(r, 'can_reach(25)', false) ||
          gives(r, 'can_reach(15, 10)', false) ||
          gives(r, 'can_reach(25, fuel=30)', true) ||
          true,
        onPass: () =>
          abel('The Tern has twenty. She can get there. I am less sure about getting back.'),
      },
      () => word('default value'),
      {
        goal: 'Write this into note.txt, so that nobody forgets: Cove, 15 miles',
        code: 'place = "Cove"\nmiles = 15\n\nprint(place, miles)',
        learn: 'file.write()',
        hint: [
          'Open the file with <code>"w"</code> for writing, and then use <code>file.write(...)</code> with an f-string.',
          'place = "Cove"\nmiles = 15\n\nwith open("note.txt", "w") as file:\n    file.write(f"{place}, {miles} miles")',
        ],
        check: (r: any) =>
          !('note.txt' in r.files)
            ? 'There is no file called <code>note.txt</code> yet. Open it with <code>"w"</code>.'
            : r.files['note.txt'].trim() === 'Cove, 15 miles'
              ? true
              : `The file says <b>${escapeHtml(r.files['note.txt']) || 'nothing'}</b>. It should say: Cove, 15 miles`,
        onPass() {
          tip(
            'Careful: <code>"w"</code> empties a file that is there already. <code>"a"</code> adds to the end.',
          );
          say(
            'The printer in the corner wakes up. Abel takes the note, folds it twice, and puts it in his shirt.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      cove: {
        options: [
          [
            '"Empty places do not have lights."',
            () => {
              state.trust++;
              abel('No. They do not.');
            },
          ],
          [
            '"Could somebody live there?"',
            () => abel('There is a well, and there are birds. If you had to.'),
          ],
          [
            '"Pip, check it again."',
            () => pip('I CHECKED IT AGAIN BEFORE YOU ASKED. AND AFTER. FIFTEEN.'),
          ],
        ],
      },
      end: {
        options: [
          [
            '"We should be sure before we tell anybody."',
            () => {
              state.carry.sure = 1;
              finish('sure');
            },
          ],
          ['"You know who it is, Abel."', () => finish('know')],
          ['Get the Tern ready', () => finish('boat')],
        ],
      },
    },
    endings: {
      sure: [
        'One more check',
        '"Yes," says Abel. "I have been sure before." He gives you the big file: every night, every light, forty years. "Let the numbers say it this time. Not me."',
      ],
      know: [
        'Ten past two',
        '"She was born at ten past two in the morning," says Abel. "We used to light the lamp for her birthday." Pip turns its screen down, so that it is not so bright in the room.',
      ],
      boat: [
        'A full tank',
        'You fill the tank, and put three blankets in the boat, and then a fourth. When you come back, Abel is still at the table, with one hand on the big file. "First this," he says.',
      ],
    },
    outro: () =>
      say(
        'The big file is broken in a hundred places. It needs a real program: one that reads, skips, counts, and writes it all down.',
      ),
  },

  5: {
    name: 'One good program',
    line: 'The project: put everything together in one real program, piece by piece, and find out who is at Cove.',
    look: 'lamplight',
    item: 'light',
    teach: ['.split()', 'try / except', '.get()', '[x for x in list]', 'assert', 'open()'],
    intro() {
      say('Midnight. The file is called <b>nights.txt</b>. This is a small piece of it:');
      output(escapeHtml(NIGHTS.trim()));
      pip('SEMICOLONS. QUESTION MARKS. AN EMPTY LINE. FRIDAY GAVE UP IN THE MIDDLE.');
      tip(
        'Do not write one big program. Write the smallest useful piece, and see that it works. Then write the next one.',
      );
    },
    steps: [
      {
        goal: 'Make parse(line) return the boat and minutes in a dictionary, or None',
        code: 'def parse(line):\n    parts = line.strip().split(";")\n    return {"boat": parts[1], "minutes": int(parts[2])}\n\nprint(parse("Mon;Juniper;14"))\nprint(parse("Wed;Juniper;??"))',
        hint: [
          'Two things can be wrong: there are not three parts, or the last one is not a number. Return <code>None</code> for the first with an <code>if</code>, and for the second with <code>try</code> and <code>except</code>.',
          `${PARSE}\nprint(parse("Mon;Juniper;14"))\nprint(parse("Wed;Juniper;??"))`,
        ],
        check: (r: any) =>
          isFunction(r, 'parse') ||
          gives(r, 'parse("Mon;Juniper;14")', { boat: 'Juniper', minutes: 14 }) ||
          gives(r, 'parse("Wed;Juniper;??")', null) ||
          gives(r, 'parse("Fri;Gull")', null) ||
          gives(r, 'parse("")', null) ||
          true,
        onPass: () => pip('GOOD LINES IN. BAD LINES OUT. NO SHOUTING.'),
      },
      () => word('decomposition'),
      {
        goal: 'Prove that parse works: add two more asserts, for a bad line and an empty one',
        code: `${PARSE}\nassert parse("Mon;Juniper;14") == {"boat": "Juniper", "minutes": 14}\n\nprint("all good")`,
        learn: 'assert',
        hint: [
          'An <code>assert</code> is a sentence that has to be true. <code>parse("Fri;Gull")</code> should be nothing, so: <code>assert parse("Fri;Gull") is None</code>',
          `${PARSE}\nassert parse("Mon;Juniper;14") == {"boat": "Juniper", "minutes": 14}\nassert parse("Fri;Gull") is None\nassert parse("") is None\n\nprint("all good")`,
        ],
        check(r: any) {
          const tests = r.src
            .split('\n')
            .filter((line: string) => /^\s*assert\b.*parse\(/.test(line));
          if (tests.length < 3)
            return `There ${tests.length === 1 ? 'is one test' : `are ${tests.length} tests`} now. Add ${3 - tests.length} more, each on a line of its own.`;
          return tests.filter((line: string) => /None/.test(line)).length >= 2
            ? true
            : 'Both new tests should be about lines that are no good, so the answer should be <code>None</code>.';
        },
        onPass: () => pip('ALL GOOD. IF I BREAK IT LATER, IT WILL TELL ME. I WILL BREAK IT LATER.'),
      },
      () => word('test'),
      {
        goal: 'Make read_log(name) return a list with every good record in the file',
        files: { 'nights.txt': NIGHTS },
        code: `${PARSE}\ndef read_log(name):\n    records = []\n\n    return records\n\nprint(read_log("nights.txt"))`,
        hint: [
          'Open the file, go through its lines, and give each line to <code>parse</code>. Only add it if it <code>is not None</code>.',
          `${PARSE}${READ}\nprint(read_log("nights.txt"))`,
        ],
        check(r: any, again: any) {
          const small = again({}, { files: { 'nights.txt': 'a;X;1\nbad\nb;Y;2\n' } });
          return (
            isFunction(r, 'read_log') ||
            gives(small, 'read_log("nights.txt")', [
              { boat: 'X', minutes: 1 },
              { boat: 'Y', minutes: 2 },
            ]) ||
            true
          );
        },
        onPass() {
          say(
            'Four good nights in the small piece. Then Pip gives it the whole file. The fan in the old computer starts to sing.',
          );
          pip('FOURTEEN THOUSAND RECORDS. ELEVEN HUNDRED BAD LINES. IT DID NOT FALL OVER ONCE.');
        },
      },
      { choice: 'night' },
      {
        goal: 'Make long, a list with only the boats that stayed 10 minutes or more',
        set: {
          records: [
            { boat: 'Juniper', minutes: 14 },
            { boat: 'Tern', minutes: 3 },
            { boat: 'Juniper', minutes: 11 },
          ],
        },
        code: 'long = [record["boat"] for record in records]\nprint(long)',
        learn: '[x for x in list]',
        hint: [
          'This is a loop in one line. You can put a condition at the end of it: <code>if record["minutes"] >= 10</code>',
          'long = [record["boat"] for record in records if record["minutes"] >= 10]\nprint(long)',
        ],
        check: (r: any, again: any) =>
          holds(r, 'long', ['Juniper', 'Juniper']) ||
          holds(
            again({
              records: [
                { boat: 'A', minutes: 10 },
                { boat: 'B', minutes: 9 },
              ],
            }),
            'long',
            ['A'],
          ) ||
          true,
        onPass: () => abel('Every one of them. Every long light is hers.'),
      },
      {
        goal: 'Make totals(records) return the minutes of each boat, added up',
        code: 'def totals(records):\n    result = {}\n\n    return result\n\nprint(totals([{"boat": "Tern", "minutes": 3}, {"boat": "Tern", "minutes": 6}]))',
        hint: [
          'It is the counting pattern, but you add the minutes and not 1: <code>result[boat] = result.get(boat, 0) + record["minutes"]</code>',
          `${TOTALS.trim()}\n\nprint(totals([{"boat": "Tern", "minutes": 3}, {"boat": "Tern", "minutes": 6}]))`,
        ],
        check: (r: any) =>
          isFunction(r, 'totals') ||
          gives(
            r,
            'totals([{"boat": "A", "minutes": 3}, {"boat": "B", "minutes": 1}, {"boat": "A", "minutes": 6}])',
            {
              A: 9,
              B: 1,
            },
          ) ||
          gives(r, 'totals([])', {}) ||
          true,
        onPass: () => pip('ALL THE PIECES WORK. NOW WE PUT THEM IN A ROW.'),
      },
      {
        goal: 'The whole program: write one line for each boat into report.txt, like Juniper: 25',
        files: { 'nights.txt': NIGHTS },
        code: `${PARSE}${READ}${TOTALS}\n# the main program\nresult = totals(read_log("nights.txt"))\nprint(result)`,
        hint: [
          'The functions are ready. At the bottom, open <code>"report.txt"</code> with <code>"w"</code>, go through <code>result.items()</code>, and write <code>f"{boat}: {minutes}\\n"</code> each time.',
          `${PARSE}${READ}${TOTALS}\n# the main program\nresult = totals(read_log("nights.txt"))\nwith open("report.txt", "w") as file:\n    for boat, minutes in result.items():\n        file.write(f"{boat}: {minutes}\\n")`,
        ],
        check(r: any, again: any) {
          const lines = (x: any) =>
            (x.files['report.txt'] || '').trim().split('\n').sort().join('\n');
          if (!('report.txt' in r.files))
            return 'There is no <code>report.txt</code> yet. Open it with <code>"w"</code>.';
          if (lines(r) !== 'Juniper: 25\nTern: 9')
            return `The report should have these lines: Juniper: 25, and Tern: 9. It says: <b>${escapeHtml(lines(r)).replace(/\n/g, ', ') || 'nothing'}</b>`;
          return lines(again({}, { files: { 'nights.txt': 'a;X;1\nb;X;2' } })) === 'X: 3'
            ? true
            : 'That is right for this file, but not for another one. Let the program work it out.';
        },
        onPass() {
          say('The printer prints one page. Abel reads it standing up.');
          output('Tern: 402\nGull: 77\nHeron: 31\nJuniper: 13244');
          abel(
            'Thirteen thousand minutes. She did that every night. And I was looking in the wrong place.',
          );
          say('Ten past two. In the east, a light goes on.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      night: {
        options: [
          [
            'Make coffee for everybody',
            () => {
              state.trust++;
              pip('I DO NOT DRINK COFFEE. I WILL HOLD ONE.');
            },
          ],
          ['Tell Abel to go to bed', () => abel('You can tell me that. It is a free coast.')],
          [
            'Look out of the window, to the east',
            () => {
              state.trust++;
              say(
                'Nothing yet. It is only half past one. When you turn around, Abel is looking too.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Take the Tern, all three of you, now', () => finish('go')],
          ['Answer first. Let her know that you are coming', () => finish('answer')],
          ['Let Abel go alone', () => finish('alone')],
        ],
      },
    },
    endings: {
      go: [
        'Fifteen miles',
        'You go in the dark, with Pip in the front, shining. Halfway there, the light in the east starts to blink, very fast, like somebody who is jumping up and down. "You are LATE," shouts a voice across the water. "Dinner was THREE YEARS AGO."',
      ],
      answer: [
        'A long and two short',
        () =>
          `Abel does it himself. One long, two short. It is not in any book. ${state.carry.answered ? 'It is the answer to every night that you answered without knowing who it was.' : 'You never answered before, so for a moment the light in the east goes out completely.'} Then it comes back: one long, two short. "That is how I used to say good night to her," says Abel, and goes to get his coat.`,
      ],
      alone: [
        'The small boat',
        'You stand at the bottom of the steps and watch the Tern get smaller. Pip counts the miles. At ten to three, the light in the east does not go out as it always does. It stays on.',
      ],
    },
    outro() {
      cove("hello? is this thing on? who fixed my dad's radio?");
      say(
        'The Juniper broke on the rocks at Cove. Wren had a well, birds, a lamp, and a radio that could only send noise. So she sent noise.',
        '<b>The end of part 2.</b> You wrote a program that reads a broken file, does not fall over, and finds the one thing that matters. That is what programmers do all day.',
      );
      pip('THERE ARE THIRTY LIGHTHOUSES WITH NOBODY IN THEM. I HAVE HAD AN IDEA.');
    },
  },
};
