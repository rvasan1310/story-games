/** Pictures for The Thirteenth Floor: a tower at night, and what is in its walls. */
import { calmMotion, wideScreen } from '../../engine/dom';
import { closedPorts, hasLink, storm, type Lab } from '../../engine/network/lab';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { person } from '../shared/moving';

const COLOURS: Record<number, string> = {
  1: 'lit',
  10: 'second',
  20: 'glow',
  30: 'third',
  13: 'alarm',
};
const label = (x: number, y: number, text: string, size = 17, colour = 'ink', anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px;fill:var(--${colour});paint-order:stroke;stroke:var(--bg);stroke-width:5px;stroke-linejoin:round">${text}</text>`;

/** Where every device stands, on a drawing of 600 by 400. */
const PLACES: Record<string, [number, number]> = {
  world: [90, 60],
  far: [90, 140],
  gate: [250, 90],
  sw1: [300, 210],
  sw2: [470, 120],
  sw3: [470, 290],
  front: [80, 300],
  files: [180, 350],
  lifts: [300, 360],
  tablet: [90, 210],
  bakery: [180, 260],
  exchange: [410, 40],
  office12: [550, 200],
  doors: [550, 60],
};
const icon = (name: string, kind: string, on: boolean) => {
  const tone = name === 'exchange' ? 'alarm' : on ? 'ink' : 'lit';
  if (kind === 'switch')
    return `<rect x="-44" y="-15" width="88" height="30" rx="5" fill="var(--${tone})"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="pulse" style="animation-delay:-${i * 0.37}s" x="${-37 + i * 13}" y="-5" width="8" height="10" rx="2" fill="var(--${on ? 'glow' : 'deep'})"/>`).join('')}`;
  if (name === 'gate' || name === 'world')
    return `<circle r="21" fill="var(--${tone})"/><path d="M-11-4h15l-5-5M11 5H-4l5 5" stroke="var(--bg)" stroke-width="4" fill="none"/>`;
  if (name === 'lifts')
    return `<rect x="-17" y="-23" width="34" height="46" rx="4" fill="var(--${tone})"/><path d="M0-19v38" stroke="var(--bg)" stroke-width="3"/><path d="M-9-6l4-6 4 6zM3-11l4 6 4-6z" fill="var(--bg)"/>`;
  if (name === 'exchange')
    return `<g class="hop"><path d="M-22-2q0-15 22-15t22 15l-9 3-4-7H-9l-4 7zM-14 4h28l5 16h-38z" fill="var(--${tone})"/><circle cy="12" r="5" fill="var(--bg)"/></g>`;
  if (name === 'tablet')
    return `<rect x="-14" y="-20" width="28" height="40" rx="5" fill="var(--${tone})"/><rect x="-10" y="-15" width="20" height="27" fill="var(--bg)"/>`;
  return `<rect x="-22" y="-19" width="44" height="30" rx="4" fill="var(--${tone})"/><rect x="-17" y="-14" width="34" height="20" fill="var(--bg)"/><path d="M-10 19h20" stroke="var(--${tone})" stroke-width="5"/>`;
};
/** The network as it is right now. Cables have the colour of their vlan, and a storm is red. */
function map(): string {
  const lab: Lab = state.lab;
  const wild = storm(lab);
  const closed = closedPorts(lab);
  const cables = lab.cables
    .filter(({ a, b }) => PLACES[a[0]] && PLACES[b[0]])
    .map(({ a, b }, i) => {
      const [[x1, y1], [x2, y2]] = [PLACES[a[0]], PLACES[b[0]]];
      const up = hasLink(lab, a[0], a[1]);
      const ports = [lab.devices[a[0]].ports[a[1]], lab.devices[b[0]].ports[b[1]]];
      const trunk = ports.some((port) => port.mode === 'trunk');
      const vlan = ports.find((port) => port.mode === 'access')?.vlan ?? 1;
      const shut = closed.has(a.join(' ')) || closed.has(b.join(' '));
      const stripes =
        trunk && up && !wild
          ? [10, 20, 30].map((v, n) => ({ colour: COLOURS[v], off: (n - 1) * 6 }))
          : [{ colour: wild && trunk ? 'alarm' : (COLOURS[vlan] ?? 'lit'), off: 0 }];
      const line = stripes
        .map(
          ({ colour, off }) =>
            `<path d="M${x1 + off} ${y1 + off}L${x2 + off} ${y2 + off}" stroke="var(--${colour})" stroke-width="${trunk ? 4 : 5}" ${up ? '' : 'stroke-dasharray="3 11" opacity=".5"'}/>`,
        )
        .join('');
      // Something small travels along every cable that works.
      const dot =
        up && !shut
          ? `<circle r="6" fill="var(--${wild && trunk ? 'alarm' : 'ink'})"><animateMotion dur="${wild && trunk ? 0.5 : 2.4 + (i % 3) * 0.7}s" repeatCount="indefinite" begin="-${i * 0.6}s" path="M${x1} ${y1}L${x2} ${y2}"/></circle>`
          : '';
      const stop = shut
        ? `<g transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})"><circle r="13" fill="var(--alarm)"/><path d="M-6 0h12" stroke="var(--bg)" stroke-width="5"/></g>`
        : '';
      return line + dot + stop;
    })
    .join('');
  const devices = Object.values(lab.devices)
    .filter(({ name }) => PLACES[name])
    .map(({ name, kind, ports }) => {
      const [x, y] = PLACES[name];
      const here = (state.console?.device || state.machine) === name;
      const on = Object.values(ports).some((port) => port.up);
      return `<g transform="translate(${x} ${y})">${here ? '<circle r="50" fill="var(--glow)" opacity=".22" class="pulse"/>' : ''}${icon(name, kind, on)}${label(0, 40, name === 'front' ? 'you' : name === 'exchange' && chapter().room !== 'exchange' ? '???' : name, 17, here ? 'glow' : 'soft')}</g>`;
    })
    .join('');
  return cables + devices;
}
const stars = [...Array(26)]
  .map(
    (_, i) =>
      `<circle class="pulse" style="animation-delay:-${(i * 0.7) % 4}s" cx="${(i * 97) % 640}" cy="${(i * 53) % 210}" r="${1 + (i % 3)}" fill="var(--ink)" opacity=".7"/>`,
  )
  .join('');
/** Windows of a tower. The thirteenth row is lit, and it always was. */
const tower = (x: number, y: number, floors: number, lit: (floor: number) => boolean, wide = 7) =>
  [...Array(floors)]
    .map((_, i) => {
      const floor = i + 1;
      const on = lit(floor);
      return [...Array(wide)]
        .map(
          (__, n) =>
            `<rect x="${x + n * 17}" y="${y - floor * 13}" width="11" height="8" fill="var(--${floor === 13 ? (n === 3 ? 'alarm' : 'mid') : on ? 'glow' : 'mid'})" ${floor === 13 && n === 3 ? 'class="pulse"' : ''}/>`,
        )
        .join('');
    })
    .join('');

export function scene() {
  const wide = wideScreen.matches;
  if (!wide)
    return `<svg viewBox="0 0 620 420" preserveAspectRatio="xMidYMid meet"><rect x="-900" y="-900" width="2800" height="2800" fill="var(--wall)"/>${map()}</svg>`;
  return `<svg viewBox="0 0 620 720" preserveAspectRatio="xMidYMid meet"><rect x="-900" y="-900" width="2800" height="2800" fill="var(--wall)"/>${stars}<path d="M22 172V-40h138v212zM432 172V-8h170v180z" fill="var(--deep)"/>${tower(34, 170, 15, (f) => f % 5 === 0)}${[...Array(9)].map((_, i) => `<rect x="${446 + (i % 3) * 50}" y="${14 + Math.floor(i / 3) * 48}" width="30" height="30" fill="var(--mid)"/>`).join('')}${person(260, 168, 'second', 0.9, 'deep')}${person(330, 170, 'glow', 1, 'deep')}<path d="M-900 172h2800v2000h-2800z" fill="var(--bg)"/><path d="M-900 172h2800" stroke="var(--mid)" stroke-width="6"/><g transform="translate(10 180)">${map()}</g></svg>`;
}

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const done = [1, 2, 3, 4, 5].filter(lit).length;
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--wall)"/><g transform="scale(1.72 1)">${stars}</g><circle cx="960" cy="86" r="42" fill="var(--soft)" class="breathe"/><path d="M0 460V350h90v-40h80v60h90v-90h70v110h90v-50h80v120z" fill="var(--deep)"/><path d="M640 460V8h200v452z" fill="var(--deep)"/><path d="M730 8V-30" stroke="var(--deep)" stroke-width="6"/>${[
    ...Array(25),
  ]
    .map((_, i) => {
      const floor = 25 - i;
      const odd = floor === 13;
      return [...Array(8)]
        .map(
          (__, n) =>
            `<rect x="${656 + n * 22}" y="${20 + i * 17}" width="14" height="10" fill="var(--${odd ? (n === 4 ? 'alarm' : 'bg') : (floor * 7 + n * 3) % 6 < done ? 'glow' : 'mid'})" ${odd && n === 4 ? 'class="pulse"' : ''}/>`,
        )
        .join('');
    })
    .join(
      '',
    )}<path d="M864 232q30-26 60 0" stroke="var(--alarm)" stroke-width="5" fill="none" class="pulse"/><path d="M854 214q40-36 80 0" stroke="var(--alarm)" stroke-width="4" fill="none" class="pulse"/><path d="M0 436h1100v30H0z" fill="var(--bg)"/>${person(560, 440, 'second', 0.95, 'deep')}${person(900, 440, 'glow', 1, 'deep')}${person(960, 440, 'third', 0.9, 'deep')}</svg>`;
}
