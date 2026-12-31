import { expect, test } from '@playwright/test';
import { openGame, playChapter } from './helpers';

/** Everything that the player types shows what it does, in every chapter of these games. */
const GAMES =
  'linux,linux2,linux3,linux4,git2,git3,net,net2,net3,net4,git,sql,sql2,sql3,cyber,cyber2,cyber3,cloud,docker,regex'.split(
    ',',
  );
/** These end their chapter, so the ending takes the place of the drawing. */
const LAST = ['./plan.sh'];
/** The start of commands that need no drawing, because they show nothing new. */
const PLAIN = /^(help|echo [^|>]*$|l$)/;

for (const game of GAMES)
  test(`${game}: every command shows what it does, and every word appears @phone`, async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    await openGame(page, game);
    // Remember what the panel says after every command, and check that it fits.
    await page.evaluate(() => {
      const panel = document.getElementById('show')!;
      const seen: [string, string, boolean][] = ((window as any).seen = []);
      const typed: string[] = ((window as any).typed = []);
      const clean = (line: Element) => line.textContent!.replace(/^\S*\$ /, '');
      new MutationObserver((changes) => {
        for (const change of changes)
          for (const el of change.addedNodes)
            if (
              el instanceof HTMLElement &&
              el.matches('.cmd') &&
              !el.textContent!.startsWith('You chose') &&
              !(el.nextElementSibling?.textContent || '').match(/denied|not found|Error/)
            )
              typed.push(clean(el));
      }).observe(document.getElementById('out')!, { childList: true });
      new MutationObserver(() => {
        if (panel.hidden || !panel.innerHTML) return;
        const line = [...document.querySelectorAll('#out .cmd')]
          .filter((el) => !el.textContent!.startsWith('You chose'))
          .at(-1);
        if (!line) return;
        const box = panel.getBoundingClientRect();
        const room = document.getElementById('scene')!.getBoundingClientRect();
        const fits = panel.scrollWidth <= panel.clientWidth && box.top >= room.top - 1;
        seen.push([clean(line), panel.innerText, fits]);
      }).observe(panel, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    });
    const words = (await page.locator('#wordlist summary').allInnerTexts()).sort();
    const met: string[] = [];
    for (let n = 1; n <= 5; n++) {
      await playChapter(page, n, [0]);
      met.push(...(await page.locator('#out .word b').allInnerTexts()));
    }
    const { seen, typed } = await page.evaluate(() => ({
      seen: (window as any).seen as [string, string, boolean][],
      typed: (window as any).typed as string[],
    }));
    expect(typed.length).toBeGreaterThan(9);
    expect(met.map((name) => name.replace('New word: ', '')).sort()).toEqual(words);
    const drawn = new Set(seen.map(([line]) => line));
    expect({
      problems,
      tooBig: seen.filter(([, , fits]) => !fits).map(([line]) => line),
      broken: seen.filter(([, text]) => /undefined|NaN|\[object/.test(text)),
      notDrawn: [...new Set(typed)].filter(
        (line) => !drawn.has(line) && !PLAIN.test(line) && !LAST.includes(line),
      ),
    }).toEqual({ problems: [], tooBig: [], broken: [], notDrawn: [] });
  });
