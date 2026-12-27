import { expect, test } from '@playwright/test';

test('progress moves to another device with a code @phone', async ({ page, browser }) => {
  await page.goto('/');
  await page.click('#hub .move');
  await expect(page.locator('#tcopy')).toBeDisabled();
  await page.click('#tclose');
  await page.evaluate(() => {
    const sql = { done: { 1: ['up'], 2: ['ask'] }, cmds: ['WHERE'] };
    localStorage.pod7 = JSON.stringify({ games: { sql } });
  });
  await page.reload();
  await page.click('#hub .move');
  await expect(page.locator('#tcode')).toHaveValue(/^STORY1-/);
  const code = await page.inputValue('#tcode');

  const other = await (await browser.newContext()).newPage();
  await other.goto('/');
  await other.click('[data-k=sql]');
  await other.click('#home .move');
  await other.fill('#tpaste', code.slice(0, -9));
  await other.click('#tload');
  await expect(other.locator('#tmsg')).toContainText('That code does not work');
  await other.fill('#tpaste', code);
  await other.click('#tload');
  await expect(other.locator('#tmsg')).toContainText('Your progress is here');
  await other.click('#tclose');
  await expect(other.locator('#go')).toHaveText('Start chapter 3 of 5');
  await other.reload();
  await other.click('[data-k=sql]');
  await expect(other.locator('#stats')).toContainText('2/5');
  await other.context().close();
});

test('the hotel reacts to what you do', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-k=sql]');
  await page.click('#go');
  await expect(page.locator('#foot')).toBeVisible();
  await expect(page.locator('#scene .swing, #scene .ringing')).toHaveCount(0);
  await page.fill('#code', 'SELECT * FROM rooms');
  await page.click('#cf button');
  await expect(page.locator('#scene .swing')).toHaveCount(23);
  await page.fill('#code', 'SELECT name, city FROM guests');
  await page.click('#cf button');
  await expect(page.locator('#scene .ringing')).toHaveCount(1);
  await page.click('.pick button >> nth=1');
  await expect(page.locator('#scene .ringing')).toHaveCount(0);
});
