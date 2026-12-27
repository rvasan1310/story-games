/** Pictures for The Night Shift. Each one shows what the player has found so far. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

const stars = [...Array(26)]
  .map(
    (_, i) =>
      `<circle cx="${(i * 197) % 800}" cy="${(i * 53) % 190}" r="${1.2 + (i % 3) * 0.7}" fill="var(--ink)" opacity=".6"/>`,
  )
  .join('');

const parrot = (x: number, y: number, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-4 40l-16 62 24-8 10-50z" fill="var(--lit)"/><path d="M-26 6q0-56 32-56t30 54q-4 46-30 46T-26 6z" fill="var(--glow)"/><path d="M-20 0q26 8 22 44-26-6-22-44z" fill="var(--lit)"/><circle cx="16" cy="-24" r="10" fill="var(--ink)"/><circle cx="18" cy="-24" r="4.5" fill="var(--bg)" class="blink"/><path d="M32-34q26 6 10 30-4-12-14-14z" fill="var(--bg)"/><path d="M-6 50v14M10 50v14" stroke="var(--bg)" stroke-width="6"/></g>`;

/** A bird that is asleep, seen from far away. */
const sleeper = (x: number, y: number, colour = 'mid') =>
  `<path d="M${x - 17} ${y}q0-34 17-34t17 34z" fill="var(--${colour})"/><path d="M${x + 1} ${y - 20}h10" stroke="var(--bg)" stroke-width="3"/>`;

const desk =
  '<path d="M0 344h800v116H0z" fill="var(--mid)"/><path d="M0 344h800v14H0z" fill="var(--lit)"/>';
const screen = (inside: string) =>
  `<rect x="190" y="40" width="380" height="262" rx="14" fill="var(--bg)"/><rect x="204" y="54" width="352" height="234" rx="6" fill="var(--deep)"/><path d="M350 302h60v42h-60z" fill="var(--bg)"/>${inside}`;
const mug =
  '<path d="M610 296h44v48h-44z" fill="var(--glow)"/><path d="M654 304q24 0 18 18-4 10-18 8" stroke="var(--glow)" stroke-width="7" fill="none"/><path d="M622 284q-8-12 0-24M640 284q-8-12 0-24" stroke="var(--soft)" stroke-width="4" fill="none" class="pulse"/>';

/** The alarm queue: loud ones are wide. Closed ones fade, and the raised one turns red. */
function queue(): string {
  const levels = [150, 60, 150, 100];
  return levels
    .map((width, i) => {
      const status = state.queue?.[i + 1] || 'new';
      const colour = { new: 'glow', closed: 'mid', raised: 'alarm' }[status as string];
      const y = 82 + i * 50;
      return `<g ${status === 'raised' ? 'class="pulse"' : ''}><circle cx="232" cy="${y + 14}" r="13" fill="var(--${colour})"/><rect x="258" y="${y}" width="${width}" height="28" rx="6" fill="var(--${colour})"/>${status === 'closed' ? `<path d="M226 ${y + 14}l5 6 9-12" stroke="var(--ink)" stroke-width="4" fill="none"/>` : ''}<path d="M${270 + width} ${y + 14}h${250 - width}" stroke="var(--mid)" stroke-width="7" stroke-linecap="round"/></g>`;
    })
    .join('');
}

/** How often each address signed in. The rare ones stand out once the player has counted them. */
function counts(): string {
  const bars = [9, 10, 10, 5, 3, 1];
  return bars
    .map((n, i) => {
      const height = state.counted ? n * 17 : 28 + ((i * 41) % 60);
      const odd = state.counted && i === 4;
      return `<rect x="${226 + i * 54}" y="${272 - height}" width="36" height="${height}" rx="5" fill="var(--${odd ? 'alarm' : state.counted ? 'lit' : 'mid'})" ${odd ? 'class="pulse"' : ''}/>`;
    })
    .join('');
}

const ROUTE = [
  [170, 372],
  [300, 300],
  [430, 330],
  [560, 210],
] as const;

const views: Record<string, () => string> = {
  desk: () => `${stars}${desk}${screen(state.queue ? queue() : counts())}${mug}`,
  /** A map of the zoo from above. Finch's badge lights up the way it went. */
  map: () => {
    const known = state.known || 0;
    const path = ROUTE.slice(0, known);
    return `<path d="M60 430q-30-190 90-300t330-70 260 170-60 200z" fill="var(--mid)" opacity=".55"/><path d="M170 372Q230 310 300 300t130 30 130-120" stroke="var(--bg)" stroke-width="30" fill="none" stroke-linecap="round"/>${[
      [250, 180, 'reptiles'],
      [420, 130, 'penguins'],
      [640, 340, 'otters'],
    ]
      .map(
        ([x, y, name]) =>
          `<circle cx="${x}" cy="${y}" r="42" fill="var(--deep)"/><text x="${x}" y="${+y + 7}" text-anchor="middle" style="font-size:19px;fill:var(--soft)">${name}</text>`,
      )
      .join(
        '',
      )}<path d="M560 118l70 40v86H490v-86z" fill="var(--lit)"/><text x="560" y="106" text-anchor="middle">aviary</text>${path.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="15" fill="var(--alarm)" class="pulse" style="animation-delay:${i * 0.3}s"/><circle cx="${x}" cy="${y}" r="7" fill="var(--ink)"/>`).join('')}`;
  },
  /** The aviary at night. The camera's red light goes out when its traffic is blocked. */
  aviary: () =>
    `${stars}<path d="M80 460V190Q400-60 720 190v270" fill="none" stroke="var(--mid)" stroke-width="16"/>${[180, 290, 400, 510, 620].map((x) => `<path d="M${x} 460V${x === 400 ? 66 : 66 + Math.abs(x - 400) * 0.28}" stroke="var(--mid)" stroke-width="7"/>`).join('')}<path d="M120 330q160-34 300-10t270-24" stroke="var(--lit)" stroke-width="15" fill="none" stroke-linecap="round"/>${sleeper(230, 308)}${sleeper(290, 306, 'lit')}${sleeper(570, 306)}${parrot(420, 262, 1.15)}<g transform="translate(640 120)"><path d="M0 0l66-22 14 40-66 22z" fill="var(--ink)"/><circle cx="10" cy="22" r="10" fill="var(--bg)"/><circle cx="52" cy="2" r="7" fill="var(--${state.quiet ? 'lit' : 'alarm'})" ${state.quiet ? '' : 'class="pulse"'}/></g>${state.quiet ? '' : '<path d="M560 70q-30-34-76-30M548 92q-20-20-52-20" stroke="var(--alarm)" stroke-width="6" fill="none" stroke-linecap="round" class="pulse"/>'}<path d="M0 430q400-24 800 0v30H0z" fill="var(--bg)"/>`,
  /** Six in the morning. The sky gets lighter with every step. */
  dawn: () => {
    const light = Math.min(5, state.step || 0);
    return `<rect y="-400" width="800" height="860" fill="var(--glow)" opacity="${light * 0.08}"/><circle cx="400" cy="${392 - light * 28}" r="66" fill="var(--glow)" opacity="${0.35 + light * 0.13}"/><path d="M0 372q200-60 420-26t380-30v144H0z" fill="var(--mid)"/><path d="M190 372V196h24v176zM586 372V196h24v176z" fill="var(--lit)"/><path d="M180 200q220-110 440 0v24q-220-100-440 0z" fill="var(--lit)"/><text x="400" y="186" text-anchor="middle" style="font-size:28px">LARKSPUR ZOO</text>${parrot(470, 330, 0.8)}<path d="M0 408q400-20 800 0v52H0z" fill="var(--bg)"/>`;
  },
};

/** Beside the story the picture is tall and narrow, so the wide scenes are drawn smaller there. */
const TALL: Record<string, string> = { desk: '160 0 480 460' };

export const scene = () => {
  const room = chapter().room;
  const viewBox = wideScreen.matches ? TALL[room] || '110 -110 610 740' : '0 0 800 460';
  const below = room === 'aviary' || room === 'dawn' ? 'bg' : room === 'desk' ? 'mid' : 'deep';
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect y="-400" width="800" height="1400" fill="var(--deep)"/>${views[room]()}<rect y="458" width="800" height="500" fill="var(--${below})"/></svg>`;
};

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const windows = [1, 2, 3, 4, 5].map(
    (n) =>
      `<rect x="${560 + n * 62}" y="250" width="38" height="56" rx="5" fill="var(--${lit(n) ? 'glow' : 'bg'})"/>`,
  );
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><circle cx="930" cy="96" r="52" fill="var(--soft)"/><circle cx="952" cy="84" r="46" fill="var(--deep)"/>
    ${[...Array(46)].map((_, i) => `<circle cx="${(i * 197) % 1100}" cy="${(i * 61) % 230}" r="${1 + (i % 3) * 0.7}" fill="var(--ink)" opacity=".6"/>`).join('')}
    <path d="M0 400q150-120 340-70t300-10 460-20v160H0z" fill="var(--mid)" opacity=".7"/><path d="M590 420V214h374v206z" fill="var(--lit)"/><path d="M570 218l60-56h294l60 56z" fill="var(--mid)"/>${windows.join('')}
    <path d="M744 420v-74h66v74z" fill="var(--bg)"/><path d="M560 170h150" stroke="var(--bg)" stroke-width="12" stroke-linecap="round"/>${parrot(660, 110, 1.05)}<path d="M0 420q540-20 1100 0v40H0z" fill="var(--bg)"/></svg>`;
}
