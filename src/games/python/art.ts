/** Pictures for Pip and the Storm. */
import { wideScreen } from '../../engine/dom';
import { chapter } from '../../engine/story';
import { state } from '../../engine/state';

const robot = `<g transform="translate(560 170)"><path d="M80-6V-44" stroke="var(--mid)" stroke-width="8"/><circle cx="80" cy="-50" r="12" fill="var(--glow)" class="pulse"/><rect width="160" height="112" rx="22" fill="var(--lit)"/><path d="M118 0h20q22 0 22 22v68q0 22-22 22h-20z" fill="var(--mid)"/><rect x="16" y="16" width="118" height="78" rx="12" fill="var(--bg)"/><g class="blink"><rect x="40" y="38" width="16" height="28" rx="7" fill="var(--glow)"/><rect x="92" y="38" width="16" height="28" rx="7" fill="var(--glow)"/></g><path d="M58 80q16 8 32 0" stroke="var(--glow)" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M62 112h36v14H62z" fill="var(--bg)"/><rect x="18" y="126" width="124" height="92" rx="16" fill="var(--lit)"/><path d="M104 126h22q16 0 16 16v60q0 16-16 16h-22z" fill="var(--mid)"/><circle cx="58" cy="168" r="17" fill="var(--bg)"/><circle cx="58" cy="168" r="9" fill="var(--glow)"/><path d="M18 146q-46 10-40 56M142 146q40 4 38 52" stroke="var(--mid)" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="46" cy="232" r="24" fill="var(--bg)"/><circle cx="114" cy="232" r="24" fill="var(--bg)"/><circle cx="46" cy="232" r="9" fill="var(--lit)"/><circle cx="114" cy="232" r="9" fill="var(--lit)"/></g>`;
const rain = [...Array(38)]
  .map(
    (_, i) =>
      `<path d="M${(i * 131) % 820} ${(i * 67) % 420}l-12 34" stroke="var(--soft)" stroke-width="2.5" opacity=".35"/>`,
  )
  .join('');
const sea =
  '<path d="M0 392q50-26 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v90H0z" fill="var(--mid)"/><path d="M0 424q50-22 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v60H0z" fill="var(--bg)"/>';
const rooms = {
  shore: () =>
    `<rect width="800" height="460" fill="var(--deep)"/>${rain}<path d="M250 420l26-330h130l28 330z" fill="var(--ink)"/><path d="M350 90h56l28 330h-70z" fill="var(--soft)"/><path d="M268 190h146l6 62H262zM256 330h172l7 62H250z" fill="var(--lit)"/><rect x="262" y="52" width="158" height="40" rx="6" fill="var(--mid)"/><path d="M280 52q60-62 122 0z" fill="var(--bg)"/><path d="M312 420v-54q28-34 56 0v54z" fill="var(--bg)"/>${sea}<path d="M200 460q30-70 110-62t170-6 330 4v70z" fill="var(--bg)"/>`,
  hall: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><path d="M0 120h800M0 240h800M120 0v120M380 0v120M260 120v120M520 120v120M120 240v150M380 240v150" stroke="var(--mid)" stroke-width="7"/><rect x="236" y="110" width="190" height="290" rx="12" fill="var(--mid)"/><rect x="252" y="126" width="158" height="274" rx="6" fill="var(--bg)"/><path d="M252 190h158M252 300h158" stroke="var(--lit)" stroke-width="10"/><circle cx="386" cy="248" r="13" fill="var(--glow)"/>${sea}`,
  stairs: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><rect x="70" y="60" width="90" height="210" rx="45" fill="var(--bg)"/><path d="M80 214h70" stroke="var(--glow)" stroke-width="7" stroke-dasharray="8 8"/><path d="M300 0v460M430 0v460" stroke="var(--lit)" stroke-width="16"/>${[40, 110, 180, 320, 390].map((y) => `<path d="M300 ${y}h130" stroke="var(--ink)" stroke-width="13"/>`).join('')}<path d="M300 250l52 18M430 256l-38 26" stroke="var(--soft)" stroke-width="13"/><path d="M0 432h800v28H0z" fill="var(--bg)"/>`,
  workshop: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><path d="M60 70h420" stroke="var(--mid)" stroke-width="14"/><path d="M110 76v90M100 166h20v34h-20zM200 76v60M178 136h44v26h-44zM290 76v110l-14 26h28l-14-26M390 76v70" stroke="var(--soft)" stroke-width="9" fill="var(--soft)"/><circle cx="390" cy="166" r="26" fill="none" stroke="var(--soft)" stroke-width="11"/><path d="M30 330h500v26H30z" fill="var(--lit)"/><path d="M60 356h26v90H60zM470 356h26v90h-26z" fill="var(--mid)"/><rect x="250" y="236" width="122" height="90" rx="8" fill="var(--mid)"/><rect x="262" y="248" width="98" height="62" fill="var(--bg)"/><path d="M286 270h12v16h-12zM322 270h12v16h-12z" fill="var(--glow)"/><path d="M130 292h46v38h-46z" fill="var(--ink)"/><path d="M0 436h800v24H0z" fill="var(--bg)"/>`,
  lamp: () => {
    const on = state.over || state.step > 1;
    return `<rect width="800" height="460" fill="var(--deep)"/>${rain}${on ? '<path class="pulse" d="M300 210L-60 60v320z" fill="var(--glow)" opacity=".35"/>' : ''}<path d="M100 0v400M500 0v400" stroke="var(--mid)" stroke-width="12"/>${sea}<path d="M0 404h800v56H0z" fill="var(--lit)"/><path d="M220 404l22-70h116l22 70z" fill="var(--mid)"/><ellipse cx="300" cy="214" rx="76" ry="122" fill="var(--${on ? 'glow' : 'bg'})"/><path d="M228 176h144M224 214h152M228 252h144M244 138h112M244 290h112" stroke="var(--${on ? 'lit' : 'mid'})" stroke-width="7"/><ellipse cx="300" cy="214" rx="26" ry="46" fill="var(--${on ? 'ink' : 'mid'})"/>`;
  },
};
export const poster = (lit, vb) =>
  `<svg viewBox="${vb || '0 0 1100 460'}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><circle cx="930" cy="96" r="52" fill="var(--soft)" opacity=".5"/><path d="M640 130q40-46 96-20 60-50 120 6 66-12 70 40H620q-20-20 20-26z" fill="var(--mid)"/>${lit(5) ? '<path d="M750 74L0 10v170z" fill="var(--glow)" opacity=".55"/><path d="M750 74l350-50v130z" fill="var(--glow)" opacity=".4"/>' : ''}<path d="M682 420l22-316h92l22 316z" fill="var(--ink)"/><path d="M756 104h40l22 316h-50z" fill="var(--soft)"/><path d="M698 176h104l5 58H694zM689 300h122l5 58H685z" fill="var(--lit)"/><rect x="692" y="92" width="116" height="16" rx="4" fill="var(--mid)"/><rect x="712" y="52" width="76" height="42" fill="var(--${lit(5) ? 'glow' : 'bg'})"/><path d="M704 54q46-54 92 0z" fill="var(--mid)"/>${[1, 2, 3, 4].map((i) => `<rect x="730" y="${372 - i * 62}" width="40" height="46" rx="20" fill="var(--${lit(i) ? 'glow' : 'bg'})"/>`).join('')}<path d="M620 440q30-44 120-34t150 10l60 50H600z" fill="var(--bg)"/><g transform="translate(676 306) scale(.42)">${robot.replace('translate(560 170)', 'translate(300 0)')}</g><path d="M0 418q46-22 92 0t92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0v50H0z" fill="var(--mid)"/><path d="M0 440q46-18 92 0t92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0v30H0z" fill="var(--bg)"/></svg>`;

export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '222 0 500 460' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice">${rooms[chapter().room]()}<g transform="translate(${wideScreen.matches ? -88 : 0} 0)">${robot}</g></svg>`;
