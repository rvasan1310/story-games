/** Pictures for The Line to the Valley: spring, mud, and one long line. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { bubbles, person } from '../shared/moving';

const at = (path: string) =>
  path.split('/').reduce((node: any, part) => node?.d?.[part], state.root);
const label = (x: number, y: number, text: string, size = 18, colour = 'ink') =>
  `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${size}px;fill:var(--${colour})">${text}</text>`;
const goat = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><g class="hop" style="animation-delay:-${x % 3}s"><path d="M-28-34h44l10-16 14 4-6 16-12 4v26h-8v-18h-30V0h-8v-16z" fill="#fff"/><path d="M24-50q-4-12-12-14M28-50q0-12-6-16" stroke="var(--ink)" stroke-width="3" fill="none"/></g></g>`;
const cloud = (x: number, y: number, size: number, colour = '#fff') =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path class="cruise" style="animation-delay:-${x % 11}s" d="M-46 20a22 22 0 0 1 4-44 32 32 0 0 1 60 4 21 21 0 0 1 4 40z" fill="${colour}"/></g>`;
/** The truck from the valley. It looks to the left, and bounces because of the road. */
const truck = (body: string, dark: string) =>
  `<g transform="translate(110 0) scale(-1 1)"><g class="bounce"><path d="M0 0h110v-46H74l-14-26H8L0-46z" fill="var(--${body})"/><path d="M14-46l6-16h32l8 16z" fill="var(--${dark})"/></g><circle cx="24" cy="4" r="15" fill="var(--ink)"/><circle cx="86" cy="4" r="15" fill="var(--ink)"/><g class="turn fast"><circle cx="24" cy="4" r="15" fill="none"/><path d="M24-6v20M14 4h20" stroke="var(--mid)" stroke-width="3"/></g><g class="turn fast"><circle cx="86" cy="4" r="15" fill="none"/><path d="M86-6v20M76 4h20" stroke="var(--mid)" stroke-width="3"/></g></g>`;
const hills =
  '<path d="M0 300q150-120 330-40t300-50 170 60v700H0z" fill="var(--mid)"/><path d="M0 372q200-60 420-14t380-24v900H0z" fill="var(--lit)"/>';
const room =
  '<path d="M0 392h800v900H0z" fill="var(--mid)"/><path d="M0 392h800" stroke="var(--lit)" stroke-width="8"/>';

/** Chapter 1: the machine. The hotter it is, the faster the fan. */
function fan(): string {
  const hot = state.procs.some((p: any) => p.cpu > 50);
  const rows = state.procs
    .slice()
    .sort((x: any, y: any) => y.cpu + y.mem - x.cpu - x.mem)
    .slice(0, 4);
  return `${room}${hot ? bubbles(170, 66, 5, 'glow', 12) + bubbles(290, 66, 5, 'glow', 12) : bubbles(230, 66, 3, 'soft', 8)}<rect x="96" y="70" width="270" height="322" rx="20" fill="var(--ink)"/><circle cx="231" cy="186" r="88" fill="var(--soft)"/><g class="turn ${hot ? 'fast' : ''}"><path d="M231 186q-16-70 22-76 22 30-22 76zM231 186q70-16 76 22-30 22-76-22zM231 186q16 70-22 76-22-30 22-76zM231 186q-70 16-76-22 30-22 76 22z" fill="var(--${hot ? 'glow' : 'mid'})"/></g><circle cx="231" cy="186" r="15" fill="var(--ink)"/><rect x="132" y="306" width="198" height="54" rx="8" fill="var(--deep)"/>${label(231, 341, hot ? 'HOT' : 'fine', 22, hot ? 'alarm' : 'soft')}<rect x="410" y="78" width="330" height="190" rx="12" fill="#fff"/>${rows
    .map((p: any, i: number) => {
      const name = p.command.split(' ')[0].split('/').pop();
      const much = Math.max(p.cpu, p.mem);
      return `<text x="428" y="${116 + i * 42}" style="font-size:20px;fill:var(--ink)">${name}</text><rect x="536" y="${100 + i * 42}" width="${Math.max(6, much * 1.9)}" height="20" rx="4" class="works" style="animation-delay:-${i * 0.35}s" fill="var(--${much > 50 ? 'glow' : 'lit'})"/>`;
    })
    .join('')}${person(560, 430, 'glow', 1, 'ink')}${person(650, 434, 'soft', 1.12, 'ink')}`;
}

/** Chapter 2: boxes on a table. */
function boxes(): string {
  const box = (x: number, w: number, h: number, there: unknown, name: string, tone: string) =>
    there
      ? `<g transform="translate(${x} ${362 - h})"><g class="hop" style="animation-delay:-${x % 4}s"><rect width="${w}" height="${h}" rx="6" fill="var(--${tone})"/><path d="M${w / 2 - 8} 0h16v${h}h-16z" fill="var(--deep)" opacity=".7"/></g>${label(w / 2, h + 56, name, 17)}</g>`
      : `<rect x="${x}" y="${362 - h}" width="${w}" height="${h}" rx="6" fill="none" stroke="var(--lit)" stroke-width="4" stroke-dasharray="8 9" style="--step:17" class="march"/>`;
  const open = state.open;
  const sky = state.shop.skywatch.have;
  return `${room}<rect x="80" y="70" width="230" height="150" rx="12" fill="#fff"/><path d="M80 178q60-30 120-10t110-14v66H92q-12 0-12-12z" fill="var(--lit)"/>${cloud(190, 130, 0.5, 'var(--mid)')}${sky ? '<circle cx="140" cy="118" r="20" fill="#f2b134"/><path d="M196 138a18 18 0 0 1 4-36 26 26 0 0 1 50 4 17 17 0 0 1 2 32z" fill="var(--soft)"/><path d="M206 148l-6 14M224 148l-6 14M242 148l-6 14" stroke="var(--soft)" stroke-width="5" stroke-linecap="round"/>' : ''}${person(450, 374, 'glow', 1.5, 'ink')}${person(580, 374, 'soft', 1.65, 'ink')}<path d="M60 362h680v22H60z" fill="var(--ink)"/>${box(120, 130, 96, true, open ? 'open' : 'gift', 'glow')}${open ? '<path d="M112 264l-34-28M258 264l34-28" stroke="var(--glow)" stroke-width="13" stroke-linecap="round"/><path class="flutter" d="M168 262v-38h42v38z" fill="#fff"/>' : ''}${box(320, 110, 84, at('station/answer.tar.gz'), 'answer', 'soft')}${box(470, 90, 62, at('station/songs.zip'), 'songs', 'glow')}${box(596, at('station/winter.log.gz') ? 44 : 100, at('station/winter.log.gz') ? 34 : 104, true, 'winter', 'lit')}`;
}

/** Chapter 3: two masts, and what goes from one to the other. */
function line(): string {
  const { up, key, there, sync } = state;
  const mast = (x: number, y: number, on: unknown) =>
    `<path d="M${x - 22} ${y}l22-132 22 132M${x - 14} ${y - 46}h28M${x - 8} ${y - 88}h16" stroke="var(--ink)" stroke-width="7" fill="none"/><circle cx="${x}" cy="${y - 138}" r="10" fill="var(--glow)" class="pulse"/>${on ? `<circle cx="${x}" cy="${y - 138}" r="26" fill="none" stroke="var(--glow)" stroke-width="4" class="pulse"/>` : ''}`;
  return `<circle cx="640" cy="86" r="40" fill="#f2b134" class="breathe"/>${cloud(250, 60, 1.1)}${cloud(500, 20, 0.8)}${cloud(360, -90, 1.3)}${hills}${mast(160, 336, up)}${mast(646, 322, up)}<path d="M168 198Q400 96 638 184" fill="none" stroke="var(--glow)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${up ? '0 16' : '2 60'}" style="--step:${up ? 16 : 62}" class="march"/>${sync ? [300, 400, 500].map((x, i) => `<g transform="translate(${x} ${138 + Math.abs(i - 1) * 12}) rotate(${(i - 1) * 8})"><g class="flutter" style="animation-delay:-${i * 0.6}s"><rect x="-22" y="-17" width="44" height="34" rx="4" fill="#fff"/><path d="M-16 11l12-15 9 9 6-6 7 12z" fill="var(--lit)"/></g></g>`).join('') : ''}${bubbles(270, 300, 4, 'soft', 9)}${bubbles(596, 300, 4, 'soft', 9)}<path d="M214 382v-52l40-30 40 30v52z" fill="var(--ink)"/><path d="M546 370v-40l34-26 34 26v40z" fill="var(--glow)"/><path d="M700 366v-32l28-22 28 22v32z" fill="var(--ink)"/>${label(254, 408, 'kestrel')}${label(590, 398, there ? 'heron: hello!' : 'heron')}${key ? '<g transform="translate(400 214)" class="flutter"><circle r="19" fill="none" stroke="var(--ink)" stroke-width="9"/><path d="M19 0h52M56 0v16M70 0v13" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/></g>' : ''}${person(110, 446, 'soft', 1.05, 'ink')}${goat(460, 432)}${goat(704, 440)}`;
}

const rain = (n: number) =>
  [...Array(n)]
    .map(
      (_, i) =>
        `<path class="drop" style="animation-delay:-${(i * 0.13) % 1.1}s" d="M${(i * 173) % 820} ${((i * 97) % 700) - 200}l-7 26" stroke="var(--soft)" stroke-width="3" stroke-linecap="round" opacity=".55"/>`,
    )
    .join('');

/** Chapter 4: the lake at night, and a script that looks at it. */
function night(): string {
  const { script, water, levels } = state;
  return `<path d="M0-700h800v1100H0z" fill="var(--soft)"/>${rain(46)}<path d="M-40 330q120-26 240 0t240 0 240 0 240 0v900H-40z" fill="#4d7480" class="sway"/><path d="M190 420V120" stroke="var(--ink)" stroke-width="20"/>${[90, 80, 70, 60, 50].map((n, i) => `<path d="M180 ${142 + i * 50}h38" stroke="var(--${n > 80 ? 'alarm' : 'bg'})" stroke-width="7"/>${label(246, 150 + i * 50, String(n), 20, 'bg')}`).join('')}<circle cx="190" cy="106" r="17" fill="var(--${water ? 'alarm' : 'deep'})" ${water ? 'class="pulse"' : ''}/><rect x="380" y="74" width="330" height="230" rx="16" fill="var(--bg)"/>${[
    ['alarm.sh', script, 'quiet'],
    ['water.sh', water, 'HIGH'],
    ['levels', levels, '4 lines'],
  ]
    .map(
      ([name, on, says], i) =>
        `<rect x="404" y="${98 + i * 66}" width="282" height="52" rx="8" fill="var(--${on ? 'mid' : 'deep'})"/><text x="420" y="${131 + i * 66}" style="font-size:20px;fill:var(--ink)">${name}</text><text x="672" y="${131 + i * 66}" text-anchor="end" style="font-size:20px;fill:var(--${on ? 'glow' : 'soft'})">${on ? says : '...'}</text>`,
    )
    .join(
      '',
    )}<path d="M340 400h460v900H340z" fill="var(--ink)"/>${person(470, 404, 'glow', 1, 'ink')}${person(590, 404, 'deep', 1.1, 'ink')}`;
}

/** Chapter 5: the hatch in the storm. */
function flood(): string {
  const { lineUp, pump, lamp } = state;
  const level = pump ? 392 : 350;
  return `<path d="M0-700h800v1300H0z" fill="var(--ink)"/>${lamp ? '<path class="sweep" d="M250 150L900-40v420z" fill="#ffe9ac" opacity=".85"/>' : ''}<path d="M0 330q90-60 200-60h180q120 0 200 70t220 30v900H0z" fill="var(--soft)"/><path d="M196 270h108l-10-34h-88z" fill="var(--glow)"/><path d="M250 236V160" stroke="var(--mid)" stroke-width="10"/><circle cx="250" cy="146" r="20" fill="${lamp ? '#ffe9ac' : 'var(--soft)'}" ${lamp ? 'class="pulse"' : ''}/><path d="M120 296V120" stroke="var(--mid)" stroke-width="8"/><circle cx="120" cy="112" r="11" fill="${lineUp ? '#8fd38a' : 'var(--alarm)'}" class="pulse"/>${lineUp ? '<path d="M140 90a34 34 0 0 1 0 46M156 74a56 56 0 0 1 0 78" fill="none" stroke="#8fd38a" stroke-width="6" stroke-linecap="round"/>' : ''}<g transform="translate(${lamp ? 520 : lineUp ? 650 : 760} ${lamp ? 330 : 350})">${truck('bg', 'ink')}<circle cx="-2" cy="-26" r="8" fill="#ffe9ac" class="pulse"/></g>${rain(lamp ? 40 : 90)}<path d="M-40 ${level}q100-24 200 0t200 0 200 0 200 0 200 0v900H-40z" fill="#4d7480" class="sway"/>${person(340, 292, 'glow', 0.72, 'glow')}${person(392, 294, 'bg', 0.8, 'bg')}`;
}

const views: Record<string, () => string> = { fan, boxes, line, night, flood };
/** Beside the story the picture is tall and narrow, so everything is drawn a little smaller. */
export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '40 -190 720 860' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice"><rect y="-700" width="800" height="2000" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const lights = [1, 2, 3, 4, 5]
    .map((n, i) => {
      const x = 560 + i * 90;
      const y = 176 + Math.abs(i - 2) * -14;
      return `<circle class="pulse" style="animation-delay:-${i * 0.5}s" cx="${x}" cy="${y}" r="16" fill="var(--${lit(n) ? 'glow' : 'soft'})"/>${lit(n) ? `<circle cx="${x}" cy="${y}" r="30" fill="var(--glow)" opacity=".25" class="pulse"/>` : ''}`;
    })
    .join('');
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><circle cx="880" cy="84" r="46" fill="#f2b134" class="breathe"/>${cloud(700, 70, 1.1)}${cloud(1010, 50, 0.8)}<path d="M0 290q200-130 420-50t360-60 320 70v300H0z" fill="var(--mid)"/><path d="M494 148Q730 210 960 148" fill="none" stroke="var(--ink)" stroke-width="5"/>${lights}<path d="M472 330l22-190 22 190M480 260h28M486 200h16M938 320l22-180 22 180M946 256h28M952 200h16" stroke="var(--ink)" stroke-width="8" fill="none"/><path d="M0 356q280-70 560-18t540-26v200H0z" fill="var(--lit)"/><path d="M560 420q80-60 60-120" stroke="var(--deep)" stroke-width="20" fill="none"/><g transform="translate(735 372)"><g class="swim" style="--far:120px;--slow:16s">${truck('glow', 'deep')}</g></g>${goat(810, 420)}${goat(900, 432)}</svg>`;
}
