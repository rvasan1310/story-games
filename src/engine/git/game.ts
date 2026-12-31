/** What Git part 2 and part 3 share: the terminal of the bash games, with Git in it. */
import { bashDrawings } from '../bash/drawings';
import { bashGame } from '../bash/game';
import { bashState, complete, visibleFiles } from '../bash';
import type { Attempt } from '../bash';
import { at } from '../bash/files';
import { state } from '../state';
import { gitDrawings } from './drawings';
import { gitHelp } from './help';
import { commands } from './commands';
import { headOf, parentsOf, type Commit, type Repo } from './repo';
import './index';

/** The story takes place in October, and starts at nine in the evening. */
export const NOW = at(10, 12, 21, 0);

/** The project where the player is now, or was last. */
export function repo(): Repo {
  let node = state.root;
  let found: Repo | undefined;
  for (const part of ['', ...state.cwd]) {
    if (part) node = node?.d?.[part];
    if (node?.d?.['.git']?.repo) found = node.d['.git'].repo;
  }
  if (found) state.project = found;
  return found || state.project;
}
export const theHub = (): Repo => Object.values(state.hub)[0] as Repo;
export const head = (): Commit | undefined => repo() && headOf(repo());
/** Every commit on a branch, the names of the messages only. */
export const messages = (where: Repo, branch = 'main'): string[] =>
  [...parentsOf(where, [where.branches[branch]])].map((id) => where.commits[id].message);
export const isIn = (where: Repo, id: string, branch = 'main') =>
  parentsOf(where, [where.branches[branch]]).has(id);
/** The commit with this message. */
export const find = (message: string, where = repo()): Commit =>
  Object.values(where.commits).findLast((commit) => commit.message.startsWith(message))!;
/** Used this Git command somewhere on the line, and it went well. */
export const ran = (a: Attempt, ...words: string[]) =>
  a.ok && new RegExp(`(^|[;&|(]\\s*)(git|gh)\\s+${words.join('\\s+')}(\\s|$)`).test(a.raw);

const codes = (): string[] => {
  const here = repo();
  if (!here) return [];
  if (state.looked === 'reflog') return [...new Set(here.been.map((one) => one.id))].slice(0, 6);
  return state.looked === 'log' ? (state.found || []).slice(0, 6) : [];
};

export const gitGame = {
  ...bashGame,
  partOf: 'git',
  song: 'git',
  /** Every line that you type takes a minute. Git writes down when things happened. */
  clock: 1,
  explain: gitHelp,
  realNote:
    'These are real Git commands. We checked hundreds of lines like these against the real Git, and they gave the same answer.',
  drawings: { ...bashDrawings, ...gitDrawings },
  newState: (c: any) => {
    const { root, hub = {}, name = 'you', ...extra } = c.computer();
    return {
      ...bashState(root, { machine: 'tower', now: NOW, ...extra }),
      hub,
      found: [],
      gitconfig: name
        ? {
            'user.name': name,
            'user.email': 'you@tower.example',
            'pull.rebase': 'false',
            'init.defaultbranch': 'main',
          }
        : {},
    };
  },
  /** On a phone nobody wants to type 4f0c2aa. The codes that are on the screen become buttons. */
  extraChips: () => [...codes(), ...visibleFiles()].slice(0, 9),
  complete(line: string): string | null {
    const word = line.match(/[^\s]*$/)![0];
    const start = line.slice(0, line.length - word.length);
    if (
      !/^\s*git\s+$/.test(start) &&
      !/^\s*git\s+(switch|checkout|merge|rebase|branch|log|push|diff|show|cherry-pick)\b/.test(
        start,
      )
    )
      return complete(line);
    const here = repo();
    const names = /^\s*git\s+$/.test(start)
      ? Object.keys(commands)
      : [
          ...Object.keys(here?.branches || {}),
          ...Object.keys(here?.tracking || {}),
          ...Object.keys(here?.tags || {}),
          'origin',
        ];
    const fits = word ? names.filter((name) => name.startsWith(word)) : [];
    if (!fits.length) return complete(line);
    let same = fits[0];
    for (const name of fits) while (!name.startsWith(same)) same = same.slice(0, -1);
    return start + same + (fits.length === 1 ? ' ' : '');
  },
};
