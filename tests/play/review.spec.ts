import { expect, test, type Page } from '@playwright/test';
import { review as cloud } from '../../src/games/cloud/review';
import { review as cyber } from '../../src/games/cyber/review';
import { review as cyber2 } from '../../src/games/cyber2/review';
import { review as cyber3 } from '../../src/games/cyber3/review';
import { review as docker } from '../../src/games/docker/review';
import { review as git } from '../../src/games/git/review';
import { review as git2 } from '../../src/games/git2/review';
import { review as git3 } from '../../src/games/git3/review';
import { review as linux2 } from '../../src/games/linux2/review';
import { review as linux3 } from '../../src/games/linux3/review';
import { review as linux4 } from '../../src/games/linux4/review';
import { review as linux } from '../../src/games/linux/review';
import { review as python2 } from '../../src/games/python2/review';
import { review as python4 } from '../../src/games/python4/review';
import { review as python3 } from '../../src/games/python3/review';
import { review as net2 } from '../../src/games/net2/review';
import { review as net3 } from '../../src/games/net3/review';
import { review as net4 } from '../../src/games/net4/review';
import { review as net } from '../../src/games/net/review';
import { review as python } from '../../src/games/python/review';
import { review as regex } from '../../src/games/regex/review';
import { review as sql } from '../../src/games/sql/review';
import { openGame } from './helpers';

const reviews = {
  linux,
  python,
  net,
  git,
  git2,
  git3,
  sql,
  cyber,
  cyber2,
  cyber3,
  net2,
  net3,
  net4,
  linux2,
  linux3,
  linux4,
  cloud,
  docker,
  regex,
  python2,
  python3,
  python4,
};

/** Answers the question on the screen, rightly or wrongly. */
async function reply(page: Page, right = true, review = sql) {
  const asked = await page.innerText('#qask');
  const q = review.questions.find((one) => one.ask === asked)!;
  if (q.options) {
    const pick = right ? q.answer : q.options.find((text) => text !== q.answer)!;
    await page.locator('#qopts').getByText(pick, { exact: true }).click();
  } else if (right) {
    await page.fill('#qcode', q.answer);
    await page.click('#qf button');
  } else {
    for (let i = 0; i < 2; i++) {
      await page.fill('#qcode', 'SELECT 1');
      await page.click('#qf button');
      if (q.after) break;
    }
    if (q.after) await page.click('#qshow');
  }
  await expect(page.locator('#qout .verdict')).toHaveText(right ? 'Right.' : 'Not this time.');
  await page.click('#qnext');
  return q;
}
const finish = (page: Page, chapters: number[]) =>
  page.evaluate((list) => {
    const done = Object.fromEntries(list.map((n) => [n, ['x']]));
    localStorage.pod7 = JSON.stringify({ games: { sql: { done } } });
  }, chapters);

test('the review opens after chapter 1 and grows with each chapter', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-k=sql]');
  await expect(page.locator('#rgo')).toBeDisabled();
  for (const [chapters, count] of [
    [[1], 3],
    [[1, 2], 6],
    [[1, 2, 3], 9],
    [[1, 2, 3, 4], 8],
    [[1, 2, 3, 4, 5], 10],
  ] as [number[], number][]) {
    await finish(page, chapters);
    await page.reload();
    await page.click('[data-k=sql]');
    await expect(page.locator('#rv')).toContainText(`${count} quick questions`);
  }
});

test('missed questions come back, and start the next round @phone', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await openGame(page, 'sql');
  await page.click('#rgo');
  await expect(page.locator('#qn')).toHaveText('Question 1 of 10');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const first = await reply(page, false);
  for (let i = 0; i < 9; i++) await reply(page);
  await expect(page.locator('#qn')).toHaveText('Once more: 1 of 1');
  await expect(page.locator('#qask')).toHaveText(first.ask);
  await reply(page);
  await expect(page.locator('#qend h2')).toHaveText('You know 9 of 10');
  await expect(page.locator('#qend dt')).toHaveText(first.idea);
  await page.click('[data-a=home]');
  await page.reload();
  await page.click('[data-k=sql]');
  await expect(page.locator('#rv')).toContainText('Last time you got 9 of 10.');
  await page.click('#rgo');
  await expect(page.locator('#qask')).toHaveText(first.ask);
  for (let i = 0; i < 10; i++) await reply(page);
  await expect(page.locator('#qend h2')).toHaveText('You know 10 of 10');
  expect(problems).toEqual([]);
});

test('all questions wrong still reaches a score, and a chapter can be replayed', async ({
  page,
}) => {
  await openGame(page, 'sql');
  await page.click('#rgo');
  await expect(page.locator('#qask')).toBeVisible();
  for (let i = 0; i < 20; i++) await reply(page, false);
  await expect(page.locator('#qend h2')).toHaveText('You know 0 of 10');
  await page.click('[data-play="3"]');
  await expect(page.locator('#ct')).toHaveText('Chapter 3 of 5 Counting doors');
  await expect(page.locator('#foot')).toBeVisible();
});

test('spelling mistakes are free, and typed HTML is harmless', async ({ page }) => {
  await openGame(page, 'sql');
  await page.click('#rgo');
  await expect(page.locator('#qask')).toBeVisible();
  for (const text of ['SELCT', "SELECT '<img src=x>' FROM nowhere", 'SELECT * FROM <img>']) {
    await page.fill('#qcode', text);
    await page.click('#qf button');
    await expect(page.locator('#qout')).toContainText('did not use up a try');
  }
  await page.fill('#qcode', "SELECT '<img src=x>'");
  await page.click('#qf button');
  await expect(page.locator('#qout')).toContainText('One more try.');
  expect(await page.locator('#qout img').count()).toBe(0);
});

for (const [id, review] of Object.entries(reviews)) {
  test(`${id}: two rounds of the review can be finished @phone`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    await openGame(page, id);
    await page.click('#rgo');
    for (let round = 0; round < 2; round++) {
      await expect(page.locator('#qn')).toHaveText('Question 1 of 10');
      for (let i = 0; i < 10; i++) {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        await reply(page, true, review);
      }
      await expect(page.locator('#qend h2')).toHaveText('You know 10 of 10');
      await page.click('[data-a=again]');
    }
    expect(problems).toEqual([]);
  });
}

test('a chapter opens at its first line, and "More below" shows the rest @phone', async ({
  page,
}) => {
  for (const id of Object.keys(reviews)) {
    await openGame(page, id);
    for (let n = 1; n <= 5; n++) {
      await page.click(`[data-c="${n}"]`);
      await expect(page.locator('#foot')).toBeVisible();
      expect(await page.locator('#out').evaluate((out) => out.scrollTop)).toBe(0);
      for (let i = 0; i < 9 && (await page.isVisible('#more')); i++) {
        await page.click('#more');
        await page.waitForTimeout(500);
      }
      await expect(page.locator('#more')).toBeHidden();
      await expect(page.locator('#out p').last()).toBeInViewport();
      await page.click('#back');
    }
    await page.evaluate(() => localStorage.clear());
  }
});

test('after you do something, the story starts from what you did @phone', async ({ page }) => {
  await openGame(page, 'sql');
  await page.click('[data-c="1"]');
  await page.click('#hint');
  await page.fill('#code', 'SELECT name, city FROM guests');
  await page.click('#cf button');
  await page.fill('#code', 'SELECT * FROM rooms');
  await page.click('#cf button');
  const gap = await page.evaluate(() => {
    const typed = [...document.querySelectorAll('#out .cmd')].pop()!;
    const out = document.querySelector('#out')!;
    return typed.getBoundingClientRect().top - out.getBoundingClientRect().top;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThan(40);
});
