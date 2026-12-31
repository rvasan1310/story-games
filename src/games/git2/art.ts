/** Pictures for A New Boat Every Morning: one painting, and more boats in it every day. */
import { wideScreen } from '../../engine/dom';
import { historyPicture } from '../../engine/git/graph';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { person } from '../shared/moving';

/** Where each boat is: x, y, size, colour. The seventh is very small, and behind the lighthouse. */
const BOATS: [number, number, number, string][] = [
  [70, 116, 1, '#c9503c'],
  [150, 132, 1.15, '#e9dcc0'],
  [240, 112, 0.9, '#5a86a8'],
  [196, 98, 0.6, '#d9a13b'],
  [110, 94, 0.55, '#7e5a86'],
  [292, 128, 0.8, '#3f8f62'],
  [338, 97, 0.28, '#e9dcc0'],
  [46, 142, 0.9, '#d9a13b'],
  [262, 146, 1, '#c9503c'],
  [20, 98, 0.4, '#5a86a8'],
];
const boat = ([x, y, size, colour]: (typeof BOATS)[number], i: number, newest: boolean) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><g class="sway" style="animation-delay:-${i * 0.7}s"><path d="M-22 0h44l-8 12h-28z" fill="${colour}"/><path d="M0-3v-34l20 30z" fill="#f6efdd"/><path d="M-3-3v-26l-15 24z" fill="#ddd0b4"/></g>${newest ? '<circle cy="-14" r="34" fill="none" stroke="var(--glow)" stroke-width="3" class="pulse"/>' : ''}</g>`;
/** The harbour, 380 wide and 170 high, in a golden frame. */
function painting(boats: number, showNew = true): string {
  return `<rect x="-16" y="-16" width="412" height="202" rx="4" fill="#b98a3d"/><rect x="-8" y="-8" width="396" height="186" fill="#8f672a"/><svg x="0" y="0" width="380" height="170" viewBox="0 0 380 170"><rect width="380" height="170" fill="#1d2f4d"/><circle cx="66" cy="34" r="15" fill="#f4e3b0" class="breathe"/><path d="M0 82q90-26 190-8t190-14v30H0z" fill="#142238"/>${[30, 120, 178, 236, 300].map((x, i) => `<rect class="pulse" style="animation-delay:-${i * 0.8}s" x="${x}" y="${72 + (i % 2) * 4}" width="5" height="6" fill="#f4c95d"/>`).join('')}<path d="M330 88l5-52h12l5 52z" fill="#efe6d2"/><rect x="334" y="26" width="14" height="12" fill="#f4c95d" class="pulse"/><path d="M341 32L200 8v34z" fill="#f4c95d" opacity=".18" class="flutter"/><path d="M0 86h380v90H0z" fill="#27486b"/>${[100, 116, 134, 152].map((y, i) => `<path class="swim" style="--far:${14 + i * 4}px;--slow:${7 + i}s" d="M-20 ${y}q24-7 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0" stroke="#3e678f" stroke-width="3" fill="none"/>`).join('')}${BOATS.slice(
    0,
    boats,
  )
    .sort((a, b) => a[1] - b[1])
    .map((one, i) => boat(one, i, showNew && one === BOATS[boats - 1]))
    .join('')}</svg>`;
}
const wall =
  '<rect x="-900" y="-900" width="2800" height="2800" fill="var(--wall)"/><path d="M-900 238h2800" stroke="var(--mid)" stroke-width="8"/>';
const lamp = (x: number) =>
  `<path d="M${x}-60v64" stroke="var(--ink)" stroke-width="4"/><path d="M${x - 22} 18q22-34 44 0z" fill="var(--ink)"/><path class="pulse" d="M${x - 20} 20h40l70 220H${x - 90}z" fill="#ffe9ac" opacity=".16"/>`;

/** What stands next to the painting, in each chapter. */
const beside: Record<string, () => string> = {
  painting: () => person(536, 236, 'second', 1.1, 'ink'),
  plan: () =>
    `<rect x="482" y="96" width="112" height="140" fill="#7a5230"/><path d="M490 142h96M490 190h96" stroke="#4d321b" stroke-width="7"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${494 + i * 15}" y="${150 + (i % 3) * 5}" width="11" height="${37 - (i % 3) * 5}" fill="${['#c9503c', '#e9dcc0', '#3f8f62', '#d9a13b'][i % 4]}"/>`).join('')}<g class="nod"><rect x="506" y="112" width="46" height="28" rx="5" fill="var(--ink)"/><circle cx="529" cy="126" r="9" fill="var(--second)"/><circle cx="545" cy="118" r="3" fill="var(--alarm)" class="pulse"/></g>`,
  frames: () =>
    [0, 1, 2, 3, 4]
      .map(
        (i) =>
          `<g transform="translate(${500 + (i % 3) * 38} ${70 + i * 34}) rotate(${(i % 3) * 9 - 9})"><g class="flutter" style="animation-delay:-${i * 0.5}s"><rect x="-26" y="-20" width="52" height="40" fill="#fff"/><rect x="-21" y="-15" width="42" height="26" fill="${i === 3 ? '#caa184' : '#26222b'}"/></g></g>`,
      )
      .join(''),
  nora: () =>
    `${person(520, 236, 'third', 0.8, 'soft')}<path d="M546 178l22-18" stroke="#7a5230" stroke-width="4" stroke-linecap="round" class="nod"/><circle cx="574" cy="226" r="12" fill="#ef8f2f" class="hop"/>${person(592, 238, 'second', 1.05, 'ink')}`,
};

export function scene() {
  const wide = wideScreen.matches;
  const [width, height] = wide ? [620, 720] : [500, 370];
  const boats = state.boats || 6;
  const inside = state.cwd.includes('museum') && state.trips === undefined;
  if (!wide) {
    // A phone has no room for both. The painting makes place for the history.
    const picture = `<g transform="translate(${inside ? '300 14) scale(.48)' : '62 78) scale(1)'}">${painting(boats, !state.secret)}</g>`;
    return `<svg viewBox="0 0 500 370" preserveAspectRatio="xMidYMid meet">${wall}${inside ? historyPicture(108, width, height) : ''}${picture}${inside ? `<g transform="translate(-170 -10) scale(.5)">${beside[chapter().room]?.() || ''}</g>` : ''}</svg>`;
  }
  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet">${wall}${lamp(230)}<g transform="translate(40 38)">${painting(boats, !state.secret)}</g>${beside[chapter().room]?.() || ''}${inside ? historyPicture(252, width, height) : `<rect x="-900" y="242" width="2800" height="2800" fill="var(--bg)"/><text x="310" y="430" text-anchor="middle" style="font-size:24px;fill:var(--soft)">The case is not on this computer yet</text>`}</svg>`;
}

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const done = [1, 2, 3, 4, 5].filter(lit).length;
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--wall)"/><path d="M0 366h1100v94H0z" fill="var(--mid)"/><path d="M0 366h1100" stroke="var(--deep)" stroke-width="10"/><path class="pulse" d="M733 0h120l210 366H523z" fill="#ffe9ac" opacity=".2"/><g transform="translate(546 44) scale(1.3)">${painting(5 + done)}</g>${person(624, 456, 'second', 1.05, 'ink')}${person(880, 458, 'glow', 1.15, 'ink')}${person(950, 456, 'third', 0.95, 'ink')}<circle cx="800" cy="430" r="11" fill="#ef8f2f" class="hop"/></svg>`;
}
