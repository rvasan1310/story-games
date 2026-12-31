/** Pictures for Off the Map: a sea chart with the network on it, as it is right now. */
import { wideScreen } from '../../engine/dom';
import { hasLink, type Lab } from '../../engine/network/lab';
import { ospfFriends, talks } from '../../engine/network/routing';
import { show } from '../../engine/network/addresses';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { person } from '../shared/moving';

const label = (x: number, y: number, text: string, size = 17, colour = 'ink') =>
  `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${size}px;fill:var(--${colour});paint-order:stroke;stroke:var(--deep);stroke-width:5px;stroke-linejoin:round">${text}</text>`;
const later = (seconds: number) => `style="animation-delay:-${seconds}s"`;

const wave = (x: number, y: number, wide = 34) =>
  `<path class="sway" ${later((x + y) % 5)} d="M${x} ${y}q${wide / 4}-7 ${wide / 2} 0t${wide / 2} 0" stroke="var(--mid)" stroke-width="3" fill="none"/>`;
/** Land, seen from above, with a line of shallow water around it. */
const land = (x: number, y: number, size = 1, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M-74 6q-8-34 26-44 16-22 46-14 34-12 52 14 34 14 24 42 4 34-36 38-22 20-50 8-52 6-62-44z" fill="none" stroke="var(--mid)" stroke-width="16" stroke-linejoin="round" opacity=".6" class="breathe"/><path d="M-74 6q-8-34 26-44 16-22 46-14 34-12 52 14 34 14 24 42 4 34-36 38-22 20-50 8-52 6-62-44z" fill="var(--deep)" stroke="var(--lit)" stroke-width="3"/></g>`;

const mast = `<path d="M-12 14L0-34 12 14M-8-2H8M-5-16H5" stroke="var(--ink)" stroke-width="4" fill="none" stroke-linejoin="round"/><circle cy="-36" r="5" fill="var(--alarm)" class="pulse"/>`;
const clinic = `<path d="M-20 14v-28L0-28l20 14v28z" fill="var(--ink)"/><path d="M-3-14h6v7h7v6H3v7h-6v-7h-7v-6h7z" fill="var(--bg)"/>`;
const school = `<path d="M-22 14v-24h44v24zM-8-10v-14L0-31l8 7v14z" fill="var(--ink)"/><circle cy="-16" r="4" fill="var(--bg)" class="pulse"/><path d="M-15-3h7v8h-7zM8-3h7v8H8zM-4 0h8v14h-8z" fill="var(--bg)"/>`;
const router = (tone: string) =>
  `<circle r="17" fill="var(--${tone})"/><path d="M-9-3h12l-4-4M9 4H-3l4 4" stroke="var(--bg)" stroke-width="3.5" fill="none"/>`;
const ship = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><g class="sway"><path d="M-34 0h70l-12 16h-46z" fill="var(--glow)"/><path d="M-20 0v-14h24V0zM8 0v-24h6V0z" fill="var(--ink)"/><path d="M14-22l16 8" stroke="var(--ink)" stroke-width="3"/><circle cx="-14" cy="-7" r="2.5" fill="var(--bg)" class="pulse"/></g></g>`;

/** Where every router stands, on a drawing of 600 by 400. */
const PLACES: Record<string, [number, number]> = {
  sorrel: [120, 270],
  brae: [300, 335],
  tern: [480, 270],
  north: [120, 130],
  south: [480, 142],
  east: [480, 48],
  mid: [350, 48],
  far: [220, 48],
  world: [90, 34],
};
const line = (from: [number, number], to: [number, number], bend = 0) =>
  `M${from.join(' ')}Q${(from[0] + to[0]) / 2} ${(from[1] + to[1]) / 2 + bend} ${to.join(' ')}`;

/** Do these two routers tell each other what they know? */
function together(lab: Lab, a: string, b: string): boolean {
  const [one, two] = [lab.devices[a], lab.devices[b]];
  if (one.bgp && two.bgp)
    return Object.values(two.ports)
      .flatMap((port) => port.addresses)
      .some((address) => address.v === 4 && !!talks(lab, a, show(address)));
  return !!one.ospf && ospfFriends(lab, a).some((friend) => friend.device === b);
}
function chart(): string {
  const lab: Lab = state.lab;
  const sea = [
    [30, 190],
    [210, 190],
    [330, 230],
    [560, 200],
    [200, 380],
    [400, 385],
    [30, 350],
    [545, 360],
  ]
    .map(([x, y]) => wave(x, y))
    .join('');
  const ground = `${land(105, 262, 0.95)}${land(300, 342, 0.82, 20)}${land(494, 262, 0.95, 180)}<path d="M-40-30H640V96q-60 22-120 60-70 20-90-34-50-44-130-20-60 50-110 54-90 24-110-20-60-30-120-16z" fill="var(--deep)" stroke="var(--lit)" stroke-width="3"/>`;
  const cables = lab.cables
    .filter(({ a, b }) => PLACES[a[0]] && PLACES[b[0]])
    .map(({ a, b, cut }, i) => {
      const [from, to] = [PLACES[a[0]], PLACES[b[0]]];
      const up = hasLink(lab, a[0], a[1]);
      const friends = up && together(lab, a[0], b[0]);
      const path = line(from, to, a[0] === 'sorrel' && b[0] === 'tern' ? -46 : 0);
      const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      const colour = up ? (friends ? 'second' : 'lit') : 'alarm';
      return `<path d="${path}" stroke="var(--${colour})" stroke-width="5" fill="none" stroke-linecap="round" ${up ? '' : 'stroke-dasharray="2 13"'}/>${up ? `<circle r="6" fill="var(--glow)"><animateMotion dur="${2.6 + (i % 3) * 0.6}s" begin="-${i * 0.7}s" repeatCount="indefinite" path="${path}"/></circle>` : ''}${cut ? ship(middle[0] + 4, middle[1] - 14) : ''}`;
    })
    .join('');
  const here = state.console?.device || state.machine;
  const routers = Object.entries(PLACES)
    .filter(([name]) => lab.devices[name])
    .map(([name, [x, y]]) => {
      const ours = ['sorrel', 'brae', 'tern'].includes(name);
      const mine = here === name || (here === 'noc' && name === 'sorrel');
      return `<g transform="translate(${x} ${y})">${here === name ? '<circle r="34" fill="var(--glow)" opacity=".28" class="pulse"/>' : ''}${router(here === name ? 'glow' : ours ? 'ink' : 'soft')}${label(0, 36, name, 17, mine ? 'glow' : 'ink')}</g>`;
    })
    .join('');
  const people = `<g transform="translate(66 258)">${mast}</g><g transform="translate(352 358)">${clinic}</g><g transform="translate(534 262)">${school}</g>`;
  return sea + ground + people + cables + routers;
}

/** Chapter 4: a cafe on the other side of the sea, and who can read your letters. */
function cafe(): string {
  const safe = !!state.renewed;
  const tunnel = !!state.tunnel;
  const letter = (x: number, y: number, closed: boolean, wait: number) =>
    `<g transform="translate(${x} ${y})"><g class="bounce" ${later(wait)}><path d="M-22-15h44v30h-44z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>${closed ? '<path d="M-22-15L0 4l22-19" stroke="var(--ink)" stroke-width="3" fill="none"/><circle cy="3" r="7" fill="var(--alarm)"/>' : '<path d="M-14-7h28M-14 0h28M-14 7h18" stroke="var(--glow)" stroke-width="3"/>'}</g></g>`;
  return `<path d="M-300 292h1200v500H-300z" fill="var(--deep)"/><path d="M34 60h210v150H34z" fill="var(--bg)" stroke="var(--lit)" stroke-width="6"/><path d="M40 160q26-10 50 0t50 0 50 0 48 0v44H40z" fill="var(--mid)"/><svg x="37" y="63" width="204" height="144" viewBox="37 63 204 144"><g class="cruise" style="--far:120px">${ship(100, 150)}</g></svg>${label(330, 92, 'Wi-Fi: coffee123', 19, 'soft')}
<g transform="translate(120 0)">${person(20, 292, 'third', 0.95, 'ink')}</g><path d="M70 262h180v14H70zM152 276h14v70h-14z" fill="var(--lit)"/><path d="M176 262l10-34h52l-10 34z" fill="var(--ink)"/>
<g transform="translate(20 0)">${person(300, 300, 'glow', 1, 'second')}</g><path d="M262 272h140v14H262zM325 286h14v60h-14z" fill="var(--lit)"/><path d="M338 270l-10-34h54l10 34z" fill="var(--ink)"/><path d="M278 252h20v20h-20zM298 256q12 0 0 12" stroke="var(--ink)" stroke-width="3" fill="var(--bg)"/>
<path d="M404 250Q470 180 545 232" stroke="var(--${tunnel ? 'second' : 'lit'})" stroke-width="${tunnel ? 30 : 5}" fill="none" stroke-linecap="round" ${tunnel ? 'opacity=".55"' : 'stroke-dasharray="3 12"'}/><path class="march" d="M404 250Q470 180 545 232" stroke="var(--${tunnel ? 'bg' : 'glow'})" stroke-width="4" fill="none" stroke-dasharray="10 16"/>
${letter(476, 146, safe, 0.4)}<g transform="translate(556 262) scale(1.35)">${clinic}</g>${label(556, 312, tunnel ? 'clinic, 10.2.0.44' : 'clinic', 17)}`;
}

/** The harbour office: a window, somebody who types, and what the weather does. */
function office(): string {
  const storm = chapter().room === 'sea';
  const night = ['world', 'stars', 'song'].includes(chapter().room as string);
  const sky = storm
    ? [...Array(16)]
        .map(
          (_, i) =>
            `<path class="drop" ${later(i * 0.23)} d="M${92 + ((i * 31) % 440)} ${-80 + ((i * 47) % 130)}l-7 22" stroke="var(--lit)" stroke-width="3"/>`,
        )
        .join('')
    : night
      ? [...Array(18)]
          .map(
            (_, i) =>
              `<circle class="pulse" ${later(i * 0.4)} cx="${90 + ((i * 67) % 440)}" cy="${-94 + ((i * 41) % 130)}" r="${2 + (i % 2)}" fill="var(--bg)"/>`,
          )
          .join('')
      : '';
  return `<path d="M66-112h488v234H66z" fill="var(--${night ? 'ink' : 'bg'})" stroke="var(--lit)" stroke-width="8"/><svg x="70" y="-108" width="480" height="226" viewBox="70 -108 480 226">${sky}</svg><path d="M70 78q60-18 120 0t120 0 120 0 120 0v40H70z" fill="var(--mid)"/><path d="M400 84q30-30 62-14 26-16 52 14z" fill="var(--lit)"/><path d="M462 70V44" stroke="var(--${night ? 'bg' : 'ink'})" stroke-width="5"/><circle cx="462" cy="40" r="8" fill="var(--${night ? 'bg' : 'glow'})" class="pulse"/><path d="M310-112v234" stroke="var(--lit)" stroke-width="6"/>${person(190, 168, 'glow', 1.05, night ? 'lit' : 'ink')}${person(270, 168, 'second', 0.98, night ? 'lit' : 'ink')}<path d="M100 160h330v16H100z" fill="var(--lit)"/><path d="M330 158l12-46h64l-12 46z" fill="var(--ink)"/>`;
}

export function scene() {
  const map = chapter().room === 'cafe' ? cafe() : chart();
  const base = `<rect x="-900" y="-900" width="2800" height="2800" fill="var(--wall)"/>`;
  if (chapter().room === 'cafe')
    return `<svg viewBox="0 0 620 ${wideScreen.matches ? 520 : 400}" preserveAspectRatio="xMidYMid meet">${base}${map}</svg>`;
  if (!wideScreen.matches)
    return `<svg viewBox="0 0 600 410" preserveAspectRatio="xMidYMid meet">${base}${map}</svg>`;
  return `<svg viewBox="0 -130 620 740" preserveAspectRatio="xMidYMid meet">${base}${office()}<g transform="translate(10 206)">${map}</g></svg>`;
}

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const on = [1, 2, 3, 4, 5].map(lit);
  const home = (x: number, y: number, n: number) =>
    `<g transform="translate(${x} ${y})"><path d="M-14 0v-16l14-12 14 12V0z" fill="var(--ink)"/><path d="M-5-12h10v10H-5z" fill="var(--${on[n] ? 'glow' : 'bg'})" ${on[n] ? `class="pulse" ${later(n)}` : ''}/></g>`;
  const hill = (x: number, y: number, wide: number, high: number) =>
    `<path d="M${x - wide} ${y}q${wide * 0.4} ${-high * 0.5} ${wide * 0.8} ${-high}q${wide * 0.3} ${-high * 0.2} ${wide * 0.6} ${high * 0.3}q${wide * 0.3} ${high * 0.4} ${wide * 0.6} ${high * 0.7}z" fill="var(--deep)" stroke="var(--lit)" stroke-width="3"/>`;
  const cable = (path: string, colour: string, seconds: number) =>
    `<path d="${path}" stroke="var(--${colour})" stroke-width="6" fill="none" stroke-linecap="round"/><circle r="8" fill="var(--glow)"><animateMotion dur="${seconds}s" repeatCount="indefinite" path="${path}"/></circle>`;
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--bg)"/><circle cx="560" cy="86" r="38" fill="var(--glow)" opacity=".8" class="breathe"/><path d="M0 232h1100v228H0z" fill="var(--wall)"/>${hill(190, 234, 130, 74)}${hill(660, 234, 170, 118)}${hill(980, 234, 120, 62)}${home(196, 178, 0)}${home(232, 200, 1)}${home(600, 176, 2)}${home(760, 206, 3)}${home(984, 190, 4)}<g transform="translate(682 116) scale(1.25)">${mast}</g>${wave(330, 262, 60)}${wave(470, 290, 70)}${wave(840, 262, 60)}${wave(60, 300, 60)}${wave(900, 320, 70)}${ship(436, 238)}<path d="M0 460V396q120-26 240 0t240 10 240-14 240 8 140-6v66z" fill="var(--mid)"/>${cable('M640 236Q610 400 470 396', 'second', 5)}${cable('M690 236Q800 420 960 236', 'second', 4)}<path d="M446 262Q450 330 470 396" stroke="var(--ink)" stroke-width="3" stroke-dasharray="4 8" class="march" fill="none"/></svg>`;
}
