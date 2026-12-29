import { expect, test } from '@playwright/test';

test('progress from the first version of the game still loads', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.pod7 = JSON.stringify({ ends: ['alone'], log: ['ls', 'cat note.txt'] });
  });
  await page.reload();
  await page.click('[data-k=linux]');
  await expect(page.locator('#go')).toHaveText('Continue chapter 1 of 5');
  await page.click('#go');
  await expect(page.locator('#g')).toHaveText('Find the hidden door code');
});

test('running out of air lets you try again', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-k=linux]');
  await page.click('#go');
  for (let i = 0; i < 62; i++) {
    await page.fill('#in', 'ls');
    await page.press('#in', 'Enter');
  }
  await expect(page.locator('.end h2')).toHaveText('Out of breath');
  await page.click('[data-a=again]');
  await expect(page.locator('#g')).toHaveText('Look around the room');
});

test('the music button is remembered', async ({ page }) => {
  await page.goto('/');
  await page.click('#hub .snd');
  await page.reload();
  await expect(page.locator('#hub .snd')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#hub .snd')).toHaveText('Music off');
});

test('the page tries again when a file has not arrived yet', async ({ page }) => {
  let missing = 2;
  await page.route('**/assets/index-*.js', (route) =>
    missing-- > 0 ? route.fulfill({ status: 404, body: '' }) : route.continue(),
  );
  await page.goto('/');
  await expect(page.locator('[data-k="linux"]')).toBeVisible({ timeout: 12000 });
  expect(await page.evaluate(() => sessionStorage.retries)).toBeUndefined();
});
