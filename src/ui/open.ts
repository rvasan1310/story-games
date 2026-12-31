/** Opens a story from the front page. It may have to be loaded first, so this also covers slow and lost connections. */
import { wakeAudio } from '../engine/music';
import { setGame } from '../engine/state';
import { cards, loadGame } from '../games';
import { showDashboard } from './dashboard';

/** The last story that was asked for. If somebody taps two cards, the second one opens. */
let asked = '';

/** `label` is the text that says "Opening" while the player waits. */
export async function openGame(id: string, label?: HTMLElement) {
  asked = id;
  wakeAudio();
  const before = label?.textContent;
  const say = (text: string) => label && (label.textContent = text);
  // Most stories are here at once. A text that changes for a moment would only look nervous.
  const slow = setTimeout(() => say('Opening...'), 200);
  // Whoever went somewhere else in the meantime should stay there.
  const stillWaiting = () => asked === id && (!label || label.checkVisibility?.() !== false);
  try {
    const game = await loadGame(id);
    say(before!);
    if (!stillWaiting()) return;
    setGame(game);
    showDashboard();
  } catch {
    if (stillWaiting() && (await reloadFor(id))) return;
    say('No connection. Tap to try again');
  } finally {
    clearTimeout(slow);
  }
}

/**
 * When the site was updated while this page was open, the story's old file is gone. The new page has the new one.
 * It is only worth a reload if the site can be reached, and only once.
 */
async function reloadFor(id: string) {
  try {
    if (sessionStorage.opening) return false;
    if (!(await fetch('./', { cache: 'no-store' })).ok) return false;
    sessionStorage.opening = id;
    location.reload();
    return true;
  } catch {
    return false;
  }
}

/** After that reload: the story that the player wanted. */
export function wantedStory(): string | undefined {
  try {
    return cards[sessionStorage.opening]?.id;
  } catch {
    return undefined;
  }
}
export function forgetWanted() {
  try {
    sessionStorage.removeItem('opening');
  } catch {
    /* private window */
  }
}

/** Loads a story before it is asked for. It does not matter if this fails. */
export const loadEarly = (id: string) => void loadGame(id).catch(() => {});
