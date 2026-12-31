/** Where everything starts. */
import './styles/fonts.css';
import './styles/themes.css';
import './styles/base.css';
import './styles/hub.css';
import './styles/dashboard.css';
import './styles/play.css';
import './styles/covers.css';
import './styles/show.css';
import './styles/editor.css';
import './styles/moving.css';
import './styles/review.css';
import './styles/transfer.css';
import { byId } from './engine/dom';
import { setUpMusic } from './engine/music';
import { carriedIn, game, log, setGame, state } from './engine/state';
import { play } from './engine/story';
import { cards, loadGame } from './games';
import { likely, setUpDashboard, showDashboard, showHub } from './ui/dashboard';
import { setUpInput } from './ui/input';
import { forgetWanted, loadEarly, openGame, wantedStory } from './ui/open';
import { setUpTransfer } from './ui/transfer';

setUpInput();
setUpDashboard();
setUpMusic();
setUpTransfer(() => (byId('hub').hidden ? showDashboard() : showHub()));

/** Opens the page where the player was. `from` is only used inside Claude's preview. */
async function start(from: any) {
  showHub();
  // ?try=cyber3 opens a game that is still a draft.
  const asked = wantedStory() || new URLSearchParams(location.search).get('try') || '';
  if (from?.game && !from.hub) {
    setGame(await loadGame(from.game));
    if (from.playing) play(from.ch || 1, from.log || [], from.carry || {});
    else showDashboard();
  } else if (Object.hasOwn(cards, asked)) await openGame(asked);
  forgetWanted();
}

// Claude's preview reloads the page when a new version arrives. This keeps your place.
// It does nothing on your own website.
const preview = (window as any).claude?.hot;
preview?.snapshot?.(() => ({
  game: game?.id,
  hub: !byId('hub').hidden,
  playing: !byId('app').hidden,
  ch: state.chapter,
  log,
  carry: carriedIn,
}));
if (preview?.ready) preview.ready(start);
else start(preview?.data ?? {});

// The story behind the big button is the one that most people open. It can come while they read.
if (!(navigator as any).connection?.saveData)
  addEventListener('load', () => setTimeout(() => loadEarly(likely), 500));

// Everything has arrived, so the next problem gets new tries. See the start of index.html.
(window as any).arrived = true;
try {
  sessionStorage.removeItem('retries');
} catch {
  /* private window */
}
