/** Comparing texts and folders: patches, the little +++--- summary, and merging three versions. */
import { sha256 } from '../sha256';

/** Every file and its text, at one moment. */
export type Snapshot = Record<string, string>;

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

export const split = (text: string): string[] =>
  text === '' ? [] : text.replace(/\n$/, '').split('\n');
/** The short name that Git gives to the content of a file. */
export const blob = (text: string | undefined) =>
  text === undefined ? '0000000' : sha256('blob' + text).slice(0, 7);

export interface Change {
  name: string;
  /** The old name, if the file only moved. */
  from?: string;
  before?: string;
  after?: string;
}
/** What is different between two folders. A file that moved without a change counts as one. */
export function changesOf(before: Snapshot, after: Snapshot): Change[] {
  const names = [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .sort()
    .filter((name) => before[name] !== after[name]);
  const gone = names.filter((name) => !(name in after));
  const changes: Change[] = [];
  for (const name of names) {
    if (!(name in after)) continue;
    const moved =
      !(name in before) &&
      after[name] !== '' &&
      gone.findIndex((old) => before[old] === after[name]);
    if (typeof moved === 'number' && moved >= 0) {
      const [from] = gone.splice(moved, 1);
      changes.push({ name, from, before: before[from], after: after[name] });
    } else changes.push({ name, before: before[name], after: after[name] });
  }
  gone.forEach((name) => changes.push({ name, before: before[name] }));
  return changes.sort((x, y) => (x.name < y.name ? -1 : 1));
}

const counts = ({ before = '', after = '' }: Change) => {
  const lines = diffLines(before.replace(/\n$/, ''), after.replace(/\n$/, ''));
  return {
    plus: lines.filter((line) => line[0] === '+').length,
    minus: lines.filter((line) => line[0] === '-').length,
  };
};
/** "src/{old.txt => new.txt}": the part that stayed is only there once. */
function renamed(from: string, to: string): string {
  const [a, b] = [from.split('/'), to.split('/')];
  let start = 0;
  while (start < Math.min(a.length, b.length) - 1 && a[start] === b[start]) start++;
  let end = 0;
  while (end < Math.min(a.length, b.length) - start && a.at(-1 - end) === b.at(-1 - end)) end++;
  if (!start && !end) return `${from} => ${to}`;
  const middle = (parts: string[]) => parts.slice(start, parts.length - end).join('/');
  const before = a.slice(0, start).join('/');
  const after = end ? a.slice(-end).join('/') : '';
  return `${before && before + '/'}{${middle(a)} => ${middle(b)}}${after && '/' + after}`;
}
const some = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** " 2 files changed, 3 insertions(+)" */
export function totals(changes: Change[]): string {
  if (!changes.length) return '';
  let [plus, minus] = [0, 0];
  for (const change of changes) {
    const n = counts(change);
    plus += n.plus;
    minus += n.minus;
  }
  const parts = [`${some(changes.length, 'file')} changed`];
  if (plus || !minus) parts.push(`${some(plus, 'insertion')}(+)`);
  if (minus || !plus) parts.push(`${some(minus, 'deletion')}(-)`);
  return ` ${parts.join(', ')}\n`;
}
/** One line for every file, with +++ and ---, and the totals. */
export function stat(changes: Change[]): string {
  if (!changes.length) return '';
  const label = (c: Change) => (c.from ? renamed(c.from, c.name) : c.name);
  const wide = Math.max(...changes.map((c) => label(c).length));
  const all = changes.map((c) => counts(c));
  const most = Math.max(...all.map((n) => n.plus + n.minus));
  const digits = String(most).length;
  const room = 80 - wide - digits - 6;
  const scale = most > room ? room / most : 1;
  const size = (n: number) => (n ? Math.max(1, Math.round(n * scale)) : 0);
  return (
    changes
      .map((c, i) => {
        const { plus, minus } = all[i];
        const bar = '+'.repeat(size(plus)) + '-'.repeat(size(minus));
        return ` ${label(c).padEnd(wide)} | ${String(plus + minus).padStart(digits)}${bar ? ' ' + bar : ''}\n`;
      })
      .join('') + totals(changes)
  );
}
/** " create mode 100644 name", after a commit or a merge. */
export const modes = (changes: Change[]): string =>
  changes
    .map((c) =>
      c.from
        ? ` rename ${renamed(c.from, c.name)} (100%)\n`
        : c.before === undefined
          ? ` create mode ${modeOf(c.after)} ${c.name}\n`
          : c.after === undefined
            ? ` delete mode ${modeOf(c.before)} ${c.name}\n`
            : '',
    )
    .join('');
/** Scripts are allowed to run. Our files do not remember it, so the first line decides. */
export const modeOf = (_text = '') => '100644';

/** The lines around a change, the way every tool in the world shows them. */
export function patch(changes: Change[], context = 3): string {
  return changes
    .map(({ name, from, before, after }) => {
      let out = `diff --git a/${from || name} b/${name}\n`;
      if (from) return out + `similarity index 100%\nrename from ${from}\nrename to ${name}\n`;
      if (before === undefined) out += `new file mode ${modeOf(after)}\n`;
      if (after === undefined) out += `deleted file mode ${modeOf(before)}\n`;
      out += `index ${blob(before)}..${blob(after)}${before !== undefined && after !== undefined ? ' 100644' : ''}\n`;
      if (!before && !after) return out;
      out += `--- ${before === undefined ? '/dev/null' : 'a/' + name}\n+++ ${after === undefined ? '/dev/null' : 'b/' + name}\n`;
      return out + hunks(before || '', after || '', context);
    })
    .join('');
}
function hunks(before: string, after: string, context: number): string {
  const lines = diffLines(before.replace(/\n$/, ''), after.replace(/\n$/, ''));
  const keep = lines.map((_, i) =>
    lines.slice(Math.max(0, i - context), i + context + 1).some((line) => line[0] !== ' '),
  );
  let out = '';
  let [a, b] = [0, 0];
  const seen: string[] = [];
  for (let i = 0; i < lines.length;) {
    if (!keep[i]) {
      seen.push(lines[i].slice(1));
      i++;
      a++;
      b++;
      continue;
    }
    let end = i;
    while (end < lines.length && keep[end]) end++;
    const part = lines.slice(i, end);
    const old = part.filter((line) => line[0] !== '+').length;
    const now = part.filter((line) => line[0] !== '-').length;
    const at = (start: number, n: number) => `${n ? start + 1 : start}${n === 1 ? '' : ',' + n}`;
    // Git shows the last line above that looks like a title.
    const title = seen.findLast((line) => /^[A-Za-z_$]/.test(line));
    out += `@@ -${at(a, old)} +${at(b, now)} @@${title ? ' ' + title.slice(0, 80) : ''}\n`;
    out += part.map((line) => line + '\n').join('');
    for (const line of part) {
      if (line[0] !== '+') {
        a++;
        seen.push(line.slice(1));
      }
      if (line[0] !== '-') b++;
    }
    i = end;
  }
  return out;
}

/* ---------- merging ---------- */

/** For every line of `base`: where the same line is in `other`, or -1. */
export function matches(base: string[], other: string[]): number[] {
  const found = base.map(() => -1);
  let [i, j] = [0, 0];
  for (const line of diffLines(base.join('\n'), other.join('\n'))) {
    if (line[0] === ' ') found[i++] = j++;
    else if (line[0] === '-') i++;
    else j++;
  }
  return found;
}
/**
 * Merges two versions that both began as `base`. Lines that only one side changed are taken from that
 * side. Where both sides changed the same place, the two versions stay there with <<<<<<< around them.
 */
export function merge3(
  baseText: string,
  ourText: string,
  theirText: string,
  ourName: string,
  theirName: string,
): { text: string; conflict: boolean } {
  if (ourText === theirText || theirText === baseText) return { text: ourText, conflict: false };
  if (ourText === baseText) return { text: theirText, conflict: false };
  const [base, ours, theirs] = [baseText, ourText, theirText].map(split);
  const inOurs = matches(base, ours);
  const inTheirs = matches(base, theirs);
  const out: string[] = [];
  let conflict = false;
  let [b, o, t] = [0, 0, 0];
  while (b < base.length || o < ours.length || t < theirs.length) {
    // The next line that all three still have.
    let next = b;
    while (next < base.length && (inOurs[next] < o || inTheirs[next] < t)) next++;
    const [oEnd, tEnd] =
      next < base.length ? [inOurs[next], inTheirs[next]] : [ours.length, theirs.length];
    if (next > b || oEnd > o || tEnd > t) {
      const was = base.slice(b, next).join('\n');
      const mine = ours.slice(o, oEnd);
      const yours = theirs.slice(t, tEnd);
      if (
        mine.join('\n') === yours.join('\n') ||
        (yours.join('\n') === was && yours.length === next - b)
      )
        out.push(...mine);
      else if (mine.join('\n') === was && mine.length === next - b) out.push(...yours);
      else {
        conflict = true;
        const end: string[] = [];
        while (mine.length && yours.length && mine[0] === yours[0])
          out.push((yours.shift(), mine.shift()!));
        while (mine.length && yours.length && mine.at(-1) === yours.at(-1))
          end.unshift((yours.pop(), mine.pop()!));
        out.push(
          `<<<<<<< ${ourName}`,
          ...mine,
          '=======',
          ...yours,
          `>>>>>>> ${theirName}`,
          ...end,
        );
      }
    }
    if (next < base.length) out.push(base[next]);
    [b, o, t] = [next + 1, oEnd + 1, tEnd + 1];
    if (next >= base.length) break;
  }
  return { text: out.length ? out.join('\n') + '\n' : '', conflict };
}
