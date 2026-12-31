import { expect, it } from 'vitest';
import { games } from '../../src/games';
import { examples } from '../../src/games/shared/examples';

const words = (text: string) => text.split(/\s+/).length;

it('everything in every cheat sheet has a short example', () => {
  expect(Object.keys(examples).sort()).toEqual(Object.keys(games).sort());
  for (const [id, game] of Object.entries(games)) {
    expect(Object.keys(examples[id]).sort(), id).toEqual(Object.keys(game.glossary).sort());
    for (const [name, [, does, when]] of Object.entries(examples[id])) {
      for (const text of [does, when]) {
        expect(words(text), `${id}: ${name}`).toBeGreaterThan(1);
        expect(words(text), `${id}: ${name}`).toBeLessThan(26);
      }
    }
  }
});

it('regex examples find what they say', () => {
  const find = (name: string, text: string) => text.match(new RegExp(examples.regex[name][0], 'g'));
  expect(find('[abc]', 'gray grey gruy')).toEqual(['gray', 'grey']);
  expect(find('\\b', 'cat category')).toEqual(['cat']);
  expect(find('greedy', '<b>hi</b>')).toEqual(['<b>hi</b>']);
  expect(find('.*?', '<b>hi</b>')).toEqual(['<b>', '</b>']);
  expect(find('{2,4}', '42 2026 7')).toEqual(['42', '2026']);
  expect('Ada Quill'.replace(/(\w+) (\w+)/, examples.regex.$1[0])).toBe('Quill Ada');
});
