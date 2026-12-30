/**
 * Reads bash, and turns it into a tree that run.ts can walk through.
 *
 * It knows: quotes, $variables, $(commands), pipes, > >> < 2> &>, && || ; &, comments,
 * if / for / while / until / case, [ ], [[ ]], functions and { groups }.
 */

/** A piece of a word. "a$b" is two pieces: text `a`, and variable `b`, both in quotes. */
export type Piece =
  | { kind: 'text'; text: string; quoted: boolean }
  | { kind: 'var'; name: string; op?: string; arg?: Word; quoted: boolean }
  | { kind: 'command'; code: string; quoted: boolean }
  | { kind: 'sum'; code: string; quoted: boolean };
export type Word = Piece[];
export interface Redirect {
  op: '>' | '>>' | '<' | '2>' | '2>>' | '&>' | '2>&1' | '>&2' | '<<<';
  to?: Word;
}
export type Command =
  | { type: 'simple'; sets: [string, Word][]; words: Word[]; redirects: Redirect[]; source: string }
  | { type: 'if'; tests: [List, List][]; otherwise?: List; redirects: Redirect[] }
  | {
      type: 'for';
      name: string;
      list: Word[] | null;
      source: string;
      body: List;
      redirects: Redirect[];
    }
  | { type: 'while'; until: boolean; test: List; body: List; redirects: Redirect[] }
  | { type: 'case'; word: Word; ways: [Word[], List][]; redirects: Redirect[] }
  | { type: 'function'; name: string; body: List; redirects: Redirect[] }
  | { type: 'group'; body: List; redirects: Redirect[] };
export interface Pipeline {
  not: boolean;
  commands: Command[];
}
/** `then` says what stands in front of it: ; or && or ||. */
export interface Item {
  pipeline: Pipeline;
  then: ';' | '&&' | '||';
  background: boolean;
  source: string;
}
export type List = Item[];

export class SyntaxProblem extends Error {
  /** More could still come, for example the end of an `if`. */
  constructor(
    message: string,
    public unfinished = false,
  ) {
    super(message);
  }
}

type Token = { op: string; at: number; end: number } | { word: Word; at: number; end: number };
const OPERATORS = [
  '2>&1',
  '&>>',
  '2>>',
  '<<<',
  '&&',
  '||',
  ';;',
  '>>',
  '&>',
  '2>',
  '>&2',
  '|',
  ';',
  '&',
  '>',
  '<',
  '(',
  ')',
  '\n',
];

/** Finds the bracket that closes the one before `from`. */
function closing(text: string, from: number, open: string, close: string): number {
  let depth = 1;
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') i++;
    else if (c === "'") {
      i = text.indexOf("'", i + 1);
      if (i < 0) break;
    } else if (c === open) depth++;
    else if (c === close && !--depth) return i;
  }
  throw new SyntaxProblem(`unexpected EOF while looking for matching \`${close}'`, true);
}

/** Reads what comes after a $ sign. Gives back the piece, and where to go on. */
function dollar(text: string, i: number, quoted: boolean): [Piece, number] {
  if (text.startsWith('$((', i)) {
    const end = text.indexOf('))', i);
    if (end < 0) throw new SyntaxProblem("unexpected EOF while looking for matching `)'", true);
    return [{ kind: 'sum', code: text.slice(i + 3, end), quoted }, end + 2];
  }
  if (text[i + 1] === '(') {
    const end = closing(text, i + 2, '(', ')');
    return [{ kind: 'command', code: text.slice(i + 2, end), quoted }, end + 1];
  }
  if (text[i + 1] === '{') {
    const end = closing(text, i + 2, '{', '}');
    const inside = text.slice(i + 2, end);
    if (inside[0] === '#' && inside.length > 1)
      return [{ kind: 'var', name: inside.slice(1), op: 'length', quoted }, end + 1];
    const m = inside.match(/^(\w+|[?#@*!$])(?:(:-|:=|%%|%|##|#|\/\/|\/|\^\^|,,)([\s\S]*))?$/);
    if (!m) throw new SyntaxProblem(`\${${inside}}: bad substitution`);
    return [
      { kind: 'var', name: m[1], op: m[2], arg: m[2] ? readWord(m[3], true) : undefined, quoted },
      end + 1,
    ];
  }
  const name = text.slice(i + 1).match(/^(?:[A-Za-z_]\w*|\d|[?#@*!$])/)?.[0];
  if (!name) return [{ kind: 'text', text: '$', quoted }, i + 1];
  return [{ kind: 'var', name, quoted }, i + 1 + name.length];
}

/** Reads one word that stands alone, such as the default in ${name:-you}. */
function readWord(text: string, whole = false): Word {
  return wordAt(text, 0, whole)[0];
}

function wordAt(text: string, start: number, whole = false): [Word, number] {
  const word: Word = [];
  const add = (letters: string, quoted: boolean) => {
    const last = word.at(-1);
    if (last?.kind === 'text' && last.quoted === quoted) last.text += letters;
    else word.push({ kind: 'text', text: letters, quoted });
  };
  let i = start;
  while (i < text.length) {
    const c = text[i];
    if (!whole && /[\s;&|<>()]/.test(c)) break;
    if (c === '\\') {
      if (text[i + 1] !== '\n') add(text[i + 1] ?? '\\', true);
      i += 2;
    } else if (c === "'") {
      const end = text.indexOf("'", i + 1);
      if (end < 0) throw new SyntaxProblem("unexpected EOF while looking for matching `''", true);
      add(text.slice(i + 1, end), true);
      i = end + 1;
    } else if (c === '"') {
      add('', true);
      i++;
      while (text[i] !== '"') {
        if (i >= text.length)
          throw new SyntaxProblem('unexpected EOF while looking for matching `"\'', true);
        if (text[i] === '\\' && /["\\$`\n]/.test(text[i + 1] || '')) {
          if (text[i + 1] !== '\n') add(text[i + 1], true);
          i += 2;
        } else if (text[i] === '$') {
          const [piece, next] = dollar(text, i, true);
          if (piece.kind === 'text') add('$', true);
          else word.push(piece);
          i = next;
        } else if (text[i] === '`') {
          const end = text.indexOf('`', i + 1);
          if (end < 0)
            throw new SyntaxProblem("unexpected EOF while looking for matching ``'", true);
          word.push({ kind: 'command', code: text.slice(i + 1, end), quoted: true });
          i = end + 1;
        } else add(text[i++], true);
      }
      i++;
    } else if (c === '$') {
      const [piece, next] = dollar(text, i, false);
      if (piece.kind === 'text') add('$', false);
      else word.push(piece);
      i = next;
    } else if (c === '`') {
      const end = text.indexOf('`', i + 1);
      if (end < 0) throw new SyntaxProblem("unexpected EOF while looking for matching ``'", true);
      word.push({ kind: 'command', code: text.slice(i + 1, end), quoted: false });
      i = end + 1;
    } else {
      add(c, false);
      i++;
    }
  }
  return [word, i];
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < text.length) {
    if (/[ \t\r]/.test(text[i])) i++;
    else if (text[i] === '\\' && text[i + 1] === '\n') i += 2;
    else if (text[i] === '#') while (i < text.length && text[i] !== '\n') i++;
    else if (text.startsWith('((', i) && text.indexOf('))', i) > 0) {
      // (( i++ )) is short for: let "i++"
      const end = text.indexOf('))', i) + 2;
      const piece = (words: string, quoted: boolean): Token => ({
        word: [{ kind: 'text', text: words, quoted }],
        at: i,
        end,
      });
      tokens.push(piece('let', false), piece(text.slice(i + 2, end - 2), true));
      i = end;
    } else {
      const doc = text.slice(i).match(/^<<-?[ \t]*(['"]?)(\w+)\1/);
      if (doc) {
        // << END: every line until END is the input. For us that is the same as <<< with all of them.
        const start = text.indexOf('\n', i);
        const rest = start < 0 ? null : text.slice(start + 1).split('\n');
        const last = rest ? rest.findIndex((line) => line.trim() === doc[2]) : -1;
        if (last < 0)
          throw new SyntaxProblem(`unexpected end of file, looking for ${doc[2]}`, true);
        const body = rest!.slice(0, last).join('\n');
        const word: Word = doc[1]
          ? [{ kind: 'text', text: body, quoted: true }]
          : wordAt(`"${body.replace(/"/g, '\\"')}"`, 0)[0];
        tokens.push({ op: '<<<', at: i, end: i + 2 }, { word, at: i, end: i + 2 });
        const end = start + 1 + rest!.slice(0, last + 1).join('\n').length;
        text =
          text.slice(0, i) +
          ' '.repeat(doc[0].length) +
          text.slice(i + doc[0].length, start) +
          ' '.repeat(end - start) +
          text.slice(end);
        continue;
      }
      const op = OPERATORS.find((one) => text.startsWith(one, i));
      if (op) {
        tokens.push({ op, at: i, end: i + op.length });
        i += op.length;
      } else {
        const [word, end] = wordAt(text, i);
        tokens.push({ word, at: i, end });
        i = end;
      }
    }
  }
  return tokens;
}

/** The word as plain text, if there is nothing special in it. Keywords have to look like this. */
export const plain = (word?: Word): string | null =>
  word?.length === 1 && word[0].kind === 'text' && !word[0].quoted ? word[0].text : null;

export function parse(text: string): List {
  const tokens = tokenize(text);
  let i = 0;
  const peek = () => tokens[i];
  const op = () => (peek() && 'op' in peek() ? (peek() as { op: string }).op : null);
  const keyword = () =>
    peek() && 'word' in peek() ? plain((peek() as { word: Word }).word) : null;
  const lines = () => {
    while (op() === '\n' || op() === ';') i++;
  };
  const wrong = (): never => {
    const token = peek();
    if (!token) throw new SyntaxProblem('syntax error: unexpected end of file', true);
    const name =
      'op' in token ? (token.op === '\n' ? 'newline' : token.op) : text.slice(token.at, token.end);
    throw new SyntaxProblem(`syntax error near unexpected token \`${name}'`);
  };
  const need = (name: string) => {
    lines();
    if (keyword() !== name) wrong();
    i++;
  };

  function list(ends: string[]): List {
    const items: List = [];
    let then: Item['then'] = ';';
    for (;;) {
      while (op() === '\n') i++;
      if (!peek() || ends.includes(keyword() || '') || ends.includes(op() || '')) break;
      const at = peek().at;
      const line = pipeline();
      const item: Item = {
        pipeline: line,
        then,
        background: false,
        source: text.slice(at, tokens[i - 1].end),
      };
      items.push(item);
      const next = op();
      if (next === '&&' || next === '||') {
        then = next;
        i++;
        while (op() === '\n') i++;
        if (!peek()) wrong();
        continue;
      }
      then = ';';
      if (next === '&') item.background = true;
      if (next === ';' || next === '&' || next === '\n') {
        i++;
        if (op() === ';' || op() === '&' || op() === '|') wrong();
      } else if (next && !ends.includes(next)) wrong();
      else if (!next && peek() && !ends.includes(keyword() || '')) wrong();
    }
    return items;
  }

  function pipeline(): Pipeline {
    let not = false;
    if (keyword() === '!') {
      not = true;
      i++;
    }
    const commands = [command()];
    while (op() === '|') {
      i++;
      while (op() === '\n') i++;
      commands.push(command());
    }
    return { not, commands };
  }

  function redirects(): Redirect[] {
    const found: Redirect[] = [];
    while (op() && /[<>]/.test(op()!)) found.push(redirect());
    return found;
  }
  function redirect(): Redirect {
    const name = op() as Redirect['op'];
    i++;
    if (name === '2>&1' || name === '>&2') return { op: name };
    const token = peek();
    if (!token || !('word' in token)) return wrong();
    i++;
    return { op: name, to: token.word };
  }

  function command(): Command {
    const start = peek();
    if (!start) return wrong();
    const word = keyword();
    if (word === 'if') {
      i++;
      const tests: [List, List][] = [];
      let otherwise: List | undefined;
      for (;;) {
        const test = list(['then']);
        need('then');
        const body = list(['elif', 'else', 'fi']);
        if (!test.length || !body.length) wrong();
        tests.push([test, body]);
        if (keyword() === 'elif') i++;
        else break;
      }
      if (keyword() === 'else') {
        i++;
        otherwise = list(['fi']);
      }
      need('fi');
      return { type: 'if', tests, otherwise, redirects: redirects() };
    }
    if (word === 'for') {
      i++;
      const name = keyword();
      if (!name || !/^[A-Za-z_]\w*$/.test(name)) return wrong();
      i++;
      let words: Word[] | null = null;
      const from = tokens[i + 1]?.at;
      if (keyword() === 'in') {
        i++;
        words = [];
        while (peek() && 'word' in peek()) words.push((tokens[i++] as { word: Word }).word);
      }
      const source = text.slice(from, tokens[i - 1].end);
      lines();
      need('do');
      const body = list(['done']);
      if (!body.length) wrong();
      need('done');
      return { type: 'for', name, list: words, source, body, redirects: redirects() };
    }
    if (word === 'while' || word === 'until') {
      i++;
      const test = list(['do']);
      need('do');
      const body = list(['done']);
      if (!test.length || !body.length) wrong();
      need('done');
      return { type: 'while', until: word === 'until', test, body, redirects: redirects() };
    }
    if (word === 'case') {
      i++;
      const value = (tokens[i++] as { word: Word })?.word;
      if (!value) return wrong();
      need('in');
      const ways: [Word[], List][] = [];
      lines();
      while (keyword() !== 'esac') {
        if (op() === '(') i++;
        const patterns: Word[] = [];
        for (;;) {
          const token = peek();
          if (!token || !('word' in token)) return wrong();
          patterns.push(token.word);
          i++;
          if (op() !== '|') break;
          i++;
        }
        if (op() !== ')') wrong();
        i++;
        ways.push([patterns, list([';;', 'esac'])]);
        if (op() === ';;') i++;
        lines();
      }
      i++;
      return { type: 'case', word: value, ways, redirects: redirects() };
    }
    if (word === '{') {
      i++;
      const body = list(['}']);
      need('}');
      return { type: 'group', body, redirects: redirects() };
    }
    if (word && /^(then|do|done|fi|elif|else|esac|\})$/.test(word)) return wrong();
    if (word === 'function') i++;
    const name = keyword();
    const after = tokens[i + 1];
    const brackets = after && 'op' in after && after.op === '(';
    if (name && (brackets || word === 'function')) {
      i++;
      if (op() === '(') {
        i++;
        if (op() !== ')') wrong();
        i++;
      }
      lines();
      need('{');
      const body = list(['}']);
      need('}');
      return { type: 'function', name, body, redirects: [] };
    }
    const simple: Command = { type: 'simple', sets: [], words: [], redirects: [], source: '' };
    while (peek()) {
      const token = peek();
      if ('op' in token) {
        // Inside [[ ]], these are not pipes and arrows.
        if (
          plain(simple.words[0]) === '[[' &&
          plain(simple.words.at(-1)) !== ']]' &&
          token.op !== '\n'
        ) {
          simple.words.push([{ kind: 'text', text: token.op, quoted: false }]);
          i++;
          continue;
        }
        if (!/[<>]/.test(token.op)) break;
        simple.redirects.push(redirect());
        continue;
      }
      i++;
      const first = token.word[0];
      const set = first?.kind === 'text' && !first.quoted && first.text.match(/^([A-Za-z_]\w*)=/);
      if (set && !simple.words.length) {
        const rest: Word = [
          { ...first, text: first.text.slice(set[0].length) },
          ...token.word.slice(1),
        ];
        simple.sets.push([set[1], rest]);
      } else simple.words.push(token.word);
    }
    if (!simple.words.length && !simple.sets.length && !simple.redirects.length) wrong();
    simple.source = text.slice(start.at, tokens[i - 1].end);
    return simple;
  }

  const result = list([]);
  if (peek()) wrong();
  return result;
}
