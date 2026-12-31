import { expect, test } from '@playwright/test';
import { answer, chooseGame, openGame, playChapter } from './helpers';

/** Three ways to answer every question. Chapters that end with a typed decision are listed below. */
const PICKS = [
  [0, 0, 0],
  [1, 1, 1],
  [2, 2, 2],
  [0, 0, 2],
  [0, 1, 1],
];

const GAMES = (
  process.env.GAMES ||
  'linux,python,net,git,sql,sql2,sql3,cyber,cyber2,net2,net3,net4,linux2,linux3,linux4,git2,git3,cloud,docker,regex,cyber3,python2,python4,python3'
).split(',');

/** Endings the player reaches by typing: [chapter, goal phrase, answers]. */
const TYPED: Record<string, [number, Record<string, string[]>][]> = {
  linux: [
    ['stop_orin', 'seal_hull', 'warm_pods'],
    ['stop_orin', 'send_sos', 'warm_pods'],
    ['launch_pod', 'seal_hull', 'send_sos'],
  ].map(([a, b, c]) => [
    5,
    {
      'Write your first': [`echo "${a}" > plan.sh`],
      '(1 of 3)': [`echo "${b}" >> plan.sh`],
      '(2 of 3)': [`echo "${c}" >> plan.sh`],
    },
  ]),
  python: ['["lamp","pip"]', '["horn","pip"]'].map((plan) => [
    5,
    { 'Choose two': [`plan = ${plan}`] },
  ]),
  git: ['git switch silence', 'git switch again', 'git switch -c mine'].map((line) => [
    5,
    { 'Switch to the night': [line] },
  ]),
  sql: ['DELETE FROM stays WHERE room = 313', 'DELETE FROM rooms WHERE number = 313;'].map(
    (line) => [5, { 'last line': [line] }],
  ),
  cyber: [
    ['restore', 'isolate', 'save-evidence'],
    ['isolate', 'restore', 'save-evidence'],
    ['isolate', 'save-evidence', 'tell-everyone'],
    ['isolate', 'pay', 'restore'],
  ].map((plan) => [5, { 'Run three scripts': plan.map((name) => `./${name}.sh`) }]),
  cyber2: [[5, { 'Choose a backup': ['restore zoo-12-18.img'] }]],
  net: [
    ['ufw allow 22', 'ufw deny 23', 'ufw deny 443'],
    ['ufw deny 22', 'ufw deny 23', 'ufw allow 443'],
    ['ufw allow 22', 'ufw allow 23', 'ufw allow 443'],
  ].map((rules) => [5, { 'Write a rule': rules }]),
};

for (const id of GAMES) {
  test(`${id}: every ending can be reached`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    await openGame(page, id);
    const chapters = await page.locator('[data-c]').count();
    for (let n = 1; n <= chapters; n++)
      for (const picks of PICKS) await playChapter(page, n, picks);
    for (const [n, script] of TYPED[id] || []) await playChapter(page, n, [0], script);
    await page.click('#back');
    // Every chapter says, for example, "3 of 3 endings found".
    const counts = await page.locator('#list li:not(.got)').allInnerTexts();
    const missing = counts.filter((text) => !/^(\d+) of \1 /.test(text)).length;
    await page
      .locator('#sheet details')
      .evaluateAll((all) => all.forEach((d: any) => (d.open = true)));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const unlearned = await page.locator('#sheet .no b').allInnerTexts();
    expect({ problems, missing, unlearned }).toEqual({ problems: [], missing: 0, unlearned: [] });
  });

  test(`${id}: picks up where you left off, and fits the screen @phone`, async ({ page }) => {
    await openGame(page, id);
    await page.click('[data-c="1"]');
    await page.click('#hint');
    const goal = await page.innerText('#g');
    await answer(page, 'nonsense');
    await page.reload();
    await chooseGame(page, id);
    await page.click('#go');
    await expect(page.locator('#g')).toHaveText(goal);
    await expect(page.locator('#out')).toContainText('nonsense');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}

test('new players see what a tool is for, and the end of a chapter says when to use it @phone', async ({
  page,
}) => {
  await openGame(page, 'docker');
  await expect(page.locator('#why')).toContainText('What is Docker?');
  await expect(page.locator('#wb')).toBeVisible();
  await playChapter(page, 1, [0]);
  await expect(page.locator('.end .real')).toContainText(
    'In real life: You want to try a database',
  );
  await page.click('[data-a=home]');
  await expect(page.locator('#wb')).toBeHidden();
  await page.click('#why summary');
  await expect(page.locator('#wb')).toBeVisible();
});
