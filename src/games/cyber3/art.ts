/** Pictures for The Inspector. The desk shows what the player has locked, sent and checked. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';

/** Biscuit, asleep. He opens one eye now and then. */
const biscuit = (x: number, y: number, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M70 6q58-2 66 22 2 16-26 16H40z" fill="var(--panda)"/><path d="M92 6l-5 38M112 11l-7 33" stroke="var(--ink)" stroke-width="7" opacity=".35"/><path d="M-20 44q-6-50 50-50t60 50z" fill="var(--panda)"/><path d="M-52-12l4-24 22 12zM22-12l-4-24-22 12z" fill="var(--bg)"/><path d="M-56 16q0-34 41-34t41 34q0 28-41 28t-41-28z" fill="var(--panda)"/><path d="M-46 24q2-16 18-14l4 22q-18 4-22-8zM16 24q-2-16-18-14l-4 22q18 4 22-8z" fill="var(--bg)"/><path d="M-36 12q7 6 14 0M-8 12q7 6 14 0" stroke="var(--ink)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-21 24h12l-6 8z" fill="var(--ink)"/></g>`;

/** Ms Crane. Very tall, very grey, and she never puts down the notebook. */
const crane = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M-62 260q-10-150 62-164 72 14 62 164z" fill="var(--ink)" opacity=".82"/><path d="M-16 96h32l-16 46z" fill="var(--bg)"/><path d="M-12 62h24v42h-24z" fill="var(--skin)"/><path d="M-34 34q0-44 34-44t34 44q0 40-34 40t-34-40z" fill="var(--skin)"/><path d="M-37 34q-4-54 37-54t37 54q-12-22-37-22t-37 22z" fill="var(--lit)"/><circle cy="-28" r="17" fill="var(--lit)"/><g fill="none" stroke="var(--ink)" stroke-width="3.5"><circle cx="-14" cy="34" r="10"/><circle cx="14" cy="34" r="10"/><path d="M-4 34h8M-9 58h18"/></g><g class="blink"><circle cx="-14" cy="35" r="3.4" fill="var(--ink)"/><circle cx="14" cy="35" r="3.4" fill="var(--ink)"/></g><path d="M-30 168h72v56h-72z" fill="var(--bg)"/><path d="M-20 182h44M-20 194h52M-20 206h30" stroke="var(--lit)" stroke-width="4"/><path d="M46 158l-22 30" stroke="var(--sun)" stroke-width="7" stroke-linecap="round"/></g>`;

const padlock = (x: number, y: number, shut: boolean) =>
  `<g transform="translate(${x} ${y})"><path d="M-13 0v-14a13 13 0 0 1 26 0v${shut ? 14 : 4}" ${shut ? '' : 'transform="rotate(28 13 0)"'} fill="none" stroke="var(--ink)" stroke-width="7"/><rect x="-21" y="-2" width="42" height="32" rx="6" fill="var(--${shut ? 'glow' : 'lit'})"/><circle cy="13" r="5" fill="var(--bg)"/></g>`;

/** A sheet of paper. It turns into nonsense when it is locked. */
function sheet(x: number, y: number, name: string, locked: boolean): string {
  const rows = [0, 1, 2, 3].map((i) =>
    locked
      ? `<path d="M${x + 14} ${y + 24 + i * 15}l8-7 7 9 9-10 7 9 8-8 9 9 8-9" stroke="var(--glow)" stroke-width="3" fill="none"/>`
      : `<path d="M${x + 14} ${y + 22 + i * 15}h${[62, 48, 66, 40][i]}" stroke="var(--lit)" stroke-width="5"/>`,
  );
  return `<rect x="${x}" y="${y}" width="92" height="96" rx="5" fill="var(--bg)" stroke="var(--mid)" stroke-width="3"/>${rows.join('')}${padlock(x + 80, y + 78, locked)}<text x="${x + 40}" y="${y + 118}" text-anchor="middle" style="font-size:17px">${name}</text>`;
}

/** One of the two answers from Fenwick, with a stamp once its signature has been checked. */
function reply(x: number, n: number): string {
  const result = state.checked?.[`reply-${n}.txt`];
  const stamp = result
    ? `<g transform="translate(${x + 52} 352) rotate(-9)"><rect x="-44" y="-17" width="88" height="34" rx="6" fill="var(--bg)" stroke="var(--${result === 'good' ? 'leaf' : 'alarm'})" stroke-width="5"/><text text-anchor="middle" y="8" style="font-size:22px;font-weight:700;fill:var(--${result === 'good' ? 'leaf' : 'alarm'})">${result === 'good' ? 'GOOD' : 'BAD'}</text></g>`
    : '';
  return `<rect x="${x}" y="300" width="104" height="92" rx="5" fill="var(--bg)" stroke="var(--mid)" stroke-width="3"/><path d="M${x + 14} 320h70M${x + 14} 335h56M${x + 14} 350h66" stroke="var(--lit)" stroke-width="5"/><text x="${x + 52}" y="414" text-anchor="middle" style="font-size:17px">reply ${n}</text>${stamp}`;
}

export const scene = () => {
  const here = (name: string) => state.here?.(name);
  const vault = !!here('vault.txt.gpg');
  const route = here('route.txt.gpg')?.secret?.opens === 'fenwick';
  const papers = state.replies
    ? reply(250, 1) + reply(385, 2)
    : sheet(262, 296, 'gate codes', vault) +
      (vault && !here('vault.txt') ? sheet(396, 296, 'route', route) : '');
  const viewBox = wideScreen.matches ? '78 -70 610 712' : '0 0 800 460';
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect y="-300" width="800" height="1200" fill="var(--deep)"/><rect x="282" y="20" width="198" height="170" rx="8" fill="var(--bg)"/><path d="M282 150q50-50 94-20t104-30v82q0 8-8 8H290q-8 0-8-8z" fill="var(--leaf)" opacity=".55"/><circle cx="430" cy="62" r="20" fill="var(--sun)"/><path d="M381 20v170M282 105h198" stroke="var(--mid)" stroke-width="8"/><rect x="282" y="20" width="198" height="170" rx="8" fill="none" stroke="var(--mid)" stroke-width="10"/>${crane(585, 72)}<path d="M0 280h800v620H0z" fill="var(--mid)"/><path d="M0 280h800v12H0z" fill="var(--lit)"/><path d="M88 214h170q10 0 10 10v56H78v-56q0-10 10-10z" fill="var(--lit)"/><path d="M104 240h138" stroke="var(--ink)" stroke-width="7" opacity=".5"/>${biscuit(158, 170)}${papers}</svg>`;
};

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const boxes = [1, 2, 3, 4, 5].map((n) => {
    const y = 88 + n * 50;
    return `<rect x="640" y="${y}" width="30" height="30" rx="5" fill="var(--deep)" stroke="var(--lit)" stroke-width="4"/>${lit(n) ? `<path d="M646 ${y + 15}l8 9 16-24" stroke="var(--glow)" stroke-width="7" fill="none" stroke-linecap="round"/>` : ''}<path d="M690 ${y + 15}h${[150, 120, 160, 110, 140][n - 1]}" stroke="var(--mid)" stroke-width="9" stroke-linecap="round"/>`;
  });
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><rect x="600" y="60" width="280" height="360" rx="14" fill="var(--lit)"/><rect x="616" y="86" width="248" height="318" rx="5" fill="var(--bg)"/><rect x="690" y="42" width="100" height="42" rx="9" fill="var(--ink)" opacity=".8"/>${boxes.join('')}${crane(975, 130)}<path d="M0 392h1100v68H0z" fill="var(--mid)"/><path d="M0 392h1100v10H0z" fill="var(--lit)"/>${biscuit(520, 350, 0.95)}</svg>`;
}
