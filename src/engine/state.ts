/**
 * Everything the game knows right now, and everything it remembers between visits.
 *
 * - `game`  is the story being played (Linux, Python...).
 * - `state` is the chapter in progress. It is rebuilt from scratch by play().
 * - `save`  is what we keep in the browser for the current game.
 */
import type { Game, GameSave } from '../types';

const STORAGE_KEY = 'pod7';
export const GAME_IDS = [
  'linux',
  'python',
  'net',
  'git',
  'sql',
  'sql2',
  'sql3',
  'cyber',
  'cyber2',
  'net2',
  'linux2',
  'cloud',
  'docker',
  'regex',
  'cyber3',
  'python2',
  'python3',
  'python4',
  'linux3',
  'linux4',
  'git2',
  'git3',
  'net3',
  'net4',
];

export const emptySave = (): GameSave => ({
  done: {},
  cmds: [],
  carry: {},
  run: null,
  /** Opens every chapter. Only for testing: see docs/FIRST-CHANGES.md */
  open: false,
  review: { asked: {}, missed: [], last: null },
});

function load(): { games: Record<string, GameSave>; music?: boolean } {
  let stored: any = {};
  try {
    stored = JSON.parse(localStorage[STORAGE_KEY] || '{}') || {};
  } catch {
    /* private window, or a damaged save: start fresh */
  }
  if (!stored.games) {
    // The very first version only had the Linux game. Keep that progress.
    const old = stored.done
      ? stored
      : {
          done: stored.ends?.length ? { 1: stored.ends } : {},
          cmds: stored.ends?.length
            ? ['ls', 'ls -a', 'cat', 'cd', 'grep', 'chmod +x', './file']
            : [],
          run: stored.log?.length ? { ch: 1, log: stored.log, carry: {} } : null,
        };
    stored = { games: { linux: { ...emptySave(), ...old } } };
  }
  // Objects were part 2 for a day, before the course had three parts.
  const objects = stored.games.python2;
  if (objects?.done?.[1]?.some((ending) => ['pip', 'own', 'blank'].includes(ending))) {
    stored.games.python3 = objects;
    delete stored.games.python2;
  }
  for (const id of GAME_IDS) stored.games[id] = { ...emptySave(), ...stored.games[id] };
  return stored;
}

export const allSaves = load();

export function writeSave() {
  try {
    localStorage[STORAGE_KEY] = JSON.stringify(allSaves);
  } catch {
    /* storage is full or blocked: the game still works, it just forgets */
  }
}

export let game: Game;
export let save: GameSave;
export let state: any = {};

/**
 * Everything the player typed or chose this chapter, in order. Choices look like "#0".
 * To resume, we replay this list, so chapters must never depend on random numbers.
 */
export let log: string[] = [];
export let history: string[] = [];
/** True while a saved chapter is being replayed, so nothing plays or saves twice. */
export let replaying = false;
/** What earlier chapters handed to this one. */
export let carriedIn: Record<string, any> = {};

export function setGame(next: Game) {
  game = next;
  save = allSaves.games[next.id];
}
export function resetSave() {
  save = allSaves.games[game.id] = emptySave();
  writeSave();
}
export function setState(next: any) {
  state = next;
}
export function startLog(carry: Record<string, any>) {
  log = [];
  history = [];
  carriedIn = JSON.parse(JSON.stringify(carry || {}));
}
export function setReplaying(on: boolean) {
  replaying = on;
}
