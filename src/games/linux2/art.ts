/** Pictures for First Winter. The only light story on the site, because there is so much snow. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

const flakes = (count: number) =>
  [...Array(count)]
    .map(
      (_, i) =>
        `<circle class="flake" style="animation-delay:-${(i * 0.7) % 9}s;animation-duration:${7 + (i % 5)}s" cx="${(i * 197) % 820}" cy="${(i * 71) % 460}" r="${2 + (i % 3) * 1.4}" fill="#fff"/>`,
    )
    .join('');
const ground =
  '<path d="M0 396q200-34 420-10t380-14v700H0z" fill="#fff"/><path d="M0 430q240-26 460-4t340-10v700H0z" fill="var(--bg)"/>';

/** One file on the wall: three little doors for owner, group and everybody else. */
function card(name: string, x: number, mode: number, good: number): string {
  const right = mode === good;
  return `<g transform="translate(${x} 96)"><rect width="176" height="236" rx="10" fill="#fff"/><rect width="176" height="44" rx="10" fill="var(--${right ? 'ink' : 'glow'})"/><text x="88" y="30" text-anchor="middle" style="font-size:21px;fill:#fff">${name}</text>${[
    'you',
    'group',
    'others',
  ]
    .map((who, row) => {
      const digit = (mode >> (6 - row * 3)) & 7;
      const y = 62 + row * 56;
      return `<text x="14" y="${y + 28}" style="font-size:18px;fill:var(--soft)">${who}</text>${[
        [4, 'r'],
        [2, 'w'],
        [1, 'x'],
      ]
        .map(
          ([bit, letter], i) =>
            `<rect x="${72 + i * 32}" y="${y + 6}" width="28" height="32" rx="5" fill="var(--${digit & +bit ? (row === 2 ? 'glow' : 'lit') : 'bg'})"/><text x="${86 + i * 32}" y="${y + 29}" text-anchor="middle" style="font-size:20px;fill:${digit & +bit ? '#fff' : 'var(--mid)'}">${letter}</text>`,
        )
        .join('')}`;
    })
    .join('')}</g>`;
}

const person = (x: number, coat: string, hat: string) =>
  `<g transform="translate(${x} 400)"><path d="M-34 8v-104q34-30 68 0V8z" class="breathe" fill="var(--${coat})"/><g class="breathe"><g class="nod"><circle cy="-126" r="25" fill="#f3d9c4"/><path d="M-28-134q2-32 28-32t28 32z" fill="var(--${hat})"/><circle cy="-170" r="8" fill="#fff"/><path d="M-10-124h4M6-124h4" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/></g><path d="M-30-98h60v14h-60z" fill="var(--${hat})"/></g></g>`;
/** A window with the winter behind it. */
const outside = (x: number, y: number, wide: number, high: number) =>
  `<svg x="${x}" y="${y}" width="${wide}" height="${high}" viewBox="0 0 ${wide} ${high}"><rect width="${wide}" height="${high}" fill="var(--soft)"/>${[...Array(26)].map((_, i) => `<circle class="flake" style="animation-delay:-${(i * 0.7) % 9}s;animation-duration:${5 + (i % 4)}s" cx="${(i * 97) % wide}" cy="${high / 2}" r="${3 + (i % 3) * 1.4}" fill="#fff"/>`).join('')}</svg><path d="M${x} ${y}h${wide}v${high}h-${wide}zM${x + wide / 2} ${y}v${high}" fill="none" stroke="var(--ink)" stroke-width="10"/>`;

/** The boiler. It is blue and asleep until the heater service runs. */
function boiler(): string {
  const on = state.services?.heater?.active;
  const known = state.osk;
  return `<rect x="250" y="96" width="300" height="290" rx="34" fill="var(--${on ? 'glow' : 'lit'})"/><path d="M300 96V20h60v76M440 96V-600h60v696" fill="none" stroke="var(--${on ? 'glow' : 'lit'})" stroke-width="26"/><circle cx="400" cy="190" r="56" fill="#fff"/><g class="${on ? 'flutter' : 'shiver'}"><path d="M400 190l${on ? '32-34' : '-38-18'}" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/></g><circle cx="400" cy="190" r="7" fill="var(--ink)"/><rect x="320" y="278" width="160" height="78" rx="12" fill="var(--ink)"/>${on ? [345, 378, 411, 444].map((x, i) => `<path d="M${x} 350q-16-26 4-50 2 16 12 22 10 14-4 28z" fill="#ffc15a" class="flame" style="animation-delay:-${i * 0.45}s"/>`).join('') : '<path d="M340 340h120" stroke="var(--soft)" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 13"/>'}${person(626, known ? 'glow' : 'ink', 'soft')}${known ? '<g transform="translate(668 296) rotate(24)"><path d="M0 0v62" stroke="var(--ink)" stroke-width="11" stroke-linecap="round"/><path d="M-15-24q-4 26 15 26t15-26l-9 12H-6z" fill="var(--ink)"/></g>' : ''}`;
}

/** Three rooms side by side, seen through the wall. */
function rooms(): string {
  return ['kitchen', 'lab', 'bunks']
    .map((name, i) => {
      const warm = state.warm?.[name];
      const x = 118 + i * 192;
      const inside = [
        '<path d="M28 150h120M44 150v44M132 150v44" stroke="var(--ink)" stroke-width="8"/><path d="M60 150v-24h36v24zM104 150v-14h22v14z" fill="var(--soft)"/>',
        '<path d="M28 158h120" stroke="var(--ink)" stroke-width="8"/><path d="M52 154l14-34v-20h16v20l14 34z" fill="var(--lit)"/><path d="M112 154v-46h16v46z" fill="var(--soft)"/>',
        '<path d="M30 80v114M146 80v114M30 110h116M30 170h116" stroke="var(--ink)" stroke-width="8"/><path d="M38 104h100v-14H60q-20 0-22 14zM38 164h100v-14H60q-20 0-22 14z" fill="var(--soft)"/>',
      ][i];
      return `<g transform="translate(${x} 136)"><rect width="176" height="210" rx="6" fill="${warm ? '#ffdf9e' : 'var(--mid)'}"/>${warm ? '<circle cx="88" cy="34" r="16" fill="#ffc15a" class="pulse"/>' : '<path d="M14 0l7 24 7-24zM40 0l6 17 6-17zM140 0l7 26 7-26z" fill="#fff"/>'}${inside}<text x="88" y="240" text-anchor="middle" style="font-size:20px;fill:var(--ink)">${name}</text></g>`;
    })
    .join('');
}

const base = (lit: boolean[]) =>
  `<path d="M150 392a130 130 0 0 1 260 0z" fill="var(--lit)"/><path d="M400 392a92 92 0 0 1 184 0z" fill="var(--soft)"/><path d="M572 392v-86h96v86z" fill="var(--lit)"/><path d="M562 310l58-44 58 44z" fill="var(--ink)"/><path d="M262 392v-52q18-18 36 0v52z" fill="var(--ink)"/><path d="M494 300V150" stroke="var(--ink)" stroke-width="7"/><circle cx="494" cy="146" r="9" fill="var(--glow)" class="pulse"/>${[
    [196, 330],
    [336, 330],
    [446, 344],
    [510, 344],
    [606, 336],
  ]
    .map(
      ([x, y], i) =>
        `<circle cx="${x + 10}" cy="${y}" r="17" fill="${lit[i] ? '#ffc15a' : 'var(--ink)'}"/>${lit[i] ? `<circle cx="${x + 10}" cy="${y}" r="30" fill="#ffc15a" opacity=".35" class="pulse"/>` : ''}`,
    )
    .join('')}`;

const views: Record<string, () => string> = {
  pantry: () => {
    const files = state.root?.d.office?.d || {};
    return `${outside(60, -150, 680, 510)}<path d="M0 360h800v600H0z" fill="var(--mid)"/>${card('pantry', 100, files['pantry.txt']?.mode ?? 0o640, 0o640)}${card('medical', 312, files['medical.txt']?.mode ?? 0o660, 0o660)}${card('rota', 524, files['rota.txt']?.mode ?? 0o644, 0o644)}`;
  },
  boiler: () =>
    `${outside(90, 60, 130, 170)}<path d="M0 384h800v600H0z" fill="var(--mid)"/>${boiler()}`,
  rooms: () =>
    `${ground}<path d="M86 116L400 26l314 90v26H86z" fill="var(--ink)"/><path d="M100 136h600v232H100z" fill="#fff"/>${rooms()}${flakes(40)}`,
  storm: () => {
    const safe = Object.keys(state.jobs || {}).length;
    return `${base([true, safe > 0, true, safe > 1, safe > 1])}${ground}${flakes(110)}`;
  },
};

/** Beside the story the picture is tall and narrow, so everything is drawn a little smaller. */
export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '80 -170 640 780' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice"><rect y="-700" width="800" height="1800" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><circle cx="930" cy="110" r="56" fill="#fff"/><path d="M380 400l170-210 90 92 110-150 190 210 160-90v148z" fill="var(--mid)"/><path d="M750 132l-46 63 30 14 24-18 28 26 18-28z" fill="#fff"/><g transform="translate(352 14)">${base([1, 2, 3, 4, 5].map(lit))}</g><path d="M0 404q300-40 560-10t540-14v80H0z" fill="#fff"/>${[...Array(26)].map((_, i) => `<circle class="flake" style="animation-delay:-${(i * 0.7) % 9}s" cx="${(i * 197) % 1100}" cy="${(i * 61) % 400}" r="${2 + (i % 3) * 1.5}" fill="#fff"/>`).join('')}</svg>`;
}
