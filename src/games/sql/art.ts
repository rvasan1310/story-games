/** Pictures for The Guest in 313. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

const lamp = (x: number, y: number) =>
  `<path d="M${x - 70} ${y + 120}l40-110h60l40 110z" fill="var(--glow)" opacity=".2" class="pulse"/><path d="M${x - 26} ${y}h52l14 34h-80z" fill="var(--glow)"/><path d="M${x} ${y - 40}v40" stroke="var(--mid)" stroke-width="6"/>`;

const door = (x: number, number: number, open = false) =>
  `<g transform="translate(${x} 130)"><rect x="-10" y="-10" width="136" height="292" fill="var(--mid)"/><rect width="116" height="282" fill="var(--${open ? 'glow' : 'lit'})"/>${
    open
      ? '<path d="M0 0l58 26v270L0 282z" fill="var(--lit)"/><path d="M70 282q-6-70 10-110a17 17 0 1 1 16 0q14 40 10 110z" fill="var(--bg)" opacity=".7"/>'
      : '<path d="M14 18h88v96H14zM14 134h88v126H14z" fill="var(--mid)"/><circle cx="102" cy="150" r="7" fill="var(--glow)"/>'
  }<rect x="34" y="-46" width="52" height="28" rx="4" fill="var(--ink)"/><text x="60" y="-25" text-anchor="middle" style="fill:var(--bg)">${number}</text></g>`;

/** The wall bell with 313 on it. It shakes while it rings. */
const bell = () =>
  `<g transform="translate(588 74)"><rect x="-32" y="-34" width="64" height="112" rx="8" fill="var(--mid)"/><path d="M0-34q22 6 12 24" fill="none" stroke="var(--soft)" stroke-width="5"/><g class="${state.bell === 'ring' ? 'ringing' : ''}"><path d="M-22 26q4-38 22-38t22 38z" fill="var(--glow)"/><circle cy="31" r="6" fill="var(--ink)"/></g><rect x="-24" y="46" width="48" height="24" rx="4" fill="var(--ink)"/><text y="65" text-anchor="middle" style="fill:var(--bg)">313</text>${state.bell === 'ring' ? '<path d="M-42-6q-10 14 0 28M42-6q10 14 0 28" fill="none" stroke="var(--glow)" stroke-width="5" stroke-linecap="round" class="pulse"/>' : ''}</g>`;

const key = (x: number, y: number, colour = 'glow') =>
  `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="var(--${colour})" stroke-width="4"/><path d="M${x} ${y + 7}v24h9M${x} ${y + 22}h7" stroke="var(--${colour})" stroke-width="4" fill="none"/>`;

/** Things that turn up on the desk as the night goes on. */
const onTheDesk = () =>
  (state.coffee
    ? '<g transform="translate(492 280)"><path d="M0 0h34v32H4z" fill="var(--ink)"/><path d="M34 6q16 0 12 12t-14 6" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="M10-8q-6-10 0-18M22-8q-6-10 0-18" fill="none" stroke="var(--soft)" stroke-width="4" class="pulse"/></g>'
    : '') +
  (state.tulips
    ? `<g transform="translate(226 312)">${[-20, 0, 20].map((x) => `<path d="M0-34Q${x / 2}-60 ${x * 1.3} ${-78 - (x ? 0 : 12)}" fill="none" stroke="var(--soft)" stroke-width="4"/><path d="M${x * 1.3 - 10} ${-96 - (x ? 0 : 12)}l5 9 5-11 5 11 5-9q4 24-10 24t-10-24z" fill="var(--glow)"/>`).join('')}<path d="M-16-38h32l-5 38h-22z" fill="var(--ink)"/></g>`
    : '') +
  (state.looseKey ? `<g transform="translate(176 298) rotate(-90)">${key(0, 0, 'ink')}</g>` : '');

/** Mrs. Adler in her dressing gown, and Anton in a cap that is too big for him. */
const adler =
  '<g transform="translate(278 412)"><path d="M-30 0q0-120 30-128t30 128z" fill="var(--soft)"/><circle cy="-146" r="21" fill="var(--ink)"/><circle cy="-170" r="11" fill="var(--ink)"/><path d="M0-122v118" stroke="var(--mid)" stroke-width="5"/></g>';
const anton =
  '<g transform="translate(498 412)"><path d="M-24 0v-104q24-22 48 0V0z" fill="var(--glow)"/><path d="M0-108v104" stroke="var(--bg)" stroke-width="4" stroke-dasharray="6 14"/><circle cy="-132" r="20" fill="var(--ink)"/><path d="M-27-138v-24h54v24z" fill="var(--glow)"/><path d="M-32-138h64" stroke="var(--bg)" stroke-width="7" stroke-linecap="round"/></g>';

const floorboards =
  '<path d="M0 412h800v48H0z" fill="var(--bg)"/><path d="M0 430q400-22 800 0v30H0z" fill="var(--lit)" opacity=".5"/>';
const wallpaper = [...Array(66)]
  .map(
    (_, i) =>
      `<path d="M${(i % 11) * 78 + ((i / 11) | 0) * 26} ${((i / 11) | 0) * 72 + 18}q12-16 0-30q-12 14 0 30z" fill="var(--mid)" opacity=".7"/>`,
  )
  .join('');

const rooms: Record<string, () => string> = {
  /** The front desk: 24 key hooks, and one empty space where a hook should be. */
  desk: () =>
    `${wallpaper}<rect x="190" y="40" width="360" height="250" rx="10" fill="var(--mid)"/>${[
      1, 2, 3, 4,
    ]
      .map((floor) =>
        [11, 12, 13, 14, 15, 16]
          .map((n, i) => {
            const x = 222 + i * 58;
            const y = 66 + (4 - floor) * 58;
            const odd = floor === 3 && n === 13;
            return odd
              ? `<g class="pulse"><rect x="${x - 15}" y="${y - 8}" width="30" height="40" rx="4" fill="var(--bg)"/><circle cx="${x}" cy="${y + 12}" r="6" fill="var(--glow)"/></g>`
              : `<g ${state.swing ? `class="swing" style="transform-origin:${x}px ${y}px;animation-delay:${i * 0.07 + (4 - floor) * 0.1}s"` : ''}>${key(x, y)}</g>`;
          })
          .join(''),
      )
      .join(
        '',
      )}${lamp(610, 210)}${bell()}<path d="M120 330h560v400H120z" fill="var(--lit)"/><path d="M100 312h600v26H100z" fill="var(--glow)"/><path d="M270 312l14-22h172l14 22z" fill="var(--ink)"/><path d="M370 312v-22" stroke="var(--soft)" stroke-width="4"/><path d="M560 312a26 26 0 0 1 52 0z" fill="var(--soft)"/><circle cx="586" cy="282" r="5" fill="var(--soft)"/>${onTheDesk()}`,
  corridor: () =>
    `${wallpaper}${floorboards}${door(110, 312)}${door(330, 313, state.opened)}${door(550, 314)}${state.warm && !state.opened ? '<path d="M326 414h124l26 34H300z" fill="var(--glow)" opacity=".45" class="pulse"/>' : ''}${state.number ? '<rect x="360" y="80" width="60" height="36" rx="6" fill="none" stroke="var(--glow)" stroke-width="6" class="pulse"/>' : ''}${lamp(285, 60)}${lamp(505, 60)}${state.adler ? adler : ''}${state.anton ? anton : ''}`,
  wall: () =>
    `${wallpaper}${floorboards}${door(110, 312)}${door(550, 314)}<rect x="322" y="122" width="132" height="288" fill="none" stroke="var(--soft)" stroke-width="3" stroke-dasharray="5 12" class="pulse"/>${lamp(285, 60)}${lamp(505, 60)}`,
};

/** Beside the story the picture is tall and narrow, so each room is framed differently there. */
const TALL = { desk: '165 -60 460 570', corridor: '150 0 480 460' };

export const scene = () => {
  const room = state.opened ? 'corridor' : chapter().room;
  const viewBox = wideScreen.matches ? TALL[room] : '0 0 800 460';
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect y="-300" width="800" height="1100" fill="var(--deep)"/>${rooms[room]()}</svg>`;
};

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const windows = [0, 1, 2, 3].flatMap((row) =>
    [0, 1, 2, 3, 4].map((column) => {
      const on = lit(column + 1) && (row + column) % 2 === 0;
      const special = row === 1 && column === 2;
      return `<rect x="${640 + column * 58}" y="${128 + row * 68}" width="34" height="46" rx="17" fill="var(--${on || special ? 'glow' : 'bg'})" ${special ? 'class="flicker"' : ''}/>`;
    }),
  );
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/>
    <circle cx="980" cy="90" r="46" fill="var(--soft)"/>${[...Array(40)].map((_, i) => `<circle cx="${(i * 197) % 1100}" cy="${(i * 61) % 260}" r="${1 + (i % 3) * 0.6}" fill="var(--ink)" opacity=".5"/>`).join('')}
    <path d="M0 460q140-120 330-70t330-20 440 10v80z" fill="var(--mid)" opacity=".6"/>
    <path d="M610 460V100h320v360z" fill="var(--lit)"/><path d="M850 100h80v360h-80z" fill="var(--mid)"/><path d="M590 104l36-52h288l36 52z" fill="var(--mid)"/><path d="M690 52l22-34h26l22 34z" fill="var(--bg)"/>
    ${windows.join('')}<path d="M738 460v-54q32-34 64 0v54z" fill="var(--bg)"/><path d="M724 404h92l-14-26h-64z" fill="var(--glow)"/>
    <text x="770" y="88" text-anchor="middle" font-family="Saira Condensed,sans-serif" font-weight="700" font-size="30" fill="var(--glow)">HOTEL AURELIA</text>
    <path d="M0 446q500-20 1100 0v14H0z" fill="var(--bg)"/></svg>`;
}
