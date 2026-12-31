/** Draws the history of the player's own project, beside the story. Used by Git part 2 and 3. */
import { escapeHtml, wideScreen } from '../dom';
import { state } from '../state';
import { changesOf } from './compare';
import { readFolder, filesOf, headId, ignores, parentsOf, type Repo } from './repo';

const LANES = ['var(--glow)', 'var(--second)', 'var(--third)', 'var(--lit)'];
const cut = (text: string, most: number) =>
  escapeHtml(text.length > most ? text.slice(0, most - 1) + '…' : text);

/** The folder with .git in it, wherever the player is now. */
function place(): { repo: Repo; node: any } | null {
  let node = state.root;
  let found: { repo: Repo; node: any } | null = null;
  for (const part of ['', ...state.cwd]) {
    if (part) node = node?.d?.[part];
    const repo = node?.d?.['.git']?.repo;
    if (repo) found = { repo, node };
  }
  return found;
}
/** Which column a commit is in. The first parents of main are the first one. */
function lanesOf(repo: Repo): Map<string, number> {
  const lanes = new Map<string, number>();
  const tips = [
    repo.branches.main,
    repo.tracking['origin/main'],
    ...Object.values(repo.branches),
    ...Object.values(repo.tracking),
    headId(repo),
    ...repo.been.map((one) => one.id),
  ];
  let next = 0;
  const add = (tip: string | undefined) => {
    let used = false;
    for (let id = tip; id && repo.commits[id] && !lanes.has(id); id = repo.commits[id].parents[0]) {
      lanes.set(id, Math.min(next, 3));
      used = true;
    }
    if (used) next++;
  };
  tips.forEach(add);
  // The other side of a merge has a column of its own.
  for (const id of [...repo.order].reverse())
    if (lanes.has(id)) repo.commits[id].parents.slice(1).forEach(add);
  return lanes;
}

/** One row of small cards: what changed, or what is ready to save. */
function cards(title: string, names: string[], y: number, colour: string, width: number) {
  const left = 168;
  let x = left;
  const boxes: string[] = [];
  for (const name of names) {
    const wide = 22 + name.length * 11.4;
    if (x + wide > width - 40 && boxes.length) {
      boxes.push(
        `<text x="${x + 4}" y="${y}" style="font-size:20px">+${names.length - boxes.length}</text>`,
      );
      break;
    }
    boxes.push(
      `<rect x="${x}" y="${y - 22}" width="${wide}" height="31" rx="6" fill="${colour}"/><text x="${x + 11}" y="${y}" style="font-size:19px;fill:var(--bg)">${escapeHtml(name)}</text>`,
    );
    x += wide + 8;
  }
  return `<text x="26" y="${y}" style="font-size:19px;fill:var(--soft)">${title}</text>${boxes.join('') || `<text x="${left}" y="${y}" style="font-size:19px;fill:var(--lit)">nothing</text>`}`;
}

/** `top` is where the drawing of the history may begin. */
export function historyPicture(top: number, width: number, height: number): string {
  const here = place();
  if (!here) return '';
  const { repo, node } = here;
  const wide = wideScreen.matches;
  const now = readFolder(node);
  const hidden = ignores(node);
  const hurt = Object.keys(repo.conflicts);
  const staged = changesOf(filesOf(repo), repo.staged)
    .map((change) => change.name)
    .filter((name) => !hurt.includes(name));
  const changed = [
    ...new Set([
      ...hurt,
      ...Object.keys({ ...now, ...repo.staged }).filter(
        (name) => now[name] !== repo.staged[name] && (name in repo.staged || !hidden(name)),
      ),
    ]),
  ].map((name) => name.replace(/^([^/]+\/).*/, '$1'));
  const rowsOfCards =
    cards(
      hurt.length ? 'conflict' : 'changed',
      [...new Set(changed)],
      top + 28,
      hurt.length ? 'var(--alarm)' : 'var(--soft)',
      width,
    ) + cards('ready to save', staged, top + 66, 'var(--glow)', width);

  const lanes = lanesOf(repo);
  const reach = parentsOf(repo, [
    headId(repo) || '',
    ...Object.values(repo.branches),
    ...Object.values(repo.tracking),
    ...Object.values(repo.tags).map((tag) => tag.id),
  ]);
  const step = wide ? 46 : 42;
  const bottom = wide ? 150 : 24;
  const room = Math.max(2, Math.floor((height - top - 96 - bottom) / step));
  const shown = repo.order
    .filter((id) => lanes.has(id))
    .sort((a, b) => repo.commits[a].made - repo.commits[b].made)
    .slice(-room);
  const x = (id: string) => 42 + lanes.get(id)! * 34;
  // The newest one is on top, right below the cards.
  const y = (id: string) =>
    top + (wide ? 124 : 112) + (shown.length - 1 - shown.indexOf(id)) * step;
  const textX = 42 + (Math.max(0, ...shown.map((id) => lanes.get(id)!)) + 1) * 34;
  const colour = (id: string) => LANES[lanes.get(id)! % LANES.length];
  const ghost = (id: string) => (reach.has(id) ? '' : 'opacity=".45"');
  const lines = shown.flatMap((id) =>
    repo.commits[id].parents.map((parent) => {
      const known = shown.includes(parent);
      const [x2, y2] = known ? [x(parent), y(parent)] : [x(id), height + 30];
      return `<path d="M${x(id)} ${y(id)}C${x(id)} ${y(id) + 30} ${x2} ${y2 - 30} ${x2} ${y2}" stroke="${colour(x(id) >= x2 ? id : parent)}" stroke-width="6" fill="none" ${ghost(id)} ${reach.has(id) ? '' : 'stroke-dasharray="4 9"'}/>`;
    }),
  );
  const tip = headId(repo);
  const dots = shown.map((id) => {
    const names = [
      ...(repo.at === id ? ['HEAD'] : []),
      ...Object.keys(repo.branches).filter((name) => repo.branches[name] === id),
      ...Object.keys(repo.tracking).filter((name) => repo.tracking[name] === id),
      ...Object.keys(repo.tags).filter((name) => repo.tags[name].id === id),
    ];
    const label = names
      .map((name) => (name === 'HEAD' || (!repo.at && name === repo.head) ? `◀ ${name}` : name))
      .join('  ');
    const space = Math.floor((width - textX - 24 - label.length * 10) / 10.6);
    return `<g ${ghost(id)}>${id === tip ? `<circle cx="${x(id)}" cy="${y(id)}" r="19" fill="${colour(id)}" opacity=".35" class="pulse"/>` : ''}<circle cx="${x(id)}" cy="${y(id)}" r="11" fill="${reach.has(id) ? colour(id) : 'none'}" stroke="${colour(id)}" stroke-width="3"/><text x="${textX}" y="${y(id) + 7}" style="font-size:20px">${cut(repo.commits[id].message.split('\n')[0], Math.max(8, space))}${label ? `<tspan dx="10" style="fill:var(--glow);font-size:18px">${escapeHtml(label)}</tspan>` : ''}</text></g>`;
  });
  return `<rect x="-900" y="${top - 6}" width="2800" height="2800" fill="var(--bg)"/><rect x="-900" y="${top - 6}" width="2800" height="88" fill="var(--deep)"/>${rowsOfCards}${lines.join('')}${dots.join('')}`;
}
