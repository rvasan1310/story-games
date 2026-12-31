import { expect, type Page } from '@playwright/test';

/** Opens a game's dashboard from the front page. A part 2 opens from its part 1. */
export async function chooseGame(page: Page, id: string) {
  await page.click(`[data-k=${id.replace(/[234]$/, '')}]`);
  // The story may still be on its way.
  await expect(page.locator('#home')).toBeVisible();
  if (!/[234]$/.test(id)) return;
  await page.click(`[data-part=${id}]`);
  // The dashboard of part 2 has buttons for all parts except part 2.
  await expect(page.locator(`[data-part=${id}]`)).toHaveCount(0);
}

/** Opens a game's dashboard with every chapter unlocked. */
export async function openGame(page: Page, id: string) {
  await page.goto('/');
  await page.evaluate((game) => {
    const saves = JSON.parse(localStorage.pod7 || '{}');
    saves.games = { ...saves.games, [game]: { ...saves.games?.[game], open: true } };
    localStorage.pod7 = JSON.stringify(saves);
  }, id);
  await page.reload();
  await chooseGame(page, id);
}

/** Types an answer into whichever input the game uses. */
export async function answer(page: Page, text: string) {
  // Something is running, for example top. The buttons stop it.
  if (/^(\^[CZ]|q)$/.test(text)) return page.click(`#chips button:text-is("${text}")`);
  await expect(page.locator('#foot')).toBeVisible();
  if (await page.isVisible('#cf')) {
    await page.fill('#code', text);
    await page.click('#cf button');
  } else {
    await page.fill('#in', text);
    await page.press('#in', 'Enter');
  }
  if (await page.isVisible('#edit')) await useEditor(page);
}

/** Copies the file from the hint into nano or vim, saves it and closes the editor. */
async function useEditor(page: Page) {
  const press = (name: string) => page.click(`#ekeys button:text-is("${name}")`);
  const vim = (await page.locator('#edit.vim').count()) > 0;
  await press('Hint');
  const text = await page.locator('#ehelp pre').innerText();
  if (vim) await page.keyboard.press('i');
  await page.fill('#etext', text);
  if (vim) {
    await page.keyboard.press('Escape');
    await press(':wq');
  } else {
    await press('^X Exit');
    await press('Y  Yes');
  }
  await expect(page.locator('#edit')).toBeHidden();
}

/** Reads the answers out of the hint, the way a stuck player would. */
async function answersFromHint(page: Page): Promise<string[]> {
  await page.click('#hint');
  // In the bash games, everything in the hint is a line to type.
  if (await page.locator('#app.bash').count())
    return page.locator('#out .tip').last().locator('code').allInnerTexts();
  if (await page.isVisible('#cf')) {
    await page.click('#hint');
    return [await page.locator('#out .answer').last().innerText()];
  }
  const codes = await page.locator('#out .tip').last().locator('code').allInnerTexts();
  const commands = codes.filter(
    (c) =>
      /^(\.\/|[a-z]+\d*( |$))/.test(c) &&
      !/^(cat|cd|grep|find|echo|ps|chmod|git|less|aux)$/.test(c) &&
      !/\.txt$/.test(c.split(' ')[0]),
  );
  return commands.length ? commands : codes;
}

type Script = Record<string, string[]>;

/**
 * Plays one chapter to an ending and returns its title.
 * `picks` are the buttons to press, in order. `script` gives answers for goals that contain a phrase.
 */
export async function playChapter(page: Page, n: number, picks: number[], script: Script = {}) {
  if (!(await page.isVisible('#home'))) await page.click('#back');
  await page.click(`[data-c="${n}"]`);
  await expect(page.locator('#foot')).toBeVisible();
  let choices = 0;
  for (let turn = 0; turn < 40; turn++) {
    if (await page.isVisible('.end')) return page.innerText('.end h2');
    const open = page.locator('.pick button:not(:disabled)');
    if (await open.count()) {
      await open.nth(picks[Math.min(choices++, picks.length - 1)]).click();
      continue;
    }
    const goal = await page.innerText('#g');
    // This one hint gives the word in the text instead of as a command.
    const planned = Object.entries({ 'override word': ['wildflower'], ...script }).find(
      ([phrase]) => goal.includes(phrase),
    );
    for (const text of planned ? planned[1] : await answersFromHint(page)) {
      if ((await page.isVisible('#f')) || (await page.isVisible('#cf'))) await answer(page, text);
    }
  }
  throw new Error(`Stuck in chapter ${n} at: ${await page.innerText('#g')}`);
}
