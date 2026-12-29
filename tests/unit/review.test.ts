import { beforeAll, describe, expect, it } from 'vitest';
import { loadSql } from '../../src/engine/sql';
import { games } from '../../src/games';
import { check, review } from '../../src/games/sql/review';

beforeAll(loadSql);
const { questions } = review;
const find = (id: string) => questions.find((q) => q.id === id)!;

describe.each(Object.values(games).map((game) => [game.id, game] as const))('%s', (id, game) => {
  const { questions, check } = game.review!;

  it('has sensible questions that cover the whole cheat sheet', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions) if (q.options) expect(q.options, q.id).toContain(q.answer);
    for (const n of Object.keys(game.chapters).map(Number))
      expect(questions.filter((q) => q.chapter === n).length).toBeGreaterThanOrEqual(3);
    expect(new Set(questions.map((q) => q.idea))).toEqual(new Set(Object.keys(game.glossary)));
  });

  it('accepts its own answers, and no answer that belongs to another question', () => {
    // These really are right for both questions.
    const fine = ['ls/hidden', 'ls/owners', 'columns/order'];
    const typed = questions.filter((q) => !q.options);
    for (const q of typed)
      for (const other of typed) {
        if (fine.includes(`${q.id}/${other.id}`)) continue;
        const right = check(q, other.answer).result === 'right';
        expect(right, `${id}: ${q.id} answered with ${other.id}`).toBe(q === other);
      }
  });
});

it('SQL: accepts other correct ways to write it', () => {
  for (const [id, sql] of [
    ['where', "select id, name, kind, price from dishes where kind like 'dessert';"],
    ['left', 'SELECT name FROM dishes WHERE id NOT IN (SELECT dish_id FROM orders)'],
    ['limit', 'SELECT name, price FROM dishes WHERE price = (SELECT MAX(price) FROM dishes)'],
    ['distinct', 'SELECT city FROM waiters GROUP BY city'],
    ['join', 'SELECT day, name FROM dishes JOIN orders ON dishes.id = dish_id'],
    ['insert', "INSERT INTO dishes VALUES (11, 'Lemon ice', 'dessert', 8)"],
    ['update', 'UPDATE dishes SET price = 15 WHERE id = 2'],
  ])
    expect(check(find(id), sql).result, sql).toBe('right');
});

it('SQL: rejects near misses and says why', () => {
  for (const [id, sql, result, message] of [
    ['order', 'SELECT name, price FROM dishes', 'wrong', 'wrong order'],
    ['order', 'SELECT name, price FROM dishes ORDER BY price DESC', 'wrong', 'wrong order'],
    ['like', "SELECT name FROM dishes WHERE name LIKE 'soup%'", 'wrong', 'did not show any rows'],
    ['and', "SELECT name FROM dishes WHERE kind = 'dessert'", 'wrong', 'should find 2 rows'],
    ['distinct', 'SELECT city FROM waiters', 'wrong', 'should find 4 rows'],
    ['null', 'SELECT name FROM waiters WHERE section = NULL', 'wrong', 'did not show any rows'],
    ['update', 'UPDATE dishes SET price = 15', 'wrong', 'should change 1 row, but it changed 10'],
    ['delete', 'DELETE FROM orders', 'wrong', 'should change 4 rows, but it changed 12'],
    ['update', 'SELECT * FROM dishes', 'free', 'Looking is free'],
    ['where', 'SELECT * FROM dish', 'free', 'The tables here are'],
    ['where', 'SELCT * FROM dishes', 'free', 'did not use up a try'],
    ['delete', 'DROP TABLE orders', 'free', 'read and write rows'],
  ]) {
    const verdict = check(find(id), sql);
    expect(verdict.result, sql).toBe(result);
    expect(verdict.message, sql).toContain(message);
  }
});

/** [game, question, what the player types, the result, part of the message] */
const TYPED = String.raw`
linux|hidden|ls -la|right
linux|hidden|ls|wrong|Look again at what comes after it
linux|hidden|LS -a|free|small letters
linux|hidden|lss -a|free|check the spelling
linux|grep|grep 'dragon' books.txt|right
linux|grep|grep books.txt dragon|wrong|right command
linux|append|echo overdue>>visits.log|right
linux|append|echo "overdue" > visits.log|wrong
linux|find|find -name "map.txt"|right
linux|kill|kill -9 412|right
linux|execute|chmod 755 open.sh|right
linux|execute|chmod +r open.sh|wrong
linux|run|open.sh|free
linux|mv|cp draft.txt final.txt|wrong|not the one for this job
net|ping|ping -c 4 192.168.1.1|right
net|ping|ping 192.168.1.50|wrong
net|ssh|ssh 192.168.1.50|wrong
net|give|ip addr add 192.168.1.30 dev eth0|wrong
net|open|ss -tulpn|right
net|open|ss -t|wrong
net|deny|ufw allow 8080|wrong
git|commit|git commit -m 'new chorus'|right
git|commit|git commit -m New chorus|wrong
git|commit|git commit|wrong|Look again
git|restore|git checkout -- chords.txt|right
git|create|git checkout -b louder|right
git|create|git switch louder|wrong
git|revert|git revert c3d4e5f|wrong
cyber|count|grep -c Failed signin.log|right
cyber|count|grep Failed signin.log|wrong
cyber|others|chmod o+w tickets.sh|wrong
cyber|diff|diff tickets.sh tickets-original.sh|right
python|fstring|print(name + " ordered " + str(cakes) + " cakes")|right
python|fstring|print("Ana ordered 3 cakes")|wrong|not when
python|fstring|print(name, "ordered", cakes, "cakes")|right
python|print|print(welcome)|free
python|print|print("Open")|wrong|should print
python|and|if baked:\n    print("serve")|wrong|should print nothing
python|return|def double(n):\n    print(n * 2)|wrong|return
python|return|x = 1|wrong|no function called
python|def|def bell():\n    print("ding")|wrong|Now call it
python|list|menu = ["cake", "bread"]|wrong|should be
python|list|print("bread")|wrong|no variable called
python|while|while boxes > 0:\n    print(boxes)|free
python|change|stock = {"bread": 0, "cake": 2}|wrong|not when
python|filter|for p in prices:\n    if p >= 5:\n        print(p)|wrong
python|print|print("<b>hi</b>")|wrong|&#60;b&#62;`;

it.each(TYPED.trim().split('\n'))('%s', (line) => {
  // The pipe is also a Linux command, so the fields are split at the first three only.
  const [, game, id, typed, result, message = ''] = line.match(
    /^(\w+)\|(\w+)\|(.*)\|(right|wrong|free)(?:\|(.*))?$/,
  )!;
  const { questions, check } = games[game].review!;
  const verdict = check(
    questions.find((q) => q.id === id)!,
    typed.replace(/\\n/g, '\n'),
  );
  expect(verdict.result).toBe(result);
  expect(verdict.message || '').toContain(message);
});
