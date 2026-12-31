import { expect, it } from 'vitest';
import { GAME_IDS } from '../../src/engine/state';
import { games } from '../../src/games';
import { why } from '../../src/games/shared/why';

it('every game says what it is good for, in few words', () => {
  expect(Object.keys(why).sort()).toEqual([...GAME_IDS].sort());
  for (const [id, { what, who, after, chapters }] of Object.entries(why)) {
    expect(`${what} ${who} ${after}`.split(/\s+/).length, id).toBeLessThan(75);
    expect(chapters, id).toHaveLength(Object.keys(games[id].chapters).length);
    for (const line of chapters) expect(line.split(/\s+/).length, line).toBeLessThan(40);
  }
});
