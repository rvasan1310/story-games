/** The live city map, and the poster. */
import { calmMotion, wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';

const P = {
    you: [96, 352, 'You', '10.0.0.25'],
    gw: [236, 262, 'Gateway', '10.0.0.1'],
    north: [402, 176, 'North', '10.0.3.1'],
    hosp: [560, 120, 'Hospital', '10.0.5.1'],
    pump: [706, 70, 'Pumps', '10.0.5.10'],
    harbour: [356, 372, 'Harbour', '10.0.4.1'],
    bridge: [520, 300, 'Bridge', '10.0.6.1'],
    power: [694, 268, 'Power', '10.0.7.10'],
    core: [96, 170, 'Core', '10.0.0.10'],
    rogue: [640, 404, 'Unknown', '10.0.9.66'],
  },
  L = [
    ['you', 'gw'],
    ['gw', 'north'],
    ['north', 'hosp'],
    ['hosp', 'pump'],
    ['gw', 'harbour'],
    ['harbour', 'bridge'],
    ['bridge', 'power'],
    ['core', 'gw'],
    ['rogue', 'bridge'],
  ];
export const scene = () => {
  const n = state.nodes,
    show = (x) => (x !== 'rogue' && x !== 'core') || n[x] || (x === 'core' && state.chapter === 5);
  return `<svg viewBox="${wideScreen.matches ? '20 0 760 460' : '20 10 760 440'}" preserveAspectRatio="xMidYMid meet"><rect x="-900" y="-900" width="2600" height="2300" fill="var(--deep)"/>${[...Array(17)].map((_, i) => `<path d="M-900 ${-700 + i * 110}l2600-520" stroke="var(--bg)" stroke-width="15"/><path d="M${-800 + i * 150} -900l330 2300" stroke="var(--bg)" stroke-width="15"/>`).join('')}<path d="M-900 470q500-60 900-40t380-10 380 30 940-30v900H-900z" fill="var(--mid)"/>${[0, 1, 2, 3, 4].map((i) => `<path class="march" style="--step:150;animation-duration:${5 + i}s" d="M-300 ${40 + i * 110}l1400-280" stroke="var(--soft)" stroke-width="6" stroke-dasharray="0 150" stroke-linecap="round" fill="none"/>`).join('')}
 ${L.filter((l) => l.every(show))
   .map(([a, b]) => {
     const ok = n[a] === 'ok' && n[b] === 'ok';
     return `<path d="M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}" stroke="var(--${ok ? 'glow' : 'mid'})" stroke-width="${ok ? 7 : 6}" ${ok ? '' : 'stroke-dasharray="4 13"'} stroke-linecap="round"/>${ok && !calmMotion.matches ? `<circle r="6" fill="var(--ink)"><animateMotion dur="${1.6 + a.length * 0.3}s" repeatCount="indefinite" path="M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}"/></circle>` : ''}`;
   })
   .join('')}
 ${Object.entries(P)
   .filter(([k]) => show(k))
   .map(([k, [x, y, t, ip]]) => {
     const s = n[k],
       c = s === 'ok' ? 'glow' : s === 'bad' ? 'alarm' : 'mid',
       d = s ? 'bg' : 'soft';
     return `<g class="lb" transform="translate(${x} ${y})">${s === 'bad' ? `<circle r="46" fill="var(--alarm)" opacity=".3" class="pulse"/>` : ''}<rect x="-30" y="-30" width="60" height="60" rx="13" fill="var(--${c})"/><path d="M8-30h9q13 0 13 13v34q0 13-13 13H8z" fill="var(--bg)" opacity=".18"/><g stroke="var(--${d})" stroke-width="6" fill="none" stroke-linecap="round">${{ you: '<path d="M-15-13h30v19h-30zM-7 15h14"/>', hosp: '<path d="M0-15v30M-15 0h30"/>', pump: '<path d="M-17 2h8l6-13 8 24 5-11h7"/>', power: '<path d="M5-17L-9 3H8L-5 18"/>', rogue: '<path d="M-7-8q0-9 8-9t8 8q0 6-8 10v3M1 15v1"/>', bridge: '<path d="M-18 10h36M-12 10V-9M12 10V-9M-12-7q12 14 24 0"/>', harbour: '<path d="M0-15v29M-13 3q2 12 13 12T13 3M-7-7H7"/>' }[k] || '<path d="M-15-7h30M-15 7h30M8-7h1M-9 7h1"/>'}</g><text y="56" text-anchor="middle" style="font-size:25px">${t}</text><text y="78" text-anchor="middle" style="font-size:20px;fill:var(--soft)">${ip}</text></g>`;
   })
   .join('')}</svg>`;
};
/** The hospital is on battery, so only a few of its windows have light. */
const HOSPITAL_WINDOWS = [
  [770.5, 152],
  [826.6, 192],
  [798.6, 272],
];
export const poster = (
  lit,
  vb,
) => `<svg viewBox="${vb || '0 0 1100 460'}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/>${[...Array(50)].map((_, i) => `<circle cx="${(i * 197) % 1100}" cy="${(i * 53) % 240}" r="${1 + (i % 3) * 0.6}" fill="var(--ink)" opacity=".6"/>`).join('')}<circle cx="420" cy="90" r="44" fill="var(--soft)"/><circle cx="440" cy="80" r="40" fill="var(--deep)"/><path d="M380 460V300h60v-50h70v70h60V230h80v90h60v-70h90v60h70V240h80v80h60v-50h90v190z" fill="var(--mid)" opacity=".6"/>
 ${[
   [560, 190, 82],
   [652, 130, 96],
   [758, 92, 104],
   [872, 150, 90],
   [972, 210, 82],
 ]
   .map(
     ([x, y, w], i) =>
       `<rect x="${x}" y="${y}" width="${w}" height="330" fill="var(--${lit(i + 1) ? 'lit' : 'mid'})"/><path d="M${x + w * 0.68} ${y}h${w * 0.32}v330h-${w * 0.32}z" fill="var(--bg)" opacity=".35"/>${[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2].map((c) => `<rect x="${x + w * 0.12 + c * w * 0.27}" y="${y + 20 + r * 40}" width="${w * 0.17}" height="22" rx="3" fill="var(--${lit(i + 1) ? 'glow' : 'bg'})" opacity="${lit(i + 1) && (r * 3 + c * 5 + i) % 4 === 0 ? 0.35 : 1}" ${lit(i + 1) && (r * 3 + c * 5 + i) % 7 === 0 ? `class="window" style="animation-delay:-${(r * 2.3 + i * 1.7) % 9}s"` : ''}/>`).join('')).join('')}`,
   )
   .join('')}
 ${lit(3) ? '' : HOSPITAL_WINDOWS.map(([x, y], i) => `<rect x="${x}" y="${y}" width="17.7" height="22" rx="3" fill="var(--glow)" class="window" style="animation-delay:-${i * 3.1}s"/>`).join('')}
 <path class="pulse" d="M800 40h20v18h18v20h-18v18h-20V78h-18V58h18z" fill="var(--alarm)"/><path d="M0 418q300-20 600-6t500-6v60H0z" fill="var(--bg)"/>${[
   [560, 436],
   [720, 426],
   [880, 440],
   [1010, 428],
 ]
   .map(
     ([x, y]) =>
       `<path d="M${x} ${y}h70" stroke="var(--lit)" stroke-width="5" stroke-linecap="round"/>`,
   )
   .join('')}</svg>`;
