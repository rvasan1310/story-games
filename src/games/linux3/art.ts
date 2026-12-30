/** Pictures for The Station Under the Ice: five rooms below a lake. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

const at = (path: string) =>
  path.split('/').reduce((node: any, part) => node?.d?.[part], state.root);
const label = (x: number, y: number, text: string, size = 18, colour = 'ink') =>
  `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${size}px;fill:var(--${colour})">${text}</text>`;
const person = (x: number, y: number, coat: string, tall = 1) =>
  `<g transform="translate(${x} ${y}) scale(${tall})"><path d="M-26 0v-74q26-26 52 0V0z" fill="var(--${coat})"/><circle cy="-98" r="20" fill="#f0cfb6"/><path d="M-22-104q2-22 22-22t22 22z" fill="var(--deep)"/></g>`;

/** A hall with ribs, like the inside of a whale. The lake is behind the round windows. */
const hall = (windows: number[] = []) =>
  `<path d="M40 460V150Q40 40 170 40h460q130 0 130 110v310z" fill="var(--mid)"/>${[150, 300, 500, 650].map((x) => `<path d="M${x} 40v420" stroke="var(--bg)" stroke-width="10"/>`).join('')}${windows
    .map(
      (x, i) =>
        `<circle cx="${x}" cy="150" r="46" fill="var(--deep)"/><circle cx="${x}" cy="150" r="46" fill="none" stroke="var(--lit)" stroke-width="10"/><g class="drift" style="animation-delay:-${i * 2}s"><path d="M${x - 16} 156q14-16 30 0q-16 16-30 0zM${x + 14} 156l12-9v18z" fill="var(--lit)"/></g>`,
    )
    .join('')}<path d="M0 400h800v900H0z" fill="var(--bg)"/>`;
const lamp = (x: number) =>
  `<path d="M${x} 40v46" stroke="var(--deep)" stroke-width="6"/><path d="M${x - 24} 104q24-34 48 0z" fill="var(--deep)"/><circle cx="${x}" cy="106" r="13" fill="var(--glow)"/><circle cx="${x}" cy="106" r="64" fill="var(--glow)" opacity=".13" class="pulse"/>`;

/** Chapter 1: the hatch above, the ladder, and shelves that get tidier. */
function hatch(): string {
  const files: string[] = Object.keys(at('station')?.d || {}).filter((name) => name[0] !== '.');
  const saved = (name: string) => Object.keys(at(`home/you/rescue/${name}`)?.d || {}).length;
  const colour = (name: string) =>
    /tmp|junk/.test(name) ? 'soft' : /jpg/.test(name) ? 'glow' : /log/.test(name) ? 'lit' : 'ink';
  // The mess on the floor: one paper for every file that is still in /station.
  const mess = files
    .slice(0, 16)
    .map(
      (name, i) =>
        `<rect x="${250 + ((i * 61) % 300)}" y="${352 + ((i * 23) % 58)}" width="30" height="36" rx="3" fill="var(--${colour(name)})" transform="rotate(${((i * 37) % 60) - 30} ${265 + ((i * 61) % 300)} ${370 + ((i * 23) % 58)})"/>`,
    )
    .join('');
  const box = (x: number, name: string, tone: string) => {
    const n = saved(name);
    return `<g transform="translate(${x} 250)">${[...Array(Math.min(n, 5))].map((_, i) => `<rect x="${8 + i * 15}" y="${-22 + (i % 2) * 5}" width="22" height="34" rx="2" fill="var(--${tone})"/>`).join('')}<path d="M0 0h96v58H0z" fill="var(--deep)"/>${label(48, 36, name, 17, n ? 'glow' : 'soft')}</g>`;
  };
  return `<path d="M0-700h800v740H0z" fill="var(--lit)"/><path d="M0 0h800v44H0z" fill="var(--ink)"/>${hall([225, 575])}<path d="M356 40h88v24h-88z" fill="var(--ink)"/><path d="M362-700h76v750h-76z" fill="var(--ink)" opacity=".28"/><path d="M372 60v230M428 60v230${[90, 130, 170, 210, 250].map((y) => `M372 ${y}h56`).join('')}" stroke="var(--deep)" stroke-width="8"/>${box(76, 'photos', 'glow')}${box(188, 'logs', 'lit')}${box(616, 'crew', 'ink')}${mess}${person(500, 420, 'glow')}${person(556, 424, 'lit', 1.12)}`;
}

/** Chapter 2: the pump. It is orange and shakes until pump.conf says thaw. */
function pump(): string {
  const good = /mode=thaw/.test(at('station/pump.conf')?.t || '');
  const sign: string[] = (at('station/sign.txt')?.t || '').split('\n');
  return `${hall()}<path d="M40 214h190M570 214h190M230 214v60M570 214v60" stroke="var(--lit)" stroke-width="26" fill="none"/><g class="${good ? '' : 'shiver'}"><rect x="210" y="196" width="230" height="200" rx="26" fill="var(--${good ? 'lit' : 'glow'})"/><circle cx="325" cy="286" r="62" fill="var(--deep)"/><g class="turn"><path d="M325 232v108M271 286h108" stroke="var(--ink)" stroke-width="16" stroke-linecap="round"/></g><circle cx="325" cy="286" r="14" fill="var(--ink)"/></g>${good ? '' : `<path d="M0 410q100-16 200 0t200 0 200 0 200 0v900H0z" fill="var(--lit)" class="sway"/>`}<rect x="478" y="96" width="232" height="150" rx="10" fill="var(--deep)"/>${sign
    .slice(0, 4)
    .map((line, i) => label(594, 128 + i * 32, line, 17, i ? 'ink' : 'glow'))
    .join('')}${person(524, 420, 'ink')}${person(620, 424, 'lit', 1.12)}`;
}

/** Chapter 3: the lake door, and nine cards. The last one stays bright. */
function doors(): string {
  const names = ['ines', 'abel', 'sato', 'tomas', 'lio', 'mira', 'kofi', 'petra', 'wren'];
  const cards = names
    .map((name, i) => {
      const last = name === 'wren';
      const on = state.last ? last : state.counted ? last : state.lake ? true : false;
      return `<g transform="translate(${84 + (i % 3) * 84} ${92 + Math.floor(i / 3) * 92})"><rect width="72" height="80" rx="8" fill="var(--${on ? 'ink' : 'bg'})"/><circle cx="36" cy="30" r="13" fill="var(--${on ? (last && (state.last || state.counted) ? 'glow' : 'lit') : 'mid'})"/><text x="36" y="68" text-anchor="middle" style="font-size:17px;fill:var(--${on ? 'deep' : 'soft'})">${name}</text></g>`;
    })
    .join('');
  return `${hall()}${cards}<path d="M430 400V170q0-80 90-80t90 80v230z" fill="var(--deep)"/><path d="M446 400V174q0-66 74-66t74 66v226z" fill="var(--${state.last ? 'lit' : 'mid'})"/><circle cx="520" cy="214" r="34" fill="var(--deep)"/><circle cx="520" cy="214" r="34" fill="none" stroke="var(--ink)" stroke-width="7"/><path d="M572 300h-34" stroke="var(--ink)" stroke-width="11" stroke-linecap="round"/><circle cx="640" cy="260" r="10" fill="var(--${state.last ? 'glow' : 'alarm'})" class="pulse"/>${label(520, 80, 'LAKE DOOR', 20)}${person(664, 424, 'glow')}${person(720, 428, 'lit', 1.1)}`;
}

/** Chapter 4: papers on a table, and a map that grows. */
function desk(): string {
  const sheet = (x: number, turn: number, done: unknown, words: string) =>
    `<g transform="translate(${x} 316) rotate(${turn})"><rect x="-44" y="-58" width="88" height="112" rx="4" fill="var(--${done ? 'ink' : 'lit'})"/>${done ? [0, 1, 2, 3].map((i) => `<path d="M-30 ${-38 + i * 17}h${54 - i * 8}" stroke="var(--mid)" stroke-width="6"/>`).join('') : '<path d="M-30-38q14 10 28 0t28 0M-30-14q14 12 28 0t28 0M-30 10q14 10 28 0t20 4" stroke="var(--bg)" stroke-width="6" fill="none"/>'}<text y="76" text-anchor="middle" style="font-size:17px;fill:var(--ink)">${words}</text></g>`;
  const route = state.route
    ? '<path d="M150 218q30-70 84-60t70-46" fill="none" stroke="var(--alarm)" stroke-width="7" stroke-dasharray="4 13" stroke-linecap="round"/>'
    : '';
  return `${hall()}<rect x="110" y="66" width="250" height="176" rx="8" fill="var(--ink)"/><path d="M196 242q-20-60 36-70t128 30v40z" fill="var(--lit)"/><path d="M270 116l26-34 26 34z" fill="var(--soft)"/><path d="M300 74q8-12 0-22" stroke="var(--soft)" stroke-width="5" fill="none" class="pulse"/><circle cx="150" cy="218" r="9" fill="var(--deep)"/><path d="M226 152l10-16 11 16z" fill="var(--alarm)"/>${route}<path d="M70 372h660v22H70z" fill="var(--deep)"/><path d="M110 394v80M690 394v80" stroke="var(--deep)" stroke-width="18"/>${sheet(450, -5, state.thin, 'ice')}${sheet(556, 4, state.sum, 'food')}${sheet(662, -3, state.notes, 'notes')}${lamp(560)}${person(200, 386, 'glow')}${person(290, 386, 'lit', 1.12)}`;
}

/** Chapter 5: the radio. The needle goes to the channel that somebody listens to. */
function radio(): string {
  const channel = +(String(state.typedLines?.at(-1) || '').match(/tune (\d)/)?.[1] || 0);
  const live = state.voice;
  const turn = -80 + channel * 17;
  return `${hall([140])}<rect x="236" y="96" width="436" height="236" rx="18" fill="var(--deep)"/><path d="M290 236a112 112 0 0 1 224 0" fill="none" stroke="var(--lit)" stroke-width="10"/>${[
    1, 2, 3, 4, 5, 6, 7, 8, 9,
  ]
    .map((n) => {
      const angle = ((-80 + n * 17 - 90) * Math.PI) / 180;
      return label(
        402 + Math.cos(angle) * 88,
        242 + Math.sin(angle) * 88,
        String(n),
        18,
        n === channel ? 'glow' : 'soft',
      );
    })
    .join(
      '',
    )}<path d="M402 236v-66" stroke="var(--glow)" stroke-width="7" stroke-linecap="round" transform="rotate(${turn} 402 236)"/><circle cx="402" cy="236" r="12" fill="var(--glow)"/><rect x="546" y="134" width="94" height="120" rx="10" fill="var(--mid)"/><path d="M560 154h66M560 174h66M560 194h66M560 214h66M560 234h66" stroke="var(--deep)" stroke-width="7"/><circle cx="592" cy="294" r="13" fill="${live ? 'var(--glow)' : '#6fd39a'}" class="pulse"/><path d="M270 298h180" stroke="var(--${live ? 'glow' : 'lit'})" stroke-width="7" stroke-dasharray="${live ? '10 8 22 8 6 8' : '3 13'}" stroke-linecap="round"/><path d="M200 332h520v18H200z" fill="var(--lit)"/>${person(300, 484, 'glow')}${person(404, 484, 'ink')}${person(510, 492, 'lit', 1.12)}`;
}

const views: Record<string, () => string> = { hatch, pump, doors, desk, radio };
/** Beside the story the picture is tall and narrow, so everything is drawn a little smaller. */
export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '40 -150 720 860' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice"><rect y="-700" width="800" height="2000" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const rooms = [1, 2, 3, 4, 5]
    .map((n, i) => {
      const [x, y] = [
        [640, 214],
        [540, 300],
        [700, 300],
        [600, 386],
        [760, 386],
      ][i];
      return `<rect x="${x - 58}" y="${y - 34}" width="116" height="68" rx="16" fill="var(--${lit(n) ? 'glow' : 'lit'})"/><circle cx="${x}" cy="${y}" r="17" fill="var(--deep)"/>`;
    })
    .join('');
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><path d="M0 0h1100v96H0z" fill="var(--lit)"/><circle cx="910" cy="44" r="26" fill="var(--glow)"/><path d="M0 92q160-38 330-12t330-6 440 8v58H0z" fill="var(--ink)"/><path d="M0 128h1100v26H0z" fill="var(--soft)" opacity=".5"/><g transform="translate(120 0)"><path d="M618 92h44v94h-44z" fill="var(--mid)"/><path d="M606 74h68v20h-68z" fill="var(--glow)"/><path d="M600 214l-60 86M680 214l20 86M560 300l40 86M700 300l60 86" stroke="var(--mid)" stroke-width="24"/>${rooms}</g>${[
    [560, 240],
    [520, 420],
    [960, 230],
    [985, 330],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y}q22-24 46 0q-24 24-46 0zM${x + 44} ${y}l16-12v24z" fill="var(--mid)"/>`,
    )
    .join('')}</svg>`;
}
