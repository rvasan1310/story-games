import { expect, it } from 'vitest';
import { addProgress, makeCode, readCode } from '../../src/engine/save-code';
import { emptySave } from '../../src/engine/state';
import { loadGame } from '../../src/games';
import { games } from './helpers/games';

/** Makes a code out of anything, the way somebody could by hand. */
const forge = (data: any) => makeCode({ sql: { ...emptySave(), ...data } });

/** Everything finished, which makes the longest code there is. */
const everything = () =>
  Object.fromEntries(
    Object.values(games).map((game) => {
      const chapters = Object.entries(game.chapters);
      const save = emptySave();
      save.done = Object.fromEntries(chapters.map(([n, c]) => [n, Object.keys(c.endings)]));
      save.cmds = Object.keys(game.glossary);
      save.carry = { trust: 3, e1: Object.keys(game.chapters[1].endings)[0] };
      save.review = {
        asked: Object.fromEntries(game.review!.questions.map((q) => [q.id, 2])),
        missed: [game.review!.questions[0].id],
        last: [9, 10],
      };
      return [game.id, save];
    }),
  );

it('brings back everything, and stays short enough to send in a message', async () => {
  const saves = everything();
  const code = await makeCode(saves);
  expect(code).toMatch(/^STORY1-[\w-]+$/);
  expect(code.length).toBeLessThan(12_000);
  const back = await readCode(` ${code.slice(0, 50)}\n${code.slice(50)} `, loadGame);
  for (const id of Object.keys(games)) {
    const { done, cmds, carry, review } = saves[id];
    expect(back[id]).toEqual({ done, cmds, carry, review });
  }
});

it('keeps only what is real', async () => {
  const code = await forge({
    done: { 1: ['up', 'cheat', 7], 9: ['up'], constructor: ['up'] },
    cmds: ['WHERE', '<img src=x>', 'toString'],
    carry: { trust: 2, bad: '<img src=x onerror=alert(1)>', list: [1], 'x y': 1, key: 1 },
    review: { asked: { where: 2, fake: 3, like: 'x' }, missed: ['join', 'fake'], last: [99, 10] },
  });
  expect((await readCode(code, loadGame)).sql).toEqual({
    done: { 1: ['up'] },
    cmds: ['WHERE'],
    carry: { trust: 2, key: 1 },
    review: { asked: { where: 2 }, missed: ['join'], last: null },
  });
});

it('refuses codes that are broken', async () => {
  const code = await makeCode(everything());
  for (const bad of ['', 'hello', 'STORY1-', 'STORY1-!!!', code.slice(0, -30), code.slice(5)])
    await expect(readCode(bad, loadGame), bad).rejects.toThrow();
});

it('survives a save with nonsense in every field', async () => {
  for (const junk of [null, 5, 'x', [], { a: null }]) {
    const code = await makeCode({
      sql: { ...emptySave(), done: { 1: junk }, cmds: ['x'], carry: junk, review: junk } as any,
    });
    expect((await readCode(code, loadGame)).sql.done).toEqual({});
  }
});

it('adds progress without losing any', () => {
  const mine = emptySave();
  mine.done = { 1: ['up'], 2: ['ask'] };
  mine.run = { ch: 3, log: ['x'], carry: {} };
  const theirs = emptySave();
  theirs.done = { 1: ['read'], 3: ['knock'] };
  addProgress(mine, theirs);
  expect(mine.done).toEqual({ 1: ['up', 'read'], 2: ['ask'], 3: ['knock'] });
  expect(mine.run?.ch).toBe(3);
});
