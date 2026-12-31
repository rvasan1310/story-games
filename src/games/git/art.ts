/** Pictures for One Night, Twice. The scene is a live drawing of the player's own Git history. */
import { escapeHtml, wideScreen } from '../../engine/dom';
import { changedFiles, headFiles, type Repo } from '../../engine/git/small';
import { state } from '../../engine/state';

const LANES = ['var(--glow)', '#8ec8ff', '#ffd98a', '#a7e3a1'];
/** The clock always shows 11:52. Only the seconds go around, and never get anywhere. */
const HANDS =
  '<path d="M0 8v-48" stroke="var(--bg)" stroke-width="9" stroke-linecap="round" transform="rotate(356)"/><path d="M0 8v-70" stroke="var(--bg)" stroke-width="6" stroke-linecap="round" transform="rotate(312)"/>';
const clockFace = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y}) scale(${r / 80})"><circle r="92" fill="var(--mid)"/><circle r="80" fill="var(--ink)"/>${[...Array(12)].map((_, i) => `<path d="M0-72v${i % 3 ? 8 : 15}" stroke="var(--deep)" stroke-width="${i % 3 ? 4 : 7}" transform="rotate(${i * 30})"/>`).join('')}${HANDS}<g class="ticks"><circle r="66" fill="none"/><path d="M0 14v-78" stroke="var(--glow)" stroke-width="4" stroke-linecap="round"/></g><circle r="7" fill="var(--glow)"/></g>`;
/** It rains all night, behind everything. */
const weather = [...Array(34)]
  .map(
    (_, i) =>
      `<path class="drop" style="animation-delay:-${(i * 0.13) % 1.1}s" d="M${((i * 173) % 1100) - 200} ${((i * 97) % 800) - 60}l-7 26" stroke="var(--lit)" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>`,
  )
  .join('');

const shorten = (text: string, length: number) =>
  escapeHtml(text.length > length ? text.slice(0, length - 1) + '…' : text);

/** Draws one row of file cards: what changed, or what is ready to save. */
function cards(title: string, files: string[], y: number, colour: string) {
  const left = wideScreen.matches ? 190 : 178;
  let x = left;
  const boxes = files.slice(0, wideScreen.matches ? 3 : 2).map((name) => {
    const width = 26 + name.length * 13;
    const box = `<rect x="${x}" y="${y - 25}" width="${width}" height="36" rx="6" fill="${colour}"/><text x="${x + 13}" y="${y}" style="font-size:22px;fill:var(--bg)">${escapeHtml(name)}</text>`;
    x += width + 10;
    return box;
  });
  return `<text x="30" y="${y}" style="font-size:22px;fill:var(--soft)">${title}</text>${boxes.join('') || `<text x="${left}" y="${y}" style="font-size:22px;fill:var(--mid)">nothing</text>`}`;
}

export function scene() {
  // Phones get a smaller drawing area, which makes everything in it look bigger.
  const height = wideScreen.matches ? 720 : 370;
  const width = wideScreen.matches ? 620 : 500;
  const rowHeight = wideScreen.matches ? 58 : 50;
  const repo: Repo | null = state.repo;
  const frame = (inside: string) =>
    `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet"><rect x="-900" y="-900" width="2800" height="2800" fill="var(--deep)"/>${weather}${inside}</svg>`;
  if (!repo)
    return frame(
      `${clockFace(width / 2, height / 2 - 20, Math.min(width, height) * 0.3)}<text x="${width / 2}" y="${height - 28}" text-anchor="middle" style="font-size:24px;fill:var(--soft)">Nothing is being recorded</text>`,
    );

  const branches = [...new Set(repo.order.map((id) => repo.commits[id].branch))];
  const laneOf = (branch: string) => Math.max(0, branches.indexOf(branch));
  // On a wide screen, the bottom belongs to the drawings of the commands.
  const bottom = wideScreen.matches ? 150 : 32;
  const rows = Math.floor((height - 88 - bottom) / rowHeight);
  const shown = repo.order.slice(-rows);
  const x = (id: string) => 50 + laneOf(repo.commits[id].branch) * 42;
  const y = (id: string) => height - bottom - shown.indexOf(id) * rowHeight;
  const textX = 50 + branches.length * 42;

  const lines = shown.flatMap((id) =>
    repo.commits[id].parents.map((parent) => {
      const known = shown.includes(parent);
      const [x1, y1, x2, y2] = [
        x(id),
        y(id),
        known ? x(parent) : x(id),
        known ? y(parent) : height + 20,
      ];
      const colour = LANES[laneOf(repo.commits[x1 >= x2 ? id : parent].branch) % LANES.length];
      return `<path d="M${x1} ${y1}C${x1} ${y1 + 34} ${x2} ${y2 - 34} ${x2} ${y2}" stroke="${colour}" stroke-width="7" fill="none"/>`;
    }),
  );
  const dots = shown.map((id) => {
    const commit = repo.commits[id];
    const names = Object.keys(repo.branches).filter((b) => repo.branches[b] === id);
    const here = names.includes(repo.head);
    const colour = LANES[laneOf(commit.branch) % LANES.length];
    const label = names.length
      ? `<tspan dx="12" style="fill:var(--glow);font-size:20px">${names.map((b) => (b === repo.head ? `◀ ${escapeHtml(b)}` : escapeHtml(b))).join(', ')}</tspan>`
      : '';
    return `${here ? `<circle cx="${x(id)}" cy="${y(id)}" r="22" fill="${colour}" opacity=".3" class="pulse"/>` : ''}<circle cx="${x(id)}" cy="${y(id)}" r="13" fill="${colour}"/><text x="${textX}" y="${y(id) + 8}" style="font-size:23px">${shorten(commit.message, names.length > 2 ? 14 : names.length ? (wideScreen.matches ? 24 : 21) : 34)}${label}</text>`;
  });

  // While the history is short, the tower clock fills the empty space above it.
  const clock = wideScreen.matches && shown.length < 7 ? clockFace(width / 2, 235, 92) : '';

  const now = state.desk.read();
  const staged = changedFiles(headFiles(repo), repo.staged);
  const changed = Object.keys(now).filter(
    (name) => now[name] !== repo.staged[name] || repo.merging?.conflicts.includes(name),
  );
  return frame(
    `<rect x="-900" y="-900" width="2800" height="1010" fill="var(--bg)"/>${cards('changed', changed, 44, 'var(--soft)')}${cards('ready to save', staged, 90, 'var(--glow)')}${clock}${lines.join('')}${dots.join('')}`,
  );
}

export function poster(lit: (n: number) => boolean, viewBox = '0 0 1100 460') {
  const windows = [1, 2, 3, 4].map(
    (n) =>
      `<rect x="743" y="${402 - n * 30}" width="34" height="20" rx="10" fill="var(--${lit(n) ? 'glow' : 'bg'})"/>`,
  );
  const roofs = [...Array(9)].map((_, i) => {
    const left = 380 + i * 84;
    const top = 330 + ((i * 53) % 50);
    return `<path d="M${left} 460V${top}l42-30 42 30v${460 - top}z" fill="var(--${i % 2 ? 'deep' : 'mid'})"/><rect x="${left + 32}" y="${top + 24}" width="18" height="24" fill="var(--soft)" opacity="${i % 3 ? 0.25 : 0.9}"/>`;
  });
  // Two copies, one above the other, so that the rain never runs out.
  const drops = [...Array(40)]
    .map((_, i) => `M${(i * 149) % 1260} ${(i * 71) % 430}l-10 30`)
    .join('');
  const rain = `<g class="rain"><path d="${drops}" stroke="var(--soft)" stroke-width="2.5" opacity=".55"/><path d="${drops}" transform="translate(153 -460)" stroke="var(--soft)" stroke-width="2.5" opacity=".55"/></g>`;
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice"><rect width="1100" height="460" fill="var(--deep)"/>
    <circle cx="930" cy="104" r="58" fill="var(--soft)"/><path d="M930 46a58 58 0 0 1 0 116q26-58 0-116z" fill="var(--lit)"/>
    ${rain}
    ${roofs.join('')}
    <path d="M694 460V150h132v310z" fill="var(--lit)"/><path d="M782 150h44v310h-44z" fill="var(--mid)"/><path d="M682 152l78-120 78 120z" fill="var(--mid)"/><path d="M760 32l78 120h-46z" fill="var(--bg)" opacity=".4"/>
    ${clockFace(760, 214, 48)}${lit(5) ? '<circle cx="760" cy="214" r="62" fill="none" stroke="var(--glow)" stroke-width="7"/>' : ''}${windows.join('')}
    <path d="M0 440q300-16 600-4t500-8v40H0z" fill="var(--bg)"/>
    <g transform="translate(628 372)"><path d="M0 70l8-52h28l8 52z" fill="var(--bg)"/><circle cx="22" cy="6" r="13" fill="var(--soft)"/><path d="M2-2h40l-7-6-3-10H12L9-8z" fill="var(--bg)"/></g></svg>`;
}
