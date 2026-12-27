import { expect, test } from '@playwright/test';

test('players can see how many chapters there are @phone', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-k="sql"] .parts')).toHaveText('5 chapters');
  await expect(page.locator('[data-k="linux"] .parts')).toHaveText('2 parts, 10 chapters');
  await page.click('[data-k="linux"]');
  await expect(page.locator('#go')).toHaveText('Start chapter 1 of 5');
  await expect(page.locator('#dots i')).toHaveCount(5);
  await expect(page.locator('#list .shut')).toHaveCount(4);
  await expect(page.locator('#list .shut').first()).toContainText('A missing captain');
  await expect(page.locator('#list .shut').first()).toContainText('Opens after chapter 1');
  await page.click('#go');
  await expect(page.locator('#ct')).toHaveText('Chapter 1 of 5 Wake up');
});
