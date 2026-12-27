/**
 * A small version of Git that lives in memory.
 *
 * The big idea is the same as real Git: a commit is a snapshot of every file plus a link to the
 * commit before it. A branch is only a name that points at a commit.
 * tests/unit/git.test.ts runs the same commands through real Git and compares the results.
 */
import { fail } from './shell';

/** Every file and its text, at one moment. */
export type Snapshot = Record<string, string>;
export interface Commit {
  id: string;
  message: string;
  parents: string[];
  files: Snapshot;
  /** The branch it was made on, so the picture can give each branch its own lane. */
  branch: string;
  author: string;
}
export interface Repo {
  commits: Record<string, Commit>;
  order: string[];
  branches: Record<string, string>;
  head: string;
  /** The staging area: what the next commit will contain. */
  staged: Snapshot;
  /** Set while a merge has conflicts to sort out. */
  merging: { theirs: string; name: string; conflicts: string[] } | null;
}

export const newRepo = (): Repo => ({
  commits: {},
  order: [],
  branches: {},
  head: 'main',
  staged: {},
  merging: null,
});

const last = (repo: Repo): Commit | undefined => repo.commits[repo.branches[repo.head]];
export const headFiles = (repo: Repo): Snapshot => last(repo)?.files || {};

/** Makes a short id that is always the same for the same history. */
function makeId(text: string) {
  let hash = 0x811c9dc5;
  for (const letter of text) hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, '0').slice(0, 7);
}

export function addCommit(
  repo: Repo,
  message: string,
  files: Snapshot,
  parents: string[],
  author = 'you',
) {
  const id = makeId(message + parents.join() + repo.order.length);
  repo.commits[id] = { id, message, parents, files: { ...files }, branch: repo.head, author };
  repo.order.push(id);
  repo.branches[repo.head] = id;
  return repo.commits[id];
}

/** Finds a commit from an id (or the start of one), a branch name, HEAD or HEAD~2. */
export function findCommit(repo: Repo, name = 'HEAD'): Commit {
  const [, base, back] = name.match(/^(.*?)(?:~(\d*))?$/)!;
  const id = base === 'HEAD' ? repo.branches[repo.head] : repo.branches[base];
  let commit =
    repo.commits[id] ||
    (base.length >= 4 && Object.values(repo.commits).find((c) => c.id.startsWith(base)));
  const steps = back === undefined ? 0 : +(back || 1);
  for (let i = 0; i < steps && commit; i++) commit = repo.commits[commit.parents[0]];
  return (
    commit ||
    fail(
      `fatal: bad revision '${name}'`,
      'Copy the short code from <code>git log --oneline</code>.',
    )
  );
}

/** This commit and everything before it, newest first. */
export function historyOf(repo: Repo, id = repo.branches[repo.head]): Commit[] {
  const seen = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const next = queue.pop()!;
    if (!next || seen.has(next)) continue;
    seen.add(next);
    queue.push(...repo.commits[next].parents);
  }
  return repo.order
    .filter((x) => seen.has(x))
    .reverse()
    .map((x) => repo.commits[x]);
}

/* ---------- comparing ---------- */

/** Lines that are the same, added (+) or removed (-) between two texts. */
export function diffLines(before = '', after = ''): string[] {
  const a = before ? before.split('\n') : [];
  const b = after ? after.split('\n') : [];
  // The longest list of lines both texts share, in order.
  const common = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      common[i][j] =
        a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
  const lines: string[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      lines.push(' ' + a[i]);
      i++;
      j++;
    } else if (i < a.length && (j >= b.length || common[i + 1][j] >= common[i][j + 1]))
      lines.push('-' + a[i++]);
    else lines.push('+' + b[j++]);
  }
  return lines;
}

export const changedFiles = (from: Snapshot, to: Snapshot) =>
  [...new Set([...Object.keys(from), ...Object.keys(to)])]
    .sort()
    .filter((name) => from[name] !== to[name]);

const showDiff = (from: Snapshot, to: Snapshot, only?: string) =>
  changedFiles(from, to)
    .filter((name) => !only || name === only)
    .map((name) =>
      [
        `--- ${name in from ? 'a/' + name : '/dev/null'}`,
        `+++ ${name in to ? 'b/' + name : '/dev/null'}`,
        ...diffLines(from[name], to[name]),
      ].join('\n'),
    )
    .join('\n');

/* ---------- merging ---------- */

/** Combines two versions of a text that both started from `base`. */
export function mergeText(
  base = '',
  ours = '',
  theirs = '',
  label = 'theirs',
): { text: string; conflict: boolean } {
  if (ours === theirs || theirs === base) return { text: ours, conflict: false };
  if (ours === base) return { text: theirs, conflict: false };
  const a = ours.split('\n');
  const b = theirs.split('\n');
  const start: string[] = [];
  const end: string[] = [];
  while (a.length && b.length && a[0] === b[0]) start.push((b.shift(), a.shift()!));
  while (a.length && b.length && a.at(-1) === b.at(-1)) end.unshift((b.pop(), a.pop()!));
  const middle = ['<<<<<<< HEAD', ...a, '=======', ...b, `>>>>>>> ${label}`];
  return { text: [...start, ...middle, ...end].join('\n'), conflict: true };
}

/** The newest commit that both sides share. */
function sharedCommit(repo: Repo, a: string, b: string) {
  const mine = new Set(historyOf(repo, a).map((c) => c.id));
  return historyOf(repo, b).find((c) => mine.has(c.id));
}

/* ---------- the commands ---------- */

/** The files on the player's desk. The game supplies this so Git can read and change them. */
export interface Desk {
  read: () => Snapshot;
  write: (files: Snapshot) => void;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Runs one git command. `args` is everything after the word "git". */
export function runGit(repo: Repo | null, desk: Desk, args: string[]): string {
  const [command, ...rest] = args;
  const flags = rest.filter((x) => x[0] === '-');
  const names = rest.filter((x) => x[0] !== '-');
  const run = commands[command === 'checkout' ? 'switch' : command];
  if (!command) fail('usage: git COMMAND', 'Try <code>git status</code>.');
  if (!run)
    fail(
      `git: '${command}' is not a git command. See 'git --help'.`,
      ['push', 'pull', 'clone', 'fetch', 'remote'].includes(command)
        ? 'That is real Git, for sharing work with other computers. Tonight there is only this one.'
        : ['reset', 'rebase', 'stash', 'rm'].includes(command)
          ? 'That is real Git, but this story does not use it.'
          : 'Check the spelling. Press Hint if you are stuck.',
    );
  if (!repo)
    fail(
      'fatal: not a git repository (or any of the parent directories): .git',
      'Nothing is being recorded yet. Start with <code>git init</code>.',
    );
  return run({ repo: repo!, desk, flags, names, rest, name: command });
}

type Run = (x: {
  repo: Repo;
  desk: Desk;
  flags: string[];
  names: string[];
  rest: string[];
  name: string;
}) => string;

const isDirty = (repo: Repo, desk: Desk) => {
  const now = desk.read();
  const saved = headFiles(repo);
  return (
    changedFiles(repo.staged, saved).length > 0 ||
    Object.keys(repo.staged).some((f) => now[f] !== repo.staged[f])
  );
};

const moveTo = (repo: Repo, desk: Desk, files: Snapshot) => {
  const untracked = Object.fromEntries(
    Object.entries(desk.read()).filter(([f]) => !(f in repo.staged)),
  );
  repo.staged = { ...files };
  desk.write({ ...untracked, ...files });
};

const commands: Record<string, Run> = {
  status({ repo, desk }) {
    const now = desk.read();
    const saved = headFiles(repo);
    const conflicts = repo.merging?.conflicts || [];
    const staged = changedFiles(saved, repo.staged).filter((f) => !conflicts.includes(f));
    const changed = Object.keys(repo.staged)
      .filter((f) => now[f] !== repo.staged[f] && !conflicts.includes(f))
      .sort();
    const untracked = Object.keys(now)
      .filter((f) => !(f in repo.staged) && !conflicts.includes(f))
      .sort();
    const word = (f: string, from: Snapshot, to: Snapshot) =>
      (f in from ? (f in to ? 'modified:   ' : 'deleted:    ') : 'new file:   ') + f;
    const out = [`On branch ${repo.head}`];
    if (!last(repo)) out.push('', 'No commits yet');
    if (repo.merging)
      out.push(
        conflicts.length
          ? 'You have unmerged paths.'
          : 'All conflicts fixed but you are still merging.',
      );
    if (staged.length)
      out.push(
        '',
        'Changes to be committed:',
        ...staged.map((f) => '        ' + word(f, saved, repo.staged)),
      );
    if (conflicts.length)
      out.push('', 'Unmerged paths:', ...conflicts.map((f) => '        both modified:   ' + f));
    if (changed.length)
      out.push(
        '',
        'Changes not staged for commit:',
        ...changed.map((f) => '        ' + word(f, repo.staged, now)),
      );
    if (untracked.length) out.push('', 'Untracked files:', ...untracked.map((f) => '        ' + f));
    if (!staged.length && !changed.length && !untracked.length && !repo.merging)
      out.push('nothing to commit, working tree clean');
    return out.join('\n');
  },

  add({ repo, desk, names, flags }) {
    const now = desk.read();
    const everything = names.includes('.') || flags.includes('-A');
    if (!names.length && !everything)
      fail(
        'Nothing specified, nothing added.',
        'Say which file, like <code>git add notes.txt</code>, or <code>git add .</code> for all of them.',
      );
    const files = everything
      ? [...new Set([...Object.keys(now), ...Object.keys(repo.staged)])]
      : names;
    for (const f of files) {
      if (!(f in now) && !(f in repo.staged))
        fail(
          `fatal: pathspec '${f}' did not match any files`,
          'Check the name with <code>ls</code>.',
        );
      if (f in now) repo.staged[f] = now[f];
      else delete repo.staged[f];
      if (repo.merging) repo.merging.conflicts = repo.merging.conflicts.filter((x) => x !== f);
    }
    return '';
  },

  commit({ repo, desk, rest }) {
    if (rest.some((x) => /^-a/.test(x)))
      for (const f of Object.keys(repo.staged))
        if (f in desk.read()) repo.staged[f] = desk.read()[f];
    const at = rest.findIndex((x) => /^-a?m$/.test(x));
    const message = at >= 0 ? rest[at + 1] : '';
    if (repo.merging?.conflicts.length)
      fail(
        'error: Committing is not possible because you have unmerged files.',
        `Fix the file, then tell Git with <code>git add ${repo.merging.conflicts[0]}</code>.`,
      );
    const before = last(repo);
    const changed = changedFiles(headFiles(repo), repo.staged);
    if (!changed.length && !repo.merging)
      fail(
        isDirty(repo, desk) || Object.keys(desk.read()).some((f) => !(f in repo.staged))
          ? `On branch ${repo.head}\nno changes added to commit`
          : `On branch ${repo.head}\nnothing to commit, working tree clean`,
        isDirty(repo, desk) || !before
          ? 'Choose what to save first, with <code>git add .</code>'
          : 'Everything is already saved.',
      );
    if (!message)
      fail(
        'Aborting commit due to empty commit message.',
        'Add a short note about what happened: <code>git commit -m "Your note"</code>',
      );
    if (at + 2 < rest.length)
      fail(
        `error: pathspec '${rest[at + 2]}' did not match any file(s) known to git`,
        'Put quotes around the whole message: <code>git commit -m "Found the key"</code>',
      );
    const parents = [before?.id, repo.merging?.theirs].filter(Boolean) as string[];
    repo.merging = null;
    const made = addCommit(repo, message, repo.staged, parents);
    return `[${repo.head}${before ? '' : ' (root-commit)'} ${made.id}] ${message}\n ${plural(changed.length, 'file')} changed`;
  },

  log({ repo, flags, names }) {
    if (!last(repo))
      fail(`fatal: your current branch '${repo.head}' does not have any commits yet`, '');
    const list = historyOf(repo, names[0] ? findCommit(repo, names[0]).id : undefined);
    const labels = (id: string) => {
      const here = Object.keys(repo.branches).filter((b) => repo.branches[b] === id);
      const text = here
        .map((b) => (b === repo.head ? `HEAD -> ${b}` : b))
        .sort((a) => (a.startsWith('HEAD') ? -1 : 1));
      return text.length ? ` (${text.join(', ')})` : '';
    };
    if (flags.includes('--oneline'))
      return list.map((c) => `${c.id}${labels(c.id)} ${c.message}`).join('\n');
    return list
      .map((c) => `commit ${c.id}${labels(c.id)}\nAuthor: ${c.author}\n\n    ${c.message}`)
      .join('\n\n');
  },

  show({ repo, names }) {
    const c = findCommit(repo, names[0]);
    return `commit ${c.id}\nAuthor: ${c.author}\n\n    ${c.message}\n\n${showDiff(repo.commits[c.parents[0]]?.files || {}, c.files)}`;
  },

  diff({ repo, desk, names, flags }) {
    const known = (x: string) =>
      x in repo.branches ||
      Object.keys(repo.commits).some((id) => x.length >= 4 && id.startsWith(x)) ||
      /^HEAD/.test(x);
    const points = names.filter(known);
    const only = names.find((x) => !known(x));
    if (points.length === 2)
      return showDiff(findCommit(repo, points[0]).files, findCommit(repo, points[1]).files, only);
    const now = desk.read();
    const tracked = Object.fromEntries(
      Object.keys(repo.staged)
        .filter((f) => f in now)
        .map((f) => [f, now[f]]),
    );
    if (points.length === 1) return showDiff(findCommit(repo, points[0]).files, tracked, only);
    if (flags.includes('--staged') || flags.includes('--cached'))
      return showDiff(headFiles(repo), repo.staged, only);
    return showDiff(repo.staged, tracked, only);
  },

  branch({ repo, names, flags }) {
    if (flags.length) fail(`error: this story only uses git branch and git branch NAME`, '');
    if (!names.length)
      return Object.keys({ ...repo.branches, [repo.head]: 1 })
        .sort()
        .map((b) => (b === repo.head ? '* ' : '  ') + b)
        .join('\n');
    if (names[0] in repo.branches) fail(`fatal: a branch named '${names[0]}' already exists`, '');
    repo.branches[names[0]] = findCommit(repo, names[1]).id;
    return '';
  },

  switch({ repo, desk, names, flags, name }) {
    const target = names[0];
    const create = flags.includes('-c') || flags.includes('-b');
    if (!target)
      fail(
        'fatal: missing branch or commit argument',
        'Say where to go: <code>git switch main</code>',
      );
    if (repo.merging) fail('fatal: cannot switch branch while merging', 'Finish the merge first.');
    if (create) {
      if (target in repo.branches)
        fail(
          `fatal: a branch named '${target}' already exists`,
          `Go to it with <code>git switch ${target}</code>.`,
        );
      if (!last(repo)) fail(`fatal: you have not saved anything yet`, '');
      repo.branches[target] = repo.branches[repo.head];
      repo.head = target;
      return `Switched to a new branch '${target}'`;
    }
    if (name === 'checkout' && !(target in repo.branches))
      return commands.restore({ repo, desk, names, flags, rest: [], name });
    if (!(target in repo.branches))
      fail(
        `fatal: invalid reference: ${target}`,
        `There is no branch called that. See them with <code>git branch</code>, or make it with <code>git switch -c ${target}</code>.`,
      );
    if (target === repo.head) return `Already on '${target}'`;
    const next = repo.commits[repo.branches[target]].files;
    const inTheWay = changedFiles(headFiles(repo), next).filter(
      (f) => desk.read()[f] !== headFiles(repo)[f],
    );
    if (inTheWay.length)
      fail(
        `error: Your local changes to the following files would be overwritten by checkout:\n        ${inTheWay.join('\n        ')}`,
        'Save them first with <code>git add .</code> and <code>git commit</code>, or they would be lost.',
      );
    repo.head = target;
    moveTo(repo, desk, next);
    return `Switched to branch '${target}'`;
  },

  merge({ repo, desk, names }) {
    const name = names[0];
    if (!name)
      fail(
        'fatal: No commit specified',
        'Say which branch to bring in: <code>git merge NAME</code>',
      );
    if (!(name in repo.branches))
      fail(
        `merge: ${name} - not something we can merge`,
        'See the branches with <code>git branch</code>.',
      );
    if (repo.merging)
      fail('fatal: You have not concluded your merge', 'Finish the merge you started first.');
    if (isDirty(repo, desk))
      fail('error: Your local changes would be overwritten by merge.', 'Save them first.');
    const ours = last(repo)!;
    const theirs = repo.commits[repo.branches[name]];
    const base = sharedCommit(repo, ours.id, theirs.id);
    if (base?.id === theirs.id) return 'Already up to date.';
    if (base?.id === ours.id) {
      repo.branches[repo.head] = theirs.id;
      moveTo(repo, desk, theirs.files);
      return `Updating ${ours.id}..${theirs.id}\nFast-forward`;
    }
    const result: Snapshot = {};
    const conflicts: string[] = [];
    for (const f of new Set([...Object.keys(ours.files), ...Object.keys(theirs.files)])) {
      const merged = mergeText(base?.files[f], ours.files[f], theirs.files[f], name);
      result[f] = merged.text;
      if (merged.conflict) conflicts.push(f);
    }
    moveTo(repo, desk, result);
    if (conflicts.length) {
      repo.merging = { theirs: theirs.id, name, conflicts };
      return (
        conflicts
          .map((f) => `Auto-merging ${f}\nCONFLICT (content): Merge conflict in ${f}`)
          .join('\n') + '\nAutomatic merge failed; fix conflicts and then commit the result.'
      );
    }
    const into = repo.head === 'main' ? '' : ` into ${repo.head}`;
    addCommit(repo, `Merge branch '${name}'${into}`, result, [ours.id, theirs.id]);
    return "Merge made by the 'ort' strategy.";
  },

  restore({ repo, desk, names, flags }) {
    const now = desk.read();
    if (!names.length)
      fail(
        'fatal: you must specify path(s) to restore',
        'Say which file: <code>git restore notes.txt</code>',
      );
    const files = names.includes('.') ? Object.keys(repo.staged) : names;
    for (const f of files) {
      if (flags.includes('--staged')) {
        if (f in headFiles(repo)) repo.staged[f] = headFiles(repo)[f];
        else delete repo.staged[f];
      } else if (f in repo.staged) now[f] = repo.staged[f];
      else
        fail(
          `error: pathspec '${f}' did not match any file(s) known to git`,
          'Check the name with <code>ls</code>.',
        );
    }
    if (!flags.includes('--staged')) desk.write(now);
    return '';
  },

  revert({ repo, desk, names }) {
    if (!names[0])
      fail('usage: git revert COMMIT', 'Copy the short code from <code>git log --oneline</code>.');
    const undo = findCommit(repo, names[0]);
    if (undo.parents.length > 1) fail('error: that commit is a merge', 'Pick an ordinary commit.');
    if (isDirty(repo, desk))
      fail('error: your local changes would be overwritten by revert.', 'Save them first.');
    const before = repo.commits[undo.parents[0]]?.files || {};
    const files = { ...headFiles(repo) };
    for (const f of changedFiles(before, undo.files)) {
      const merged = mergeText(undo.files[f], files[f], before[f]);
      if (merged.conflict)
        fail(
          `error: could not revert ${undo.id}... ${undo.message}`,
          'Later changes touched the same lines. Try a different commit.',
        );
      if (f in before) files[f] = merged.text;
      else delete files[f];
    }
    moveTo(repo, desk, files);
    const made = addCommit(repo, `Revert "${undo.message}"`, files, [last(repo)!.id]);
    return `[${repo.head} ${made.id}] ${made.message}`;
  },
};
