/** Pictures for Nine Hundred Umbrellas: rain, the office, and the tables that the player has built so far. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { person } from '../shared/moving';

const later = (seconds: number) => `style="animation-delay:-${seconds}s"`;
const label = (x: number, y: number, text: string, size = 16, colour = 'ink', anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px;fill:var(--${colour})">${text}</text>`;

const COATS = ['glow', 'second', 'third', 'ink', 'lit', 'glow'];
/** An open umbrella. (x, y) is the end of the handle. */
const umbrella = (x: number, y: number, colour: string, size = 1, wait = 0) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><g class="sway" ${later(wait)}><path d="M0 0q0 12-10 12t-10-10M0 0V-84" stroke="var(--ink)" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-58-62q0-46 58-50 58 4 58 50-14-14-29 0-14-14-29 0-15-14-29 0-15-14-29 0z" fill="var(--${colour})"/><path d="M0-112v-10" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="M-29-62q4-34 29-50 25 16 29 50" stroke="var(--bg)" stroke-width="2.5" fill="none" opacity=".45"/></g></g>`;
/** A closed one, for the stands. */
const closed = (x: number, y: number, colour: string) =>
  `<path d="M${x} ${y}v-66" stroke="var(--${colour})" stroke-width="13" stroke-linecap="round"/><path d="M${x} ${y - 66}v-14q0-10 9-10t9 9" stroke="var(--ink)" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const stand = (x: number, y: number, how = 4) =>
  `<g>${[...Array(how)].map((_, i) => closed(x + 14 + i * 18, y - 8, COATS[(i * 2 + how) % 5])).join('')}<path d="M${x} ${y - 46}h${how * 18 + 12}l-6 46H${x + 6}z" fill="var(--lit)"/><path d="M${x + 4} ${y - 30}h${how * 18 + 4}" stroke="var(--deep)" stroke-width="4"/></g>`;
const rain = (count: number, wide: number, top: number, high: number, colour = 'lit') =>
  [...Array(count)]
    .map(
      (_, i) =>
        `<path class="drop" ${later((i * 0.37) % 3)} d="M${(i * 97) % wide} ${top + ((i * 61) % high)}l-6 20" stroke="var(--${colour})" stroke-width="3" stroke-linecap="round"/>`,
    )
    .join('');
const dog = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><g class="breathe"><path d="M-34 0q-4-30 24-30h30q20 0 20 18v12h-10v-10h-40v10z" fill="var(--third)"/><path d="M36-26q-2-22 14-22 18 0 20 16l-10 6-12 8z" fill="var(--third)"/><circle cx="54" cy="-36" r="2.5" fill="var(--bg)"/></g><path d="M-27-19q-18 0-18-18" class="sway" stroke="var(--third)" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
const laptop = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M-36 0l-8-48h66l8 48z" fill="var(--ink)"/><path d="M-28-40h40l5 32h-39z" fill="var(--${state.dark ? 'ink' : 'bg'})"/>${state.dark ? '' : '<path d="M-22-32h20M-20-24h28M-19-16h14" stroke="var(--glow)" stroke-width="3" class="pulse"/>'}<path d="M-44 0h84v6h-84z" fill="var(--lit)"/></g>`;
const bucket = (x: number, y: number) =>
  `<path class="drop" d="M${x} ${y - 180}l-3 16" stroke="var(--second)" stroke-width="4" stroke-linecap="round"/><path d="M${x - 20} ${y - 34}h40l-6 34h-28z" fill="var(--second)"/>`;

/* ---------- the tables, as they are ---------- */

const card = (
  x: number,
  y: number,
  wide: number,
  name: string,
  columns: string[],
  colour = 'second',
  extra = '',
) =>
  `<g transform="translate(${x} ${y})" class="arrives"><rect width="${wide}" height="${34 + columns.length * 22}" rx="7" fill="var(--bg)" stroke="var(--${colour})" stroke-width="3"/><path d="M0 27V7q0-7 7-7h${wide - 14}q7 0 7 7v20z" fill="var(--${colour})"/>${label(12, 20, name, 17, 'bg', 'start')}${columns.map((column, i) => label(12, 49 + i * 22, column, 15, 'ink', 'start')).join('')}${extra}</g>`;
const link = (path: string) =>
  `<path d="${path}" stroke="var(--glow)" stroke-width="4" fill="none" stroke-dasharray="8 8" class="march"/>`;
function plan(): string {
  const room = chapter().room;
  const { table = 0, paper = 0 } = state;
  if (room === 'office' && table < 1 && !paper)
    return `<g class="breathe"><rect x="190" y="50" width="220" height="130" rx="8" fill="none" stroke="var(--lit)" stroke-width="4" stroke-dasharray="12 12"/>${label(300, 122, 'no tables yet', 22, 'soft')}</g>`;
  if (room === 'storm') {
    const now = Object.fromEntries(state.db.exec('SELECT stand, coins FROM boxes')[0].values);
    const box = (x: number, name: string) =>
      `<g transform="translate(${x} 60)"><rect width="150" height="92" rx="8" fill="var(--third)"/><path d="M0 24h150" stroke="var(--bg)" stroke-width="3"/><path d="M58 12h34" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>${label(75, 72, String(now[name]), 36, 'bg')}${label(75, 116, name, 18)}</g>`;
    return `${['Harbour', 'Market', 'Station'].map((name, i) => box(45 + i * 180, name)).join('')}${state.open ? `<rect x="20" y="22" width="560" height="176" rx="14" fill="none" stroke="var(--glow)" stroke-width="5" stroke-dasharray="14 10" class="march"/>${label(300, 14, 'BEGIN ... nothing is final yet', 19, 'glow')}` : ''}${state.lost ? label(300, 222, 'loans: 0 rows', 22, 'alarm') : ''}`;
  }
  const people = card(
    400,
    26,
    170,
    'members',
    ['id', 'name', 'phone', 'deposit'],
    'second',
    state.stolen ? `${label(150, 115, '0', 17, 'alarm', 'end')}` : '',
  );
  const things = card(
    30,
    26,
    170,
    'umbrellas',
    table >= 4 ? ['id', 'colour', 'stand', 'state'] : ['id', 'colour', 'stand'],
    'second',
  );
  if (room === 'office' && !paper) return things + (table >= 3 ? people : '');
  const loans = card(
    215,
    92,
    170,
    'loans',
    ['id', 'member_id', 'umbrella_id', 'day'],
    'glow',
    state.fast ? label(158, 93, 'index', 14, 'glow', 'end') : '',
  );
  const strings = link('M385 163Q398 150 398 76') + link('M215 185Q202 170 202 76');
  if (paper === 1)
    return `${things}${people}${[...Array(9)].map((_, i) => `<g transform="translate(${226 + (i % 3) * 52} ${88 + Math.floor(i / 3) * 34}) rotate(${((i * 37) % 30) - 15})"><rect width="42" height="26" fill="var(--bg)" stroke="var(--lit)" stroke-width="2"/><path d="M6 9h${18 + ((i * 7) % 12)}M6 17h14" stroke="var(--soft)" stroke-width="2.5"/></g>`).join('')}${label(300, 208, 'scraps: 210', 18, 'soft')}`;
  const view = state.view
    ? card(403, 164, 165, 'last_loans', ['umbrella_id', 'member_id'], 'third')
    : '';
  if (room !== 'market') return things + people + loans + strings + view;
  const box = `<rect x="208" y="64" width="178" height="40" rx="6" fill="var(--bg)" stroke="var(--${state.safe ? 'second' : 'alarm'})" stroke-width="4"/>${label(218, 91, state.seen ? '&#39; OR &#39;1&#39;=&#39;1' : 'your name', 20, state.seen ? 'alarm' : 'soft', 'start')}`;
  return `${things}${people}${box}<path d="M386 84h14" stroke="var(--${state.safe ? 'second' : 'alarm'})" stroke-width="6" ${state.safe ? '' : 'class="pulse"'}/>${state.safe ? `<path d="M280 124l22-9 22 9q0 34-22 44-22-10-22-44z" fill="var(--second)" class="breathe"/><path d="M292 141l8 9 14-17" stroke="var(--bg)" stroke-width="5" fill="none"/>` : label(290, 140, 'name = ?', 22, 'lit')}`;
}

/* ---------- where the player is ---------- */

const window_ = (flash = false) =>
  `<svg x="60" y="14" width="250" height="160" viewBox="60 14 250 160"><rect x="60" y="14" width="250" height="160" fill="var(--${flash ? 'ink' : 'bg'})"/><path d="M60 120h50V84l22-18 22 18v36h26V96h40v24h30V70l20-16 20 16v104H60z" fill="var(--mid)"/>${rain(14, 330, 10, 110, flash ? 'mid' : 'lit')}</svg><rect x="60" y="14" width="250" height="160" fill="none" stroke="var(--lit)" stroke-width="10"/><path d="M185 14v160" stroke="var(--lit)" stroke-width="6"/>`;
const floor = (y = 250) => `<path d="M-900 ${y}h2800v700h-2800z" fill="var(--deep)"/>`;
const pages = [...Array(7)]
  .map(
    (_, i) =>
      `<g transform="translate(${336 + i * 40} ${26 + Math.abs(3 - i) * -3})"><g class="sway" ${later(i * 0.5)}><rect x="-14" width="29" height="40" fill="var(--second)" opacity="${0.25 + (i % 3) * 0.12}"/></g></g>`,
  )
  .join('');
const rooms: Record<string, () => string> = {
  office: () =>
    `${window_()}<path d="M320 18q130 22 280-6" stroke="var(--ink)" stroke-width="3" fill="none"/>${pages}${floor()}<path d="M100 226h260v14H100zM124 240h14v56h-14zM322 240h14v56h-14z" fill="var(--lit)"/>${laptop(236, 226)}${person(420, 262, 'second', 1, 'mid')}${state.paper ? person(500, 262, 'third', 1.06, 'ink') : person(494, 268, 'glow', 0.72, 'ink')}${dog(500, 296)}${bucket(50, 296)}`,
  storm: () =>
    `${state.dark ? '<rect x="-900" y="-900" width="2800" height="1800" fill="var(--ink)"/>' : ''}${window_(true)}<path class="pulse" d="M236 20l-24 46h20l-18 52 50-66h-22l18-32z" fill="var(--bg)"/>${state.dark ? '<path d="M-900 250h2800v90h-2800z" fill="var(--ink)"/>' : floor()}<path d="M100 226h260v14H100zM124 240h14v56h-14zM322 240h14v56h-14z" fill="var(--lit)"/>${laptop(236, 226)}${person(420, 262, 'second', 1, 'mid')}${person(500, 268, 'glow', 0.72, 'lit')}${dog(530, 298)}`,
  queue: () =>
    `${floor()}<path d="M560 250V60h60v190zM500 250V110h60v140zM440 250V160h60v90z" fill="var(--mid)"/>${stand(28, 262, 6)}${(state.queue ? [180, 240, 300, 360] : [300]).map((x, i) => person(x, 266 - (i % 2) * 5, ['third', 'glow', 'lit', 'second'][i], 0.92 + (i % 3) * 0.06, 'ink')).join('')}${state.queue ? person(466, 178, 'second', 0.8, 'ink') + person(528, 128, 'third', 0.8, 'ink') + `<g>${person(588, 78, 'glow', 0.8, 'ink')}</g>` : dog(430, 296)}`,
  market: () =>
    `<path d="M-900 190h2800v70h-2800z" fill="var(--mid)"/>${floor(236)}<path d="M40 236V80h160v156z" fill="var(--lit)"/><path d="M28 80h184l-18-36H46z" fill="var(--glow)"/><path d="M64 44v36M100 44v36M136 44v36M172 44v36" stroke="var(--bg)" stroke-width="8"/><rect x="66" y="104" width="108" height="58" rx="5" fill="var(--ink)"/>${state.stolen ? label(120, 142, '0  0  0', 26, 'bg') : '<path d="M84 122h50M84 136h70M84 150h36" stroke="var(--bg)" stroke-width="4" class="pulse"/>'}${umbrella(330, 214, 'glow', 0.95, 1)}${person(306, 284, 'second', 0.98, 'ink')}${umbrella(462, 236, 'third', 0.72, 2)}${person(442, 286, 'glow', 0.72, 'ink')}${dog(520, 296)}${rain(26, 620, -10, 250)}`,
};

export function scene() {
  const wall = '<rect x="-900" y="-900" width="2800" height="2800" fill="var(--wall)"/>';
  if (!wideScreen.matches)
    return `<svg viewBox="0 -14 600 262" preserveAspectRatio="xMidYMid meet">${wall}${rain(16, 600, -30, 240, 'mid')}<g>${plan()}</g></svg>`;
  return `<svg viewBox="0 -20 620 690" preserveAspectRatio="xMidYMid meet">${wall}${rooms[chapter().room as string]()}<path d="M-900 326h2800v900h-2800z" fill="var(--wall)"/><path d="M-900 326h2800" stroke="var(--lit)" stroke-width="6"/>${rain(12, 620, 350, 250, 'mid')}<g transform="translate(10 384)">${plan()}</g></svg>`;
}

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const people = [
    [600, 'glow', 0.95],
    [690, 'second', 1],
    [774, 'third', 0.72],
    [850, 'lit', 1.02],
    [946, 'glow', 0.98],
  ] as const;
  const houses = [
    [470, 120],
    [560, 90],
    [660, 150],
    [770, 104],
    [880, 134],
    [990, 86],
  ]
    .map(
      ([x, y], i) =>
        `<path d="M${x} 340V${y + 36}l46-36 46 36v304z" fill="var(--${i % 2 ? 'mid' : 'deep'})"/><path d="M${x + 24} ${y + 70}h16v22h-16zM${x + 52} ${y + 70}h16v22h-16z" fill="var(--lit)" ${i % 2 ? '' : `class="pulse" ${later(i)}`}/>`,
    )
    .join('');
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--wall)"/>${houses}<path d="M0 340h1100v120H0z" fill="var(--deep)"/><path d="M480 398q60-10 120 0t120 0M800 424q50-8 100 0t100 0" stroke="var(--mid)" stroke-width="5" fill="none" class="sway"/>${stand(1016, 380, 3)}${people
    .map(
      ([x, coat, tall], i) =>
        umbrella(
          x + 22,
          316 + (1 - tall) * 60,
          lit(i + 1) ? 'third' : COATS[(i + 1) % 4],
          tall * 0.92,
          i,
        ) + person(x, 388, coat, tall, 'ink'),
    )
    .join('')}${dog(800, 402)}<g transform="translate(450 0)">${rain(44, 650, -10, 400)}</g></svg>`;
}
