/** Pictures for The Keeper's Logbook: the kitchen of the lighthouse, at night. */
import { wideScreen } from '../../engine/dom';
import { state } from '../../engine/state';
import { chapter } from '../../engine/story';
import { robot as pip } from '../python/art';

export const abel = `<g transform="translate(92 118)"><path d="M10 250q-14-128 70-140 86 12 72 140z" fill="var(--lit)"/><path d="M44 130q36 34 74 0l8 30q-46 34-90 0z" fill="var(--mid)"/><circle cx="80" cy="64" r="44" fill="#e3b999"/><path d="M38 66q2 60 42 62 40-2 42-62-14 26-42 24-28 2-42-24z" fill="var(--ink)"/><path d="M34 46q4-46 46-46t46 46q-46-14-92 0z" fill="var(--mid)"/><path d="M28 48h104v9H28z" fill="var(--bg)"/><g class="blink"><circle cx="64" cy="66" r="4.5" fill="var(--bg)"/><circle cx="96" cy="66" r="4.5" fill="var(--bg)"/></g><path d="M76 72q4 12 10 2" stroke="#b98a68" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;

/** The window looks to the east. In the last chapter, there is a light in it. */
export const windowEast = (light: boolean) =>
  `<rect x="300" y="40" width="200" height="170" rx="8" fill="var(--mid)"/><rect x="312" y="52" width="176" height="146" fill="var(--bg)"/><path d="M312 156q22-10 44 0t44 0 44 0 44 0v42H312z" fill="var(--mid)"/><circle cx="342" cy="84" r="2.5" fill="var(--ink)"/><circle cx="446" cy="74" r="2" fill="var(--ink)"/><circle cx="386" cy="98" r="2" fill="var(--ink)"/>${light ? '<path class="pulse" d="M452 148l-110-34v52z" fill="var(--glow)" opacity=".5"/><circle class="pulse" cx="452" cy="146" r="7" fill="var(--glow)"/>' : ''}<path d="M400 52v146M312 124h176" stroke="var(--mid)" stroke-width="8"/>`;

const lamp =
  '<path d="M400 0v18" stroke="var(--lit)" stroke-width="5"/><g transform="translate(236 236)"><circle class="pulse" cx="0" cy="-18" r="46" fill="var(--glow)" opacity=".18"/><path d="M-14 26h28l5 14h-38z" fill="var(--lit)"/><path d="M-13 26q-8-42 13-62 21 20 13 62z" fill="var(--glow)" opacity=".85"/><path class="flame" d="M0-20q-9 16 0 30 9-14 0-30z" fill="#fff"/></g>';

/** What lies on the table in each chapter. */
const items: Record<string, () => string> = {
  pages: () =>
    `<path d="M300 262q50-20 100 0 50-20 100 0v70q-50-18-100 0-50-18-100 0z" fill="var(--ink)"/><path d="M400 262v70" stroke="var(--soft)" stroke-width="3"/><path d="M318 278q34-10 66 0M318 294q34-10 66 0M318 310q34-10 50-2M416 278q34-10 66 0M416 294q34-10 40-2" stroke="var(--lit)" stroke-width="4" fill="none"/><path d="M330 340q4 10 0 14-5-4 0-14zM468 338q4 10 0 14-5-4 0-14z" fill="#8fc4d6"/>`,
  cards: () =>
    `${[0, 1, 2, 3, 4, 5, 6].map((i) => `<g transform="translate(${300 + i * 30} ${286 + (i % 3) * 14}) rotate(${((i * 37) % 40) - 20})"><rect width="58" height="38" rx="3" fill="var(--ink)"/><path d="M8 12h30M8 22h22" stroke="var(--lit)" stroke-width="4"/>${i === 4 ? '<path d="M36 30h16l-4 6h-8z" fill="#c8453b"/>' : ''}</g>`).join('')}`,
  radio: () =>
    `<path d="M470 262l34-86" stroke="var(--soft)" stroke-width="5"/><rect x="318" y="258" width="176" height="82" rx="10" fill="var(--lit)"/><circle cx="362" cy="299" r="28" fill="var(--bg)"/><path d="M344 291h36M340 299h44M344 307h36" stroke="var(--mid)" stroke-width="4"/><rect x="404" y="272" width="76" height="22" rx="4" fill="var(--glow)"/><path d="M430 272v22" stroke="#c8453b" stroke-width="4"/><circle cx="420" cy="318" r="9" fill="var(--ink)"/><circle cx="460" cy="318" r="9" fill="var(--ink)"/><g fill="none" stroke="var(--glow)" stroke-width="4" stroke-linecap="round" class="pulse"><path d="M516 164q12 10 0 22M530 154q20 20 0 42"/></g>`,
  map: () =>
    `<path d="M290 268l220-8 14 74-244 8z" fill="var(--ink)"/><path d="M306 326q40-50 80-30t60-24 60 2" stroke="var(--soft)" stroke-width="5" fill="none"/><path d="M340 320L470 280" stroke="#c8453b" stroke-width="4" stroke-dasharray="9 7"/><path d="M334 326v-18h12v18zM464 286v-18h12v18z" fill="var(--bg)"/>`,
  light: () =>
    `<rect x="316" y="250" width="172" height="90" rx="6" fill="var(--mid)"/><rect x="326" y="260" width="152" height="70" fill="var(--bg)"/><path d="M336 274h70M336 288h98M336 302h54M336 316h84" stroke="var(--glow)" stroke-width="5" stroke-linecap="round"/><path d="M300 340h204v10H300z" fill="var(--lit)"/>`,
};

export function scene(): string {
  const wide = wideScreen.matches;
  const { item } = chapter();
  const light = item === 'light' && (state.over || state.step > 13);
  return `<svg viewBox="${wide ? '60 0 700 800' : '60 0 700 420'}" preserveAspectRatio="xMidYMin slice"><rect x="-600" y="-300" width="2000" height="1500" fill="var(--deep)"/>
    ${windowEast(light)}${abel}<g transform="translate(560 128) scale(.86)">${pip.replace('translate(560 170)', 'translate(0 20)')}</g>
    <rect x="-600" y="350" width="2000" height="24" fill="var(--lit)"/><rect x="-600" y="374" width="2000" height="900" fill="var(--bg)"/>${items[item]()}${lamp}</svg>`;
}

export const poster = (lit: (n: number) => boolean, box?: string) =>
  `<svg viewBox="${box || '0 0 1100 460'}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/><rect y="396" width="1100" height="64" fill="var(--bg)"/>
    <g transform="translate(330 26) scale(1.16)">${windowEast(lit(5))}</g><g transform="translate(470 60) scale(1.02)">${abel}</g>
    <g transform="translate(860 172) scale(.94)"><g class="bob">${pip.replace('translate(560 170)', 'translate(0 0)')}</g></g>
    <path d="M430 382h670v22H430z" fill="var(--lit)"/><g transform="translate(436 46)">${items.pages()}</g></svg>`;
