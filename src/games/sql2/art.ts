/** Pictures for Eleven Minutes: a night train, the room where the player is, and the line with its stations. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { person } from '../shared/moving';

const later = (seconds: number) => `style="animation-delay:-${seconds}s"`;
const label = (x: number, y: number, text: string, size = 16, colour = 'ink', turn = 0) =>
  `<text x="${x}" y="${y}" text-anchor="${turn ? 'end' : 'middle'}" ${turn ? `transform="rotate(${turn} ${x} ${y})"` : ''} style="font-size:${size}px;fill:var(--${colour})">${text}</text>`;

/** One carriage, or the engine. The windows are lit. */
const carriage = (x: number, first = false, lit = 'bg') =>
  `<g transform="translate(${x} 0)"><path d="${first ? 'M0-46h74q26 0 34 34v12H0z' : 'M0-46h112v46H0z'}" fill="var(--ink)"/><path d="M0-14h${first ? 107 : 112}v5H0z" fill="var(--second)"/>${(first ? [14, 40, 70] : [10, 35, 60, 85]).map((w, i) => `<rect x="${w}" y="-38" width="17" height="17" rx="3" fill="var(--${lit})" ${i % 2 ? `class="pulse" ${later(i + x / 50)}` : ''}/>`).join('')}<circle cx="24" cy="3" r="8" fill="var(--lit)"/><circle cx="${first ? 84 : 90}" cy="3" r="8" fill="var(--lit)"/></g>`;
const train = (lit = 'bg') =>
  carriage(-236, false, lit) + carriage(-118, false, lit) + carriage(0, true, lit);
const rails = (y: number, from = -900, to = 1900) =>
  `<path d="M${from} ${y}H${to}" stroke="var(--lit)" stroke-width="5"/><path d="M${from} ${y + 8}H${to}" stroke="var(--lit)" stroke-width="7" stroke-dasharray="7 15"/>`;
/** Goes past, again and again. */
const passing = (y: number, seconds: number, size = 1, lit = 'bg') =>
  `<g><animateTransform attributeName="transform" type="translate" from="-260 ${y}" to="1000 ${y}" dur="${seconds}s" repeatCount="indefinite"/><g transform="scale(${size})">${train(lit)}</g></g>`;

const lantern = (x: number, y: number, i = 0) =>
  `<g transform="translate(${x} ${y})"><circle r="30" fill="var(--bg)" opacity=".28" class="pulse" ${later(i * 0.6)}/><g class="sway" ${later(i * 0.9)}><path d="M-8-8h16l3 20h-22z" fill="var(--bg)"/><path d="M-6-8q6-14 12 0" fill="none" stroke="var(--mid)" stroke-width="3"/></g></g>`;
const stars = [...Array(24)]
  .map(
    (_, i) =>
      `<circle class="pulse" ${later((i * 0.7) % 4)} cx="${(i * 97) % 620}" cy="${(i * 41) % 130}" r="${1 + (i % 3) * 0.7}" fill="var(--bg)"/>`,
  )
  .join('');

/* ---------- the line, with everything that the player has found out about it ---------- */

const STOPS: [name: string, km: number][] = [
  ['Marl', 0],
  ['Tessen', 48],
  ['Dray', 97],
  ['Halm', 140],
  ['Quill', 163],
  ['Oster', 187],
  ['Venn', 236],
  ['Sund', 290],
];
const at = (km: number) => 46 + km * 1.76;
const LINE = 210;
function map(): string {
  const { bars = 0, quill } = state;
  const track = `<path d="M${at(0)} ${LINE}H${at(290)}" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>`;
  const stations = STOPS.map(([name, km]) => {
    const hidden = name === 'Quill' && !quill;
    if (hidden) return '';
    const x = at(km);
    const odd = name === 'Quill';
    return `<g><circle cx="${x}" cy="${LINE}" r="${odd ? 13 : 10}" fill="var(--${odd ? 'second' : 'bg'})" stroke="var(--ink)" stroke-width="5" ${odd ? 'class="pulse"' : ''}/>${label(x + 5, LINE + 28, name, 18, odd ? 'second' : 'ink', -48)}</g>`;
  }).join('');
  // Three trains, or stations: how late, as bars. First only the averages, later the line itself.
  const trains = [
    ['Morning Star', 1, 3],
    ['Coaster', 1.9, 5],
    ['Harbour Line', 7.6, 16],
    ['Vesper', 10.2, 2],
  ] as const;
  const late =
    bars === 1 || bars === 2
      ? trains
          .map(
            ([name, average, values], i) =>
              `<g transform="translate(${60 + i * 136} 0)"><rect x="0" y="${130 - average * 8}" width="${bars === 2 ? 40 : 84}" height="${average * 8}" rx="3" fill="var(--${i === 3 ? 'second' : 'lit'})" class="arrives"/>${bars === 2 ? [...Array(Math.min(values, 16))].map((_, n) => `<circle cx="${56 + (n % 4) * 12}" cy="${126 - Math.floor(n / 4) * 12}" r="4.5" fill="var(--${i === 3 ? 'second' : 'glow'})" class="pulse" ${later(n * 0.3)}/>`).join('') : ''}${label(42, 152, name, 15)}</g>`,
          )
          .join('')
      : bars === 3
        ? STOPS.map(([name, km]) =>
            name === 'Quill'
              ? ''
              : `<rect x="${at(km) - 11}" y="${LINE - 24 - (km > 163 ? 100 : 7)}" width="22" height="${km > 163 ? 100 : 7}" rx="3" fill="var(--${km > 163 ? 'second' : 'glow'})"/>${km > 163 ? label(at(km), LINE - 132, '+11', 17, 'second') : ''}`,
          ).join('')
        : label(300, 100, '+11 ?', 64, 'second');
  // The night train on its way. It waits at kilometre 163, but only if you know that.
  const [halt, end] = [at(163), at(290)];
  const small = `<g><animateTransform attributeName="transform" type="translate" dur="14s" repeatCount="indefinite" calcMode="linear" keyTimes="0;.42;.62;1" values="${at(0)} 0;${halt} 0;${quill ? halt : halt + 40} 0;${end} 0"/><g transform="translate(0 ${LINE - 12}) scale(.34)">${train()}</g></g>`;
  return track + late + stations + small;
}

/* ---------- where the player is ---------- */

const plant = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><g class="sway"><path d="M0-22Q-4-60-30-66M0-22Q2-70 6-88M0-22Q8-56 34-60" stroke="var(--glow)" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="-32" cy="-68" rx="15" ry="8" fill="var(--glow)"/><ellipse cx="6" cy="-92" rx="9" ry="16" fill="var(--glow)"/><ellipse cx="36" cy="-62" rx="15" ry="8" fill="var(--glow)"/></g><path d="M-20-24h40l-6 30h-28z" fill="var(--second)"/></g>`;
const tin = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><g class="tremble"><rect x="-34" y="-30" width="68" height="32" rx="6" fill="var(--second)"/><rect x="-37" y="-38" width="74" height="12" rx="4" fill="var(--third)"/>${label(0, -8, 'BISCUITS', 12, 'bg')}</g></g>`;
/** The boards that say where and when. They tick over. */
const clock = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><circle r="36" fill="var(--bg)" stroke="var(--ink)" stroke-width="7"/><path d="M0 0V-14" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" transform="rotate(-10)"/><g class="ticks"><path d="M0 5V-25" stroke="var(--second)" stroke-width="4" stroke-linecap="round"/></g></g>`;

const rooms: Record<string, () => string> = {
  /** The attic, over platform 1. */
  office: () =>
    `<svg x="60" y="16" width="330" height="190" viewBox="60 16 330 190"><rect x="60" y="16" width="330" height="190" fill="var(--bg)"/><path d="M60 130q70-40 150-16t180-14v70H60z" fill="var(--mid)"/>${rails(186)}<g transform="translate(0 -4)">${passing(182, 11, 0.8)}</g></svg><rect x="60" y="16" width="330" height="190" rx="4" fill="none" stroke="var(--lit)" stroke-width="10"/><path d="M225 16v190" stroke="var(--lit)" stroke-width="7"/>${clock(500, 70)}<path d="M-900 268h2800v600h-2800z" fill="var(--deep)"/>${person(462, 272, 'glow', 1, 'ink')}<path d="M90 252h330v16H90zM116 268h14v60h-14zM380 268h14v60h-14z" fill="var(--lit)"/><path d="M200 252l-10-52h78l10 52z" fill="var(--ink)"/>${state.margo ? plant(340, 248) : ''}${state.tin ? tin(136, 250) : ''}`,
  /** Where there is no station: a field, the sea, and lanterns. */
  platform: () =>
    state.night
      ? `<rect x="-900" y="-900" width="2800" height="1228" fill="var(--ink)"/>${stars}<path d="M-900 170h2800v80h-2800z" fill="var(--glow)" opacity=".55"/><path class="sway" d="M40 196q20-8 40 0t40 0M300 210q20-8 40 0t40 0M470 190q20-8 40 0t40 0" stroke="var(--mid)" stroke-width="3" fill="none"/><path d="M-900 246h2800v600h-2800z" fill="var(--glow)"/>${rails(318)}<g transform="translate(250 312) scale(1.15)">${train()}</g>${[430, 470, 508, 548, 584].map((x, i) => `${person(x, 300 + (i % 2) * 10, ['second', 'third', 'lit', 'second', 'mid'][i], 0.62 - (i === 2 || i === 3 ? 0.18 : 0), 'deep')}${lantern(x + 16, 276 + (i % 2) * 10, i)}`).join('')}`
      : `<path d="M-900 262h2800v600h-2800z" fill="var(--deep)"/><path d="M40 40h540v26H40z" fill="var(--glow)"/>${[70, 300, 540].map((x) => `<rect x="${x}" y="66" width="12" height="196" fill="var(--glow)"/>`).join('')}${clock(420, 116)}${rails(300)}<g transform="translate(270 292)">${train()}</g>${state.jonas ? person(500, 270, 'second', 1, 'ink') : ''}${person(150, 270, 'glow', 0.95, 'ink')}`,
  /** Inside, at a table by the window. The night goes past. */
  train: () =>
    `<rect x="-900" y="-900" width="2800" height="2800" fill="var(--glow)"/><svg x="110" y="10" width="400" height="180" viewBox="110 10 400 180"><rect x="110" y="10" width="400" height="180" fill="var(--ink)"/>${stars}<g class="cruise" style="--far:200px"><path d="M-200 190q90-70 180-20t180-10 180-20 180 20 180 0v60h-900z" fill="var(--lit)" opacity=".6"/></g></svg><rect x="110" y="10" width="400" height="180" rx="14" fill="none" stroke="var(--mid)" stroke-width="10"/><path d="M-900 270h2800v700h-2800z" fill="var(--ink)" opacity=".25"/>${person(170, 292, 'third', 1.05, 'ink')}${person(460, 292, 'second', 1, 'ink')}<path d="M230 246h170v14H230zM308 260h14v60h-14z" fill="var(--mid)"/>${tin(315, 246)}`,
  /** The board: seven chairs, a long table, one page. */
  board: () =>
    `<path d="M-900 262h2800v700h-2800z" fill="var(--deep)"/><svg x="190" y="14" width="250" height="130" viewBox="190 14 250 130"><rect x="190" y="14" width="250" height="130" fill="var(--bg)"/><path d="M190 110q60-30 120-8t130-14v60H190z" fill="var(--mid)"/>${passing(138, 12, 0.6)}</svg><rect x="190" y="14" width="250" height="130" fill="none" stroke="var(--lit)" stroke-width="9"/>${clock(520, 74)}${[90, 180, 450, 540].map((x, i) => person(x, 268, ['third', 'lit', 'glow', 'third'][i], 0.95, 'ink')).join('')}${person(315, 262, 'second', 1.1, 'ink')}<path d="M40 238h540l26 34H14z" fill="var(--lit)"/><g transform="translate(300 248)"><rect x="-26" y="-13" width="64" height="24" fill="var(--bg)" transform="skewX(-18)"/>${state.page ? '<path d="M-22-6h36M-24 0h36M-26 6h22" stroke="var(--second)" stroke-width="3" class="pulse"/>' : ''}</g>`,
};

export function scene() {
  const wall = '<rect x="-900" y="-900" width="2800" height="2800" fill="var(--wall)"/>';
  // On a phone there is room for one picture. That night, it is not the map.
  if (!wideScreen.matches && state.night && chapter().room === 'platform')
    return `<svg viewBox="0 -20 620 350" preserveAspectRatio="xMidYMid slice">${rooms.platform()}</svg>`;
  if (!wideScreen.matches)
    return `<svg viewBox="0 -20 600 350" preserveAspectRatio="xMidYMid meet">${wall}<g transform="translate(0 26)">${map()}</g></svg>`;
  return `<svg viewBox="0 -20 620 700" preserveAspectRatio="xMidYMid meet">${wall}${rooms[chapter().room as string]()}<path d="M-900 336h2800v900h-2800z" fill="var(--wall)"/><path d="M-900 336h2800" stroke="var(--lit)" stroke-width="6"/><g transform="translate(10 350)">${map()}</g></svg>`;
}

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const lamps = [1, 2, 3, 4, 5].map((n, i) =>
    lit(n) ? lantern(700 + i * 56, 330 + (i % 2) * 8, i) : '',
  );
  const sky = [...Array(40)]
    .map(
      (_, i) =>
        `<circle class="pulse" ${later((i * 0.7) % 4)} cx="${(i * 173) % 1100}" cy="${(i * 59) % 190}" r="${1.2 + (i % 3) * 0.8}" fill="var(--bg)"/>`,
    )
    .join('');
  // A page of the timetable lies on the left, and the train comes out from under it.
  const sheet = `<path d="M0 0h494l-26 460H0z" fill="var(--ink)" opacity=".3"/><path d="M0 0h482l-26 460H0z" fill="var(--bg)"/>${[...Array(5)].map((_, i) => `<path d="M40 ${38 + i * 30}h${392 - i * 2}" stroke="var(--mid)" stroke-width="3"/><path d="M40 ${28 + i * 30}h${[92, 70, 110, 84, 60][i]}M330 ${28 + i * 30}h56" stroke="var(--${i === 3 ? 'second' : 'lit'})" stroke-width="8"/>`).join('')}`;
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--wall)"/><path d="M0 0h1100v240H0z" fill="var(--ink)"/>${sky}<circle cx="890" cy="84" r="36" fill="var(--bg)" class="breathe"/><path d="M0 214h1100v70H0z" fill="var(--glow)"/><path class="sway" d="M80 246q24-9 48 0t48 0M560 238q24-9 48 0t48 0M880 252q24-9 48 0t48 0" stroke="var(--mid)" stroke-width="3" fill="none"/><path d="M0 282q220-26 460-8t640-10v196H0z" fill="var(--lit)"/>${rails(392)}<g transform="translate(560 382) scale(1.45)">${train()}</g>${[
    [742, 'second', 0.8],
    [800, 'third', 0.78],
    [850, 'mid', 0.5],
    [888, 'second', 0.48],
    [940, 'glow', 0.82],
  ]
    .map(([x, coat, tall]) => person(x as number, 376, coat as string, tall as number, 'ink'))
    .join(
      '',
    )}${lantern(770, 330, 1)}${lantern(826, 326, 2)}${lantern(912, 340, 3)}${lantern(970, 326, 4)}${lamps.join('')}<g transform="translate(1030 392)"><path d="M0 0V-96" stroke="var(--ink)" stroke-width="7"/><rect x="-52" y="-124" width="104" height="34" rx="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="5"/>${label(0, -100, 'QUILL', 20)}</g>${sheet}</svg>`;
}
