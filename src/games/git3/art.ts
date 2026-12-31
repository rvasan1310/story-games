/** Pictures for The Missing Hour: a clock without a three, wheels, and snow. */
import { wideScreen } from '../../engine/dom';
import { historyPicture } from '../../engine/git/graph';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { person } from '../shared/moving';

const flakes = (count: number, width: number, height: number) =>
  [...Array(count)]
    .map((_, i) => {
      const x = (i * 137) % width;
      const y = ((i * 89) % height) - 40;
      return `<circle class="snowflake" style="animation-delay:-${(i * 0.83) % 9}s" cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="var(--ink)" opacity=".8"/>`;
    })
    .join('');
/** A wheel with teeth. It turns to the left or to the right, slowly. */
const wheel = (x: number, y: number, r: number, teeth: number, colour: string, back = false) =>
  `<g transform="translate(${x} ${y})"><g class="turn ${back ? 'back' : ''} slow"><circle r="${r + 10}" fill="none"/>${[...Array(teeth)].map((_, i) => `<rect x="-5" y="${-r - 9}" width="10" height="14" rx="2" fill="var(--${colour})" transform="rotate(${(i * 360) / teeth})"/>`).join('')}<circle r="${r}" fill="var(--${colour})"/><circle r="${r * 0.72}" fill="var(--wall)"/>${[0, 60, 120].map((a) => `<path d="M0 ${-r * 0.8}V${r * 0.8}" stroke="var(--${colour})" stroke-width="${r * 0.16}" transform="rotate(${a})"/>`).join('')}<circle r="${r * 0.2}" fill="var(--${colour})"/></g></g>`;
/** The face of the clock. If the hour is missing, there is no line at the three. */
export const face = (x: number, y: number, r: number, whole: boolean) =>
  `<g transform="translate(${x} ${y}) scale(${r / 80})"><circle r="92" fill="var(--mid)"/><circle r="80" fill="var(--ink)"/>${[...Array(12)].map((_, i) => (i === 3 && !whole ? '<circle cx="66" r="7" fill="none" stroke="var(--lit)" stroke-width="2.5" stroke-dasharray="4 4" class="pulse"/>' : `<path d="M0-72v${i % 3 ? 9 : 16}" stroke="var(--${i === 3 ? 'glow' : 'deep'})" stroke-width="${i % 3 ? 4 : 8}" transform="rotate(${i * 30})"/>`)).join('')}<path d="M0 8v-46" stroke="var(--deep)" stroke-width="9" stroke-linecap="round" transform="rotate(${whole ? 0 : 118})"/><path d="M0 8v-66" stroke="var(--deep)" stroke-width="6" stroke-linecap="round" transform="rotate(${whole ? 0 : 354})"/><g class="ticks"><circle r="66" fill="none"/><path d="M0 14v-76" stroke="#d9573f" stroke-width="3.5" stroke-linecap="round"/></g><circle r="7" fill="#d9573f"/></g>`;
const cat = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M-24 0q-8-40 18-44l-4-16 12 8h12l12-8-3 18q12 10 6 42z" fill="var(--deep)"/><path d="M-24-4q-26 2-26-22" stroke="var(--deep)" stroke-width="8" fill="none" stroke-linecap="round" class="nod"/><circle cx="4" cy="-38" r="2.5" fill="var(--glow)" class="pulse"/><circle cx="16" cy="-38" r="2.5" fill="var(--glow)" class="pulse"/></g>`;
const oilLamp = (x: number, y: number, colour = '#ffd98a') =>
  `<circle cx="${x}" cy="${y}" r="54" fill="${colour}" opacity=".18" class="pulse"/><path d="M${x - 14} ${y + 26}h28l-4-40h-20z" fill="${colour}"/><path d="M${x - 18} ${y + 26}h36v8h-36zM${x - 12} ${y - 14}h24v-8h-24z" fill="var(--deep)"/>`;

const rooms: Record<string, () => string> = {
  wheels: () =>
    `${wheel(110, 118, 74, 24, 'lit')}${wheel(222, 176, 38, 12, 'glow', true)}${wheel(286, 96, 44, 14, 'soft')}${person(420, 240, 'third', 1, 'deep')}${person(500, 242, 'second', 1.1, 'deep')}${cat(580, 238)}`,
  diary: () =>
    `${face(120, 118, 84, false)}<g transform="translate(330 178)"><path d="M-84 40q40-22 84 0 44-22 84 0V-52q-40-22-84 0-44-22-84 0z" fill="var(--ink)"/><path d="M0-52v92" stroke="var(--lit)" stroke-width="4"/>${[0, 1, 2, 3].map((i) => `<path d="M-70 ${-38 + i * 17}q28-10 58-2M14 ${-40 + i * 17}q30-8 56 2" stroke="var(--lit)" stroke-width="3" fill="none"/>`).join('')}<path class="flutter" d="M0-52q30-30 62-24v88q-34-4-62 28z" fill="var(--soft)"/></g>${oilLamp(462, 176)}${person(548, 242, 'third', 1, 'deep')}`,
  search: () =>
    `${face(120, 118, 84, false)}${wheel(268, 170, 48, 16, 'glow')}<g class="nod"><circle cx="282" cy="150" r="54" fill="none" stroke="var(--ink)" stroke-width="9"/><path d="M322 190l42 46" stroke="var(--ink)" stroke-width="13" stroke-linecap="round"/></g>${person(456, 242, 'second', 1.1, 'deep')}${person(544, 240, 'third', 1, 'deep')}`,
  night: () => {
    const whole = state.project?.staged?.['gears.txt']?.includes('48');
    return `<path d="M250 196q80-14 160 0t230 0v60H250z" fill="var(--mid)" class="sway"/>${face(120, 118, 84, whole)}<g transform="translate(560 186)"><g class="sway"><path d="M-30 0h60l-10 16h-40z" fill="#3f8f62"/><path d="M0-4v-46l26 40z" fill="var(--ink)"/><circle cy="-54" r="5" fill="#7fe3a0" class="pulse"/></g></g>${person(300, 244, 'second', 1.05, 'deep')}${person(366, 242, 'third', 0.96, 'deep')}${person(434, 246, 'soft', 1.15, 'deep')}${person(492, 244, 'glow', 0.75, 'soft')}`;
  },
};

export function scene() {
  const wide = wideScreen.matches;
  const back = '<rect x="-900" y="-900" width="2800" height="2800" fill="var(--wall)"/>';
  if (!wide) {
    return `<svg viewBox="0 0 500 370" preserveAspectRatio="xMidYMid meet">${back}${flakes(26, 500, 120)}<g transform="translate(236 0) scale(.42)">${rooms[chapter().room]()}</g>${historyPicture(108, 500, 370)}</svg>`;
  }
  return `<svg viewBox="0 0 620 720" preserveAspectRatio="xMidYMid meet">${back}${flakes(44, 620, 250)}${rooms[chapter().room]()}${historyPicture(252, 620, 720)}</svg>`;
}

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const windows = [1, 2, 3, 4, 5]
    .map(
      (n) =>
        `<rect x="${470 + n * 90}" y="392" width="30" height="40" rx="15" fill="var(--${lit(n) ? 'glow' : 'deep'})" ${lit(n) ? 'class="pulse"' : ''}/>`,
    )
    .join('');
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--wall)"/>${wheel(560, 66, 50, 16, 'lit', true)}${wheel(960, 130, 104, 28, 'mid')}${wheel(866, 300, 46, 14, 'glow', true)}<path d="M0 372h1100v90H0z" fill="var(--mid)"/>${windows}${face(716, 196, 126, lit(5))}${person(1000, 372, 'second', 1.1, 'deep')}${person(938, 372, 'third', 0.98, 'deep')}${cat(568, 372)}${flakes(60, 1100, 420)}</svg>`;
}
