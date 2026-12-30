/** Everything that writes into the story window. */
import { byId, escapeHtml } from './dom';
import { beep } from './music';
import { game, log, replaying, save, state } from './state';

/** Adds one paragraph. The text may contain HTML, so escape anything from the player first. */
export function print(html: string, className = '') {
  const el = document.createElement('p');
  el.className = className;
  el.innerHTML = html;
  byId('out').append(el);
}

/** Plain storytelling. */
export const say = (...lines: string[]) => lines.forEach((line) => print(line));
/** Quieter text that teaches or helps. */
export const tip = (html: string) => print(html, 'tip');
/** Gives something that the player just did its real name. The words are in the game's `words`. */
export const word = (...names: string[]) =>
  names.forEach((name) => {
    const [means, why] = game.words![name];
    print(
      `<b>New word: ${name}</b><span>${escapeHtml(means)}</span><span><i>Why it matters:</i> ${escapeHtml(why)}</span>`,
      'word',
    );
  });
/** Output from a command or program. */
export const output = (html: string) => print(html, 'o');

/** Makes a character: const pip = speaker('PIP'), then pip('HELLO.') */
export const speaker =
  (name: string, pitch = 260) =>
  (...lines: string[]) =>
    lines.forEach((line) => {
      print(`<strong>${name}</strong> ${line}`, 'talk');
      beep(pitch, 0.2, 'sine', 0.05);
    });

/** Adds quick buttons above the input box. */
export const chip = (...names: string[]) =>
  names.forEach((name) => state.chips.includes(name) || state.chips.push(name));

/** Shows the words that belong to a goal or a command, the first time in each chapter. */
export function wordsFor(key: string) {
  if (state.explained?.includes(key)) return;
  const names = game.wordsAt?.[state.chapter]?.[key];
  if (!names) return;
  state.explained = [...(state.explained || []), key];
  word(...names);
}

/** Marks glossary entries as learned and adds buttons for the ones you can type. */
export const learn = (...names: string[]) =>
  names.forEach((name) => {
    if (name !== './file' && !game.concepts?.includes(name)) chip(name);
    if (!replaying && !save.cmds.includes(name)) save.cmds.push(name);
    wordsFor(name);
  });

/** A full meter. One turn uses one point, so this is how many turns a chapter has at the start. */
export const FULL_METER = 62;

/** What the player sees: how much is left, out of 100. It only shows 0 when it is really empty. */
export const meterLeft = (points: number = state.meter) =>
  points > 0 ? Math.max(1, Math.round((points / FULL_METER) * 100)) : 0;

/** Adds to (or takes from) the air, battery or backup power. */
export function changeMeter(amount: number) {
  state.meter = Math.max(0, Math.min(FULL_METER, state.meter + amount));
}

/** "Change my last choice" returns here. Also makes sure nobody is stuck with an empty meter. */
export function checkpoint() {
  state.checkpoint = log.length;
  state.meter = Math.max(state.meter, 35);
}
