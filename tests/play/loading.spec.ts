/** Each story is a file of its own, which arrives when somebody opens it. */
import { expect, test } from '@playwright/test';

const SQL = /assets\/sql-(?!asm)[^/]*\.js/;

test('the front page only brings the story behind the big button', async ({ page }) => {
  const stories: string[] = [];
  page.on('request', (request) => {
    const name = request.url().match(/assets\/(linux|python|net|git|sql|cyber|cloud|docker|regex)/);
    if (name) stories.push(name[1]);
  });
  await page.goto('/');
  await expect(page.locator('.game .art svg')).toHaveCount(9);
  await expect.poll(() => stories).toContain('linux');
  expect([...new Set(stories)]).toEqual(['linux']);
});

test('without a connection, a tap says so, and the next tap works @phone', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await context.setOffline(true);
  await page.click('[data-k=regex]');
  await expect(page.locator('[data-k=regex] .cta')).toHaveText('No connection. Tap to try again');
  await context.setOffline(false);
  await page.click('[data-k=regex]');
  await expect(page.locator('#gt')).toBeVisible();
  await expect(page.locator('#go')).toHaveText('Start chapter 1 of 5');
});

test('a page from before an update still opens the story', async ({ page }) => {
  let gone = true;
  await page.route(SQL, (route) => (gone ? route.fulfill({ status: 404 }) : route.continue()));
  await page.goto('/');
  page.once('framenavigated', () => (gone = false));
  await page.click('[data-k=sql]');
  await expect(page.locator('#home')).toBeVisible();
  await expect(page.locator('#gt')).not.toBeEmpty();
  // Later visits start on the front page again.
  await page.reload();
  await expect(page.locator('#hub')).toBeVisible();
  await expect(page.locator('#home')).toBeHidden();
});

test('if the story never arrives, the page does not reload for ever', async ({ page }) => {
  let visits = 0;
  page.on('framenavigated', () => visits++);
  await page.route(SQL, (route) => route.fulfill({ status: 404 }));
  await page.goto('/');
  await page.click('[data-k=sql]');
  await expect.poll(() => visits).toBe(2);
  await page.waitForTimeout(3000);
  expect(visits).toBe(2);
  await expect(page.locator('#hub')).toBeVisible();
});

test('a slow story does not pull you away from what you do now', async ({ page }) => {
  let arrive = () => {};
  const wait = new Promise<void>((done) => (arrive = done));
  await page.route(/assets\/linux2[^/]*\.js/, async (route) => {
    await wait;
    await route.continue();
  });
  await page.goto('/');
  await page.click('[data-k=linux]');
  await page.click('[data-part=linux2]');
  await expect(page.locator('[data-part=linux2]')).toHaveText('Opening...');
  await page.click('#go');
  await expect(page.locator('#app')).toBeVisible();
  arrive();
  await page.waitForTimeout(500);
  await expect(page.locator('#app')).toBeVisible();
  await expect(page.locator('#ct')).not.toBeEmpty();
});
