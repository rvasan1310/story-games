/** git status, add, commit, log and the other commands for every day. */
import { state } from '../state';
import { byName, look, newNode, show, split as splitPath, write } from '../bash/files';
import { Problem, tools, type Io } from '../bash/run';
import { changesOf, matches, merge3, modes, patch, split, stat, totals } from './compare';
import {
  checkOut,
  dateLine,
  die,
  emptyRepo,
  filesOf,
  findRepo,
  headId,
  headOf,
  ignores,
  known,
  makeCommit,
  moveHead,
  parentsOf,
  readFolder,
  resolve,
  shared,
  writeFile,
  type Commit,
  type Place,
  type Repo,
} from './repo';
import type { Snapshot } from './compare';

export type Command = (args: string[], io: Io, place: Place) => number | void;
export const commands: Record<string, Command> = {};

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** Plus is one colour and minus is another, like in every real terminal. */
export const colored = (text: string) =>
  text
    .split('\n')
    .map((line) =>
      /^\+(?!\+\+ )/.test(line)
        ? `<span class="plus">${escape(line)}</span>`
        : /^-(?!-- )/.test(line)
          ? `<span class="minus">${escape(line)}</span>`
          : /^(@@|diff |commit )/.test(line)
            ? `<b>${escape(line)}</b>`
            : escape(line),
    )
    .join('\n');
export const say = (io: Io, text: string) => io.out(text, colored(text));

/** Splits -m "text", --all and names. `values` are the options that need a word after them. */
export function read(args: string[], values: string[] = []) {
  const has: Record<string, string | true> = {};
  const names: string[] = [];
  let after: string[] | null = null;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--') {
      after = args.slice(i + 1);
      break;
    }
    if (arg[0] !== '-' || arg === '-') names.push(arg);
    else if (arg.startsWith('--')) {
      const [name, ...value] = arg.split('=');
      if (value.length) has[name] = value.join('=');
      else if (values.includes(name)) has[name] = args[++i] ?? '';
      else has[name] = true;
    } else if (/^-\d+$/.test(arg)) has['-n'] = arg.slice(1);
    else
      for (let j = 1; j < arg.length; j++) {
        const letter = '-' + arg[j];
        if (!values.includes(letter)) has[letter] = true;
        else {
          has[letter] = arg.slice(j + 1) || (args[++i] ?? '');
          break;
        }
      }
  }
  return { has, names, after };
}
/** A path that was typed, seen from the folder with .git in it. */
export const fromTop = (place: Place, path: string) =>
  splitPath(path).slice(place.path.length).join('/');

/** The other way round: how a file is called from the folder where we are. */
function fromHere(place: Place, name: string): string {
  const here = state.cwd.slice(place.path.length);
  const parts = name.split('/');
  let same = 0;
  while (same < here.length && parts[same] === here[same]) same++;
  return '../'.repeat(here.length - same) + parts.slice(same).join('/') || './';
}

/** Files that a path means: itself, or everything below it. */
const below = (files: string[], path: string) =>
  files.filter((name) => !path || name === path || name.startsWith(path + '/'));

/* ---------- status ---------- */

export function survey(place: Place) {
  const { repo, node } = place;
  const now = readFolder(node);
  const ignored = ignores(node);
  const head = filesOf(repo);
  const hurt = Object.keys(repo.conflicts);
  const staged = changesOf(omit(head, hurt), omit(repo.staged, hurt));
  const changed = Object.keys(repo.staged)
    .filter((name) => !hurt.includes(name) && now[name] !== repo.staged[name])
    .sort();
  const unknown = Object.keys(now)
    .filter((name) => !(name in repo.staged) && !hurt.includes(name) && !ignored(name))
    .sort();
  return { now, head, staged, changed, unknown, ignored };
}
const omit = (files: Snapshot, names: string[]) =>
  Object.fromEntries(Object.entries(files).filter(([name]) => !names.includes(name)));
/** A folder where Git knows nothing is shown as one line. */
function folded(repo: Repo, unknown: string[]): string[] {
  const tracked = Object.keys(repo.staged);
  return [
    ...new Set(
      unknown.map((name) => {
        const parts = name.split('/');
        for (let i = 1; i < parts.length; i++) {
          const folder = parts.slice(0, i).join('/') + '/';
          if (!tracked.some((one) => one.startsWith(folder))) return folder;
        }
        return name;
      }),
    ),
  ];
}
const describe = (c: { before?: string; after?: string; from?: string; name: string }) =>
  c.from
    ? `renamed:    ${c.from} -> ${c.name}`
    : c.before === undefined
      ? `new file:   ${c.name}`
      : c.after === undefined
        ? `deleted:    ${c.name}`
        : `modified:   ${c.name}`;

/** "Your branch is ahead of 'origin/main' by 1 commit." */
export function distance(repo: Repo, branch = repo.head): string {
  const up = repo.upstream[branch];
  if (!up || !repo.branches[branch]) return '';
  const theirs = repo.tracking[up];
  if (!theirs)
    return `Your branch is based on '${up}', but the upstream is gone.\n  (use "git branch --unset-upstream" to fixup)\n`;
  const { ahead, behind } = apart(repo, repo.branches[branch], theirs);
  if (!ahead && !behind) return `Your branch is up to date with '${up}'.\n`;
  if (!behind)
    return `Your branch is ahead of '${up}' by ${plural(ahead, 'commit')}.\n  (use "git push" to publish your local commits)\n`;
  if (!ahead)
    return `Your branch is behind '${up}' by ${plural(behind, 'commit')}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)\n`;
  return `Your branch and '${up}' have diverged,\nand have ${ahead} and ${behind} different commits each, respectively.\n  (use "git pull" if you want to integrate the remote branch with yours)\n`;
}
export function apart(repo: Repo, mine: string, theirs: string) {
  const [a, b] = [parentsOf(repo, [mine]), parentsOf(repo, [theirs])];
  return {
    ahead: [...a].filter((id) => !b.has(id)).length,
    behind: [...b].filter((id) => !a.has(id)).length,
  };
}

export function statusText(place: Place): string {
  const { repo } = place;
  const { staged, changed, unknown, now } = survey(place);
  const hurt = Object.keys(repo.conflicts).sort();
  const near = (name: string) => fromHere(place, name);
  const word = (c: Parameters<typeof describe>[0]) =>
    describe({ ...c, name: near(c.name), from: c.from && near(c.from) });
  const { doing } = repo;
  let out = '';
  if (doing?.kind === 'rebase') {
    const { done, todo, onto, branch } = doing;
    const line = (one: any) =>
      `   ${one.does} ${one.id} ${repo.commits[one.id].message.split('\n')[0]}\n`;
    out += `interactive rebase in progress; onto ${onto}\n`;
    out += `Last ${done.length === 1 ? 'command' : 'commands'} done (${plural(done.length, 'command')} done):\n${done.slice(-2).map(line).join('')}`;
    out += todo.length
      ? `Next ${todo.length === 1 ? 'command' : 'commands'} to do (${plural(todo.length, 'remaining command')}):\n${todo.slice(0, 2).map(line).join('')}  (use "git rebase --edit-todo" to view and edit)\n`
      : 'No commands remaining.\n';
    out += `You are currently rebasing branch '${branch}' on '${onto}'.\n`;
    out += hurt.length
      ? '  (fix conflicts and then run "git rebase --continue")\n  (use "git rebase --skip" to skip this patch)\n  (use "git rebase --abort" to check out the original branch)\n'
      : '  (all conflicts fixed: run "git rebase --continue")\n';
  } else {
    out += repo.at ? `HEAD detached at ${repo.from || repo.at}\n` : `On branch ${repo.head}\n`;
    if (!repo.at) out += distance(repo) && headId(repo) ? distance(repo) : '';
    const gap = () => (out && !repo.at && distance(repo) ? '\n' : '');
    if (doing?.kind === 'merge')
      out +=
        gap() +
        (hurt.length
          ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n'
          : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n');
    else if (doing) {
      const [name, ing] =
        doing.kind === 'pick' ? ['cherry-pick', 'cherry-picking'] : ['revert', 'reverting'];
      out += `${gap()}You are currently ${ing} commit ${doing.id}.\n`;
      out += hurt.length
        ? `  (fix conflicts and run "git ${name} --continue")\n`
        : `  (all conflicts fixed: run "git ${name} --continue")\n`;
      out += `  (use "git ${name} --skip" to skip this patch)\n  (use "git ${name} --abort" to cancel the ${name} operation)\n`;
    } else if (repo.bisect)
      out += `${gap()}You are currently bisecting, started from branch '${repo.bisect.start}'.\n  (use "git bisect reset" to get back to the original branch)\n`;
  }
  const first = !headId(repo);
  if (first) out += '\nNo commits yet\n';
  const parts: string[] = [];
  const list = (names: string[]) => names.map((name) => `\t${name}\n`).join('');
  if (staged.length)
    parts.push(
      `Changes to be committed:\n${doing && doing.kind !== 'rebase' ? '' : `  (use "git ${first ? 'rm --cached' : 'restore --staged'} <file>..." to unstage)\n`}${list(staged.map(word))}`,
    );
  if (hurt.length)
    parts.push(
      `Unmerged paths:\n${!doing || doing.kind === 'rebase' ? '  (use "git restore --staged <file>..." to unstage)\n' : ''}  (use "git add <file>..." to mark resolution)\n${list(hurt.map((name) => `${repo.conflicts[name]}:`.padEnd(17) + near(name)))}`,
    );
  if (changed.length)
    parts.push(
      `Changes not staged for commit:\n  (use "git ${changed.some((name) => !(name in now)) ? 'add/rm' : 'add'} <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n${list(changed.map((name) => word({ name, before: '', after: now[name] })))}`,
    );
  if (unknown.length)
    parts.push(
      `Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n${list(folded(repo, unknown).map(near))}`,
    );
  // There is an empty line between the two halves, if the first one says more than the branch.
  const more = out.split('\n').length > 2 || doing || repo.bisect;
  if (parts.length) out += (more ? '\n' : '') + parts.join('\n');
  if (staged.length || (doing?.kind === 'merge' && !hurt.length)) return out;
  const end =
    changed.length || hurt.length
      ? 'no changes added to commit (use "git add" and/or "git commit -a")\n'
      : unknown.length
        ? 'nothing added to commit but untracked files present (use "git add" to track)\n'
        : first
          ? 'nothing to commit (create/copy files and use "git add" to track)\n'
          : 'nothing to commit, working tree clean\n';
  return out + (parts.length || more ? '\n' : '') + end;
}
function shortStatus(place: Place): string {
  const { repo } = place;
  const { staged, changed, unknown, now } = survey(place);
  const rows: Record<string, string> = {};
  for (const c of staged) {
    const letter = c.from ? 'R' : c.before === undefined ? 'A' : c.after === undefined ? 'D' : 'M';
    rows[c.name] = letter + ' ';
  }
  for (const name of changed) rows[name] = (rows[name]?.[0] || ' ') + (name in now ? 'M' : 'D');
  const label = (name: string) => {
    const from = staged.find((c) => c.name === name)?.from;
    return from ? `${fromHere(place, from)} -> ${fromHere(place, name)}` : fromHere(place, name);
  };
  for (const name of Object.keys(repo.conflicts))
    rows[name] = repo.conflicts[name] === 'both added' ? 'AA' : 'UU';
  return (
    Object.keys(rows)
      .sort()
      .map((name) => `${rows[name]} ${label(name)}\n`)
      .join('') +
    folded(repo, unknown)
      .map((name) => `?? ${fromHere(place, name)}\n`)
      .join('')
  );
}
commands.status = (args, io, place) => {
  const { has } = read(args);
  state.looked = 'status';
  if (has['-s'] || has['--short']) return io.out(shortStatus(place));
  io.out(statusText(place));
};

/* ---------- add, rm, mv, restore ---------- */

commands.add = (args, io, place) => {
  const { repo } = place;
  const { has, names, after } = read(args);
  const paths = [...names, ...(after || [])];
  const all = has['-A'] || has['--all'] || has['-u'];
  if (!paths.length && !all)
    return io.err(
      'Nothing specified, nothing added.\nhint: Maybe you wanted to say \'git add .\'?\nhint: Turn this message off by running\nhint: "git config advice.addEmptyPathspec false"\n',
    );
  const { now, ignored } = survey(place);
  const every = [...new Set([...Object.keys(now), ...Object.keys(repo.staged)])];
  const hidden: string[] = [];
  const chosen = new Set<string>();
  for (const path of all && !paths.length ? ['/' + place.path.join('/')] : paths) {
    const top = fromTop(place, path);
    const fits = below(every, top);
    if (!fits.length) {
      if (look(path).node?.d) continue;
      die(`fatal: pathspec '${path}' did not match any files`);
    }
    for (const name of fits) {
      if (name in repo.staged || repo.conflicts[name]) chosen.add(name);
      else if (has['-u']) continue;
      else if (!ignored(name) || has['-f']) chosen.add(name);
      else if (name === top || (look(path).node?.d && ignored(top + '/x')))
        hidden.push(name === top ? name : top);
    }
  }
  for (const name of chosen) {
    if (name in now) repo.staged[name] = now[name];
    else delete repo.staged[name];
    delete repo.conflicts[name];
  }
  state.staged = [...chosen];
  if (hidden.length)
    die(
      `The following paths are ignored by one of your .gitignore files:\n${[...new Set(hidden)].join('\n')}\nhint: Use -f if you really want to add them.\nhint: Turn this message off by running\nhint: "git config advice.addIgnoredFile false"`,
      1,
    );
};
commands.stage = commands.add;

commands.rm = (args, io, place) => {
  const { repo, node } = place;
  const { has, names } = read(args);
  if (!names.length) die('fatal: No pathspec was given. Which files should I remove?');
  const { now } = survey(place);
  for (const path of names) {
    const top = fromTop(place, path);
    const fits = below(Object.keys(repo.staged), top);
    if (!fits.length) die(`fatal: pathspec '${path}' did not match any files`);
    if (fits[0] !== top && !has['-r']) die(`fatal: not removing '${path}' recursively without -r`);
    for (const name of fits) {
      const changed = now[name] !== undefined && now[name] !== repo.staged[name];
      const fresh = repo.staged[name] !== filesOf(repo)[name];
      if ((changed || fresh) && !has['--cached'] && !has['-f'])
        die(
          fresh && !changed
            ? `error: the following file has changes staged in the index:\n    ${name}\n(use --cached to keep the file, or -f to force removal)`
            : `error: the following file has local modifications:\n    ${name}\n(use --cached to keep the file, or -f to force removal)`,
          1,
        );
      delete repo.staged[name];
      delete repo.conflicts[name];
      if (!has['--cached']) writeFile(node, name, undefined);
      io.out(`rm '${name}'\n`);
    }
  }
};

commands.mv = (args, io, place) => {
  const { names } = read(args);
  const [from, to] = names;
  if (!to) die('usage: git mv [<options>] <source>... <destination>', 129);
  const { repo } = place;
  const top = fromTop(place, from);
  if (!below(Object.keys(repo.staged), top).length)
    die(
      `fatal: ${look(from).node ? 'not under version control' : 'bad source'}, source=${from}, destination=${to}`,
    );
  const goal = look(to).node?.d ? `${to.replace(/\/$/, '')}/${top.split('/').pop()}` : to;
  if (look(goal).node) die(`fatal: destination exists, source=${from}, destination=${goal}`);
  if (tools.mv([from, goal], io)) return 1;
  for (const name of below(Object.keys(repo.staged), top)) {
    repo.staged[fromTop(place, goal) + name.slice(top.length)] = repo.staged[name];
    delete repo.staged[name];
  }
};

commands.restore = (args, _io, place) => {
  const { repo, node } = place;
  const { has, names, after } = read(args, ['--source', '-s']);
  const paths = [...names, ...(after || [])];
  if (!paths.length) die('fatal: you must specify path(s) to restore');
  const staged = has['--staged'] || has['-S'];
  const source = has['--source'] || has['-s'];
  const from: Snapshot = source
    ? known(repo, String(source)).files
    : staged
      ? filesOf(repo)
      : repo.staged;
  const now = readFolder(node);
  for (const path of paths) {
    const top = fromTop(place, path);
    const fits = below([...new Set([...Object.keys(from), ...Object.keys(repo.staged)])], top);
    if (!fits.length) die(`error: pathspec '${path}' did not match any file(s) known to git`, 1);
    for (const name of fits) {
      if (staged) {
        if (name in from) repo.staged[name] = from[name];
        else delete repo.staged[name];
        if (repo.conflicts[name]) delete repo.conflicts[name];
      }
      if (!staged || has['--worktree'] || has['-W']) {
        if (repo.conflicts[name] && !source) die(`error: path '${name}' is unmerged`, 1);
        if (now[name] !== from[name]) writeFile(node, name, from[name]);
      }
    }
  }
};
commands.clean = (args, io, place) => {
  const { has } = read(args);
  const { unknown } = survey(place);
  if (!has['-n'] && !has['-f'])
    die(
      'fatal: clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean',
    );
  const shown = folded(place.repo, unknown).filter((name) => has['-d'] || !name.endsWith('/'));
  for (const name of shown) {
    io.out(`${has['-n'] ? 'Would remove' : 'Removing'} ${name}\n`);
    if (!has['-n'])
      below(unknown, name.replace(/\/$/, '')).forEach((one) =>
        writeFile(place.node, one, undefined),
      );
  }
};
commands['check-ignore'] = (args, io, place) => {
  const ignored = ignores(place.node);
  const hits = args.filter((arg) => arg[0] !== '-' && ignored(fromTop(place, arg)));
  hits.forEach((name) => io.out(name + '\n'));
  return hits.length ? 0 : 1;
};
commands['ls-files'] = (_, io, { repo }) =>
  Object.keys(repo.staged)
    .sort()
    .forEach((name) => io.out(name + '\n'));

/* ---------- commit ---------- */

/** Opens the editor for a message, or takes the one that is there already. */
export function askMessage(
  io: Io,
  text: string,
  name: string,
  then: (message: string, io: Io) => void,
) {
  if (!io.screen) return then(text, io);
  state.editor = {
    name: `.git/${name}`,
    path: null,
    text: `${text}\n\n# Write a message above. Lines that start with # are left out.\n`,
    program: 'nano',
    finish: (saved: string, screen: Io) =>
      then(
        saved
          .split('\n')
          .filter((line) => line[0] !== '#')
          .join('\n')
          .trim(),
        screen,
      ),
  };
}
const where = (repo: Repo) => (repo.at ? 'detached HEAD' : repo.head);
/** "[main a1b2c3d] Message", and what changed. */
export function report(repo: Repo, commit: Commit, date = false) {
  const before = repo.commits[commit.parents[0]]?.files || {};
  const changes = commit.parents.length > 1 ? [] : changesOf(before, commit.files);
  return `[${where(repo)}${commit.parents.length || headId(repo) !== commit.id || repo.been.length > 1 ? '' : ' (root-commit)'} ${commit.id}] ${commit.message.split('\n')[0]}\n${date ? ` Date: ${dateLine(commit.time)}\n` : ''}${totals(changes)}${modes(changes)}`;
}
export const unfinished = (repo: Repo, what = 'Committing') => {
  const names = Object.keys(repo.conflicts);
  if (names.length)
    throw new Problem(
      `error: ${what} is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.`,
      128,
    );
};
commands.commit = (args, io, place) => {
  const { repo } = place;
  const { has, names } = read(args, ['-m', '--message', '--author', '-F']);
  if (Object.keys(repo.conflicts).length) {
    try {
      unfinished(repo);
    } catch (problem: any) {
      Object.keys(repo.conflicts).forEach((name) => (problem.message += `\nU\t${name}`));
      throw problem;
    }
  }
  const { now } = survey(place);
  if (has['-a'] || has['--all'])
    for (const name of Object.keys(repo.staged)) {
      if (name in now) repo.staged[name] = now[name];
      else delete repo.staged[name];
    }
  for (const path of names) {
    const fits = below(Object.keys(repo.staged), fromTop(place, path));
    if (!fits.length) die(`error: pathspec '${path}' did not match any file(s) known to git`, 1);
    fits.forEach((name) => (repo.staged[name] = now[name]));
  }
  const amend = !!has['--amend'];
  const old = headOf(repo);
  if (amend && !old) die('fatal: You have nothing to amend.');
  const parents = amend ? old!.parents : old ? [old.id] : [];
  const base = repo.commits[parents[0]]?.files || {};
  const merging = repo.doing?.kind === 'merge' ? repo.doing : null;
  if (!changesOf(base, repo.staged).length && !merging && !amend && !has['--allow-empty']) {
    io.out(statusText(place));
    return 1;
  }
  if (merging) parents.push(merging.theirs);
  const given = has['-m'] ?? has['--message'];
  const save = (message: string, out: Io) => {
    if (!message) return out.err('Aborting commit due to empty commit message.\n');
    const kept = amend ? { time: old!.time, author: old!.author, email: old!.email } : {};
    const doing = repo.doing;
    const extra =
      doing?.kind === 'pick'
        ? { time: repo.commits[doing.id].time, author: repo.commits[doing.id].author }
        : {};
    const commit = makeCommit(repo, message, repo.staged, parents, { ...kept, ...extra });
    moveHead(
      repo,
      commit.id,
      `commit${amend ? ' (amend)' : merging ? ' (merge)' : repo.doing?.kind === 'pick' ? ' (cherry-pick)' : old ? '' : ' (initial)'}: ${message.split('\n')[0]}`,
    );
    if (doing?.kind !== 'rebase') repo.doing = null;
    state.committed = commit.id;
    if (!has['-q']) out.out(report(repo, commit, amend || doing?.kind === 'pick'));
  };
  const start =
    given !== undefined ? String(given) : amend ? old!.message : merging ? merging.message : '';
  if (given !== undefined || has['--no-edit']) save(start, io);
  else askMessage(io, start, 'COMMIT_EDITMSG', save);
};

/* ---------- looking back ---------- */

/** The branches, tags and HEAD that point at a commit: "(HEAD -> main, origin/main)" */
export function labels(repo: Repo, id: string): string {
  const all: string[] = [];
  const here = headId(repo) === id;
  if (here && repo.at) all.push('HEAD');
  if (here && !repo.at) all.push(`HEAD -> ${repo.head}`);
  for (const [name, tag] of Object.entries(repo.tags)) if (tag.id === id) all.push(`tag: ${name}`);
  for (const [name, at] of Object.entries(repo.tracking).sort())
    if (at === id) {
      all.push(name);
      if (name === 'origin/main') all.push('origin/HEAD');
    }
  for (const [name, at] of Object.entries(repo.branches).sort())
    if (at === id && !(here && !repo.at && name === repo.head)) all.push(name);
  return all.length ? ` (${all.join(', ')})` : '';
}
/** Commits in the order of git log: the newest first. */
export function walk(repo: Repo, tips: string[], hide: string[] = []): Commit[] {
  const hidden = parentsOf(repo, hide);
  const seen = new Set<string>();
  const queue: Commit[] = [];
  const put = (id: string) => {
    if (!repo.commits[id] || seen.has(id) || hidden.has(id)) return;
    seen.add(id);
    const commit = repo.commits[id];
    const time = (c: Commit) => c.made;
    const at = queue.findIndex((one) => time(one) < time(commit));
    queue.splice(at < 0 ? queue.length : at, 0, commit);
  };
  tips.forEach(put);
  const out: Commit[] = [];
  while (queue.length) {
    const commit = queue.shift()!;
    out.push(commit);
    commit.parents.forEach(put);
  }
  return out;
}
/** Commits for --graph: a side branch is shown as a whole, before the main line goes on. */
function inLanes(list: Commit[]): Commit[] {
  const inside = new Map(list.map((c) => [c.id, c]));
  const children = new Map<string, number>();
  for (const c of list) for (const p of c.parents) children.set(p, (children.get(p) || 0) + 1);
  const stack = list.filter((c) => !children.get(c.id)).reverse();
  const out: Commit[] = [];
  while (stack.length) {
    const commit = stack.pop()!;
    out.push(commit);
    for (const p of commit.parents) {
      const left = children.get(p)! - 1;
      children.set(p, left);
      if (!left && inside.has(p)) stack.push(inside.get(p)!);
    }
  }
  return out;
}
function graph(list: Commit[], text: (c: Commit) => string): string {
  const inside = new Set(list.map((c) => c.id));
  let lanes: string[] = [];
  let out = '';
  for (const commit of inLanes(list)) {
    let at = lanes.indexOf(commit.id);
    if (at < 0) at = lanes.push(commit.id) - 1;
    const merge = commit.parents.length > 1;
    const bar = lanes.map((_, i) => (i === at ? '*' : '|')).join(' ');
    const lines = text(commit).replace(/\n$/, '').split('\n');
    out += `${bar} ${merge ? '  ' : ''}${lines[0]}\n`;
    const next = commit.parents.filter((p) => inside.has(p));
    if (merge) {
      out += `${lanes.map((_, i) => (i === at ? '|\\' : '|')).join(' ')}  \n`;
      lanes.splice(at, 1, ...commit.parents);
    } else if (next.length) lanes[at] = next[0];
    else lanes.splice(at, 1);
    const side = lanes.map(() => '|').join(' ');
    for (const line of lines.slice(1)) out += `${side ? side + ' ' : '  '}${line}\n`;
    // Two lanes that go to the same commit become one.
    for (let i = 1; i < lanes.length; i++) {
      const first = lanes.indexOf(lanes[i]);
      if (first === i) continue;
      const left = lanes.slice(0, first + 1).map(() => '|');
      const between = '_|'.repeat(Math.max(0, i - first - 1));
      out += `${left.join(' ')}${between}/${lanes
        .slice(i + 1)
        .map(() => ' |')
        .join('')}  \n`;
      lanes = lanes.filter((_, j) => j !== i);
      i--;
    }
  }
  return out;
}
const long = (repo: Repo, c: Commit, decorate: boolean) =>
  `commit ${c.long}${decorate ? labels(repo, c.id) : ''}\n${c.parents.length > 1 ? `Merge: ${c.parents.join(' ')}\n` : ''}Author: ${c.author} <${c.email}>\nDate:   ${dateLine(c.time)}\n\n${c.message
    .split('\n')
    .map((line) => `    ${line}`.trimEnd())
    .join('\n')}\n`;
const changeOf = (repo: Repo, c: Commit, only?: (name: string) => boolean) =>
  changesOf(repo.commits[c.parents[0]]?.files || {}, c.files).filter(
    (one) => !only || only(one.name),
  );

commands.log = (args, io, place) => {
  const { repo } = place;
  const { has, names, after } = read(args, [
    '-n',
    '--author',
    '--grep',
    '-S',
    '-G',
    '--max-count',
    '--since',
    '--format',
    '--pretty',
  ]);
  let tips: string[] = [];
  const hide: string[] = [];
  const paths = [...(after || [])].map((path) => fromTop(place, path));
  for (const name of names) {
    if (name.includes('..')) {
      const [from, to] = name.split('..');
      hide.push(known(repo, from || 'HEAD').id);
      tips.push(known(repo, to || 'HEAD').id);
    } else if (name[0] === '^') hide.push(known(repo, name.slice(1)).id);
    else if (!resolve(repo, name) && (look(name).node || fromTop(place, name) in repo.staged))
      paths.push(fromTop(place, name));
    else tips.push(known(repo, name).id);
  }
  if (has['--all'])
    tips = [
      headId(repo)!,
      ...Object.values(repo.branches),
      ...Object.values(repo.tracking),
      ...Object.values(repo.tags).map((tag) => tag.id),
    ];
  if (!tips.length) {
    if (!headId(repo))
      die(`fatal: your current branch '${repo.head}' does not have any commits yet`);
    tips = [headId(repo)!];
  }
  const inPaths = (name: string) =>
    paths.some((path) => !path || name === path || name.startsWith(path + '/'));
  const only = paths.length ? inPaths : undefined;
  const text = (value: string | true) => new RegExp(String(value), has['-i'] ? 'i' : '');
  let list = walk(repo, tips, hide).filter(
    (c) =>
      (!only || (c.parents.length < 2 && changeOf(repo, c, only).length)) &&
      (!has['--author'] || text(has['--author']).test(`${c.author} <${c.email}>`)) &&
      (!has['--grep'] || text(has['--grep']).test(c.message)) &&
      (!has['--no-merges'] || c.parents.length < 2) &&
      (!has['--merges'] || c.parents.length > 1) &&
      (!has['-S'] ||
        changeOf(repo, c, only).some((one) => {
          const count = (t = '') => t.split(String(has['-S'])).length;
          return count(one.before) !== count(one.after);
        })),
  );
  const most = has['-n'] ?? has['--max-count'];
  if (most !== undefined) list = list.slice(0, +most);
  if (has['--reverse']) list.reverse();
  // Real Git only shows the names of the branches on a screen, and not in a pipe.
  const names2 = io.screen || !!has['--decorate'];
  const short = has['--oneline'] || has['--format'] === 'oneline' || has['--pretty'] === 'oneline';
  const form = String(has['--format'] || has['--pretty'] || '').replace(/^format:/, '');
  const one = (c: Commit) => {
    const head = /%/.test(form)
      ? form
          .replace(/%h/g, c.id)
          .replace(/%H/g, c.long)
          .replace(/%s/g, c.message.split('\n')[0])
          .replace(/%an/g, c.author)
          .replace(/%ad|%cd/g, dateLine(c.time))
          .replace(/%d/g, labels(repo, c.id)) + '\n'
      : short
        ? `${c.id}${names2 ? labels(repo, c.id) : ''} ${c.message.split('\n')[0]}\n`
        : long(repo, c, names2);
    const changes = c.parents.length > 1 ? [] : changeOf(repo, c, only);
    let more = '';
    if (has['--stat']) more = stat(changes);
    else if (has['-p'] || has['--patch']) more = patch(changes);
    else if (has['--name-only']) more = changes.map((x) => x.name + '\n').join('');
    return head + (more && !short ? '\n' : '') + more;
  };
  state.looked = 'log';
  state.found = list.map((c) => c.id);
  if (has['--graph']) say(io, graph(list, one));
  else say(io, list.map(one).join(short || /%/.test(form) ? '' : '\n'));
};

commands.show = (args, io, place) => {
  const { repo } = place;
  const { has, names, after } = read(args);
  const name = names[0] || 'HEAD';
  if (/^[^:]*:./.test(name)) {
    const [from, path] = [name.slice(0, name.indexOf(':')), name.slice(name.indexOf(':') + 1)];
    const { files } = from ? known(repo, from) : { files: repo.staged };
    if (files[path] === undefined) die(`fatal: path '${path}' does not exist in '${from}'`);
    return io.out(files[path]);
  }
  const commit = known(repo, name);
  const tag = repo.tags[name];
  const before = tag?.message
    ? `tag ${name}\nTagger: ${commit.author} <${commit.email}>\nDate:   ${dateLine(commit.time)}\n\n${tag.message}\n\n`
    : '';
  const only = after
    ? (one: string) => after.some((path) => fromTop(place, path) === one)
    : undefined;
  const changes = changeOf(repo, commit, only);
  state.looked = commit.id;
  const head = has['--oneline']
    ? `${commit.id}${io.screen ? labels(repo, commit.id) : ''} ${commit.message.split('\n')[0]}\n`
    : long(repo, commit, io.screen) + '\n';
  const body = has['--stat']
    ? stat(changes)
    : has['--name-only']
      ? changes.map((c) => c.name + '\n').join('')
      : commit.parents.length > 1
        ? ''
        : patch(changes);
  say(io, before + head + body);
};

commands.diff = (args, io, place) => {
  const { repo } = place;
  const { has, names, after } = read(args);
  const points: string[] = [];
  const paths = [...(after || [])];
  for (const name of names) {
    if (/\.\./.test(name) && !name.startsWith('../')) {
      const three = name.includes('...');
      const [a, b] = name.split(three ? '...' : '..');
      const [from, to] = [known(repo, a || 'HEAD'), known(repo, b || 'HEAD')];
      points.push(three ? shared(repo, from.id, to.id)!.id : from.id, to.id);
    } else if (resolve(repo, name)) points.push(name);
    else if (look(name).node || below(Object.keys(repo.staged), fromTop(place, name)).length)
      paths.push(name);
    else known(repo, name);
  }
  const { now } = survey(place);
  const work = Object.fromEntries(
    Object.keys(repo.staged)
      .filter((name) => name in now)
      .map((name) => [name, now[name]]),
  );
  let [a, b]: Snapshot[] = [repo.staged, work];
  if (points.length === 2) [a, b] = points.map((name) => known(repo, name).files);
  else if (points.length === 1)
    [a, b] = [
      known(repo, points[0]).files,
      has['--staged'] || has['--cached'] ? repo.staged : work,
    ];
  else if (has['--staged'] || has['--cached']) [a, b] = [filesOf(repo), repo.staged];
  const tops = paths.map((path) => fromTop(place, path));
  const changes = changesOf(a, b).filter(
    (c) => !tops.length || tops.some((top) => below([c.name], top).length),
  );
  state.looked = 'diff';
  if (has['--stat']) return io.out(stat(changes));
  if (has['--name-only']) return changes.forEach((c) => io.out(c.name + '\n'));
  // A file with a conflict is shown with both sides in front of it.
  const hurt = Object.keys(repo.conflicts).filter(
    (name) => !points.length && (!tops.length || tops.includes(name)),
  );
  for (const name of hurt) say(io, bothSides(name, now[name] || ''));
  say(io, patch(changes.filter((c) => !hurt.includes(c.name))));
  if (has['--exit-code'] || has['--quiet']) return changes.length ? 1 : 0;
};
/** The two columns of git diff during a conflict: the first is for our side, the second for theirs. */
function bothSides(name: string, now: string): string {
  let side = '';
  const lines = now
    .replace(/\n$/, '')
    .split('\n')
    .map((line) => {
      if (/^<{7} /.test(line)) return ((side = ' +'), '++' + line);
      if (/^={7}$/.test(line)) return ((side = '+ '), '++' + line);
      if (/^>{7} /.test(line)) return ((side = ''), '++' + line);
      return (side || '  ') + line;
    });
  let out = `diff --cc ${name}\nindex 0000001,0000002..0000000\n--- a/${name}\n+++ b/${name}\n`;
  const near = (i: number) =>
    lines.slice(Math.max(0, i - 3), i + 4).some((line) => !line.startsWith('  '));
  const inOurs = (line: string) => line[0] === ' ';
  const inTheirs = (line: string) => line[1] === ' ';
  for (let i = 0; i < lines.length; i++) {
    if (!near(i)) continue;
    let end = i;
    while (end < lines.length && near(end)) end++;
    const [before, part] = [lines.slice(0, i), lines.slice(i, end)];
    const spot = (fits: (line: string) => boolean) =>
      `${before.filter(fits).length + 1},${part.filter(fits).length}`;
    out += `@@@ -${spot(inOurs)} -${spot(inTheirs)} +${spot(() => true)} @@@\n${part.join('\n')}\n`;
    i = end;
  }
  return out;
}

commands.blame = (args, io, place) => {
  const { repo } = place;
  const { has, names } = read(args, ['-L']);
  const path = names.at(-1);
  if (!path) die('usage: git blame [<options>] [<rev-opts>] [<rev>] [--] <file>', 129);
  const top = fromTop(place, path!);
  const start = names.length > 1 ? known(repo, names[0]) : headOf(repo)!;
  if (start.files[top] === undefined) die(`fatal: no such path '${top}' in HEAD`);
  const lines = start.files[top].replace(/\n$/, '').split('\n');
  const who: Commit[] = lines.map(() => start);
  // Goes back in time, for as long as the line was there already.
  const trace = (commit: Commit, spots: [index: number, line: number][]) => {
    let left = spots;
    for (const id of commit.parents) {
      const parent = repo.commits[id];
      if (parent.files[top] === undefined || !left.length) continue;
      const same = matches(split(commit.files[top]), split(parent.files[top]));
      const pairs = new Map(
        same.map((older, line) => [line, older]).filter(([, older]) => older >= 0) as [
          number,
          number,
        ][],
      );
      const older = left
        .filter(([, line]) => pairs.has(line))
        .map(([i, line]) => [i, pairs.get(line)!] as [number, number]);
      left = left.filter(([, line]) => !pairs.has(line));
      if (older.length) trace(parent, older);
    }
    left.forEach(([i]) => (who[i] = commit));
  };
  trace(
    start,
    lines.map((_, i) => [i, i]),
  );
  const wide = Math.max(...who.map((c) => c.author.length));
  const digits = String(lines.length).length;
  const [from, to] = String(has['-L'] || `1,${lines.length}`)
    .split(',')
    .map(Number);
  state.looked = 'blame';
  lines.forEach((line, i) => {
    if (i + 1 < from || i + 1 > (to || from)) return;
    const c = who[i];
    const root = !c.parents.length;
    const t = dateLine(c.time).split(' ');
    const day = `${t[4]}-${String('JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(t[1]) / 3 + 1).padStart(2, '0')}-${t[2].padStart(2, '0')} ${t[3]} +0000`;
    io.out(
      `${root ? '^' + c.long.slice(0, 7) : c.long.slice(0, 8)} (${c.author.padEnd(wide)} ${day} ${String(i + 1).padStart(digits)}) ${line}\n`,
    );
  });
};
commands.shortlog = (args, io, { repo }) => {
  const { has } = read(args);
  const people: Record<string, Commit[]> = {};
  walk(repo, [headId(repo)!]).forEach((c) => (people[c.author] ||= []).unshift(c));
  const rows = Object.entries(people).sort(
    ([a, x], [b, y]) => (has['-n'] ? y.length - x.length : 0) || byName(a, b),
  );
  for (const [who, list] of rows)
    io.out(
      has['-s']
        ? `${String(list.length).padStart(6)}\t${who}\n`
        : `${who} (${list.length}):\n${list.map((c) => `      ${c.message.split('\n')[0]}\n`).join('')}\n`,
    );
};
commands.reflog = (args, io, { repo }) => {
  const { has } = read(args, ['-n']);
  state.looked = 'reflog';
  repo.been
    .slice(0, has['-n'] ? +has['-n'] : undefined)
    .forEach(({ id, what }, i) =>
      io.out(`${id}${io.screen ? labels(repo, id) : ''} HEAD@{${i}}: ${what}\n`),
    );
};
commands['rev-parse'] = (args, io, { repo, path }) => {
  if (args[0] === '--show-toplevel') return io.out(show(path) + '\n');
  if (args[0] === '--abbrev-ref') return io.out((repo.at ? 'HEAD' : repo.head) + '\n');
  io.out((args[0] === '--short' ? known(repo, args[1]).id : known(repo, args[0]).long) + '\n');
};
commands.describe = (args, io, { repo }) => {
  const { has } = read(args);
  const tags = Object.entries(repo.tags).filter(([, tag]) => has['--tags'] || tag.message);
  for (const commit of walk(repo, [headId(repo)!])) {
    const hit = tags.filter(([, tag]) => tag.id === commit.id).at(-1);
    if (!hit) continue;
    const { ahead } = apart(repo, headId(repo)!, commit.id);
    return io.out(ahead ? `${hit[0]}-${ahead}-g${headId(repo)}\n` : `${hit[0]}\n`);
  }
  die('fatal: No names found, cannot describe anything.');
};

/* ---------- branches and tags ---------- */

commands.branch = (args, io, { repo }) => {
  const { has, names } = read(args, ['-u', '--set-upstream-to']);
  const gone = has['-d'] || has['-D'] || has['--delete'];
  if (has['--show-current']) return io.out(repo.at ? '' : repo.head + '\n');
  if (has['-u'] || has['--set-upstream-to']) {
    const up = String(has['-u'] || has['--set-upstream-to']);
    if (!repo.tracking[up]) die(`fatal: the requested upstream branch '${up}' does not exist`);
    repo.upstream[names[0] || repo.head] = up;
    return io.out(`branch '${names[0] || repo.head}' set up to track '${up}'.\n`);
  }
  if (gone) {
    let code = 0;
    if (!names.length) die('fatal: branch name required');
    for (const name of names) {
      const id = repo.branches[name];
      if (!id) {
        io.err(`error: branch '${name}' not found\n`);
        code = 1;
      } else if (name === repo.head && !repo.at) {
        io.err(
          `error: cannot delete branch '${name}' used by worktree at '${show(findRepo().path)}'\n`,
        );
        code = 1;
      } else {
        const safe = parentsOf(
          repo,
          [headId(repo)!, repo.tracking[repo.upstream[name]]].filter(Boolean),
        ).has(id);
        if (!safe && !has['-D']) {
          io.err(
            `error: the branch '${name}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${name}'\n`,
          );
          code = 1;
          continue;
        }
        delete repo.branches[name];
        delete repo.upstream[name];
        state.dropped = name;
        io.out(`Deleted branch ${name} (was ${id}).\n`);
      }
    }
    return code;
  }
  if (has['-m'] || has['-M'] || has['--move']) {
    const [from, to] = names.length > 1 ? names : [repo.head, names[0]];
    if (!to) die('fatal: branch name required');
    if (!repo.branches[from])
      die(`error: refname refs/heads/${from} not found\nfatal: Branch rename failed`);
    if (repo.branches[to]) die(`fatal: a branch named '${to}' already exists`);
    repo.branches[to] = repo.branches[from];
    if (repo.upstream[from]) repo.upstream[to] = repo.upstream[from];
    delete repo.branches[from];
    delete repo.upstream[from];
    if (repo.head === from) repo.head = to;
    return;
  }
  if (names.length) {
    if (repo.branches[names[0]]) die(`fatal: a branch named '${names[0]}' already exists`);
    if (!headId(repo)) die(`fatal: not a valid object name: '${repo.head}'`);
    const start = names[1] || 'HEAD';
    const at = resolve(repo, start) || die(`fatal: not a valid object name: '${start}'`);
    repo.branches[names[0]] = at.id;
    if (repo.tracking[start]) {
      repo.upstream[names[0]] = start;
      io.out(`branch '${names[0]}' set up to track '${start}'.\n`);
    }
    return;
  }
  const all = has['-a'] || has['--all'];
  const rows: [mark: string, name: string, id: string][] = [];
  if (!has['-r']) {
    if (repo.at) rows.push(['* ', `(HEAD detached at ${repo.from})`, repo.at]);
    Object.keys(repo.branches)
      .sort()
      .forEach((name) =>
        rows.push([!repo.at && name === repo.head ? '* ' : '  ', name, repo.branches[name]]),
      );
  }
  if (has['-r'] || all) {
    const before = has['-r'] ? '' : 'remotes/';
    if (repo.tracking['origin/main']) rows.push(['  ', `${before}origin/HEAD -> origin/main`, '']);
    Object.keys(repo.tracking)
      .sort()
      .forEach((name) => rows.push(['  ', before + name, repo.tracking[name]]));
  }
  const wide = Math.max(0, ...rows.map(([, name]) => name.length));
  for (const [mark, name, id] of rows) {
    const c = repo.commits[id];
    if (!(has['-v'] || has['-vv']) || !c) {
      io.out(`${mark}${name}\n`);
      continue;
    }
    const up = repo.upstream[name];
    let link = '';
    if (up && repo.tracking[up]) {
      const { ahead, behind } = apart(repo, id, repo.tracking[up]);
      const far = [ahead && `ahead ${ahead}`, behind && `behind ${behind}`]
        .filter(Boolean)
        .join(', ');
      link = args.some((arg) => /^-\w*v\w*v/.test(arg))
        ? `[${up}${far ? ': ' + far : ''}] `
        : far
          ? `[${far}] `
          : '';
    } else if (up) link = `[${up}: gone] `;
    io.out(`${mark}${name.padEnd(wide)} ${id} ${link}${c.message.split('\n')[0]}\n`);
  }
};

commands.tag = (args, io, { repo }) => {
  const { has, names } = read(args, ['-m']);
  if (has['-d']) {
    for (const name of names) {
      if (!repo.tags[name]) return (io.err(`error: tag '${name}' not found.\n`), 1);
      io.out(`Deleted tag '${name}' (was ${repo.tags[name].id})\n`);
      delete repo.tags[name];
    }
    return;
  }
  if (!names.length || has['-l'])
    return Object.keys(repo.tags)
      .sort()
      .forEach((name) =>
        io.out(
          name +
            (has['-n']
              ? `            ${repo.tags[name].message || repo.commits[repo.tags[name].id].message}`
              : '') +
            '\n',
        ),
      );
  if (repo.tags[names[0]]) die(`fatal: tag '${names[0]}' already exists`);
  const at =
    resolve(repo, names[1] || 'HEAD') ||
    die(`fatal: Failed to resolve '${names[1] || 'HEAD'}' as a valid ref.`);
  if (has['-a'] && !has['-m']) die('fatal: no tag message?');
  repo.tags[names[0]] = { id: at.id, ...(has['-m'] && { message: String(has['-m']) }) };
};

/** Files with changes that would be lost if the folder became `next`. */
export function inTheWay(place: Place, next: Snapshot): string[] {
  const { repo } = place;
  const { now } = survey(place);
  const head = filesOf(repo);
  return Object.keys({ ...head, ...next }).filter(
    (name) =>
      head[name] !== next[name] &&
      now[name] !== next[name] &&
      (now[name] !== head[name] || repo.staged[name] !== head[name]) &&
      name in repo.staged,
  );
}
/** Goes to another commit, and takes changes along that are not in the way. */
export function travel(place: Place, id: string, what: string) {
  const { repo } = place;
  const next = repo.commits[id].files;
  const lost = inTheWay(place, next);
  if (lost.length)
    die(
      `error: Your local changes to the following files would be overwritten by checkout:\n${lost.map((name) => `\t${name}\n`).join('')}Please commit your changes or stash them before you switch branches.\nAborting`,
      1,
    );
  const { now } = survey(place);
  const head = filesOf(repo);
  const same = { ...next };
  const mine: Snapshot = {};
  for (const name of Object.keys(repo.staged)) {
    if (now[name] !== head[name] && head[name] === next[name] && now[name] !== undefined)
      mine[name] = now[name];
    if (repo.staged[name] !== head[name]) same[name] = repo.staged[name];
  }
  checkOut(place, {
    ...next,
    ...Object.fromEntries(
      Object.keys(same)
        .filter((n) => !(n in next))
        .map((n) => [n, same[n]]),
    ),
  });
  repo.staged = same;
  for (const [name, text] of Object.entries(mine)) writeFile(place.node, name, text);
  repo.been.unshift({ id, what });
  return Object.keys(mine);
}
const ADVICE = (name: string) => `Note: switching to '${name}'.

You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.

If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:

  git switch -c <new-branch-name>

Or undo this operation with:

  git switch -

Turn off this advice by setting config variable advice.detachedHead to false

`;
function go(args: string[], io: Io, place: Place, old: boolean): number | void {
  const { repo } = place;
  const { has, names, after } = read(args);
  const create = has['-c'] || has['-b'] || has['-C'] || has['-B'];
  let [name] = names;
  if (old && after)
    return commands.restore(
      [...(names.length ? ['--source', names[0], '--staged', '--worktree'] : []), '--', ...after],
      io,
      place,
    );
  if (!name) die('fatal: missing branch or commit argument');
  if (repo.doing && !create)
    die(
      repo.doing.kind === 'merge'
        ? 'fatal: cannot switch branch while merging\nConsider "git merge --quit" or "git worktree add".'
        : `fatal: cannot switch branch while ${repo.doing.kind === 'rebase' ? 'rebasing' : 'cherry-picking'}`,
    );
  const from = repo.at ? repo.commits[repo.at].long : repo.head;
  const leave = () => {
    if (!repo.at) return;
    const reach = parentsOf(repo, [
      ...Object.values(repo.branches),
      ...Object.values(repo.tracking),
      ...Object.values(repo.tags).map((t) => t.id),
    ]);
    const lost = walk(repo, [repo.at]).filter((c) => !reach.has(c.id));
    if (lost.length) {
      state.leftBehind = lost[0].id;
      io.err(
        `Warning: you are leaving ${plural(lost.length, 'commit')} behind, not connected to\nany of your branches:\n\n${lost.map((c) => `  ${c.id} ${c.message.split('\n')[0]}\n`).join('')}\nIf you want to keep ${lost.length === 1 ? 'it' : 'them'} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${repo.at}\n\n`,
      );
    } else
      io.err(
        `Previous HEAD position was ${repo.at} ${repo.commits[repo.at].message.split('\n')[0]}\n`,
      );
  };
  if (create) {
    if (repo.branches[name]) die(`fatal: a branch named '${name}' already exists`);
    if (!headId(repo) && !names[1]) {
      repo.head = name;
      return io.err(`Switched to a new branch '${name}'\n`);
    }
    const start = known(repo, names[1] || 'HEAD');
    const before = repo.at;
    if (start.id !== headId(repo))
      travel(place, start.id, `checkout: moving from ${from} to ${name}`);
    else repo.been.unshift({ id: start.id, what: `checkout: moving from ${from} to ${name}` });
    repo.last = before || repo.head;
    repo.branches[name] = start.id;
    repo.at = null;
    repo.head = name;
    if (names[1] && repo.tracking[names[1]]) {
      repo.upstream[name] = names[1];
      io.out(`branch '${name}' set up to track '${names[1]}'.\n`);
    }
    return io.err(`Switched to a new branch '${name}'\n`);
  }
  if (name === '-') {
    if (!repo.last) die('fatal: invalid reference: @{-1}');
    name = repo.last!;
  }
  const detach = has['--detach'] || has['-d'];
  if (!repo.branches[name] && !detach) {
    // A branch that only the hub has: Git makes one here that follows it.
    if (repo.tracking[`origin/${name}`]) {
      repo.branches[name] = repo.tracking[`origin/${name}`];
      repo.upstream[name] = `origin/${name}`;
      const kept = travel(place, repo.branches[name], `checkout: moving from ${from} to ${name}`);
      repo.last = repo.at || repo.head;
      repo.at = null;
      repo.head = name;
      kept.forEach((one) => io.out(`M\t${one}\n`));
      io.out(`branch '${name}' set up to track 'origin/${name}'.\n`);
      return io.err(`Switched to a new branch '${name}'\n`);
    }
    if (!old && !(names[0] === '-' && resolve(repo, name)))
      die(
        resolve(repo, name)
          ? `fatal: a branch is expected, got ${repo.tags[name] ? 'tag' : 'commit'} '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`
          : `fatal: invalid reference: ${name}`,
      );
    if (!resolve(repo, name)) {
      const top = fromTop(place, name);
      if (!below(Object.keys(repo.staged), top).length)
        die(`error: pathspec '${name}' did not match any file(s) known to git`, 1);
      commands.restore(names, io, place);
      return io.err(`Updated ${plural(names.length, 'path')} from the index\n`);
    }
  }
  if (repo.branches[name] && !detach) {
    if (name === repo.head && !repo.at) {
      io.err(`Already on '${name}'\n`);
      return io.out(distance(repo));
    }
    const before = repo.at || repo.head;
    const kept = travel(place, repo.branches[name], `checkout: moving from ${from} to ${name}`);
    kept.forEach((one) => io.out(`M\t${one}\n`));
    leave();
    repo.at = null;
    repo.head = name;
    repo.last = before;
    io.err(`Switched to branch '${name}'\n`);
    return io.out(distance(repo));
  }
  const commit = known(repo, name);
  const before = repo.at || repo.head;
  const left = repo.at;
  travel(place, commit.id, `checkout: moving from ${from} to ${name}`);
  if (left) leave();
  else if (old) io.err(ADVICE(name));
  repo.last = before;
  repo.at = commit.id;
  repo.from = repo.tags[name] ? name : commit.id;
  io.err(`HEAD is now at ${commit.id} ${commit.message.split('\n')[0]}\n`);
}
commands.switch = (args, io, place) => go(args, io, place, false);
commands.checkout = (args, io, place) => go(args, io, place, true);

/* ---------- merge ---------- */

/** Merges three folders. What both sides changed goes into `conflicts`. */
export function mergeFiles(
  base: Snapshot,
  ours: Snapshot,
  theirs: Snapshot,
  ourName: string,
  theirName: string,
  io: Io,
) {
  const files: Snapshot = {};
  const conflicts: Record<string, string> = {};
  for (const name of [
    ...new Set([...Object.keys(ours), ...Object.keys(theirs), ...Object.keys(base)]),
  ].sort()) {
    const [b, o, t] = [base[name], ours[name], theirs[name]];
    if (o === t || t === b) {
      if (o !== undefined) files[name] = o;
    } else if (o === b) {
      if (t !== undefined) files[name] = t;
    } else if (o === undefined || t === undefined) {
      files[name] = (o ?? t)!;
      conflicts[name] = o === undefined ? 'deleted by us' : 'deleted by them';
      io.out(
        `CONFLICT (modify/delete): ${name} deleted in ${o === undefined ? ourName : theirName} and modified in ${o === undefined ? theirName : ourName}.  Version ${o === undefined ? theirName : ourName} of ${name} left in tree.\n`,
      );
    } else {
      const merged = merge3(b || '', o, t, ourName, theirName);
      files[name] = merged.text;
      io.out(`Auto-merging ${name}\n`);
      if (merged.conflict) {
        conflicts[name] = b === undefined ? 'both added' : 'both modified';
        io.out(
          `CONFLICT (${b === undefined ? 'add/add' : 'content'}): Merge conflict in ${name}\n`,
        );
      }
    }
  }
  return { files, conflicts };
}
/** Puts the result of a merge in the folder. A file with a conflict is not ready to be saved yet. */
export function layOut(place: Place, files: Snapshot, conflicts: Record<string, string>) {
  const { repo } = place;
  const ours = filesOf(repo);
  checkOut(place, files);
  repo.conflicts = conflicts;
  for (const name of Object.keys(conflicts)) {
    if (name in ours) repo.staged[name] = ours[name];
    else delete repo.staged[name];
  }
}
export function mergeInto(
  place: Place,
  theirs: Commit,
  {
    label,
    message,
    noFf,
    squash,
    edit,
  }: { label: string; message: string; noFf?: boolean; squash?: boolean; edit?: boolean },
  io: Io,
): number | void {
  const { repo } = place;
  const ours = headOf(repo);
  if (!ours) {
    travel(place, theirs.id, `merge ${label}: Fast-forward`);
    repo.been.shift();
    return moveHead(repo, theirs.id, `merge ${label}: Fast-forward`);
  }
  const base = shared(repo, ours.id, theirs.id);
  if (base?.id === theirs.id) return io.out('Already up to date.\n');
  const summary = (from: Snapshot, to: Snapshot) => {
    const changes = changesOf(from, to);
    say(io, stat(changes) + modes(changes));
  };
  const lost = inTheWay(
    place,
    base?.id === ours.id ? theirs.files : { ...ours.files, ...theirs.files },
  );
  if (lost.length)
    die(
      `error: Your local changes to the following files would be overwritten by merge:\n${lost.map((name) => `\t${name}\n`).join('')}Please commit your changes or stash them before you merge.\nAborting`,
      1,
    );
  repo.orig = ours.id;
  if (base?.id === ours.id && !noFf && !squash) {
    io.out(`Updating ${ours.id}..${theirs.id}\nFast-forward\n`);
    travel(place, theirs.id, '');
    repo.been.shift();
    moveHead(repo, theirs.id, `merge ${label}: Fast-forward`);
    state.merged = { label, how: 'forward' };
    return summary(ours.files, theirs.files);
  }
  const { files, conflicts } = mergeFiles(
    base?.files || {},
    ours.files,
    theirs.files,
    'HEAD',
    label,
    io,
  );
  if (squash) {
    layOut(place, files, conflicts);
    return io.out(
      'Squash commit -- not updating HEAD\nAutomatic merge went well; stopped before committing as requested\n',
    );
  }
  if (Object.keys(conflicts).length) {
    layOut(place, files, conflicts);
    repo.doing = { kind: 'merge', theirs: theirs.id, message };
    state.merged = { label, how: 'conflict' };
    io.out('Automatic merge failed; fix conflicts and then commit the result.\n');
    return 1;
  }
  layOut(place, files, {});
  const save = (text: string, out: Io) => {
    const commit = makeCommit(repo, text || message, files, [ours.id, theirs.id]);
    moveHead(repo, commit.id, `merge ${label}: Merge made by the 'ort' strategy.`);
    repo.doing = null;
    state.merged = { label, how: 'merge' };
    out.out("Merge made by the 'ort' strategy.\n");
    const changes = changesOf(ours.files, files);
    say(out, stat(changes) + modes(changes));
  };
  if (edit) {
    repo.doing = { kind: 'merge', theirs: theirs.id, message };
    askMessage(io, message, 'MERGE_MSG', save);
  } else save(message, io);
}
commands.merge = (args, io, place) => {
  const { repo } = place;
  const { has, names } = read(args, ['-m']);
  if (has['--abort']) {
    if (repo.doing?.kind !== 'merge')
      die('fatal: There is no merge to abort (MERGE_HEAD missing).');
    repo.doing = null;
    repo.conflicts = {};
    return checkOut(place, filesOf(repo));
  }
  if (has['--continue']) {
    if (repo.doing?.kind !== 'merge')
      die('fatal: There is no merge in progress (MERGE_HEAD missing).');
    return commands.commit([], io, place);
  }
  if (repo.doing?.kind === 'merge')
    die(
      'fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.',
    );
  const name = names[0] || repo.upstream[repo.head];
  if (!name) die('fatal: No remote for the current branch.');
  const theirs = resolve(repo, name);
  if (!theirs) return (io.err(`merge: ${name} - not something we can merge\n`), 1);
  const kind = repo.branches[name]
    ? 'branch'
    : repo.tracking[name]
      ? 'remote-tracking branch'
      : repo.tags[name]
        ? 'tag'
        : 'commit';
  const into = /^(main|master)$/.test(repo.head) ? '' : ` into ${repo.at ? 'HEAD' : repo.head}`;
  return mergeInto(
    place,
    theirs,
    {
      label: name,
      message: has['-m'] ? String(has['-m']) : `Merge ${kind} '${name}'${into}`,
      noFf: !!has['--no-ff'],
      squash: !!has['--squash'],
      edit: !has['-m'] && !has['--no-edit'],
    },
    io,
  );
};

/* ---------- the start ---------- */

commands.config = (args, io) => {
  const list: [string, string][] = Object.entries({ ...state.gitconfig });
  const words = args.filter((arg) => !/^--(global|local|add|get)$/.test(arg));
  if (words[0] === '--list' || words[0] === '-l')
    return list.forEach(([key, value]) => io.out(`${key}=${value}\n`));
  if (words[0] === '--unset') return void delete state.gitconfig[words[1]?.toLowerCase()];
  const [key, value] = words;
  if (!key) die('usage: git config [<options>]', 129);
  if (!key.includes('.')) die(`error: key does not contain a section: ${key}`, 1);
  if (value === undefined) {
    const found = state.gitconfig[key.toLowerCase()];
    if (found === undefined) return 1;
    return io.out(found + '\n');
  }
  state.gitconfig = { ...state.gitconfig, [key.toLowerCase()]: value };
  // The settings are an ordinary file, and people are surprised to find it.
  const parts: Record<string, string> = {};
  for (const [name, setting] of Object.entries<string>(state.gitconfig)) {
    const [section, rest] = [name.split('.')[0], name.split('.').slice(1).join('.')];
    parts[section] = `${parts[section] || `[${section}]\n`}\t${rest} = ${setting}\n`;
  }
  write(`${state.vars.HOME}/.gitconfig`, Object.values(parts).join(''));
};

tools.git = (args, io) => {
  while (args[0] === '-c' || args[0] === '--no-pager') args.splice(0, args[0] === '-c' ? 2 : 1);
  const [name, ...rest] = args;
  if (!name || name === '--help' || name === 'help')
    return io.out(
      'usage: git <command> [<args>]\n\nstart a working area\n   clone     Copy a project from somewhere else\n   init      Make a new one here\n\nwork on the current change\n   add       Choose what goes into the next commit\n   restore   Put files back\n\nlook at the history\n   diff      Show what is different\n   log       Show the commits\n   status    Show what is new or changed\n\ngrow the history\n   branch    List or make branches\n   commit    Save what you chose\n   merge     Join two branches\n   rebase    Put your commits on top of others\n\nwork with other people\n   fetch     Look what is new\n   pull      Fetch, and bring it in\n   push      Send your commits\n',
    );
  if (name === '--version' || name === 'version') return io.out('git version 2.43.0\n');
  state.alias = null;
  const short = state.gitconfig?.[`alias.${name}`];
  if (short && !commands[name]) return tools.git([...short.split(/\s+/), ...rest], io);
  if (name === 'init') return init(rest, io);
  if (name === 'clone' || name === 'config') return commands[name](rest, io, null as any);
  const place = findRepoFor(name);
  if (!commands[name]) die(`git: '${name}' is not a git command. See 'git --help'.`, 1);
  if (rest.includes('--help') || rest.includes('-h')) return tools.man([`git-${name}`], io);
  return commands[name](rest, io, place);
};
const findRepoFor = (name: string) => {
  if (!commands[name]) return null as any;
  return findRepo();
};
/** The .git folder. Only we can read what is in it, but it looks real enough. */
export function gitFolder(repo: Repo) {
  const file = (t: string) => newNode({ t });
  return newNode({
    repo,
    d: {
      HEAD: file(`ref: refs/heads/${repo.head}\n`),
      config: file('[core]\n\trepositoryformatversion = 0\n\tbare = false\n'),
      hooks: newNode({ d: {} }),
      objects: newNode({ d: {} }),
      refs: newNode({ d: {} }),
    },
  });
}
function init(args: string[], io: Io) {
  const { names, has } = read(args, ['-b', '--initial-branch']);
  if (names[0]) {
    const code = look(names[0]).node ? 0 : tools.mkdir(['-p', names[0]], io);
    if (code) return code;
  }
  const { node, parts } = look(names[0] || '.');
  const path = show(parts!) + '/.git/';
  if (node!.d!['.git']?.repo) return io.out(`Reinitialized existing Git repository in ${path}\n`);
  const repo = emptyRepo();
  repo.head = String(has['-b'] || has['--initial-branch'] || 'main');
  node!.d!['.git'] = gitFolder(repo);
  io.out(`Initialized empty Git repository in ${path}\n`);
}
