/** The files of the bash games. A folder is { d: { name: node } }, and a file is { t: 'text' }. */
import { state } from '../state';

export interface Node {
  d?: Record<string, Node>;
  t?: string;
  /** Who it belongs to. */
  own: string;
  group: string;
  /** Three octal digits, such as 0o644. */
  mode: number;
  /** When it was changed, in minutes since the start of the story's year. */
  time: number;
  /** Where a link points to. */
  link?: string;
  /** For big files, so that nobody has to write four gigabytes of text. */
  size?: number;
  /** What is inside an archive: names with a / between folders. */
  pack?: { kind: 'tar' | 'zip' | 'gz'; files: [string, Node][] };
  /** Only for .git: everything that Git remembers about the folder around it. */
  repo?: any;
  /** A program that is written in TypeScript, and not in bash. */
  program?: string;
}
type Extra = Partial<Omit<Node, 'd' | 't'>>;

const user = () => state.user || 'you';
export const text = (t: string, extra: Extra = {}): Node => ({
  t,
  own: 'you',
  group: extra.own || 'you',
  mode: 0o644,
  time: 0,
  ...extra,
});
export const dir = (d: Record<string, Node>, extra: Extra = {}): Node => ({
  d,
  own: 'you',
  group: extra.own || 'you',
  mode: 0o755,
  time: 0,
  ...extra,
});
export const newNode = (extra: Partial<Node>): Node => ({
  own: user(),
  group: user(),
  mode: extra.d ? 0o755 : 0o644,
  time: state.now || 0,
  ...extra,
});
export const copyNode = (node: Node): Node => ({
  ...node,
  ...(node.d && {
    d: Object.fromEntries(Object.entries(node.d).map(([name, child]) => [name, copyNode(child)])),
  }),
});

/** May this person read (4), write (2) or run (1) it? */
export function may(node: Node, bit: number, who = user()): boolean {
  if (who === 'root') return bit !== 1 || !!node.d || (node.mode & 0o111) > 0;
  const digit =
    node.own === who
      ? node.mode >> 6
      : (state.groups?.[node.group] || [node.group]).includes(who)
        ? node.mode >> 3
        : node.mode;
  return !!(digit & bit);
}

export const split = (path: string): string[] => {
  const parts = path[0] === '/' ? [] : [...state.cwd];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return parts;
};
export const show = (parts: string[]) => '/' + parts.join('/');

export type Found =
  | { node: Node; parts: string[]; err?: undefined }
  | { err: string; node?: undefined; parts?: string[] };

/** Follows a path. With `follow: false`, a link at the end stays a link. */
export function look(path: string, follow = true, depth = 0): Found {
  if (path === '') return { err: 'No such file or directory' };
  let node: Node = state.root;
  let done: string[] = [];
  const parts = split(path);
  for (let i = 0; i < parts.length; i++) {
    if (!node.d) return { err: 'Not a directory' };
    if (!may(node, 1)) return { err: 'Permission denied' };
    const next: Node | undefined = Object.hasOwn(node.d, parts[i]) ? node.d[parts[i]] : undefined;
    if (!next) return { err: 'No such file or directory' };
    if (next.link && (follow || i < parts.length - 1)) {
      if (depth > 8) return { err: 'Too many levels of symbolic links' };
      const target = next.link[0] === '/' ? next.link : show([...done, next.link]);
      return look([target, ...parts.slice(i + 1)].join('/'), follow, depth + 1);
    }
    node = next;
    done = [...done, parts[i]];
  }
  if (/.\/$/.test(path) && !node.d) return { err: 'Not a directory' };
  return { node, parts: done };
}
/** The folder that something is in, or would be in. */
export function above(path: string): { dir: Node; name: string; err?: string } {
  const parts = split(path);
  const name = parts.pop() || '';
  const found = look(show(parts));
  if (found.err !== undefined) return { dir: null!, name, err: found.err };
  if (!found.node.d) return { dir: null!, name, err: 'Not a directory' };
  return { dir: found.node, name };
}
/** Writes a file. Gives back what went wrong, or nothing. */
export function write(path: string, words: string, add = false): string | undefined {
  const found = look(path);
  if (found.err === undefined) {
    const { node } = found;
    if (node.d) return 'Is a directory';
    if (!may(node, 2)) return 'Permission denied';
    node.t = add ? (node.t || '') + words : words;
    node.time = state.now;
    delete node.pack;
    if (!add) delete node.size;
    else if (node.size) node.size += words.length;
    return;
  }
  const { dir: folder, name, err } = above(path);
  if (err) return err;
  if (/\/$/.test(path)) return 'Is a directory';
  if (!may(folder, 2)) return 'Permission denied';
  folder.d![name] = newNode({ t: words });
}
export const sizeOf = (node: Node): number =>
  node.size ?? (node.d ? 4096 : new TextEncoder().encode(node.t || '').length);
export const totalSize = (node: Node): number =>
  sizeOf(node) + Object.values(node.d || {}).reduce((sum, child) => sum + totalSize(child), 0);

/** 4300 is 4.2K, the way ls -h and du -h write it. */
export function human(bytes: number): string {
  if (bytes < 1024) return String(bytes);
  let size = bytes;
  let unit = -1;
  while (size >= 1024 && unit < 4) {
    size /= 1024;
    unit++;
  }
  const up = size < 10 ? Math.ceil(size * 10) / 10 : Math.ceil(size);
  return (up < 10 ? up.toFixed(1) : String(Math.round(up))) + 'KMGTP'[unit];
}

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
/** The story's clock. `time` is in minutes since New Year. */
export function when(time: number) {
  const date = new Date(Date.UTC(state.year || 2027, 0, 1) + time * 60000);
  const two = (n: number) => String(n).padStart(2, '0');
  return {
    year: String(date.getUTCFullYear()),
    month: two(date.getUTCMonth() + 1),
    monthName: MONTHS[date.getUTCMonth()],
    day: two(date.getUTCDate()),
    dayName: DAYS[date.getUTCDay()],
    hour: two(date.getUTCHours()),
    minute: two(date.getUTCMinutes()),
  };
}
/** The story's clock, the other way around: at(4, 12, 9, 30) is 12 April, 09:30. */
export const at = (month: number, day: number, hour = 9, minute = 0, year = 2027) =>
  (Date.UTC(year, month - 1, day, hour, minute) - Date.UTC(year, 0, 1)) / 60000;

export const letters = (node: Node) =>
  (node.link ? 'l' : node.d ? 'd' : '-') +
  (node.link
    ? 'rwxrwxrwx'
    : [6, 3, 0]
        .map((shift) =>
          ['r', 'w', 'x']
            .map((letter, i) => ((node.mode >> shift) & (4 >> i) ? letter : '-'))
            .join(''),
        )
        .join(''));

/** *.txt as a pattern for JavaScript. */
export function globPattern(pattern: string, end = '$'): RegExp {
  let source = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*') source += '.*';
    else if (c === '?') source += '.';
    else if (c === '\\') source += '\\' + (pattern[++i] || '\\');
    else if (c === '[' && pattern.indexOf(']', i + 2) > 0) {
      const close = pattern.indexOf(']', i + 2);
      source +=
        '[' +
        pattern
          .slice(i + 1, close)
          .replace(/^!/, '^')
          .replace(/\\/g, '\\\\') +
        ']';
      i = close;
    } else source += c.replace(/[.+^${}()|[\]\\/]/g, '\\$&');
  }
  return new RegExp('^' + source + end, 's');
}
/** Every path that fits, in order. Files with a dot in front only fit if the pattern has one, too. */
export function glob(pattern: string): string[] {
  const absolute = pattern[0] === '/';
  let paths = [absolute ? '/' : ''];
  const parts = pattern.split('/').filter(Boolean);
  parts.forEach((part, i) => {
    paths = paths.flatMap((base) => {
      const join = (name: string) => base + name + (i < parts.length - 1 ? '/' : '');
      if (!/[*?[]/.test(part)) {
        const plain = part.replace(/\\(.)/g, '$1');
        return look((base || './') + plain).err === undefined ? [join(plain)] : [];
      }
      const folder = look(base || '.');
      if (folder.err !== undefined || !folder.node.d || !may(folder.node, 4)) return [];
      const fits = globPattern(part);
      return Object.keys(folder.node.d)
        .sort(byName)
        .filter((name) => (name[0] !== '.' || part[0] === '.') && fits.test(name))
        .filter((name) => i === parts.length - 1 || !!look(base + name).node?.d)
        .map(join);
    });
  });
  return paths;
}
export const byName = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
