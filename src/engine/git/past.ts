/** Builds the histories that the chapters begin with. */
import { dir, text, type Node } from '../bash/files';
import { emptyRepo, makeCommit, type Repo } from './repo';
import type { Snapshot } from './compare';

/** Who, the message, the files that changed (null removes one), and where it happened. */
export type Past = [
  author: string,
  message: string,
  changes: Record<string, string | null>,
  more?: { branch?: string; merge?: string },
];
const HOUR = 60;

/**
 * Plays a list of commits. The last one is an hour before `now`, and the others before that.
 * Nothing in here may look at the state: that is still the state of the chapter before.
 */
export function past(now: number, steps: Past[], every = 7 * HOUR): Repo {
  const repo = emptyRepo();
  steps.forEach(([author, message, changes, { branch = 'main', merge } = {}], i) => {
    const start = repo.branches[branch] || repo.branches.main;
    const files: Snapshot = { ...(repo.commits[start]?.files || {}) };
    if (merge)
      for (const [name, inside] of Object.entries(repo.commits[repo.branches[merge]].files))
        files[name] = inside;
    for (const [name, inside] of Object.entries(changes))
      if (inside === null) delete files[name];
      else files[name] = inside;
    const time = now - HOUR - (steps.length - 1 - i) * every;
    repo.head = branch;
    const parents = [start, merge && repo.branches[merge]].filter(Boolean) as string[];
    const by = { author, email: `${author.split(' ')[0].toLowerCase()}@tower.example` };
    const commit = makeCommit(repo, message, files, parents, { ...by, time, made: time });
    repo.branches[branch] = commit.id;
    repo.been.unshift({ id: commit.id, what: `commit: ${message}` });
  });
  repo.head = 'main';
  return repo;
}
/** The folder that belongs to a history, on the branch where its HEAD is. */
export function folder(repo: Repo, extra: Record<string, string> = {}): Node {
  const files = repo.commits[repo.branches[repo.head]]?.files || {};
  repo.staged = { ...files };
  const top = dir({ '.git': dir({ HEAD: text(`ref: refs/heads/${repo.head}\n`) }, { repo }) });
  for (const [path, inside] of Object.entries({ ...files, ...extra })) {
    const parts = path.split('/');
    const name = parts.pop()!;
    let here = top;
    for (const part of parts) here = here.d![part] ||= dir({});
    here.d![name] = text(inside, /^#!/.test(inside) ? { mode: 0o755 } : {});
  }
  return top;
}
/** A copy of what is on the hub, as git clone makes it. `branches` are the ones to have here too. */
export function cloned(hub: Repo, url: string, branches = ['main']): Repo {
  const repo = emptyRepo();
  repo.commits = { ...hub.commits };
  repo.order = [...hub.order];
  repo.remotes.origin = url;
  repo.tags = { ...hub.tags };
  for (const [name, id] of Object.entries(hub.branches)) repo.tracking[`origin/${name}`] = id;
  for (const name of branches) {
    repo.branches[name] = hub.branches[name];
    repo.upstream[name] = `origin/${name}`;
  }
  repo.been = [{ id: hub.branches.main, what: `clone: from ${url}` }];
  return repo;
}
/** More commits of the player, on top of a clone. The hub does not know them. */
export function addTo(repo: Repo, now: number, steps: Past[], every = 40) {
  steps.forEach(([author, message, changes, { branch = 'main' } = {}], i) => {
    const start = repo.branches[branch] || repo.branches.main;
    const files: Snapshot = { ...repo.commits[start].files };
    for (const [name, inside] of Object.entries(changes))
      if (inside === null) delete files[name];
      else files[name] = inside;
    const time = now - (steps.length - i) * every;
    const by = { author, email: `${author.split(' ')[0].toLowerCase()}@tower.example` };
    repo.head = branch;
    const commit = makeCommit(repo, message, files, [start], { ...by, time, made: time });
    repo.branches[branch] = commit.id;
    repo.been.unshift({ id: commit.id, what: `commit: ${message}` });
  });
  repo.head = 'main';
  return repo;
}
