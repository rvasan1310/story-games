/**
 * Save codes: carry your progress to another device by copying some text.
 *
 * A code is the save as JSON, made smaller, then written with letters and digits only.
 * Anybody can write a code by hand, so readCode() keeps only what it recognises. Never trust a
 * code just because it looks like one of ours.
 */
import type { Game, GameSave } from '../types';
import { GAME_IDS } from './state';

const START = 'STORY1-';
type Saves = Record<string, GameSave>;

const pipe = async (data: BlobPart, step: CompressionStream | DecompressionStream) =>
  new Uint8Array(
    await new Response(new Blob([data]).stream().pipeThrough(step as any)).arrayBuffer(),
  );

export async function makeCode(saves: Saves): Promise<string> {
  const small: Record<string, any> = {};
  for (const [id, { done, cmds, carry, review }] of Object.entries(saves))
    if (Object.keys(done).length || cmds.length) small[id] = { done, cmds, carry, review };
  const bytes = await pipe(JSON.stringify(small), new CompressionStream('deflate-raw'));
  const text = btoa(String.fromCharCode(...bytes));
  return START + text.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const isObject = (x: any) => !!x && typeof x === 'object' && !Array.isArray(x);
const strings = (x: any): string[] =>
  Array.isArray(x) ? x.filter((y) => typeof y === 'string') : [];
/** Story facts are small numbers, or a few words without anything that could be HTML. */
const isFact = (x: any) =>
  Number.isFinite(x) || (typeof x === 'string' && x.length <= 80 && !/[<>&"]/.test(x));

/** Keeps only the parts of one game's save that make sense. */
function clean(raw: any, game: Game): Omit<GameSave, 'run' | 'open'> {
  const done: Record<number, string[]> = {};
  for (const [n, chapter] of Object.entries(game.chapters)) {
    const found = strings(raw.done?.[n]).filter((key) => Object.hasOwn(chapter.endings, key));
    if (found.length) done[+n] = [...new Set(found)];
  }
  const cmds = strings(raw.cmds).filter((name) => Object.hasOwn(game.glossary, name));
  const carry = Object.fromEntries(
    Object.entries(isObject(raw.carry) ? raw.carry : {}).filter(
      ([name, value]) => /^[a-zA-Z]\w{0,20}$/.test(name) && isFact(value),
    ),
  );
  const ids = game.review?.questions.map((q) => q.id) || [];
  const review = isObject(raw.review) ? raw.review : {};
  const asked = Object.fromEntries(
    ids.flatMap((id) => (review.asked?.[id] > 0 ? [[id, Math.floor(+review.asked[id])]] : [])),
  );
  const [score, total] = Array.isArray(review.last) ? review.last : [];
  const last: [number, number] | null =
    Number.isInteger(score) &&
    Number.isInteger(total) &&
    0 <= score &&
    score <= total &&
    total <= 50
      ? [score, total]
      : null;
  const missed = strings(review.missed).filter((id) => ids.includes(id));
  return { done, cmds: [...new Set(cmds)], carry, review: { asked, missed, last } };
}

/**
 * Turns a code back into saves. Throws if it is not a code, or if part of it is missing.
 * `load` brings the stories in it, because only a story knows its own endings and commands.
 */
export async function readCode(code: string, load: (id: string) => Promise<Game>) {
  const text = code.replace(/\s/g, '');
  if (!text.startsWith(START) || text.length > 20_000) throw new Error('not a save code');
  const letters = atob(text.slice(START.length).replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(letters, (letter) => letter.charCodeAt(0));
  const json = new TextDecoder().decode(await pipe(bytes, new DecompressionStream('deflate-raw')));
  const raw = JSON.parse(json);
  if (!isObject(raw)) throw new Error('not a save code');
  const ids = GAME_IDS.filter((id) => isObject(raw[id]));
  const games = await Promise.all(ids.map(load));
  return Object.fromEntries(games.map((game) => [game.id, clean(raw[game.id], game)]));
}

/** Adds the progress from a code to a save. Nothing the player already has is lost. */
export function addProgress(mine: GameSave, theirs: Omit<GameSave, 'run' | 'open'>) {
  const both = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])];
  for (const [n, found] of Object.entries(theirs.done)) mine.done[+n] = both(mine.done[+n], found);
  mine.cmds = both(mine.cmds, theirs.cmds);
  mine.carry = { ...mine.carry, ...theirs.carry };
  for (const [id, times] of Object.entries(theirs.review.asked))
    mine.review.asked[id] = Math.max(times, mine.review.asked[id] || 0);
  mine.review.missed = both(mine.review.missed, theirs.review.missed);
  mine.review.last ??= theirs.review.last;
}
