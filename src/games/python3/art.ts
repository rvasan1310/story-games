/**
 * Pictures for Thirty Lighthouses.
 *
 * On the left is the drawing (the class), and next to it the robots that were built from it (the
 * objects). Both come from the player's own code: see onRun() in index.ts.
 */
import { escapeHtml, wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { robot as pip } from '../python/art';

interface Built {
  is?: string;
  robot?: any;
  power?: number;
  name?: any;
  battery?: any;
}

/** Every robot has a different thing on its head, so that you can see they are not the same one. */
const HATS = [
  '<circle cx="50" cy="-9" r="7" fill="var(--glow)"/>',
  '<path d="M40-4h20v-12H40z" fill="var(--glow)"/>',
  '<path d="M50-4l-10-6 10-10 10 10z" fill="var(--glow)"/>',
  '<path d="M38-10h24" stroke="var(--glow)" stroke-width="7" stroke-linecap="round"/>',
  '<path d="M50-4q-15-4-12-16 9 0 12 8 3-8 12-8 3 12-12 16z" fill="var(--glow)"/>',
  '<circle cx="42" cy="-9" r="5" fill="var(--glow)"/><circle cx="58" cy="-9" r="5" fill="var(--glow)"/>',
];
/** The two special kinds of robot have what they are for on their head. */
const SPECIAL: Record<string, string> = {
  LampRobot:
    '<circle cx="50" cy="-14" r="13" fill="var(--glow)" class="pulse"/><path d="M44-3h12" stroke="var(--ink)" stroke-width="5"/>',
  HornRobot: '<path d="M34-10h12l22-12v32L46-2H34z" fill="var(--glow)"/>',
};
const size = (px: number) => `style="font-size:${px}px"`;

/** One robot, 100 wide and 160 high, with its name and its battery. */
function drawRobot({ is, name, battery }: Built, i: number): string {
  const level = typeof battery === 'number' ? Math.max(0, Math.min(100, battery)) : null;
  // The kinds in chapter 3 have no name of their own, so they show what they are.
  const kind = is && is !== 'Robot' && name === undefined;
  const label = kind
    ? is.replace('Robot', '')
    : name === undefined
      ? '?'
      : escapeHtml(String(name).slice(0, 9)) || '(empty)';
  const eyes = level
    ? '<g class="blink"><rect x="32" y="22" width="9" height="16" rx="4" fill="var(--glow)"/><rect x="59" y="22" width="9" height="16" rx="4" fill="var(--glow)"/></g>'
    : '<path d="M29 31h15M56 31h15" stroke="var(--soft)" stroke-width="4" stroke-linecap="round"/>';
  return `<path d="M50 6V-6" stroke="var(--lit)" stroke-width="5"/>${SPECIAL[is || ''] || HATS[i % HATS.length]}
    <rect x="10" y="4" width="80" height="56" rx="13" fill="var(--lit)"/><rect x="20" y="12" width="60" height="38" rx="7" fill="var(--bg)"/>${eyes}
    <path d="M16 78q-14 8-9 26M84 78q14 8 9 26" stroke="var(--mid)" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="14" y="64" width="72" height="48" rx="10" fill="var(--lit)"/><rect x="23" y="78" width="54" height="20" rx="5" fill="var(--bg)"/>
    ${level === null ? `<text x="50" y="94" text-anchor="middle" ${size(17)}>?</text>` : `<rect x="26" y="81" width="${(48 * level) / 100}" height="14" rx="3" fill="var(--glow)"/>`}
    <path d="M26 112h14v9H26zM60 112h14v9H60z" fill="var(--mid)"/>
    <text x="50" y="141" text-anchor="middle" ${size(21)}>${label}</text>
    <text x="50" y="159" text-anchor="middle" ${size(16)} opacity=".8">${kind ? '' : level === null ? 'battery: ?' : `battery: ${level}`}</text>`;
}

/** A lighthouse. It shines when there is a robot in it that still has power. */
function drawHouse({ name, robot, power }: Built): string {
  const on = (power ?? robot?.battery) > 0;
  return `${on ? '<path class="pulse" d="M50 16L-20-14v60zM50 16l70-30v60z" fill="var(--glow)" opacity=".45"/>' : ''}
    <path d="M34 34h32l10 86H24z" fill="var(--ink)"/><path d="M31 60h38l3 24H28z" fill="var(--lit)"/>
    <rect x="34" y="4" width="32" height="26" rx="4" fill="var(--${on ? 'glow' : 'bg'})"/><path d="M30 4q20-22 40 0z" fill="var(--lit)"/>
    <text x="50" y="141" text-anchor="middle" ${size(21)}>${escapeHtml(String(name ?? '?').slice(0, 9))}</text>
    <text x="50" y="159" text-anchor="middle" ${size(16)} opacity=".8">${power !== undefined ? `power: ${power}` : robot ? escapeHtml(String(robot.name ?? 'robot').slice(0, 12)) : 'nobody'}</text>`;
}
/** Anything else, like a call for help: a note with its values on it. */
function drawNote(thing: any): string {
  const values = Object.entries(thing).filter(([key]) => key !== 'is');
  return `<path d="M6 20h72l16 16v90H6z" fill="var(--ink)"/><path d="M78 20l16 16H78z" fill="var(--soft)"/>${values
    .slice(0, 3)
    .map(
      ([, value], i) =>
        `<text x="16" y="${58 + i * 26}" style="font-size:17px;fill:var(--bg)">${escapeHtml(String(Array.isArray(value) ? `${value.length} in it` : value).slice(0, 9))}</text>`,
    )
    .join('')}<text x="50" y="150" text-anchor="middle" ${size(19)}>${escapeHtml(thing.is)}</text>`;
}
const draw = (thing: Built, i: number) =>
  !thing.is || /Robot/.test(thing.is)
    ? drawRobot(thing, i)
    : thing.is === 'Lighthouse'
      ? drawHouse(thing)
      : drawNote(thing);

const crate = (label: string) =>
  `<path d="M8 40h84v82H8z" fill="var(--mid)"/><path d="M8 40h84v14H8zM8 108h84v14H8z" fill="var(--lit)"/><path d="M16 56l68 50" stroke="var(--lit)" stroke-width="8"/><text x="50" y="146" text-anchor="middle" ${size(19)}>${label}</text>`;

/** Puts up to six things in rows inside a box. */
function inRows(things: string[], x: number, y: number, w: number, h: number): string {
  const columns = Math.min(things.length, 3);
  const rows = Math.ceil(things.length / 3);
  const scale = Math.min(1.5, w / columns / 112, h / rows / 192);
  return things
    .map((thing, i) => {
      const row = Math.floor(i / 3);
      const inRow = Math.min(3, things.length - row * 3);
      const left = x + w / 2 + ((i % 3) - inRow / 2) * 112 * scale + 6 * scale;
      const top = y + h / 2 + (row - rows / 2) * 192 * scale + 24 * scale;
      return `<g transform="translate(${left.toFixed(1)} ${top.toFixed(1)}) scale(${scale.toFixed(3)})">${thing}</g>`;
    })
    .join('');
}

const dashed = (shape: string) =>
  `<g fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 6">${shape}</g>`;
const outline = (name: string) =>
  /Robot/.test(name)
    ? `<g fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 6"><rect x="22" y="70" width="76" height="54" rx="12"/><rect x="26" y="132" width="68" height="46" rx="9"/><path d="M60 70V54M36 178v14M84 178v14"/><path d="M42 90v14M78 90v14"/></g>`
    : name === 'Lighthouse'
      ? dashed('<path d="M48 96h26l12 98H36zM46 66h30v26H46zM42 66q19-22 38 0"/>')
      : dashed('<path d="M26 74h50l16 16v100H26z"/>');

/** The class, drawn on blue paper: 250 wide and 270 high. */
function drawing(): string {
  const { plan } = state;
  const lines = [...Array(9)].map((_, i) => `M${25 + i * 25} 0v270M0 ${25 + i * 27}h250`).join('');
  const paper = `<rect width="250" height="270" rx="4" fill="var(--mid)"/><path d="${lines}" stroke="var(--lit)" stroke-width="1" opacity=".35"/>`;
  if (!plan)
    return `${paper}<text x="125" y="150" text-anchor="middle" ${size(26)} opacity=".6">no drawing yet</text>`;
  // Only what is in the drawing itself: values that were added to one robot by hand do not count.
  const own = plan.methods.includes('__init__') ? plan.values : [];
  const rows = [
    ...own,
    ...plan.methods.filter((m: string) => m[0] !== '_').map((m: string) => `${m}()`),
  ];
  return `${paper}<text x="16" y="34" ${size(25)} fill="var(--glow)">class ${escapeHtml(plan.name.slice(0, 14))}</text>${plan.base ? `<text x="16" y="54" ${size(17)} opacity=".8">is a ${escapeHtml(plan.base)}</text>` : ''}
    ${outline(plan.name)}
    ${
      rows.length
        ? rows
            .slice(0, 5)
            .map(
              (row, i) =>
                `<path d="M104 ${88 + i * 34}h16" stroke="var(--glow)" stroke-width="3"/><text x="128" y="${95 + i * 34}" ${size(21)}>${escapeHtml(row.slice(0, 12))}</text>`,
            )
            .join('')
        : `<text x="122" y="122" ${size(20)} opacity=".7">(empty)</text>`
    }
    ${rows.length < 5 ? `<text x="16" y="248" ${size(17)} opacity=".8">the class: one drawing</text>` : ''}`;
}

export function scene(): string {
  const wide = wideScreen.matches;
  const built: Built[] = state.built;
  const things = built.length
    ? built.slice(0, 6).map(draw)
    : ['Moss', 'Fern', '28 more'].map(crate);
  // Phones have little room, so Pip is only in the picture on wide screens.
  const paper = wide ? [30, 26, 1.12] : [18, 18, 1.28];
  const floor = wide ? 566 : 376;
  const robots = wide ? inRows(things, 20, 344, 460, 214) : inRows(things, 348, 14, 300, 356);
  const helper = wide
    ? `<g transform="translate(330 92) scale(.86)">${pip.replace('translate(560 170)', 'translate(0 56)')}</g>`
    : '';
  return `<svg viewBox="${wide ? '0 0 500 580' : '0 0 660 384'}" preserveAspectRatio="xMidYMid meet">
    <rect x="-900" y="-900" width="2600" height="2600" fill="var(--deep)"/><rect x="-900" y="${floor}" width="2600" height="900" fill="var(--bg)"/>
    <g transform="translate(${paper[0]} ${paper[1]}) scale(${paper[2]})">${drawing()}</g>
    ${helper}
    ${robots}</svg>`;
}

const parade = ['Moss', 'Fern', 'Ash'];
export const poster = (lit: (n: number) => boolean, box?: string) =>
  `<svg viewBox="${box || '0 0 1100 460'}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><rect y="404" width="1100" height="56" fill="var(--bg)"/>
    <g transform="translate(560 26)"><rect width="380" height="212" rx="6" fill="var(--mid)"/><path d="${[...Array(14)].map((_, i) => `M${27 * (i + 1)} 0v212`).join('')}${[...Array(7)].map((_, i) => `M0 ${27 * (i + 1)}h380`).join('')}" stroke="var(--lit)" stroke-width="1" opacity=".35"/>
    <g fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="9 7"><rect x="40" y="42" width="104" height="70" rx="15"/><rect x="48" y="122" width="88" height="60" rx="11"/><path d="M92 42V22M68 68v18M116 68v18"/></g>
    <path d="M150 62h40M150 102h40M150 142h40" stroke="var(--glow)" stroke-width="4"/><path d="M202 62h124M202 102h92M202 142h110" stroke="var(--ink)" stroke-width="9" stroke-linecap="round" opacity=".75"/></g>
    ${parade.map((name, i) => `<g transform="translate(${572 + i * 122} 262) scale(1.04)">${drawRobot({ name, battery: lit(1) ? 100 : 0 }, i).replace(/<text[^]*?<\/text>/g, '')}</g>`).join('')}
    <g transform="translate(944 226) scale(.82)"><g class="bob">${pip.replace('translate(560 170)', 'translate(0 0)')}</g></g></svg>`;
