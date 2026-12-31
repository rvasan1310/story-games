/**
 * The story engine: starting chapters, moving through steps, choices and endings.
 *
 * The life of a chapter:
 *   play() -> intro() -> nextStep() -> [player types] -> act() -> game.run()
 *          -> passTask() -> nextStep() -> ... -> finish('ending')
 */
import { hideCommand } from './show';
import { why } from '../games/shared/why';
import { byId, escapeHtml } from './dom';
import { sync } from './music';
import { beep } from './music';
import {
  changeMeter,
  checkpoint,
  FULL_METER,
  learn,
  meterLeft,
  output,
  say,
  tip,
  wordsFor,
} from './print';
import {
  carriedIn,
  game,
  history,
  log,
  replaying,
  save,
  setReplaying,
  setState,
  startLog,
  state,
  writeSave,
} from './state';
import type { Task } from '../types';
import { focusInput, refresh, showAbout, showScreen } from '../ui/screen';
import { showDashboard } from '../ui/dashboard';

export const chapter = () => game.chapters[state.chapter];

/** Runs story steps until the player has to do something. */
export function nextStep() {
  const steps = chapter().steps!;
  while (!state.over && !state.choice && state.step < steps.length) {
    const step = steps[state.step];
    if (typeof step === 'function') {
      state.step++;
      step();
      continue;
    }
    checkpoint();
    if ('choice' in step) {
      state.step++;
      offerChoice(step.choice);
      return;
    }
    state.task = step;
    state.hintsShown = 0;
    step.onStart?.();
    if (game.mode === 'code') state.starterCode = step.code;
    game.onTask?.(step);
    return;
  }
}

/** The player got it right. */
export function passTask(result?: any) {
  const task: Task = state.task;
  state.task = null;
  state.step++;
  if (task.learn) learn(...([] as string[]).concat(task.learn));
  wordsFor(task.goal);
  task.onPass?.(result);
  if (!state.over) nextStep();
}

/** Takes one point from the meter. Returns false if that ended the chapter. */
export function spendTurn(): boolean {
  if (state.over || state.choice) return true;
  changeMeter(-1);
  if (state.meter === 0) finish('empty');
  return !state.over;
}

/* ---------- choices ---------- */

let timer: ReturnType<typeof setInterval> | undefined;
export const stopClock = () => clearInterval(timer);

export function offerChoice(key: string) {
  const choice = chapter().choices[key];
  state.choice = key;
  const box = document.createElement('div');
  box.className = 'pick';
  box.innerHTML =
    (choice.time ? '<div class="clock"><b></b></div>' : '') +
    choice.options
      .map(([text], i) => `<button data-i="${i}">${escapeHtml(text)}</button>`)
      .join('');
  box.onclick = (event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (button && !button.disabled) act('#' + button.dataset.i);
  };
  byId('out').append(box);
  state.choiceBox = box;
  if (!replaying) startClock();
}

function startClock() {
  stopClock();
  const choice = chapter().choices[state.choice];
  if (!choice?.time) return;
  const started = Date.now();
  const bar = state.choiceBox.querySelector('.clock b');
  timer = setInterval(() => {
    const left = 1 - (Date.now() - started) / choice.time! / 1000;
    bar.style.width = Math.max(0, left * 100) + '%';
    if (left <= 0) {
      stopClock();
      act('#late');
    }
  }, 100);
}

function choose(answer: string) {
  const choice = chapter().choices[state.choice];
  if (!choice || (answer === 'late' ? !choice.late : !choice.options[+answer])) return;
  stopClock();
  state.choice = null;
  // Only the answer stays in the story. The ones that nobody picked would be in the way.
  const line = document.createElement('p');
  line.className = 'cmd chose';
  line.textContent =
    answer === 'late' ? 'You ran out of time.' : `You chose: ${choice.options[+answer][0]}`;
  state.choiceBox.replaceWith(line);
  if (answer === 'late') choice.late!();
  else choice.options[+answer][1]();
  if (!state.over) choice.after?.();
  if (!state.over && chapter().steps) nextStep();
}

/* ---------- endings ---------- */

/** Ends the chapter. 'empty' means the meter ran out. */
export function finish(key: string) {
  state.over = true;
  stopClock();
  const c = chapter();
  const n = state.chapter;
  const won = key !== 'empty';
  const [title, text] = won ? c.endings[key] : game.outOfMeter;
  if (won && !replaying) {
    save.done[n] = [...new Set([...(save.done[n] || []), key])];
    save.carry = { ...save.carry, ...state.carry, trust: state.trust, ['e' + n]: key };
    writeSave();
  }
  say(typeof text === 'function' ? text() : text);
  if (won) c.outro?.(key);

  const found = (save.done[n] || []).length;
  const total = Object.keys(c.endings).length;
  const chapters = Object.keys(game.chapters).length;
  const summary = won
    ? `Chapter ${n} of ${chapters} done. ${game.meter} left: ${meterLeft()}%. Endings found: ${found} of ${total}.`
    : 'You can pick up from the last safe point, with a little more time.';
  const lessons = c.teach
    .map((name) => `<dt>${escapeHtml(name)}</dt><dd>${game.glossary[name]}</dd>`)
    .join('');
  const next = game.chapters[n + 1];
  const panel = document.createElement('section');
  panel.className = 'end';
  panel.innerHTML = `
    <h2>${title}</h2><p>${summary}</p>
    ${won ? `<dl>${lessons}</dl><p class="real"><b>In real life:</b> ${why[game.id].chapters[n - 1]}</p><p>${game.realNote}</p>` : ''}
    ${won ? `<p class="next">${next ? `<b>Next: ${next.name}.</b> ${next.line}` : game.draft || game.growing ? 'The next chapter is still being written.' : 'That was the last chapter.'}</p>` : ''}
    <div>
      ${won && next ? `<button class="big" data-a="next">Play chapter ${n + 1}</button>` : ''}
      <button ${won ? '' : 'class="big"'} data-a="again">${won ? c.redo || 'Change my last choice' : 'Try again from here'}</button>
      ${won ? '<button data-a="copy">Copy my result</button>' : ''}
      <button data-a="new">Restart chapter</button>
      <button data-a="home">All chapters</button>
    </div>`;
  byId('out').append(panel);

  const { checkpoint: back } = state;
  const left = meterLeft();
  panel.onclick = async (event) => {
    const button = (event.target as HTMLElement).closest('button');
    const action = button?.dataset.a;
    if (action === 'next') play(n + 1, [], save.carry);
    if (action === 'again') play(n, log.slice(0, back), carriedIn);
    if (action === 'new') play(n, [], carriedIn);
    if (action === 'home') showDashboard();
    if (action === 'copy') {
      const result = `I finished chapter ${n} of ${game.title}, a story game that teaches ${game.topic}.\nEnding: ${title} (${found} of ${total} found), ${game.meter} left: ${left}%.\n${game.shareQuestion}`;
      try {
        await navigator.clipboard.writeText(result);
        button!.textContent = 'Copied';
      } catch {
        button!.textContent = 'Could not copy';
        output(escapeHtml(result));
      }
    }
  };
}

/* ---------- playing ---------- */

/** Handles one line without saving or redrawing. Used live and when replaying. */
function handle(line: string) {
  if (line[0] === '#') return choose(line.slice(1));
  const text = game.mode === 'code' ? line.replace(/\s+$/, '') : line.trim();
  if (text && (!chapter().steps || state.task)) game.run(text);
}

/** Everything the player does goes through here. */
export function act(line: string) {
  const isChoice = line[0] === '#';
  if (state.over || isChoice !== !!state.choice) return;
  showAbout(false);
  hideCommand();
  log.push(line);
  handle(line);
  beep(isChoice ? 330 : 620, 0.06);
  save.run = state.over ? null : { ch: state.chapter, log, carry: carriedIn };
  writeSave();
  refresh();
  focusInput();
}

/** Starts a chapter. Pass an old log to pick up where the player stopped. */
export async function play(n: number, oldLog: string[] = [], carry = save.carry) {
  stopClock();
  const c = game.chapters[n];
  startLog(carry);
  byId('out').innerHTML = '';
  if (game.prepare) {
    // Hide the input until the game is ready, so nobody types into the wrong chapter.
    setState({ over: true });
    byId('foot').hidden = true;
    showScreen('app');
    byId('out').textContent = 'Getting things ready...';
    try {
      await game.prepare();
    } catch {
      byId('out').textContent =
        'This game could not load. Check your connection and reload the page.';
      return;
    }
    byId('out').innerHTML = '';
    byId('foot').hidden = false;
  }
  setState({
    chapter: n,
    step: 0,
    task: null,
    choice: null,
    ask: null,
    over: false,
    meter: FULL_METER,
    trust: (n > 1 && carriedIn.trust) || 0,
    carry: JSON.parse(JSON.stringify(carriedIn)),
    flags: {},
    chips: [...(c.know || [])],
    seen: [],
    checkpoint: 0,
    ...game.newState?.(c, n),
  });
  for (const fact of game.forget?.[n] || []) delete state.carry[fact];

  setReplaying(true);
  showScreen('app');
  byId('ct').innerHTML =
    `<small><span>Chapter </span>${n} of ${Object.keys(game.chapters).length}</small> ${c.name}`;
  c.intro();
  if (c.steps) nextStep();
  for (const line of oldLog) {
    if (state.over || (line[0] === '#') !== !!state.choice) continue;
    log.push(line);
    if (line[0] !== '#') history.push(line);
    handle(line);
  }
  setReplaying(false);

  if (state.choice) startClock();
  save.run = state.over ? null : { ch: n, log, carry: carriedIn };
  writeSave();
  refresh();
  hideCommand();
  // New players see what the meter is. It closes when they type something.
  showAbout(n === 1 && !log.length && !Object.keys(save.done).length);
  focusInput();
  sync();
}

export const genericHint = () =>
  tip('There is no perfect answer. The story remembers what you do.');
