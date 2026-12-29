import { expect, it } from 'vitest';
import { runPython } from '../../src/engine/python';
import { chapters } from '../../src/games/python2/chapters';

const tasks = (chapters[1].steps as any[]).filter((step) => step.goal);
/** What the story says about some code, for the task whose goal contains `goal`. */
const says = (goal: string, code: string) => {
  const task = tasks.find((step) => step.goal.includes(goal));
  const again = (vars: any) => runPython(code, vars);
  const result = again(task.set || {});
  return result.err ? `${result.err.t}: ${result.err.m}` : task.check(result, again);
};
const DRAWING =
  'class Robot:\n    def __init__(self, name, battery):\n        self.name = name\n        self.battery = battery\n';

it('no task is finished before the player does something', () => {
  for (const task of tasks) expect(says(task.goal, task.code), task.goal).not.toBe(true);
});

it('says something useful about the usual mistakes', () => {
  const mistakes: [goal: string, code: string, says: string][] = [
    ['call it moss', 'class Robot:\n    pass\nmoss = Robot', 'second name for the drawing'],
    ['call it moss', 'class Robot:\n    pass\nrobot = Robot()', 'There is no'],
    ['the name "Moss"', 'class Robot:\n    pass\nmoss = Robot()\nmoss.name = "moss"', 'should be'],
    [
      'Finish the drawing',
      'class Robot:\n    def __init__(self, name, battery):\n        self.name = name\n        self.battery = 80\nmoss = Robot("Moss", 80)',
      'Robot("Ivy", 5).battery',
    ],
    [
      'Finish the drawing',
      'class Robot:\n    def __init__(name, battery):\n        self.name = name\nmoss = Robot("Moss", 80)',
      'TypeError: Robot.__init__() takes 2 positional arguments but 3 were given',
    ],
    [
      'take 10 from Moss',
      `${DRAWING}moss = Robot("Moss", 80)\nfern = moss\nfern.name = "Fern"\nfern.battery = 35`,
      'moss.battery',
    ],
    [
      'for every name',
      `${DRAWING}crew = []\nfor name in names:\n    crew.append(name)`,
      'not a robot',
    ],
    [
      'for every name',
      `${DRAWING}crew = [Robot("Ash", 100), Robot("Bay", 100), Robot("Cove", 100), Robot("Dune", 100), Robot("Elm", 100)]`,
      'works for any list',
    ],
    [
      'Write report',
      `${DRAWING}\n    def report(self):\n        return "Moss: 70%"\nmoss = Robot("Moss", 70)`,
      'every robot would say it',
    ],
    [
      'Write report',
      `${DRAWING}\n    def report(self):\n        print(f"{self.name}: {self.battery}%")\nmoss = Robot("Moss", 70)`,
      'return',
    ],
  ];
  const plain = (text: string) =>
    String(text)
      .replace(/&#34;/g, '"')
      .replace(/&#39;/g, "'");
  for (const [goal, code, part] of mistakes) expect(plain(says(goal, code)), code).toContain(part);
});

it('gives the picture the robots that the code made', () => {
  const result = runPython(`${DRAWING}a = Robot("A", 1)\ncrew = [a, Robot("B", 2)]\nn = 3`);
  expect(result.objects()).toEqual([
    { is: 'Robot', name: 'A', battery: 1 },
    { is: 'Robot', name: 'B', battery: 2 },
  ]);
  expect(result.classes()).toEqual([{ name: 'Robot', methods: ['__init__'] }]);
});
