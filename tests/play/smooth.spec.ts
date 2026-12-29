import { expect, test } from '@playwright/test';

test('a new picture fades in, and its loops stay in step with the old one @phone', async ({
  page,
}) => {
  await page.goto('/?try=cyber3');
  await page.click('#go');
  await page.click('#abok');
  const before = await page.locator('#scene').innerHTML();
  await page.fill('#in', 'cat vault.txt');
  await page.press('#in', 'Enter');
  await page.locator('#out .pick button').nth(1).click();
  await page.fill('#in', 'gpg -c vault.txt');
  await page.press('#in', 'Enter');
  await expect.poll(() => page.locator('#scene').innerHTML()).not.toBe(before);
  // The old picture is gone after the fade.
  await expect(page.locator('#scene > div')).toHaveCount(1);
  const starts = await page.evaluate(() =>
    document
      .getElementById('scene')!
      .getAnimations({ subtree: true })
      .filter((loop) => loop.effect!.getTiming().iterations === Infinity)
      .map((loop) => loop.startTime),
  );
  expect(starts.every((start) => start === 0)).toBe(true);
});
