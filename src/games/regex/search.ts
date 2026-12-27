/**
 * Runs the player's pattern for real, with the browser's own regex engine, on one line at a time.
 *
 * A tray is a list of lines. The parts that should be found are marked like this:
 *   '«14» Lantern Street'
 */
import { escapeHtml } from '../../engine/text';

export interface Hit {
  line: number;
  at: number;
  text: string;
  groups: string[];
}
export interface Tray {
  lines: string[];
  wanted: Hit[];
}

/** Reads the « and » marks, and takes them out. */
export function readTray(marked: string[]): Tray {
  const wanted: Hit[] = [];
  const lines = marked.map((source, line) => {
    let plain = '';
    for (const part of source.split(/(«[^»]*»)/)) {
      const text = part.replace(/[«»]/g, '');
      if (part.startsWith('«')) wanted.push({ line, at: plain.length, text, groups: [] });
      plain += text;
    }
    return plain;
  });
  return { lines, wanted };
}

/** A group with + or * inside, that is repeated again. On some texts, that takes a computer forever. */
const ENDLESS = /\((?:[^()\\]|\\.)*(?:[+*|]|\{\d+,\d*\})(?:[^()\\]|\\.)*\)(?:[+*]|\{\d+,\d*\})/;

/** What went wrong, in plain words. */
function explain(pattern: string, problem: string): string {
  if (/Nothing to repeat/i.test(problem))
    return 'The signs <code>+</code>, <code>*</code>, <code>?</code> and <code>{3}</code> repeat what is <b>in front</b> of them, and here there is nothing in front.';
  if (/group|parenthes|missing \)/i.test(problem))
    return `Every <code>(</code> needs a <code>)</code>. If you mean a real bracket in the text, write <code>\\(</code>.`;
  if (/class|\[/i.test(problem) && /Unterminated|missing/i.test(problem))
    return 'You opened a <code>[</code>, and never closed it with <code>]</code>.';
  if (/out of order/i.test(problem))
    return 'The numbers or letters are the wrong way around. It goes from small to large, like <code>[A-Z]</code> or <code>{2,4}</code>.';
  if (pattern.endsWith('\\'))
    return 'A <code>\\</code> needs something after it, like <code>\\d</code>.';
  return 'The sorter does not understand that pattern. Look at the brackets first.';
}

/** Turns what was typed into a pattern, or throws { m, t }: the error, and some help. */
export function compile(typed: string): RegExp {
  // Phones like to change quotes, and people like to add slashes.
  const pattern = typed
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/^\/(.+)\/[a-z]*$/, '$1');
  if (ENDLESS.test(pattern))
    throw {
      m: 'The sorter rattles, and stops itself.',
      t: 'You are repeating something that already repeats. On some texts, a pattern like that would keep a real computer busy for years. Try it without the outer <code>+</code> or <code>*</code>.',
    };
  if (pattern.length > 90 || (pattern.match(/[+*]/g) || []).length > 7)
    throw { m: 'The pattern does not fit.', t: 'That is very long. There is a shorter way.' };
  try {
    return new RegExp(pattern, 'g');
  } catch (problem: any) {
    throw { m: problem.message, t: explain(pattern, problem.message) };
  }
}

export const search = (pattern: RegExp, lines: string[]): Hit[] =>
  lines.flatMap((text, line) =>
    [...text.matchAll(pattern)]
      .filter((m) => m[0])
      .map((m) => ({ line, at: m.index, text: m[0], groups: m.slice(1).map((x) => x ?? '') })),
  );

/** The lines as HTML, with everything that was found lit up. */
export function light(lines: string[], hits: Hit[]): string {
  return lines
    .map((text, line) => {
      let html = '';
      let from = 0;
      for (const hit of hits.filter((h) => h.line === line)) {
        html += `${escapeHtml(text.slice(from, hit.at))}<mark>${escapeHtml(hit.text)}</mark>`;
        from = hit.at + hit.text.length;
      }
      return html + escapeHtml(text.slice(from));
    })
    .join('\n');
}

const same = (a: Hit, b: Hit) => a.line === b.line && a.at === b.at && a.text === b.text;
const quote = (text: string) => `<code>${escapeHtml(text)}</code>`;

/** Compares what was found with what should be. Returns true, or what to say about it. */
export function compare(hits: Hit[], wanted: Hit[]): true | string {
  if (!hits.length) return 'It found nothing at all.';
  const missed = wanted.find((w) => !hits.some((h) => same(h, w)));
  const extra = hits.find((h) => !wanted.some((w) => same(h, w)));
  if (!missed && !extra) return true;
  const overlaps = (a: Hit, b: Hit) =>
    a.line === b.line && a.at < b.at + b.text.length && b.at < a.at + a.text.length;
  const partOf = extra && wanted.find((w) => overlaps(w, extra));
  if (partOf)
    return extra.text.length < partOf.text.length
      ? `It found ${quote(extra.text)}, but that is only a part of ${quote(partOf.text)}.`
      : `It found ${quote(extra.text)}, and that is more than ${quote(partOf.text)}.`;
  if (missed) return `It missed ${quote(missed.text)}, on line ${missed.line + 1}.`;
  return `It also found ${quote(extra!.text)}, on line ${extra!.line + 1}, and it should not.`;
}
