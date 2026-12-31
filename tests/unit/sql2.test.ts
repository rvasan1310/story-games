/** Eleven Minutes: every hint works, nothing passes by accident, and typical mistakes get a good answer. */
import { beforeAll, expect, it } from 'vitest';
import { games } from '../../src/games';
import { loadSql, query } from '../../src/engine/sql';
import { drawQuery } from '../../src/engine/sql/drawings';
import { setGame, setState, startLog, state } from '../../src/engine/state';
import { said } from './helpers/page';

beforeAll(loadSql);
const game = games.sql2;
const plain = (html: string) => html.replace(/<[^>]+>/g, '');

function begin(n: number, task: any) {
  setGame(game);
  startLog({});
  setState({
    chapter: n,
    step: 99,
    meter: 9999,
    trust: 0,
    carry: {},
    chips: [],
    choice: null,
    over: false,
    ...game.newState(game.chapters[n]),
  });
  const result = { passed: false };
  state.task = { ...task, learn: [], onPass: () => (result.passed = true) };
  said.length = 0;
  return result;
}
const tasks = Object.entries(game.chapters).flatMap(([n, chapter]) =>
  chapter
    .steps!.filter((step: any) => step.goal)
    .map((step: any) => [+n, step.goal, step] as const),
);

it.each(tasks)('chapter %i: %s', (n, goal, task) => {
  // What the editor starts with is not the answer yet.
  const start = begin(n, task);
  game.run(task.code);
  expect(start.passed, 'the code that is there already').toBe(false);
  // Every hint is.
  const result = begin(n, task);
  const answer = task.hint[1];
  game.run(answer);
  expect(result.passed, plain(said.join('\n'))).toBe(true);
  // And there is a picture for it, with real numbers.
  const [says, picture] = drawQuery(state.db, answer, query(state.db, answer))!;
  expect(says + picture).not.toMatch(/undefined|NaN/);
  expect(picture.match(/class="node/g)!.length).toBeGreaterThan(1);
  // The right answer of another task is not right here.
  for (const [, other, { hint }] of tasks) {
    if (other === goal) continue;
    let passed = false;
    state.task = { ...task, learn: [], onPass: () => (passed = true) };
    game.run(hint[1]);
    expect(passed, `answered with: ${other}`).toBe(false);
  }
});

/** [goal, what the player types, true or a part of the reply] */
const TYPED: [string, string, true | RegExp][] = [
  ['Show each train_id', 'SELECT AVG(late) FROM runs', /one for each/],
  [
    'column called average',
    'SELECT train_id, ROUND(AVG(late), 1) FROM runs GROUP BY 1',
    /the way the task asks/,
  ],
  [
    'average of more than 5',
    'SELECT t.name, ROUND(AVG(r.late),1) FROM runs r JOIN trains t ON t.id = r.train_id WHERE r.late > 5 GROUP BY t.name',
    /HAVING/,
  ],
  [
    'average of more than 5',
    'WITH a AS (SELECT train_id, AVG(late) AS x FROM runs GROUP BY train_id) SELECT name, ROUND(x, 1) FROM a JOIN trains ON id = train_id WHERE x > 5',
    true,
  ],
  [
    'Follow trip 12',
    'SELECT s.name, p.planned, p.late FROM stops p JOIN stations s ON s.id = p.station_id WHERE p.run_id = 12 ORDER BY s.name',
    /wrong order/,
  ],
  [
    "the word 'late'",
    "SELECT s.name, IIF(p.late > 5, 'late', 'on time') FROM stops p JOIN stations s ON s.id = p.station_id WHERE p.run_id = 12 ORDER BY s.km",
    true,
  ],
  [
    'List all stations',
    "SELECT name + ', km ' + km FROM stations ORDER BY km",
    /only adds numbers/,
  ],
  ['when it was closed', "SELECT name, IFNULL(closed, 'open') FROM stations", true],
  [
    'less late than its own',
    'SELECT day, late FROM runs WHERE train_id = 4 AND late < 10',
    /the way the task asks/,
  ],
  [
    'a night when late was 0',
    'SELECT DISTINCT s.name FROM staff s JOIN runs r ON r.driver_id = s.id WHERE r.train_id = 4 AND r.late = 0',
    true,
  ],
  [
    'no stop exists',
    'SELECT s.name FROM stations s WHERE NOT EXISTS (SELECT * FROM stops p)',
    /belong to this station/,
  ],
  [
    'no stop exists',
    'SELECT name FROM stations WHERE id NOT IN (SELECT station_id FROM stops)',
    /the way the task asks/,
  ],
  [
    'name of that boss',
    'SELECT s.name, b.name FROM staff s JOIN staff b ON s.id = b.boss_id',
    /wrong way round/,
  ],
  [
    'from tickets, each one once',
    'SELECT name FROM tin UNION ALL SELECT name FROM tickets',
    /Leave out the ALL/,
  ],
  ['The page for the board', 'DELETE FROM tin', /only needs you to look/],
  [
    'One number',
    'SELECT SUM(k.price) FROM tickets k JOIN runs r ON r.id = k.run_id JOIN tin t ON t.day = r.day WHERE r.train_id = 4',
    /some of the values are not/,
  ],
];
it.each(TYPED)('%s: %s', (goal, sql, want) => {
  const [n, , task] = tasks.findLast(([, one]) => one.includes(goal))!;
  const result = begin(n, task);
  game.run(sql);
  const reply = plain(said.join('\n'));
  expect(result.passed, reply).toBe(want === true);
  if (want !== true) expect(reply).toMatch(want);
});

it('tells the truth about its numbers', () => {
  begin(1, tasks[0][2]);
  const one = (sql: string) => query(state.db, sql).rows[0][0];
  expect(
    one(
      'SELECT SUM(k.price) FROM tickets k JOIN runs r ON r.id = k.run_id JOIN tin t ON t.day = r.day WHERE r.train_id = 4',
    ),
  ).toBe(74715);
  expect(
    one('SELECT SUM(k.price) FROM tickets k JOIN runs r ON r.id = k.run_id WHERE r.train_id = 4'),
  ).toBe(9055);
  expect(one('SELECT SUM(paid) FROM tin')).toBe(860);
  expect(one('SELECT COUNT(DISTINCT name) FROM tin')).toBe(12);
  expect(one('SELECT COUNT(*) FROM (SELECT name FROM tin UNION SELECT name FROM tickets)')).toBe(
    82,
  );
  expect(
    one('SELECT ROUND(AVG(n), 1) FROM (SELECT COUNT(*) AS n FROM tickets GROUP BY run_id)'),
  ).toBe(10.4);
  const page = tasks.at(-1)![2];
  expect(query(state.db, page.want).rows).toEqual([
    ['Coaster', -966, 'loses'],
    ['Harbour Line', 306, 'earns'],
    ['Morning Star', 289, 'earns'],
    ['Vesper', 675, 'earns'],
  ]);
});
