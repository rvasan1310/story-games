/** Pictures for Ten Thousand Phones. Each scene shows how far the player has got. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';

const water =
  '<path d="M0 404q50-16 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v600H0z" fill="var(--mid)"/><path d="M0 428q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v600H0z" fill="var(--bg)"/>';
const phone = (x: number, y: number, on: boolean, i = 0) =>
  `<g transform="translate(${x} ${y})"><rect x="-13" y="-22" width="26" height="44" rx="5" fill="var(--${on ? 'glow' : 'mid'})" ${on ? `class="pulse" style="animation-delay:${(i % 5) * 0.3}s"` : ''}/><path d="M-6-14H6" stroke="var(--bg)" stroke-width="3"/></g>`;

const stage = (loud: boolean) =>
  `<path d="M150 392l40-220h420l40 220z" fill="var(--mid)"/><path d="M176 172h448l-34-54H210z" fill="var(--lit)"/>${[250, 350, 450, 550].map((x, i) => `<path d="M${x} 150l${(i - 1.5) * 46 - 40} 242h80z" fill="var(--glow)" opacity="${loud ? 0.26 : 0.06}" ${loud ? `class="pulse" style="animation-delay:${i * 0.4}s"` : ''}/><circle cx="${x}" cy="148" r="12" fill="var(--${loud ? 'glow' : 'bg'})"/>`).join('')}<rect x="196" y="272" width="66" height="112" rx="6" fill="var(--bg)"/><circle cx="229" cy="346" r="22" fill="var(--lit)"/><circle cx="229" cy="300" r="12" fill="var(--lit)"/><rect x="538" y="272" width="66" height="112" rx="6" fill="var(--bg)"/><circle cx="571" cy="346" r="22" fill="var(--lit)"/><circle cx="571" cy="300" r="12" fill="var(--lit)"/><path d="M400 384V300l26-22M376 384l24-16 24 16" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="432" cy="272" r="11" fill="var(--ink)"/>`;
/** The people in front, seen from behind. Some hold up a phone. */
const crowd = [...Array(17)]
  .map(
    (_, i) =>
      `<path d="M${i * 50 - 22} 470q0-46 24-46t24 46z" fill="var(--bg)"/><circle cx="${i * 50 + 2}" cy="${414 + ((i * 7) % 9)}" r="15" fill="var(--bg)"/>`,
  )
  .join('');

const router = (x: number, y: number, colour = 'lit') =>
  `<g transform="translate(${x} ${y})"><path d="M-34-20v-44M34-20v-44" stroke="var(--${colour})" stroke-width="7" stroke-linecap="round"/><rect x="-56" y="-22" width="112" height="46" rx="8" fill="var(--${colour})"/>${[-34, -14, 6].map((dx, i) => `<circle cx="${dx}" cy="1" r="6" fill="var(--bg)" ${i ? '' : 'class="pulse"'}/>`).join('')}</g>`;

const views: Record<string, () => string> = {
  /** The gate: every phone lights up once there are addresses to give. */
  gate: () =>
    `${water}<path d="M120 400V150h26v250zM654 400V150h26v250z" fill="var(--lit)"/><path d="M104 96h592v64H104z" fill="var(--lit)"/><text x="400" y="140" text-anchor="middle" style="font-size:34px;fill:var(--bg)">HARBOR ISLAND FESTIVAL</text>${[...Array(18)].map((_, i) => phone(196 + (i % 9) * 51, 236 + ((i / 9) | 0) * 84 + (i % 2) * 14, state.renewed || i % 6 === 0, i)).join('')}`,
  /** The island's addresses as one long bar. Every group the player plans fills a piece. */
  plan: () => {
    const plan = state.plan || {};
    const boxes: [string, string, number, number][] = [
      ['visitors', '900 phones', 150, 330],
      ['crew', '50 radios', 490, 82],
      ['tills', '25 tills', 582, 68],
    ];
    return `<rect x="110" y="60" width="580" height="330" rx="14" fill="var(--mid)"/><text x="400" y="106" text-anchor="middle" style="font-size:28px">10.20.0.0/16</text>${boxes
      .map(([name, need, x, width]) => {
        const done = plan[name];
        return `<rect x="${x}" y="150" width="${width}" height="150" rx="10" fill="var(--${done ? 'glow' : 'deep'})" ${done ? '' : 'stroke="var(--soft)" stroke-width="3" stroke-dasharray="6 9"'}/><text x="${x + width / 2}" y="${done ? 232 : 234}" text-anchor="middle" style="font-size:${width > 100 ? 26 : 17}px;fill:var(--${done ? 'bg' : 'soft'})">${name}</text><text x="${x + width / 2}" y="330" text-anchor="middle" style="font-size:${width > 100 ? 21 : 15}px;fill:var(--soft)">${need}</text>`;
      })
      .join(
        '',
      )}<path d="M150 360h500" stroke="var(--deep)" stroke-width="10" stroke-linecap="round"/><path d="M150 360h${20 + Object.keys(plan).length * 160}" stroke="var(--glow)" stroke-width="10" stroke-linecap="round"/>`;
  },
  /** Everybody inside, and one door to the outside. */
  door: () => {
    const open = state.net?.masquerade?.length > 1;
    const people = [
      [110, 110],
      [80, 200],
      [130, 290],
      [200, 160],
      [210, 250],
      [190, 345],
    ];
    return `${water}<rect x="376" y="0" width="48" height="404" fill="var(--mid)"/><rect x="368" y="170" width="64" height="104" rx="8" fill="var(--${open ? 'glow' : 'bg'})"/><text x="400" y="156" text-anchor="middle" style="font-size:20px">one door</text>${people.map(([x, y], i) => `<path d="M${x + 16} ${y}Q300 ${y} 372 222" stroke="var(--${open || i > 4 ? 'glow' : 'mid'})" stroke-width="5" fill="none" ${open ? 'class="pulse"' : 'stroke-dasharray="4 10"'}/>${phone(x, y, state.found ? i === 2 : open || i > 4, i)}`).join('')}<path d="M432 222h110" stroke="var(--glow)" stroke-width="12" stroke-linecap="round"/><circle cx="640" cy="222" r="84" fill="var(--lit)"/><path d="M556 222h168M640 138v168M640 138q-60 84 0 168M640 138q60 84 0 168" stroke="var(--bg)" stroke-width="5" fill="none"/><text x="640" y="342" text-anchor="middle" style="font-size:21px">203.0.113.5</text>`;
  },
  /** Two boxes that both say "I am the way out". One of them is lying. */
  truck: () => {
    const off = state.net?.ports?.port7 === 'DOWN';
    return `${water}${router(200, 330)}<text x="200" y="392" text-anchor="middle" style="font-size:19px;fill:var(--soft)">10.20.0.1</text><path d="M430 384V210h190v174z" fill="var(--glow)"/><path d="M620 384V262h56l34 54v68z" fill="var(--lit)"/><path d="M644 280h26l20 34h-46z" fill="var(--bg)"/><circle cx="486" cy="388" r="26" fill="var(--bg)"/><circle cx="654" cy="388" r="26" fill="var(--bg)"/><path d="M452 232h146v64H452z" fill="var(--bg)"/><path d="M442 232h166l-12-28H454z" fill="var(--ink)"/><text x="525" y="334" text-anchor="middle" style="font-size:24px;fill:var(--bg)">DUMPLINGS</text>${state.suspect ? `<g transform="translate(525 178)"><circle r="${off ? 0 : 30}" fill="var(--alarm)" opacity=".3" class="pulse"/>${router(0, 6, off ? 'mid' : 'alarm')}</g>` : ''}${[300, 340, 380].map((x, i) => phone(x, 300 + (i % 2) * 20, off, i)).join('')}<path d="${off ? 'M214 262Q270 206 326 268' : 'M494 172Q400 150 350 266'}" stroke="var(--${off ? 'glow' : 'alarm'})" stroke-width="6" fill="none" stroke-dasharray="4 13" stroke-linecap="round" class="pulse" opacity="${state.suspect ? 1 : 0}"/>`;
  },
  stage: () => `${water}${stage(!!state.fixed)}${crowd}`,
};

/** Beside the story the picture is tall and narrow, so everything is drawn a little smaller. */
export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '60 -160 680 822' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice"><rect y="-500" width="800" height="1600" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const flags = [1, 2, 3, 4, 5].map(
    (n) =>
      `<path class="flutter" style="animation-delay:-${n * 0.5}s" d="M${590 + n * 58} ${112 + Math.abs(n - 3) * -7}l18 40 18-40z" fill="var(--${lit(n) ? 'glow' : 'lit'})"/>`,
  );
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><circle cx="770" cy="150" r="104" fill="var(--glow)" opacity=".9"/><path d="M640 190h260v70H640z" fill="var(--deep)" opacity=".25"/>
    <path d="M560 396q60-110 210-112t226 112z" fill="var(--mid)"/><path d="M676 330l20-118h150l20 118z" fill="var(--lit)"/><path d="M684 214h174l-16-30H700z" fill="var(--bg)"/>${[716, 770, 824].map((x) => `<path d="M${x} 214l-20 116h40z" fill="var(--glow)" opacity=".35"/>`).join('')}
    <path d="M600 330V100M942 330V100" stroke="var(--lit)" stroke-width="9"/><path d="M600 104q170 60 342 0" stroke="var(--ink)" stroke-width="4" fill="none"/>${flags.join('')}
    ${[...Array(22)].map((_, i) => `<circle class="hop" style="animation-delay:-${(i * 0.7) % 3.4}s" cx="${600 + i * 16}" cy="${352 + ((i * 11) % 26)}" r="6" fill="var(--${i % 3 ? 'glow' : 'ink'})" opacity=".9"/>`).join('')}
    <path class="breathe" d="M0 392q46-16 92 0t92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0v80H0z" fill="var(--lit)"/><path class="breathe" style="animation-delay:-1.3s" d="M0 414q46-14 92 0t92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0v80H0z" fill="var(--bg)"/></svg>`;
}
