/**
 * Thirty Lighthouses: the story.
 *
 * The checks build new robots from the player's own class, with r.ask('Robot("Ivy", 5).name'),
 * so an answer has to work for every robot and not only for Moss.
 */
import { escapeHtml } from '../../engine/dom';
import { say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { showValue } from '../python/values';

const pip = speaker('PIP');
const moss = speaker('MOSS');

export const glossary: Record<string, string> = {
  class: 'a drawing that says what every robot of one kind has',
  object: 'one real thing, built from a class: Robot()',
  'thing.name': 'a value that belongs to one object',
  __init__: 'runs by itself every time a new object is built',
  self: 'the object that we are talking about right now',
  'list of objects': 'keeps many objects together, so that a loop can visit them',
  method: 'a function that lives inside a class: moss.report()',
};

const code = (text: string) => `<code>${escapeHtml(text)}</code>`;
/** Tries a line after the player's program, and says what is wrong if it does not give `want`. */
const gives = (r: any, line: string, want: any): string => {
  const got = r.ask(line);
  if (got.err) return `${code(line)} stops with an error: ${escapeHtml(got.err)}`;
  if (JSON.stringify(got.v) === JSON.stringify(want)) return '';
  const printed = got.v === null && got.out ? ' You printed it. Use <code>return</code>.' : '';
  return `${code(line)} should be ${code(showValue(want))}, but it is ${code(showValue(got.v))}.${printed}`;
};
/** Is this name an object made from Robot? */
const isRobot = (r: any, name: string): string => {
  const thing = r.v(name);
  if (thing?.is === 'Robot') return '';
  if (thing === undefined) return `There is no ${code(name)} yet.`;
  if (thing === 'class Robot')
    return `${code(name)} is a second name for the drawing now. Add round brackets to build a robot from it: ${code('Robot()')}`;
  return `${code(name)} should be a robot, built with ${code('Robot(...)')}.`;
};

const DRAWING = `class Robot:
    def __init__(self, name, battery):
        self.name = name
        self.battery = battery
`;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'The drawing',
    line: 'Thirty robots in boxes, and boats that leave at sunset. Draw one robot, and Python builds the rest.',
    look: 'blueprint',
    teach: ['class', 'object', 'thing.name', '__init__', 'self', 'list of objects', 'method'],
    intro() {
      say(
        'The storm is over. In the cellar of the lighthouse, Pip finds thirty boxes and a letter.',
        '"Thirty lighthouses on this coast have no keeper. Please send a robot to each. The boats leave at sunset."',
      );
      pip('I HAVE STARTED. MOSS IS DONE. FERN IS DONE. SOMETHING IS WRONG WITH FERN.');
      tip(
        'Press Run. Moss worked for an hour, so <b>Moss</b> should have 70 left, and Fern should still have 35.',
      );
    },
    steps: [
      {
        goal: 'Moss did the work. Take the 10 from Moss, not from Fern',
        code: 'moss_battery = 80\nfern_battery = 35\n\n# Moss works for an hour\nfern_battery = fern_battery - 10\n\nprint(f"Moss: {moss_battery}")\nprint(f"Fern: {fern_battery}")',
        hint: [
          'Look at the line under the comment. Both names in it belong to the wrong robot.',
          'moss_battery = 80\nfern_battery = 35\n\n# Moss works for an hour\nmoss_battery = moss_battery - 10\n\nprint(f"Moss: {moss_battery}")\nprint(f"Fern: {fern_battery}")',
        ],
        check: (r) =>
          r.v('fern_battery') !== 35
            ? 'Fern did not do anything, and lost power anyway. Which robot should line 5 talk about?'
            : r.v('moss_battery') !== 70
              ? 'Moss should have 70 left: 80, take away 10.'
              : r.out.includes('Moss: 70') && r.out.includes('Fern: 35')
                ? true
                : 'The numbers are right. Now print both, so that Pip can read them.',
        onPass() {
          pip('ONE WRONG WORD. AND THAT WAS TWO ROBOTS.');
          say(
            'You look at the other boxes. Thirty robots, each with a name, a battery and a lighthouse. Ninety loose variables, and nothing that says which ones belong together.',
          );
          pip('WHEN I WAS BUILT, THERE WAS A DRAWING.');
          tip(
            'That drawing is a <b>class</b>. It is not a robot. It says what a robot is. From one drawing you can build as many real robots as you like, and each one is an <b>object</b>.',
          );
        },
      },
      {
        goal: 'Build one robot from the drawing, and call it moss',
        code: 'class Robot:\n    pass\n\n# build moss here\n',
        learn: ['class', 'object'],
        hint: [
          'Write the name of the class with round brackets after it. That builds one. Then keep it with an equals sign.',
          'class Robot:\n    pass\n\nmoss = Robot()',
        ],
        check: (r) => isRobot(r, 'moss') || true,
        onPass() {
          say('A box opens. Something sits up in the straw and blinks.');
          moss('...');
          pip('IT HAS NO NAME. IT DOES NOT KNOW HOW FULL IT IS. THE DRAWING IS EMPTY.');
          tip(
            '<code>pass</code> means "nothing here yet". But you can hang a value on one robot, with a dot: <code>moss.name = "Moss"</code>',
          );
        },
      },
      {
        goal: 'Give moss the name "Moss" and a battery of 80',
        code: 'class Robot:\n    pass\n\nmoss = Robot()\n\nprint(moss.name)\nprint(moss.battery)',
        learn: 'thing.name',
        hint: [
          'You need two lines under <code>moss = Robot()</code>. The first one is <code>moss.name = "Moss"</code>.',
          'class Robot:\n    pass\n\nmoss = Robot()\nmoss.name = "Moss"\nmoss.battery = 80\n\nprint(moss.name)\nprint(moss.battery)',
        ],
        check: (r) =>
          isRobot(r, 'moss') ||
          gives(r, 'moss.name', 'Moss') ||
          gives(r, 'moss.battery', 80) ||
          true,
        onPass() {
          moss('moss. that is me. i am at eighty.');
          say('It looks at its hands. It looks at the twenty-nine boxes. Then it looks at you.');
          moss('what am i for?');
        },
      },
      { choice: 'purpose' },
      () => {
        say('Pip opens the next box. Fern sits up. No name, no battery, nothing.');
        pip('WE GAVE THOSE TO MOSS. WE DID NOT PUT THEM IN THE DRAWING.');
        tip(
          'Python has a place for this. <code>__init__</code> runs by itself each time a robot is built. The first thing it gets is <code>self</code>: the robot that is being built right now.',
        );
        tip('Press Run first, and read the error.');
      },
      {
        goal: 'Finish the drawing, so that every robot starts with a battery too',
        code: 'class Robot:\n    def __init__(self, name, battery):\n        self.name = name\n\nmoss = Robot("Moss", 80)\nprint(moss.name)\nprint(moss.battery)',
        learn: ['__init__', 'self'],
        hint: [
          'The name is kept, but the battery is not. Add a line under <code>self.name = name</code> that does the same for the battery.',
          `${DRAWING}\nmoss = Robot("Moss", 80)\nprint(moss.name)\nprint(moss.battery)`,
        ],
        check: (r) =>
          isRobot(r, 'moss') ||
          gives(r, 'moss.battery', 80) ||
          gives(r, 'Robot("Ivy", 5).name', 'Ivy') ||
          gives(r, 'Robot("Ivy", 5).battery', 5) ||
          true,
        onPass() {
          pip('NOW NOBODY CAN BUILD A ROBOT AND FORGET ITS NAME.');
          tip(
            '<code>battery</code> is what somebody handed over. <code>self.battery</code> is what this robot keeps.',
          );
          say('Moss picks up a hammer. It wants to help. It will cost some power.');
        },
      },
      {
        goal: 'Build fern with "Fern" and 35. Then take 10 from Moss only',
        code: `${DRAWING}\nmoss = Robot("Moss", 80)\n\nprint(moss.battery)`,
        hint: [
          'Build <code>fern</code> the same way as <code>moss</code>. To take power from Moss, change <code>moss.battery</code>.',
          `${DRAWING}\nmoss = Robot("Moss", 80)\nfern = Robot("Fern", 35)\nmoss.battery = moss.battery - 10\n\nprint(moss.battery)\nprint(fern.battery)`,
        ],
        check: (r) =>
          isRobot(r, 'moss') ||
          isRobot(r, 'fern') ||
          gives(r, 'fern.name', 'Fern') ||
          gives(r, 'fern.battery', 35) ||
          gives(r, 'moss.battery', 70) ||
          true,
        onPass() {
          say("Moss is at 70. Fern is still at 35. Nobody got tired from somebody else's work.");
          pip('SAME DRAWING. TWO ROBOTS. WHAT HAPPENS TO ONE STAYS WITH THAT ONE.');
          say(
            'Outside, the first boat ties up. Pip counts the boxes again and makes a small noise.',
          );
          tip(
            'A list can hold robots, just like it holds numbers. And you know how to do something for everything in a list.',
          );
        },
      },
      {
        goal: 'Build a robot for every name, each with a battery of 100, and put them in crew',
        set: { names: ['Ash', 'Bay', 'Cove', 'Dune', 'Elm'] },
        code: `${DRAWING}\ncrew = []\nfor name in names:\n    print(name)\n\nprint(len(crew))`,
        learn: 'list of objects',
        hint: [
          'Inside the loop, build one with <code>Robot(name, 100)</code> and add it with <code>crew.append(...)</code>.',
          `${DRAWING}\ncrew = []\nfor name in names:\n    crew.append(Robot(name, 100))\n\nprint(len(crew))`,
        ],
        check(r, again) {
          const crew = r.v('crew');
          if (!Array.isArray(crew)) return `Pip looks for a list called ${code('crew')}.`;
          if (!crew.length)
            return `${code('crew')} is still empty. Use ${code('crew.append(...)')}.`;
          if (crew.some((robot) => robot?.is !== 'Robot'))
            return `There is something in ${code('crew')} that is not a robot. Put ${code('Robot(name, 100)')} between the brackets.`;
          const names = (list: any[]) => list.map((robot) => robot.name).join();
          if (names(crew) !== 'Ash,Bay,Cove,Dune,Elm')
            return `${code('crew')} should have one robot for each name, in the same order.`;
          if (crew.some((robot) => robot.battery !== 100)) return 'Every battery should be 100.';
          const other = again({ names: ['Oak', 'Pine'] }).v('crew');
          return Array.isArray(other) && names(other) === 'Oak,Pine'
            ? true
            : 'That works for these five. Use the list <code>names</code>, so that it works for any list.';
        },
        onPass() {
          say(
            'Five boxes open at once. Then Pip gives you a longer list, and you do not change a single line.',
          );
          pip('TWENTY-NINE ROBOTS. ONE SMALL LOOP. I WOULD LIKE TO SIT DOWN.');
          say(
            'They all start to talk. The boat captain covers her ears. "Can they not just say who they are?"',
          );
          tip(
            'A function inside a class is a <b>method</b>. Every robot can do it, and <code>self</code> is the one you asked: <code>moss.report()</code>',
          );
        },
      },
      {
        goal: 'Write report(self), so that Moss says: Moss: 70%',
        code: `${DRAWING}\n    def report(self):\n        return ""\n\nmoss = Robot("Moss", 70)\nprint(moss.report())`,
        learn: 'method',
        hint: [
          'Use an f-string with <code>self.name</code> and <code>self.battery</code> inside the curly brackets, and a % at the end.',
          `${DRAWING}\n    def report(self):\n        return f"{self.name}: {self.battery}%"\n\nmoss = Robot("Moss", 70)\nprint(moss.report())`,
        ],
        check: (r) =>
          isRobot(r, 'moss') ||
          gives(r, 'moss.report()', 'Moss: 70%') ||
          (gives(r, 'Robot("Ivy", 5).report()', 'Ivy: 5%') &&
            'That works for Moss, but every robot would say it. Use <code>self.name</code> and <code>self.battery</code>.') ||
          true,
        onPass() {
          say(
            '"Ash: 100%." "Bay: 100%." "Cove: 100%." One after the other, they climb into the boats.',
          );
          moss(
            state.carry.told === 'self'
              ? 'moss: 70%. i have decided to like boats.'
              : state.carry.told === 'pip'
                ? 'moss: 70%. pip told me about the ferry. i will watch for ferries.'
                : 'moss: 70%. i know what i am for.',
          );
          say(
            'One box is left. The list in the letter has only twenty-nine names. On the lid, somebody has written: SPARE.',
          );
          pip('IT NEEDS A NAME. THE DRAWING SAYS SO.');
        },
      },
      { choice: 'thirty' },
    ],
    choices: {
      purpose: {
        options: [
          [
            '"You keep the ships off the rocks."',
            () => {
              state.carry.told = 'light';
              state.trust++;
              moss('ships. rocks. keep them apart. yes.');
            },
          ],
          [
            '"You can decide that yourself."',
            () => {
              state.carry.told = 'self';
              moss('that is a lot for a first day.');
            },
          ],
          [
            '"Ask Pip. Pip has done this before."',
            () => {
              state.carry.told = 'pip';
              state.trust++;
              pip('I WILL TELL YOU ABOUT A FERRY. BRING A CHAIR.');
            },
          ],
        ],
      },
      thirty: {
        options: [
          [
            'Call it Pip, too',
            () => {
              state.carry.thirty = 'Pip';
              finish('pip');
            },
          ],
          [
            'Let it pick its own name',
            () => {
              state.carry.thirty = 'Soup';
              finish('own');
            },
          ],
          [
            'Leave the name empty for now',
            () => {
              state.carry.thirty = '';
              finish('blank');
            },
          ],
        ],
      },
    },
    endings: {
      pip: [
        'Same name, two robots',
        'The new one looks at Pip. Pip looks at the new one. "ARE YOU ME?" asks Pip. "no," it says. "i have your name. i have my own battery." Pip thinks about that for a long time. Then it moves over, to make room at the window.',
      ],
      own: [
        'Soup',
        'It thinks for eleven minutes, while the boat captain looks at her watch. "soup," it says. Nobody can explain it. You type <code>Robot("Soup", 100)</code>, and it is so happy with its name that it says it to every single box.',
      ],
      blank: [
        'Nobody in particular',
        'Its report is a colon and a number. It does not complain. It carries boxes to the boats all evening, and each time it passes you, it slows down a little, in case you have thought of something.',
      ],
    },
    outro() {
      say(
        'The sun touches the water. Then the first message comes in, from the lighthouse at Cove.',
        '"The robot is very polite. It tells me its name and its battery. But it does not <b>do</b> anything."',
      );
      pip('OH. WE ONLY TAUGHT THEM TO TALK.');
    },
  },
};
