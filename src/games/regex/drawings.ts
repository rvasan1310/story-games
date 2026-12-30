/** Takes a pattern apart, and says what every piece of it means. */
import { escapeHtml } from '../../engine/text';

const REPEATS: [RegExp, (n: string[]) => string][] = [
  [/^\+/, () => 'one or more'],
  [/^\*/, () => 'any number, or none'],
  [/^\?/, () => 'or not at all'],
  [/^\{(\d+)\}/, ([, n]) => `exactly ${n}`],
  [/^\{(\d+),(\d+)\}/, ([, from, to]) => `${from} to ${to}`],
  [/^\{(\d+),\}/, ([, n]) => `${n} or more`],
];
const SIGNS: Record<string, string> = {
  '\\d': 'a digit',
  '\\w': 'a letter or digit',
  '\\s': 'a space',
  '\\b': 'edge of a word',
  '\\D': 'not a digit',
  '\\W': 'not a letter',
  '\\S': 'not a space',
  '.': 'any character',
  '^': 'start of the line',
  $: 'end of the line',
  '|': 'or',
  '(': 'keep this:',
  ')': 'until here',
};

/** The inside of [ ]: "A-Z\d-" becomes "A to Z, a digit, -". */
const inBrackets = (inside: string) =>
  (inside.match(/\\.|[^\\]-[^\]]|./g) || [])
    .map((part) =>
      part.length === 3 ? `${part[0]} to ${part[2]}` : SIGNS[part.length === 2 ? part : ''] || part,
    )
    .join(', ');

/** [the piece as it was typed, what it means] */
export function takeApart(pattern: string): [string, string][] {
  const pieces: [string, string][] = [];
  let rest = pattern;
  while (rest) {
    const set = rest.match(/^\[(\^?)((?:\\.|[^\]\\])+)\]/);
    const text = rest.match(/^(?:[^\\[\](){}.^$|?*+](?![?*+{]))+/);
    const [piece, means] = set
      ? [
          set[0],
          set[0] === '[A-Z]'
            ? 'a capital letter'
            : `${set[1] ? 'one, but not ' : 'one of '}${inBrackets(set[2])}`,
        ]
      : rest[0] === '\\'
        ? [rest.slice(0, 2), SIGNS[rest.slice(0, 2)] || `a real ${rest[1]}`]
        : SIGNS[rest[0]]
          ? [rest[0], SIGNS[rest[0]]]
          : text
            ? [text[0], text[0] === ' ' ? 'a space' : 'exactly this']
            : [rest[0], 'exactly this'];
    rest = rest.slice(piece.length);
    const repeat = REPEATS.map(([sign, says]) => {
      const found = rest.match(sign);
      return found && ([found[0], says(found)] as [string, string]);
    }).find(Boolean);
    if (!repeat) {
      pieces.push([piece, means]);
      continue;
    }
    rest = rest.slice(repeat[0].length);
    const lazy = rest[0] === '?' && repeat[0] !== '?' ? '?' : '';
    rest = rest.slice(lazy.length);
    pieces.push([
      piece + repeat[0] + lazy,
      `${means}, ${repeat[1]}${lazy ? ', as few as possible' : ''}`,
    ]);
  }
  return pieces;
}

/** A group with one piece in it becomes one line: (\d+) is "group 1: a digit, one or more". */
export function joinGroups(pieces: [string, string][]): [string, string][] {
  const joined: [string, string][] = [];
  let group = 0;
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i][0] === '(') group++;
    if (pieces[i][0] === '(' && pieces[i + 2]?.[0] === ')') {
      joined.push([`(${pieces[i + 1][0]})`, `group ${group}: ${pieces[i + 1][1]}`]);
      i += 2;
    } else joined.push(pieces[i]);
  }
  return joined;
}

const show = (pieces: [string, string][]) =>
  `<div class="pieces ${pieces.length > 6 ? 'many' : ''}">${pieces
    .map(
      ([piece, means], i) =>
        `<span class="node arrives" style="--i:${i / 2}">${escapeHtml(piece === piece.trim() ? piece : piece.replace(/ /g, '␣'))}</span><small>${escapeHtml(means)}</small>`,
    )
    .join('')}</div>`;

export const drawSearch = (pattern: string, found: number): [string, string] => [
  `Your pattern, piece by piece. It found <b>${found}</b>.`,
  show(joinGroups(takeApart(pattern))),
];

/** What $1, $2 and $3 were in the first line. */
export const drawSwap = (typed: string, groups: string[]): [string, string] => [
  'Puts the pieces back in <b>your</b> order. Everything without a $ stays as you type it.',
  show(
    (typed.match(/\$\d|[^$]+|\$/g) || []).map((part): [string, string] => [
      part,
      /^\$\d$/.test(part)
        ? `group ${part[1]}: ${groups[+part[1] - 1] ?? '(there is no such group)'}`
        : 'exactly this',
    ]),
  ),
];
