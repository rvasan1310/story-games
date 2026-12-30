/**
 * A small awk: '{print $1}', '$3 > 100', '/word/ {n++} END {print n}', arrays, if, for (x in list), printf.
 * tests/unit/bash.test.ts compares it with the real one.
 */
import { format, linesOf, pattern, stop } from './text';

type Value = string | number;
type Expr = () => Value;
type Run = () => void;
class Next {}
class Quit {}

export function runAwk(
  program: string,
  texts: string[],
  split: string,
  given: Record<string, string>,
): string {
  const tokens =
    program
      .match(
        /#[^\n]*|"(?:[^"\\]|\\.)*"|\d+\.?\d*|\.\d+|[A-Za-z_]\w*|\+\+|--|[-+*/%]=|[<>=!]=|&&|\|\||!~|[-+*/%<>=!~$(){}[\],;?:]|\n|\S/g,
      )
      ?.filter((t) => t[0] !== '#') || [];
  let i = 0;
  let out = '';
  const vars: Record<string, Value> = { OFS: ' ', FS: split, NR: 0, NF: 0, ...given };
  const lists: Record<string, Map<string, Value>> = {};
  let parts: string[] = [''];

  const wrong = (): never => {
    const near = tokens[i] === '\n' || !tokens[i] ? 'end of file' : tokens[i];
    return stop(`awk: line 1: syntax error at or near ${near}`, 2);
  };
  const eat = (text: string) => (tokens[i] === text ? (i++, true) : false);
  const need = (text: string) => eat(text) || wrong();
  const blank = () => {
    while (tokens[i] === '\n' || tokens[i] === ';') i++;
  };
  const num = (value: Value) => (typeof value === 'number' ? value : parseFloat(value) || 0);
  const str = (value: Value) =>
    typeof value === 'string'
      ? value
      : Number.isInteger(value)
        ? String(value)
        : String(+value.toPrecision(6));
  const looksNumber = (value: Value) =>
    typeof value === 'number' || /^\s*-?\d*\.?\d+\s*$/.test(value);
  const truth = (value: Value) =>
    typeof value === 'number'
      ? value !== 0
      : looksNumber(value) && value !== ''
        ? num(value) !== 0
        : value !== '';
  const readLine = (line: string) => {
    const pieces =
      split === ' '
        ? line.trim().split(/\s+/).filter(Boolean)
        : split.length === 1
          ? line.split(split)
          : line.split(new RegExp(split));
    parts = [line, ...(line === '' ? [] : pieces)];
    vars.NF = parts.length - 1;
  };
  const rebuild = () => (parts[0] = parts.slice(1).join(str(vars.OFS)));

  /** Something that can be changed: a variable, $2 or list[x]. */
  type Place = { get: Expr; set: (value: Value) => Value };
  function place(): Place | null {
    if (tokens[i] === '$') {
      i++;
      const which = tokens[i] === '(' ? value() : value();
      return {
        get: () => parts[num(which())] ?? '',
        set: (to) => {
          const n = num(which());
          if (!n) readLine(str(to));
          else {
            while (parts.length <= n) parts.push('');
            parts[n] = str(to);
            vars.NF = parts.length - 1;
            rebuild();
          }
          return to;
        },
      };
    }
    const name = tokens[i];
    if (!/^[A-Za-z_]\w*$/.test(name || '') || tokens[i + 1] === '(' || FUNCTIONS[name]) return null;
    i++;
    if (eat('[')) {
      const key = expression();
      need(']');
      const list = (lists[name] ||= new Map());
      return {
        get: () => list.get(str(key())) ?? '',
        set: (to) => (list.set(str(key()), to), to),
      };
    }
    return { get: () => vars[name] ?? '', set: (to) => (vars[name] = to) };
  }
  const FUNCTIONS: Record<string, (args: Value[]) => Value> = {
    length: (args) => str(args.length ? args[0] : parts[0]).length,
    toupper: ([text]) => str(text).toUpperCase(),
    tolower: ([text]) => str(text).toLowerCase(),
    substr: ([text, from, n]) =>
      str(text).slice(num(from) - 1, n === undefined ? undefined : num(from) - 1 + num(n)),
    int: ([n]) => Math.trunc(num(n)),
    index: ([text, word]) => str(text).indexOf(str(word)) + 1,
    sprintf: ([form, ...rest]) => format(str(form), rest.map(str)),
  };
  function value(): Expr {
    const token = tokens[i];
    if (token === undefined) return wrong();
    if (/^[\d.]/.test(token)) return (i++, () => +token);
    if (token[0] === '"') {
      i++;
      const text = token
        .slice(1, -1)
        .replace(/\\(.)/g, (_, c) => ({ n: '\n', t: '\t' })[c as string] || c);
      return () => text;
    }
    if (token === '(') {
      i++;
      const inside = expression();
      need(')');
      return inside;
    }
    if (token === '/') {
      const re = regex();
      return () => +re.test(parts[0]);
    }
    if (token === '!')
      return (
        i++,
        (
          (inside) => () =>
            +!truth(inside())
        )(value())
      );
    if (token === '-')
      return (
        i++,
        (
          (inside) => () =>
            -num(inside())
        )(value())
      );
    if (token === '++' || token === '--') {
      i++;
      const spot = place() || wrong();
      return () => spot.set(num(spot.get()) + (token === '++' ? 1 : -1));
    }
    if (FUNCTIONS[token]) {
      i++;
      const args: Expr[] = [];
      if (eat('('))
        while (!eat(')')) {
          args.push(expression());
          eat(',');
        }
      return () => FUNCTIONS[token](args.map((arg) => arg()));
    }
    const spot = place();
    if (!spot) return wrong();
    const next = tokens[i];
    if (next === '++' || next === '--') {
      i++;
      return () => {
        const was = num(spot.get());
        spot.set(was + (next === '++' ? 1 : -1));
        return was;
      };
    }
    const how = next?.match(/^([-+*/%]?)=$/);
    if (how) {
      i++;
      const to = expression();
      return () => spot.set(how[1] ? maths(how[1], num(spot.get()), num(to())) : to());
    }
    return spot.get;
  }
  function regex(): RegExp {
    // The pieces of /a pattern/ were cut up like code, so find it again in the program.
    const before = tokens.slice(0, i).join('').replace(/\s/g, '').length;
    let at = 0;
    for (let seen = 0; seen < before || /\s/.test(program[at]); at++)
      if (!/\s/.test(program[at])) seen++;
    const end = program.slice(at + 1).match(/^(?:[^/\\]|\\.)*/)![0];
    if (program[at + 1 + end.length] !== '/')
      stop(`awk: line 1: regular expression compile failed (missing '/')\n${end}`, 2);
    let left = ('/' + end + '/').replace(/\s/g, '').length;
    while (left > 0) left -= tokens[i++].replace(/\s/g, '').length;
    return new RegExp(pattern(end, true));
  }
  const maths = (sign: string, x: number, y: number) => {
    if ((sign === '/' || sign === '%') && !y) stop('awk: division by zero', 2);
    return sign === '+'
      ? x + y
      : sign === '-'
        ? x - y
        : sign === '*'
          ? x * y
          : sign === '/'
            ? x / y
            : x % y;
  };
  const layers =
    (signs: string[], below: () => Expr): (() => Expr) =>
    () => {
      let left = below();
      while (signs.includes(tokens[i])) {
        const sign = tokens[i++];
        const [x, y] = [left, below()];
        left = () => maths(sign, num(x()), num(y()));
      }
      return left;
    };
  const plus = layers(['+', '-'], layers(['*', '/', '%'], value));
  /** Two values next to each other are glued together. */
  function glued(): Expr {
    let left = plus();
    while (
      tokens[i] &&
      (/^["$\d(]/.test(tokens[i]) || (/^[A-Za-z_]/.test(tokens[i]) && tokens[i] !== 'in'))
    ) {
      const [x, y] = [left, plus()];
      left = () => str(x()) + str(y());
    }
    return left;
  }
  let noArrow = false;
  function compared(): Expr {
    const left = glued();
    const sign = tokens[i];
    if (sign === '~' || sign === '!~') {
      i++;
      const re =
        tokens[i] === '/'
          ? (
              (r) => () =>
                r
            )(regex())
          : (
              (text) => () =>
                new RegExp(pattern(str(text()), true))
            )(glued());
      return () => +(re().test(str(left())) === (sign === '~'));
    }
    if (sign === 'in') {
      i++;
      const list = (lists[tokens[i++]] ||= new Map());
      return () => +list.has(str(left()));
    }
    if (!/^([<>]=?|==|!=)$/.test(sign || '') || (noArrow && sign === '>')) return left;
    i++;
    const right = glued();
    return () => {
      const [x, y] = [left(), right()];
      const both = looksNumber(x) && looksNumber(y);
      const [p, q] = both ? [num(x), num(y)] : [str(x), str(y)];
      return +{ '<': p < q, '>': p > q, '<=': p <= q, '>=': p >= q, '==': p === q, '!=': p !== q }[
        sign
      ]!;
    };
  }
  function both(): Expr {
    let left = compared();
    while (eat('&&')) {
      while (eat('\n'));
      const [x, y] = [left, compared()];
      left = () => +(truth(x()) && truth(y()));
    }
    return left;
  }
  function expression(): Expr {
    let left = both();
    while (eat('||')) {
      while (eat('\n'));
      const [x, y] = [left, both()];
      left = () => +(truth(x()) || truth(y()));
    }
    if (eat('?')) {
      const [test, yes] = [left, expression()];
      need(':');
      const no = expression();
      return () => (truth(test()) ? yes() : no());
    }
    return left;
  }

  function block(): Run {
    if (!eat('{')) return statement();
    const all: Run[] = [];
    for (blank(); !eat('}'); blank()) {
      if (i >= tokens.length) wrong();
      all.push(statement());
    }
    return () => all.forEach((run) => run());
  }
  function statement(): Run {
    const word = tokens[i];
    if (word === 'print' || word === 'printf') {
      i++;
      const args: Expr[] = [];
      noArrow = true;
      const brackets = word === 'printf' && eat('(');
      while (tokens[i] && !/^[;}\n)>]$/.test(tokens[i])) {
        args.push(expression());
        if (!eat(',')) break;
      }
      if (brackets) need(')');
      noArrow = false;
      if (tokens[i] === '>') stop('awk: use > outside of the quotes, after the file', 2);
      if (word === 'printf')
        return () =>
          (out += format(
            str(args[0]()),
            args.slice(1).map((arg) => str(arg())),
          ));
      return () =>
        (out +=
          (args.length ? args.map((arg) => str(arg())).join(str(vars.OFS)) : parts[0]) + '\n');
    }
    if (word === 'if') {
      i++;
      need('(');
      const test = expression();
      need(')');
      const yes = block();
      const back = i;
      blank();
      if (!eat('else')) {
        i = back;
        return () => void (truth(test()) && yes());
      }
      while (eat('\n'));
      const no = block();
      return () => (truth(test()) ? yes() : no());
    }
    if (word === 'for') {
      i++;
      need('(');
      const name = tokens[i++];
      if (!eat('in')) wrong();
      const list = (lists[tokens[i++]] ||= new Map());
      need(')');
      const body = block();
      return () =>
        [...list.keys()].forEach((key) => {
          vars[name] = key;
          body();
        });
    }
    if (word === 'next')
      return (
        i++,
        () => {
          throw new Next();
        }
      );
    if (word === 'exit')
      return (
        i++,
        () => {
          throw new Quit();
        }
      );
    if (word === '{') return block();
    const run = expression();
    return () => void run();
  }

  const [begin, main, end]: Run[][] = [[], [], []];
  for (blank(); i < tokens.length; blank()) {
    if (eat('BEGIN')) begin.push(block());
    else if (eat('END')) end.push(block());
    else if (tokens[i] === '{') main.push(block());
    else {
      const test = expression();
      const run: Run = tokens[i] === '{' ? block() : () => (out += parts[0] + '\n');
      main.push(() => void (truth(test()) && run()));
    }
  }
  try {
    begin.forEach((run) => run());
    split = str(vars.FS);
    for (const text of texts)
      for (const line of linesOf(text)) {
        vars.NR = num(vars.NR) + 1;
        readLine(line);
        try {
          main.forEach((run) => run());
        } catch (signal) {
          if (!(signal instanceof Next)) throw signal;
        }
      }
  } catch (signal) {
    if (!(signal instanceof Quit)) throw signal;
  }
  end.forEach((run) => run());
  return out;
}
