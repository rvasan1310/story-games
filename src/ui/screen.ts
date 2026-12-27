/** Draws the playing screen: picture, meter, goal, buttons and input. */
import { byId, escapeHtml, wideScreen } from '../engine/dom';
import { game, log, state } from '../engine/state';
import { meterLeft } from '../engine/print';
import { fillEditor } from './input';

/** Shows one of the four screens and hides the others. */
export function showScreen(name: 'hub' | 'home' | 'app' | 'quiz') {
  for (const id of ['hub', 'home', 'app', 'quiz']) byId(id).hidden = id !== name;
}

let lastPicture = '';
export function drawScene() {
  const picture = game.scene();
  // Only touch the page when something changed, so animations keep running.
  if (picture !== lastPicture) byId('scene').innerHTML = lastPicture = picture;
  const c = game.chapters[state.chapter];
  document.documentElement.className = (state.lit && c.lit) || c.look;
}
wideScreen.onchange = () => {
  if (!byId('app').hidden) drawScene();
};

/** Says what the meter is. Opens by itself in the first chapter, and when the player taps the meter. */
export function showAbout(open: boolean) {
  byId('ab').innerHTML =
    `<b>${game.meter}</b> is your time. Most things you type use a little of it. If it runs out, you try again from the last safe point.`;
  byId('about').hidden = !open;
  byId('air').setAttribute('aria-expanded', String(open));
}

export const currentGoal = (): [string, string] =>
  state.over
    ? [`Chapter ${state.chapter} complete`, '']
    : state.choice
      ? ['Make your choice', '']
      : game.currentGoal();

export const CODE_CHIPS: Record<string, string[]> = {
  python: ['print()', '" "', ':', '=', '==', '( )', '[ ]', 'indent'],
  sql: ['SELECT', '*', 'FROM', 'WHERE', "' '", '=', 'AND', ','],
};

/** Updates everything after the player acts. */
export function refresh() {
  const isCode = game.mode === 'code';
  const locked = state.over || !!state.choice;
  byId('app').classList.toggle('code', isCode);
  byId('ml').textContent = game.meter;
  byId('airn').textContent = meterLeft();
  byId('airb').style.width = meterLeft() + '%';
  byId('g').textContent = currentGoal()[0];
  byId('app').classList.toggle('wrap', game.id === 'sql');
  byId('hint').hidden = state.over;
  byId('ps').innerHTML = state.ask ? 'word:' : game.prompt();
  byId('f').hidden = locked || isCode;
  byId('cf').hidden = locked || !isCode;
  byId('chips').hidden = locked;
  if (isCode && state.starterCode != null && !locked) {
    fillEditor(state.starterCode);
    state.starterCode = null;
  }
  const chips: string[] = state.ask
    ? []
    : isCode
      ? CODE_CHIPS[game.id]
      : [...state.chips, ...(game.extraChips?.() || [])];
  byId('chips').innerHTML = chips
    .map((name) => `<button type="button">${escapeHtml(name)}</button>`)
    .join('');
  drawScene();
  scrollStory();
}

/**
 * Puts the first new line at the top, so people read down instead of scrolling back up.
 * At the start of a chapter that is the first line. After that, it is what the player just did.
 */
function scrollStory() {
  const out = byId('out');
  const actions = out.querySelectorAll('.pick:has(.on), .cmd:not(.echo)');
  const last = actions[actions.length - 1];
  out.scrollTop = log.length && last ? last.offsetTop - 8 : 0;
  showMore();
}

/** The "More below" button, for when part of the story is out of sight. */
export function showMore() {
  const out = byId('out');
  byId('more').hidden = out.scrollHeight - out.scrollTop - out.clientHeight < 24;
}

/** Puts the cursor in the input, but not on phones, where that would open the keyboard. */
export function focusInput() {
  if (!matchMedia('(hover:hover)').matches || state.over || state.choice) return;
  byId(game.mode === 'code' ? 'code' : 'in').focus();
}
