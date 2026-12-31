import { expect, test } from '@playwright/test';
import { openGame } from './helpers';

const GAMES =
  'linux,linux2,linux3,linux4,git2,git3,python,python2,python4,python3,net,net2,net3,net4,git,sql,sql2,sql3,cyber,cyber2,cyber3,cloud,docker,regex';

/** A picture that stands still looks broken. In every one, at least one thing should move. */
test('something moves on every cover and in every chapter', async ({ page }) => {
  test.setTimeout(300_000);
  const still: string[] = [];
  const look = async (where: string, name: string) => {
    const moving = await page.evaluate(
      (selector) =>
        document
          .querySelector(selector)!
          .getAnimations({ subtree: true })
          .filter((one) => one instanceof CSSAnimation && one.playState === 'running').length,
      where,
    );
    if (moving < 1) still.push(`${name}: ${moving}`);
  };
  for (const id of GAMES.split(',')) {
    await openGame(page, id);
    await look('.hero', `${id}, cover`);
    for (let n = 1; n <= (await page.locator('[data-c]').count()); n++) {
      await page.click(`[data-c="${n}"]`);
      await page.waitForFunction(() => document.querySelector('#scene svg'));
      await look('#scene', `${id}, chapter ${n}`);
      await page.click('#back');
      await expect(page.locator('#home')).toBeVisible();
    }
  }
  expect(still).toEqual([]);
});
