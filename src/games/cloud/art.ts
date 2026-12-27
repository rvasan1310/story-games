/** Pictures for The Lemon Cake Incident. They show what is in the cloud right now. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { LEAKED, OVEN, WALL } from './story-data';

const cloud = (x: number, y: number, scale = 1, colour = '#fff') =>
  `<path transform="translate(${x} ${y}) scale(${scale})" d="M-120 40a44 44 0 0 1 4-88 70 70 0 0 1 132-24 56 56 0 0 1 92 40 38 38 0 0 1 8 72z" fill="${colour}"/>`;
/** A rented computer: a box with lights. */
const box = (x: number, y: number, on: boolean, colour = 'ink') =>
  `<g transform="translate(${x} ${y})"><rect x="-34" y="-26" width="68" height="52" rx="6" fill="var(--${on ? colour : 'mid'})"/>${[-12, 8].map((dy, i) => `<path d="M-24 ${dy}h26" stroke="${on ? '#fff' : 'var(--lit)'}" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="${dy}" r="5" fill="${on ? 'var(--leaf)' : 'var(--lit)'}" ${on ? `class="pulse" style="animation-delay:${i * 0.4}s"` : ''}/>`).join('')}</g>`;

const cake = (x: number, y: number, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-70 60h140v10H-70z" fill="var(--ink)"/><path d="M-56 0h112v60H-56z" fill="var(--lit)"/><path d="M-56 0q0-14 14-14h84q14 0 14 14v8q-9 16-18 0-9 20-19 0-9 14-19 0-9 18-19 0-9 14-18 0-9 18-19 0z" fill="#fff"/><path d="M-56 32h112" stroke="#fff" stroke-width="7"/><circle cy="-24" r="14" fill="var(--sun)"/><path d="M0-38v28M-14-24h28" stroke="#fff" stroke-width="3"/></g>`;

const nana = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M-44 0v-96q44-34 88 0V0z" fill="var(--glow)"/><path d="M-26 0v-78h52V0z" fill="#fff"/><circle cy="-134" r="30" fill="#f0cfae"/><path d="M-32-138q4-34 32-34t32 34q-32-20-64 0z" fill="#fff"/><circle cy="-178" r="15" fill="#fff"/><circle cx="-11" cy="-132" r="8" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="11" cy="-132" r="8" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M-8-116q8 7 16 0" stroke="var(--ink)" stroke-width="3" fill="none"/></g>`;

const floor = '<path d="M0 392h800v900H0z" fill="var(--mid)"/>';
const shop = (id = 0) => state.account?.machines[id]?.status === 'running';

const jar = (x: number, name: string, files: number, open: boolean, exists = true) =>
  `<g transform="translate(${x} 330)" ${exists ? '' : 'opacity=".35"'}><path d="M-74 0v-150q0-22 22-22H52q22 0 22 22V0z" fill="#fff" ${exists ? '' : 'stroke="var(--lit)" stroke-width="5" stroke-dasharray="6 10"'}/><path d="M-62-194H62v24H-62z" fill="var(--${open ? 'glow' : 'ink'})" transform="${open ? 'rotate(-16 -62 -170) translate(0 -14)' : ''}"/>${[...Array(Math.min(4, files))].map((_, i) => `<path d="M${-48 + (i % 2) * 52} ${-64 - ((i / 2) | 0) * 52}h40v40h-40z" fill="var(--${i % 2 ? 'lit' : 'sun'})"/>`).join('')}<text y="52" text-anchor="middle" style="font-size:21px;fill:var(--ink)">${name}</text></g>`;

const key = (x: number, name: string, status: 'on' | 'off' | 'none') =>
  `<g transform="translate(${x} 176)"><path d="M0-42v22" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><g ${status === 'on' ? 'class="swing"' : ''} opacity="${status === 'none' ? 0.2 : 1}"><circle r="24" fill="none" stroke="var(--${status === 'on' ? 'glow' : 'lit'})" stroke-width="13"/><path d="M0 24v92M0 82h24M0 106h30" stroke="var(--${status === 'on' ? 'glow' : 'lit'})" stroke-width="13"/></g>${status === 'off' ? '<path d="M-38-10l76 100M38-10l-76 100" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/>' : ''}<text y="156" text-anchor="middle" style="font-size:20px;fill:var(--ink)">${name}</text></g>`;

const views: Record<string, () => string> = {
  /** The laptop under the counter gives up, and a machine in the cloud takes over. */
  counter: () =>
    `${cloud(560, 130, 1.25)}${box(552, 122, shop())}${shop() ? '<path d="M470 118Q250 90 238 236" stroke="var(--glow)" stroke-width="6" stroke-dasharray="5 13" stroke-linecap="round" fill="none" class="pulse"/>' : ''}${floor}<path d="M96 262h400v150H96z" fill="var(--lit)"/><path d="M80 248h432v26H80z" fill="var(--ink)"/><path d="M150 292h176v104H150z" fill="var(--bg)"/><path d="M186 316h104v60H186z" fill="var(--ink)"/><path d="M176 380h124v9H176z" fill="var(--soft)"/>${shop() ? '<path d="M222 340l14 14 22-24" stroke="var(--leaf)" stroke-width="7" fill="none" stroke-linecap="round"/>' : '<path d="M206 306q-20-26 2-46t0-44M246 306q20-24 0-44t6-40" stroke="var(--soft)" stroke-width="9" fill="none" stroke-linecap="round" class="pulse"/>'}${cake(410, 178, 0.95)}${nana(630, 398)}`,
  shelf: () => {
    const { buckets = {} } = state.account || {};
    const mine = Object.keys(buckets).find((name) => name !== 'odile-recipes');
    return `<path d="M60 334h680v22H60z" fill="var(--ink)"/>${floor}${jar(210, mine ? 'photos' : 'photos?', mine ? buckets[mine].files.length : 0, !!mine && buckets[mine].public, !!mine)}${jar(400, 'recipes', 1, buckets['odile-recipes']?.public)}<g transform="translate(600 334)">${cake(0, -72, 1)}</g>`;
  },
  keys: () => {
    const bo = state.account?.users.bo;
    const status = (id: string) => {
      const found = bo?.keys.find((x: any) => x.id === id);
      return found ? (found.active ? 'on' : 'off') : 'none';
    };
    const crown = bo?.policies.includes('AdministratorAccess');
    return `<rect x="100" y="92" width="420" height="270" rx="14" fill="#fff"/><path d="M130 128h360" stroke="var(--mid)" stroke-width="10" stroke-linecap="round"/>${key(210, 'on the internet', status(LEAKED))}${key(400, 'the oven', status(OVEN))}${floor}<g transform="translate(640 396)"><path d="M-44 0v-98q44-34 88 0V0z" fill="var(--ink)"/><circle cy="-134" r="30" fill="#b98660"/><path d="M-32-136q-2-34 32-34t32 34q-14-14-32-14t-32 14z" fill="var(--ink)"/><path d="M-12-132h5M8-132h5M-9-114q9 ${crown ? 9 : 5} 18 0" stroke="var(--ink)" stroke-width="4" fill="none" stroke-linecap="round"/>${crown ? '<path d="M-28-172l4-34 14 18 10-26 10 26 14-18 4 34z" fill="var(--sun)"/>' : ''}</g>`;
  },
  /** Night. The bill grows while machines that nobody ordered are running. */
  window: () => {
    const miners = (state.account?.machines || []).filter((m: any) => m.name === 'unknown');
    const running = miners.filter((m: any) => m.status === 'running').length;
    const open = state.account?.walls[WALL].rules.some((rule: any) => rule.port === 22);
    return `<rect y="-400" width="800" height="1500" fill="#2f3a56"/>${cloud(540, 116, 1.5, '#46536f')}${[450, 540, 630].map((x, i) => box(x, 116, state.found ? miners[i]?.status === 'running' : false, 'glow')).join('')}<circle cx="110" cy="70" r="30" fill="var(--sun)"/><path d="M90 210h330v240H90z" fill="var(--bg)"/><path d="M70 214l185-92 185 92z" fill="var(--glow)"/><rect x="126" y="256" width="110" height="92" fill="${open ? '#2f3a56' : 'var(--sun)'}"/><path d="M181 256v92M126 302h110" stroke="var(--ink)" stroke-width="6"/>${open ? '<path d="M126 256l-44 18v92l44-18z" fill="var(--sun)" stroke="var(--ink)" stroke-width="5"/>' : ''}<path d="M290 280h80v170h-80z" fill="var(--ink)"/><g transform="translate(600 ${348 - running * 14})"><path d="M-64-70h128v${150 + running * 34}l-16-12-16 12-16-12-16 12-16-12-16 12-16-12-16 12z" fill="#fff"/>${[...Array(3 + running)].map((_, i) => `<path d="M-44 ${-42 + i * 28}h${i > 2 ? 88 : 46}" stroke="var(--${i > 2 ? 'glow' : 'lit'})" stroke-width="10" stroke-linecap="round"/>`).join('')}</g><path d="M0 446h800v900H0z" fill="#232c42"/>`;
  },
  /** One box for every machine, in one or two buildings. */
  queue: () => {
    const { desired = 1, zones = ['a'] } = state.account?.scaling || {};
    const down = state.dark;
    const homes = zones.length > 1 ? [220, 580] : [400];
    const boxes = [...Array(Math.min(8, desired))].map((_, i) => {
      const home = homes[i % homes.length];
      const place = Math.floor(i / homes.length);
      const off = down && homes.length > 1 && i % 2 === 0;
      return box(home - 78 + (place % 3) * 78, 88 + Math.floor(place / 3) * 58, !off);
    });
    return `${homes.map((x, i) => `${cloud(x, 118, 1.35, down && !i ? 'var(--soft)' : '#fff')}<text x="${x}" y="232" text-anchor="middle" style="font-size:20px;fill:var(--ink)">zone ${'ab'[i]}</text>`).join('')}${boxes.join('')}${floor}${cake(400, 312, 1)}${[
      ...Array(11),
    ]
      .map((_, i) =>
        Math.abs(i - 5) < 1
          ? ''
          : `<g transform="translate(${20 + i * 76} ${430 + (i % 2) * 12})"><circle cy="-58" r="18" fill="var(--${['ink', 'glow', 'soft'][i % 3]})"/><path d="M-26 40v-52q26-28 52 0v52z" fill="var(--${['ink', 'glow', 'soft'][i % 3]})"/></g>`,
      )
      .join('')}`;
  },
};

export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '60 -160 680 822' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice"><rect y="-700" width="800" height="1800" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const candles = [1, 2, 3, 4, 5].map(
    (n) =>
      `<path d="M${690 + n * 26} 196v-34" stroke="var(--glow)" stroke-width="8" stroke-linecap="round"/>${lit(n) ? `<path d="M${690 + n * 26} 154q-9-12 0-24 9 12 0 24z" fill="#ff7f1f" class="flame" style="animation-delay:-${n * 0.37}s"/>` : ''}`,
  );
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--sun)"/><circle cx="960" cy="70" r="40" fill="#fff"/><g class="drift">${cloud(470, 110, 0.8)}${cloud(980, 260, 0.9)}</g><g class="drift back">${cloud(770, 330, 2.1)}</g><g class="wobble"><g transform="translate(768 250)"><path d="M-92-54H92V46H-92z" fill="var(--lit)"/><path d="M-92-54q0-16 16-16H76q16 0 16 16v12q-13 24-26 0-13 28-27 0-13 20-26 0-13 26-27 0-13 20-26 0-13 26-26 0-13 20-26 0z" fill="#fff"/><path d="M-92 4H92" stroke="#fff" stroke-width="10"/><path d="M-120 46h240v14h-240z" fill="var(--ink)"/></g>${candles.join('')}</g><path d="M0 446h1100v14H0z" fill="var(--ink)"/></svg>`;
}
