/**
 * Thirty Lighthouses: the story.
 *
 * The checks build new robots from the player's own class, with r.ask('Robot("Ivy", 5).name'),
 * so an answer has to work for every robot and not only for Moss.
 */
import { escapeHtml } from '../../engine/dom';
import { print, say, speaker, tip, word } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { code, gives, isA, isFunction, prints } from '../python/checks';

const pip = speaker('PIP');
const moss = speaker('MOSS');
const wren = speaker('WREN', 330);
const abel = speaker('ABEL', 180);
/** What the player called robot number thirty. */
const thirty = () => state.carry.thirty || 'number thirty';

export const glossary: Record<string, string> = {
  class: 'a drawing that says what every robot of one kind has',
  object: 'one real thing, built from a class: Robot()',
  'thing.name': 'a value that belongs to one object',
  __init__: 'runs by itself every time a new object is built',
  self: 'the object that we are talking about right now',
  'list of objects': 'keeps many objects together, so that a loop can visit them',
  method: 'a function that lives inside a class: moss.report()',
  'self.battery = ...': 'a method that changes the object it belongs to',
  'self.work()': 'one method that uses another one',
  __str__: 'what print() shows for an object',
  'class B(A)': 'a class that is based on another one, and gets everything it has',
  'super()': 'reaches the version in the class above',
  'one call, many kinds': 'the same method name in every class, so one loop works for all',
  'isinstance()': 'asks if an object is of a certain kind',
  'house.robot.name': 'goes into an object, and then into the object inside it',
  'self.houses = []': 'an object that starts with an empty list of its own',
  'a is b': 'asks if two names lead to the very same object',
  'max(list, key=...)': 'the best one of a list, by a rule that you give',
};

const DRAWING = `class Robot:
    def __init__(self, name, battery):
        self.name = name
        self.battery = battery
`;

const HOUSE = `class Lighthouse:
    def __init__(self, name, robot):
        self.name = name
        self.robot = robot
`;
const COAST = `class Coast:
    def __init__(self, crew):
        self.crew = crew

    def send(self, power):
        best = max(self.crew, key=lambda robot: robot.battery)
        if best.battery < power:
            return None
        best.battery = best.battery - power
        return best.name
`;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'The drawing',
    line: 'Thirty robots in boxes, and boats that leave at sunset. Draw one robot, and Python builds the rest.',
    look: 'blueprint',
    teach: ['class', 'object', 'thing.name', '__init__', 'self', 'list of objects', 'method'],
    intro() {
      say(
        'The storm has been gone for a week. In the cellar of the lighthouse stand thirty boxes, and this morning there was a letter.',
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
        check: (r) => isA(r, 'moss', 'Robot') || true,
        onPass() {
          say('A box opens. Something sits up in the straw and blinks.');
          moss('...');
          pip('IT HAS NO NAME. IT DOES NOT KNOW HOW FULL IT IS. THE DRAWING IS EMPTY.');
          tip(
            '<code>pass</code> means "nothing here yet". But you can hang a value on one robot, with a dot: <code>moss.name = "Moss"</code>',
          );
        },
      },
      () => word('class and object'),
      {
        goal: 'Give moss the name "Moss" and a battery of 80',
        code: 'class Robot:\n    pass\n\nmoss = Robot()\n\nprint(moss.name)\nprint(moss.battery)',
        learn: 'thing.name',
        hint: [
          'You need two lines under <code>moss = Robot()</code>. The first one is <code>moss.name = "Moss"</code>.',
          'class Robot:\n    pass\n\nmoss = Robot()\nmoss.name = "Moss"\nmoss.battery = 80\n\nprint(moss.name)\nprint(moss.battery)',
        ],
        check: (r) =>
          isA(r, 'moss', 'Robot') ||
          gives(r, 'moss.name', 'Moss') ||
          gives(r, 'moss.battery', 80) ||
          true,
        onPass() {
          moss('moss. that is me. i am at eighty.');
          say('It looks at its hands. It looks at the twenty-nine boxes. Then it looks at you.');
          moss('what am i for?');
        },
      },
      () => word('attribute'),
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
          isA(r, 'moss', 'Robot') ||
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
      () => word('constructor method'),
      {
        goal: 'Build fern with "Fern" and 35. Then take 10 from Moss only',
        code: `${DRAWING}\nmoss = Robot("Moss", 80)\n\nprint(moss.battery)`,
        hint: [
          'Build <code>fern</code> the same way as <code>moss</code>. To take power from Moss, change <code>moss.battery</code>.',
          `${DRAWING}\nmoss = Robot("Moss", 80)\nfern = Robot("Fern", 35)\nmoss.battery = moss.battery - 10\n\nprint(moss.battery)\nprint(fern.battery)`,
        ],
        check: (r) =>
          isA(r, 'moss', 'Robot') ||
          isA(r, 'fern', 'Robot') ||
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
      () => word('object-oriented programming'),
      {
        goal: 'Write report(self), so that Moss says: Moss: 70%',
        code: `${DRAWING}\n    def report(self):\n        return ""\n\nmoss = Robot("Moss", 70)\nprint(moss.report())`,
        learn: 'method',
        hint: [
          'Use an f-string with <code>self.name</code> and <code>self.battery</code> inside the curly brackets, and a % at the end.',
          `${DRAWING}\n    def report(self):\n        return f"{self.name}: {self.battery}%"\n\nmoss = Robot("Moss", 70)\nprint(moss.report())`,
        ],
        check: (r) =>
          isA(r, 'moss', 'Robot') ||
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
      );
      wren(
        'hello, it is Wren. the robot is very polite. it tells me its name and its battery. but it does not <b>do</b> anything?',
      );
      pip('OH. WE ONLY TAUGHT THEM TO TALK.');
    },
  },

  2: {
    name: 'Verbs',
    line: 'The robots can say who they are, and nothing else. Teach them to work, to rest, and to know when to stop.',
    look: 'blueprint',
    teach: ['self.battery = ...', 'self.work()', '__str__', 'method'],
    intro() {
      say(
        'Twenty-nine lighthouses, and twenty-nine very polite robots that stand in the dark and tell you their battery.',
      );
      wren('i asked it to clean the lamp. it said "cove: 100%". i asked again. it said it again.');
      pip('THEY HAVE NOUNS. THEY NEED VERBS.');
      tip(
        'A method can also <b>change</b> the object. Inside it, <code>self.battery</code> is the battery of the robot that you asked.',
      );
    },
    steps: [
      {
        goal: 'Make work(self) take 10 from the battery',
        code: `${DRAWING}\n    def work(self):\n        print(self.name, "works")\n\nmoss = Robot("Moss", 80)\nmoss.work()\nmoss.work()\nprint(moss.battery)`,
        learn: 'self.battery = ...',
        hint: [
          'It is the same as with any variable, with <code>self.</code> in front: <code>self.battery = self.battery - 10</code>',
          `${DRAWING}\n    def work(self):\n        print(self.name, "works")\n        self.battery = self.battery - 10\n\nmoss = Robot("Moss", 80)\nmoss.work()\nmoss.work()\nprint(moss.battery)`,
        ],
        check: (r) =>
          (r.ask('ivy.battery', 'ivy = Robot("Ivy", 50)\nivy.work()').v === 50 &&
            'The robot works, and its battery does not change. If you wrote <code>battery = ...</code>, that is only a variable inside the method. The robot keeps <code>self.battery</code>.') ||
          gives(r, 'ivy.battery', 40, 'ivy = Robot("Ivy", 50)\nivy.work()') ||
          true,
        onPass() {
          moss('i worked. i worked again. i am at sixty. that was a good day.');
        },
      },
      () => word('state'),
      {
        goal: 'With less than 10 left, work() should change nothing and return False. Otherwise, return True',
        code: `${DRAWING}\n    def work(self):\n        self.battery = self.battery - 10\n\nfern = Robot("Fern", 5)\nprint(fern.work())\nprint(fern.battery)`,
        hint: [
          'Ask first: <code>if self.battery < 10:</code> and then <code>return False</code>. After a return, the rest of the method does not run.',
          `${DRAWING}\n    def work(self):\n        if self.battery < 10:\n            return False\n        self.battery = self.battery - 10\n        return True\n\nfern = Robot("Fern", 5)\nprint(fern.work())\nprint(fern.battery)`,
        ],
        check: (r) =>
          gives(r, 'fern.work()', false, 'fern = Robot("Fern", 5)') ||
          gives(r, 'fern.battery', 5, 'fern = Robot("Fern", 5)\nfern.work()') ||
          gives(r, 'ivy.work()', true, 'ivy = Robot("Ivy", 10)') ||
          gives(r, 'ivy.battery', 0, 'ivy = Robot("Ivy", 10)\nivy.work()') ||
          true,
        onPass() {
          say(
            'Before, Fern would have gone to minus five. Nobody knows what a robot does at minus five. Pip does not want to talk about it.',
          );
        },
      },
      () => word('encapsulation'),
      {
        goal: 'Write charge(self, amount). It adds the amount, but never goes over 100',
        code: `${DRAWING}\n    def charge(self, amount):\n        pass\n\nmoss = Robot("Moss", 60)\nmoss.charge(30)\nprint(moss.battery)\nmoss.charge(30)\nprint(moss.battery)`,
        hint: [
          'Add it first. Then: <code>if self.battery > 100:</code>, put it back to 100.',
          `${DRAWING}\n    def charge(self, amount):\n        self.battery = self.battery + amount\n        if self.battery > 100:\n            self.battery = 100\n\nmoss = Robot("Moss", 60)\nmoss.charge(30)\nprint(moss.battery)\nmoss.charge(30)\nprint(moss.battery)`,
        ],
        check: (r) =>
          gives(r, 'ivy.battery', 35, 'ivy = Robot("Ivy", 20)\nivy.charge(15)') ||
          gives(r, 'ivy.battery', 100, 'ivy = Robot("Ivy", 90)\nivy.charge(50)') ||
          gives(r, 'ivy.battery', 100, 'ivy = Robot("Ivy", 90)\nivy.charge(10)') ||
          true,
        onPass: () => pip('ONE HUNDRED IS FULL. ONE HUNDRED AND TEN IS A FIRE.'),
      },
      { choice: 'shift' },
      {
        goal: 'Write day(self): the robot works twice, and then charges 5. Use its own methods',
        code: `${DRAWING}\n    def work(self):\n        self.battery = self.battery - 10\n\n    def charge(self, amount):\n        self.battery = self.battery + amount\n\n    def day(self):\n        pass\n\nmoss = Robot("Moss", 80)\nmoss.day()\nprint(moss.battery)`,
        learn: 'self.work()',
        hint: [
          'Inside a method, the robot calls itself with <code>self</code>: <code>self.work()</code>',
          `${DRAWING}\n    def work(self):\n        self.battery = self.battery - 10\n\n    def charge(self, amount):\n        self.battery = self.battery + amount\n\n    def day(self):\n        self.work()\n        self.work()\n        self.charge(5)\n\nmoss = Robot("Moss", 80)\nmoss.day()\nprint(moss.battery)`,
        ],
        check: (r) =>
          gives(r, 'ivy.battery', 35, 'ivy = Robot("Ivy", 50)\nivy.day()') ||
          (/def day[^]*self\.work\(\)/.test(r.src)
            ? true
            : 'The number is right. But if <code>work()</code> changes one day, <code>day()</code> would be wrong. Let it use <code>self.work()</code>.'),
        onPass() {
          wren(
            'it cleaned the lamp! it cleaned the lamp twice. then it sat down. it is just like dad.',
          );
          say('Pip wants a list of everybody on the wall. It prints the robots, and gets this:');
          print('&lt;__main__.Robot object at 0x7f3a1c2e4090&gt;', 'o');
          pip('THAT IS NOT A NAME. THAT IS A SHELF NUMBER.');
        },
      },
      {
        goal: 'Write __str__(self), so that print(moss) shows: Moss (70%)',
        code: `${DRAWING}\nmoss = Robot("Moss", 70)\nprint(moss)`,
        learn: '__str__',
        hint: [
          'It is a method with a special name, like <code>__init__</code>. It <b>returns</b> the text. Python calls it by itself when you print.',
          `${DRAWING}\n    def __str__(self):\n        return f"{self.name} ({self.battery}%)"\n\nmoss = Robot("Moss", 70)\nprint(moss)`,
        ],
        check: (r) =>
          /object at/.test(r.out)
            ? 'It still shows the shelf number. The class needs a method that is called <code>__str__</code>, with two lines on each side.'
            : gives(r, 'str(moss)', 'Moss (70%)') ||
              gives(r, 'str(Robot("Ivy", 5))', 'Ivy (5%)') ||
              true,
        onPass: () =>
          say('The list goes on the wall. Abel reads it twice. Then he straightens it.'),
      },
      { choice: 'end' },
    ],
    choices: {
      shift: {
        options: [
          [
            '"They should rest every day."',
            () => {
              state.trust++;
              moss('i did not know that was allowed.');
            },
          ],
          [
            '"They are robots. They can work all night."',
            () => pip('I AM A ROBOT. I AM LOOKING AT YOU.'),
          ],
          [
            '"Let them decide when they are tired."',
            () => {
              state.trust++;
              pip('YOU JUST WROTE THAT. IT IS IN THE IF.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Ask Moss how it feels', () => finish('feel')],
          ['Turn off your own light, and count the others', () => finish('count')],
          ['Send Wren a list, too', () => finish('list')],
        ],
      },
    },
    endings: {
      feel: [
        'Sixty percent',
        'Moss thinks about it. "sixty," it says. "but a good sixty." You find that you know exactly what it means.',
      ],
      count: [
        'Twenty-nine',
        'You put your own lamp out for a minute, and stand at the glass with Abel. All along the coast, small lights are moving behind small windows, cleaning.',
      ],
      list: [
        'On the fridge',
        'Wren hangs it on the fridge at Cove. She has added herself at the bottom, in pen: <code>Wren (85%)</code>.',
      ],
    },
    outro: () =>
      say(
        'In the night, the fog comes in. It is so thick that you cannot see your own steps. A lamp is no good in this.',
      ),
  },

  3: {
    name: 'Not all the same',
    line: 'Fog. Some robots need a lamp, some need a horn, and all of them are robots. Say what is the same only once.',
    look: 'blueprint',
    teach: ['class B(A)', 'super()', 'one call, many kinds', 'isinstance()'],
    intro() {
      say(
        'The fog sits on the water like a lid. Somewhere in it, the ferry Marigold is blowing her whistle.',
      );
      abel(
        'In fog, you need a horn. Some houses have a lamp. Some have a horn. You cannot send the same robot to both.',
      );
      pip(
        'I WILL COPY THE DRAWING, AND CHANGE ONE LINE. AND COPY IT AGAIN. AND THEN THERE IS A MISTAKE IN IT, AND IT IS IN ALL THREE.',
      );
      tip(
        'Or you say: a LampRobot <b>is a</b> Robot, and it can do one more thing. <code>class LampRobot(Robot):</code>',
      );
    },
    steps: [
      {
        goal: 'Make a class LampRobot, based on Robot, with shine(self). It returns: Ash shines',
        code: `${DRAWING}\nclass LampRobot:\n    def shine(self):\n        return "?"\n\nash = LampRobot("Ash", 90)\nprint(ash.shine())\nprint(ash.battery)`,
        learn: 'class B(A)',
        hint: [
          'Put the class that it is based on between brackets: <code>class LampRobot(Robot):</code>. Then it has a name and a battery already, and <code>shine</code> can use <code>self.name</code>.',
          `${DRAWING}\nclass LampRobot(Robot):\n    def shine(self):\n        return f"{self.name} shines"\n\nash = LampRobot("Ash", 90)\nprint(ash.shine())\nprint(ash.battery)`,
        ],
        check: (r) =>
          isA(r, 'ash', 'LampRobot') ||
          gives(r, 'issubclass(LampRobot, Robot)', true) ||
          gives(r, 'LampRobot("Ivy", 5).shine()', 'Ivy shines') ||
          gives(r, 'LampRobot("Ivy", 5).battery', 5) ||
          true,
        onPass: () =>
          pip('YOU WROTE ONE METHOD. IT GOT THE REST FROM ITS PARENTS. LIKE MY WHEELS.'),
      },
      () => word('inheritance'),
      {
        goal: 'A HornRobot also has a volume. Finish its __init__, without writing name and battery again',
        code: `${DRAWING}\nclass HornRobot(Robot):\n    def __init__(self, name, battery, volume):\n        self.volume = volume\n\nbay = HornRobot("Bay", 100, 9)\nprint(bay.volume)\nprint(bay.name)`,
        learn: 'super()',
        hint: [
          'The new <code>__init__</code> took the place of the old one, so nobody sets the name. Call the old one yourself: <code>super().__init__(name, battery)</code>',
          `${DRAWING}\nclass HornRobot(Robot):\n    def __init__(self, name, battery, volume):\n        super().__init__(name, battery)\n        self.volume = volume\n\nbay = HornRobot("Bay", 100, 9)\nprint(bay.volume)\nprint(bay.name)`,
        ],
        check: (r) =>
          isA(r, 'bay', 'HornRobot') ||
          gives(r, 'HornRobot("Ivy", 5, 3).name', 'Ivy') ||
          gives(r, 'HornRobot("Ivy", 5, 3).battery', 5) ||
          gives(r, 'HornRobot("Ivy", 5, 3).volume', 3) ||
          (/super\(\)/.test(r.src)
            ? true
            : 'That works. But now the same two lines are in two places. Let <code>super().__init__(name, battery)</code> do it.'),
        onPass() {
          say('From Bay, a sound comes through the fog that makes the cups walk across the table.');
          wren('WHAT WAS THAT');
        },
      },
      { choice: 'loud' },
      {
        goal: 'A horn needs more power. In HornRobot, write work(self) again, so that it takes 25',
        code: `${DRAWING}\n    def work(self):\n        self.battery = self.battery - 10\n\nclass HornRobot(Robot):\n    pass\n\nbay = HornRobot("Bay", 100)\nbay.work()\nprint(bay.battery)`,
        hint: [
          'The method in the new class wins. Take the <code>pass</code> out, and write a <code>work</code> there that takes 25.',
          `${DRAWING}\n    def work(self):\n        self.battery = self.battery - 10\n\nclass HornRobot(Robot):\n    def work(self):\n        self.battery = self.battery - 25\n\nbay = HornRobot("Bay", 100)\nbay.work()\nprint(bay.battery)`,
        ],
        check: (r) =>
          gives(r, 'ivy.battery', 75, 'ivy = HornRobot("Ivy", 100)\nivy.work()') ||
          (gives(r, 'ivy.battery', 90, 'ivy = Robot("Ivy", 100)\nivy.work()') &&
            'Now every robot takes 25. Leave <code>Robot</code> as it is, and only change <code>HornRobot</code>.') ||
          true,
        onPass: () => abel('Twenty-five for each blow. So we count. Nobody blows for fun.'),
      },
      () => word('override'),
      {
        goal: 'Print what every robot in the crew says, with one loop and one line in it',
        code: `class LampRobot:\n    def signal(self):\n        return "flash"\n\nclass HornRobot:\n    def signal(self):\n        return "HOOOONK"\n\ncrew = [LampRobot(), HornRobot(), LampRobot()]\n\nprint(crew[0].signal())`,
        learn: 'one call, many kinds',
        hint: [
          'You do not have to ask which kind it is. Every robot knows its own way: <code>for robot in crew:</code> and then <code>print(robot.signal())</code>',
          `class LampRobot:\n    def signal(self):\n        return "flash"\n\nclass HornRobot:\n    def signal(self):\n        return "HOOOONK"\n\ncrew = [LampRobot(), HornRobot(), LampRobot()]\n\nfor robot in crew:\n    print(robot.signal())`,
        ],
        check: (r) =>
          prints(r, 'flash\nHOOOONK\nflash') ||
          (/\bif\b/.test(r.src)
            ? 'It works, but you do not need the <code>if</code>. The next new kind of robot would break it.'
            : true),
        onPass() {
          say(
            'Flash. Honk. Flash. All along the coast, each house in its own way. And then, far out, one long whistle.',
          );
          abel('That is the Marigold. She knows where she is now.');
        },
      },
      () => word('polymorphism'),
      {
        goal: 'Make count_horns(crew) return how many of them are a HornRobot',
        code: `class Robot:\n    pass\n\nclass HornRobot(Robot):\n    pass\n\ndef count_horns(crew):\n    return 0\n\nprint(count_horns([Robot(), HornRobot(), HornRobot()]))`,
        learn: 'isinstance()',
        hint: [
          'Go through the crew, and count when <code>isinstance(robot, HornRobot)</code> is true.',
          `class Robot:\n    pass\n\nclass HornRobot(Robot):\n    pass\n\ndef count_horns(crew):\n    count = 0\n    for robot in crew:\n        if isinstance(robot, HornRobot):\n            count = count + 1\n    return count\n\nprint(count_horns([Robot(), HornRobot(), HornRobot()]))`,
        ],
        check: (r) =>
          isFunction(r, 'count_horns') ||
          gives(r, 'count_horns([Robot(), HornRobot(), HornRobot()])', 2) ||
          gives(r, 'count_horns([])', 0) ||
          true,
        onPass: () =>
          tip(
            'Use it to count or to check. If you use it to decide what a robot should <b>do</b>, a method is usually better.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      loud: {
        options: [
          [
            'Turn Bay down a little',
            () => pip('VOLUME IS AN ATTRIBUTE. I HAVE CHANGED THE ATTRIBUTE. THE CUPS ARE SAFE.'),
          ],
          [
            'Leave it. The fog is thick',
            () => {
              state.carry.loud = 1;
              state.trust++;
              say('Abel puts the cups on the floor, where they cannot fall.');
            },
          ],
          [
            'Ask Bay if it likes the horn',
            () => say('"i LOVE the horn," says Bay, over the radio, over the horn.'),
          ],
        ],
      },
      end: {
        options: [
          ['Go down to the pier and wait for the ferry', () => finish('pier')],
          ['Stay with the crew until it is light', () => finish('stay')],
          ['Teach Pip to honk', () => finish('honk')],
        ],
      },
    },
    endings: {
      pier: [
        'The Marigold',
        () =>
          `She comes out of the fog so slowly that you hear her long before you see her. ${state.carry.loud ? 'Every single person on deck has their hands over their ears.' : 'On deck, somebody is honking back, with their mouth.'} The captain leans over. "Who do I thank?" You think about it. It is a long list.`,
      ],
      stay: [
        'Until it is light',
        'Flash, honk, flash, all night. In the morning, the fog lifts like a curtain, and there are eleven ships behind it, all in the right place.',
      ],
      honk: [
        'An override',
        '"HONK," says Pip. It is the same method as always, and it is completely its own. It does it eleven more times.',
      ],
    },
    outro: () =>
      say(
        'The Coast Office calls. They are happy. They have one question: which robot is in which house, and which houses are dark? Nobody knows.',
      ),
  },

  4: {
    name: 'A place to be',
    line: 'Robots, lighthouses and a coast: three classes that need each other. Build something out of the things you built.',
    look: 'blueprint',
    teach: ['house.robot.name', 'self.houses = []', 'a is b', 'one call, many kinds'],
    intro() {
      say(
        'Abel unrolls the big map on the floor. Thirty towers. Pip puts a button on each one that has a robot. Then it sneezes, and has to start again.',
      );
      pip('A MAP SHOULD NOT DEPEND ON MY NOSE.');
      tip(
        'A lighthouse is not a robot, so it is not based on Robot. It <b>has a</b> robot. An attribute can be a whole object.',
      );
    },
    steps: [
      {
        goal: 'Finish Lighthouse, so that it keeps its name and its robot',
        code: `${DRAWING}\nclass Lighthouse:\n    def __init__(self, name, robot):\n        pass\n\ncove = Lighthouse("Cove", Robot("Moss", 80))\nprint(cove.robot.name)`,
        learn: 'house.robot.name',
        hint: [
          'It is the same as always: <code>self.name = name</code>, and <code>self.robot = robot</code>. It does not matter that one of them is an object.',
          `${DRAWING}\nclass Lighthouse:\n    def __init__(self, name, robot):\n        self.name = name\n        self.robot = robot\n\ncove = Lighthouse("Cove", Robot("Moss", 80))\nprint(cove.robot.name)`,
        ],
        check: (r) =>
          isA(r, 'cove', 'Lighthouse') ||
          gives(r, 'cove.name', 'Cove') ||
          gives(r, 'cove.robot.name', 'Moss') ||
          gives(r, 'Lighthouse("Bay", Robot("Ivy", 5)).robot.battery', 5) ||
          true,
        onPass: () =>
          wren('moss is here now! we are on the map together. moss is standing a bit in my light.'),
      },
      () => word('composition'),
      {
        goal: 'Write is_dark(self): True if there is no robot, or if its battery is 0',
        code: `${DRAWING}\n${HOUSE}\n    def is_dark(self):\n        return False\n\nprint(Lighthouse("Bay", None).is_dark())\nprint(Lighthouse("Cove", Robot("Moss", 80)).is_dark())`,
        hint: [
          'Ask about <code>None</code> first. If there is no robot, <code>self.robot.battery</code> would be an error: <code>if self.robot is None:</code>',
          `${DRAWING}\n${HOUSE}\n    def is_dark(self):\n        if self.robot is None:\n            return True\n        return self.robot.battery == 0\n\nprint(Lighthouse("Bay", None).is_dark())\nprint(Lighthouse("Cove", Robot("Moss", 80)).is_dark())`,
        ],
        check: (r) =>
          gives(r, 'Lighthouse("Bay", None).is_dark()', true) ||
          gives(r, 'Lighthouse("Bay", Robot("Ivy", 0)).is_dark()', true) ||
          gives(r, 'Lighthouse("Bay", Robot("Ivy", 1)).is_dark()', false) ||
          true,
        onPass: () => say('Now a house can answer for itself. You only have to ask it.'),
      },
      {
        goal: 'Write class Coast: it starts with an empty list called houses, and add(house) puts one in',
        code: `class Lighthouse:\n    def __init__(self, name):\n        self.name = name\n\nclass Coast:\n    pass\n\ncoast = Coast()\ncoast.add(Lighthouse("Cove"))\ncoast.add(Lighthouse("Bay"))\nprint(len(coast.houses))`,
        learn: 'self.houses = []',
        hint: [
          'The <code>__init__</code> needs no extra parameters: <code>def __init__(self):</code> and then <code>self.houses = []</code>. In <code>add</code>, use <code>self.houses.append(house)</code>.',
          `class Lighthouse:\n    def __init__(self, name):\n        self.name = name\n\nclass Coast:\n    def __init__(self):\n        self.houses = []\n\n    def add(self, house):\n        self.houses.append(house)\n\ncoast = Coast()\ncoast.add(Lighthouse("Cove"))\ncoast.add(Lighthouse("Bay"))\nprint(len(coast.houses))`,
        ],
        check: (r) =>
          isA(r, 'coast', 'Coast') ||
          gives(r, 'Coast().houses', []) ||
          gives(
            r,
            'len(mine.houses)',
            1,
            'mine = Coast()\nmine.add(Lighthouse("Elm"))\nother = Coast()',
          ) ||
          (gives(
            r,
            'len(other.houses)',
            0,
            'mine = Coast()\nmine.add(Lighthouse("Elm"))\nother = Coast()',
          ) &&
            'Two coasts share one list now. Make the list inside <code>__init__</code>, with <code>self.houses = []</code>, so that each one gets its own.') ||
          true,
        onPass: () => pip('I HAVE SNEEZED FOUR TIMES. THE COAST DOES NOT CARE.'),
      },
      { choice: 'map' },
      {
        goal: 'Write dark(self) in Coast. It returns a list with the names of the dark houses',
        code: `class Lighthouse:\n    def __init__(self, name, power):\n        self.name = name\n        self.power = power\n\n    def is_dark(self):\n        return self.power == 0\n\nclass Coast:\n    def __init__(self, houses):\n        self.houses = houses\n\n    def dark(self):\n        return []\n\ncoast = Coast([Lighthouse("Cove", 80), Lighthouse("Bay", 0), Lighthouse("Elm", 0)])\nprint(coast.dark())`,
        hint: [
          'Go through <code>self.houses</code>, and ask each one: <code>if house.is_dark():</code>',
          `class Lighthouse:\n    def __init__(self, name, power):\n        self.name = name\n        self.power = power\n\n    def is_dark(self):\n        return self.power == 0\n\nclass Coast:\n    def __init__(self, houses):\n        self.houses = houses\n\n    def dark(self):\n        return [house.name for house in self.houses if house.is_dark()]\n\ncoast = Coast([Lighthouse("Cove", 80), Lighthouse("Bay", 0), Lighthouse("Elm", 0)])\nprint(coast.dark())`,
        ],
        check: (r) =>
          gives(r, 'coast.dark()', ['Bay', 'Elm']) ||
          gives(r, 'Coast([]).dark()', []) ||
          gives(r, 'Coast([Lighthouse("A", 0), Lighthouse("B", 3)]).dark()', ['A']) ||
          true,
        onPass() {
          pip('BAY AND ELM. BAY IS THE HORN. OF COURSE IT IS BAY.');
          say('You charge Bay. And at the same moment, on the map, Elm goes up too.');
          wren('um. why did elm just honk?');
        },
      },
      {
        goal: 'Bay and Elm share one robot by accident. Give Elm a robot of its own, called Fern, with 100',
        code: `${DRAWING}\n${HOUSE}\nspare = Robot("Bay", 40)\nbay = Lighthouse("Bay", spare)\nelm = Lighthouse("Elm", spare)\n\nprint(bay.robot is elm.robot)`,
        learn: 'a is b',
        hint: [
          'Both houses got <code>spare</code>, and that is one robot with two addresses. Build a new one for Elm: <code>Robot("Fern", 100)</code>',
          `${DRAWING}\n${HOUSE}\nspare = Robot("Bay", 40)\nbay = Lighthouse("Bay", spare)\nelm = Lighthouse("Elm", Robot("Fern", 100))\n\nprint(bay.robot is elm.robot)`,
        ],
        check: (r) =>
          isA(r, 'bay', 'Lighthouse') ||
          isA(r, 'elm', 'Lighthouse') ||
          (gives(r, 'bay.robot is elm.robot', false) &&
            'It is still the same robot in both houses. Only <code>Robot(...)</code> builds a new one.') ||
          gives(r, 'elm.robot.name', 'Fern') ||
          gives(r, 'elm.robot.battery', 100) ||
          gives(r, 'bay.robot.name', 'Bay') ||
          true,
        onPass: () =>
          say('Elm stops honking. On the radio, somebody at Elm says thank you, very quietly.'),
      },
      () => word('reference'),
      { choice: 'end' },
    ],
    choices: {
      map: {
        options: [
          [
            'Put a button on the map for Wren, too',
            () => {
              state.trust++;
              abel('She is not a robot.');
              pip('NEITHER ARE YOU, AND YOU HAVE HAD A BUTTON SINCE TUESDAY.');
            },
          ],
          [
            'Throw the paper map away',
            () => abel('Over my dead body, and I have only just got back.'),
          ],
          [
            'Keep both maps',
            () => {
              state.trust++;
              say(
                'The paper one stays on the floor. People walk around it. It becomes a sort of carpet.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Give the last house to robot number thirty',
            () => {
              state.carry.placed = 1;
              finish('thirty');
            },
          ],
          ['Keep number thirty here with Pip', () => finish('here')],
          ['Ask Wren if she wants to come home', () => finish('wren')],
        ],
      },
    },
    endings: {
      thirty: [
        'The thirtieth house',
        () =>
          `You row ${escapeHtml(thirty())} out yourself. It holds on to the side of the boat with both hands. When you come back, there is no dark house left on the map, and Pip looks at it for a very long time.`,
      ],
      here: [
        'A second chair',
        () =>
          `Pip has already put a second chair at the window. "FOR ${escapeHtml(thirty().toUpperCase())}," it says. "IT CAN SEE THE BOATS FROM THERE. ONE HOUSE CAN WAIT."`,
      ],
      wren: [
        'Home',
        '"i am home," says Wren. "home has birds now. but dinner on sunday?" Abel is already looking for his good shirt. It is Tuesday.',
      ],
    },
    outro() {
      say(
        'The needle of the old barometer starts to fall. Abel taps the glass, and it falls a little more.',
      );
      abel('That is the same storm that brought you here. It has turned around.');
    },
  },

  5: {
    name: 'Thirty lights',
    line: 'The final project. The storm is back, ships are out, and this time you write the whole system yourself.',
    look: 'blueprint',
    teach: [
      'class',
      'class B(A)',
      'max(list, key=...)',
      'house.robot.name',
      'one call, many kinds',
    ],
    intro() {
      say(
        'The wind takes the washing off the line, and then it takes the line. Six ships are out. The first calls for help come in.',
      );
      pip('LAST TIME WE HAD ONE LAMP, ONE HORN AND ONE OF ME. NOW WE HAVE THIRTY OF EVERYTHING.');
      abel('But somebody has to say who goes where. I cannot shout that far.');
      tip(
        'This time you start with an almost empty page. You have done every single piece of this before.',
      );
    },
    steps: [
      {
        goal: 'Write class Call from nothing. It keeps a ship and a power, and is_big() is True from 30 up',
        code: '# class Call\n\nhelp_us = Call("Marigold", 45)\nprint(help_us.ship, help_us.power, help_us.is_big())',
        hint: [
          'Start with <code>class Call:</code>. Then an <code>__init__</code> with <code>self</code>, <code>ship</code> and <code>power</code>, and a method that returns <code>self.power >= 30</code>.',
          'class Call:\n    def __init__(self, ship, power):\n        self.ship = ship\n        self.power = power\n\n    def is_big(self):\n        return self.power >= 30\n\nhelp_us = Call("Marigold", 45)\nprint(help_us.ship, help_us.power, help_us.is_big())',
        ],
        check: (r) =>
          gives(r, 'Call("Tern", 10).ship', 'Tern') ||
          gives(r, 'Call("Tern", 10).power', 10) ||
          gives(r, 'Call("Tern", 29).is_big()', false) ||
          gives(r, 'Call("Tern", 30).is_big()', true) ||
          true,
        onPass: () => pip('YOU DID NOT EVEN LOOK AT THE HINT. OR YOU DID. I DID NOT LOOK EITHER.'),
      },
      {
        goal: 'Make load(name) read the file and return a list of robots. Skip the lines that are broken',
        files: { 'crew.txt': 'Moss,80\nFern,??\n\nAsh,45\n' },
        code: `${DRAWING}\ndef load(name):\n    crew = []\n\n    return crew\n\nfor robot in load("crew.txt"):\n    print(robot.name, robot.battery)`,
        hint: [
          'Open the file and go through its lines. Split each at the comma, skip it if there are not two parts, and use <code>try</code> around <code>int()</code>.',
          `${DRAWING}\ndef load(name):\n    crew = []\n    with open(name) as file:\n        for line in file:\n            parts = line.strip().split(",")\n            if len(parts) != 2:\n                continue\n            try:\n                crew.append(Robot(parts[0], int(parts[1])))\n            except ValueError:\n                print("skipped", parts[0])\n    return crew\n\nfor robot in load("crew.txt"):\n    print(robot.name, robot.battery)`,
        ],
        check(r, again) {
          const other = again({}, { files: { 'crew.txt': 'A,1\nB\nC,x\nD,4' } });
          return (
            isFunction(r, 'load') ||
            gives(r, '[robot.name for robot in load("crew.txt")]', ['Moss', 'Ash']) ||
            gives(other, '[robot.battery for robot in load("crew.txt")]', [1, 4]) ||
            true
          );
        },
        onPass: () =>
          say(
            'Thirty names, from a file, into thirty robots. In the first week, that took you a whole evening.',
          ),
      },
      () => word('single responsibility'),
      {
        goal: 'Make strongest(crew) return the robot with the most battery, or None if the crew is empty',
        code: `${DRAWING}\ndef strongest(crew):\n    return crew[0]\n\ncrew = [Robot("Moss", 40), Robot("Fern", 90), Robot("Ash", 65)]\nprint(strongest(crew).name)`,
        learn: 'max(list, key=...)',
        hint: [
          'You can do it with a loop that remembers the best one so far. Or in one line: <code>max(crew, key=lambda robot: robot.battery)</code>. The part after <code>key=</code> is a tiny function: it says what to compare.',
          `${DRAWING}\ndef strongest(crew):\n    if not crew:\n        return None\n    return max(crew, key=lambda robot: robot.battery)\n\ncrew = [Robot("Moss", 40), Robot("Fern", 90), Robot("Ash", 65)]\nprint(strongest(crew).name)`,
        ],
        check: (r) =>
          isFunction(r, 'strongest') ||
          gives(r, 'strongest([Robot("A", 1), Robot("B", 9), Robot("C", 5)]).name', 'B') ||
          gives(r, 'strongest([Robot("A", 7)]).name', 'A') ||
          gives(r, 'strongest([])', null) ||
          true,
        onPass() {
          say('The lights in the kitchen go out. It does not matter. Everybody here glows.');
        },
      },
      { choice: 'first' },
      {
        goal: 'Finish send(self, power): the strongest robot does it. Return its name, or None if it cannot',
        code: `${DRAWING}\nclass Coast:\n    def __init__(self, crew):\n        self.crew = crew\n\n    def send(self, power):\n        best = max(self.crew, key=lambda robot: robot.battery)\n        return None\n\ncoast = Coast([Robot("Moss", 40), Robot("Fern", 90)])\nprint(coast.send(60))\nprint(coast.send(60))`,
        hint: [
          'If <code>best.battery < power</code>, return <code>None</code>. If not, take the power from <code>best.battery</code>, and return <code>best.name</code>.',
          `${DRAWING}\nclass Coast:\n    def __init__(self, crew):\n        self.crew = crew\n\n    def send(self, power):\n        best = max(self.crew, key=lambda robot: robot.battery)\n        if best.battery < power:\n            return None\n        best.battery = best.battery - power\n        return best.name\n\ncoast = Coast([Robot("Moss", 40), Robot("Fern", 90)])\nprint(coast.send(60))\nprint(coast.send(60))`,
        ],
        check(r) {
          const before = 'mine = Coast([Robot("A", 50), Robot("B", 80)])';
          return (
            gives(r, 'mine.send(60)', 'B', before) ||
            gives(r, 'mine.send(60)', null, `${before}\nmine.send(60)`) ||
            gives(r, 'mine.send(40)', 'A', `${before}\nmine.send(60)`) ||
            gives(r, 'mine.crew[1].battery', 20, `${before}\nmine.send(60)`) ||
            gives(r, 'mine.crew[1].battery', 80, `${before}\nmine.send(81)`) ||
            true
          );
        },
        onPass() {
          say('It works. You read a call, and before you can say a name, a light goes on.');
          wren(
            'cove here! moss has the tern! we have them, we have them, they are throwing up everywhere but we have them!',
          );
        },
      },
      {
        goal: 'The whole system: answer every call. Print "Tern: Fern" for each, or "Tern: nobody"',
        code: `${DRAWING}\n${COAST}\ncrew = [Robot("Moss", 40), Robot("Fern", 90), Robot("Ash", 65)]\ncoast = Coast(crew)\ncalls = [("Tern", 60), ("Marigold", 50), ("Gull", 80), ("Heron", 35)]\n\nfor ship, power in calls:\n    print(ship)`,
        hint: [
          'Keep what <code>coast.send(power)</code> gives back in a variable. If it <code>is None</code>, print nobody.',
          `${DRAWING}\n${COAST}\ncrew = [Robot("Moss", 40), Robot("Fern", 90), Robot("Ash", 65)]\ncoast = Coast(crew)\ncalls = [("Tern", 60), ("Marigold", 50), ("Gull", 80), ("Heron", 35)]\n\nfor ship, power in calls:\n    helper = coast.send(power)\n    if helper is None:\n        print(f"{ship}: nobody")\n    else:\n        print(f"{ship}: {helper}")`,
        ],
        check: (r) => prints(r, 'Tern: Fern\nMarigold: Ash\nGull: nobody\nHeron: Moss') || true,
        onPass() {
          say('Three ships have a light. The Gull has nobody. Nobody has eighty left.');
          pip('I HAVE EIGHTY.');
          say('It is very quiet for a moment, for a storm.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      first: {
        options: [
          [
            '"The biggest ship first."',
            () => abel('Two hundred and twelve people. I would have said the same.'),
          ],
          [
            '"Whoever called first."',
            () => {
              state.trust++;
              pip('A LIST IS IN ORDER. IT IS THE KINDEST THING ABOUT LISTS.');
            },
          ],
          [
            '"Whoever we can reach the fastest."',
            () => {
              state.trust++;
              abel('Then we help more of them. Good. Write that one down.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Let Pip shine for the Gull', () => finish('pip')],
          ['Ask every robot on the coast for a little', () => finish('all')],
          ['Take the hand lamp, and go up yourself', () => finish('you')],
        ],
      },
    },
    endings: {
      pip: [
        'Eighty',
        () =>
          `Pip goes up the stairs by itself. You taught it to do that. It stands in the great lamp and shines until the Gull is through, and then until everybody is through. When you get to the top, it is at one percent. "ONE," it says. "THAT IS NOT ZERO. THOSE ARE DIFFERENT." ${state.carry.thirty ? `${escapeHtml(thirty())} brings it a blanket.` : 'Number thirty brings it a blanket.'}`,
      ],
      all: [
        'Three from everybody',
        'You write one more loop. Thirty robots, three percent each. It is ninety, and it is more than enough. All along the coast, every light goes a tiny bit dimmer, and one light, for the Gull, goes on.',
      ],
      you: [
        'The thirty-first light',
        'You stand in the wind with a hand lamp until your arm shakes. It is not much. But the Gull only needs to know which way the land is, and you are the land. "Who was that?" they ask, later. Nobody says anything. Pip points at you.',
      ],
    },
    outro() {
      say(
        'In the morning, six ships lie in the harbour. On the wall there is a list with thirty names, and somebody has added yours.',
      );
      wren('dad says you started with one line. print, and two quotes. is that true?');
      pip('IT IS TRUE. IT SAID SOMETHING TO ME. IT WAS A GOOD LINE.');
      say(
        '<b>The end of the course.</b> You know variables, types, conditions, loops, lists, dictionaries, functions, errors, files, tests, classes and objects. That is what a first programming course teaches.',
        'To go on with your own computer: get Python from python.org, open the program called IDLE that comes with it, choose File and then New File, write your code, and press F5 to run it.',
        'You get good by building something small that is <b>yours</b>. Write the first line again. This time, nobody tells you what it should say.',
      );
    },
  },
};
