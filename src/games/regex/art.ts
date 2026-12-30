/** Pictures for The Room of Lost Letters. Every solved task changes something in them. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

const at = () => state.step || 0;

const letter = (x: number, y: number, scale = 1, found = false, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})"><g ${found ? `class="flutter" style="animation-delay:-${(x + y) % 3}s"` : ''}><rect x="-50" y="-33" width="100" height="66" rx="3" fill="var(--${found ? 'sun' : 'bg'})"/><path d="M-34 2h40M-34 15h28" stroke="var(--${found ? 'ink' : 'lit'})" stroke-width="6" stroke-linecap="round"/><path d="M22-24h19v22H22z" fill="var(--stamp)"/></g></g>`;

const person = (x: number, y: number, coat: string, skin: string, hair: string) =>
  `<g transform="translate(${x} ${y})"><path class="breathe" d="M-46 8v-102q46-36 92 0V8z" fill="var(--${coat})"/><g class="breathe"><g class="nod"><circle cy="-132" r="30" fill="${skin}"/>${hair}</g></g></g>`;
/** Mr. Pell: a bald head, a white beard and round glasses. */
const pell = (x: number, y: number) =>
  person(
    x,
    y,
    'soft',
    '#e8c3a2',
    '<path d="M-28-124q2 36 28 36t28-36q-28 14-56 0z" fill="#fff"/><path d="M-20-138h14M6-138h14" stroke="var(--ink)" stroke-width="4"/><circle cx="-12" cy="-138" r="9" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="12" cy="-138" r="9" fill="none" stroke="var(--ink)" stroke-width="3"/>',
  );
/** Juno: a bicycle cap and a mail bag. */
const juno = (x: number, y: number) =>
  person(
    x,
    y,
    'glow',
    '#8a5a3c',
    '<path d="M-31-134q0-34 31-34t31 34z" fill="var(--stamp)"/><path d="M26-140h26v8H26z" fill="var(--stamp)"/><circle cx="-10" cy="-126" r="4" fill="var(--ink)"/><circle cx="12" cy="-126" r="4" fill="var(--ink)"/><path d="M-8-112q9 8 18 0" stroke="var(--ink)" stroke-width="3" fill="none"/><path d="M-38-88L34-34" stroke="var(--ink)" stroke-width="7"/><path d="M8-46h46v36H8z" fill="var(--sun)"/>',
  );

const lamp = (x: number) =>
  `<path d="M${x}-700v742" stroke="var(--ink)" stroke-width="5"/><path d="M${x - 44} 74q8-34 44-34t44 34z" fill="var(--ink)"/><path d="M${x - 40} 74h80l120 330h-320z" fill="var(--sun)" opacity=".3"/><path class="pulse" d="M${x - 40} 74h80l120 330h-320z" fill="var(--sun)" opacity=".12"/><circle cx="${x}" cy="78" r="12" fill="var(--sun)"/>`;
const floor = (y = 396) => `<path d="M0 ${y}h800v900H0z" fill="var(--mid)"/>`;

const views: Record<string, () => string> = {
  /** Pigeonholes. More letters light up with every pattern. */
  shelf: () => {
    const lit = [8, 3, 13, 6, 17, 1, 11, 15, 4, 19].slice(0, at() * 1.6);
    const holes = [...Array(20)].map((_, i) => {
      const x = 118 + (i % 5) * 108;
      const y = 70 + Math.floor(i / 5) * 84;
      return `<rect x="${x - 48}" y="${y - 36}" width="96" height="72" fill="var(--soft)"/>${(i * 7) % 6 === 5 ? '' : letter(x, y + 8, 0.74, lit.includes(i), ((i * 5) % 7) - 3)}`;
    });
    return `${floor()}<g transform="translate(8 38) scale(.9)"><path d="M60 24h560v352H60z" fill="var(--ink)"/>${holes.join('')}</g>${pell(642, 404)}`;
  },
  /** The sorting machine. Letters go in at the top, and the right ones come out lit. */
  sorter: () => {
    const done = Math.min(5, at());
    return `${floor()}<path d="M70 306h660v24H70z" fill="var(--ink)"/>${[110, 230, 350, 470, 590, 690].map((x) => `<circle cx="${x}" cy="342" r="16" fill="var(--soft)"/><g class="turn"><circle cx="${x}" cy="342" r="16" fill="none"/><path d="M${x} 330v24M${x - 12} 342h24" stroke="var(--ink)" stroke-width="4"/></g>`).join('')}<path d="M236 60h150l-28 60h-94z" fill="var(--lit)"/>${letter(311, 54, 0.7, false, -12)}<rect x="196" y="116" width="230" height="192" rx="10" fill="var(--glow)"/><rect x="222" y="140" width="178" height="60" rx="5" fill="var(--ink)"/><text x="311" y="180" text-anchor="middle" style="font-size:30px;fill:var(--sun)">${['?', 'gr[ae]y', 'KB-204', '{4}', '\\b', '[^ ]'][done]}</text>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${243 + i * 34}" cy="232" r="11" fill="var(--${i < done ? 'sun' : 'ink'})"/>`).join('')}<path d="M222 262h178v22H222z" fill="var(--ink)"/>${letter(120, 274, 0.72)}${done ? letter(482, 274, 0.72, true) : ''}${done > 2 ? letter(562, 274, 0.72, true, 3) : ''}${juno(664, 398)}`;
  },
  /** His ship. The windows light up while you read. */
  ship: () => {
    const lit = Math.min(5, at());
    const snow = [...Array(46)]
      .map(
        (_, i) =>
          `<circle cx="${(i * 173) % 800}" cy="${((i * 97) % 760) - 340}" r="${2 + (i % 3)}" fill="#fff" class="flake" style="animation-delay:-${(i * 0.37) % 6}s"/>`,
      )
      .join('');
    return `<rect y="-700" width="800" height="1800" fill="#22304a"/><circle cx="640" cy="76" r="38" fill="#f4efd8"/>${snow}<path d="M150 292h470l-58 96H204z" fill="var(--stamp)"/><path d="M150 292h470l-10 18H160z" fill="#fff"/><path d="M250 222h250v70H250z" fill="var(--bg)"/><path d="M306 164h130v58H306z" fill="var(--bg)"/><path d="M448 128h40v94h-40z" fill="#14100c"/><path d="M448 144h40v18h-40z" fill="var(--stamp)"/>${[280, 328, 376, 424, 472].map((x, i) => `<circle cx="${x}" cy="256" r="14" fill="${i < lit ? 'var(--sun)' : '#22304a'}"/>`).join('')}<path d="M326 180h90v24h-90z" fill="${lit > 4 ? 'var(--sun)' : '#22304a'}"/><path d="M468 118q-8-24 14-36t2-40" stroke="#c4cad6" stroke-width="11" stroke-linecap="round" fill="none" opacity=".6"/><path d="M0 372${'q25-15 50 0t50 0'.repeat(8)}v900H0z" fill="#16233b"/><path d="M0 408${'q25-15 50 0t50 0'.repeat(8)}v900H0z" fill="#101a2e"/>`;
  },
  /** The table from above. Mixed up, until the dates are turned around. */
  table: () => {
    const sorted = at() > 2;
    const found = at() > 4;
    const all = [...Array(24)].map((_, i) => {
      const x = 130 + (i % 6) * 108;
      const y = 76 + Math.floor(i / 6) * 92;
      return sorted
        ? letter(x, y, 0.82, found && i === 9)
        : letter(
            x + ((i * 37) % 50) - 25,
            y + ((i * 53) % 44) - 22,
            0.82,
            false,
            ((i * 47) % 70) - 35,
          );
    });
    return `<rect y="-700" width="800" height="1800" fill="var(--soft)"/><rect x="50" y="8" width="700" height="430" rx="12" fill="var(--lit)"/>${all.map((one, i) => (i % 5 === 2 ? `<g class="breathe" style="animation-delay:-${i % 4}s">${one}</g>` : one)).join('')}`;
  },
  /** Number 14, at the top of fourteen steps. */
  door: () => {
    const there = at() > 5;
    const steps = [...Array(6)]
      .map(
        (_, i) =>
          `<path d="M${540 + i * 27} ${330 + i * 14}h28v900h-28z" fill="var(--${i % 2 ? 'mid' : 'lit'})"/>`,
      )
      .join('');
    return `<circle cx="690" cy="92" r="42" fill="var(--sun)"/><path d="M0 398h800v900H0z" fill="#6f9fb0"/><path d="M0 330h541v900H0z" fill="var(--mid)"/>${steps}<path d="M90 118h340v212H90z" fill="var(--bg)"/><path d="M66 122l194-92 194 92z" fill="var(--stamp)"/><path d="M286 184h88v146h-88z" fill="#2f7d4f"/><circle cx="358" cy="262" r="6" fill="var(--sun)"/><text x="330" y="172" text-anchor="middle" style="font-size:25px;fill:var(--ink)">14</text><rect x="126" y="176" width="112" height="82" fill="var(--${there ? 'sun' : 'soft'})"/><path d="M182 176v82M126 217h112" stroke="var(--bg)" stroke-width="7"/>${there ? '<g fill="var(--glow)" class="pulse"><path d="M118 140v-44l30-8v42" fill="none" stroke="var(--glow)" stroke-width="6"/><circle cx="110" cy="140" r="9"/><circle cx="140" cy="131" r="9"/></g>' + letter(412, 306, 0.6, true, -6) : ''}<g transform="translate(498 176)"><path d="M-6 0h12v160H-6z" fill="var(--ink)"/><path d="M-66-28H66V14H-66z" fill="var(--glow)"/><text y="2" text-anchor="middle" style="font-size:19px;fill:#fff">${at() ? 'HARBOR RISE' : '? ? ?'}</text></g>`;
  },
};

export const scene = () => {
  const { room } = chapter();
  const lit = room === 'shelf' || room === 'sorter';
  // On a computer the picture is half the window. In a tall, narrow one, show more floor and ceiling,
  // so that nobody at the side is cut off.
  const height = Math.max(822, (680 * (innerHeight - 60)) / (innerWidth / 2));
  const view = wideScreen.matches ? `60 ${251 - height / 2} 680 ${height}` : '0 0 800 460';
  return `<svg viewBox="${view}" preserveAspectRatio="xMidYMid slice"><rect y="-700" width="800" height="1800" fill="var(--deep)"/>${lit ? lamp(room === 'shelf' ? 642 : 580) : ''}${views[room]()}</svg>`;
};

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const back = [
    [500, 92, -14],
    [1010, 118, 16],
    [1040, 330, -10],
    [640, 66, 7],
    [880, 60, -6],
  ];
  const lines = [1, 2, 3, 4, 5]
    .map((n) => {
      const width = [150, 196, 120, 176, 98][n - 1];
      return `<path d="M604 ${206 + n * 30}h${width}" stroke="var(--${lit(n) ? 'glow' : 'mid'})" stroke-width="12" stroke-linecap="round"/>`;
    })
    .join('');
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--lit)"/>${back.map(([x, y, turn]) => letter(x, y, 1.5, false, turn)).join('')}<g class="slide"><g transform="translate(44 0) rotate(-4 750 260)"><rect x="560" y="126" width="380" height="262" rx="8" fill="var(--soft)" opacity=".35" transform="translate(8 12)"/><rect x="560" y="126" width="380" height="262" rx="8" fill="var(--bg)"/><path d="M560 132l190 92 190-92" fill="none" stroke="var(--mid)" stroke-width="6"/><path d="M842 148h74v88h-74z" fill="var(--stamp)"/><path d="M852 158h54v68h-54z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 6"/><text x="879" y="206" text-anchor="middle" style="font-size:44px;fill:#fff">?</text>${lines}<circle cx="826" cy="214" r="38" fill="none" stroke="var(--ink)" stroke-width="5" opacity=".55"/><path d="M746 200q14-10 28 0t28 0M746 218q14-10 28 0t28 0M746 236q14-10 28 0t28 0" stroke="var(--ink)" stroke-width="5" fill="none" opacity=".55"/></g></g></svg>`;
}
