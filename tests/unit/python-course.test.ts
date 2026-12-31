import { describe, expect, it } from 'vitest';
import { runPython } from '../../src/engine/python';
import { games } from '../../src/games';

/** What a task says about some code. True means that it is right. */
const judge = (task: any, code: string) => {
  const again = (vars?: any, world = {}) =>
    runPython(code, vars || task.set, { files: task.files, input: task.input, ...world });
  const result = again();
  return result.err ? `${result.err.t}: ${result.err.m}` : task.check(result, again);
};
const parts = ['python', 'python2', 'python4', 'python3'];
const tasks = parts.flatMap((id) =>
  Object.entries(games[id].chapters).flatMap(([n, chapter]) =>
    (chapter.steps as any[])
      .filter((s) => s.goal)
      .map((task) => [`${id} ${n}: ${task.goal}`, task]),
  ),
) as [string, any][];

describe('the Python course', () => {
  it.each(tasks)('%s', (_, task) => {
    expect(judge(task, task.hint[1])).toBe(true);
    expect(judge(task, task.code)).not.toBe(true);
    expect(judge(task, '')).not.toBe(true);
    expect(task.goal.length).toBeLessThan(100);
  });

  it('teaches everything on the cheat sheet, and explains every word once', () => {
    for (const id of parts) {
      const story = Object.values(games[id].chapters)
        .flatMap((c) => c.steps as any[])
        .map((s) => (typeof s === 'function' ? String(s) : ''))
        .join('\n');
      for (const name of Object.keys(games[id].words!))
        expect(
          story.split(new RegExp(`word\\)?\\([^)]*["'\`]${name}["'\`]`)).length,
          `${id}: ${name}`,
        ).toBe(2);
      const learned = Object.values(games[id].chapters).flatMap((c) =>
        (c.steps as any[]).flatMap((s) => s.learn || []),
      );
      for (const name of Object.keys(games[id].glossary)) expect(learned, id).toContain(name);
      for (const name of learned) expect(Object.keys(games[id].glossary), id).toContain(name);
      for (const c of Object.values(games[id].chapters))
        for (const name of c.teach)
          expect(games[id].glossary, `${id} ${c.name}`).toHaveProperty([name]);
    }
  });

  it('has a short example for every word that really shows what it says', () => {
    for (const id of parts)
      for (const [name, [, , code, shows]] of Object.entries(games[id].words!)) {
        const { shown, err } = runPython(code, {}, { input: ['Ada'] });
        expect((shown + (err ? `${err.t}: ${err.m}` : '')).trim(), name).toBe(shows);
        expect(code.split('\n').length, name).toBeLessThan(16);
        // So that it fits on a phone.
        for (const line of code.split('\n')) expect(line.length, line).toBeLessThan(41);
      }
  });

  it('rolls the same numbers again for a saved game, and other ones for the next run', () => {
    const roll = (seed: number) =>
      runPython('import random\nx = [random.randint(1, 100) for i in range(5)]', {}, { seed }).v(
        'x',
      );
    expect(roll(3)).toEqual(roll(3));
    expect(roll(3)).not.toEqual(roll(4));
  });

  it('answers the usual mistakes of parts 2, 3 and 4', () => {
    const says = (goal: string, code: string) =>
      String(judge(tasks.find(([name]) => name.includes(goal))![1], code));
    const mistakes: [string, string, string][] = [
      ['number of the next page', 'page = input("Which page? ")\nprint(page + "1")', 'glued'],
      ['clean version', 'line.strip().lower()\nclean = line', 'a <b>new</b> text'],
      ['first letter of the name', 'print(name[1])\nprint(name[-1])', 'number 0'],
      ['how many different boats', 'print(3)', 'should print <b>1</b>'],
      ['the average is wrong', 'average = 18 / 3', 'not for four'],
      ['raise a ValueError', 'def power(level):\n    return level', 'eyebrows'],
      [
        'take 10 from the battery',
        'class Robot:\n    def __init__(self, name, battery):\n        self.name = name\n        self.battery = battery\n    def work(self):\n        battery = self.battery - 10',
        'only a variable inside',
      ],
      [
        'empty list called houses',
        'class Lighthouse:\n    def __init__(self, name):\n        self.name = name\nclass Coast:\n    houses = []\n    def add(self, house):\n        self.houses.append(house)\ncoast = Coast()',
        'share one list',
      ],
      ['even if number', 'print("odd")', '<b>even</b>'],
      [
        'stop the loop at the first 0',
        'for level in levels:\n    if level:\n        print(level)',
        'use <code>break</code>',
      ],
      ['Roll a die', 'import random\nroll = random.randint(0, 6)\nprint(roll)', 'not on a die'],
      ['Roll a die', 'import random\nroll = random.randint(1, 5)\nprint(roll)', 'never came up'],
      ['Make smallest', 'def smallest(numbers):\n    return min(numbers)', 'without'],
      ['Swap the first', 'keys[0] = keys[-1]\nkeys[-1] = keys[0]', 'the 217 is lost'],
      [
        'for a sorted list',
        'def find(keys, wanted):\n    for i in range(len(keys)):\n        if keys[i] == wanted:\n            return i\n    return -1',
        'throw half away',
      ],
      ['Make add_up', 'def add_up(n):\n    return sum(range(n + 1))', 'call itself'],
      ['Make add_up', 'def add_up(n):\n    return n + add_up(n - 1)', 'maximum recursion depth'],
      ['Make count(box)', 'def count(box):\n    return 1 + len(box["inside"])', 'a tin inside'],
    ];
    for (const [goal, code, part] of mistakes) expect(says(goal, code), goal).toContain(part);
  });
});
