/** The front page (pick a subject) and each game's own dashboard. */
import { byId, escapeHtml } from '../engine/dom';
import { sync } from '../engine/music';
import { allSaves, game, resetSave, save, writeSave } from '../engine/state';
import { play, stopClock } from '../engine/story';
import { cards } from '../games';
import type { Card } from '../types';
import { loadEarly, openGame } from './open';
import { setUpReview, showReviewCard } from './review';
import { focusInput, showAbout, showScreen } from './screen';

const chaptersOf = (g: Card) => Array.from({ length: g.length }, (_, i) => i + 1);

/** All parts of the same subject, in order: part 1, part 2 and so on. Drafts are left out. */
function partsOf(g: Card): Card[] {
  const first = g.partOf ? cards[g.partOf] : g;
  return [first, ...Object.values(cards).filter((x) => x.partOf === first.id && !x.draft)];
}

/** Pictures that are out of sight stand still, to save battery. */
let covers: IntersectionObserver | undefined;
function restCovers() {
  covers?.disconnect();
  covers = new IntersectionObserver((cards) => {
    for (const { target, isIntersecting } of cards)
      target.classList.toggle('still', !isIntersecting);
  });
  document.querySelectorAll('.game').forEach((card) => covers.observe(card));
}

/** The story behind the big button on the front page. */
export let likely = 'linux';

/** The front page. */
export function showHub() {
  stopClock();
  document.documentElement.className = '';
  showScreen('hub');
  byId('games').innerHTML = Object.values(cards)
    .filter((g) => !g.partOf)
    .map((g) => {
      const saved = allSaves.games[g.id];
      const lit = (n: number) => !!saved.done[n]?.length;
      const finished = chaptersOf(g).filter(lit).length;
      // The other parts count too, so that players see how much there is.
      const parts = partsOf(g);
      const saves = parts.map((part) => allSaves.games[part.id]);
      const all = parts.flatMap(chaptersOf).length;
      const done = parts.flatMap((part, i) =>
        chaptersOf(part).filter((n) => saves[i].done[n]?.length),
      ).length;
      const button =
        done === all
          ? 'Finished. Play again'
          : done
            ? `Continue (${done} of ${all} done)`
            : saves.some((s) => s.run?.log?.length)
              ? 'Continue chapter 1'
              : 'Start';
      return `<button class="game ${g.theme(finished)}" data-k="${g.id}">
        <span class="art" aria-hidden="true">${g.poster(lit, g.crop).replace('xMidYMid', g.showMiddle ? 'xMidYMid' : 'xMidYMin')}</span>
        <span class="txt"><h2>${g.topic}</h2><b>${g.title}</b><span>${g.pitch}</span><span class="low"><span class="cta">${button}</span><span class="parts">${parts.length > 1 ? `${parts.length} parts, ` : ''}${all} chapters</span></span></span>
      </button>`;
    })
    .join('');
  const subjects = Object.values(cards).filter((g) => !g.partOf);
  const chapters = subjects.flatMap(partsOf).flatMap(chaptersOf).length;
  byId('much').textContent = `${subjects.length} subjects, ${chapters} chapters`;
  // Somebody who has played before goes on where they were.
  const last = subjects.find((g) =>
    partsOf(g).some((part) => allSaves.games[part.id].run?.log?.length),
  );
  byId('first').textContent = last ? `Continue ${last.topic}` : 'Start with Linux';
  likely = last?.id || 'linux';
  byId('first').onclick = () => byId('games').querySelector(`[data-k="${likely}"]`)!.click();
  restCovers();
  byId('hub').scrollTop = 0;
  sync();
}

/** What the tool is good for. Open for new players, and folded away once they have finished a chapter. */
function showWhy(finished: number) {
  const { title, what, who, after } = game.why;
  byId('why').open = !finished;
  byId('wq').textContent = title;
  byId('wa').textContent = what;
  byId('wb').innerHTML = `<b>Who uses it?</b> ${who}`;
  byId('wc').innerHTML = `<b>After this story, you can</b> ${after}`;
}

/** One game's chapters, endings and cheat sheet. */
export function showDashboard() {
  stopClock();
  const lit = (n: number) => !!save.done[n]?.length;
  const chapters = chaptersOf(game);
  const unlocked = (n: number) => n === 1 || save.open || lit(n - 1);
  const finished = chapters.filter(lit).length;
  const found = chapters.reduce((sum, n) => sum + (save.done[n]?.length || 0), 0);
  const total = chapters.reduce((sum, n) => sum + Object.keys(game.chapters[n].endings).length, 0);
  const running = save.run?.log?.length ? save.run : null;
  const next = chapters.find((n) => !lit(n));
  const phone = matchMedia('(max-width:760px)').matches;

  document.documentElement.className = game.theme(finished);
  showScreen('home');
  byId('ship').innerHTML = game.poster(lit, phone ? game.wideCrop : undefined);
  byId('gt').textContent = game.title;
  byId('gs').textContent = game.blurb;
  showWhy(finished);
  byId('sh').textContent = game.sheetTitle;
  byId('go').textContent = running
    ? `Continue chapter ${running.ch} of ${chapters.length}`
    : next
      ? `Start chapter ${next} of ${chapters.length}`
      : 'Play again from the start';
  byId('go').onclick = () =>
    running ? play(running.ch, running.log, running.carry) : play(next || 1);

  byId('dots').innerHTML = chapters.map((n) => `<i class="${lit(n) ? 'on' : ''}"></i>`).join('');
  byId('dots').setAttribute('aria-label', `${finished} of ${chapters.length} chapters finished`);

  byId('stats').innerHTML = [
    [`${finished}/${chapters.length}`, 'chapters finished'],
    [`${found}/${total}`, 'endings found'],
    [`${save.cmds.length}/${Object.keys(game.glossary).length}`, game.counted],
  ]
    .map(([number, label]) => `<span><b>${number}</b>${label}</span>`)
    .join('');

  showOtherParts();
  showReviewCard();
  byId('list').innerHTML = chapters
    .map((n) => {
      const c = game.chapters[n];
      const open = unlocked(n);
      const endings = Object.entries(c.endings)
        .map(([key, [title]]) =>
          save.done[n]?.includes(key) ? `<li class="got">${title}</li>` : '',
        )
        .join('');
      const all = Object.keys(c.endings).length;
      const count = `<li>${save.done[n]?.length || 0} of ${all} endings found</li>`;
      const label = !open ? 'Locked' : running?.ch === n ? 'Continue' : lit(n) ? 'Replay' : 'Play';
      return `<div class="ch ${open ? '' : 'shut'}"><div>
        <h3>${n}. ${c.name}</h3>
        <p>${c.line}</p>
        ${open ? `<ul aria-label="Endings">${endings}${count}</ul>` : `<small>Opens after chapter ${n - 1}</small>`}
      </div><button data-c="${n}" ${open ? '' : 'disabled'}>${label}</button></div>`;
    })
    .join('');
  if (game.growing)
    byId('list').innerHTML += '<p class="coming">More chapters are being written right now.</p>';

  byId('sheet').innerHTML = Object.entries(game.glossary)
    .map(([name, meaning]) => {
      const title = `<b>${escapeHtml(name)}</b>`;
      if (!save.cmds.includes(name))
        return `<div class="no">${title}<span>not learned yet</span></div>`;
      return `<details><summary>${title}<span>${meaning}</span></summary>${showExample(name)}</details>`;
    })
    .join('');
  byId('words').hidden = !game.words;
  byId('wordlist').innerHTML = Object.entries(game.words || {})
    .map(
      ([name, [means, reason, code, shows]]) =>
        `<details><summary>${escapeHtml(name)}</summary><p>${escapeHtml(means)}</p>${shows ? '' : '<p class="shows"><b>Example:</b></p>'}<pre>${escapeHtml(code)}</pre>${shows ? `<p class="shows"><b>Shows:</b></p><pre class="out">${escapeHtml(shows)}</pre>` : ''}<p><b>Why it matters:</b> ${escapeHtml(reason)}</p></details>`,
    )
    .join('');
  byId('wipe').textContent = 'Erase my progress';
  byId('home').scrollTop = 0;
  sync();
}

/** What opens when the player taps a line of the cheat sheet. */
function showExample(name: string) {
  const [code, does, when] = game.examples[name];
  const top = code
    ? `<h4>Try it</h4><pre>${escapeHtml(code)}</pre><h4>What it does</h4>`
    : '<h4>For example</h4>';
  return `<div>${top}<p>${escapeHtml(does)}</p><h4>When you'd use it</h4><p>${escapeHtml(when)}</p></div>`;
}

/** Links to the other parts of the same subject. Nobody has to finish part 1 first. */
function showOtherParts() {
  byId('parts').innerHTML = partsOf(game)
    .map((part, i) => {
      if (part.id === game.id) return '';
      const about = i
        ? `${part.pitch} You can start here if you already know the basics.`
        : 'New to this? Part 1 starts from the very beginning.';
      return `<section class="band part"><div><h2>Part ${i + 1}: ${part.title}</h2><p>${about}</p></div><button class="big" data-part="${part.id}">Open part ${i + 1}</button></section>`;
    })
    .join('');
}

/** Connects the buttons once, when the page opens. */
export function setUpDashboard() {
  byId('games').onclick = (event: Event) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>('.game');
    if (!card) return;
    openGame(card.dataset.k!, card.querySelector<HTMLElement>('.cta')!);
  };
  byId('parts').onclick = (event: Event) => {
    const button = event.target as HTMLElement;
    if (button.dataset.part) openGame(button.dataset.part, button);
  };
  // A finger or a mouse arrives a moment before the tap. That moment is enough to load most of a story.
  for (const arrives of ['pointerover', 'pointerdown', 'focusin'])
    document.addEventListener(arrives, (event) => {
      const target = (event.target as HTMLElement).closest?.<HTMLElement>('[data-k], [data-part]');
      if (target) loadEarly(target.dataset.k || target.dataset.part!);
    });
  byId('tohub').onclick = showHub;
  setUpReview();
  byId('back').onclick = showDashboard;
  byId('air').onclick = () => showAbout(byId('about').hidden);
  byId('abok').onclick = () => {
    showAbout(false);
    focusInput();
  };
  byId('list').onclick = (event: Event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (!button || button.disabled) return;
    const n = +button.dataset.c!;
    const run = save.run;
    if (run?.ch === n && run.log?.length) play(n, run.log, run.carry);
    else play(n);
  };
  byId('wipe').onclick = () => {
    if (byId('wipe').textContent !== 'Yes, erase it') {
      byId('wipe').textContent = 'Yes, erase it';
      byId('fmsg').textContent = `This erases your progress in ${game.title}. It cannot be undone.`;
      return;
    }
    resetSave();
    byId('fmsg').textContent = 'Progress erased.';
    showDashboard();
  };
}
