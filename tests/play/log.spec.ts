import { expect, test } from '@playwright/test';

test('the story keeps only the answer and the newest hint @phone', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-k="linux"]');
  await page.click('#go');
  const type = async (text: string) => {
    await page.fill('#in', text);
    await page.press('#in', 'Enter');
  };
  await page.click('#hint');
  await page.click('#hint');
  await expect(page.locator('#out .hint')).toHaveCount(1);
  for (const line of ['ls', 'cat note.txt', 'ls -a', 'cat .door_code']) await type(line);
  await expect(page.locator('.pick button')).toHaveCount(3);
  const answer = await page.locator('.pick button').nth(2).textContent();
  await page.locator('.pick button').nth(2).click();
  await expect(page.locator('#out .pick')).toHaveCount(0);
  await expect(page.locator('.chose')).toHaveText(`You chose: ${answer}`);
  // The same when the player comes back later.
  await page.reload();
  await page.click('[data-k="linux"]');
  await page.click('#go');
  await expect(page.locator('#out .pick')).toHaveCount(0);
  await expect(page.locator('.chose')).toHaveCount(1);
});
