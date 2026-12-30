/**
 * Shows what a command does, in a small panel over the picture.
 *
 * runShell() calls showCommand() after every command, in games that have `showsCommands: true`.
 * Each command has one drawing below. A command without a drawing shows nothing.
 */
import { byId, calmMotion, escapeHtml, wideScreen } from './dom';
import type { Draw, Shown } from '../types';
import { game, state } from './state';

export const fileIcon = (inside = '') =>
  `<svg viewBox="0 0 40 48"><path d="M4 2h22l10 10v34H4z" fill="var(--ink)"/><path d="M26 2l10 10H26z" fill="var(--soft)"/>${inside}</svg>`;
const folderIcon =
  '<svg class="folder" viewBox="0 0 64 52"><path d="M2 6h22l6 7h32v37H2z" fill="var(--lit)"/><path class="lid" d="M2 50l7-28h54l-5 28z" fill="var(--glow)"/></svg>';
export const lines = '<path d="M10 18h20M10 25h20M10 32h14" stroke="var(--mid)" stroke-width="3"/>';
export const arrow =
  '<svg class="arrow" viewBox="0 0 34 24"><path d="M3 12h26M20 4l9 8-9 8" fill="none" stroke="var(--glow)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const glass =
  '<svg class="glass" viewBox="0 0 48 48"><circle cx="20" cy="20" r="14" fill="none" stroke="var(--glow)" stroke-width="5"/><path d="M31 31l12 12" stroke="var(--glow)" stroke-width="7" stroke-linecap="round"/></svg>';
const person =
  '<svg viewBox="0 0 24 28"><circle cx="12" cy="8" r="7" fill="var(--glow)"/><path d="M0 28q2-12 12-12t12 12z" fill="var(--glow)"/></svg>';
const last = (path: string[]) => (path.length > 1 ? path[path.length - 1] : '~');
export const b = (text: string) => `<b>${escapeHtml(text)}</b>`;

/** One drawing for each kind of event. A game can add its own, see `drawings` in types.ts. */
const drawings: Record<string, Draw> = {
  ls(_, { names, parts, fl, about }) {
    if (!parts) return;
    const visible: string[] = names.filter((name: string) => fl.includes('a') || name[0] !== '.');
    const cards = visible.slice(0, 6).map((name, i) => {
      const hidden = name[0] === '.';
      return `<span class="card ${hidden ? 'secret' : ''}" style="--i:${i}">${parts.folders.includes(name) ? folderIcon : fileIcon(lines)}${escapeHtml(name)}${fl.includes('l') ? `<small>${escapeHtml(about(name))}</small>` : ''}</span>`;
    });
    if (visible.length > 6)
      cards.push(`<span class="card" style="--i:6">+${visible.length - 6}</span>`);
    const secret = visible.some((name) => name[0] === '.');
    return [
      `Opens ${b(last(parts.path))} and shows what is inside${secret ? ', <b>even the hidden files</b>' : ''}${fl.includes('l') ? ', with <b>what you may do</b> and <b>who owns it</b>' : ''}.`,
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
        ? `${b(file)} ${open ? 'is allowed to run now' : 'is not allowed to run any more'}: <nobr>${was.slice(1, 4)}</nobr> is now <nobr>${b(now.slice(1, 4))}</nobr>.`
        : was[1] !== now[1]
          ? `You are ${now[1] === 'r' ? '' : 'not '}allowed to read ${b(file)} now: <nobr>${was.slice(1, 4)}</nobr> is now <nobr>${b(now.slice(1, 4))}</nobr>.`
          : `Changes what you may do with ${b(file)}.`,
      `<div class="row">${fileIcon(was[3] === now[3] ? lines : lock(open))}<div class="letters">${letters.join('')}</div><small>read, write, run</small></div>`,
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

  part({ name, args }, { all, n, end }) {
    const shown = end ? all.slice(-n) : all.slice(0, n);
    const rest = all.length - shown.length;
    const page = shown
      .slice(end ? -4 : 0, end ? undefined : 4)
      .map((line: string) => `<i class="hit">${escapeHtml(line) || ' '}</i>`);
    const others = rest
      ? `<i class="miss">${escapeHtml(end ? all[rest - 1] : all[shown.length]) || ' '}</i>`
      : '';
    const file = args.find((arg) => !/^-?\d*n?\d*$/.test(arg));
    return [
      rest
        ? `Skips ${rest} line${rest === 1 ? '' : 's'}${file ? ` of ${b(file)}` : ''}, and shows only the ${b(`${end ? 'last' : 'first'} ${shown.length}`)}.`
        : `${b(name)} shows ${end ? 'the last' : 'the first'} ${n} lines. This file is shorter, so you see all of it.`,
      `<div class="page wide">${end ? others + page.join('') : page.join('') + others}</div>`,
    ];
  },

  find(_, { got, at, pat }) {
    const cards = got
      .slice(0, 5)
      .map(
        (path: string, i: number) =>
          `<span class="card" style="--i:${i}">${fileIcon(lines)}${escapeHtml(path)}</span>`,
      );
    if (got.length > 5) cards.push(`<span class="card" style="--i:5">+${got.length - 5}</span>`);
    return [
      `Walks through ${b(at === '.' ? 'this folder' : at)} and every folder inside it${pat === '*' ? '' : `, looking for ${b(pat)}`}. It found ${b(String(got.length))}.`,
      `<div class="row">${glass}<div class="cards">${cards.join('') || 'nothing'}</div></div>`,
    ];
  },

  who(_, { people }) {
    return [
      `Shows everybody who is using this computer right now: ${b(String(people.length))}.`,
      `<div class="cards">${people
        .map((line: string, i: number) => {
          const [user, ...where] = line.split(/\s+/);
          return `<span class="card" style="--i:${i}">${person}${escapeHtml(user)}<small>${escapeHtml(where.join(' '))}</small></span>`;
        })
        .join('')}</div>`,
    ];
  },

  ps(_, { all, programs }) {
    return [
      all
        ? `Shows <b>every</b> program that is running, with its number and who started it.`
        : `Shows only <b>your own</b> programs. Add ${b('aux')} to see everybody's.`,
      `<div class="cards">${programs
        .slice(0, 7)
        .map(
          ([user, pid, command]: [string, number, string], i: number) =>
            `<span class="card" style="--i:${i}"><b>${pid}</b> ${escapeHtml(command)}<small>${escapeHtml(user)}</small></span>`,
        )
        .join('')}</div>`,
    ];
  },

  kill(_, { pid, program, left }) {
    const others = left
      .filter(([user]: [string]) => user === state.user)
      .slice(0, 3)
      .map(
        ([, id, command]: [string, number, string]) =>
          `<span class="node"><b>${id}</b> ${escapeHtml(command)}</span>`,
      );
    return [
      `Stops program ${b(String(pid))}. The others keep running.`,
      `<div class="cards"><span class="node stopped"><b>${pid}</b> ${escapeHtml(program)}</span>${others.join('')}</div>`,
    ];
  },

  write(_, { file, n, op, kept, gone }) {
    const text = String(n.t).split('\n');
    const page = text
      .map((line, i) => `<i class="${i < kept ? '' : 'hit'}">${escapeHtml(line) || ' '}</i>`)
      .slice(-5);
    return [
      op === '>>'
        ? `${b('>>')} adds the text to the end of ${b(file)}. What was there stays.`
        : `${b('>')} puts the text into ${b(file)}${gone ? ', and <b>throws away</b> what was there before' : ' instead of on your screen'}.`,
      `<div class="row">${fileIcon(lines)}<div class="page">${page.join('')}</div></div>`,
    ];
  },

  put(_, { old, name, moved, where, s }) {
    const from = last(s.parts.slice(0, -1));
    const to = last(where[where.length - 1] === name ? where.slice(0, -1) : where);
    const sameRoom = from === to;
    const box = (room: string, file: string, how: string) =>
      `<div class="room"><small>${escapeHtml(room)}</small><span class="node ${how}">${escapeHtml(file)}</span></div>`;
    return [
      sameRoom && moved
        ? `Gives ${b(old)} a new name: ${b(name)}.`
        : moved
          ? `Moves ${b(old)} to ${b(to)}${old === name ? '' : `, and calls it ${b(name)}`}. It is not in ${b(from)} any more.`
          : `Copies ${b(old)} to ${b(to)}. The first one stays where it was.`,
      `<div class="row">${box(from, old, moved ? 'stopped' : '')}${arrow}${box(to, name, 'arrives')}</div>`,
    ];
  },

  pipe(_, { stages }) {
    const count = (text: string) => (text ? text.split('\n').length : 0);
    const end = stages[stages.length - 1].text;
    const result = end ? end.split('\n').slice(0, 3) : [];
    return [
      `The ${b('|')} hands what comes out of one command to the next one.`,
      `<div class="pipe">${stages
        .map(
          ({ words, text }: { words: string[]; text: string }, i: number) =>
            `<span class="node arrives" style="--i:${i}">${escapeHtml(words.join(' '))}</span>${text ? `<small>${count(text)} line${count(text) === 1 ? '' : 's'}</small>` : ''}`,
        )
        .join(
          arrow,
        )}</div>${result.length ? `<div class="page wide">${result.map((line: string) => `<i class="hit">${escapeHtml(line) || ' '}</i>`).join('')}</div>` : ''}`,
    ];
  },
};

export const lock = (open: boolean) =>
  `<g class="lock ${open ? 'open' : ''}"><path d="M14 28v-5a6 6 0 0 1 12 0v5" fill="none" stroke="var(--mid)" stroke-width="3"/><rect x="11" y="27" width="18" height="13" rx="2" fill="var(--mid)"/></g>`;

/** Three boxes for chmod with numbers: [who, number, what it means]. */
export const openLetters = (parts: string[][]) =>
  `<div class="row">${parts
    .map(
      ([who, number, means]) =>
        `<span class="named"><small>${who}</small><span class="letters"><span class="new">${number}</span></span><small>${means}</small></span>`,
    )
    .join('')}</div>`;

export function showCommand(shown: Shown) {
  const all = { ...drawings, ...game.drawings };
  // Usually the first event. But a line with > or | is about that, not about the command in front of it.
  const whole = shown.events.find(([key]) => key === 'pipe' || key === 'write');
  const [key, data] =
    whole ||
    shown.events.find(([event]) => all[event]) ||
    (shown.name === 'cat' && shown.events.find(([event]) => event === 'read')) ||
    [];
  // A command that sends no event can still have a drawing. Its name then starts with a $ sign.
  const own = shown.text !== undefined && all[`$${shown.name}`];
  const event = key === 'read' ? 'cat' : key;
  const drawing = event
    ? all[event]?.(shown, data) || drawings[event]?.(shown, data)
    : own
      ? own(shown, {})
      : undefined;
  if (!drawing) return;
  openPanel(...drawing);
}

/** Shows the panel over the picture: a sentence, and a drawing under it. */
export function openPanel(says: string, picture: string) {
  leaving?.cancel();
  byId('show').innerHTML = `<p>${says}</p>${picture}`;
  byId('show').hidden = false;
  byId('show').onclick = hideCommand;
  clearTimeout(leavesSoon);
  if (game.briefDrawings && !wideScreen.matches) leavesSoon = setTimeout(hideCommand, 7000);
  walk();
}

let leavesSoon: ReturnType<typeof setTimeout> | undefined;
/** The fade-out that is running now, if there is one. */
let leaving: Animation | undefined;

export function hideCommand() {
  clearTimeout(leavesSoon);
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
