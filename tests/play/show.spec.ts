import { expect, test } from '@playwright/test';
import { openGame, playChapter } from './helpers';

/** Commands whose drawing every player should see at least once, chapter by chapter. */
const DRAWN: [string, number, string[]][] = [
  ['linux', 1, ['ls', 'cat', 'cd', 'grep', 'chmod', './']],
  ['linux', 2, ['who', 'ps', 'kill']],
  ['linux', 3, ['tail', 'find', '|']],
  ['linux', 4, ['mv', 'cp', 'chmod']],
  ['linux', 5, ['>', '>>', 'chmod']],
  [
    'cyber3',
    1,
    ['gpg -c', 'shred', 'gpg --list-keys', 'gpg -e', 'gpg -d', 'gpg --verify', 'openssl'],
  ],
  ['cyber3', 2, ['cat', 'nmap', 'apt']],
  ['cyber3', 3, ['nc', 'ufw']],
  ['cyber3', 4, ['splunk']],
  ['cyber3', 5, ['|', '>', 'sha256sum', 'cp', 'gpg --detach-sign']],
];
const kind = (line: string) =>
  line.startsWith('splunk')
    ? 'splunk'
    : line.includes('|')
      ? '|'
      : line.match(/>>?/)?.[0] ||
        line.match(/^(\.\/|gpg \S+|\S+)/)![0].replace('gpg -e -r', 'gpg -e');

for (const [game, chapter, commands] of DRAWN)
  test(`${game}, chapter ${chapter}: shows what every command does @phone`, async ({ page }) => {
    await openGame(page, game);
    // Remember what the panel says after every command, and check that it fits.
    await page.evaluate(() => {
      const panel = document.getElementById('show')!;
      const seen: [string, string, boolean][] = ((window as any).seen = []);
      new MutationObserver(() => {
        if (panel.hidden || !panel.innerHTML) return;
        const line = [...document.querySelectorAll('#out .cmd')].at(-1)!.textContent!;
        const box = panel.getBoundingClientRect();
        const room = document.getElementById('scene')!.getBoundingClientRect();
        const fits = panel.scrollWidth <= panel.clientWidth && box.top >= room.top - 1;
        seen.push([line.replace(/^.*?\$ /, ''), panel.innerText, fits]);
      }).observe(panel, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    });
    await playChapter(page, chapter, [0]);
    const seen: [string, string, boolean][] = await page.evaluate(() => (window as any).seen);
    expect(seen.filter(([, , fits]) => !fits).map(([line]) => line)).toEqual([]);
    const drawn = new Set(seen.map(([line]) => kind(line)));
    expect(commands.filter((command) => !drawn.has(command))).toEqual([]);
  });
