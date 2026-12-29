/**
 * The review quiz: a short test on everything the player has learned in one game.
 *
 * The rules:
 *   - It only asks about chapters the player has finished.
 *   - Two tries for a typed answer, one for multiple choice. Spelling mistakes are free.
 *   - A missed question comes back once at the end of the round, but no longer adds to the score.
 *   - Questions missed last time come first, then the ones asked least often.
 *
 * To give another game a review, add `review` to its index.ts. See games/sql/review.ts.
 */
import { byId, escapeHtml } from '../engine/dom';
import { beep, sync } from '../engine/music';
import { game, save, writeSave } from '../engine/state';
import { play } from '../engine/story';
import type { Question } from '../types';
import { showDashboard } from './dashboard';
import { chipText, editorKeys, grow, typeInto } from './input';
import { CODE_CHIPS, showScreen } from './screen';

const TRIES = 2;

/** The chapters a review may ask about. While testing, `open` opens all of the review too. */
const chaptersToReview = () =>
  Object.keys(game.chapters)
    .map(Number)
    .filter((n) => save.open || save.done[n]?.length);

/** Chooses the questions for one round, from `chapters` only. */
export function pickQuestions(
  all: Question[],
  chapters: number[],
  { asked, missed }: { asked: Record<string, number>; missed: string[] },
): Question[] {
  const each = chapters.length <= 3 ? 3 : 2;
  const priority = (q: Question) => (missed.includes(q.id) ? -1 : asked[q.id] || 0);
  return chapters.flatMap((n) =>
    all
      .filter((q) => q.chapter === n)
      .sort((a, b) => priority(a) - priority(b))
      .slice(0, each),
  );
}

/* ---------- the round ---------- */

let queue: Question[] = [];
let total = 0;
let at = 0;
let tries = 0;
let missed: Question[] = [];

const current = () => queue[at];
/** True once we are past the scored questions, going over the ones that were missed. */
const isRepeat = () => at >= total;

/** The Review box on the dashboard. */
export function showReviewCard() {
  byId('review').hidden = !game.review;
  if (!game.review) return;
  const chapters = chaptersToReview();
  const { last } = save.review;
  const count = pickQuestions(game.review.questions, chapters, save.review).length;
  byId('rgo').disabled = !count;
  byId('rv').textContent = !count
    ? 'Finish chapter 1 to open a short quiz on what you learned.'
    : `${count} quick questions on ${save.open ? 'all the chapters' : chapters.length === 1 ? 'the chapter you finished' : `the ${chapters.length} chapters you finished`}. No hints.` +
      (last ? ` Last time you got ${last[0]} of ${last[1]}.` : '');
}

async function startReview() {
  showScreen('quiz');
  sync();
  byId('qbody').hidden = true;
  byId('qn').textContent = 'Getting ready...';
  try {
    await game.prepare?.();
  } catch {
    byId('qn').textContent = 'This could not load. Check your connection.';
    return;
  }
  // The player may have left while it was loading.
  if (byId('quiz').hidden) return;
  queue = pickQuestions(game.review!.questions, chaptersToReview(), save.review);
  total = queue.length;
  at = 0;
  missed = [];
  byId('qbody').hidden = false;
  byId('qintro').textContent = game.review!.intro;
  byId('qref').textContent = game.review!.reference;
  byId('qchips').innerHTML = (CODE_CHIPS[game.id] || [])
    .map((name) => `<button type="button">${escapeHtml(name)}</button>`)
    .join('');
  ask();
}

/** Shows or hides everything you can answer with. */
function showInputs(on: boolean) {
  const typed = on && !current()?.options;
  byId('qf').hidden = byId('qchips').hidden = !typed;
  byId('qshow').hidden = !on;
}

function ask() {
  const q = current();
  tries = 0;
  byId('qend').hidden = true;
  byId('qnext').hidden = true;
  byId('qref').hidden = !game.review!.reference;
  byId('qask').hidden = false;
  byId('qnote').hidden = !q.note;
  byId('qnote').innerHTML = q.note || '';
  byId('qintro').hidden = at > 0;
  byId('qout').innerHTML = '';
  byId('qcode').value = q.start || '';
  byId('qcode').rows = game.mode === 'line' ? 1 : q.start ? q.start.split('\n').length + 2 : 3;
  byId('qn').textContent = isRepeat()
    ? `Once more: ${at - total + 1} of ${queue.length - total}`
    : `Question ${at + 1} of ${total}`;
  byId('qask').textContent = q.ask;
  // The second time, the options are in a different order, so remembering the position is no help.
  const options = isRepeat() ? [...(q.options || [])].reverse() : q.options || [];
  byId('qopts').hidden = !options.length;
  byId('qopts').innerHTML = options
    .map((text) => `<button type="button">${escapeHtml(text)}</button>`)
    .join('');
  showInputs(true);
  byId('qbody').scrollTop = 0;
  // Not on phones, where this would open the keyboard on top of the question.
  if (!q.options && matchMedia('(hover:hover)').matches) byId('qcode').focus();
  else byId('qask').focus();
}

const add = (html: string, className = '') =>
  byId('qout').insertAdjacentHTML('beforeend', `<p class="${className}">${html}</p>`);

/** Ends the current question and remembers how it went. */
function settle(right: boolean) {
  const q = current();
  const remember = save.review;
  if (!isRepeat()) {
    remember.asked[q.id] = (remember.asked[q.id] || 0) + 1;
    remember.missed = remember.missed.filter((id) => id !== q.id);
    if (!right) {
      remember.missed.push(q.id);
      missed.push(q);
      queue.push(q);
    }
    writeSave();
  }
  add(right ? 'Right.' : 'Not this time.', 'verdict');
  if (!right) {
    add(q.options ? 'The answer is:' : 'One way to write it:');
    add(escapeHtml(q.answer), 'answer best');
    if (!isRepeat()) add('This one will come back at the end.', 'tip');
  }
  if (q.why) add(q.why, 'tip');
  beep(right ? 620 : 220, 0.12);
  showInputs(false);
  byId('qnext').textContent = at + 1 < queue.length ? 'Next question' : 'See how you did';
  byId('qnext').hidden = false;
  byId('qnext').focus();
  byId('qnext').scrollIntoView({ block: 'nearest' });
}

/** The player typed an answer. */
function submit() {
  const typed = byId('qcode').value.trim();
  if (!typed || byId('qf').hidden) return;
  const { result, output, message } = game.review!.check(current(), typed);
  byId('qout').innerHTML = '';
  add(escapeHtml(typed), 'answer');
  if (output) add(output, 'o');
  if (result === 'right') return settle(true);
  if (message) add(message);
  if (result === 'wrong' && ++tries >= TRIES) return settle(false);
  if (result === 'wrong') add('One more try.', 'tip');
  byId('qout').scrollIntoView({ block: 'nearest' });
}

/** The player pressed a multiple choice button. */
function choose(button: HTMLButtonElement) {
  const right = button.textContent === current().answer;
  for (const other of byId('qopts').querySelectorAll('button')) other.disabled = true;
  button.className = 'on';
  settle(right);
}

/* ---------- the score ---------- */

function showScore() {
  const score = total - missed.length;
  save.review.last = [score, total];
  writeSave();
  for (const id of ['qintro', 'qref', 'qask', 'qnote', 'qopts', 'qnext']) byId(id).hidden = true;
  showInputs(false);
  byId('qout').innerHTML = '';
  byId('qn').textContent = 'Finished';

  const ideas = [...new Map(missed.map((q) => [q.idea, q])).values()];
  const practise = ideas
    .map(
      (q) =>
        `<dt>${escapeHtml(q.idea)}</dt><dd>${game.glossary[q.idea]} (chapter ${q.chapter})</dd>`,
    )
    .join('');
  const chapters = [...new Set(missed.map((q) => q.chapter))];
  byId('qend').innerHTML = `
    <h2 tabindex="-1">You know ${score} of ${total}</h2>
    ${
      missed.length
        ? `<p>Worth another look:</p><dl>${practise}</dl><p>The next review starts with these.</p>`
        : '<p>Every one, without hints. Come back in a week and see if it is still there.</p>'
    }
    <div>
      <button class="big" data-a="again">Review again</button>
      ${chapters.map((n) => `<button data-play="${n}">Replay chapter ${n}</button>`).join('')}
      <button data-a="copy">Copy my result</button>
      <button data-a="home">All chapters</button>
    </div>`;
  byId('qend').hidden = false;
  byId('qend').querySelector('h2').focus();
  byId('qbody').scrollTop = 0;
}

async function scoreButton(button: HTMLButtonElement) {
  const { a: action, play: n } = button.dataset;
  if (n) play(+n);
  if (action === 'again') startReview();
  if (action === 'home') showDashboard();
  if (action === 'copy') {
    const [score, of] = save.review.last!;
    try {
      await navigator.clipboard.writeText(
        `I got ${score} of ${of} in the ${game.topic} review of ${game.title}, a story game that teaches ${game.topic}.`,
      );
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Could not copy';
    }
  }
}

/** Connects the buttons once, when the page opens. */
export function setUpReview() {
  const buttonFor = (event: Event) => (event.target as HTMLElement).closest('button');
  byId('rgo').onclick = startReview;
  byId('qback').onclick = showDashboard;
  byId('qshow').onclick = () => {
    byId('qout').innerHTML = '';
    for (const button of byId('qopts').querySelectorAll('button')) button.disabled = true;
    settle(false);
  };
  byId('qnext').onclick = () => {
    at++;
    if (at < queue.length) ask();
    else showScore();
  };
  byId('qf').onsubmit = (event: Event) => {
    event.preventDefault();
    submit();
  };
  byId('qcode').onkeydown = (event: KeyboardEvent) => {
    if (game.mode === 'code') return editorKeys(event, submit);
    if (event.key !== 'Enter') return;
    event.preventDefault();
    submit();
  };
  byId('qcode').oninput = () => game.mode === 'code' && grow(byId('qcode'));
  byId('qchips').onclick = (event: Event) => {
    const name = buttonFor(event)?.textContent;
    if (name) typeInto(byId('qcode'), ...chipText(name));
  };
  byId('qopts').onclick = (event: Event) => {
    const button = buttonFor(event);
    if (button && !button.disabled) choose(button);
  };
  byId('qend').onclick = (event: Event) => {
    const button = buttonFor(event);
    if (button) scoreButton(button);
  };
}
