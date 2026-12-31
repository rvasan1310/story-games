/** Working with other people: clone, push, fetch, pull, and pull requests with gh. */
import { state } from '../state';
import { look, show } from '../bash/files';
import { tools, type Io } from '../bash/run';
import { changesOf, patch } from './compare';
import { apart, commands, gitFolder, mergeFiles, mergeInto, read, say, travel } from './commands';
import {
  checkOut,
  die,
  emptyRepo,
  findRepo,
  headId,
  known,
  makeCommit,
  parentsOf,
  resolve,
  shared,
  type Commit,
  type Place,
  type Pull,
  type Repo,
} from './repo';
import type { Snapshot } from './compare';
import { replay } from './rewrite';

const hub = (url: string): Repo | undefined =>
  state.hub[url] || state.hub[url.replace(/\/$/, '')] || state.hub[url + '.git'];
const noHub = (name: string, code = 128) =>
  die(
    `fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`,
    code,
  );
/** An address as Git shows it: without the name of the user in front. */
const shown = (url: string) => url.replace(/^[^/@:]+@/, '');
/** Copies a commit, and everything before it, from one repo to another. */
function carry(from: Repo, to: Repo, id: string) {
  const list = [...parentsOf(from, [id])].filter((one) => !to.commits[one]);
  for (const one of from.order.filter((o) => list.includes(o))) {
    to.commits[one] = { ...from.commits[one] };
    to.order.push(one);
  }
}

/** Another person sends something to the hub, while you are busy with your own work. */
export function theyPush(
  url: string,
  author: string,
  message: string,
  change: (files: Snapshot) => Snapshot,
  branch = 'main',
): Commit {
  const repo = hub(url)!;
  const start = repo.branches[branch] || repo.branches.main;
  const commit = makeCommit(
    repo,
    message,
    change({ ...(repo.commits[start]?.files || {}) }),
    start ? [start] : [],
    { author },
  );
  repo.branches[branch] = commit.id;
  return commit;
}
/* ---------- clone, remote ---------- */

commands.clone = (args, io) => {
  const { names, has } = read(args, ['-b', '--branch', '--depth']);
  const [url, given] = names;
  if (!url) die('fatal: You must specify a repository to clone.', 129);
  const from = hub(url!);
  const folder =
    given ||
    url!
      .replace(/\/$/, '')
      .split('/')
      .pop()!
      .replace(/\.git$/, '');
  const there = look(folder).node;
  if (there && Object.keys(there.d || { x: 1 }).length)
    die(`fatal: destination path '${folder}' already exists and is not an empty directory.`);
  if (!from) die(`fatal: repository '${url}' does not exist`);
  io.err(`Cloning into '${folder}'...\n`);
  if (!there) tools.mkdir([folder], io);
  const repo = emptyRepo();
  repo.remotes.origin = url!;
  const { node, parts } = look(folder);
  node!.d!['.git'] = gitFolder(repo);
  const place: Place = { repo, node: node!, path: parts! };
  for (const [name, id] of Object.entries(from!.branches)) {
    carry(from!, repo, id);
    repo.tracking[`origin/${name}`] = id;
  }
  repo.tags = { ...from!.tags };
  const branch = String(has['-b'] || has['--branch'] || 'main');
  if (!Object.keys(from!.branches).length)
    io.err('warning: You appear to have cloned an empty repository.\n');
  else {
    const id =
      from!.branches[branch] || die(`fatal: Remote branch ${branch} not found in upstream origin`);
    repo.head = branch;
    repo.branches[branch] = id;
    checkOut(place, repo.commits[id].files);
    repo.been.unshift({ id, what: `clone: from ${url}` });
    repo.upstream[branch] = `origin/${branch}`;
  }
  state.cloned = folder;
  io.err('done.\n');
};
commands.remote = (args, io, { repo }) => {
  const [does, name, url] = args.filter((arg) => arg !== '-v' && arg !== '--verbose');
  const names = Object.keys(repo.remotes).sort();
  if (!does)
    return names.forEach((one) =>
      io.out(
        args.length
          ? `${one}\t${repo.remotes[one]} (fetch)\n${one}\t${repo.remotes[one]} (push)\n`
          : one + '\n',
      ),
    );
  if (does === 'add') {
    if (!url) die('usage: git remote add [<options>] <name> <url>', 129);
    if (repo.remotes[name]) die(`error: remote ${name} already exists.`, 3);
    repo.remotes[name] = url;
    return;
  }
  if (!['remove', 'rm', 'rename', 'get-url', 'set-url', 'show', 'prune'].includes(does))
    die(`error: unknown subcommand: \`${does}'`, 129);
  if (!repo.remotes[name]) die(`error: No such remote '${name}'`, 2);
  if (does === 'get-url') return io.out(repo.remotes[name] + '\n');
  if (does === 'set-url') return void (repo.remotes[name] = url);
  if (does === 'prune') return void fetch(repo, name, true, io);
  if (does === 'show')
    return io.out(
      `* remote ${name}\n  Fetch URL: ${repo.remotes[name]}\n  Push  URL: ${repo.remotes[name]}\n  HEAD branch: main\n`,
    );
  if (does === 'rename') repo.remotes[url] = repo.remotes[name];
  delete repo.remotes[name];
  for (const key of Object.keys(repo.tracking))
    if (key.startsWith(name + '/')) {
      if (does === 'rename') repo.tracking[url + key.slice(name.length)] = repo.tracking[key];
      delete repo.tracking[key];
    }
  for (const [branch, up] of Object.entries(repo.upstream))
    if (up.startsWith(name + '/')) {
      if (does === 'rename') repo.upstream[branch] = url + up.slice(name.length);
      else delete repo.upstream[branch];
    }
};

/* ---------- fetch, pull ---------- */

function fetch(repo: Repo, remote: string, prune: boolean, io: Io, code?: number) {
  const url = repo.remotes[remote];
  const from = url ? hub(url) : noHub(remote, code);
  if (!from) return noHub(url, code);
  const rows: string[] = [];
  const row = (sign: string, left: string, name: string, to: string, more = '') =>
    rows.push(` ${sign} ${left.padEnd(17)} ${name.padEnd(10)} -> ${to}${more}\n`);
  if (prune)
    for (const key of Object.keys(repo.tracking))
      if (key.startsWith(remote + '/') && !from.branches[key.slice(remote.length + 1)]) {
        delete repo.tracking[key];
        row('-', '[deleted]', '(none)', key);
      }
  for (const [name, id] of Object.entries(from.branches).sort()) {
    const key = `${remote}/${name}`;
    const old = repo.tracking[key];
    if (old === id) continue;
    carry(from, repo, id);
    repo.tracking[key] = id;
    if (!old) row('*', '[new branch]', name, key);
    else if (parentsOf(repo, [id]).has(old)) row(' ', `${old}..${id}`, name, key);
    else row('+', `${old}...${id}`, name, key, '  (forced update)');
  }
  for (const [name, tag] of Object.entries(from.tags))
    if (!repo.tags[name] && repo.commits[tag.id]) {
      repo.tags[name] = tag;
      row('*', '[new tag]', name, name);
    }
  state.fetched = true;
  if (rows.length) io.err(`From ${shown(url).replace(/\.git$/, '')}\n${rows.join('')}`);
}
commands.fetch = (args, io, { repo }) => {
  const { has, names } = read(args);
  const all = has['--all'] ? Object.keys(repo.remotes) : [names[0] || 'origin'];
  all.forEach((name) => fetch(repo, name, !!(has['-p'] || has['--prune']), io));
};
commands.pull = (args, io, place) => {
  const { repo } = place;
  const { has, names } = read(args);
  if (Object.keys(repo.conflicts).length)
    die(
      "error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.",
    );
  if (repo.doing?.kind === 'merge')
    die(
      'fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.',
    );
  const up = names[1] ? `${names[0]}/${names[1]}` : repo.upstream[repo.head];
  if (repo.at && !names[1])
    die(
      'You are not currently on a branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n',
      1,
    );
  fetch(repo, names[0] || (up ? up.split('/')[0] : 'origin'), false, io, 1);
  if (!up)
    die(
      `There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=origin/<branch> ${repo.head}\n`,
      1,
    );
  const theirs = repo.commits[repo.tracking[up]];
  if (!theirs)
    die(
      `Your configuration specifies to merge with the ref 'refs/heads/${up.split('/').slice(1).join('/')}'\nfrom the remote, but no such ref was fetched.`,
      1,
    );
  const mine = headId(repo);
  const setting = state.gitconfig['pull.rebase'];
  const rebase = has['--rebase'] || has['-r'] || (setting === 'true' && !has['--no-rebase']);
  const { ahead, behind } = mine ? apart(repo, mine, theirs.id) : { ahead: 0, behind: 1 };
  if (ahead && behind && !rebase) {
    if (has['--ff-only'] || state.gitconfig['pull.ff'] === 'only')
      die(
        'hint: Diverging branches can\'t be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\nhint:\nhint: Disable this message with "git config advice.diverging false"\nfatal: Not possible to fast-forward, aborting.',
      );
    if (!has['--no-rebase'] && setting === undefined && !has['--no-ff'] && !has['--ff'])
      die(
        `hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.
fatal: Need to specify how to reconcile divergent branches.`,
      );
  }
  if (rebase && ahead && behind) return replay(place, theirs, up, io);
  const [remote, ...branch] = up.split('/');
  return mergeInto(
    place,
    theirs,
    {
      label: theirs.long,
      message: `Merge branch '${branch.join('/')}' of ${shown(repo.remotes[remote]).replace(/\.git$/, '')}${repo.head === 'main' ? '' : ` into ${repo.head}`}`,
      edit: !has['--no-edit'],
    },
    io,
  );
};

/* ---------- push ---------- */

commands.push = (args, io, { repo }) => {
  const { has, names } = read(args);
  const force = has['-f'] || has['--force'] || has['--force-with-lease'];
  const up = repo.upstream[repo.head];
  const remote = names[0] || up?.split('/')[0] || 'origin';
  const url = repo.remotes[remote];
  if (!url && !names[0])
    die(
      'fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n',
    );
  const to = (url && hub(url)) || noHub(url || remote);
  const link = has['-u'] || has['--set-upstream'];
  if (has['--delete'] || has['-d']) {
    for (const name of names.slice(1)) {
      if (!to.branches[name])
        die(
          `error: unable to delete '${name}': remote ref does not exist\nerror: failed to push some refs to '${shown(url)}'`,
          1,
        );
      delete to.branches[name];
      delete repo.tracking[`${remote}/${name}`];
      io.err(`To ${shown(url)}\n - [deleted]         ${name}\n`);
    }
    return;
  }
  const wants = names.slice(1);
  if (!wants.length && !has['--tags']) {
    if (repo.at)
      die(
        `fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push ${remote} HEAD:<name-of-remote-branch>\n`,
      );
    if (!up && !names[0] && !link)
      die(
        `fatal: The current branch ${repo.head} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${remote} ${repo.head}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`,
      );
    wants.push(repo.head);
  }
  const rows: string[] = [];
  const links: string[] = [];
  let refused = '';
  for (const want of wants) {
    const [from, name = from] = want.split(':');
    if (repo.tags[from] && !repo.branches[from]) {
      pushTag(from);
      continue;
    }
    const id = from === 'HEAD' ? headId(repo) : repo.branches[from];
    if (!id)
      die(
        `error: src refspec ${from} does not match any\nerror: failed to push some refs to '${shown(url)}'`,
        1,
      );
    const goal = name === 'HEAD' ? repo.head : name;
    const old = to.branches[goal];
    const label = `${from === 'HEAD' ? 'HEAD' : from} -> ${goal}`;
    if (old === id) {
      if (link) links.push(goal);
      continue;
    }
    if (old && to.guarded?.includes(goal)) {
      io.err(
        `remote: error: GH006: Protected branch update failed for refs/heads/${goal}.\nremote: error: Changes must be made through a pull request.\nTo ${shown(url)}\n ! [remote rejected] ${label} (protected branch hook declined)\nerror: failed to push some refs to '${shown(url)}'\n`,
      );
      state.guarded = true;
      return 1;
    }
    const forward = !old || parentsOf(repo, [id!]).has(old);
    if (
      !forward &&
      has['--force-with-lease'] &&
      !has['-f'] &&
      repo.tracking[`${remote}/${goal}`] !== old
    ) {
      rows.push(` ! [rejected]        ${label} (stale info)\n`);
      refused = 'stale';
      continue;
    }
    if (!forward && !force) {
      refused = repo.commits[old] ? 'behind' : 'fetch';
      rows.push(
        ` ! [rejected]        ${label} (${refused === 'fetch' ? 'fetch first' : 'non-fast-forward'})\n`,
      );
      continue;
    }
    carry(repo, to, id!);
    to.branches[goal] = id!;
    repo.tracking[`${remote}/${goal}`] = id!;
    if (!old) rows.push(` * [new branch]      ${label}\n`);
    else if (forward) rows.push(`   ${old}..${id}  ${label}\n`);
    else rows.push(` + ${old}...${id} ${label} (forced update)\n`);
    state.pushed = goal;
    state.forced = !forward;
    if (link) links.push(goal);
  }
  function pushTag(name: string) {
    if (to.tags[name]) return;
    carry(repo, to, repo.tags[name].id);
    to.tags[name] = repo.tags[name];
    rows.push(` * [new tag]         ${name} -> ${name}\n`);
    state.pushed = name;
  }
  if (has['--tags']) Object.keys(repo.tags).forEach(pushTag);
  if (rows.length) io.err(`To ${shown(url)}\n${rows.join('')}`);
  else io.err('Everything up-to-date\n');
  if (refused) {
    io.err(`error: failed to push some refs to '${shown(url)}'\n`);
    if (refused === 'fetch')
      io.err(
        "hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n",
      );
    if (refused === 'behind')
      io.err(
        "hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n",
      );
    state.refused = true;
    return 1;
  }
  for (const name of links) {
    repo.upstream[repo.head] = `${remote}/${name}`;
    io.out(`branch '${repo.head}' set up to track '${remote}/${name}'.\n`);
  }
};

/* ---------- pull requests ---------- */

/**
 * gh is a program from GitHub, and not a part of Git. This is a small one: it can make, show,
 * review and merge a pull request.
 */
tools.gh = (args, io) => {
  const [what, does, ...rest] = args;
  if (what !== 'pr')
    return io.out(
      'Work with pull requests from the command line.\n\nUSAGE\n  gh pr <command>\n\nCOMMANDS\n  create    Ask others to look at your branch\n  list      Show the open ones\n  view      Read one, with what people said\n  diff      Show what it changes\n  review    Say what you think of it\n  merge     Bring it into main\n',
    );
  const place = findRepo();
  const { repo } = place;
  const url = repo.remotes.origin || die('no git remotes found', 1);
  const there = hub(url)!;
  const name = shown(url)
    .replace(/^.*?:\/*/, '')
    .replace(/^\/srv\//, '')
    .replace(/\.git$/, '');
  const pulls = (there.pulls ||= []);
  const { has, names } = read(rest, [
    '-t',
    '--title',
    '-b',
    '--body',
    '-B',
    '--base',
    '-H',
    '--head',
  ]);
  const link = (pull: Pull) => `https://hub.example/${name}/pull/${pull.n}`;
  const find = (): Pull =>
    pulls.find((p) =>
      names[0]
        ? String(p.n) === names[0].replace('#', '') || p.branch === names[0]
        : p.branch === repo.head,
    ) ||
    (names[0]
      ? die(`GraphQL: Could not resolve to a PullRequest with the number of ${names[0]}.`, 1)
      : die(`no pull requests found for branch "${repo.head}"`, 1));
  const about = (pull: Pull) => {
    const [from, to] = [there.branches[pull.branch], there.branches.main];
    if (!from) return [];
    return changesOf(there.commits[shared(there, from, to)!.id].files, there.commits[from].files);
  };
  if (does === 'create') {
    const branch = repo.head;
    if (branch === 'main') die('must be on a branch other than "main"', 1);
    if (!there.branches[branch])
      die(
        `aborted: you must first push the current branch to a remote, or use the --head flag\n    git push -u origin ${branch}`,
        1,
      );
    const open = pulls.find((p) => p.branch === branch && p.state === 'OPEN');
    if (open)
      die(
        `a pull request for branch "${branch}" into branch "main" already exists:\n${link(open)}`,
        1,
      );
    if (!apart(there, there.branches[branch], there.branches.main).ahead)
      die(`pull request create failed: GraphQL: No commits between main and ${branch}`, 1);
    const last = there.commits[there.branches[branch]];
    const fill = has['-f'] || has['--fill'];
    const title = has['-t'] ?? has['--title'] ?? (fill ? last.message.split('\n')[0] : undefined);
    if (title === undefined || title === '')
      die('must provide `--title` and `--body` (or `--fill`)', 1);
    const pull: Pull = {
      n: Math.max(0, ...pulls.map((p) => p.n)) + 1,
      title: String(title),
      body: String(has['-b'] ?? has['--body'] ?? ''),
      branch,
      author: state.user,
      state: 'OPEN',
      comments: [],
    };
    pulls.push(pull);
    state.asked = pull.n;
    return io.out(`\nCreating pull request for ${branch} into main in ${name}\n\n${link(pull)}\n`);
  }
  if (does === 'list') {
    const open = pulls.filter((p) => p.state === 'OPEN');
    if (!open.length) return io.out(`no open pull requests in ${name}\n`);
    const wide = Math.max(5, ...open.map((p) => p.title.length));
    return io.out(
      `\nShowing ${open.length} of ${open.length} open pull request${open.length === 1 ? '' : 's'} in ${name}\n\nID   ${'TITLE'.padEnd(wide)}  BRANCH\n${open.map((p) => `#${String(p.n).padEnd(3)} ${p.title.padEnd(wide)}  ${p.branch}\n`).join('')}`,
    );
  }
  if (does === 'view') {
    const pull = find();
    const files = about(pull);
    state.looked = `pr ${pull.n}`;
    return io.out(
      `${pull.title} ${name}#${pull.n}\n${pull.state[0] + pull.state.slice(1).toLowerCase()} • ${pull.author} wants to merge ${pull.branch} into main${pull.state === 'OPEN' ? ` • ${files.length} file${files.length === 1 ? '' : 's'} changed` : ''}\n${pull.approved ? 'Reviewers: approved\n' : ''}\n  ${pull.body || 'No description provided'}\n${pull.comments.map(([who, says]) => `\n${who} commented\n\n  ${says}\n`).join('')}\nView this pull request on GitHub: ${link(pull)}\n`,
    );
  }
  if (does === 'diff') {
    const pull = find();
    state.looked = `diff ${pull.n}`;
    return say(io, patch(about(pull)));
  }
  if (does === 'checkout' || does === 'co') {
    const pull = find();
    commands.fetch(['origin'], io, place);
    return commands.switch([pull.branch], io, place);
  }
  if (does === 'review') {
    const pull = find();
    const body = String(has['-b'] ?? has['--body'] ?? '');
    if (has['-a'] || has['--approve']) {
      if (pull.author === state.user)
        die('failed to create review: GraphQL: Can not approve your own pull request', 1);
      pull.approved = true;
      if (body) pull.comments.push([state.user, body]);
      state.reviewed = 'approve';
      return io.out(`✓ Approved pull request ${name}#${pull.n}\n`);
    }
    if (!has['-c'] && !has['--comment'] && !has['-r'] && !has['--request-changes'])
      die('need `--approve`, `--request-changes`, or `--comment`', 1);
    if (!body) die('body cannot be blank for this review', 1);
    pull.comments.push([state.user, body]);
    const asks = has['-r'] || has['--request-changes'];
    if (asks) pull.approved = false;
    state.reviewed = asks ? 'changes' : 'comment';
    return io.out(
      `${asks ? '+ Requested changes to' : '- Reviewed'} pull request ${name}#${pull.n}\n`,
    );
  }
  if (does === 'comment') {
    const pull = find();
    pull.comments.push([state.user, String(has['-b'] ?? has['--body'] ?? '')]);
    return io.out(link(pull) + '\n');
  }
  if (does === 'close') {
    const pull = find();
    pull.state = 'CLOSED';
    return io.out(`✓ Closed pull request ${name}#${pull.n} (${pull.title})\n`);
  }
  if (does === 'merge') {
    const pull = find();
    if (pull.state !== 'OPEN')
      die(`! Pull request ${name}#${pull.n} (${pull.title}) was already merged`, 0);
    if (
      !has['-m'] &&
      !has['--merge'] &&
      !has['-s'] &&
      !has['--squash'] &&
      !has['-r'] &&
      !has['--rebase']
    )
      die('--merge, --rebase, or --squash required when not running interactively', 1);
    if (there.guarded && !pull.approved)
      die(
        `X Pull request ${name}#${pull.n} is not mergeable: the base branch policy prohibits the merge.\nIt needs a review from someone else first.`,
        1,
      );
    const [ours, theirs] = [
      there.commits[there.branches.main],
      there.commits[there.branches[pull.branch]],
    ];
    const base = shared(there, ours.id, theirs.id)!;
    const quiet: Io = { in: null, screen: false, out: () => {}, err: () => {} };
    const { files, conflicts } = mergeFiles(
      base.files,
      ours.files,
      theirs.files,
      'main',
      pull.branch,
      quiet,
    );
    if (Object.keys(conflicts).length)
      die(
        `X Pull request ${name}#${pull.n} is not mergeable: the merge commit cannot be cleanly created.`,
        1,
      );
    const squash = has['-s'] || has['--squash'];
    const commit = makeCommit(
      there,
      squash
        ? `${pull.title} (#${pull.n})`
        : `Merge pull request #${pull.n} from ${name.split('/')[0]}/${pull.branch}\n\n${pull.title}`,
      files,
      squash ? [ours.id] : [ours.id, theirs.id],
    );
    there.branches.main = commit.id;
    pull.state = 'MERGED';
    state.pulled = pull.n;
    io.out(
      `✓ ${squash ? 'Squashed and merged' : 'Merged'} pull request ${name}#${pull.n} (${pull.title})\n`,
    );
    if (has['-d'] || has['--delete-branch']) {
      delete there.branches[pull.branch];
      if (repo.branches[pull.branch]) {
        carry(there, repo, commit.id);
        repo.tracking['origin/main'] = commit.id;
        if (repo.head === pull.branch) {
          // gh goes back to main and brings it up to date, before it removes the branch.
          const main = repo.branches.main;
          const behind = parentsOf(repo, [commit.id]).has(main);
          travel(place, behind ? commit.id : main, `checkout: moving from ${pull.branch} to main`);
          repo.head = 'main';
          if (behind) repo.branches.main = commit.id;
        }
        delete repo.branches[pull.branch];
        delete repo.upstream[pull.branch];
        io.out(`✓ Deleted local branch ${pull.branch} and switched to branch main\n`);
      }
      delete repo.tracking[`origin/${pull.branch}`];
      io.out(`✓ Deleted remote branch ${pull.branch}\n`);
    }
    return;
  }
  die(`unknown command "${does || ''}" for "gh pr"`, 1);
};
