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
