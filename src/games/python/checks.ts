/** Ways to check the player's code. Every one gives back '' or true when it is right. */
import { escapeHtml } from '../../engine/text';
import { showValue } from './values';

export const code = (text: string) => `<code>${escapeHtml(text)}</code>`;
const same = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
const inOneLine = (text: string) => escapeHtml(text.trim().slice(0, 90)).replace(/\n/g, ', ');

/** Tries a line after the player's program, and says what is wrong if it does not give `want`. */
export function gives(r: any, line: string, want: any, before = ''): string {
  const got = r.ask(line, before);
  const after = before ? ` after ${code(before.replace(/\n/g, '; '))}` : '';
  if (got.err) return `${code(line)}${after} stops with an error: ${escapeHtml(got.err)}`;
  if (same(got.v, want)) return '';
  const printed = got.v === null && got.out ? ' You printed it. Use <code>return</code>.' : '';
  const value = want === null ? 'nothing' : code(showValue(want));
  return `${code(line)}${after} should be ${value}, but it is ${got.v === null ? 'nothing' : code(showValue(got.v))}.${printed}`;
}

/** Does this variable have the right value? */
export function holds(r: any, name: string, want: any): string {
  const got = r.v(name);
  if (got === undefined) return `There is no ${code(name)} yet.`;
  return same(got, want)
    ? ''
    : `${code(name)} should be ${code(showValue(want))}, but it is ${code(showValue(got))}.`;
}

/** Did the program print exactly this? */
export const prints = (r: any, want: string): string =>
  r.out.trim() === want.trim()
    ? ''
    : `It should print <b>${inOneLine(want)}</b>, but it printed <b>${inOneLine(r.out) || 'nothing'}</b>.`;

/** Does this function exist? */
export const isFunction = (r: any, name: string): string =>
  r.t(name) === 'function'
    ? ''
    : `Pip looks for a function called ${code(name)} and cannot find it.`;

/** Is this name an object made from a class? */
export function isA(r: any, name: string, kind: string): string {
  const thing = r.v(name);
  if (thing?.is === kind) return '';
  if (thing === undefined) return `There is no ${code(name)} yet.`;
  if (thing === `class ${kind}`)
    return `${code(name)} is a second name for the drawing now. Add round brackets to build a robot from it: ${code(`${kind}()`)}`;
  return `${code(name)} should be built with ${code(`${kind}(...)`)}.`;
}
