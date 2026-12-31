/**
 * What Git remembers. A Repo sits in the .git folder of a project, or on the hub.
 *
 * It is the small Git of part 1 with everything that teams need on top: remotes, tags, a stash, and a
 * log of every place where HEAD has been.
 */
import { sha256 } from '../sha256';
import { state } from '../state';
import { look, newNode, show, when, type Node } from '../bash/files';
import { Problem } from '../bash/run';
import type { Snapshot } from './compare';
import type { Commit as SmallCommit, Repo as SmallRepo } from './small';

export interface Commit extends SmallCommit {
  long: string;
  email: string;
  /** In minutes of the story. */
  time: number;
  /** When this copy was made. A commit that was copied keeps the time of the first one. */
  made: number;
}
/** One step of a rebase. */
export interface Step {
  does: 'pick' | 'reword' | 'squash' | 'fixup' | 'drop' | 'edit';
  id: string;
}
/** Something that has begun and is not finished yet. */
export type Doing =
  | { kind: 'merge'; theirs: string; message: string }
  | { kind: 'pick' | 'revert'; id: string; message: string; before: string }
  | { kind: 'rebase'; branch: string; onto: string; before: string; todo: Step[]; done: Step[] };
export interface Stash {
  id: string;
  title: string;
  base: string;
  files: Snapshot;
  staged: Snapshot;
  extra: Snapshot;
}
export interface Pull {
  n: number;
  title: string;
  body: string;
  branch: string;
  author: string;
  state: 'OPEN' | 'MERGED' | 'CLOSED';
  approved?: boolean;
  comments: [who: string, says: string][];
}
export interface Repo extends Omit<SmallRepo, 'commits'> {
  commits: Record<string, Commit>;
  /** The commit where we are, when that is not the end of a branch. */
  at: string | null;
  /** Files that both sides changed, and how. */
  conflicts: Record<string, string>;
  doing: Doing | null;
  /** Name to address. */
  remotes: Record<string, string>;
  /** "origin/main" to a commit: what we knew when we last asked. */
  tracking: Record<string, string>;
  upstream: Record<string, string>;
  tags: Record<string, { id: string; message?: string }>;
  stash: Stash[];
  /** Every place where HEAD has been, the newest first. */
  been: { id: string; what: string }[];
  /** Where we were before the last big move. Its name is ORIG_HEAD. */
  orig: string;
  last: string | null;
  /** How a detached HEAD is called: the commit where it was detached. */
  from: string;
  bisect: { good: string[]; bad: string; start: string } | null;
  config: Record<string, string>;
  /** The hub: nobody may push to these branches directly. */
  guarded?: string[];
  pulls?: Pull[];
}

export const emptyRepo = (): Repo => ({
  commits: {},
  order: [],
  branches: {},
  head: 'main',
  staged: {},
  merging: null,
  at: null,
  conflicts: {},
  doing: null,
  remotes: {},
  tracking: {},
  upstream: {},
  tags: {},
  stash: [],
  been: [],
  orig: '',
  last: null,
  from: '',
  bisect: null,
  config: {},
});

export const die = (message: string, code = 128): never => {
  throw new Problem(message, code);
};

export const headId = (repo: Repo): string | undefined => repo.at || repo.branches[repo.head];
export const headOf = (repo: Repo): Commit | undefined => repo.commits[headId(repo) || ''];
export const filesOf = (repo: Repo, id = headId(repo)): Snapshot =>
  repo.commits[id || '']?.files || {};

const identity = () => ({
  name: state.gitconfig?.['user.name'] || '',
  email: state.gitconfig?.['user.email'] || '',
});
export function makeCommit(
  repo: Repo,
  message: string,
  files: Snapshot,
  parents: string[],
  by: { author?: string; email?: string; time?: number; made?: number } = {},
): Commit {
  const me = identity();
  const author = by.author || me.name || state.user;
  const time = by.time ?? state.now;
  const made = by.made ?? state.now;
  const long = sha256(
    JSON.stringify([message, parents, author, time, made, Object.entries(files).sort()]),
  ).slice(0, 40);
  const id = long.slice(0, 7);
  const commit: Commit = {
    id,
    long,
    message,
    parents,
    files: { ...files },
    branch: repo.at ? '' : repo.head,
    author,
    email: by.email || (by.author ? `${by.author.toLowerCase()}@tower.example` : me.email),
    time,
    made,
  };
  repo.commits[id] = commit;
  if (!repo.order.includes(id)) repo.order.push(id);
  return commit;
}
/** Puts HEAD (and the branch that it is on) somewhere else, and remembers that. */
export function moveHead(repo: Repo, id: string, what: string) {
  if (repo.at) repo.at = id;
  else repo.branches[repo.head] = id;
  repo.been.unshift({ id, what });
}

/* ---------- finding commits ---------- */

export function parentsOf(repo: Repo, ids: string[]): Set<string> {
  const seen = new Set<string>();
  const queue = [...ids];
  while (queue.length) {
    const id = queue.pop()!;
    if (!id || seen.has(id) || !repo.commits[id]) continue;
    seen.add(id);
    queue.push(...repo.commits[id].parents);
  }
  return seen;
}
/** Understands HEAD, main, origin/main, v1.0, a1b2c3d, and what can come after it: ~2 ^ @{1} */
export function resolve(repo: Repo, name = 'HEAD'): Commit | undefined {
  const m = name.match(/^(.*?)((?:~\d*|\^\d*|@\{[^}]*\})*)$/)!;
  let [, base, tail] = m;
  if (base === '@' || base === '') base = 'HEAD';
  let id: string | undefined;
  if (base === 'HEAD') id = headId(repo);
  else if (base === 'ORIG_HEAD') id = repo.orig;
  else if (base === 'stash' || base === 'refs/stash') {
    const at = +(tail.match(/^@\{(\d+)\}/)?.[1] || 0);
    const one = repo.stash[at];
    if (!one) return;
    return {
      ...repo.commits[one.base],
      id: one.id.slice(0, 7),
      files: one.files,
      parents: [one.base],
      message: one.title,
    };
  } else
    id =
      repo.branches[base] ||
      repo.tags[base]?.id ||
      repo.tracking[base] ||
      repo.tracking[`${base}/HEAD`] ||
      (/^[0-9a-f]{4,40}$/.test(base)
        ? Object.values(repo.commits).find((c) => c.long.startsWith(base))?.id
        : undefined);
  let commit: Commit | undefined = repo.commits[id || ''];
  for (const [, sign, n, at] of tail.matchAll(/([~^])(\d*)|@\{([^}]*)\}/g)) {
    if (at !== undefined) {
      if (/^u(pstream)?$/.test(at))
        commit = repo.commits[repo.tracking[repo.upstream[base === 'HEAD' ? repo.head : base]]];
      else commit = repo.commits[repo.been[+at]?.id];
    } else if (sign === '~')
      for (let i = 0; i < +(n || 1) && commit; i++) commit = repo.commits[commit.parents[0]];
    else commit = commit && (n === '0' ? commit : repo.commits[commit.parents[+(n || 1) - 1]]);
  }
  return commit;
}
export const known = (repo: Repo, name: string): Commit =>
  resolve(repo, name) ||
  die(
    `fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`,
  );
/** The newest commit that both have. */
export function shared(repo: Repo, a: string, b: string): Commit | undefined {
  const mine = parentsOf(repo, [a]);
  const both = [...parentsOf(repo, [b])].filter((id) => mine.has(id));
  // The best one is not a parent of another one.
  return both
    .map((id) => repo.commits[id])
    .find(
      (c) => !both.some((id) => id !== c.id && parentsOf(repo, repo.commits[id].parents).has(c.id)),
    );
}

/* ---------- the project on the disk ---------- */

export interface Place {
  repo: Repo;
  /** The folder with .git in it. */
  node: Node;
  path: string[];
}
/** Looks for .git here, and then in every folder above. */
export function findRepo(): Place {
  for (let path = [...state.cwd]; ; path = path.slice(0, -1)) {
    const { node } = look(show(path));
    const repo = node?.d?.['.git']?.repo as Repo | undefined;
    if (repo) return { repo, node: node!, path };
    if (!path.length) break;
  }
  return die('fatal: not a git repository (or any of the parent directories): .git');
}
/** Every file below this folder, as { 'sub/name.txt': 'text' }. */
export function readFolder(node: Node, before = ''): Snapshot {
  const files: Snapshot = {};
  for (const [name, child] of Object.entries(node.d || {})) {
    if (!before && name === '.git') continue;
    if (child.d) Object.assign(files, readFolder(child, `${before}${name}/`));
    else files[before + name] = child.t || '';
  }
  return files;
}
export function writeFile(node: Node, path: string, text: string | undefined) {
  const parts = path.split('/');
  const name = parts.pop()!;
  const above: Node[] = [node];
  for (const part of parts) {
    const here = above.at(-1)!;
    if (!here.d![part]) {
      if (text === undefined) return;
      here.d![part] = newNode({ d: {} });
    }
    above.push(here.d![part]);
  }
  const folder = above.at(-1)!;
  if (text !== undefined) {
    if (folder.d![name]) Object.assign(folder.d![name], { t: text, time: state.now });
    else folder.d![name] = newNode({ t: text, ...(/^#!/.test(text) && { mode: 0o755 }) });
    return;
  }
  delete folder.d![name];
  // Git does not keep empty folders.
  for (let i = parts.length; i > 0; i--)
    if (!Object.keys(above[i].d!).length) delete above[i - 1].d![parts[i - 1]];
}
/** Makes the files in the folder like `next`. Files that Git does not know stay where they are. */
export function checkOut({ repo, node }: Place, next: Snapshot) {
  const now = readFolder(node);
  for (const name of Object.keys(repo.staged))
    if (!(name in next)) writeFile(node, name, undefined);
  for (const [name, text] of Object.entries(next))
    if (now[name] !== text) writeFile(node, name, text);
  repo.staged = { ...next };
}

/** What .gitignore says about a path. The last rule that fits wins. */
export function ignores(node: Node): (path: string) => boolean {
  const rules = (node.d?.['.gitignore']?.t || '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && line[0] !== '#')
    .map((line) => {
      const not = line[0] === '!';
      let rule = not ? line.slice(1) : line;
      const folder = rule.endsWith('/');
      if (folder) rule = rule.slice(0, -1);
      const rooted = rule.includes('/');
      rule = rule.replace(/^\//, '');
      const source = rule
        .replace(/[.+^${}()|\\]/g, '\\$&')
        .replace(/\*\*\/?/g, '\u0000')
        .replace(/\*/g, '[^/]*')
        .replace(/\?/g, '[^/]')
        .replace(/\u0000/g, '(?:.*/)?');
      return { not, folder, test: new RegExp(`^${rooted ? '' : '(?:.*/)?'}${source}$`) };
    });
  return (path) => {
    let hidden = false;
    const parts = path.split('/');
    // A folder that is ignored hides everything in it.
    for (let i = 1; i <= parts.length; i++) {
      const here = parts.slice(0, i).join('/');
      for (const { not, folder, test } of rules)
        if ((!folder || i < parts.length) && test.test(here)) hidden = !not;
      if (hidden && i < parts.length) return true;
    }
    return hidden;
  };
}

export function dateLine(time: number) {
  const t = when(time);
  return `${t.dayName} ${t.monthName} ${+t.day} ${t.hour}:${t.minute}:00 ${t.year} +0000`;
}
