/** Pictures for The Elephant in the Box. They show what Docker is running right now. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { box, type Docker } from './engine';

const world = (): Docker | undefined => state.docker;

/** Pudding, from the side. Awake, his trunk is up and his eye is lit. */
const elephant = (x: number, y: number, scale: number, awake: boolean) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><g fill="var(--tin)"><path d="M-104-40v-62q0-62 70-62h56q66 0 66 66v58z"/><path d="M-100-44h42V0h-42zM-30-44H8V0h-38zM44-44h42V0H44z"/><circle cx="96" cy="-128" r="52"/>${awake ? '<path d="M118-150q62 4 58-60" fill="none" stroke="var(--tin)" stroke-width="30" stroke-linecap="round"/>' : '<path d="M128-116q32 24 22 92" fill="none" stroke="var(--tin)" stroke-width="30" stroke-linecap="round"/>'}</g><path d="M52-172q-50 6-46 62 40 32 62-8z" fill="var(--soft)" class="${awake ? 'flap' : 'breathe'}"/>${awake ? '' : [0, 1, 2].map((i) => `<text class="bubble" style="animation-delay:-${i * 1.5}s;font-size:30px;fill:var(--ink)" x="${150 + i * 8}" y="-180">z</text>`).join('')}<circle cx="108" cy="-138" r="11" fill="var(--${awake ? 'sun' : 'ink'})" ${awake ? '' : 'opacity=".5"'}/><path d="M-104-96h192" stroke="var(--glow)" stroke-width="22"/><path d="M-104-96h192" stroke="var(--sun)" stroke-width="5" stroke-dasharray="1 15" stroke-linecap="round"/>${[-79, -11, 65].map((cx) => `<circle cx="${cx}" cy="4" r="15" fill="var(--ink)"/><circle cx="${cx}" cy="4" r="5" fill="var(--mid)"/>`).join('')}<path d="M-104-116h-30" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/><path class="key" d="M-134-134v36" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/></g>`;

/** A shipping box. Open means that it is running. */
const crate = (x: number, y: number, name: string, colour: string, state: 'none' | 'off' | 'on') =>
  `<g transform="translate(${x} ${y})" ${state === 'none' ? 'opacity=".35"' : ''}>${state === 'on' ? '<path d="M-74-110l-26-34M74-110l26-34" stroke="var(--ink)" stroke-width="10" stroke-linecap="round"/>' : ''}<path d="M-76-110H76V0H-76z" fill="var(--${colour})"/><path d="M-52-94v78M-26-94v78M0-94v78M26-94v78M52-94v78" stroke="var(--ink)" stroke-width="4" opacity=".28"/>${state === 'off' ? '<path d="M-84-120H84v16H-84z" fill="var(--ink)"/>' : ''}<text y="34" text-anchor="middle" style="font-size:21px;fill:var(--ink)">${name}</text></g>`;

const tent = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0-250v-44" stroke="var(--ink)" stroke-width="7"/><path class="flutter" d="M4-294l48 15-48 15z" fill="var(--sun)"/><path d="M0-250Q-70-130-230-110V0h460v-110Q70-130 0-250z" fill="#fff"/><path d="M0-250Q-46-130-138-116V0h92v-120Q-22-150 0-250zM0-250Q22-150 46-120V0h92v-116Q46-130 0-250z" fill="var(--glow)"/><path d="M-230-110${'q23 30 46 0'.repeat(10)}" fill="var(--sun)"/></g>`;
const ground = '<path d="M0 384h800v900H0z" fill="var(--mid)"/>';
/** A string of lamps over the tents. */
const lamps = `<path d="M0 6Q200 60 400 10T800 14" fill="none" stroke="var(--ink)" stroke-width="4"/>${[60, 150, 240, 330, 470, 560, 650, 740].map((x, i) => `<circle class="pulse" style="animation-delay:-${i * 0.55}s" cx="${x}" cy="${[26, 36, 35, 24, 10, 14, 24, 22][i]}" r="9" fill="var(--sun)"/>`).join('')}`;
const status = (name: string) => {
  const c = box(name);
  return c ? (c.running ? 'on' : 'off') : 'none';
};

const views: Record<string, () => string> = {
  /** The ticket booth. Its shutter opens when the container has a port. */
  booth: () => {
    const c = world() && box('tickets');
    const open = c?.running && c.port.includes('->');
    return `${lamps}${tent(560, 384, 0.95)}${ground}<path d="M120 150h220v252H120z" fill="var(--${c ? 'sun' : 'lit'})"/><path d="M100 150l24-54h212l24 54z" fill="var(--ink)"/><text x="230" y="134" text-anchor="middle" style="font-size:27px;fill:#fff">TICKETS</text>${open ? '<path d="M156 188h148v98H156z" fill="var(--ink)"/><circle cx="230" cy="238" r="22" fill="#e7b48e"/><path d="M190 286q0-34 40-34t40 34z" fill="var(--glow)"/><path d="M212 220h36l-6-26h-24z" fill="#fff"/><circle cx="230" cy="244" r="5" fill="var(--glow)"/>' : c ? '<path d="M156 188h148v98H156z" fill="var(--lit)"/><path d="M156 206h148M156 226h148M156 246h148M156 266h148" stroke="var(--ink)" stroke-width="3" opacity=".4"/>' : ''}<path d="M144 286h172v14H144z" fill="var(--ink)"/>${open ? [0, 1, 2].map((i) => `<g transform="translate(${392 + i * 52} ${404 + (i % 2) * 8})"><circle class="breathe" style="animation-delay:-${i * 0.8}s" cy="-70" r="17" fill="var(--${['ink', 'sea', 'soft'][i]})"/><path d="M-22 0v-28q22-30 44 0V0z" fill="var(--${['ink', 'sea', 'soft'][i]})"/></g>`).join('') : ''}`;
  },
  /** One slab for each line of the recipe. */
  recipe: () => {
    const recipe: string[] = (state.root?.d.elephant?.d.Dockerfile?.t || '')
      .split('\n')
      .filter(Boolean);
    const built = !!world()?.images['elephant:latest'];
    const awake = status('pudding') === 'on';
    return `${lamps}${ground}${recipe
      .slice(0, 6)
      .map((line, i) => {
        const word = line
          .split(' ')[0]
          .slice(0, 8)
          .replace(/[^A-Z]/g, '');
        const last = word === 'CMD';
        return `<g transform="translate(200 ${356 - i * 48})"><path d="M-110-20h220v42h-220z" fill="var(--${last ? 'sun' : built ? 'glow' : 'lit'})"/><text y="9" text-anchor="middle" style="font-size:24px;fill:${built && !last ? '#fff' : 'var(--ink)'}">${word}</text></g>`;
      })
      .join('')}${elephant(500, 380, 1, awake)}`;
  },
  ring: () => {
    const c = world() && box('pudding');
    const awake = !!c?.running;
    const polka = c?.logs.includes('Polka');
    return `<path d="M0-700h800v1084H0z" fill="var(--glow)"/>${[0, 2, 4, 6].map((i) => `<path d="M${i * 115}-700h115v1084h-115z" fill="#fff" opacity=".14"/>`).join('')}${ground}<ellipse cx="400" cy="398" rx="300" ry="34" fill="var(--lit)"/>${awake ? '<path d="M400-700L170 400h460z" fill="var(--sun)" opacity=".28"/>' : ''}${elephant(390, 384, 1.15, awake)}${awake ? [0, 1, 2].map((i) => `<g transform="translate(${600 + i * 44} ${150 - i * 34 + (polka ? 0 : i * 60)})" class="pulse" style="animation-delay:${i * 0.3}s"><path d="M0 0v-42l20 8" stroke="#fff" stroke-width="6" fill="none"/><circle cx="-7" cy="2" r="9" fill="#fff"/></g>`).join('') : ''}`;
  },
  /** The names are in the box, in a file on the table, or in a drawer. */
  book: () => {
    const c = world() && box('book');
    const drawer = world()?.volumes.guestbook;
    const plugged = !!c?.mounts['/data'];
    const page = (x: number, y: number) =>
      `<g transform="translate(${x} ${y})"><path d="M-34-46h68v92h-68z" fill="#fff"/>${[0, 1, 2, 3].map((i) => `<path d="M-22 ${-28 + i * 18}h${i === 3 ? 26 : 44}" stroke="var(--soft)" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`;
    const inside = c && /Marguerite/.test(c.files['/data/names.txt'] || '');
    return `${lamps}${ground}${crate(200, 352, 'book', 'sun', !c ? 'none' : c.running ? 'on' : 'off')}${inside ? page(200, 262) : ''}${drawer?.['names.txt']?.includes('Marguerite') ? page(610, 138) : ''}${state.saved ? page(400, 326) : ''}<g transform="translate(610 352)" ${drawer ? '' : 'opacity=".3"'}><path d="M-100-196H100V0h-200z" fill="var(--soft)"/><path d="M-84-180H84v74H-84z" fill="var(--lit)"/><path d="M-84-90H84v74H-84z" fill="var(--glow)"/><circle cy="-143" r="8" fill="var(--ink)"/><circle cy="-53" r="8" fill="#fff"/><text y="34" text-anchor="middle" style="font-size:21px;fill:var(--ink)">guestbook</text></g>${plugged ? '<path d="M282 330Q400 396 506 306" stroke="var(--ink)" stroke-width="9" fill="none" stroke-linecap="round"/>' : ''}`;
  },
  /** The harbour. The first truck is on the quay, or it is not. */
  ferry: () => {
    const up = ['tickets', 'elephant', 'book'].map((name) => status(`circus-${name}-1`));
    const sea = `<path class="sway" d="M-50 372${'q25-14 50 0t50 0'.repeat(9)}v900H-50z" fill="var(--sea)"/>`;
    if (state.sunk)
      return `<circle cx="690" cy="84" r="40" fill="var(--sun)"/>${sea}<path d="M0 340h800v26H0z" fill="var(--ink)"/>${crate(190, 340, '', 'sun', up[0] as any)}${crate(400, 340, '', 'glow', up[1] as any)}${crate(610, 340, '', 'tin', up[2] as any)}${up[0] === 'on' ? '<path d="M158 192h64v34h-64z" fill="#fff"/><path d="M170 209h40" stroke="var(--ink)" stroke-width="5" stroke-dasharray="8 6"/>' : ''}${up[1] === 'on' ? elephant(384, 236, 0.62, true) : ''}${up[2] === 'on' ? '<path d="M574 184h72v46h-72z" fill="#fff"/><path d="M610 184v46" stroke="var(--ink)" stroke-width="4"/>' : ''}<path d="M610 424q20-34 52-18 8-18 20-14-4 16 2 26-30 26-74 6z" fill="var(--soft)"/>`;
    return `<g stroke="#fff" stroke-width="4" stroke-linecap="round">${[...Array(16)].map((_, i) => `<path class="drop" style="animation-delay:-${(i * 0.17) % 1.1}s" d="M${20 + ((i * 137) % 780)} ${20 + ((i * 53) % 220)}l-7 22"/>`).join('')}</g>${sea}<g class="breathe"><path d="M420 330h330l-34 74H456z" fill="var(--glow)"/><path d="M520 262h90v70h-90z" fill="#fff"/><path d="M548 224h30v38h-30z" fill="var(--ink)"/></g><path d="M0 330h360v400H0z" fill="var(--soft)"/><path d="M60 214h150v96H60z" fill="var(--sun)"/><path d="M210 246h56l26 34v30h-82z" fill="var(--glow)"/><path d="M226 258h32l16 22h-48z" fill="var(--bg)"/><circle cx="104" cy="314" r="19" fill="var(--ink)"/><circle cx="246" cy="314" r="19" fill="var(--ink)"/>`;
  },
};

export const scene = () =>
  `<svg viewBox="${wideScreen.matches ? '60 -160 680 822' : '0 0 800 460'}" preserveAspectRatio="xMidYMid slice"><rect y="-700" width="800" height="1800" fill="var(--deep)"/>${views[chapter().room]()}</svg>`;

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const bulbs = [1, 2, 3, 4, 5]
    .map((n) => {
      const x = 540 + n * 80;
      const y = 84 + [0, 26, 36, 26, 0][n - 1];
      return `<circle cx="${x}" cy="${y}" r="13" fill="var(--${lit(n) ? 'sun' : 'soft'})" ${lit(n) ? 'class="pulse"' : ''}/>`;
    })
    .join('');
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><path d="M500 0h600v460H540q-34-230-40-460z" fill="var(--glow)"/>${[3, 4].map((i) => `<path d="M${i * 230} 0h115v460H${i * 230}z" fill="#fff" opacity=".1"/>`).join('')}<path d="M560 40Q780 200 1000 40" fill="none" stroke="var(--ink)" stroke-width="4" opacity=".6"/>${bulbs}<path d="M0 420h1100v40H0z" fill="var(--ink)"/><g class="bob">${elephant(752, 352, 1, lit(1))}</g><path d="M600 296h320v126H600z" fill="var(--sun)"/><path d="M640 312v94M680 312v94M720 312v94M760 312v94M800 312v94M840 312v94M880 312v94" stroke="var(--ink)" stroke-width="5" opacity=".28"/><path d="M600 296l-44-36M920 296l44-36" stroke="var(--sun)" stroke-width="14" stroke-linecap="round"/></svg>`;
}
