import { expect, it } from 'vitest';
import { GAME_IDS } from '../../src/engine/state';
import { cards } from '../../src/games';
import { games } from './helpers/games';

it('every game says what it is good for, in few words', () => {
  expect(Object.keys(games).sort()).toEqual([...GAME_IDS].sort());
  for (const [id, game] of Object.entries(games)) {
    const { what, who, after, chapters } = game.why;
    expect(`${what} ${who} ${after}`.split(/\s+/).length, id).toBeLessThan(75);
    expect(chapters, id).toHaveLength(Object.keys(game.chapters).length);
    for (const line of chapters) expect(line.split(/\s+/).length, line).toBeLessThan(40);
  }
});

it('the card on the front page knows how many chapters a story has', () => {
  for (const [id, game] of Object.entries(games))
    expect(Object.keys(game.chapters).map(Number), id).toEqual(
      Array.from({ length: cards[id].length }, (_, i) => i + 1),
    );
  for (const { id, partOf, poster } of Object.values(cards))
    expect(!!partOf || !!poster, `${id} needs a picture for the front page`).toBe(true);
});
