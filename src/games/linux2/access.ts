/**
 * Real Linux permissions: an owner, a group, and three times "read, write, run".
 *
 * `mode` is a number like 0o640. Each digit is one kind of person, and in each digit read counts
 * for 4, write for 2 and run for 1.
 */
import { fail, find } from '../../engine/shell';
import { state } from '../../engine/state';

export interface Entry {
  t: string;
  own: string;
  group: string;
  mode: number;
  readonly r: boolean;
  readonly w: boolean;
  readonly x: boolean;
}

export const groupsOf = (user: string): string[] => state.people?.[user] || [user];

/** May this person do it? Linux looks at one digit only: the first one that fits you. */
export function may(user: string, what: 4 | 2 | 1, { own, group, mode }: Entry): boolean {
  // Root may read and write anything, but only runs what somebody has marked as runnable.
  if (user === 'root') return what !== 1 || (mode & 0o111) > 0;
  const digit =
    user === own ? mode >> 6 : groupsOf(user).includes(group) ? (mode >> 3) & 7 : mode & 7;
  return (digit & what) > 0;
}

/** Makes a file. The shared terminal asks for r, w and x, and gets the answer for this user. */
export const entry = (t: string, mode: number, own = 'you', group = own): Entry => ({
  t,
  own,
  group,
  mode,
  get r() {
    return may(state.user, 4, this);
  },
  get w() {
    return may(state.user, 2, this);
  },
  get x() {
    return may(state.user, 1, this);
  },
});

/** 0o640 becomes 'rw-r-----'. */
export const letters = (mode: number) =>
  [6, 3, 0]
    .map((shift) => {
      const digit = (mode >> shift) & 7;
      return (digit & 4 ? 'r' : '-') + (digit & 2 ? 'w' : '-') + (digit & 1 ? 'x' : '-');
    })
    .join('');

/** Works out the new mode for things like 640, +x, o-w, u=rw,g=r. Returns null if it makes no sense. */
export function changeMode(mode: number, change: string): number | null {
  if (/^0?[0-7]{3}$/.test(change)) return parseInt(change, 8);
  for (const part of change.split(',')) {
    const m = part.match(/^([ugoa]*)([-+=])([rwx]*)$/);
    if (!m || (!m[3] && m[2] !== '=')) return null;
    const who = !m[1] || m[1].includes('a') ? 'ugo' : m[1];
    let bits = (m[3].includes('r') ? 4 : 0) + (m[3].includes('w') ? 2 : 0);
    bits += m[3].includes('x') ? 1 : 0;
    for (const [letter, shift] of [
      ['u', 6],
      ['g', 3],
      ['o', 0],
    ] as const) {
      if (!who.includes(letter)) continue;
      // Like the real chmod, "+w" without a letter leaves group and others alone (the umask, 022).
      const some = !m[1] && letter !== 'u' ? bits & ~2 : bits;
      if (m[2] === '+') mode |= some << shift;
      else if (m[2] === '-') mode &= ~(some << shift);
      else mode = (mode & ~(7 << shift)) | (some << shift);
    }
  }
  return mode;
}

/** Finds a file for a command, or stops with a clear error. */
export function fileFor(command: string, path: string): Entry {
  const found = find(path);
  if (found.err)
    fail(
      `${command}: cannot access '${path}': ${found.err}`,
      'Check the name with <code>ls</code>.',
    );
  if (found.n.d) fail(`${command}: '${path}' is a folder`, 'Name a file.');
  return found.n;
}
