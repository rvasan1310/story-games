/** Pictures for The Inspector. Each one shows what the player has found, closed or proved so far. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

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

const label = (x: number, y: number, text: string, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:18px;${extra}">${text}</text>`;

/** Monday: the desk, and the papers that get locked. */
function desk(): string {
  const here = (name: string) => state.here?.(name);
  const vault = !!here('vault.txt.gpg');
  const route = here('route.txt.gpg')?.secret?.opens === 'fenwick';
  const papers = state.replies
    ? reply(250, 1) + reply(385, 2)
    : sheet(262, 296, 'gate codes', vault) +
      (vault && !here('vault.txt') ? sheet(396, 296, 'route', route) : '');
  return `<rect x="282" y="20" width="198" height="170" rx="8" fill="var(--bg)"/><path d="M282 150q50-50 94-20t104-30v82q0 8-8 8H290q-8 0-8-8z" fill="var(--leaf)" opacity=".55"/><circle cx="430" cy="62" r="20" fill="var(--sun)"/><path d="M381 20v170M282 105h198" stroke="var(--mid)" stroke-width="8"/><rect x="282" y="20" width="198" height="170" rx="8" fill="none" stroke="var(--mid)" stroke-width="10"/>${crane(585, 72)}<path d="M0 280h800v620H0z" fill="var(--mid)"/><path d="M0 280h800v12H0z" fill="var(--lit)"/><path d="M88 214h170q10 0 10 10v56H78v-56q0-10 10-10z" fill="var(--lit)"/><path d="M104 240h138" stroke="var(--ink)" stroke-width="7" opacity=".5"/>${biscuit(158, 170)}${papers}`;
}

/** Tuesday: a map of the network on the wall. The two strangers appear when the player finds them. */
function map(): string {
  const spots: [number, number, string, string][] = [
    [190, 66, 'gates', 'lit'],
    [330, 54, 'office', 'lit'],
    [470, 66, 'vet', 'lit'],
    [190, 226, 'tickets', state.patched ? 'leaf' : state.fish ? 'alarm' : 'lit'],
  ];
  if (state.found)
    spots.push(
      [330, 240, state.fish ? 'fish' : '?', 'alarm'],
      [470, 226, state.fish ? 'karaoke' : '?', state.fish ? 'lit' : 'alarm'],
    );
  const boxes = spots.map(
    ([x, y, name, colour]) =>
      `<path d="M330 146L${x} ${y}" stroke="var(--mid)" stroke-width="6"/><g ${colour === 'alarm' ? 'class="pulse"' : ''}><rect x="${x - 46}" y="${y - 24}" width="92" height="48" rx="9" fill="var(--${colour})"/></g>${label(x, y + 7, name, 'fill:var(--bg);font-weight:700')}`,
  );
  return `<rect x="112" y="8" width="436" height="282" rx="10" fill="var(--bg)" stroke="var(--mid)" stroke-width="8"/>${boxes.join('')}<circle cx="330" cy="146" r="26" fill="var(--ink)"/><path d="M318 146h24M330 134v24" stroke="var(--bg)" stroke-width="5"/>${crane(640, 96)}<path d="M0 372h800v600H0z" fill="var(--mid)"/><path d="M0 372h800v12H0z" fill="var(--lit)"/><rect x="236" y="356" width="196" height="70" rx="10" fill="var(--ink)" opacity=".8"/><path d="M304 356v-14h60v14" stroke="var(--ink)" stroke-width="8" fill="none" opacity=".8"/>${biscuit(330, 316, 0.95)}`;
}

const thief = (x: number, y: number) =>
  `<g class="pulse"><circle cx="${x}" cy="${y}" r="15" fill="var(--alarm)"/></g><circle cx="${x}" cy="${y}" r="6" fill="var(--bg)"/>`;
const door = (x: number, y: number) =>
  `<rect x="${x - 15}" y="${y - 15}" width="30" height="30" rx="5" fill="var(--leaf)"/><path d="M${x - 7} ${y}l5 6 9-12" stroke="var(--bg)" stroke-width="5" fill="none"/>`;

/** Wednesday: the zoo from above. One big room at first, and then five small ones. */
function plan(): string {
  const things = `${label(200, 300, 'thermometer')}${label(490, 122, 'gates')}${label(490, 262, 'vet')}`;
  if (!state.split) {
    const gone = state.stolen || 0;
    const reach = [
      [490, 82],
      [490, 222],
    ].slice(0, gone);
    return `<rect x="104" y="30" width="470" height="320" rx="14" fill="var(--bg)" stroke="var(--ink)" stroke-width="10"/>${reach.map(([x, y]) => `<path d="M200 262L${x} ${y}" stroke="var(--alarm)" stroke-width="7" stroke-dasharray="4 13" stroke-linecap="round" class="pulse"/>`).join('')}${[82, 222].map((y, i) => `<circle cx="490" cy="${y}" r="18" fill="var(--${gone > i ? 'alarm' : 'lit'})"/>`).join('')}${thief(200, 262)}${things}${crane(640, 130)}<path d="M0 420h800v600H0z" fill="var(--mid)"/>${biscuit(330, 400, 0.8)}`;
  }
  const shut = state.routed === 'deny';
  const wall = `stroke="var(--${shut ? 'ink' : 'mid'})" stroke-width="${shut ? 12 : 5}" ${shut ? '' : 'stroke-dasharray="14 12"'}`;
  const room = (x: number, y: number, w: number, h: number, name: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--bg)" ${wall}/>${label(x + w / 2, y + h - 16, name)}`;
  const open = state.rules.length;
  return `${room(104, 20, 210, 108, 'visitors')}${room(104, 152, 210, 108, 'keepers')}${room(104, 284, 210, 108, 'gadgets')}${room(410, 20, 176, 226, 'servers')}${room(410, 270, 176, 122, state.outside ? 'tickets' : '')}<rect x="338" y="150" width="48" height="112" rx="8" fill="var(--glow)"/>${[168, 188, 208, 228, 246].map((y, i) => `<circle cx="352" cy="${y}" r="4" fill="var(--${shut && i > open ? 'alarm' : 'sun'})"/>`).join('')}${label(498, 62, 'gates')}${label(498, 120, 'alarm')}${label(498, 178, 'records')}${open > 0 ? `<path d="M314 196h24M386 196h12V58h12" stroke="var(--leaf)" stroke-width="7" fill="none"/>${door(314, 196)}` : ''}${open > 1 ? `<path d="M314 322h46v-60M386 214h12v-98h12" stroke="var(--leaf)" stroke-width="7" fill="none"/>${door(314, 322)}` : ''}${state.machine === 'thermometer' ? thief(160, 322) : ''}${crane(642, 130)}<path d="M0 420h800v600H0z" fill="var(--mid)"/>${biscuit(250, 412, 0.55)}`;
}

/** Thursday: one big screen. First far too many lines, then counted, and then one that stands out. */
function watch(): string {
  const lines = [...Array(17)]
    .map(
      (_, i) =>
        `<path d="M150 ${50 + i * 13}h${70 + ((i * 97) % 130)}m16 0h${60 + ((i * 59) % 110)}" stroke="var(--${i % 5 ? 'mid' : 'lit'})" stroke-width="6" stroke-linecap="round"/>`,
    )
    .join('');
  const bar = (i: number, height: number, odd: boolean) =>
    `<rect x="${158 + i * 66}" y="${264 - height}" width="44" height="${height}" rx="5" fill="var(--${odd ? 'alarm' : 'lit'})" ${odd ? 'class="pulse"' : ''}/>`;
  const bars = (heights: number[], odd: number) =>
    heights.map((height, i) => bar(i, height, i === odd)).join('');
  const person = (i: number, odd: boolean) =>
    `<g transform="translate(${172 + (i % 7) * 50} ${84 + Math.floor(i / 7) * 92})"><circle cy="0" r="13" fill="var(--${odd ? 'alarm' : 'lit'})"/><path d="M-20 44q2-28 20-28t20 28z" fill="var(--${odd ? 'alarm' : 'lit'})"/></g>`;
  const path = ['signin', 'phone', 'mail', 'gates'].map((name, i) => {
    const x = 180 + i * 92;
    const last = i === 3;
    return `${i ? `<path d="M${x - 62} 140h30" stroke="var(--alarm)" stroke-width="7"/>` : ''}<rect x="${x - 34}" y="110" width="68" height="60" rx="9" fill="var(--${last ? 'leaf' : 'alarm'})"/>${last ? `<path d="M${x - 14} 140l10 12 18-24" stroke="var(--bg)" stroke-width="7" fill="none"/>` : `<path d="M${x - 12} 128l24 24m0-24l-24 24" stroke="var(--bg)" stroke-width="7"/>`}${label(x, 200, name)}`;
  });
  const inside = state.alarm
    ? `${bars([18, 18, 200], 2)}<path d="M140 130h390" stroke="var(--ink)" stroke-width="4" stroke-dasharray="10 9"/>${label(452, 122, 'wake me up')}`
    : state.followed
      ? path.join('')
      : state.sprayed
        ? [...Array(14)].map((_, i) => person(i, i === 13)).join('')
        : state.stranger
          ? bars([32, 20, 190], 2)
          : state.counted
            ? bars([200, 62, 40, 22, 16], -1)
            : lines;
  return `<rect x="112" y="14" width="446" height="282" rx="14" fill="var(--ink)"/><rect x="126" y="28" width="418" height="254" rx="6" fill="var(--bg)"/>${inside}<path d="M300 296h70v52h-70z" fill="var(--ink)"/>${crane(630, 96)}<path d="M0 348h800v600H0z" fill="var(--mid)"/><path d="M0 348h800v12H0z" fill="var(--lit)"/>${biscuit(190, 310, 0.8)}<path d="M470 316h44v44h-44z" fill="var(--glow)"/><path d="M514 324q22 0 16 18-4 8-16 7" stroke="var(--glow)" stroke-width="7" fill="none"/>`;
}

/** Friday: the back gate, before sunrise. The van comes when the report is signed. */
function gate(): string {
  const done = [
    ['risks', (state.sums || 0) > 1],
    ['rules', state.ruled],
    ['proof', state.proof === 'good'],
    ['signed', state.signed],
  ] as [string, boolean][];
  const light = done.filter(([, ok]) => ok).length;
  const board = done.map(
    ([name, ok], i) =>
      `<rect x="136" y="${72 + i * 46}" width="28" height="28" rx="5" fill="var(--deep)" stroke="var(--lit)" stroke-width="4"/>${ok ? `<path d="M142 ${87 + i * 46}l7 8 15-22" stroke="var(--glow)" stroke-width="7" fill="none" stroke-linecap="round"/>` : ''}<text x="178" y="${93 + i * 46}" style="font-size:22px">${name}</text>`,
  );
  if (state.proof === 'bad')
    board.push(
      '<path d="M142 170l16 16m0-16l-16 16" stroke="var(--alarm)" stroke-width="7" stroke-linecap="round"/>',
    );
  const van = state.signed
    ? '<g class="arrive"><path d="M318 212h150q12 0 16 10l26 52v66H318z" fill="var(--leaf)"/><path d="M432 226h36q6 0 8 6l18 40h-62z" fill="var(--bg)"/><circle cx="360" cy="342" r="22" fill="var(--ink)"/><circle cx="464" cy="342" r="22" fill="var(--ink)"/><circle cx="360" cy="342" r="8" fill="var(--bg)"/><circle cx="464" cy="342" r="8" fill="var(--bg)"/><circle cx="506" cy="300" r="8" fill="var(--sun)"/></g>'
    : '<path d="M330 344V180M400 344V180M470 344V180M540 344V180M320 200h232M320 320h232" stroke="var(--lit)" stroke-width="9" stroke-linecap="round"/>';
  return `<rect y="-300" width="800" height="700" fill="var(--sun)" opacity="${light * 0.12}"/><circle cx="430" cy="${330 - light * 34}" r="56" fill="var(--sun)" opacity="${0.35 + light * 0.15}"/><path d="M0 300q220-60 420-20t380-26v700H0z" fill="var(--leaf)" opacity=".55"/><path d="M0 344h800v600H0z" fill="var(--mid)"/>${van}<rect x="112" y="34" width="182" height="226" rx="10" fill="var(--bg)" stroke="var(--lit)" stroke-width="8"/><rect x="172" y="18" width="62" height="30" rx="7" fill="var(--ink)" opacity=".8"/>${board.join('')}${crane(640, 110)}<path d="M112 340h196v80H112z" fill="var(--lit)"/><path d="M112 340h196v14H112z" fill="var(--ink)" opacity=".35"/>${biscuit(204, 326, 0.8)}<path d="M112 372h196v50H112z" fill="var(--lit)"/><path d="M140 384v30M180 384v30M222 384v30M264 384v30" stroke="var(--ink)" stroke-width="6" opacity=".3"/>`;
}

const views: Record<string, () => string> = { desk, map, plan, watch, gate };

export const scene = () => {
  const viewBox = wideScreen.matches ? '78 -70 610 712' : '0 0 800 460';
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect y="-300" width="800" height="1200" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;
};

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const boxes = [1, 2, 3, 4, 5].map((n) => {
    const y = 88 + n * 50;
    return `<rect x="640" y="${y}" width="30" height="30" rx="5" fill="var(--deep)" stroke="var(--lit)" stroke-width="4"/>${lit(n) ? `<path d="M646 ${y + 15}l8 9 16-24" stroke="var(--glow)" stroke-width="7" fill="none" stroke-linecap="round"/>` : ''}<path d="M690 ${y + 15}h${[150, 120, 160, 110, 140][n - 1]}" stroke="var(--mid)" stroke-width="9" stroke-linecap="round"/>`;
  });
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><rect x="600" y="60" width="280" height="360" rx="14" fill="var(--lit)"/><rect x="616" y="86" width="248" height="318" rx="5" fill="var(--bg)"/><rect x="690" y="42" width="100" height="42" rx="9" fill="var(--ink)" opacity=".8"/>${boxes.join('')}${crane(975, 130)}<path d="M0 392h1100v68H0z" fill="var(--mid)"/><path d="M0 392h1100v10H0z" fill="var(--lit)"/>${biscuit(520, 350, 0.95)}</svg>`;
}
