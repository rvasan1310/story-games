/** Nine Hundred Umbrellas: plays every chapter with its hints, and tries a lot of other things on the way. */
import { beforeAll, expect, it } from 'vitest';
import { games } from '../../src/games';
import { loadSql, query } from '../../src/engine/sql';
import { probe } from '../../src/engine/sql/game';
import { drawQuery } from '../../src/engine/sql/drawings';
import { setGame, setState, startLog, state } from '../../src/engine/state';
import { said } from './helpers/page';

beforeAll(loadSql);
const game = games.sql3;
const plain = (html: string) => html.replace(/<[^>]+>/g, '');

/** [part of the goal, what the player types, true or a part of the reply]. All of it comes before the hint. */
const TYPED: [string, string, true | RegExp][] = [
  [
    'Make a table called umbrellas',
    'CREATE TABLE umbrella (id INTEGER, colour TEXT, stand TEXT)',
    /no table called umbrellas/,
  ],
  [
    'Make a table called umbrellas',
    'CREATE TABLE umbrellas (id INTEGER, color TEXT, stand TEXT)',
    /no column called colour/,
  ],
  [
    'Make a table called umbrellas',
    'CREATE TABLE umbrellas (id INTEGER, colour TEXT, stand TEXT, x TEXT)',
    /only these columns/,
  ],
  [
    'Make a table called umbrellas',
    'CREATE TABLE umbrellas (id INTEGER colour TEXT)',
    /Error|column/,
  ],
  ['Make a table called umbrellas', 'DROP TABLE umbrellas', /does not allow it/],
  ['Put in three', "INSERT INTO umbrellas VALUES (1, 'red', 'Harbour')", /3 rows/],
  ['Put in three', "INSERT INTO umbrellas VALUES (1, 'red')", /number of values/],
  [
    'umbrellas again',
    'CREATE TABLE umbrellas (id INTEGER PRIMARY KEY, colour TEXT, stand TEXT)',
    /without a colour/,
  ],
  [
    'umbrellas again',
    'CREATE TABLE umbrellas (id INTEGER, colour TEXT NOT NULL, stand TEXT)',
    /same number/,
  ],
  [
    'umbrellas again',
    'CREATE TABLE umbrellas (id INTEGER PRIMARY KEY, colour TEXT NOT NULL, stand TEXT NOT NULL)',
    /can be empty/,
  ],
  ['with the number 2', "INSERT INTO umbrellas VALUES (4, 'yellow', 'Market')", /still free/],
  ['with the number 2', 'INSERT INTO umbrellas VALUES (4, NULL, NULL)', /NOT NULL/],
  [
    'Make a table members',
    'CREATE TABLE members (id INT PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE, deposit INTEGER DEFAULT 5)',
    /in full/,
  ],
  [
    'Make a table members',
    'CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE, deposit INTEGER)',
    /DEFAULT 5/,
  ],
  [
    'Make a table members',
    'CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, deposit INTEGER DEFAULT 5)',
    /same phone/,
  ],
  ['Add Odile', "INSERT INTO members (name, phone) VALUES ('Odile', '100')", /values are not/],
  [
    'Make a table loans',
    'CREATE TABLE loans (id INTEGER PRIMARY KEY, member_id INTEGER, umbrella_id INTEGER, day TEXT NOT NULL)',
    /member 999/,
  ],
  [
    'Make a table loans',
    'CREATE TABLE loans (id INTEGER PRIMARY KEY, member_id INTEGER REFERENCES members (id), umbrella_id INTEGER, day TEXT NOT NULL)',
    /umbrella 1200/,
  ],
  [
    'Fill loans',
    'INSERT INTO loans (member_id, umbrella_id, day) SELECT m.id, s.umbrella_id, s.day FROM scraps s JOIN members m ON m.name = s.name',
    /Only \d+ of the 210/,
  ],
  ['Add a column state', "ALTER TABLE umbrellas ADD COLUMN state TEXT DEFAULT 'good'", /spider/],
  [
    'Add a column state',
    "ALTER TABLE umbrellas ADD COLUMN state TEXT CHECK (state IN ('good', 'broken', 'lost'))",
    /All 900/,
  ],
  ['Set the state', "UPDATE umbrellas SET state = 'broken'", /all nine hundred/],
  ['Set the state', "UPDATE umbrellas SET state = 'spider' WHERE id = 88", /breaks a rule/],
  ['Say BEGIN', "UPDATE boxes SET coins = coins - 40 WHERE stand = 'Harbour'", /nothing has begun/],
  ['Say BEGIN', 'COMMIT', /Not yet/],
  [
    'In one transaction: 40',
    "UPDATE boxes SET coins = coins - 40 WHERE stand = 'Harbour'; UPDATE boxes SET coins = coins + 40 WHERE stand = 'Station'",
    /no BEGIN/,
  ],
  [
    'In one transaction: 40',
    "BEGIN; UPDATE boxes SET coins = coins - 400 WHERE stand = 'Harbour'; COMMIT",
    /breaks a rule/,
  ],
  ['In one transaction: 40', 'COMMIT', /Nothing has begun/],
  [
    'In one transaction: 40',
    'BEGIN; UPDATE boxes SET coins = coins - 4; COMMIT',
    /as they were before/,
  ],
  ['In one transaction: 40', 'BEGIN', /It has begun/],
  ['In one transaction: 40', 'BEGIN', /already/],
  [
    'In one transaction: 40',
    "UPDATE boxes SET coins = coins - 40 WHERE stand = 'Harbour'",
    /first step is done/,
  ],
  ['In one transaction: 40', 'ROLLBACK', /as it was before/],
  ['Take back everything', 'COMMIT', /Stop!/],
  ['Take back everything', 'SELECT 1', /still gone/],
  ['Ask how the', 'SELECT * FROM loans WHERE umbrella_id = 313', /goes in front/],
  ['Make an index', 'CREATE INDEX loans_by_umbrella ON loans (member_id)', /does not help/],
  [
    'For every loan',
    'SELECT umbrella_id, member_id, ROW_NUMBER() OVER (ORDER BY id DESC) FROM loans',
    /one long line/,
  ],
  [
    'For every loan',
    'SELECT umbrella_id, member_id, ROW_NUMBER() OVER (PARTITION BY umbrella_id ORDER BY id) FROM loans',
    /oldest/,
  ],
  [
    'Save this question',
    'CREATE TABLE last_loans AS SELECT umbrella_id, member_id FROM loans',
    /copy/,
  ],
  [
    'Save this question',
    'CREATE VIEW last_loans AS SELECT umbrella_id, member_id FROM loans',
    /900 rows/,
  ],
  ['sum of all coins up to', 'SELECT day, coins, SUM(coins) OVER () FROM days', /empty brackets/],
  ['Put his words', 'SELECT name, deposit FROM members', /the way the task asks/],
  [
    'with a ? instead',
    "SELECT name, deposit FROM members WHERE name = '?'",
    /only a question mark/,
  ],
  ['with a ? instead', "SELECT name, deposit FROM members WHERE name = ''", /no \? in it/],
  ['deposit back', 'UPDATE members SET deposit = 5', /of 60 deposits were right/],
  [
    'deposit back',
    'UPDATE members SET deposit = (SELECT y.deposit FROM members_yesterday y WHERE y.id = members.id)',
    /no BEGIN/,
  ],
  ['view called for_stands', 'CREATE VIEW for_stands AS SELECT * FROM members', /can still see/],
  ['only once on the same day', 'CREATE UNIQUE INDEX once_a_day ON payouts (day)', /too strict/],
  [
    'only once on the same day',
    'CREATE INDEX once_a_day ON payouts (member_id, day)',
    /pay the same person twice/,
  ],
];

const typed = new Set<string>();
// Chapter 4 has twelve thousand rows, and GitHub's computers are slow. So it gets a whole minute.
it.each([1, 2, 3, 4, 5])(
  'chapter %i',
  (n) => {
    setGame(game);
    startLog({});
    const chapter = game.chapters[n];
    setState({
      chapter: n,
      step: 99,
      meter: 99999,
      trust: 0,
      carry: {},
      chips: [],
      choice: null,
      over: false,
      ...game.newState(chapter),
    });
    chapter.intro!();
    for (const step of chapter.steps! as any[]) {
      if (typeof step === 'function') step();
      if (!step.goal) continue;
      let passed = false;
      const run = (sql: string) => {
        state.task = { ...step, learn: [], onPass: () => (passed = true) };
        said.length = 0;
        game.run(sql);
        return plain(said.join('\n'));
      };
      if (step.code.trim()) run(step.code);
      expect(passed, `${step.goal}: the code that is there already`).toBe(false);
      if (state.open && !/Take back|coins out of|How many rows/.test(step.goal)) run('ROLLBACK');
      if (/In one transaction/.test(step.goal) && state.open) run('ROLLBACK');
      for (const [goal, sql, want] of TYPED) {
        if (!step.goal.includes(goal)) continue;
        typed.add(goal + sql);
        const reply = run(sql);
        expect(passed, `${sql}\n${reply}`).toBe(want === true);
        if (want !== true) expect(reply, sql).toMatch(want);
      }
      const answer = step.hint[1];
      // There is a picture for it, with real numbers.
      if (!step.fails) {
        const looks = /^\s*(select|with|explain)/i.test(answer)
          ? query(state.db, answer, step.bind)
          : { columns: [], rows: [] };
        const [says, picture] = drawQuery(state.db, answer, looks)!;
        expect(says + picture, answer).not.toMatch(/undefined|NaN/);
      }
      const reply = run(answer);
      expect(passed, `${answer}\n${reply}`).toBe(true);
      step.onPass?.();
      expect(plain(said.join('\n'))).not.toMatch(/undefined|NaN|null/);
      game.scene();
    }
    // Nothing is left open, and everything that was changed is still there.
    expect(state.open).toBe(false);
    expect(probe('SELECT 1')).toBe(true);
    expect(() => state.db.run('BEGIN; COMMIT')).not.toThrow();
  },
  60_000,
);
it('has tried everything in the list', () =>
  expect(TYPED.filter(([goal, sql]) => !typed.has(goal + sql))).toEqual([]));

it('says true things about its numbers', () => {
  const one = (n: number, sql: string) =>
    query(game.newState(game.chapters[n]).db, sql).rows.map((row) => row.join(' '));
  expect(one(2, "SELECT umbrella_id FROM scraps WHERE phone = '117' LIMIT 1")).toEqual(['593']);
  expect(one(2, 'SELECT name FROM members WHERE id = 17')).toEqual(['Ada Moss']);
  expect(one(2, "SELECT COUNT(*) FROM scraps WHERE phone = '117'")).toEqual(['4']);
  expect(one(4, 'SELECT COUNT(*) FROM loans WHERE umbrella_id = 313')).toEqual(['13']);
  expect(
    one(
      4,
      'SELECT COUNT(DISTINCT umbrella_id), COUNT(DISTINCT member_id), MIN(day), MAX(day) FROM loans',
    ),
  ).toEqual(['900 60 2020-11-01 2026-10-31']);
});
