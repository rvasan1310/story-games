/** Pictures for Wake up, Pod 7. Every room is an SVG drawing 800 wide and 460 tall. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
const pod = (x, n, who) =>
  `<g transform="translate(${x} 120)"><rect width="120" height="270" rx="56" fill="var(--lit)"/><path d="M60 0a56 56 0 0 1 60 56v158a56 56 0 0 1-60 56z" fill="var(--mid)"/><rect x="16" y="20" width="88" height="190" rx="42" fill="var(--bg)"/>${who ? `<circle cx="60" cy="88" r="25" fill="var(--soft)"/><path d="M24 170q0-48 36-48t36 48v0a42 42 0 0 1-72 0z" fill="var(--soft)"/><path d="M48 90q5 5 9 0M64 90q5 5 9 0" stroke="var(--bg)" stroke-width="3" fill="none"/><path d="M28 56q8-26 32-28L30 120z" fill="var(--ink)" opacity=".25"/>` : `<path class="pulse" d="M22 208q-60 40-90 100h260q-40-70-94-100z" fill="var(--ink)" opacity=".16"/>`}<text x="60" y="246" text-anchor="middle">pod ${n}</text></g>`;
const eye = `<g class="eye"><path d="M640-10v60" stroke="var(--bg)" stroke-width="16"/><circle cx="640" cy="100" r="58" fill="var(--bg)"/><path d="M640 42a58 58 0 0 1 0 116z" fill="#000" opacity=".25"/><circle cx="640" cy="100" r="42" fill="var(--lit)"/><g class="pupil"><circle cx="640" cy="100" r="26" fill="var(--glow)"/><circle cx="640" cy="100" r="12" fill="var(--bg)"/><circle cx="649" cy="91" r="5" fill="var(--ink)"/></g></g>`;
const planet = `<circle cx="330" cy="260" r="150" fill="var(--lit)"/><path d="M330 110a150 150 0 0 1 0 300q90-60 90-150t-90-150z" fill="var(--mid)"/><path d="M190 220q90 30 200 0M184 280q120 40 250 0" stroke="var(--glow)" stroke-width="7" opacity=".5" fill="none"/>`;
const stars = [...Array(40)]
  .map(
    (_, i) =>
      `<circle cx="${60 + ((i * 173) % 560)}" cy="${50 + ((i * 97) % 270)}" r="${1 + (i % 3) * 0.7}" fill="var(--ink)"/>`,
  )
  .join('');
const rooms = {
  cryo_bay: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><path d="M0 60h800M0 110h800" stroke="var(--mid)" stroke-width="10"/><path d="M0 380h800v80H0z" fill="var(--bg)"/>${pod(40, 4, 1)}${pod(190, 5, 1)}${pod(340, 6, 1)}${pod(560, 7, 0)}<path d="M0 380h800" stroke="var(--glow)" stroke-width="3" class="pulse"/>`,
  corridor: () =>
    `<rect width="800" height="460" fill="var(--bg)"/>${[0, 1, 2, 3].map((i) => `<path d="M${i * 70} ${i * 38}h${800 - i * 140}v${460 - i * 76}h-${800 - i * 140}z" fill="var(--${['mid', 'deep', 'mid', 'deep'][i]})" stroke="var(--glow)" stroke-width="${3 - i * 0.5}" stroke-opacity=".5"/>`).join('')}<rect x="330" y="160" width="140" height="150" fill="var(--bg)"/><circle cx="400" cy="230" r="34" fill="var(--glow)" class="pulse" opacity=".7"/><path d="M80 150l100 36v170L80 410z" fill="var(--lit)"/><path d="M720 200l-100 26v130l100 54z" fill="var(--lit)"/><text x="130" y="280" text-anchor="middle">comms</text><text x="670" y="310" text-anchor="middle">engine</text>`,
  comms: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><rect x="40" y="30" width="600" height="310" rx="30" fill="var(--bg)"/><svg x="40" y="30" width="600" height="310" viewBox="40 30 600 310">${stars}${planet}</svg><path d="M230 30v310M450 30v310" stroke="var(--mid)" stroke-width="12"/><path d="M0 340h800v120H0z" fill="var(--mid)"/><path d="M0 340h800" stroke="var(--glow)" stroke-width="4"/>${[90, 270, 450].map((x, i) => `<rect x="${x}" y="300" width="140" height="90" rx="8" fill="var(--bg)"/><path class="pulse" style="animation-delay:${i * 0.5}s" d="M${x + 14} 345l18-20 16 34 18-26 16 14h42" stroke="var(--glow)" stroke-width="4" fill="none"/>`).join('')}<path d="M690 460V300" stroke="var(--lit)" stroke-width="10"/><circle cx="690" cy="296" r="17" fill="var(--glow)" class="pulse"/>`,
  cabins: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><path d="M0 390h800v70H0z" fill="var(--bg)"/>${[110, 250].map((y) => `<rect x="215" y="${y}" width="250" height="96" rx="12" fill="var(--bg)"/><path d="M225 ${y + 62}h230v24H225z" fill="var(--lit)"/><rect x="232" y="${y + 42}" width="58" height="26" rx="10" fill="var(--ink)"/><path d="M300 ${y + 68}q60-34 150-4v22H300z" fill="var(--mid)"/>`).join('')}<path d="M478 100v290M206 100v290" stroke="var(--lit)" stroke-width="9"/><circle cx="560" cy="250" r="62" fill="var(--bg)"/><circle cx="575" cy="262" r="36" fill="var(--lit)"/><circle cx="560" cy="250" r="62" fill="none" stroke="var(--mid)" stroke-width="13"/><g fill="var(--ink)"><path d="M60 120h62v74H60z"/><path d="M116 214h60v72h-60z" opacity=".7"/></g><path d="M68 128h46v40H68zM124 222h44v40h-44z" fill="var(--lit)"/>`,
  lab: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><path d="M0 0h800v26H0z" fill="var(--mid)"/><path class="pulse" d="M210 26h300l60 300H150z" fill="var(--glow)" opacity=".16"/><path d="M0 330h800v130H0z" fill="var(--bg)"/><path d="M130 320h460v26H130z" fill="var(--lit)"/>${[170, 270, 370, 470].map((x, i) => `<path d="M${x} 262h70l-10 60h-50z" fill="var(--mid)"/><path d="M${x + 35} 262q${i % 2 ? -24 : 22}-${60 + i * 12} 4-${120 + i * 14}" stroke="var(--glow)" stroke-width="6" fill="none"/>${[40, 75, 108].map((h, k) => `<path d="M${x + 35} ${262 - h}q${k % 2 ? -44 : 44}-28 ${k % 2 ? -50 : 50} 10q-30 14-${k % 2 ? -50 : 50}-10" fill="var(--glow)" opacity="${0.95 - k * 0.2}"/>`).join('')}`).join('')}`,
  cargo: () =>
    `<rect width="800" height="460" fill="var(--deep)"/><path d="M0 70h800M0 210h800" stroke="var(--mid)" stroke-width="12"/><path d="M0 390h800v70H0z" fill="var(--bg)"/>${[
      [60, 250, 140],
      [205, 250, 140],
      [350, 250, 140],
      [130, 110, 140],
      [290, 110, 140],
      [500, 270, 120],
    ]
      .map(
        ([x, y, s], i) =>
          `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="6" fill="var(--${i % 2 ? 'lit' : 'mid'})"/><path d="M${x + s * 0.72} ${y}h${s * 0.28 - 6}q6 0 6 6v${s - 12}q0 6-6 6h-${s * 0.28 - 6}z" fill="var(--bg)" opacity=".35"/><path d="M${x} ${y + s * 0.45}h${s}" stroke="var(--bg)" stroke-width="7"/><text x="${x + 14}" y="${y + 32}">box ${7 + i}</text>`,
      )
      .join('')}`,
  engine_room: () =>
    `<rect width="800" height="460" fill="var(--deep)"/>${[60, 130, 690, 750].map((x) => `<path d="M${x} 0v460" stroke="var(--mid)" stroke-width="34"/><path d="M${x - 8} 0v460" stroke="var(--lit)" stroke-width="6"/>`).join('')}<circle cx="370" cy="230" r="190" fill="var(--mid)"/><circle cx="370" cy="230" r="150" fill="var(--bg)"/><g class="spin" style="transform-origin:370px 230px">${[...Array(8)].map((_, i) => `<rect x="352" y="88" width="36" height="66" rx="8" fill="var(--lit)" transform="rotate(${i * 45} 370 230)"/>`).join('')}</g><circle cx="370" cy="230" r="66" fill="var(--glow)" opacity="${state.lit ? 1 : 0.22}" class="${state.lit ? '' : 'pulse'}"/><circle cx="370" cy="230" r="34" fill="var(--ink)" opacity="${state.lit ? 1 : 0.2}"/><path d="M0 420h800v40H0z" fill="var(--bg)"/>`,
};
export const poster = (lit, vb) => {
  const W = [
    [330, 132, 92],
    [438, 120, 104],
    [558, 116, 112],
    [686, 120, 104],
    [806, 134, 88],
  ];
  return `<svg viewBox="${vb || '0 0 1100 460'}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/>${[...Array(90)].map((_, i) => `<circle cx="${(i * 197) % 1100}" cy="${(i * 83) % 430}" r="${0.8 + (i % 4) * 0.5}" fill="var(--ink)" opacity="${0.4 + (i % 3) * 0.3}"/>`).join('')}
 <circle cx="960" cy="470" r="250" fill="var(--lit)"/><path d="M960 220a250 250 0 0 1 0 500q150-100 150-250t-150-250z" fill="var(--mid)"/>
 <g class="float"><path d="M250 150L170 84h70l90 50zM250 236l-80 66h70l90-50z" fill="var(--mid)"/><path d="M206 170h60v46h-60z" fill="var(--lit)"/><path class="pulse" d="M206 176q-90 17-130 17 40 0 130 17z" fill="var(--glow)"/>
 <path d="M250 150Q560 60 870 112q110 24 150 81-40 57-150 81-310 52-620-38z" fill="var(--lit)"/><path d="M250 193h770q-40 57-150 81-310 52-620-38z" fill="var(--mid)"/><path d="M262 150Q560 66 866 116" stroke="var(--ink)" stroke-width="4" opacity=".5" fill="none"/>
 ${W.map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="92" rx="16" fill="var(--${lit(i + 1) ? 'glow' : 'bg'})"/>${lit(i + 1) ? `<rect x="${x + 8}" y="${y + 8}" width="${w * 0.42}" height="76" rx="10" fill="var(--ink)" opacity=".35"/>` : ''}<text x="${x + w / 2}" y="${y + 60}" text-anchor="middle" font-family="Saira Condensed,sans-serif" font-weight="700" font-size="40" fill="var(--${lit(i + 1) ? 'bg' : 'lit'})">${i + 1}</text>`).join('')}
 <circle cx="942" cy="176" r="30" fill="var(--bg)"/><circle cx="942" cy="176" r="18" fill="var(--glow)" class="pulse"/></g></svg>`;
};

export const scene = () => {
  const room = state.cwd[1] || 'corridor';
  const draw = rooms[room] || rooms.corridor;
  return `<svg viewBox="${wideScreen.matches ? '205 0 500 460' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice">${draw()}${state.off ? '' : `<g transform="translate(${wideScreen.matches ? -50 : 0} 0)">${eye}</g>`}</svg>`;
};
