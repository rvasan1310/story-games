import { expect, test } from '@playwright/test';
import { answer, openGame } from './helpers';

test('players can see how many chapters there are @phone', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-k="sql"] .parts')).toHaveText('2 parts, 10 chapters');
  await expect(page.locator('[data-k="linux"] .parts')).toHaveText('4 parts, 20 chapters');
  await expect(page.locator('[data-k="net"] .parts')).toHaveText('4 parts, 20 chapters');
  await expect(page.locator('[data-k="cyber"] .parts')).toHaveText('3 parts, 15 chapters');
  await expect(page.locator('[data-k="python"] .parts')).toHaveText('4 parts, 20 chapters');
  await page.click('[data-k="linux"]');
  await expect(page.locator('#go')).toHaveText('Start chapter 1 of 5');
  await expect(page.locator('#dots i')).toHaveCount(5);
  await expect(page.locator('#list .shut')).toHaveCount(4);
  await expect(page.locator('#list .shut').first()).toContainText('A missing captain');
  await expect(page.locator('#list .shut').first()).toContainText('Opens after chapter 1');
  await page.click('#go');
  await expect(page.locator('#ct')).toHaveText('Chapter 1 of 5 Wake up');
});

test('pictures move gently, rest when out of sight, and stand still when asked @phone', async ({
  page,
}) => {
  const moving = (id: string) =>
    page.evaluate(
      (id) =>
        document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === 'running' &&
              (a.effect as KeyframeEffect).target.closest(`[data-k="${id}"]`),
          ).length,
      id,
    );
  await page.goto('/');
  for (const id of ['linux', 'python', 'net', 'git', 'sql', 'cyber', 'cloud', 'docker', 'regex']) {
    await page.locator(`[data-k="${id}"]`).scrollIntoViewIfNeeded();
    await expect.poll(() => moving(id), id).toBeGreaterThan(0);
  }
  if (page.viewportSize().width < 760) expect(await moving('linux')).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('the time bar explains itself, starts full and goes down @phone', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-k="linux"]');
  await page.click('#go');
  await expect(page.locator('#air')).toContainText('100% left');
  await expect(page.locator('#about')).toContainText('Air is your time');
  await page.click('#abok');
  await expect(page.locator('#about')).toBeHidden();
  await page.click('#air');
  await expect(page.locator('#about')).toBeVisible();
  await page.fill('#in', 'ls');
  await page.press('#in', 'Enter');
  await expect(page.locator('#about')).toBeHidden();
  await expect(page.locator('#air')).toContainText('98% left');
  await page.reload();
  await expect(page.locator('[data-k="linux"] .cta')).toHaveText('Continue chapter 1');
  await page.click('[data-k="linux"]');
  await page.click('#go');
  await expect(page.locator('#about')).toBeHidden();
  await expect(page.locator('#air')).toContainText('98% left');
});

test('every part links to the others @phone', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-k="cyber"]');
  await expect(page.locator('.part h2')).toHaveText([
    'Part 2: The Night Shift',
    'Part 3: The Inspector',
  ]);
  await expect(page.locator('.coming')).toHaveCount(0);
  await page.click('[data-part="cyber3"]');
  await expect(page.locator('#gt')).toHaveText('The Inspector');
  await expect(page.locator('.coming')).toHaveCount(0);
  await page.click('[data-part="cyber2"]');
  await expect(page.locator('#gt')).toHaveText('The Night Shift');
  await expect(page.locator('.part')).toHaveCount(2);
  await page.click('[data-part="cyber"]');
  await expect(page.locator('#gt')).toHaveText('Something Is Loose');
  // Games with one part have no links.
  await page.click('#tohub');
  await page.click('[data-k="docker"]');
  await expect(page.locator('.part')).toHaveCount(0);
});

test('Python names what you just did, shows what it remembers, and lists the words @phone', async ({
  page,
}) => {
  await page.goto('/');
  await page.click('[data-k="python"]');
  await page.click('#wordlist summary:text("variable")');
  await expect(page.locator('#wordlist')).toContainText('A name that remembers a value');
  await expect(page.locator('#wordlist details[open] .out')).toHaveText('10');
  await page.click('#go');
  const run = async (code: string) => {
    await page.fill('#code', code);
    await page.click('#cf button');
  };
  await run('print("hello")');
  await expect(page.locator('#out .word')).toHaveCount(1);
  await page.locator('#out .pick button').first().click();
  await run('name = "Sam"\nprint(name)');
  await expect(page.locator('#out .word').nth(1)).toContainText('New word: variable');
  await expect(page.locator('#show')).toContainText('name string');
  await expect(page.locator('#show')).toContainText('"Sam"');
  // Every game has a word list. Ideas have an example, and code also says what it shows.
  await page.click('#back');
  await page.click('#tohub');
  await page.click('[data-k="sql"]');
  await page.click('#wordlist summary:text("primary key")');
  await expect(page.locator('#wordlist details[open]')).toContainText('Example:');
});

test('in Git, the drawing gives way to the history on a phone, and a tap closes it @phone', async ({
  page,
}) => {
  await openGame(page, 'git');
  await page.click('[data-c="1"]');
  await answer(page, 'git init');
  await expect(page.locator('#show')).toBeVisible();
  await page.click('#show');
  await expect(page.locator('#show')).toBeHidden();
  await answer(page, 'git status');
  await expect(page.locator('#show')).toBeVisible();
  await page.waitForTimeout(7600);
  await expect(page.locator('#show')).toBeVisible({ visible: page.viewportSize()!.width > 899 });
});
