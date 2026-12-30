import { describe, expect, it } from 'vitest';
import { loadSql, newDatabase, query } from '../../src/engine/sql';
import { games } from '../../src/games';
import { address } from '../../src/games/networking/drawings';
import { joinGroups, takeApart } from '../../src/games/regex/drawings';
import { clauses, drawQuery } from '../../src/games/sql/drawings';
import { hotel } from '../../src/games/sql/hotel';

const placed = Object.values(games).filter((game) => game.wordsAt);

describe.each(placed.map((game) => [game.id, game] as const))('%s', (_, game) => {
  it('explains every word once, right after a goal that exists', () => {
    const names = Object.values(game.wordsAt!).flatMap((chapter) => Object.values(chapter).flat());
    expect([...names].sort()).toEqual(Object.keys(game.words!).sort());
    for (const [n, chapter] of Object.entries(game.wordsAt!)) {
      const goals = (game.chapters[+n].steps as any[] | undefined)?.map((step) => step.goal);
      // Pod 7 is built differently: its words belong to commands, and the play tests check them.
      for (const key of Object.keys(chapter))
        expect(goals || Object.keys(game.glossary), `chapter ${n}`).toContain(key);
    }
    expect(Object.keys(game.wordsAt!)).toEqual(['1', '2', '3', '4', '5']);
  });

  it('keeps them short, and the examples fit on a phone', () => {
    for (const [name, [means, why, example]] of Object.entries(game.words!)) {
      expect(`${means} ${why}`.split(' ').length, name).toBeLessThan(52);
      expect(example.length, name).toBeGreaterThan(3);
      if (/ {2}/.test(example))
        for (const line of example.split('\n')) expect(line.length, line).toBeLessThan(44);
    }
  });
});

it('takes a pattern apart, and loses nothing', () => {
  for (const pattern of [
    '\\b[A-Z]{2}-\\d{3}\\b',
    '".*?"',
    'harbou?r',
    '^\\d+ \\w+ \\w+, [A-Z]{2}-\\d{3}$',
    '(\\w+), (\\w+)',
    'Bergen|Lisbon',
    '[^A-Z\\d-]',
    'a{2,}\\)[(]',
  ]) {
    const pieces = takeApart(pattern);
    expect(pieces.map(([piece]) => piece).join('')).toBe(pattern);
    expect(
      joinGroups(pieces)
        .map(([piece]) => piece)
        .join(''),
    ).toBe(pattern);
    expect(pieces.length).toBeLessThan(13);
  }
  expect(takeApart('harbou?r')).toEqual([
    ['harbo', 'exactly this'],
    ['u?', 'exactly this, or not at all'],
    ['r', 'exactly this'],
  ]);
  expect(joinGroups(takeApart('(\\d+)x'))[0]).toEqual(['(\\d+)', 'group 1: a digit, one or more']);
});

it('counts the rows after every step of a query, and changes nothing', async () => {
  await loadSql();
  expect(clauses("SELECT a FROM b WHERE c = 'from here' ORDER BY d")).toEqual({
    SELECT: 'a',
    FROM: 'b',
    WHERE: "c = 'from here'",
    'ORDER BY': 'd',
  });
  const db = newDatabase(hotel());
  const draw = (sql: string) => {
    const [says, picture] = drawQuery(db, sql, query(db, sql)) || ['', ''];
    return `${says} ${picture}`.replace(/<[^>]+>/g, ' ');
  };
  const missing = `SELECT DISTINCT stays.room FROM stays
    LEFT JOIN rooms ON rooms.number = stays.room WHERE rooms.number IS NULL`;
  expect(draw(missing)).toContain('LEFT JOIN');
  expect(draw(missing)).toContain('in rooms: 46 rows');
  expect(draw('SELECT * FROM stays WHERE room = 313;')).toContain('room = 313: 6 rows');
  expect(draw('SELECT * FROM stays WHERE id IN (SELECT 1)')).toBe(' ');
});

it('puts an address on the right street', () => {
  const plain = (ip: string) => address(ip).replace(/<[^>]+>/g, ' ');
  expect(plain('10.20.4.70/27')).toContain('10.20.4.64/27');
  expect(plain('10.20.1.77/22')).toContain('10.20.0.0/22');
  expect(plain('10.0.5.10/24')).toMatch(/10\.0\.5 .* 10 /);
});
