/** Draws the playing screen: picture, meter, goal, buttons and input. */
import { byId, calmMotion, escapeHtml, wideScreen } from '../engine/dom';
import { game, log, state } from '../engine/state';
import { meterLeft } from '../engine/print';
import { drawEditor } from './editor';
import { fillEditor } from './input';

/** Shows one of the four screens and hides the others. */
export function showScreen(name: 'hub' | 'home' | 'app' | 'quiz') {
  for (const id of ['hub', 'home', 'app', 'quiz']) byId(id).hidden = id !== name;
}

let lastPicture = '';
export function drawScene() {
  const picture = game.scene();
  // Only touch the page when something changed.
  if (picture !== lastPicture) fadeTo((lastPicture = picture));
  keepTime();
  const c = game.chapters[state.chapter];
  document.documentElement.className = (state.lit && c.lit) || c.look;
}
/** Puts the new picture under the old one, and lets the old one fade away. */
function fadeTo(picture: string) {
  const scene = byId('scene') as HTMLElement;
  const old = [...scene.children];
  const layer = document.createElement('div');
  layer.innerHTML = picture;
  scene.prepend(layer);
  // The picture from before the last one may still be fading. Any older than that can go.
  old.slice(2).forEach((each) => each.remove());
  if (!old.length) return;
  // Nothing to fade when the picture was not in sight, or for people who ask for less motion.
  if (calmMotion.matches || !scene.offsetWidth) return old.forEach((each) => each.remove());
  old[0].animate(
    { opacity: [1, 0] },
    { duration: 450, easing: 'ease-in-out', fill: 'forwards' },
  ).onfinish = () => old[0].remove();
}

/**
 * A new picture starts all its loops again from zero, and you would see them jump.
 * Giving every loop the same start time keeps the old and the new picture in step.
 */
function keepTime() {
  for (const loop of (byId('scene') as HTMLElement).getAnimations({ subtree: true }))
    if (loop.effect?.getTiming().iterations === Infinity && loop.startTime !== 0)
      loop.startTime = 0;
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
  python2: ['print()', '" "', ':', '=', '( )', '[ ]', '.', 'f""', 'indent'],
  python4: ['print()', '" "', ':', '=', '==', '( )', '[ ]', '%', 'indent'],
  python3: ['self', '.', '( )', ':', '=', '" "', 'f""', 'indent'],
  sql3: ['SELECT', 'FROM', 'WHERE', '( )', "' '", ',', ';', 'UPDATE', 'SET'],
  sql2: ['SELECT', 'FROM', 'JOIN', 'ON', 'GROUP BY', '( )', "' '", ','],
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
  byId('app').classList.toggle('bash', !!game.bash);
  byId('app').classList.toggle('wrap', !!game.sql);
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
  drawEditor();
}

/**
 * Puts the first new line at the top, so people read down instead of scrolling back up.
 * At the start of a chapter that is the first line. After that, it is what the player just did.
 */
function scrollStory() {
  const out = byId('out');
  const actions = out.querySelectorAll('.cmd:not(.echo)');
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
  if (!matchMedia('(hover:hover)').matches || state.over || state.choice || state.editor) return;
  const box = byId(game.mode === 'code' ? 'code' : 'in');
  box.focus();
  // The cursor is at the end, but a long line should still be read from the start.
  box.scrollLeft = 0;
}
