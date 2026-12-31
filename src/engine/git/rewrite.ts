/** Changing the past, and getting back from it: stash, reset, rebase, cherry-pick, revert, bisect. */
import { state } from '../state';
import { call, Problem, type Io } from '../bash/run';
import { changesOf, stat } from './compare';
import {
  commands,
  fromTop,
  inTheWay,
  layOut,
  mergeFiles,
  read,
  askMessage,
  report,
  statusText,
  survey,
  travel,
  unfinished,
  walk,
} from './commands';
import {
  checkOut,
  dateLine,
  die,
  filesOf,
  headId,
  headOf,
  known,
  makeCommit,
  moveHead,
  parentsOf,
  resolve,
  shared,
  writeFile,
  type Commit,
  type Doing,
  type Place,
  type Step,
} from './repo';
import { sha256 } from '../sha256';
import type { Snapshot } from './compare';

const title = (c: Commit) => c.message.split('\n')[0];

/* ---------- stash ---------- */

commands.stash = (args, io, place) => {
  const { repo, node } = place;
  const does = args[0] && args[0][0] !== '-' ? args[0] : 'push';
  const { has, names } = read(args[0] === does ? args.slice(1) : args, ['-m', '--message']);
  const which = () => {
    const at = +(names[0]?.match(/\d+/)?.[0] || 0);
    if (!repo.stash.length) die('No stash entries found.', 1);
    if (!repo.stash[at]) die(`fatal: log for 'stash' only has ${repo.stash.length} entries`);
    return at;
  };
  if (does === 'list')
    return repo.stash.forEach((one, i) => io.out(`stash@{${i}}: ${one.title}\n`));
  if (does === 'push' || does === 'save') {
    const head = headOf(repo) || die('fatal: You do not have the initial commit yet', 1);
    unfinished(repo, 'Stashing');
    const { staged, changed, unknown, now } = survey(place);
    const extra: Snapshot = {};
    if (has['-u'] || has['--include-untracked'])
      unknown.forEach((name) => (extra[name] = now[name]));
    if (!staged.length && !changed.length && !Object.keys(extra).length)
      return io.out('No local changes to save\n');
    const files: Snapshot = {};
    for (const name of Object.keys(repo.staged)) if (name in now) files[name] = now[name];
    const message = has['-m'] ?? has['--message'] ?? (does === 'save' ? names.join(' ') : '');
    const where = repo.at ? '(no branch)' : repo.head;
    const label = message
      ? `On ${where}: ${message}`
      : `WIP on ${where}: ${head.id} ${title(head)}`;
    repo.stash.unshift({
      id: sha256(JSON.stringify([label, files, state.now])).slice(0, 40),
      title: label,
      base: head.id,
      files,
      staged: { ...repo.staged },
      extra,
    });
    Object.keys(extra).forEach((name) => writeFile(node, name, undefined));
    checkOut(place, head.files);
    state.stashed = true;
    return io.out(`Saved working directory and index state ${label}\n`);
  }
  if (does === 'clear') return void (repo.stash = []);
  if (does === 'drop') {
    const at = which();
    const [one] = repo.stash.splice(at, 1);
    return io.out(`Dropped refs/stash@{${at}} (${one.id})\n`);
  }
  if (does === 'show') {
    const one = repo.stash[which()];
    return io.out(stat(changesOf(repo.commits[one.base].files, one.files)));
  }
  if (does !== 'pop' && does !== 'apply') die(`error: unknown subcommand: \`${does}'`, 129);
  const at = which();
  const one = repo.stash[at];
  const base = repo.commits[one.base].files;
  const { now } = survey(place);
  const changes = changesOf(base, one.files).map((c) => c.name);
  const lost = changes.filter((name) => now[name] !== filesOf(repo)[name]);
  if (lost.length)
    die(
      `error: Your local changes to the following files would be overwritten by merge:\n${lost.map((n) => `\t${n}\n`).join('')}Please commit your changes or stash them before you merge.\nAborting\nThe stash entry is kept in case you need it again.`,
      1,
    );
  const taken = Object.keys(one.extra).filter((name) => name in now);
  if (taken.length)
    die(
      `${taken.map((name) => `${name} already exists, no checkout`).join('\n')}\nerror: could not restore untracked files from stash\nThe stash entry is kept in case you need it again.`,
      1,
    );
  const { files, conflicts } = mergeFiles(
    base,
    filesOf(repo),
    one.files,
    'Updated upstream',
    'Stashed changes',
    io,
  );
  const staged = repo.staged;
  if (Object.keys(conflicts).length) {
    layOut(place, files, conflicts);
    io.out(statusText(place));
    io.err('The stash entry is kept in case you need it again.\n');
    return 1;
  }
  if (!changes.length) io.out('Already up to date.\n');
  for (const name of changes) writeFile(node, name, files[name]);
  // A file that was completely new was added before, and stays added.
  repo.staged = { ...staged };
  for (const name of changes)
    if (!(name in staged) && files[name] !== undefined) repo.staged[name] = files[name];
  for (const [name, text] of Object.entries(one.extra)) writeFile(node, name, text);
  state.unstashed = does;
  io.out(statusText(place));
  if (does === 'pop') {
    repo.stash.splice(at, 1);
    io.out(`Dropped refs/stash@{${at}} (${one.id})\n`);
  }
};

/* ---------- reset ---------- */

commands.reset = (args, io, place) => {
  const { repo } = place;
  const { has, names, after } = read(args);
  const hard = has['--hard'];
  const soft = has['--soft'];
  let [target, ...paths] = names;
  if (after) paths.push(...after);
  if (target && !resolve(repo, target)) {
    const top = fromTop(place, target);
    if (!(top in repo.staged) && !(top in filesOf(repo)) && !place.node.d![top])
      known(repo, target);
    paths.unshift(target);
    target = 'HEAD';
  }
  const goal = known(repo, target || 'HEAD');
  const unstaged = () => {
    const { changed, now } = survey(place);
    if (changed.length)
      io.out(
        `Unstaged changes after reset:\n${changed.map((name) => `${name in now ? 'M' : 'D'}\t${name}\n`).join('')}`,
      );
  };
  if (paths.length) {
    if (hard || soft) die(`fatal: Cannot do ${hard ? 'hard' : 'soft'} reset with paths.`);
    for (const path of paths) {
      const top = fromTop(place, path);
      for (const name of new Set([...Object.keys(goal.files), ...Object.keys(repo.staged)])) {
        if (top && name !== top && !name.startsWith(top + '/')) continue;
        if (name in goal.files) repo.staged[name] = goal.files[name];
        else delete repo.staged[name];
        delete repo.conflicts[name];
      }
    }
    return unstaged();
  }
  if (soft && repo.doing?.kind === 'merge')
    die('fatal: Cannot do a soft reset in the middle of a merge.');
  repo.orig = headId(repo)!;
  moveHead(repo, goal.id, `reset: moving to ${target || 'HEAD'}`);
  if (soft) return;
  repo.conflicts = {};
  if (repo.doing?.kind !== 'rebase') repo.doing = null;
  if (hard) {
    const { now } = survey(place);
    // Everything that Git knew is put back. Work that was never saved is gone.
    for (const name of Object.keys(repo.staged)) if (name in now) state.wiped = true;
    checkOut(place, goal.files);
    return io.out(`HEAD is now at ${goal.id} ${title(goal)}\n`);
  }
  repo.staged = { ...goal.files };
  unstaged();
};

/* ---------- putting one commit on top of another ---------- */

const clean = (place: Place, what: string) => {
  const { staged, changed } = survey(place);
  if (changed.length)
    die(
      `error: cannot ${what}: You have unstaged changes.${staged.length ? '\nerror: additionally, your index contains uncommitted changes.' : ''}\nerror: Please commit or stash them.`,
      1,
    );
  if (staged.length)
    die(
      `error: cannot ${what}: Your index contains uncommitted changes.\nerror: Please commit or stash them.`,
      1,
    );
};
/** The change of one commit, on top of where we are now. */
function put(place: Place, commit: Commit, io: Io, back = false) {
  const { repo } = place;
  const parent = repo.commits[commit.parents[0]];
  const before = parent?.files || {};
  const label = `${commit.id} (${title(commit)})`;
  const [base, theirs, name] = back
    ? [commit.files, before, `parent of ${label}`]
    : [before, commit.files, label];
  const lost = inTheWay(place, { ...filesOf(repo), ...theirs });
  if (lost.length)
    die(
      `error: Your local changes to the following files would be overwritten by merge:\n${lost.map((n) => `\t${n}\n`).join('')}Please commit your changes or stash them before you merge.\nAborting\nfatal: ${back ? 'revert' : 'cherry-pick'} failed`,
    );
  const { files, conflicts } = mergeFiles(base, filesOf(repo), theirs, 'HEAD', name, io);
  layOut(place, files, conflicts);
  return { files, stuck: Object.keys(conflicts).length > 0 };
}

function pick(kind: 'pick' | 'revert') {
  const [name, back] = kind === 'pick' ? ['cherry-pick', false] : ['revert', true];
  commands[name] = (args, io, place) => {
    const { repo } = place;
    const { has, names } = read(args, ['-m']);
    const doing = repo.doing?.kind === kind ? repo.doing : null;
    if (has['--abort'] || has['--skip']) {
      if (!doing) die(`error: no cherry-pick or revert in progress\nfatal: ${name} failed`);
      repo.doing = null;
      repo.conflicts = {};
      return checkOut(place, repo.commits[headId(repo)!].files);
    }
    const save = (message: string, screen: Io, old: Commit) => {
      if (!message) return screen.err('Aborting commit due to empty commit message.\n');
      const kept = back ? {} : { author: old.author, email: old.email, time: old.time };
      const commit = makeCommit(repo, message, repo.staged, [headId(repo)!], kept);
      moveHead(
        repo,
        commit.id,
        `${doing && !back ? 'commit (cherry-pick)' : name}: ${title(commit)}`,
      );
      repo.doing = null;
      state.picked = old.id;
      screen.out(report(repo, commit, true));
    };
    if (has['--continue']) {
      if (!doing) die(`error: no cherry-pick or revert in progress\nfatal: ${name} failed`);
      unfinished(repo);
      const old = repo.commits[(doing as any).id];
      return askMessage(io, (doing as any).message, 'COMMIT_EDITMSG', (text, screen) =>
        save(text, screen, old),
      );
    }
    if (!names.length)
      die(
        `usage: git ${name} [--edit] [-n] [-m <parent-number>] [-s] [-x] [--ff] <commit>...`,
        129,
      );
    const list = names.flatMap((one) => {
      if (one.includes('..')) {
        const [a, b] = one.split('..');
        return walk(repo, [known(repo, b || 'HEAD').id], [known(repo, a).id]).reverse();
      }
      return [resolve(repo, one) || die(`fatal: bad revision '${one}'`)];
    });
    for (const commit of list) {
      if (commit.parents.length > 1 && !has['-m'])
        die(
          `error: commit ${commit.long} is a merge but no -m option was given.\nfatal: ${name} failed`,
        );
      const message = back
        ? /^Revert "/.test(commit.message) && !/^Revert "Revert/.test(commit.message)
          ? `Reapply "${title(commit).slice(8, -1)}"\n\nThis reverts commit ${commit.long}.`
          : `Revert "${title(commit)}"\n\nThis reverts commit ${commit.long}.`
        : commit.message;
      const before = headId(repo)!;
      const { stuck } = put(place, commit, io, back as boolean);
      if (stuck) {
        repo.doing = { kind, id: commit.id, message, before } as Doing;
        io.err(
          `error: could not ${back ? 'revert' : 'apply'} ${commit.id}... ${title(commit)}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git ${name} --continue".\nhint: You can instead skip this commit with "git ${name} --skip".\nhint: To abort and get back to the state before "git ${name}",\nhint: run "git ${name} --abort".\n`,
        );
        state.stuck = name;
        return 1;
      }
      if (has['-n'] || has['--no-commit']) continue;
      if (!changesOf(filesOf(repo), repo.staged).length) {
        repo.doing = { kind, id: commit.id, message, before } as Doing;
        io.err(
          `The previous cherry-pick is now empty, possibly due to conflict resolution.\nIf you wish to commit it anyway, use:\n\n    git commit --allow-empty\n\nOtherwise, please use 'git cherry-pick --skip'\n`,
        );
        return 1;
      }
      if (back && !has['--no-edit'] && list.length === 1) {
        // The message can still be changed. Until then this is not finished.
        repo.doing = { kind, id: commit.id, message, before } as Doing;
        return askMessage(io, message, 'COMMIT_EDITMSG', (text, screen) =>
          save(text, screen, commit),
        );
      }
      save(message, io, commit);
    }
  };
}
pick('pick');
pick('revert');

/* ---------- rebase ---------- */

const stuckText = (commit: Commit) =>
  `error: could not apply ${commit.id}... ${title(commit)}\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\nhint: You can instead skip this commit: run "git rebase --skip".\nhint: To abort and get back to the state before "git rebase", run "git rebase --abort".\nCould not apply ${commit.id}... ${title(commit)}\n`;

/** Puts the commits of this branch on top of another one, one by one. */
export function replay(
  place: Place,
  onto: Commit,
  name: string,
  io: Io,
  steps?: Step[],
): number | void {
  const { repo } = place;
  clean(place, 'rebase');
  const mine = headOf(repo)!;
  const base = shared(repo, mine.id, onto.id);
  if (!steps) {
    if (base?.id === onto.id) return io.out(`Current branch ${repo.head} is up to date.\n`);
    const there = parentsOf(repo, [onto.id]);
    const same = (a: Commit) =>
      JSON.stringify(changesOf(repo.commits[a.parents[0]]?.files || {}, a.files));
    const known = [...there]
      .filter((id) => !parentsOf(repo, [mine.id]).has(id))
      .map((id) => same(repo.commits[id]));
    // A change that the other side has already is left out.
    steps = walk(repo, [mine.id], [onto.id])
      .reverse()
      .filter((c) => c.parents.length < 2 && !known.includes(same(c)))
      .map((c) => ({ does: 'pick', id: c.id }));
  }
  if (!parentsOf(repo, [mine.id]).has(onto.id) && !steps.length) {
    travel(place, onto.id, '');
    repo.been.shift();
  }
  const branch = repo.head;
  repo.orig = mine.id;
  repo.doing = { kind: 'rebase', branch, onto: onto.id, before: mine.id, todo: steps, done: [] };
  checkOut(place, onto.files);
  repo.at = onto.id;
  repo.been.unshift({ id: onto.id, what: `rebase${byList()} (start): checkout ${name}` });
  return next(place, io);
}
const byList = () => (state.todo ? ' (-i)' : '');

/** The next steps, until one of them needs a person. */
function next(place: Place, io: Io): number | void {
  const { repo } = place;
  const doing = repo.doing as Extract<Doing, { kind: 'rebase' }>;
  while (doing.todo.length) {
    const step = doing.todo.shift()!;
    doing.done.push(step);
    if (step.does === 'drop') continue;
    const commit = repo.commits[step.id];
    const joins = step.does === 'squash' || step.does === 'fixup';
    if (joins && repo.at === doing.onto)
      die(`error: cannot '${step.does}' without a previous commit`, 1);
    // Nothing changed before this one, so it can stay exactly what it is.
    if (step.does === 'pick' && commit.parents[0] === repo.at) {
      checkOut(place, commit.files);
      moveHead(repo, commit.id, `rebase${byList()} (pick): ${title(commit)}`);
      continue;
    }
    if (put(place, commit, io).stuck) {
      io.err(stuckText(commit));
      state.stuck = 'rebase';
      return 1;
    }
    if (store(place, step, io)) return;
  }
  const { branch, before } = doing;
  repo.branches[branch] = repo.at!;
  repo.at = null;
  repo.head = branch;
  repo.been.unshift({
    id: headId(repo)!,
    what: `rebase${byList()} (finish): returning to refs/heads/${branch}`,
  });
  repo.doing = null;
  state.todo = false;
  state.rebased = before;
  io.err(`Successfully rebased and updated refs/heads/${branch}.\n`);
}
/** Saves the step that is in the folder now. Says true if an editor has to close first. */
function store(place: Place, step: Step, io: Io, talk = false): boolean {
  const { repo } = place;
  const old = repo.commits[step.id];
  const by = { author: old.author, email: old.email, time: old.time };
  const save = (message: string, screen: Io) => {
    const joins = step.does === 'squash' || step.does === 'fixup';
    const last = repo.commits[repo.at!];
    if (!joins && !changesOf(last.files, repo.staged).length) return;
    const first = joins ? { author: last.author, email: last.email, time: last.time } : by;
    const commit = makeCommit(repo, message, repo.staged, joins ? last.parents : [last.id], first);
    moveHead(
      repo,
      commit.id,
      `rebase${byList()} (${talk ? 'continue' : step.does}): ${title(commit)}`,
    );
    if (talk || step.does !== 'pick') screen.out(report(repo, commit, step.does !== 'pick'));
  };
  if (step.does === 'pick' && !(talk && io.screen)) return (save(old.message, io), false);
  const last = repo.commits[repo.at!];
  if (step.does === 'fixup') return (save(last.message, io), false);
  const text = step.does === 'squash' ? `${last.message}\n\n${old.message}` : old.message;
  if (!io.screen) return (save(text, io), false);
  askMessage(io, text, 'COMMIT_EDITMSG', (message, screen) => {
    save(message || text, screen);
    next(place, screen);
  });
  return true;
}

commands.rebase = (args, io, place) => {
  const { repo } = place;
  const { has, names } = read(args, ['--onto']);
  const doing = repo.doing?.kind === 'rebase' ? repo.doing : null;
  if (has['--abort'] || has['--continue'] || has['--skip']) {
    if (!doing) die('fatal: No rebase in progress?');
    if (has['--continue']) {
      const { changed } = survey(place);
      const names = Object.keys(repo.conflicts);
      if (names.length)
        die(
          `${names.map((name) => `${name}: needs merge`).join('\n')}\nYou must edit all merge conflicts and then\nmark them as resolved using git add`,
          1,
        );
      if (changed.length)
        die(
          'error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.',
          1,
        );
      if (store(place, doing!.done.at(-1)!, io, true)) return;
      return next(place, io);
    }
    repo.conflicts = {};
    if (has['--skip']) {
      checkOut(place, repo.commits[repo.at!].files);
      return next(place, io);
    }
    checkOut(place, repo.commits[doing!.before].files);
    repo.at = null;
    repo.head = doing!.branch;
    repo.branches[repo.head] = doing!.before;
    repo.been.unshift({
      id: doing!.before,
      what: `rebase (abort): returning to refs/heads/${repo.head}`,
    });
    repo.doing = null;
    state.todo = false;
    return;
  }
  if (doing)
    die(
      'fatal: It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.  If that is the\ncase, please try\n\tgit rebase (--continue | --abort | --skip)',
    );
  if (repo.at) die('fatal: this story only rebases branches. Make one first: git switch -c <name>');
  const name = names[0] || repo.upstream[repo.head];
  if (!name)
    die(
      `There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase '<branch>'\n`,
      1,
    );
  const onto = resolve(repo, name) || die(`fatal: invalid upstream '${name}'`);
  if (!has['-i'] && !has['--interactive']) return replay(place, onto, name, io);
  clean(place, 'rebase');
  const list = walk(repo, [headId(repo)!], [onto.id])
    .reverse()
    .filter((c) => c.parents.length < 2);
  const text = `${list.map((c) => `pick ${c.id} ${title(c)}`).join('\n')}

# Rebase ${onto.id}..${headId(repo)} onto ${onto.id} (${list.length} command${list.length === 1 ? '' : 's'})
#
# Commands:
# p, pick <commit> = use commit
# r, reword <commit> = use commit, but edit the commit message
# s, squash <commit> = use commit, but meld into previous commit
# f, fixup <commit> = like "squash" but keep only the previous
#                    commit's log message
# d, drop <commit> = remove commit
#
# These lines can be re-ordered; they are executed from top to bottom.
#
# If you remove a line here THAT COMMIT WILL BE LOST.
#
# However, if you remove everything, the rebase will be aborted.
`;
  const begin = (saved: string, screen: Io) => {
    const words: Record<string, Step['does']> = {
      p: 'pick',
      r: 'reword',
      s: 'squash',
      f: 'fixup',
      d: 'drop',
    };
    const steps: Step[] = [];
    for (const line of saved.split('\n')) {
      if (!line.trim() || line[0] === '#') continue;
      const [word, id] = line.trim().split(/\s+/);
      const does = words[word] || word;
      const commit = resolve(repo, id || '');
      if (!Object.values(words).includes(does as any) || !commit)
        throw new Problem(
          `error: invalid ${commit || !id ? 'command' : 'line'}: ${line}\nThe list was not saved, and nothing has changed. Type the command again.`,
        );
      steps.push({ does: does as Step['does'], id: commit.id });
    }
    if (!steps.length) return screen.err('error: nothing to do\n');
    if (/^(squash|fixup)$/.test(steps[0].does))
      throw new Problem(
        `error: cannot '${steps[0].does}' without a previous commit\nNothing has changed. The first line has to stay pick.`,
      );
    state.todo = true;
    replay(place, onto, name, screen, steps);
  };
  if (!io.screen) return begin(text, io);
  state.editor = {
    name: '.git/rebase-merge/git-rebase-todo',
    path: null,
    text,
    program: 'nano',
    finish: begin,
  };
};

/* ---------- bisect ---------- */

commands.bisect = (args, io, place) => {
  const { repo } = place;
  const [does, ...rest] = args;
  if (does === 'start') {
    if (repo.bisect) commands.bisect(['reset'], { ...io, err: () => {}, out: () => {} }, place);
    repo.bisect = { good: [], bad: '', start: repo.head };
    if (rest[0]) repo.bisect.bad = known(repo, rest[0]).id;
    repo.bisect.good = rest.slice(1).map((one) => known(repo, one).id);
    return search(place, io);
  }
  const now = repo.bisect;
  if (!now)
    return void (does === 'reset'
      ? io.out('We are not bisecting.\n')
      : die('You need to start by "git bisect start"', 1));
  if (does === 'reset') {
    repo.bisect = null;
    if (repo.at) return commands.checkout([now.start], io, place);
    return;
  }
  if (does === 'log')
    return io.out(
      `git bisect start\n${now.bad ? `git bisect bad ${now.bad}\n` : ''}${now.good.map((id) => `git bisect good ${id}\n`).join('')}`,
    );
  if (does === 'bad' || does === 'new') {
    now.bad = known(repo, rest[0] || 'HEAD').id;
    return search(place, io);
  }
  if (does === 'good' || does === 'old') {
    now.good.push(...(rest.length ? rest : ['HEAD']).map((one) => known(repo, one).id));
    return search(place, io);
  }
  if (does === 'run') {
    if (!now.bad || !now.good.length)
      die('error: bisect run failed: no good or bad commit known', 1);
    for (let i = 0; i < 40; i++) {
      io.out(`running ${rest.map((word) => `'${word}'`).join(' ')}\n`);
      const code = call(rest, io);
      if (code > 127)
        die(
          `error: bisect run failed: exit code ${code} from ${rest.join(' ')} is < 0 or >= 128`,
          1,
        );
      if (code) now.bad = headId(repo)!;
      else now.good.push(headId(repo)!);
      search(place, io);
      if (state.culprit) return io.out('bisect found first bad commit\n');
    }
  }
  die(`usage: git bisect [start|bad|good|reset|run|log]`, 129);
};
function search(place: Place, io: Io) {
  const { repo } = place;
  const now = repo.bisect!;
  state.culprit = null;
  if (!now.bad && !now.good.length)
    return io.out('status: waiting for both good and bad commits\n');
  if (!now.good.length) return io.out('status: waiting for good commit(s), bad commit known\n');
  if (!now.bad)
    return io.out(
      `status: waiting for bad commit, ${now.good.length} good commit${now.good.length === 1 ? '' : 's'} known\n`,
    );
  const list = walk(repo, [now.bad], now.good);
  if (!list.length)
    die(
      'Some good revs are not ancestors of the bad rev.\ngit bisect cannot work properly in this case.\nMaybe you mistook good and bad revs?',
      1,
    );
  if (list.length === 1) {
    const [commit] = list;
    state.culprit = commit.id;
    return io.out(
      `${commit.long} is the first bad commit\ncommit ${commit.long}\nAuthor: ${commit.author} <${commit.email}>\nDate:   ${dateLine(commit.time)}\n\n    ${title(commit)}\n\n${stat(changesOf(repo.commits[commit.parents[0]]?.files || {}, commit.files))}`,
    );
  }
  const inside = new Set(list.map((c) => c.id));
  const half = (c: Commit) => {
    const below = [...parentsOf(repo, [c.id])].filter((id) => inside.has(id)).length;
    return Math.min(below, list.length - below);
  };
  const best = list.reduce((a, b) => (half(b) >= half(a) ? b : a));
  const left = list.length - half(best) - 1;
  const e = Math.floor(Math.log2(list.length));
  const steps = 2 ** e < 3 * (list.length - 2 ** e) ? e : e - 1;
  const from = repo.at ? repo.commits[repo.at].long : repo.head;
  travel(place, best.id, `checkout: moving from ${from} to ${best.long}`);
  repo.at = best.id;
  repo.from = best.id;
  io.out(
    `Bisecting: ${left} revision${left === 1 ? '' : 's'} left to test after this (roughly ${steps} step${steps === 1 ? '' : 's'})\n[${best.long}] ${title(best)}\n`,
  );
}
