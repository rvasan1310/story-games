/**
 * Pip and the Storm: the story.
 *
 * Each task runs the player's code and then checks it. `situations` tries the code with several
 * different values, so an answer has to work and not just look right.
 */
import { escapeHtml } from '../../engine/dom';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { showValue } from './values';
import { state } from '../../engine/state';
import {
  changeMeter,
  checkpoint,
  chip,
  learn,
  output,
  print,
  say,
  speaker,
  tip,
  word,
} from '../../engine/print';

const pip = speaker('PIP'),
  me = () => escapeHtml(state.carry.pname || 'friend');
export const errorTips: Record<string, string> = {
  NameError:
    'Python does not know that name. Check the spelling, and remember that capital letters count. Words that are text need quotes.',
  TypeError: 'Two things here do not fit together. Often it is text mixed with a number.',
  IndentationError:
    'Lines inside an <code>if</code>, a loop or a function need four spaces at the start.',
  SyntaxError: 'Python could not read that line. Look for a missing quote, bracket or colon.',
  Stopped:
    'The loop never ended, so Pip pulled the plug. Something inside the loop has to change, or it runs forever.',
  IndexError: 'That position is not in the list. The first item is number 0.',
  AttributeError:
    'There is nothing with that name after the dot. Check the spelling, or give it a value first.',
  KeyError: 'That name is not in the dictionary.',
  EOFError: 'There are more questions than answers. This task only has as many answers as it said.',
  FileNotFoundError:
    'There is no file with that name. Check the spelling, and the part after the dot.',
  RecursionError:
    'The function called itself again and again, and nothing told it to stop. It needs a way out, before it calls itself.',
  ModuleNotFoundError:
    'In this story, the shelf only has <code>math</code> and <code>random</code>.',
  ZeroDivisionError: 'Nothing can be divided by zero.',
};
/* try the code against several situations, so it has to work and not just look right */
const situations =
  (...T) =>
  (r, again) => {
    for (const [v, w] of T) {
      const q = again(v),
        got = q.out.trim();
      if (q.err) return `When ${desc(v)}, it stops with an error: ${escapeHtml(q.err.m)}`;
      if (got !== w)
        return `When ${desc(v)}, it should print <b>${w ? escapeHtml(w).replace(/\n/g, ', ') : 'nothing'}</b>, but it printed <b>${got ? escapeHtml(got.slice(0, 80)).replace(/\n/g, ', ') : 'nothing'}</b>.`;
    }
    return true;
  };
const desc = (v) =>
  Object.entries(v)
    .map(([k, x]) => `<code>${k}</code> is <code>${escapeHtml(showValue(x))}</code>`)
    .join(' and ');
const calls =
  (fn, ...T) =>
  (r) => {
    if (r.t(fn) !== 'function')
      return `Pip looks for a function called <code>${fn}</code> and cannot find it.`;
    for (const [a, w] of T) {
      const q = r.call(fn, ...a);
      if (q.err)
        return `<code>${fn}(${escapeHtml(a.map(showValue).join(', '))})</code> stops with an error: ${escapeHtml(q.err)}`;
      if (JSON.stringify(q.v) !== JSON.stringify(w))
        return `<code>${fn}(${escapeHtml(a.map(showValue).join(', '))})</code> should give back <b>${escapeHtml(showValue(w))}</b>, but it gave <b>${q.v === null ? 'nothing' : escapeHtml(showValue(q.v))}</b>.${q.v === null && q.out ? ' You printed it. Use <code>return</code> to hand it back.' : ''}`;
    }
    return true;
  };
export const glossary: Record<string, string> = {
  'print()': 'shows words or numbers on the screen',
  'name = value': 'remembers something under a name',
  '+': 'adds numbers, or joins two pieces of text',
  'f"..."': 'puts values inside a sentence',
  'type()': 'tells you what kind of value it is',
  'int() and str()': 'turn text into a number, and a number into text',
  if: 'runs code only when something is true',
  else: 'what to do otherwise',
  elif: 'checks a second condition',
  'and / not': 'combines or flips conditions',
  for: 'repeats once for each item',
  'range()': 'counts: range(3) gives 0, 1, 2',
  '[list]': 'keeps many things in order',
  while: 'repeats as long as something is true',
  def: 'teaches Python a new command',
  return: 'hands an answer back',
  '{"key": value}': 'looks things up by name',
  '.append()': 'adds an item to the end of a list',
};
export const chapters: Record<number, Chapter> = {
  1: {
    name: 'First words',
    line: 'A storm, a dark lighthouse and a robot that only understands Python. Teach it to talk.',
    look: 'rust',
    room: 'shore',
    teach: ['print()', 'name = value', '+', 'f"..."', 'type()', 'int() and str()'],
    intro() {
      say(
        'The storm throws you onto the rocks. Above you, a lighthouse. Its light is out.',
        'A rusty robot sits in the doorway. Its face is a screen, and on the screen one line is blinking:',
      );
      output('>>> say something');
      tip(
        'The robot reads a language called Python. <code>print()</code> makes it say whatever is between the quotes.',
      );
    },
    steps: [
      {
        goal: 'Say something to the robot',
        code: 'print("")',
        learn: 'print()',
        hint: ['Type any words between the two quotes, then press Run.', 'print("hello")'],
        check: (r) =>
          r.out.trim() ? true : 'It ran, but there was nothing between the quotes to say.',
        onPass(r) {
          pip(
            `${escapeHtml(r.out.trim().split('\n')[0].slice(0, 60).toUpperCase())}. ...OH. A VOICE. I HAVE NOT HEARD A VOICE IN 1,204 DAYS.`,
          );
          say('It stands up. Something falls off. It picks the something up and puts it back.');
          pip('I AM PIP. WHY ARE YOU HERE?');
        },
      },
      () => word('program'),
      { choice: 'one' },
      () => pip('PEOPLE HAVE NAMES. NAMES ARE GOOD. A NAME IS HOW YOU KEEP SOMETHING.'),
      {
        goal: 'Tell Pip your name',
        code: 'name = ""\nprint(name)',
        learn: 'name = value',
        hint: [
          'Put your name (or any name) between the quotes on line 1. The equals sign stores it.',
          'name = "Sam"\nprint(name)',
        ],
        check: (r) =>
          typeof r.v('name') !== 'string' || !r.v('name').trim()
            ? '<code>name</code> is still empty. Put some text between its quotes.'
            : r.out.includes(r.v('name'))
              ? true
              : 'Pip stored it, but did not say it. Keep <code>print(name)</code>, with no quotes around <code>name</code>.',
        onPass(r) {
          state.carry.pname = r.v('name').trim().slice(0, 20);
          pip(`${me().toUpperCase()}. STORED. I WILL NOT DROP IT.`);
          say(
            'Far out in the dark, a horn. A ferry, heading this way. It cannot see the rocks, because there is no light.',
          );
          pip(
            'THE BIG LAMP NEEDS POWER. I HAVE SOME. THE ROOF PANEL HAS SOME. IS IT ENOUGH? I CANNOT ADD. I LOST THAT PART.',
          );
        },
      },
      () => word('variable', 'string'),
      {
        goal: 'Add up the power',
        set: { battery: 12, solar: 30 },
        code: 'total = 0\nprint(total)',
        learn: '+',
        hint: [
          'Replace the 0 with the two names, joined by a plus sign.',
          'total = battery + solar\nprint(total)',
        ],
        check: (r, again) =>
          r.v('total') !== 42
            ? '<code>total</code> should be battery and solar added together.'
            : again({ battery: 5, solar: 6 }).v('total') !== 11
              ? 'Right answer, but you typed the number yourself. Use the names, so it still works when the power changes.'
              : r.out.includes('42')
                ? true
                : 'Now print <code>total</code> so Pip can see it.',
        onPass() {
          pip('42. THE LAMP NEEDS 40. IT IS ENOUGH. BARELY. I LIKE BARELY.');
          say('Pip tries to show its charge on its own chest screen. The screen fills with red.');
        },
      },
      () => word('integer'),
      {
        goal: "Fix Pip's broken screen",
        set: { charge: 42 },
        code: 'print("Battery: " + charge)',
        learn: 'f"..."',
        hint: [
          'Press Run and read the error. Text and numbers cannot be joined with a plus. Put an <code>f</code> before the quotes, and the name in curly brackets.',
          'print(f"Battery: {charge}")',
        ],
        check: situations([{ charge: 42 }, 'Battery: 42'], [{ charge: 7 }, 'Battery: 7']),
        onPass() {
          pip('BATTERY: 42. I CAN SEE MYSELF AGAIN. THAT IS A STRANGE THING TO HAVE MISSED.');
          say(
            "The horn sounds again. Closer. The lamp is at the top of the tower, five floors up, and Pip's left wheel is bent.",
          );
        },
      },
      () =>
        pip(
          'BEFORE WE GO. THERE IS ONE MORE PANEL, ON THE SHED. IT SAYS 8. I TRIED TO ADD IT. I BROKE.',
        ),
      {
        goal: 'Add the power from the shed to the total',
        set: { total: 42, shed: '8' },
        code: '# the shed sends its number as text\nprint(type(shed))\n\ntotal = total + shed\nprint(total)',
        learn: ['type()', 'int() and str()'],
        hint: [
          'Look at the quotes: <code>"8"</code> is text, and Python will not add text to a number. <code>int(shed)</code> turns it into a number.',
          '# the shed sends its number as text\ntotal = total + int(shed)\nprint(total)',
        ],
        check: (r, again) =>
          r.v('total') === 50
            ? again({ total: 10, shed: '5' }).v('total') === 15
              ? r.out.includes('50')
                ? true
                : 'Right. Now print <code>total</code>, so that Pip can see it.'
              : 'Right answer, but only for this 8. Use <code>int(shed)</code>, so that it works for every number.'
            : r.v('total') === '428'
              ? 'That is 42 and 8 glued together, because both are text now. Turn <code>shed</code> into a number instead.'
              : 'The total should be 42 and 8 added together.',
        onPass() {
          pip('IT LOOKED LIKE AN EIGHT. IT WAS ONLY A PICTURE OF AN EIGHT.');
        },
      },
      () => word('data type', 'comment'),
      { choice: 'two' },
    ],
    choices: {
      one: {
        options: [
          [
            '"I came to help."',
            () => {
              state.trust++;
              pip('YOU ARRIVED UPSIDE DOWN IN A WAVE. BUT I ACCEPT.');
            },
          ],
          [
            '"I am lost."',
            () => {
              pip('THEN WE ARE BOTH LOST. THAT IS LESS LOST.');
            },
          ],
          [
            '"I am your new boss."',
            () => {
              state.trust--;
              pip('MY LAST BOSS LEFT IN A BOAT.');
            },
          ],
        ],
      },
      two: {
        options: [
          [
            'Carry Pip up the stairs',
            () => {
              state.trust++;
              changeMeter(-6);
              finish('carried');
            },
          ],
          [
            'Fix the wheel first, even if it takes time',
            () => {
              state.trust++;
              finish('wheel');
            },
          ],
          [
            'Take its battery and go up alone',
            () => {
              state.trust -= 2;
              state.carry.cold = 1;
              finish('alone');
            },
          ],
        ],
      },
    },
    endings: {
      carried: [
        'Heavier than it looks',
        'You lift. It is like carrying an oven that says thank you. Halfway up the first flight, Pip rests its screen on your shoulder.',
      ],
      wheel: [
        'One bent wheel',
        'You hammer the wheel straight with a rock. It takes ten minutes that you do not have. Pip rolls in a perfect circle, twice, just because it can.',
      ],
      alone: [
        'Something in your bag',
        'Pip does not argue when you unplug it. That is the worst part. Two floors up, the battery in your bag says, very quietly: "HELLO?"',
      ],
    },
  },
  2: {
    name: 'Which way up',
    line: 'Doors, wind and rising water. Teach Pip to make decisions on its own.',
    look: 'rust',
    room: 'hall',
    teach: ['if', 'else', 'elif', 'and / not'],
    intro() {
      say(
        state.carry.cold
          ? 'You go back down. You tell yourself it is because the battery is useless without the robot. You plug it in again.'
          : 'The first floor of the lighthouse. Water is coming in under the door.',
      );
      pip(
        state.carry.cold
          ? 'YOU CAME BACK. I HAD ALREADY FORGIVEN YOU. IT TOOK 0.2 SECONDS.'
          : `${me().toUpperCase()}, I KEEP WALKING INTO DANGER. NOBODY TAUGHT ME WHEN TO STOP.`,
      );
      tip(
        '<code>if</code> runs the lines under it only when something is true. Those lines need four spaces in front.',
      );
    },
    steps: [
      {
        goal: 'Print "stay inside" only when wind is over 60',
        set: { wind: 80 },
        code: 'if wind > 0:\n    print("stay inside")',
        learn: 'if',
        hint: [
          'Right now it warns about every breeze. Change the number after the <code>></code> sign.',
          'if wind > 60:\n    print("stay inside")',
        ],
        check: situations([{ wind: 80 }, 'stay inside'], [{ wind: 20 }, ''], [{ wind: 60 }, '']),
        onPass() {
          pip('WIND 80. STAY INSIDE. OH, THAT IS MUCH BETTER THAN FALLING OFF.');
          say(
            'A steel door blocks the stairs. It has a slot for a password, and it tells you nothing when you get it wrong.',
          );
        },
      },
      () => word('condition'),
      {
        goal: 'Print "open" if word is LAMP, otherwise "locked"',
        set: { word: 'LAMP' },
        code: 'if word == "LAMP":\n    print("open")',
        learn: 'else',
        hint: [
          'Add <code>else:</code> at the left edge, then an indented <code>print</code> under it.',
          'if word == "LAMP":\n    print("open")\nelse:\n    print("locked")',
        ],
        check: situations(
          [{ word: 'LAMP' }, 'open'],
          [{ word: 'FISH' }, 'locked'],
          [{ word: 'lamp' }, 'locked'],
        ),
        onPass() {
          pip('OPEN. TWO EQUALS SIGNS TO ASK. ONE TO TELL. I WILL REMEMBER.');
          say(
            'Behind the door, the stairs go down as well as up. The water below is black, and it is climbing.',
          );
        },
      },
      () => word('comparison operator'),
      {
        goal: 'Under 3 is "safe", under 7 is "careful", the rest is "danger"',
        set: { water: 5 },
        code: 'if water < 3:\n    print("safe")\nelse:\n    print("danger")',
        learn: 'elif',
        hint: [
          'Put an <code>elif</code> between the two parts. It means "otherwise, if...".',
          'if water < 3:\n    print("safe")\nelif water < 7:\n    print("careful")\nelse:\n    print("danger")',
        ],
        check: situations(
          [{ water: 1 }, 'safe'],
          [{ water: 3 }, 'careful'],
          [{ water: 6 }, 'careful'],
          [{ water: 7 }, 'danger'],
          [{ water: 12 }, 'danger'],
        ),
        onPass() {
          pip('CAREFUL. WE ARE AT CAREFUL.');
          say(
            'A radio on the wall hisses. "...this is the ferry <b>Marigold</b>... two hundred and twelve on board... is anybody at the light?"',
          );
        },
      },
      { choice: 'one' },
      () => {
        say(
          'One more machine: an old generator. It must never start without fuel, and never while the floor is flooded.',
        );
      },
      {
        goal: 'Print "start" if there is fuel and no flood, or "wait"',
        set: { fuel: 8, flooded: false },
        code: 'if fuel > 0:\n    print("start")\nelse:\n    print("wait")',
        learn: 'and / not',
        hint: [
          'Both things must be right. Join them with <code>and</code>, and use <code>not</code> to flip <code>flooded</code>.',
          'if fuel > 0 and not flooded:\n    print("start")\nelse:\n    print("wait")',
        ],
        check: situations(
          [{ fuel: 8, flooded: false }, 'start'],
          [{ fuel: 8, flooded: true }, 'wait'],
          [{ fuel: 0, flooded: false }, 'wait'],
          [{ fuel: 0, flooded: true }, 'wait'],
        ),
        onPass() {
          say(
            'The generator coughs, spits and catches. Lights come on up the stairwell, one by one.',
          );
          pip('I DECIDED THAT. DID YOU SEE? THAT WAS ME DECIDING.');
        },
      },
      () => word('boolean'),
      { choice: 'two' },
    ],
    choices: {
      one: {
        options: [
          [
            '"Yes. The light is out. Turn away from the rocks!"',
            () => {
              state.carry.warned = 1;
              state.trust++;
              say(
                '"Turning," says the voice. "But the engine is weak, and the wind wants us." You have bought some time.',
              );
            },
          ],
          [
            '"Yes. The light will be on in ten minutes."',
            () => {
              state.trust--;
              say('"Thank God," says the voice. "Then we will hold our course."');
              pip('WE DO NOT KNOW THAT. WHY DID WE SAY THAT?');
            },
          ],
          [
            'Say nothing. You might be wrong.',
            () => {
              pip('THEY ASKED A QUESTION. IT IS STILL IN THE ROOM.');
            },
          ],
        ],
      },
      two: {
        options: [
          ['Take the stairs. Slow, but they will not break.', () => finish('stairs')],
          [
            'Take the old lift. It is right there.',
            () => {
              changeMeter(-8);
              finish('lift');
            },
          ],
          [
            'Let Pip decide',
            () => {
              state.trust++;
              finish('pip');
            },
          ],
        ],
      },
    },
    endings: {
      stairs: [
        'Two hundred steps',
        'Pip counts every step out loud and gets one of them wrong. You do not mention it. Below you, the water reaches the radio, and the hissing stops.',
      ],
      lift: [
        'Between floors',
        'The lift climbs three floors, thinks about it and stops. You climb out through the roof with a robot under one arm. You will not be telling anyone about this.',
      ],
      pip: [
        'The first decision',
        'Pip looks at the lift. It looks at the stairs. "IF LIFT IS OLDER THAN PIP," it says, "TAKE STAIRS." Behind you, the lift cable snaps.',
      ],
    },
  },
  3: {
    name: 'Again and again',
    line: 'Signals, broken rungs and a slow charge. Teach Pip to repeat itself without repeating yourself.',
    look: 'rust',
    room: 'stairs',
    teach: ['for', 'range()', '[list]', 'while'],
    intro() {
      say(
        'Third floor. The stairs end here. From now on it is ladders.',
        'Through a slit in the wall you can see the ferry, small and full of yellow windows.',
      );
      pip('WE COULD FLASH MY FACE AT THEM. THREE FLASHES MEANS DANGER. I CAN DO ONE.');
      tip(
        'A <code>for</code> loop repeats the lines under it. <code>range(3)</code> means three times.',
      );
    },
    steps: [
      {
        goal: 'Print "flash" three times with a loop',
        code: 'print("flash")',
        learn: ['for', 'range()'],
        hint: [
          'Write <code>for i in range(3):</code> on its own line, and indent the <code>print</code> under it.',
          'for i in range(3):\n    print("flash")',
        ],
        check: (r) =>
          r.out.trim() !== 'flash\nflash\nflash'
            ? 'The ferry needs to see exactly three flashes.'
            : /\b(for|while)\b/.test(r.src)
              ? true
              : 'That works, but you typed it three times. What if it were three hundred? Use a <code>for</code> loop.',
        onPass() {
          pip('FLASH. FLASH. FLASH.');
          say('A long pause. Then, from the ferry, three flashes back. They saw you.');
          pip(`${me().toUpperCase()}. THEY SAW US.`);
          say('The ladder is next. Pip scans each rung and puts them in a list.');
        },
      },
      () => word('loop'),
      {
        goal: 'Print every rung in the list',
        set: { rungs: ['ok', 'ok', 'broken', 'ok'] },
        code: 'print(rungs)',
        learn: '[list]',
        hint: [
          'Loop over the list itself. Each time round, <code>rung</code> becomes the next item.',
          'for rung in rungs:\n    print(rung)',
        ],
        check: situations(
          [{ rungs: ['ok', 'ok', 'broken', 'ok'] }, 'ok\nok\nbroken\nok'],
          [{ rungs: ['broken'] }, 'broken'],
        ),
        onPass() {
          pip('OK. OK. BROKEN. OK. ONE IS BAD. BUT THERE ARE FOUR MORE LADDERS, AND I GET BORED.');
        },
      },
      () => word('list'),
      {
        goal: 'Count the broken rungs and print the number',
        set: { rungs: ['ok', 'broken', 'ok', 'broken', 'broken'] },
        code: 'count = 0\nfor rung in rungs:\n    count = count + 1\nprint(count)',
        learn: 'for',
        hint: [
          'This counts every rung. Put an <code>if</code> inside the loop, so it only counts when <code>rung == "broken"</code>.',
          'count = 0\nfor rung in rungs:\n    if rung == "broken":\n        count = count + 1\nprint(count)',
        ],
        check: situations(
          [{ rungs: ['ok', 'broken', 'ok', 'broken', 'broken'] }, '3'],
          [{ rungs: ['ok'] }, '0'],
          [{ rungs: ['broken', 'broken'] }, '2'],
        ),
        onPass() {
          pip('THREE BROKEN. WE STEP OVER THEM. I DO NOT HAVE KNEES. YOU WILL HELP.');
          say("At the top of the ladder, Pip's face goes grey.");
        },
      },
      () => word('counter'),
      { choice: 'one' },
      () =>
        say(
          'There is a socket by the window. It gives ten percent at a time, and Pip has to know when to stop.',
        ),
      {
        goal: 'Charge by 10 until charge is at least 50, then print it',
        set: { charge: 5 },
        code: 'charge = charge + 10\nprint(charge)',
        learn: 'while',
        hint: [
          '<code>while charge < 50:</code> repeats for as long as that is true. Indent the charging line under it, but not the <code>print</code>.',
          'while charge < 50:\n    charge = charge + 10\nprint(charge)',
        ],
        check: situations([{ charge: 5 }, '55'], [{ charge: 40 }, '50'], [{ charge: 80 }, '80']),
        onPass() {
          changeMeter(12);
          pip('FIFTY-FIVE. I STOPPED BY MYSELF. MY LAST BOSS SAID I NEVER KNEW WHEN TO STOP.');
        },
      },
      () => word('infinite loop'),
      { choice: 'two' },
    ],
    choices: {
      one: {
        options: [
          [
            '"Stay with me, Pip. Say something."',
            () => {
              state.trust++;
              pip('SOMETHING.');
              say('It is a joke. It is, you realise, its first.');
            },
          ],
          [
            'Shake it',
            () => {
              state.trust--;
              pip('THAT IS NOT HOW I WORK. THAT IS NOT HOW ANYTHING WORKS.');
            },
          ],
          [
            'Look for a power socket',
            () => {
              pip('YES. GOOD. THAT.');
            },
          ],
        ],
      },
      two: {
        options: [
          [
            'Wait and charge Pip to 100',
            () => {
              state.trust++;
              changeMeter(15);
              state.carry.slow = 1;
              finish('full');
            },
          ],
          ['Go now. The ferry is drifting closer.', () => finish('now')],
          [
            'Ask Pip about its last boss',
            () => {
              state.trust++;
              finish('boss');
            },
          ],
        ],
      },
    },
    endings: {
      full: [
        'One hundred percent',
        'You wait. The rain counts the seconds for you. Pip hums a song with only two notes in it, and by the end you know both of them.',
      ],
      now: [
        'Fifty-five is enough',
        "You climb. Pip's wheels squeak against every rung. Out in the dark, the yellow windows are bigger than they were.",
      ],
      boss: [
        'The keeper',
        '"HE SAID HE WOULD GET HELP," says Pip. "HE TOOK THE BOAT IN A STORM LIKE THIS ONE. I KEPT THE LIGHT ON FOR HIM FOR A YEAR. THEN IT BROKE, AND I COULD NOT FIX IT."',
      ],
    },
  },
  4: {
    name: 'Teach it a trick',
    line: 'There is not enough time to explain everything twice. Teach Pip new commands of its own.',
    look: 'rust',
    room: 'workshop',
    teach: ['def', 'return', 'for', 'if'],
    intro() {
      say(
        "Fourth floor: the keeper's workshop. Tools on hooks, a cold cup, a calendar that stops in March.",
      );
      pip(
        'THERE IS ONE FLOOR LEFT AND A LOT TO DO. YOU KEEP TELLING ME THE SAME THINGS. TELL ME ONCE.',
      );
      tip(
        '<code>def</code> teaches Pip a new command, called a function. The lines under it only run when you <b>call</b> it by name, with brackets.',
      );
    },
    steps: [
      {
        goal: 'Make a function called wave that prints "hello", then call it',
        code: 'def wave():\n    print("hello")\n',
        learn: 'def',
        hint: [
          'Pip knows how to wave now, but nobody has asked it to. Add <code>wave()</code> on a new line, at the left edge.',
          'def wave():\n    print("hello")\n\nwave()',
        ],
        check: (r) =>
          r.t('wave') !== 'function'
            ? 'Pip looks for a function called <code>wave</code> and cannot find it.'
            : r.out.trim() === 'hello'
              ? true
              : r.out
                ? 'It should say <b>hello</b> once.'
                : 'Pip learned it, but nothing happened. Defining is not doing. Call it with <code>wave()</code> at the left edge.',
        onPass() {
          say('One arm goes up. It waves at you. Then it keeps the arm up, looking at it.');
          pip('THAT ONE IS MINE NOW.');
        },
      },
      () => word('function'),
      {
        goal: 'Make double(n) give back twice its number',
        code: 'def double(n):\n    print(n)\n\nprint(double(20))',
        learn: 'return',
        hint: [
          'A function hands back its answer with <code>return</code>. Printing only shows it.',
          'def double(n):\n    return n * 2\n\nprint(double(20))',
        ],
        check: calls('double', [[20], 40], [[3], 6], [[0], 0]),
        onPass() {
          pip('THE LENS DOUBLES THE LIGHT. NOW I CAN KNOW HOW MUCH. I DO NOT HAVE TO ASK.');
          say(
            'From the workshop window you can see the rocks, and the ferry, and the space between them.',
          );
        },
      },
      () => word('parameter and argument', 'return value'),
      {
        goal: 'Make is_safe(distance) return True when distance is over 100',
        code: 'def is_safe(distance):\n    return True\n\nprint(is_safe(250))\nprint(is_safe(40))',
        learn: 'return',
        hint: [
          'A comparison is already True or False, so you can return it directly.',
          'def is_safe(distance):\n    return distance > 100',
        ],
        check: calls('is_safe', [[250], true], [[40], false], [[100], false], [[101], true]),
        onPass() {
          pip('FERRY MARIGOLD: 180. SAFE. FERRY MARIGOLD: 170. SAFE. FERRY MARIGOLD: 160.');
          say('You wish it would stop reading them out.');
        },
      },
      { choice: 'one' },
      {
        goal: 'Make loud(names) return a list with every name in capitals',
        code: 'def loud(names):\n    result = []\n    for name in names:\n        result.append(name)\n    return result\n\nprint(loud(["pip", "marigold"]))',
        learn: '.append()',
        hint: [
          '<code>.upper()</code> turns text into capitals. Use it on <code>name</code> inside the <code>append</code> brackets.',
          'def loud(names):\n    result = []\n    for name in names:\n        result.append(name.upper())\n    return result',
        ],
        check: calls(
          'loud',
          [[['pip', 'marigold']], ['PIP', 'MARIGOLD']],
          [[[]], []],
          [[['a']], ['A']],
        ),
        onPass() {
          pip('SO THAT IS WHY I SHOUT. SOMEBODY WROTE THIS FOR ME ONCE.');
          say(
            'On the last shelf is a memory card labelled LAMP CONTROL. Pip has one slot, and it is full.',
          );
          pip('IT IS FULL OF ME.');
        },
      },
      { choice: 'two' },
    ],
    choices: {
      one: {
        options: [
          [
            '"You are doing really well, Pip."',
            () => {
              state.trust++;
              pip('I KNOW. BUT I LIKED THE PART WHERE YOU SAID IT.');
            },
          ],
          [
            '"Less talking."',
            () => {
              state.trust--;
              pip('...');
            },
          ],
          [
            '"Are you scared?"',
            () => {
              state.trust++;
              pip('DEFINE SCARED. NO. DO NOT DEFINE IT. I THINK THAT IS WHAT THIS IS.');
            },
          ],
        ],
      },
      two: {
        options: [
          [
            "Copy Pip's memories into the keeper's old computer first",
            () => {
              state.trust++;
              state.carry.copy = 1;
              changeMeter(-8);
              finish('copy');
            },
          ],
          [
            'Erase just enough to fit the lamp program',
            () => {
              state.carry.forgot = 1;
              finish('erase');
            },
          ],
          [
            'Do not touch its memory. Run the lamp by hand.',
            () => {
              state.trust++;
              finish('hand');
            },
          ],
        ],
      },
    },
    endings: {
      copy: [
        'Two of Pip',
        'The old computer whirs for four long minutes. On its dusty screen, a small face blinks and looks at Pip. "HELLO," it says. "HELLO," says Pip. "I AM TALLER."',
      ],
      erase: [
        'What it cost',
        'You choose the oldest memories. You try to be careful. "WHO WAS THE MAN WITH THE BOAT?" asks Pip afterwards, and you find that you cannot answer.',
      ],
      hand: [
        'No shortcuts',
        '"THEN I WILL NOT BE ABLE TO RUN IT ALONE," says Pip. "No," you say. "You will not be alone." It thinks about that for the whole of the last ladder.',
      ],
    },
  },
  5: {
    name: 'The light',
    line: 'The last floor. One lamp, one ferry, two hundred and twelve people, and not enough power for everything.',
    look: 'rust',
    room: 'lamp',
    teach: ['{"key": value}', 'for', 'if', 'def', '[list]'],
    intro() {
      say(
        'The lamp room. Glass on every side, and the whole storm behind it.',
        'The lamp is as tall as you are. It is stone cold.',
      );
      pip(
        'THE LAMP IS A DICTIONARY. IT HAS NAMES INSIDE, AND EACH NAME HAS A VALUE. "on" IS THE ONE WE WANT.',
      );
      tip(
        'Square brackets reach inside a dictionary: <code>lamp["fuel"]</code> gives 40. You can change a value the same way.',
      );
    },
    steps: [
      {
        goal: 'Set the lamp\'s "on" value to True, then print the lamp',
        set: { lamp: { fuel: 40, on: false } },
        code: 'print(lamp)',
        learn: '{"key": value}',
        hint: [
          'Add a line above the <code>print</code>. <code>True</code> needs a capital T and no quotes.',
          'lamp["on"] = True\nprint(lamp)',
        ],
        check: (r) =>
          r.v('lamp')?.on === true
            ? r.v('lamp').fuel !== 40
              ? 'The lamp is on, but its fuel changed. Only touch <code>"on"</code>.'
              : r.out.trim()
                ? true
                : 'It is on. Now print the lamp to be sure.'
            : r.v('lamp')?.on === 'True'
              ? 'That is the word "True" in quotes. Take the quotes off.'
              : '<code>lamp["on"]</code> is still False.',
        onPass() {
          say('A click. A hum. A thin orange line glows inside the glass.');
          pip('WARMING UP. WE NEED TO KNOW WHO IS OUT THERE.');
        },
      },
      () => word('dictionary'),
      {
        goal: 'Print the name of every ship closer than 100',
        set: { ships: { Marigold: 90, Gull: 300, Tern: 45 } },
        code: 'for ship in ships:\n    print(ship)',
        learn: 'for',
        hint: [
          'Looping over a dictionary gives you its names. <code>ships[ship]</code> is the distance. Check it with an <code>if</code>.',
          'for ship in ships:\n    if ships[ship] < 100:\n        print(ship)',
        ],
        check: situations(
          [{ ships: { Marigold: 90, Gull: 300, Tern: 45 } }, 'Marigold\nTern'],
          [{ ships: { A: 100, B: 99 } }, 'B'],
          [{ ships: { A: 500 } }, ''],
        ),
        onPass() {
          say('Two ships. The ferry, and behind it a small boat called <b>Tern</b>.');
          pip('TERN. THAT IS THE NAME ON HIS BOAT.');
          say(
            state.carry.forgot
              ? 'Pip does not know why it said that. It says it again, more quietly.'
              : 'Pip goes completely still.',
          );
        },
      },
      { choice: 'one' },
      {
        goal: 'Write warn(ships): return a list of names closer than 100',
        code: 'def warn(ships):\n    close = []\n\n    return close\n\nprint(warn({"Marigold": 80, "Gull": 300}))',
        learn: ['def', '.append()'],
        hint: [
          'Everything you know, in one place: a <code>for</code> loop, an <code>if</code> inside it, and <code>close.append(ship)</code> inside that.',
          'def warn(ships):\n    close = []\n    for ship in ships:\n        if ships[ship] < 100:\n            close.append(ship)\n    return close\n\nprint(warn({"Marigold": 80, "Gull": 300}))',
        ],
        check: calls(
          'warn',
          [[{ Marigold: 80, Gull: 300 }], ['Marigold']],
          [[{ A: 99, B: 100, C: 1 }], ['A', 'C']],
          [[{}], []],
        ),
        onPass() {
          pip('I CAN DO THAT FOREVER NOW. EVEN WHEN YOU ARE GONE.');
          say(
            'The panel lights up. There is power for two things. There are three things to power.',
          );
          output(
            '"lamp"   so the ships can see the rocks\n"horn"   so they can hear which way to turn\n"pip"    so Pip stays awake',
          );
          pip('PUT TWO IN A LIST CALLED plan. I WILL DO WHAT IT SAYS.');
        },
      },
      () => word('algorithm'),
      {
        goal: 'Choose two for the plan: "lamp", "horn", "pip"',
        code: 'plan = ["", ""]\nprint(plan)',
        learn: '[list]',
        hint: [
          'There is no wrong answer here, only different ones. Put two of the three names between the quotes.',
          'plan = ["lamp", "horn"]\nprint(plan)',
        ],
        check: (r) => {
          const a = r.v('plan');
          return !Array.isArray(a)
            ? 'Pip needs a list called <code>plan</code>.'
            : a.some((x) => !['lamp', 'horn', 'pip'].includes(x))
              ? 'Pip only knows <code>"lamp"</code>, <code>"horn"</code> and <code>"pip"</code>.'
              : new Set(a).size < a.length
                ? 'You wrote the same thing twice.'
                : a.length !== 2
                  ? 'There is power for exactly two.'
                  : true;
        },
        onPass(r) {
          const h = (x) => r.v('plan').includes(x);
          finish(!h('pip') ? 'both' : h('lamp') ? 'lamp' : 'horn');
        },
      },
    ],
    choices: {
      one: {
        options: [
          [
            '"He came back for you."',
            () => {
              state.trust++;
              pip('HE IS 1,204 DAYS LATE. I WILL BE VERY ANGRY. LATER.');
            },
          ],
          [
            '"We have to think about the ferry first."',
            () => {
              pip('YES. TWO HUNDRED AND TWELVE IS MORE THAN ONE. I CAN DO THAT KIND OF MATHS NOW.');
            },
          ],
          [
            "Hold Pip's hand",
            () => {
              state.trust++;
              say('It is cold, and one finger does not close. It holds on anyway.');
            },
          ],
        ],
      },
    },
    endings: {
      both: [
        'The light and the horn',
        () =>
          "The lamp opens like a second sun. The horn shakes the glass. Out on the water, every yellow window swings away from the rocks. Pip's face goes dark in the middle of a word. " +
          (state.carry.copy
            ? 'Downstairs, on a dusty computer, a small face blinks. "DID IT WORK?" it says. "TELL ME EVERYTHING. I MISSED THE END."'
            : state.carry.forgot
              ? 'You sit beside it until morning, telling it about a man with a boat.'
              : 'At sunrise you carry the lamp\'s spare battery down five floors, and up again. You plug it in. You wait. "...WORD," says Pip, finishing the sentence.'),
      ],
      lamp: [
        'A light in the window',
        () =>
          `The beam goes out across the water, and the ferry turns. ${state.carry.warned ? 'It was already turning. You warned them in time, and it slides past the rocks with room to spare.' : 'It turns late. You hear it scrape along the rocks, a long terrible sound, and then it is through. Dented. Floating. Everyone alive.'} Pip is awake to see all of it.`,
      ],
      horn: [
        'A voice in the dark',
        () =>
          `There is no light, only sound. ${state.carry.warned ? 'The ferry is already turning, and it follows the horn like a hand in the dark. Slowly, slowly, it finds the gap.' : 'The ferry hears the horn, but not where the rocks are. It runs aground at walking pace. The lifeboats take an hour. Nobody is lost, but nobody forgets it.'} Pip shouts directions the whole time.`,
      ],
    },
    outro() {
      say(
        'In the morning, a small boat called Tern ties up at the bottom of the steps. An old man gets out and looks up at the tower for a long time.',
      );
      pip(state.carry.pname ? `${me().toUpperCase()}, STAY FOR THIS PART.` : 'STAY FOR THIS PART.');
      say(
        '<b>The end.</b> You started with one <code>print()</code>. You just wrote a program that decides who gets home.',
      );
    },
  },
};
