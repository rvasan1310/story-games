/** Pictures for Something Is Loose. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

const penguin = (x: number, y: number, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-22 60q-14-90 22-104 36 14 22 104z" fill="var(--bg)"/><path d="M-12 58q-8-60 12-74 20 14 12 74z" fill="var(--ink)"/><g class="blink" style="animation-delay:-${scale * 4}s"><circle cx="-7" cy="-24" r="4" fill="var(--ink)"/><circle cx="7" cy="-24" r="4" fill="var(--ink)"/></g><path d="M-6-14L6-14 0-4z" fill="var(--glow)"/><path d="M-16 60h12M4 60h12" stroke="var(--glow)" stroke-width="7" stroke-linecap="round"/><path d="M-22 0q-16 14-12 34M22 0q16 14 12 34" stroke="var(--bg)" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;

const flamingo = (x: number, y: number, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M4 30v72M20 30v42l-14 4" stroke="var(--glow)" stroke-width="5" fill="none"/><g class="bob"><path d="M-26 8q10-34 44-26 34 10 22 36-28 24-56 8z" fill="var(--glow)"/><path d="M-20 6q-34-24-18-54 12-20 24-6" stroke="var(--glow)" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-16-56l14 12-6 6z" fill="var(--bg)"/></g></g>`;

const octopus = (x: number, y: number, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" class="float">${[-58, -34, -10, 14, 38, 60].map((dx, i) => `<path d="M${dx} 20q${i % 2 ? 24 : -24} 44 ${i % 2 ? -6 : 6} 84" stroke="var(--glow)" stroke-width="17" fill="none" stroke-linecap="round"/>`).join('')}<path d="M-66 24q-12-100 66-104 78 4 66 104z" fill="var(--glow)"/><circle cx="-22" cy="-14" r="14" fill="var(--ink)"/><circle cx="24" cy="-14" r="14" fill="var(--ink)"/><path d="M-30-14h16M16-14h16" stroke="var(--bg)" stroke-width="7"/></g>`;

const leaves = [0, 1, 2, 3, 4, 5, 6, 7]
  .map(
    (i) =>
      `<path d="M${i * 118 - 30}-10q70 20 80 120-70-30-80-120z" fill="var(--${i % 2 ? 'mid' : 'lit'})"/>`,
  )
  .join('');
const ground = '<path d="M0 392q200-20 400-4t400-6v78H0z" fill="var(--bg)"/>';

/** Shows a screen with a few lines of text on the security desk. */
const monitor = (x: number, colour: string) =>
  `<rect x="${x}" y="150" width="176" height="124" rx="10" fill="var(--bg)"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 18} ${178 + i * 24}h${60 + ((i * 37 + x) % 72)}" stroke="${i === 2 ? colour : 'var(--lit)'}" stroke-width="9" stroke-linecap="round"/>`).join('')}<path d="M${x + 66} 274h44v30h-44z" fill="var(--bg)"/>`;

const views: Record<string, () => string> = {
  office: () =>
    `${leaves}<path d="M0 300h800v160H0z" fill="var(--mid)"/><path d="M0 300h800v16H0z" fill="var(--lit)"/>${monitor(130, 'var(--alarm)')}${monitor(330, 'var(--glow)')}<path d="M540 262h54v40h-54z" fill="var(--glow)"/><path d="M594 270q26 0 20 18-4 10-20 8" stroke="var(--glow)" stroke-width="7" fill="none"/>${penguin(660, 238, 1.05)}`,
  tank: () =>
    `<rect x="40" y="36" width="720" height="350" rx="26" fill="var(--bg)"/><rect x="56" y="52" width="688" height="318" rx="16" fill="#1d6f8c"/><path d="M56 82q60-20 120 0t120 0 120 0 120 0 120 0 88 0V68q0-16-16-16H72q-16 0-16 16z" fill="#4fb0c9"/>${[
      [130, 200],
      [170, 260],
      [640, 220],
      [600, 130],
      [250, 170],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#a8e4f2" stroke-width="4" class="pulse"/>`,
      )
      .join(
        '',
      )}<path d="M90 370q10-90 30-120 4 60-6 120zM660 370q-4-70 20-110 10 60 6 110z" fill="var(--lit)"/>${octopus(400, 196, 1.25)}<rect x="500" y="250" width="116" height="80" rx="8" fill="var(--bg)"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${512 + (i % 3) * 32}" y="${262 + ((i / 3) | 0) * 30}" width="24" height="22" rx="4" fill="var(--${i === 4 ? 'glow' : 'lit'})"/>`).join('')}<path d="M0 392h800v68H0z" fill="var(--mid)"/>`,
  gate: () => {
    const open = state.gateOpen;
    return `${leaves}${ground}<path d="M170 400V120h24v280zM596 400V120h24v280z" fill="var(--lit)"/><path d="M160 122q235-120 470 0v26q-235-110-470 0z" fill="var(--lit)"/><text x="395" y="106" text-anchor="middle" style="font-size:30px">LARKSPUR ZOO</text>${open ? '<path d="M194 150l-70 40v210l70 0zM596 150l70 40v210h-70z" fill="var(--mid)"/>' : [...Array(12)].map((_, i) => `<path d="M${212 + i * 33} 156v244" stroke="var(--mid)" stroke-width="11"/>`).join('') + '<path d="M194 220h402M194 340h402" stroke="var(--mid)" stroke-width="11"/>'}${flamingo(300, 292, 1.05)}${flamingo(420, 304, 0.9)}${penguin(520, 340, 0.8)}<circle cx="608" cy="230" r="13" fill="var(--${open ? 'alarm' : 'glow'})" class="pulse"/>`;
  },
};

export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '170 0 480 460' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice"><rect width="800" height="460" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const lamps = [1, 2, 3, 4, 5].map((n) => {
    const x = 540 + n * 74;
    const y = 172 - Math.sin((n / 6) * Math.PI) * 74;
    return `<circle cx="${x}" cy="${y}" r="17" fill="var(--${lit(n) ? 'glow' : 'bg'})"/>${lit(n) ? `<circle cx="${x}" cy="${y}" r="27" fill="var(--glow)" opacity=".25"/>` : ''}`;
  });
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><circle cx="960" cy="90" r="48" fill="var(--soft)"/>
    ${[...Array(11)].map((_, i) => `<path d="M${i * 112 - 40} 460q-30-${120 + ((i * 61) % 90)} 56-${190 + ((i * 47) % 80)} 90 60 56 ${190 + ((i * 47) % 80)}z" fill="var(--mid)" opacity="${0.5 + (i % 2) * 0.3}"/>`).join('')}
    <path d="M556 430V170h26v260zM942 430V170h26v260z" fill="var(--lit)"/><path d="M546 176q216-160 432 0v30q-216-150-432 0z" fill="var(--lit)"/>${lamps.join('')}
    ${[...Array(4)].map((_, i) => `<path d="M${600 + i * 30} 200v230" stroke="var(--lit)" stroke-width="9"/>`).join('')}<path d="M582 260h118M582 360h118" stroke="var(--lit)" stroke-width="9"/>
    ${flamingo(790, 312, 1.15)}${penguin(868, 362, 0.95)}${penguin(918, 376, 0.7)}<path d="M0 424q540-24 1100 0v36H0z" fill="var(--bg)"/></svg>`;
}
