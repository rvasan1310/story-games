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

test('Linux shows what each command does, and only then @phone', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-k="linux"]');
  await page.click('#go');
  const show = page.locator('#show');
  const type = async (text: string) => {
    await page.fill('#in', text);
    await page.press('#in', 'Enter');
  };
  await expect(show).toBeHidden();
  const steps: [string, string][] = [
    ['ls', 'shows what is inside'],
    ['cat note.txt', 'note.txt'],
    ['ls -a', '.door_code'],
  ];
  for (const [line, text] of steps) {
    await type(line);
    await expect(show).toContainText(text);
  }
  // A mistake has nothing to show.
  await type('lss');
  await expect(show).toBeHidden();
  await type('cat .door_code');
  await page.locator('#out .pick button').first().click();
  await expect(show).toBeHidden();
  const more: [string, string][] = [
    ['cd ..', 'up one level'],
    ['cd comms', 'into comms'],
    ['grep override crew.log', 'Reads 50 lines'],
  ];
  for (const [line, text] of more) {
    await type(line);
    await expect(show).toContainText(text);
  }
  await page.locator('#out .pick button').first().click();
  await type('cd ../engine_room');
  await type('./restart.sh');
  await expect(show).toContainText('not allowed to run');
  await type('chmod +x restart.sh');
  await expect(show).toContainText('is allowed to run now');
  await type('./restart.sh');
  await expect(show).toContainText('Runs restart.sh');
});
