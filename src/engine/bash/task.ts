/** Small helpers that keep the chapters of the bash games short. */
import type { Task } from '../../types';
import { state } from '../state';
import { look, type Node } from './files';
import type { Attempt } from './index';
import { call, freshSteps, type Io } from './run';

/** The file or folder, or nothing. */
export const at = (path: string): Node | undefined => look(path).node;
/** What is in a file. */
export const inside = (path: string): string => at(path)?.t || '';
export const isDir = (path: string) => !!at(path)?.d;
export const names = (path: string): string[] => Object.keys(at(path)?.d || {});

type Check = (a: Attempt) => boolean | string | undefined;
/**
 * One thing to do. Most checks look at what happened on the computer and not at what was typed,
 * so every way that works in real life works here.
 */
export const task = (
  goal: string,
  hint: string,
  learn: string | string[],
  check: Check,
  onPass: () => void,
  more: Partial<Task> = {},
): Task => ({ goal, hint, learn, check, onPass, ...more });
/** A hint with more than one line to type. */
export const lines = (...codes: string[]) => ({
  hintText: () =>
    codes
      .map((code) => `<code>${code.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`)
      .join(', then '),
});
/** Ended well, and used this command somewhere on the line. */
export const used = (a: Attempt, ...tools: string[]) =>
  a.ok && tools.every((name) => new RegExp(`(^|[|;&(\\s])${name}(\\s|$)`).test(a.raw));
export const here = () => '/' + state.cwd.join('/');

/** Runs a script of the player without showing anything, to see if it does the right thing. */
export function tryScript(path: string, ...args: string[]): { out: string; code: number } {
  let out = '';
  const io: Io = {
    in: { text: '', at: 0 },
    screen: false,
    out: (more) => (out += more),
    err: (more) => (out += more),
  };
  const before = { code: state.code, read: state.read, tips: state.tips, wrote: state.wrote };
  freshSteps();
  try {
    return { code: call(['bash', path, ...args], io), out: out.trim() };
  } catch {
    // It never ends, or it asked for something that is only there on a screen.
    return { code: 1, out };
  } finally {
    Object.assign(state, before, { tips: before.tips });
  }
}
