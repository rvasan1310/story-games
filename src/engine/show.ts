/**
 * Shows what a command does, in a small panel over the picture.
 *
 * runShell() calls showCommand() after every command, in games that have `showsCommands: true`.
 * Each command has one drawing below. A command without a drawing shows nothing.
 */
import { byId, calmMotion, escapeHtml } from './dom';
import { state } from './state';

/** What happened: the command, where the player was, and the events that it sent to the story. */
export interface Shown {
  name: string;
  args: string[];
  from: string[];
  events: [string, any][];
}

const fileIcon = (inside = '') =>
  `<svg viewBox="0 0 40 48"><path d="M4 2h22l10 10v34H4z" fill="var(--ink)"/><path d="M26 2l10 10H26z" fill="var(--soft)"/>${inside}</svg>`;
const folderIcon =
  '<svg class="folder" viewBox="0 0 64 52"><path d="M2 6h22l6 7h32v37H2z" fill="var(--lit)"/><path class="lid" d="M2 50l7-28h54l-5 28z" fill="var(--glow)"/></svg>';
const lines = '<path d="M10 18h20M10 25h20M10 32h14" stroke="var(--mid)" stroke-width="3"/>';
const last = (path: string[]) => (path.length > 1 ? path[path.length - 1] : '~');
const b = (text: string) => `<b>${escapeHtml(text)}</b>`;

/** Every drawing gives back [what it says, what it looks like], or nothing. */
type Drawing = [says: string, picture: string] | undefined;

const drawings: Record<string, (shown: Shown, data: any) => Drawing> = {
  ls(_, { names, parts, fl }) {
    if (!parts) return;
    const visible: string[] = names.filter((name: string) => fl.includes('a') || name[0] !== '.');
    const cards = visible.slice(0, 6).map((name, i) => {
      const hidden = name[0] === '.';
      return `<span class="card ${hidden ? 'secret' : ''}" style="--i:${i}">${parts.folders.includes(name) ? folderIcon : fileIcon(lines)}${escapeHtml(name)}</span>`;
    });
    if (visible.length > 6)
      cards.push(`<span class="card" style="--i:6">+${visible.length - 6}</span>`);
    const secret = visible.some((name) => name[0] === '.');
    return [
      `Opens ${b(last(parts.path))} and shows what is inside${secret ? ', <b>even the hidden files</b>' : ''}.`,
      `<div class="row">${folderIcon}<div class="cards">${cards.join('') || 'nothing'}</div></div>`,
    ];
  },

  cat(_, { file, r }) {
    const text = r.n.t.split('\n').filter((line: string) => line.trim());
    const page = text
      .slice(0, 5)
      .map((line: string, i: number) => `<i style="--i:${i}">${escapeHtml(line)}</i>`);
    return [
      `Opens ${b(file)} and shows every line.`,
      `<div class="row">${fileIcon(lines)}<div class="page">${page.join('')}</div></div>`,
    ];
  },

  grep({ args }, { hits, all }) {
    const word = args.find((arg) => arg[0] !== '-') || '';
    // A few lines from the file, always with the ones that match, in the right order.
    const wanted = new Set<number>();
    all.forEach(
      (line: string, i: number) => hits.includes(line) && wanted.size < 3 && wanted.add(i),
    );
    const first = wanted.size ? Math.min(...wanted) : 0;
    for (let i = Math.max(0, first - 2); wanted.size < 6 && i < all.length; i++) wanted.add(i);
    const page = [...wanted]
      .sort((x, y) => x - y)
      .map((i) => {
        // Long lines start close to the word, so that it is always in sight.
        const at = all[i].indexOf(word);
        const line = escapeHtml(at > 16 ? '…' + all[i].slice(at - 12) : all[i]);
        return hits.includes(all[i])
          ? `<i class="hit">${line.split(escapeHtml(word)).join(b(word))}</i>`
          : `<i class="miss">${line}</i>`;
      });
    return [
      `Reads ${all.length} lines, and keeps only the ${hits.length === 1 ? 'one' : hits.length} with ${b(word)}.`,
      `<div class="page wide">${page.join('')}</div>`,
    ];
  },

  cd({ from }, { rooms }) {
    const to: string[] = state.cwd;
    if (from.join('/') === to.join('/')) return;
    const top = (from.length > to.length ? from : to).slice(0, -1);
    const name = (path: string[]) => (path.length === top.length ? '' : path[top.length]);
    const node = (id: string, label: string) =>
      `<span class="node ${name(to) === id ? 'here' : ''}" data-at="${escapeHtml(id)}">${escapeHtml(label)}</span>`;
    const deeper = to.length > from.length || name(to) !== '';
    return [
      deeper
        ? `Moves you into ${b(last(to))}.`
        : `Moves you up one level, out of ${b(last(from))}.`,
      `<div class="map" data-from="${escapeHtml(name(from))}" data-to="${escapeHtml(name(to))}">${node('', last(top) === '~' ? '~ (the top)' : last(top))}<div class="rooms">${rooms(
        top,
      )
        .map((room: string) => node(room, room))
        .join('')}</div><u></u></div>`,
    ];
  },

  chmod(_, { file, was, now }) {
    const letters = [1, 2, 3].map(
      (i) => `<span class="${was[i] === now[i] ? '' : 'new'}">${now[i]}</span>`,
    );
    const open = now[3] === 'x';
    return [
      was[3] !== now[3]
        ? `${b(file)} ${open ? 'is allowed to run now' : 'is not allowed to run any more'}: ${was.slice(1, 4)} is now ${b(now.slice(1, 4))}.`
        : `Changes what you may do with ${b(file)}.`,
      `<div class="row">${fileIcon(lock(open))}<div class="letters">${letters.join('')}</div><small>read, write, run</small></div>`,
    ];
  },

  run(_, { file, n }) {
    const page = String(n.t)
      .split('\n')
      .slice(0, 4)
      .map((line, i) => `<i style="--i:${i}">${escapeHtml(line)}</i>`);
    return [
      `Runs ${b(file)}: it does every line in the file, from top to bottom.`,
      `<div class="row"><svg class="gear" viewBox="-24 -24 48 48"><g fill="var(--glow)">${[0, 45, 90, 135].map((turn) => `<rect x="-5" y="-22" width="10" height="44" rx="3" transform="rotate(${turn})"/>`).join('')}<circle r="15"/></g><circle r="6" fill="var(--bg)"/></svg><div class="page steps">${page.join('')}</div></div>`,
    ];
  },

  norun(_, { file, n }) {
    return [
      `${b(file)} is not allowed to run. Its last letter is a dash, and it needs an ${b('x')}.`,
      `<div class="row shake">${fileIcon(lock(false))}<div class="letters"><span>${n.r === false ? '-' : 'r'}</span><span>${n.w === false ? '-' : 'w'}</span><span class="bad">-</span></div><small>read, write, run</small></div>`,
    ];
  },
};

const lock = (open: boolean) =>
  `<g class="lock ${open ? 'open' : ''}"><path d="M14 28v-5a6 6 0 0 1 12 0v5" fill="none" stroke="var(--mid)" stroke-width="3"/><rect x="11" y="27" width="18" height="13" rx="2" fill="var(--mid)"/></g>`;

/** Which event belongs to which drawing. The first one that happened is drawn. */
const drawingFor: Record<string, string> = {
  ls: 'ls',
  grep: 'grep',
  cd: 'cd',
  chmod: 'chmod',
  run: 'run',
  norun: 'norun',
};

export function showCommand(shown: Shown) {
  const { name, events } = shown;
  const [event, data] =
    events.find(([key]) => drawingFor[key]) ||
    (name === 'cat' && events.find(([key]) => key === 'read')) ||
    [];
  if (!event) return;
  const drawing = drawings[event === 'read' ? 'cat' : drawingFor[event]](shown, data);
  if (!drawing) return;
  leaving?.cancel();
  byId('show').innerHTML = `<p>${drawing[0]}</p>${drawing[1]}`;
  byId('show').hidden = false;
  walk();
}

/** The fade-out that is running now, if there is one. */
let leaving: Animation | undefined;

export function hideCommand() {
  const panel = byId('show') as HTMLElement;
  const clear = () => {
    panel.hidden = true;
    panel.innerHTML = '';
  };
  leaving?.cancel();
  if (calmMotion.matches || !panel.offsetWidth) return clear();
  leaving = panel.animate(
    { opacity: [1, 0], transform: ['none', 'translateY(12px)'] },
    { duration: 200, easing: 'ease-in' },
  );
  leaving.onfinish = clear;
}

/** Moves the dot on the map: from one room, up to the hallway, and into the next one. */
function walk() {
  const map = byId('show').querySelector('.map') as HTMLElement | null;
  if (!map) return;
  const { from, to } = map.dataset;
  const spot = (id: string) => {
    const node = [...map.querySelectorAll<HTMLElement>('.node')].find((n) => n.dataset.at === id);
    return node && `translate(${node.offsetLeft + node.offsetWidth / 2}px, ${node.offsetTop}px)`;
  };
  const stops = [...new Set([from, '', to])].map(spot).filter(Boolean) as string[];
  const dot = map.querySelector('u') as HTMLElement;
  dot.style.transform = spot(to) || '';
  if (!calmMotion.matches)
    dot.animate(
      stops.map((transform) => ({ transform })),
      { duration: 550 * stops.length, delay: 250, fill: 'backwards', easing: 'ease-in-out' },
    );
}
