/** Pictures for The Long Week: the same kitchen, with Wren in it, and something new on the wall every day. */
import { wideScreen } from '../../engine/dom';
import { chapter } from '../../engine/story';
import { robot as pip } from '../python/art';
import { abel } from '../python2/art';

/** Wren: a yellow coat, and a lot of red hair. */
const wren = `<g transform="translate(236 132)"><path d="M12 250q-10-122 58-134 72 12 62 134z" fill="#e8b23c"/><path d="M70 118v132" stroke="#b98420" stroke-width="5"/><circle cx="58" cy="168" r="5" fill="#b98420"/><circle cx="58" cy="206" r="5" fill="#b98420"/><path d="M22 66q-12-66 48-66t50 66q14 52-4 74-46-22-90 0-20-24-4-74z" fill="#b9482f"/><circle cx="70" cy="68" r="39" fill="#ecc7a6"/><path d="M31 58q8-42 40-42t38 40q-24-2-36-18-14 20-42 20z" fill="#b9482f"/><g class="blink"><circle cx="56" cy="70" r="4.5" fill="#2a1c26"/><circle cx="86" cy="70" r="4.5" fill="#2a1c26"/></g><path d="M58 88q13 10 26 0" stroke="#a5613f" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#c98a63"><circle cx="46" cy="80" r="2.5"/><circle cx="94" cy="80" r="2.5"/><circle cx="101" cy="75" r="2"/></g></g>`;

const board = (inside: string) =>
  `<rect x="404" y="34" width="190" height="196" rx="8" fill="var(--mid)"/><rect x="414" y="44" width="170" height="176" rx="4" fill="var(--bg)"/>${inside}`;
const spots = (columns: number, rows: number, draw: (c: number, r: number) => string) =>
  [...Array(rows)].map((_, r) => [...Array(columns)].map((_, c) => draw(c, r)).join('')).join('');

/** What hangs on the wall in each chapter. */
const items: Record<string, () => string> = {
  clock: () =>
    `<circle cx="498" cy="128" r="88" fill="var(--mid)"/><circle cx="498" cy="128" r="76" fill="var(--ink)"/>${[...Array(12)].map((_, i) => `<path d="M498 60v${i % 3 ? 8 : 15}" stroke="var(--bg)" stroke-width="5" transform="rotate(${i * 30} 498 128)"/>`).join('')}<path d="M498 128V84M498 128l34 18" stroke="var(--bg)" stroke-width="8" stroke-linecap="round"/><g class="spin" style="transform-origin:498px 128px"><path d="M498 144V70" stroke="#c8453b" stroke-width="4" stroke-linecap="round"/></g><circle cx="498" cy="128" r="7" fill="#c8453b"/>`,
  stars: () =>
    board(
      spots(6, 6, (c, r) => {
        const x = 432 + c * 27;
        const y = 64 + r * 27;
        if (c === 4 && r === 2)
          return `<circle class="pulse" cx="${x}" cy="${y}" r="8" fill="#e8674f"/>`;
        return (c * 7 + r * 5) % 4 === 0
          ? `<path d="M${x} ${y - 9}l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="var(--ink)"/>`
          : `<circle cx="${x}" cy="${y}" r="1.8" fill="var(--lit)"/>`;
      }),
    ),
  dice: () =>
    board(
      `<text x="499" y="150" text-anchor="middle" style="font-size:96px;fill:var(--glow)">?</text><path d="M432 72h40M432 88h26M526 192h40" stroke="var(--lit)" stroke-width="5" stroke-linecap="round"/>`,
    ) +
    `<g transform="translate(424 292) rotate(-9)"><rect width="50" height="50" rx="9" fill="var(--ink)"/><g fill="var(--bg)"><circle cx="13" cy="13" r="5"/><circle cx="37" cy="13" r="5"/><circle cx="25" cy="25" r="5"/><circle cx="13" cy="37" r="5"/><circle cx="37" cy="37" r="5"/></g></g><g transform="translate(494 298) rotate(12)"><rect width="50" height="50" rx="9" fill="var(--ink)"/><g fill="var(--bg)"><circle cx="13" cy="13" r="5"/><circle cx="37" cy="37" r="5"/></g></g>`,
  keys: () =>
    board(
      spots(6, 4, (c, r) => {
        const x = 432 + c * 27;
        const y = 60 + r * 42;
        const it = c === 4 && r === 2;
        return `<g stroke="var(--${it ? 'glow' : 'lit'})" stroke-width="4" fill="none" ${it ? 'class="pulse"' : ''}><circle cx="${x}" cy="${y}" r="6"/><path d="M${x} ${y + 6}v20M${x} ${y + 24}h7M${x} ${y + 17}h6"/></g>`;
      }),
    ),
  boxes: () =>
    [150, 108, 70, 36]
      .map(
        (s, i) =>
          `<g transform="translate(${500 - s / 2} ${344 - s - i * 9})"><rect width="${s}" height="${s}" fill="var(--${i % 2 ? 'deep' : 'mid'})" stroke="var(--lit)" stroke-width="6"/><path d="M0 0l${-s * 0.16} ${-s * 0.15}M${s} 0l${s * 0.16} ${-s * 0.15}" stroke="var(--lit)" stroke-width="6" stroke-linecap="round"/></g>`,
      )
      .join('') +
    '<rect class="pulse" x="492" y="292" width="16" height="16" rx="3" fill="var(--glow)"/>',
};

const table = (width: number) =>
  `<rect x="-600" y="350" width="${width}" height="24" fill="var(--lit)"/><rect x="-600" y="374" width="${width}" height="900" fill="var(--bg)"/>`;
const candle =
  '<g transform="translate(222 262)"><circle class="pulse" cx="0" cy="-4" r="40" fill="var(--glow)" opacity=".16"/><rect x="-9" y="26" width="18" height="62" rx="3" fill="var(--ink)"/><path class="flame" d="M0-14q-13 22 0 38 13-16 0-38z" fill="var(--glow)"/></g>';

export function scene(): string {
  const wide = wideScreen.matches;
  return `<svg viewBox="${wide ? '40 0 740 850' : '60 0 720 420'}" preserveAspectRatio="xMidYMin slice"><rect x="-600" y="-300" width="2000" height="1500" fill="var(--deep)"/>
    ${chapter().item === 'boxes' ? '' : items[chapter().item]()}${abel}${wren}<g transform="translate(606 142) scale(.8)">${pip.replace('translate(560 170)', 'translate(0 20)')}</g>
    ${table(2000)}${chapter().item === 'boxes' ? items.boxes() : ''}${chapter().item === 'dice' ? items.dice().slice(items.dice().indexOf('<g transform="translate(424')) : ''}${candle}</svg>`;
}

export const poster = (lit: (n: number) => boolean, box?: string) =>
  `<svg viewBox="${box || '0 0 1100 460'}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><rect y="396" width="1100" height="64" fill="var(--bg)"/>
    <g transform="translate(${340} 8)">${items.stars()}</g><g transform="translate(384 52)">${wren}</g>
    <g transform="translate(852 172) scale(.94)"><g class="bob">${pip.replace('translate(560 170)', 'translate(0 0)')}</g></g>
    <path d="M430 382h670v22H430z" fill="var(--lit)"/><g transform="translate(300 24) scale(1.02)"><g opacity="${lit(3) ? 1 : 0.95}">${items.dice().slice(items.dice().indexOf('<g transform="translate(424'))}</g></g></svg>`;
