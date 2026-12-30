import { expect, test } from '@playwright/test';
import { answer, chooseGame, openGame, playChapter } from './helpers';

/** Everything that only a real screen can show: the editors, Ctrl+C, Tab, and saved games. */
test('nano and vim work like the real ones, and a saved game remembers @phone', async ({
  page,
}) => {
  await openGame(page, 'linux3');
  await page.click('[data-c="2"]');
  const type = async (line: string) => {
    await page.fill('#in', line);
    await page.press('#in', 'Enter');
  };

  const resume = async () => {
    await page.reload();
    await chooseGame(page, 'linux3');
    await page.locator('#home .big').first().click();
  };

  // Leaving nano without saving asks first.
  await type('nano pump.conf');
  await expect(page.locator('#edit')).toBeVisible();
  await expect(page.locator('#etext')).toHaveValue(/mode=ice/);
  await page.fill('#etext', 'nonsense');
  await page.press('#etext', 'Control+x');
  await expect(page.locator('#estate')).toHaveText('Save modified buffer?');
  await page.press('#etext', 'n');
  await expect(page.locator('#edit')).toBeHidden();
  await type('cat pump.conf');
  await expect(page.locator('#out .o').last()).toContainText('mode=ice');

  // Ctrl+O keeps it open.
  await type('nano pump.conf');
  await page.fill('#etext', 'speed=3\n');
  await page.press('#etext', 'Control+o');
  await expect(page.locator('#edit')).toBeVisible();
  await page.press('#etext', 'Control+x');
  await expect(page.locator('#edit')).toBeHidden();

  // In vim, letters are commands first.
  await type('vim new.txt');
  await page.keyboard.press('x');
  await expect(page.locator('#etext')).toHaveValue('');
  await page.click('#ekeys button:has-text("insert")');
  await page.locator('#etext').pressSequentially('hello');
  await page.keyboard.press('Escape');
  await page.keyboard.type(':q');
  await page.keyboard.press('Enter');
  await expect(page.locator('#estate')).toContainText('E37');
  await page.click('#ekeys button:text-is(":wq")');
  await expect(page.locator('#edit')).toBeHidden();
  await type('cat new.txt pump.conf');
  await expect(page.locator('#out .o').last()).toHaveText('hello\nspeed=3', { useInnerText: true });

  // The whole chapter is played again from the log after a reload.
  await resume();
  await type('cat new.txt pump.conf');
  await expect(page.locator('#out .o').last()).toHaveText('hello\nspeed=3', { useInnerText: true });

  // Close the page in the middle of nano, and it is still open afterwards.
  await type('nano pump.conf');
  await resume();
  await expect(page.locator('#edit')).toBeVisible();
});

test('something that never ends can be stopped, and Tab finishes names', async ({ page }) => {
  await openGame(page, 'linux3');
  await page.click('[data-c="2"]');
  await answer(page, 'tail -f radio/heartbeat.log');
  await answer(page, 'ls');
  await expect(page.locator('#out .tip').last()).toContainText('busy');
  await page.press('#in', 'Control+c');
  await expect(page.locator('#ps')).toContainText('/station$');
  await page.fill('#in', 'cat pu');
  await page.press('#in', 'Tab');
  await expect(page.locator('#in')).toHaveValue('cat pump.conf ');
  await page.fill('#in', 'less /station/logs/en');
  await page.press('#in', 'Tab');
  await expect(page.locator('#in')).toHaveValue('less /station/logs/engine.log ');
});

for (const id of ['linux3', 'linux4'])
  test(`${id}: every ending can be reached`, async ({ page }) => {
    test.setTimeout(240_000);
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    await openGame(page, id);
    const seen = new Set<string>();
    for (let n = 1; n <= 5; n++)
      for (const pick of [0, 1, 2]) seen.add(await playChapter(page, n, [pick]));
    expect(problems).toEqual([]);
    expect(seen.size).toBe(15);
  });
