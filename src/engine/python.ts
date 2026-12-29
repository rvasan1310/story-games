/**
 * A small version of Python, written for beginners' code.
 *
 * It works in three stages, like most programming languages:
 *   1. lex()   turns text into tokens:      print ( "hi" )
 *   2. parse() turns tokens into a tree:    call(print, ["hi"])
 *   3. run()   walks the tree and does it.
 *
 * It covers what a first programming course needs: variables, if, loops, lists, dictionaries, sets,
 * functions, f-strings, input, errors (try and except), files, the math and random modules, and classes.
 * tests/python.test.ts checks it against answers from real Python.
 */

class PyErr extends Error {
  [field: string]: any;
  constructor(t, m, l) {
    super(m);
    this.t = t;
    this.l = l;
  }
}
class Flt {
  [field: string]: any;
  constructor(n) {
    this.n = n;
  }
}
class Tup {
  [field: string]: any;
  constructor(a) {
    this.a = a;
  }
}
class Rng {
  [field: string]: any;
  constructor(a, b, c) {
    this.p = [a, b, c];
  }
}
class Dict {
  [field: string]: any;
  constructor() {
    this.m = new Map();
  }
}
class Fn {
  [field: string]: any;
  constructor(n, p, b) {
    this.n = n;
    this.p = p;
    this.b = b;
  }
}
class Bi {
  [field: string]: any;
  constructor(n, f) {
    this.n = n;
    this.f = f;
  }
}
/** A class: its name, the class it is based on, and everything that was written inside it. */
class Cls {
  constructor(
    public n: string,
    public base: Cls | null,
    public m: Map<string, any>,
  ) {}
  /** Looks for a name here, then in the class that this one is based on, and so on. */
  find(name: string): any {
    return this.m.has(name) ? this.m.get(name) : this.base?.find(name);
  }
  is(other: Cls): boolean {
    return this === other || !!this.base?.is(other);
  }
}
/** An object: which class it was made from, and its own values. */
class Obj {
  a = new Map<string, any>();
  id = ++objects;
  constructor(public c: Cls) {}
}
/** A method that already knows which object it belongs to: moss.report */
class Bound {
  constructor(
    public f: Fn,
    public self: any,
  ) {}
}
/** super(): the same object, but it starts looking one class higher. */
class Super {
  constructor(
    public c: Cls | null,
    public self: Obj,
  ) {}
}
/** A set: every value only once. */
class PySet {
  m = new Map<string, any>();
  constructor(values: any[] = []) {
    for (const v of values) this.m.set(key(v), v);
  }
}
/** A kind of error, like ValueError, and one error that really happened. */
class ErrType {
  constructor(public n: string) {}
}
class Exc {
  constructor(
    public n: string,
    public m: string,
  ) {}
}
class Mod {
  constructor(
    public n: string,
    public m: Record<string, any>,
  ) {}
}
/** An open file. The files themselves are in `files`: name to text. */
class PyFile {
  at = 0;
  closed = false;
  constructor(
    public n: string,
    public mode: string,
  ) {}
  use(write: boolean) {
    if (this.closed) err('ValueError', 'I/O operation on closed file.');
    if (write !== (this.mode !== 'r'))
      err('io.UnsupportedOperation', write ? 'not writable' : 'not readable');
  }
  rest(): string {
    this.use(false);
    const text = files[this.n].slice(this.at);
    this.at = files[this.n].length;
    return text;
  }
}
let files: Record<string, string> = {};
/** What input() gives back, one after the other. */
let typed: string[] = [];
let shown = '';
/** Which kind of error is also which other kind. */
const PARENT: Record<string, string> = {
  Exception: '',
  ArithmeticError: 'Exception',
  ZeroDivisionError: 'ArithmeticError',
  AssertionError: 'Exception',
  AttributeError: 'Exception',
  LookupError: 'Exception',
  IndexError: 'LookupError',
  KeyError: 'LookupError',
  NameError: 'Exception',
  UnboundLocalError: 'NameError',
  OSError: 'Exception',
  FileNotFoundError: 'OSError',
  RuntimeError: 'Exception',
  RecursionError: 'RuntimeError',
  TypeError: 'Exception',
  ValueError: 'Exception',
};
const isKind = (n: string, wanted: string): boolean =>
  n === wanted || (!!PARENT[n] && isKind(PARENT[n], wanted));
let objects = 0;
const KW = new Set(
  'and or not in is if elif else for while def return break continue pass True False None import from lambda class try except finally raise assert as with global del'.split(
    ' ',
  ),
);
let line = 0,
  steps = 0,
  out = '';
const err = (t: string, m: string, l = line): any => {
  throw new PyErr(t, m, l);
};
/* tokens */
const lex = (src) => {
  const T = [],
    ind = [0];
  let depth = 0,
    ln = 0;
  const L = src.replace(/\r/g, '').replace(/\t/g, '    ').split('\n');
  for (const s of L) {
    ln++;
    let i = 0;
    if (!depth) {
      const w = s.match(/^ */)[0].length;
      if (/^ *(#.*)?$/.test(s)) continue;
      i = w;
      if (w > ind.at(-1)) {
        ind.push(w);
        T.push({ k: 'in', l: ln });
      } else
        while (w < ind.at(-1)) {
          ind.pop();
          T.push({ k: 'out', l: ln });
          if (w > ind.at(-1))
            err('IndentationError', 'unindent does not match any outer indentation level', ln);
        }
    }
    while (i < s.length) {
      const r = s.slice(i);
      let m;
      if ((m = r.match(/^\s+/))) {
        i += m[0].length;
        continue;
      }
      if (r[0] === '#') break;
      if ((m = r.match(/^(f|F)?("([^"\\]|\\.)*"|'([^'\\]|\\.)*')/))) {
        const q = m[2].slice(1, -1);
        T.push({
          k: 'str',
          f: !!m[1],
          v: q.replace(
            /\\(.)/g,
            (_, c) => ({ n: '\n', t: '\t' })[c] || ('\'"\\'.includes(c) ? c : '\\' + c),
          ),
          l: ln,
        });
        i += m[0].length;
        continue;
      }
      if (/^[fF]?["'\u201c\u201d\u2018\u2019]/.test(r)) {
        if (/^["'fF]/.test(r))
          err('SyntaxError', `unterminated string literal (detected at line ${ln})`, ln);
        err(
          'SyntaxError',
          `invalid character '${r[0]}' (U+${r.charCodeAt(0).toString(16).toUpperCase()})`,
          ln,
        );
      }
      if ((m = r.match(/^(\d+\.\d*|\.\d+|\d+)/))) {
        if (/^[A-Za-z_]/.test(r.slice(m[0].length)))
          err('SyntaxError', 'invalid decimal literal', ln);
        T.push({ k: 'num', v: m[0].includes('.') ? new Flt(+m[0]) : +m[0], l: ln });
        i += m[0].length;
        continue;
      }
      if ((m = r.match(/^[A-Za-z_]\w*/))) {
        T.push({ k: KW.has(m[0]) ? 'kw' : 'id', v: m[0], l: ln });
        i += m[0].length;
        continue;
      }
      if (
        (m = r.match(
          /^(\*\*=|\/\/=|\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|\/=|%=|[-+*\/%<>=()[\]{},:.|&])/,
        ))
      ) {
        const c = m[0];
        if ('([{'.includes(c) && c.length < 2) depth++;
        if (')]}'.includes(c) && c.length < 2) {
          depth--;
          if (depth < 0) err('SyntaxError', `unmatched '${c}'`, ln);
        }
        T.push({ k: 'op', v: c, l: ln });
        i += c.length;
        continue;
      }
      err('SyntaxError', 'invalid syntax', ln);
    }
    if (!depth) T.push({ k: 'nl', l: ln });
  }
  if (depth > 0) {
    const S = [];
    for (const t of T)
      if (t.k === 'op') {
        if ('([{'.includes(t.v)) S.push(t);
        else if (')]}'.includes(t.v)) S.pop();
      }
    err('SyntaxError', `'${S.at(-1).v}' was never closed`, S.at(-1).l);
  }
  while (ind.length > 1) {
    ind.pop();
    T.push({ k: 'out', l: ln });
  }
  T.push({ k: 'end', l: ln });
  return T;
};
/* parser */
const parse = (src) => {
  const T = lex(src);
  let i = 0;
  const pk = () => T[i],
    is = (v) => (T[i].k === 'op' || T[i].k === 'kw') && T[i].v === v,
    eat = (v) => is(v) && (i++, true);
  const bad = (m?: string) => err('SyntaxError', m || 'invalid syntax', T[i].l),
    want = (v, m?: string) => eat(v) || bad(m);
  const params = (end: string) => {
    const p = [];
    while (!is(end)) {
      if (pk().k !== 'id') bad();
      const q = T[i++].v;
      p.push([q, eat('=') ? expr() : null]);
      if (!eat(',')) break;
    }
    return p;
  };
  const expr = () => {
    if (eat('lambda')) {
      const p = params(':');
      want(':');
      return { t: 'lambda', p, b: [{ t: 'ret', l: pk().l, e: expr() }] };
    }
    const a = orx();
    if (is('if')) {
      i++;
      const c = orx();
      want('else', "expected 'else' after 'if' expression");
      return { t: 'tern', a, c, b: expr() };
    }
    return a;
  };
  const orx = () => {
      let a = andx();
      while (eat('or')) a = { t: 'or', a, b: andx() };
      return a;
    },
    andx = () => {
      let a = notx();
      while (eat('and')) a = { t: 'and', a, b: notx() };
      return a;
    };
  const notx = () => (eat('not') ? { t: 'not', a: notx() } : cmp());
  const cmp = () => {
    const a = bits(),
      r = [];
    for (;;) {
      let o = null;
      if (pk().k === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(pk().v)) o = T[i++].v;
      else if (is('in')) {
        i++;
        o = 'in';
      } else if (is('not') && T[i + 1].v === 'in') {
        i += 2;
        o = 'not in';
      } else if (is('is')) {
        i++;
        o = eat('not') ? 'is not' : 'is';
      } else break;
      r.push([o, bits()]);
    }
    return r.length ? { t: 'cmp', a, r } : a;
  };
  const bin = (ops, nx) => () => {
    let a = nx();
    while (pk().k === 'op' && ops.includes(pk().v)) {
      const o = T[i++].v;
      a = { t: 'bin', o, a, b: nx() };
    }
    return a;
  };
  const un = () => (eat('-') ? { t: 'neg', a: un() } : eat('+') ? un() : pow());
  const mul = bin(['*', '/', '//', '%'], un),
    add = bin(['+', '-'], mul);
  const bits = bin(['|', '&'], add);
  const pow = () => {
    const a = post();
    return eat('**') ? { t: 'bin', o: '**', a, b: un() } : a;
  };
  const post = () => {
    let a = atom();
    for (;;) {
      if (eat('(')) {
        const g = [],
          kw = {};
        while (!is(')')) {
          if (pk().k === 'id' && T[i + 1].v === '=') {
            const n = T[i].v;
            i += 2;
            kw[n] = expr();
          } else g.push(expr());
          if (!eat(',')) break;
        }
        want(')', 'invalid syntax. Perhaps you forgot a comma?');
        a = { t: 'call', f: a, g, kw };
      } else if (eat('[')) {
        let lo = null,
          hi = null,
          st = null;
        if (!is(':')) lo = expr();
        if (eat(':')) {
          if (!is(']') && !is(':')) hi = expr();
          if (eat(':') && !is(']')) st = expr();
          want(']');
          a = { t: 'slice', a, lo, hi, st };
        } else {
          want(']');
          a = { t: 'idx', a, b: lo };
        }
      } else if (eat('.')) {
        if (pk().k !== 'id') bad();
        a = { t: 'attr', a, n: T[i++].v };
      } else return a;
    }
  };
  const atom = () => {
    const t = pk();
    if (t.k === 'num') {
      i++;
      return { t: 'c', v: t.v };
    }
    if (t.k === 'str') {
      let v = null;
      while (pk().k === 'str') {
        const s = T[i++],
          p = s.f ? { t: 'fs', p: fparts(s) } : { t: 'c', v: s.v };
        v = v ? { t: 'bin', o: '+', a: v, b: p } : p;
      }
      return v;
    }
    if (t.k === 'id') {
      i++;
      return { t: 'n', n: t.v, l: t.l };
    }
    if (t.k === 'kw' && ['True', 'False', 'None'].includes(t.v)) {
      i++;
      return { t: 'c', v: { True: true, False: false, None: null }[t.v] };
    }
    if (eat('(')) {
      if (eat(')')) return { t: 'tup', a: [] };
      const e = expr();
      if (is(',')) {
        const a = [e];
        while (eat(',')) if (!is(')')) a.push(expr());
        want(')');
        return { t: 'tup', a };
      }
      want(')', 'invalid syntax. Perhaps you forgot a comma?');
      return e;
    }
    if (eat('[')) {
      if (eat(']')) return { t: 'list', a: [] };
      const e = expr();
      if (eat('for')) {
        const v = names();
        want('in');
        const it = orx(),
          c = eat('if') ? orx() : null;
        want(']');
        return { t: 'comp', e, v, it, c };
      }
      const a = [e];
      while (eat(',')) if (!is(']')) a.push(expr());
      want(']', 'invalid syntax. Perhaps you forgot a comma?');
      return { t: 'list', a };
    }
    if (eat('{')) {
      const a = [];
      let isSet = false;
      while (!is('}')) {
        const k = expr();
        if (!a.length && !is(':')) isSet = true;
        if (isSet) a.push(k);
        else {
          want(':', "':' expected after dictionary key");
          a.push([k, expr()]);
        }
        if (!eat(',')) break;
      }
      want('}', 'invalid syntax. Perhaps you forgot a comma?');
      return { t: isSet ? 'pset' : 'dict', a };
    }
    bad();
  };
  const fparts = (s) => {
    const p = [];
    let r = s.v,
      m;
    while (r) {
      if ((m = r.match(/^(\{\{|\}\})/))) {
        p.push(m[0][0]);
        r = r.slice(2);
      } else if (r[0] === '{') {
        let d = 1,
          j = 1,
          q = '';
        for (; j < r.length && d; j++) {
          const c = r[j];
          if (q) {
            if (c === q) q = '';
          } else if (c === '"' || c === "'") q = c;
          else if ('[{('.includes(c)) d++;
          else if (']})'.includes(c)) d--;
        }
        if (d) err('SyntaxError', "f-string: expecting '}'", s.l);
        let b = r.slice(1, j - 1),
          f = '';
        const k = b.match(/^(.*[^:]):([^:'"\]]*)$/);
        if (k) {
          b = k[1];
          f = k[2];
        }
        if (!b.trim()) err('SyntaxError', "f-string: valid expression required before '}'", s.l);
        p.push({ e: parse(b)[0].e, f });
        r = r.slice(j);
      } else if (r[0] === '}') err('SyntaxError', "f-string: single '}' is not allowed", s.l);
      else {
        m = r.match(/^[^{}]+/);
        p.push(m[0]);
        r = r.slice(m[0].length);
      }
    }
    return p;
  };
  const names = () => {
    const a = [];
    do {
      if (pk().k !== 'id') bad();
      a.push({ t: 'n', n: T[i++].v });
    } while (eat(','));
    return a.length > 1 ? { t: 'tup', a } : a[0];
  };
  const block = (w, l) => {
    if (!is(':'))
      bad(
        is('=') ? "invalid syntax. Maybe you meant '==' or ':=' instead of '='?" : "expected ':'",
      );
    i++;
    if (pk().k !== 'nl') {
      return [simple()];
    }
    i++;
    if (pk().k !== 'in')
      err('IndentationError', `expected an indented block after ${w} on line ${l}`, pk().l);
    i++;
    const b = [];
    while (pk().k !== 'out' && pk().k !== 'end') b.push(stmt());
    if (pk().k === 'out') i++;
    return b;
  };
  const tl = () => {
    const e = expr();
    if (!is(',')) return e;
    const a = [e];
    while (eat(',')) if (!['nl', 'end'].includes(pk().k) && !is('=')) a.push(expr());
    return { t: 'tup', a };
  };
  const simple = () => {
    const l = pk().l;
    let s;
    if (eat('pass')) s = { t: 'pass' };
    else if (eat('break')) s = { t: 'break' };
    else if (eat('continue')) s = { t: 'cont' };
    else if (eat('return')) s = { t: 'ret', e: pk().k === 'nl' ? null : tl() };
    else if (eat('import')) {
      if (pk().k !== 'id') bad();
      const n = T[i++].v;
      s = { t: 'import', n, as: eat('as') ? T[i++].v : n };
    } else if (eat('from')) {
      const n = T[i++].v;
      want('import');
      const v = names();
      s = { t: 'import', n, names: (v.a || [v]).map((x: any) => x.n) };
    } else if (eat('raise')) s = { t: 'raise', e: pk().k === 'nl' ? null : expr() };
    else if (eat('assert')) s = { t: 'assert', e: expr(), m: eat(',') ? expr() : null };
    else if (eat('global')) {
      const v = names();
      s = { t: 'global', names: (v.a || [v]).map((x: any) => x.n) };
    } else if (eat('del')) s = { t: 'del', a: expr() };
    else if (is('except') || is('finally')) bad();
    else {
      const e = tl();
      if (is('=')) {
        i++;
        if (!['n', 'idx', 'tup', 'attr'].includes(e.t))
          err(
            'SyntaxError',
            e.t === 'c'
              ? "cannot assign to literal here. Maybe you meant '==' instead of '='?"
              : "cannot assign to expression here. Maybe you meant '==' instead of '='?",
            l,
          );
        if (['nl', 'end'].includes(pk().k)) bad();
        s = { t: 'set', a: e, e: tl() };
        if (is('=')) bad('this little Python sets one name at a time');
      } else if (pk().k === 'op' && /^(\+|-|\*|\/|%|\/\/|\*\*)=$/.test(pk().v)) {
        const o = T[i++].v.slice(0, -1);
        s = { t: 'aug', o, a: e, e: tl() };
      } else s = { t: 'ex', e };
    }
    s.l = l;
    if (pk().k === 'nl') i++;
    else if (pk().k !== 'end')
      bad(
        s.t === 'ex' && s.e.t === 'n' && s.e.n === 'print'
          ? "Missing parentheses in call to 'print'. Did you mean print(...)?"
          : s.t === 'ex' && s.e.t === 'n' && is(':')
            ? 'invalid syntax'
            : 'invalid syntax',
      );
    return s;
  };
  const stmt = () => {
    const t = pk(),
      l = t.l;
    if (t.k === 'in') err('IndentationError', 'unexpected indent', l);
    if (eat('if')) {
      const c = expr(),
        b = block("'if' statement", l),
        s = { t: 'if', l, c: [[c, b]], e: null };
      for (;;) {
        const l2 = pk().l;
        if (eat('elif')) {
          const c2 = expr();
          s.c.push([c2, block("'elif' statement", l2)]);
        } else if (eat('else')) {
          s.e = block("'else' statement", l2);
          break;
        } else break;
      }
      return s;
    }
    if (eat('while')) {
      const c = expr();
      return { t: 'while', l, c, b: block("'while' statement", l) };
    }
    if (eat('for')) {
      const v = names();
      want('in', "expected 'in'");
      const it = tl();
      return { t: 'for', l, v, it, b: block("'for' statement", l) };
    }
    if (eat('def')) {
      if (pk().k !== 'id') bad();
      const n = T[i++].v;
      want('(', "expected '('");
      const p = params(')');
      want(')');
      return { t: 'def', l, n, p, b: block('function definition', l) };
    }
    if (eat('try')) {
      const s: any = { t: 'try', l, b: block("'try' statement", l), h: [], e: null, f: null };
      for (;;) {
        const l2 = pk().l;
        if (eat('except')) {
          const kind = is(':') ? null : expr();
          const as = eat('as') ? T[i++].v : null;
          s.h.push({ kind, as, b: block("'except' statement", l2) });
        } else if (s.h.length && eat('else')) s.e = block("'else' statement", l2);
        else if (eat('finally')) {
          s.f = block("'finally' statement", l2);
          break;
        } else break;
      }
      if (!s.h.length && !s.f) bad("expected 'except' or 'finally' block");
      return s;
    }
    if (eat('with')) {
      const e = expr();
      const as = eat('as') ? T[i++].v : null;
      return { t: 'with', l, e, as, b: block("'with' statement", l) };
    }
    if (eat('class')) {
      if (pk().k !== 'id') bad();
      const n = T[i++].v;
      let base = null;
      if (eat('(') && !eat(')')) {
        base = expr();
        if (is(',')) bad('in this story, a class can only be based on one other class');
        want(')');
      }
      return { t: 'class', l, n, base, b: block('class definition', l) };
    }
    return simple();
  };
  const P = [];
  while (pk().k !== 'end') P.push(stmt());
  return P;
};
/* values */
const num = (x) => typeof x === 'number' || typeof x === 'boolean' || x instanceof Flt,
  val = (x: any): any => (x instanceof Flt ? x.n : +x);
const ty = (x) =>
  x === null
    ? 'NoneType'
    : typeof x === 'string'
      ? 'str'
      : typeof x === 'boolean'
        ? 'bool'
        : typeof x === 'number'
          ? 'int'
          : x instanceof Flt
            ? 'float'
            : Array.isArray(x)
              ? 'list'
              : x instanceof Tup
                ? 'tuple'
                : x instanceof Dict
                  ? 'dict'
                  : x instanceof Rng
                    ? 'range'
                    : x instanceof Bi
                      ? 'builtin_function_or_method'
                      : x instanceof Obj
                        ? x.c.n
                        : x instanceof PySet
                          ? 'set'
                          : x instanceof Exc
                            ? x.n
                            : x instanceof Mod
                              ? 'module'
                              : x instanceof PyFile
                                ? '_io.TextIOWrapper'
                                : x instanceof Cls || x instanceof ErrType || x.cls
                                  ? 'type'
                                  : x instanceof Bound
                                    ? 'method'
                                    : x instanceof Super
                                      ? 'super'
                                      : 'function';
/** Calls one of the special methods, like __str__, if the class has it. */
const special = (x: any, name: string, ...g: any[]) => {
  const f = x instanceof Obj ? x.c.find(name) : undefined;
  return f instanceof Fn ? { v: call(f, [x, ...g]) } : null;
};
const text = (x: Obj, ...names: string[]): string => {
  for (const name of names) {
    const r = special(x, name);
    if (r)
      return typeof r.v === 'string'
        ? r.v
        : err('TypeError', `${name} returned non-string (type ${ty(r.v)})`);
  }
  // Real Python shows where the object is in memory. This looks the same, but never changes.
  return `<__main__.${x.c.n} object at 0x7f3a1c2e${(0x4000 + x.id * 0x90).toString(16)}>`;
};
const fl = (n) => (Number.isInteger(n) && Math.abs(n) < 1e16 ? n + '.0' : String(n));
const repr = (x) =>
  x instanceof Exc
    ? `${x.n}(${x.m ? repr(x.m) : ''})`
    : typeof x === 'string'
      ? (x.includes("'") && !x.includes('"')
          ? `"${x}"`
          : "'" + x.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"
        ).replace(/\n/g, '\\n')
      : x instanceof Obj
        ? text(x, '__repr__')
        : str(x);
const str = (x) =>
  x instanceof PySet
    ? x.m.size
      ? `{${[...x.m.values()].map(repr).join(', ')}}`
      : 'set()'
    : x instanceof Exc
      ? x.m
      : x instanceof ErrType
        ? `<class '${x.n}'>`
        : x instanceof Mod
          ? `<module '${x.n}' (built-in)>`
          : x instanceof PyFile
            ? `<_io.TextIOWrapper name='${x.n}' mode='${x.mode}' encoding='UTF-8'>`
            : x === null
              ? 'None'
              : x === true
                ? 'True'
                : x === false
                  ? 'False'
                  : typeof x === 'string'
                    ? x
                    : typeof x === 'number'
                      ? String(x)
                      : x instanceof Flt
                        ? fl(x.n)
                        : Array.isArray(x)
                          ? `[${x.map(repr).join(', ')}]`
                          : x instanceof Tup
                            ? `(${x.a.map(repr).join(', ')}${x.a.length === 1 ? ',' : ''})`
                            : x instanceof Dict
                              ? `{${[...x.m.values()].map(([k, v]) => repr(k) + ': ' + repr(v)).join(', ')}}`
                              : x instanceof Rng
                                ? `range(${x.p[0]}, ${x.p[1]}${x.p[2] !== 1 ? ', ' + x.p[2] : ''})`
                                : x.cls
                                  ? `<class '${x.cls}'>`
                                  : x instanceof Obj
                                    ? text(x, '__str__', '__repr__')
                                    : x instanceof Cls
                                      ? `<class '__main__.${x.n}'>`
                                      : x instanceof Bound
                                        ? `<bound method ${x.f.n} of ${repr(x.self)}>`
                                        : x instanceof Bi
                                          ? `<built-in function ${x.n}>`
                                          : `<function ${x.n}>`;
const truth = (x) =>
  x === null
    ? false
    : x instanceof Obj
      ? truth((special(x, '__bool__') || special(x, '__len__') || { v: true }).v)
      : num(x)
        ? val(x) !== 0
        : typeof x === 'string' || Array.isArray(x)
          ? x.length > 0
          : x instanceof Tup
            ? x.a.length > 0
            : x instanceof Dict || x instanceof PySet
              ? x.m.size > 0
              : x instanceof Rng
                ? iter(x).length > 0
                : true;
const key = (x) =>
  num(x)
    ? 'n' + val(x)
    : typeof x === 'string'
      ? 's' + x
      : x === null
        ? '0'
        : x instanceof Tup
          ? 't' + x.a.map(key).join('|')
          : x instanceof Obj && !x.c.find('__eq__')
            ? 'o' + x.id
            : err('TypeError', `unhashable type: '${ty(x)}'`);
const eq = (a, b) =>
  a instanceof Obj || b instanceof Obj
    ? truth((special(a, '__eq__', b) || special(b, '__eq__', a) || { v: a === b }).v)
    : num(a) && num(b)
      ? val(a) === val(b)
      : Array.isArray(a) && Array.isArray(b)
        ? a.length === b.length && a.every((x, i) => eq(x, b[i]))
        : a instanceof Tup && b instanceof Tup
          ? eq(a.a, b.a)
          : a instanceof PySet && b instanceof PySet
            ? a.m.size === b.m.size && [...a.m.keys()].every((k) => b.m.has(k))
            : a instanceof Dict && b instanceof Dict
              ? a.m.size === b.m.size &&
                [...a.m].every(([k, [, v]]) => b.m.has(k) && eq(v, b.m.get(k)[1]))
              : a === b;
const lt = (a: any, b: any, o = '<') => {
  const own = special(a, '__lt__', b);
  if (own) return truth(own.v);
  if (num(a) && num(b)) return val(a) < val(b);
  if (typeof a === 'string' && typeof b === 'string') return a < b;
  if ((Array.isArray(a) && Array.isArray(b)) || (a instanceof Tup && b instanceof Tup)) {
    const x: any = (a as any).a || a,
      y: any = (b as any).a || b;
    for (let i = 0; i < Math.min(x.length, y.length); i++)
      if (!eq(x[i], y[i])) return lt(x[i], y[i], o);
    return x.length < y.length;
  }
  return err('TypeError', `'${o}' not supported between instances of '${ty(a)}' and '${ty(b)}'`);
};
const iter = (x) => {
  if (typeof x === 'string') return [...x];
  if (Array.isArray(x)) return x;
  if (x instanceof Tup) return x.a;
  if (x instanceof PySet) return [...x.m.values()];
  if (x instanceof PyFile) return x.rest().match(/[^\n]*\n|[^\n]+$/g) || [];
  if (x instanceof Dict) return [...x.m.values()].map((e) => e[0]);
  if (x instanceof Rng) {
    const [a, b, c] = x.p,
      r = [];
    for (let i = a; c > 0 ? i < b : i > b; i += c) {
      r.push(i);
      if (r.length > 20000) err('RuntimeError', 'that range is too long for this story');
    }
    return r;
  }
  err('TypeError', `'${ty(x)}' object is not iterable`);
};
const OWN_MATH = { '+': '__add__', '-': '__sub__', '*': '__mul__', '/': '__truediv__' };
const math = (o, a, b, q = o) => {
  const own = OWN_MATH[o] && special(a, OWN_MATH[o], b);
  if (own) return own.v;
  if (a instanceof PySet && b instanceof PySet && '|&-'.includes(o)) {
    if (o === '|') return new PySet([...iter(a), ...iter(b)]);
    return new PySet([...a.m].filter(([k]) => b.m.has(k) === (o === '&')).map(([, v]) => v));
  }
  if (o === '+') {
    if (a instanceof Tup && b instanceof Tup) return new Tup([...a.a, ...b.a]);
    if (typeof a === 'string') {
      if (typeof b !== 'string')
        err('TypeError', `can only concatenate str (not "${ty(b)}") to str`);
      return a + b;
    }
    if (Array.isArray(a)) {
      if (!Array.isArray(b)) err('TypeError', `can only concatenate list (not "${ty(b)}") to list`);
      return [...a, ...b];
    }
  }
  if (o === '*') {
    if (num(a) && !num(b)) [a, b] = [b, a];
    if (typeof a === 'string' && num(b) && !(b instanceof Flt)) {
      if (a.length * +b > 1e5) err('MemoryError', 'that string is too long');
      return a.repeat(Math.max(0, +b));
    }
    if (Array.isArray(a) && num(b) && !(b instanceof Flt))
      return Array.from({ length: Math.min(2e4, Math.max(0, +b)) }, () => a).flat();
  }
  if (!num(a) || !num(b))
    err('TypeError', `unsupported operand type(s) for ${q}: '${ty(a)}' and '${ty(b)}'`);
  const f = a instanceof Flt || b instanceof Flt,
    x = val(a),
    y = val(b),
    w = (n) => (f ? new Flt(n) : n);
  switch (o) {
    case '+':
      return w(x + y);
    case '-':
      return w(x - y);
    case '*':
      return w(x * y);
    case '/':
      if (!y) err('ZeroDivisionError', f ? 'float division by zero' : 'division by zero');
      return new Flt(x / y);
    case '//':
      if (!y) err('ZeroDivisionError', 'integer division or modulo by zero');
      return w(Math.floor(x / y));
    case '%':
      if (!y) err('ZeroDivisionError', 'integer modulo by zero');
      return w(x - y * Math.floor(x / y));
    case '**':
      return y < 0 ? new Flt(x ** y) : w(x ** y);
  }
};
const fmt = (v, f) => {
  if (!f) return str(v);
  const m =
    f.match(/^([<>^])?(0)?(\d+)?(,)?(?:\.(\d+)f)?$/) ||
    err('ValueError', `Invalid format specifier '${f}' for object of type '${ty(v)}'`);
  const [, side, zero, width, comma, digits] = m;
  if (digits != null && !num(v))
    err('ValueError', `Unknown format code 'f' for object of type '${ty(v)}'`);
  let s = digits != null ? val(v).toFixed(+digits) : str(v);
  if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const room = +(width || 0);
  if (zero) return s.padStart(room, '0');
  if (side === '^') return s.padStart(s.length + Math.floor((room - s.length) / 2)).padEnd(room);
  return (side || (num(v) ? '>' : '<')) === '>' ? s.padStart(room) : s.padEnd(room);
};
const need = (n, g, a, b = a) => {
  if (g.length < a || g.length > b)
    err(
      'TypeError',
      `${n}() takes ${a === b ? 'exactly ' + a : 'from ' + a + ' to ' + b} argument${a === 1 && b === 1 ? '' : 's'} (${g.length} given)`,
    );
};
const int = (x: any): any =>
  typeof x === 'number' || typeof x === 'boolean'
    ? +x
    : err('TypeError', `'${ty(x)}' object cannot be interpreted as an integer`);
const sorted = (x, kw) => {
  const by = kw.key ? (v: any) => call(kw.key, [v]) : (v: any) => v;
  const down = kw.reverse && truth(kw.reverse);
  return iter(x)
    .map((v: any) => [by(v), v])
    .sort(([p]: any, [q]: any): any => (lt(p, q) ? -1 : lt(q, p) ? 1 : 0) * (down ? -1 : 1))
    .map(([, v]: any) => v);
};
const best =
  (n, s) =>
  (g, kw: any = {}) => {
    const a = g.length === 1 ? iter(g[0]) : g;
    if (!a.length) err('ValueError', `${n}() iterable argument is empty`);
    const by = kw.key ? (v: any) => call(kw.key, [v]) : (v: any) => v;
    return a.reduce((p, q) => ((s ? lt(by(p), by(q), '>') : lt(by(q), by(p))) ? q : p));
  };
const B = {
  print: (g, kw) => {
    const text =
      g.map(str).join(kw.sep != null ? str(kw.sep) : ' ') + (kw.end != null ? str(kw.end) : '\n');
    out += text;
    shown += text;
    if (out.length > 6000) err('RuntimeError', 'that is too much to print');
    return null;
  },
  len: (g) => {
    need('len', g, 1);
    const x = g[0];
    const own = special(x, '__len__');
    if (own) return own.v;
    return typeof x === 'string' || Array.isArray(x)
      ? x.length
      : x instanceof Tup
        ? x.a.length
        : x instanceof Dict || x instanceof PySet
          ? x.m.size
          : x instanceof Rng
            ? iter(x).length
            : err('TypeError', `object of type '${ty(x)}' has no len()`);
  },
  range: (g) => {
    need('range', g, 1, 3);
    const a = g.map(int);
    if (a[2] === 0) err('ValueError', 'range() arg 3 must not be zero');
    return new Rng(a.length > 1 ? a[0] : 0, a.length > 1 ? a[1] : a[0], a[2] ?? 1);
  },
  str: (g) => (g.length ? str(g[0]) : ''),
  int: (g) => {
    const x = g[0] ?? 0;
    if (num(x)) return Math.trunc(val(x));
    if (typeof x === 'string' && /^\s*[-+]?\d+\s*$/.test(x)) return parseInt(x);
    err('ValueError', `invalid literal for int() with base 10: ${repr(x)}`);
  },
  float: (g) => {
    const x = g[0] ?? 0;
    if (num(x)) return new Flt(val(x));
    if (typeof x === 'string' && x.trim() && !isNaN(+x)) return new Flt(+x);
    err('ValueError', `could not convert string to float: ${repr(x)}`);
  },
  bool: (g) => (g.length ? truth(g[0]) : false),
  list: (g) => (g.length ? [...iter(g[0])] : []),
  abs: (g) => {
    const x = g[0];
    return x instanceof Flt
      ? new Flt(Math.abs(x.n))
      : num(x)
        ? Math.abs(+x)
        : err('TypeError', `bad operand type for abs(): '${ty(x)}'`);
  },
  min: best('min', 0),
  max: best('max', 1),
  sum: (g) => iter(g[0]).reduce((a, b) => math('+', a, b), 0),
  sorted: (g, kw) => sorted(g[0], kw),
  round: (g) => {
    const x = val(g[0]),
      d = g[1] || 0,
      k = 10 ** d,
      r = Math.round(x * k),
      h = Math.abs((x * k) % 1) === 0.5 && r % 2 ? r - 1 : r;
    return g.length > 1 && g[0] instanceof Flt ? new Flt(h / k) : h;
  },
  enumerate: (g) => iter(g[0]).map((x, i) => new Tup([i + (g[1] || 0), x])),
  type: (g) =>
    g[0] instanceof Obj ? g[0].c : g[0] instanceof Exc ? new ErrType(g[0].n) : { cls: ty(g[0]) },
  isinstance: (g) => {
    need('isinstance', g, 2);
    const [x, wanted] = g;
    const one = (c: any): boolean =>
      c instanceof Cls
        ? x instanceof Obj && x.c.is(c)
        : c instanceof Tup
          ? c.a.some(one)
          : c instanceof Bi && ['str', 'int', 'float', 'bool', 'list'].includes(c.n)
            ? ty(x) === c.n || (c.n === 'int' && typeof x === 'boolean')
            : err('TypeError', 'isinstance() arg 2 must be a type, a tuple of types, or a union');
    return one(wanted);
  },
  issubclass: (g) => {
    need('issubclass', g, 2);
    if (!(g[0] instanceof Cls)) err('TypeError', 'issubclass() arg 1 must be a class');
    if (!(g[1] instanceof Cls))
      err('TypeError', 'issubclass() arg 2 must be a class, a tuple of classes, or a union');
    return g[0].is(g[1]);
  },
  hasattr: (g) => {
    need('hasattr', g, 2);
    return look(g[0], g[1]) !== undefined;
  },
  set: (g) => new PySet(g.length ? iter(g[0]) : []),
  tuple: (g) => new Tup(g.length ? [...iter(g[0])] : []),
  dict: () => new Dict(),
  zip: (g) => {
    const all = g.map(iter);
    const short = Math.min(...all.map((a) => a.length));
    return Array.from({ length: short }, (_, i) => new Tup(all.map((a) => a[i])));
  },
  any: (g) => iter(g[0]).some(truth),
  all: (g) => iter(g[0]).every(truth),
  reversed: (g) => [...iter(g[0])].reverse(),
  open: (g) => {
    need('open', g, 1, 2);
    const [name, mode = 'r'] = g;
    if (!['r', 'w', 'a'].includes(mode)) err('ValueError', `invalid mode: ${repr(mode)}`);
    if (mode === 'r' && !Object.hasOwn(files, name))
      err('FileNotFoundError', `[Errno 2] No such file or directory: ${repr(name)}`);
    if (mode === 'w' || !Object.hasOwn(files, name)) files[name] = '';
    return new PyFile(name, mode);
  },
  input: (g) => {
    const asks = g.length ? str(g[0]) : '';
    out += asks;
    const answer = typed.shift();
    if (answer === undefined) err('EOFError', 'EOF when reading a line');
    // On a real screen you also see what the person typed.
    shown += `${asks}${answer}\n`;
    return answer;
  },
};
const trim = (s: string, letters: string, start: boolean): string => {
  while (s && letters.includes(start ? s[0] : s.at(-1)!)) s = start ? s.slice(1) : s.slice(0, -1);
  return s;
};
const M = {
  set: {
    add: (x, v) => (x.m.set(key(v), v), null),
    remove: (x, v) => (x.m.delete(key(v)) ? null : err('KeyError', repr(v))),
    discard: (x, v) => (x.m.delete(key(v)), null),
    union: (x, y) => math('|', x, new PySet(iter(y))),
    intersection: (x, y) => math('&', x, new PySet(iter(y))),
  },
  '_io.TextIOWrapper': {
    read: (f) => f.rest(),
    readlines: (f) => iter(f),
    readline: (f) => {
      f.use(false);
      const line = files[f.n].slice(f.at).match(/^[^\n]*\n?/)![0];
      f.at += line.length;
      return line;
    },
    write: (f, text) => {
      f.use(true);
      if (typeof text !== 'string')
        err('TypeError', `write() argument must be str, not ${ty(text)}`);
      files[f.n] += text;
      return text.length;
    },
    close: (f) => ((f.closed = true), null),
  },
  str: {
    upper: (s) => s.toUpperCase(),
    lower: (s) => s.toLowerCase(),
    title: (s) => s.toLowerCase().replace(/[a-z]+/g, (w) => w[0].toUpperCase() + w.slice(1)),
    capitalize: (s) => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase(),
    strip: (s, a) => (a == null ? s.trim() : trim(trim(s, a, true), a, false)),
    lstrip: (s, a) => (a == null ? s.trimStart() : trim(s, a, true)),
    rstrip: (s, a) => (a == null ? s.trimEnd() : trim(s, a, false)),
    splitlines: (s) => (s ? s.replace(/\n$/, '').split('\n') : []),
    isalpha: (s) => /^[A-Za-z]+$/.test(s),
    isupper: (s) => /[A-Z]/.test(s) && !/[a-z]/.test(s),
    split: (s, a) => (a == null ? (s.trim() ? s.trim().split(/\s+/) : []) : s.split(a)),
    join: (s, a) =>
      iter(a)
        .map((x, i) =>
          typeof x === 'string'
            ? x
            : err('TypeError', `sequence item ${i}: expected str instance, ${ty(x)} found`),
        )
        .join(s),
    replace: (s, a, b) => s.split(a).join(b),
    startswith: (s, a) => s.startsWith(a),
    endswith: (s, a) => s.endsWith(a),
    count: (s, a) => s.split(a).length - 1,
    find: (s, a) => s.indexOf(a),
    isdigit: (s) => /^\d+$/.test(s),
  },
  list: {
    append: (l, x) => {
      l.push(x);
      return null;
    },
    pop: (l, i = -1) => {
      if (!l.length) err('IndexError', 'pop from empty list');
      const k = i < 0 ? i + l.length : i;
      if (k < 0 || k >= l.length) err('IndexError', 'pop index out of range');
      return l.splice(k, 1)[0];
    },
    remove: (l, x) => {
      const i = l.findIndex((y) => eq(x, y));
      if (i < 0) err('ValueError', 'list.remove(x): x not in list');
      l.splice(i, 1);
      return null;
    },
    insert: (l, i, x) => {
      l.splice(i, 0, x);
      return null;
    },
    extend: (l, x) => {
      l.push(...iter(x));
      return null;
    },
    sort: (l, kw) => {
      const s = sorted(l, kw);
      l.splice(0, l.length, ...s);
      return null;
    },
    reverse: (l) => {
      l.reverse();
      return null;
    },
    index: (l, x) => {
      const i = l.findIndex((y) => eq(x, y));
      return i < 0 ? err('ValueError', `${repr(x)} is not in list`) : i;
    },
    count: (l, x) => l.filter((y) => eq(x, y)).length,
  },
  dict: {
    get: (d, k, v = null) => (d.m.has(key(k)) ? d.m.get(key(k))[1] : v),
    keys: (d) => [...d.m.values()].map((e) => e[0]),
    values: (d) => [...d.m.values()].map((e) => e[1]),
    items: (d) => [...d.m.values()].map((e) => new Tup(e)),
    update: (d, e) => (e.m.forEach((v, k) => d.m.set(k, v)), null),
    pop: (d, k, v) => {
      const q = key(k);
      if (!d.m.has(q)) return v !== undefined ? v : err('KeyError', repr(k));
      const r = d.m.get(q)[1];
      d.m.delete(q);
      return r;
    },
  },
};
/* evaluator */
const BR = {},
  CT = {};
class Ret {
  [field: string]: any;
  constructor(v) {
    this.v = v;
  }
}
const at = (a, b) => {
  if (a instanceof Dict) {
    const e = a.m.get(key(b));
    return e ? e[1] : err('KeyError', repr(b));
  }
  const s = a instanceof Tup ? a.a : a instanceof Rng ? iter(a) : a;
  if (typeof s !== 'string' && !Array.isArray(s))
    err('TypeError', `'${ty(a)}' object is not subscriptable`);
  if (typeof b !== 'number')
    err(
      'TypeError',
      `${typeof s === 'string' ? 'string' : ty(a)} indices must be integers${typeof s === 'string' ? ', not' : ' or slices, not'} ${typeof s === 'string' ? `'${ty(b)}'` : ty(b)}`,
    );
  const i = b < 0 ? b + s.length : b;
  return i < 0 || i >= s.length
    ? err('IndexError', `${typeof s === 'string' ? 'string' : ty(a)} index out of range`)
    : s[i];
};
/** Finds what comes after a dot: moss.name. Gives back undefined if there is no such thing. */
const look = (a: any, n: string): any => {
  if (a instanceof Obj || a instanceof Super) {
    if (a instanceof Obj && a.a.has(n)) return a.a.get(n);
    const found = a.c?.find(n);
    if (found instanceof Fn) return new Bound(found, a instanceof Super ? a.self : a);
    // Every class can be started with super().__init__(), even if there is nothing above it.
    if (found === undefined && a instanceof Super && n === '__init__')
      return new Bi('__init__', () => null);
    return found === undefined && a instanceof Obj && n === '__class__' ? a.c : found;
  }
  if (a instanceof Cls) return n === '__name__' ? a.n : a.find(n);
  if (a?.cls && n === '__name__') return a.cls;
  if (a instanceof Mod) return a.m[n];
  if (a instanceof ErrType && n === '__name__') return a.n;
  const m = M[ty(a)];
  if (!m || !Object.hasOwn(m, n)) return undefined;
  return new Bi(n, (g, kw) => (m === M.list && n === 'sort' ? m[n](a, kw) : m[n](a, ...g)));
};
/** Makes a new object from a class, and hands it to __init__. */
const build = (c: Cls, g: any[], kw: any) => {
  const made = new Obj(c);
  const init = c.find('__init__');
  if (init instanceof Fn) {
    const r = call(init, [made, ...g], kw);
    if (r !== null) err('TypeError', `__init__() should return None, not '${ty(r)}'`);
  } else if (g.length || Object.keys(kw).length) err('TypeError', `${c.n}() takes no arguments`);
  return made;
};
const call = (f, g, kw: any = {}) => {
  if (f instanceof Bi) return f.f(g, kw);
  if (f instanceof Cls) return build(f, g, kw);
  if (f instanceof ErrType) return new Exc(f.n, g.length ? str(g[0]) : '');
  if (f instanceof Bound) return call(f.f, [f.self, ...g], kw);
  if (f instanceof Obj && f.c.find('__call__')) return call(f.c.find('__call__'), [f, ...g], kw);
  if (!(f instanceof Fn)) err('TypeError', `'${ty(f)}' object is not callable`);
  const L = new Map(),
    miss = [];
  const least = f.p.filter(([, d]) => !d).length;
  if (g.length > f.p.length)
    err(
      'TypeError',
      `${f.n}() takes ${least < f.p.length ? `from ${least} to ` : ''}${f.p.length} positional argument${f.p.length === 1 ? '' : 's'} but ${g.length} ${g.length === 1 ? 'was' : 'were'} given`,
    );
  for (const n of Object.keys(kw)) {
    const at = f.p.findIndex(([name]) => name === n);
    if (at < 0) err('TypeError', `${f.n}() got an unexpected keyword argument '${n}'`);
    if (at < g.length) err('TypeError', `${f.n}() got multiple values for argument '${n}'`);
  }
  f.p.forEach(([n, d], i) => {
    if (i < g.length) L.set(n, g[i]);
    else if (Object.hasOwn(kw, n)) L.set(n, kw[n]);
    else if (d) L.set(n, d.v);
    else miss.push(`'${n}'`);
  });
  if (miss.length)
    err(
      'TypeError',
      `${f.n}() missing ${miss.length} required positional argument${miss.length > 1 ? 's' : ''}: ${miss.length > 1 ? miss.slice(0, -1).join(', ') + (miss.length > 2 ? ',' : '') + ' and ' + miss.at(-1) : miss[0]}`,
    );
  if (++depth > 200) {
    depth = 0;
    err('RecursionError', 'maximum recursion depth exceeded');
  }
  try {
    const r = run(f.b, { L, G: f.G, W: f.W, C: f.C, S: g[0], O: f.O, GL: f.GL });
    return r instanceof Ret ? r.v : null;
  } finally {
    depth--;
  }
};
let depth = 0;
const get = (n, E) => {
  if (E.L?.has(n)) return E.L.get(n);
  if (E.W?.has(n) && !E.GL?.has(n))
    err(
      'UnboundLocalError',
      `cannot access local variable '${n}' where it is not associated with a value`,
    );
  if (!E.GL?.has(n)) for (let o = E.O; o; o = o.O) if (o.L.has(n)) return o.L.get(n);
  if (E.G.has(n)) return E.G.get(n);
  if (Object.hasOwn(PARENT, n)) return new ErrType(n);
  if (n === '__name__') return '__main__';
  if (Object.hasOwn(B, n)) return new Bi(n, B[n]);
  const near = [...E.G.keys(), ...Object.keys(B)].find((k) => k.toLowerCase() === n.toLowerCase());
  err('NameError', `name '${n}' is not defined${near ? `. Did you mean: '${near}'?` : ''}`);
};
const ev = (e, E) => {
  if (++steps > 60000) err('Stopped', 'this code never finishes');
  switch (e.t) {
    case 'c':
      return e.v;
    case 'n':
      return get(e.n, E);
    case 'list':
      return e.a.map((x) => ev(x, E));
    case 'tup':
      return new Tup(e.a.map((x) => ev(x, E)));
    case 'pset':
      return new PySet(e.a.map((x) => ev(x, E)));
    case 'lambda': {
      const f = makeFn('<lambda>', e, E);
      return f;
    }
    case 'dict': {
      const d = new Dict();
      for (const [k, v] of e.a) {
        const q = ev(k, E);
        d.m.set(key(q), [q, ev(v, E)]);
      }
      return d;
    }
    case 'fs':
      return e.p.map((x) => (typeof x === 'string' ? x : fmt(ev(x.e, E), x.f))).join('');
    case 'tern':
      return truth(ev(e.c, E)) ? ev(e.a, E) : ev(e.b, E);
    case 'or': {
      const a = ev(e.a, E);
      return truth(a) ? a : ev(e.b, E);
    }
    case 'and': {
      const a = ev(e.a, E);
      return truth(a) ? ev(e.b, E) : a;
    }
    case 'not':
      return !truth(ev(e.a, E));
    case 'neg': {
      const a = ev(e.a, E);
      return a instanceof Flt
        ? new Flt(-a.n)
        : num(a)
          ? 0 - +a
          : err('TypeError', `bad operand type for unary -: '${ty(a)}'`);
    }
    case 'cmp': {
      let a = ev(e.a, E);
      for (const [o, x] of e.r) {
        const b = ev(x, E);
        let r;
        switch (o) {
          case '==':
            r = eq(a, b);
            break;
          case '!=':
            r = !eq(a, b);
            break;
          case '<':
            r = lt(a, b);
            break;
          case '>':
            r = lt(b, a, '<') && true;
            break;
          case '<=':
            r = !lt(b, a);
            break;
          case '>=':
            r = !lt(a, b);
            break;
          case 'is':
            r = a === b;
            break;
          case 'is not':
            r = a !== b;
            break;
          default:
            r =
              typeof b === 'string'
                ? typeof a === 'string'
                  ? b.includes(a)
                  : err('TypeError', `'in <string>' requires string as left operand, not ${ty(a)}`)
                : b instanceof Dict
                  ? b.m.has(key(a))
                  : num(b) || b === null
                    ? err('TypeError', `argument of type '${ty(b)}' is not a container or iterable`)
                    : iter(b).some((y) => eq(a, y));
            if (o === 'not in') r = !r;
        }
        if (!r) return false;
        a = b;
      }
      return true;
    }
    case 'bin':
      return math(e.o, ev(e.a, E), ev(e.b, E));
    case 'idx':
      return at(ev(e.a, E), ev(e.b, E));
    case 'slice': {
      const a = ev(e.a, E),
        s = a instanceof Tup ? a.a : a,
        n = s?.length;
      if (n == null) err('TypeError', `'${ty(a)}' object is not subscriptable`);
      const st = e.st ? int(ev(e.st, E)) : 1,
        q = [...s],
        c = (x, d) => {
          if (!x) return d;
          let v = int(ev(x, E));
          if (v < 0) v += n;
          return Math.max(st < 0 ? -1 : 0, Math.min(st < 0 ? n - 1 : n, v));
        },
        r = [];
      if (!st) err('ValueError', 'slice step cannot be zero');
      for (
        let i = c(e.lo, st < 0 ? n - 1 : 0), z = c(e.hi, st < 0 ? -1 : n);
        st > 0 ? i < z : i > z;
        i += st
      )
        r.push(q[i]);
      return typeof s === 'string' ? r.join('') : a instanceof Tup ? new Tup(r) : r;
    }
    case 'comp': {
      const r = [],
        L = new Map(E.L || []),
        E2 = { L, G: E.G, C: E.C, S: E.S, O: E.O, GL: E.GL };
      for (const x of iter(ev(e.it, E))) {
        put(e.v, x, E2);
        if (!e.c || truth(ev(e.c, E2))) r.push(ev(e.e, E2));
      }
      return r;
    }
    case 'attr': {
      const a = ev(e.a, E),
        found = look(a, e.n);
      if (found === undefined)
        err(
          'AttributeError',
          a instanceof Cls
            ? `type object '${a.n}' has no attribute '${e.n}'`
            : a instanceof Mod
              ? `module '${a.n}' has no attribute '${e.n}'`
              : `'${ty(a)}' object has no attribute '${e.n}'`,
        );
      return found;
    }
    case 'call': {
      if (e.f.t === 'n' && e.f.n === 'super' && !e.g.length) {
        if (!(E.S instanceof Obj) || !E.C) err('RuntimeError', 'super(): no arguments');
        return new Super(E.C.base, E.S);
      }
      const f = ev(e.f, E),
        g = e.g.map((x) => ev(x, E)),
        kw = {};
      for (const k in e.kw) kw[k] = ev(e.kw[k], E);
      return call(f, g, kw);
    }
  }
};
const put = (t, v, E) => {
  if (t.t === 'n') (E.GL?.has(t.n) ? E.G : E.L || E.G).set(t.n, v);
  else if (t.t === 'tup') {
    const a = iter(v);
    if (a.length !== t.a.length)
      err(
        'ValueError',
        a.length > t.a.length
          ? `too many values to unpack (expected ${t.a.length})`
          : `not enough values to unpack (expected ${t.a.length}, got ${a.length})`,
      );
    t.a.forEach((x, i) => put(x, a[i], E));
  } else if (t.t === 'idx') {
    const a = ev(t.a, E),
      b = ev(t.b, E);
    if (a instanceof Dict) a.m.set(key(b), [b, v]);
    else if (Array.isArray(a)) {
      const i = int(b),
        k = i < 0 ? i + a.length : i;
      if (k < 0 || k >= a.length) err('IndexError', 'list assignment index out of range');
      a[k] = v;
    } else err('TypeError', `'${ty(a)}' object does not support item assignment`);
  } else if (t.t === 'attr') {
    const a = ev(t.a, E);
    if (a instanceof Obj) a.a.set(t.n, v);
    else if (a instanceof Cls) a.m.set(t.n, v);
    else
      err(
        'AttributeError',
        look(a, t.n) === undefined
          ? `'${ty(a)}' object has no attribute '${t.n}' and no __dict__ for setting new attributes`
          : `'${ty(a)}' object attribute '${t.n}' is read-only`,
      );
  } else err('SyntaxError', 'cannot assign to that');
};
/** The errors that are being handled right now, for a bare `raise`. */
let caught: Exc[] = [];
const wr = (b) => {
  const s = new Set(),
    w = (x) => {
      if (x.t === 'n') s.add(x.n);
      if (x.t === 'tup') x.a.forEach(w);
    };
  const go = (q) =>
    q.forEach((x) => {
      if (x.t === 'set' || x.t === 'aug') w(x.a);
      if (x.t === 'for') w(x.v);
      const own = x.t === 'def' || x.t === 'class';
      if (own) s.add(x.n);
      if (x.b && !own) go(x.b);
      if (x.t === 'if') {
        x.c.forEach((c) => go(c[1]));
        if (x.e) go(x.e);
      }
      if (x.t === 'try') {
        x.h.forEach((h) => {
          if (h.as) s.add(h.as);
          go(h.b);
        });
        if (x.e) go(x.e);
        if (x.f) go(x.f);
      }
      if (x.t === 'with' && x.as) s.add(x.as);
      if (x.t === 'import') (x.names || [x.as]).forEach((n) => s.add(n));
    });
  go(b);
  return s;
};
/** Every name that a function calls `global`. */
const globals = (b: any[]): string[] =>
  b.flatMap((x) =>
    x.t === 'global'
      ? x.names
      : x.t === 'if'
        ? [...x.c.flatMap((c) => globals(c[1])), ...globals(x.e || [])]
        : x.b && x.t !== 'def' && x.t !== 'class'
          ? globals(x.b)
          : [],
  );
/** Makes a function that remembers where it was written, so that it can see the names around it. */
const makeFn = (n: string, s: any, E: any) => {
  // A default value is worked out once, when Python reads the def.
  const p = s.p.map(([name, d]) => [name, d ? { v: ev(d, E) } : null]);
  const f = new Fn(n, p, s.b);
  f.G = E.G;
  f.W = wr(s.b);
  f.GL = new Set(globals(s.b));
  f.O = E.L && !E.K ? { L: E.L, O: E.O } : E.O;
  return f;
};
/**
 * Chance, from a starting number. The same `world.seed` always gives the same numbers, so that a
 * saved game can be replayed.
 */
let seed = 0;
const chance = (): number => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const MODULES: Record<string, () => Mod> = {
  random: () => {
    const below = (n: number) => Math.floor(chance() * n);
    const shuffled = (list: any[]) => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = below(i + 1);
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    };
    const make: Record<string, (...g: any[]) => any> = {
      random: () => new Flt(chance()),
      randint: (a, b) => {
        if (int(b) < int(a)) err('ValueError', `empty range in randrange(${a}, ${b + 1})`);
        return a + below(b - a + 1);
      },
      randrange: (a, b) => (b === undefined ? below(int(a)) : int(a) + below(int(b) - a)),
      choice: (list) => {
        const all = typeof list === 'string' ? [...list] : iter(list);
        return all.length
          ? all[below(all.length)]
          : err('IndexError', 'Cannot choose from an empty sequence');
      },
      shuffle: (list) => (shuffled(list), null),
      sample: (list, n) => {
        if (n > iter(list).length)
          err('ValueError', 'Sample larger than population or is negative');
        return shuffled([...iter(list)]).slice(0, int(n));
      },
    };
    const needs: Record<string, [number, number]> = { random: [0, 0], randrange: [1, 2] };
    return new Mod(
      'random',
      Object.fromEntries(
        Object.entries(make).map(([n, f]) => [
          n,
          new Bi(n, (g) => {
            const [least, most] = needs[n] || [f.length, f.length];
            need(n, g, least, most);
            return f(...g);
          }),
        ]),
      ),
    );
  },
  math: () => {
    const one = (n: string, f: (x: number) => any) =>
      new Bi(n, (g) => {
        need(n, g, 1);
        if (!num(g[0])) err('TypeError', `must be real number, not ${ty(g[0])}`);
        return f(val(g[0]));
      });
    return new Mod('math', {
      pi: new Flt(Math.PI),
      sqrt: one('sqrt', (x) =>
        x < 0 ? err('ValueError', 'math domain error') : new Flt(Math.sqrt(x)),
      ),
      floor: one('floor', Math.floor),
      ceil: one('ceil', Math.ceil),
      hypot: new Bi('hypot', (g) => new Flt(Math.hypot(...g.map(val)))),
    });
  },
};
const run = (b, E) => {
  for (const s of b) {
    line = s.l;
    if (++steps > 60000) err('Stopped', 'this code never finishes');
    let r;
    switch (s.t) {
      case 'ex':
        ev(s.e, E);
        break;
      case 'set':
        put(s.a, ev(s.e, E), E);
        break;
      case 'aug': {
        const a = ev(s.a, E),
          v = ev(s.e, E);
        if (Array.isArray(a) && s.o === '+') {
          a.push(...iter(v));
        } else put(s.a, math(s.o, a, v, s.o + '='), E);
        break;
      }
      case 'pass':
        break;
      case 'break':
        return BR;
      case 'cont':
        return CT;
      case 'ret':
        return new Ret(s.e ? ev(s.e, E) : null);
      case 'def': {
        const f = makeFn(s.n, s, E);
        (E.L || E.G).set(s.n, f);
        break;
      }
      case 'class': {
        const isObject = s.base?.t === 'n' && s.base.n === 'object';
        const base = s.base && !isObject ? ev(s.base, E) : null;
        if (base && !(base instanceof Cls))
          err('TypeError', 'in this story, a class can only be based on a class that you wrote');
        const inside = new Map();
        run(s.b, { L: inside, G: E.G, O: E.L && !E.K ? { L: E.L, O: E.O } : E.O, K: true });
        const made = new Cls(s.n, base, inside);
        for (const f of inside.values())
          if (f instanceof Fn && !f.C) {
            f.C = made;
            f.n = `${s.n}.${f.n}`;
          }
        (E.L || E.G).set(s.n, made);
        break;
      }
      case 'global':
        break;
      case 'import': {
        const module = Object.hasOwn(MODULES, s.n)
          ? MODULES[s.n]()
          : err('ModuleNotFoundError', `No module named '${s.n}'`);
        if (!s.names) put({ t: 'n', n: s.as }, module, E);
        else
          for (const n of s.names) {
            if (!Object.hasOwn(module.m, n))
              err('ImportError', `cannot import name '${n}' from '${s.n}'`);
            put({ t: 'n', n }, module.m[n], E);
          }
        break;
      }
      case 'raise': {
        const x = s.e ? ev(s.e, E) : caught.at(-1);
        if (!x) err('RuntimeError', 'No active exception to reraise');
        const e = x instanceof ErrType ? new Exc(x.n, '') : x;
        if (!(e instanceof Exc)) err('TypeError', 'exceptions must derive from BaseException');
        err(e.n, e.m, s.l);
        break;
      }
      case 'assert':
        if (!truth(ev(s.e, E))) err('AssertionError', s.m ? str(ev(s.m, E)) : '');
        break;
      case 'del': {
        if (s.a.t === 'n') {
          get(s.a.n, E);
          (E.L?.has(s.a.n) ? E.L : E.G).delete(s.a.n);
        } else if (s.a.t === 'idx') {
          const a = ev(s.a.a, E),
            b = ev(s.a.b, E);
          at(a, b);
          if (a instanceof Dict) a.m.delete(key(b));
          else if (Array.isArray(a)) a.splice(b < 0 ? b + a.length : b, 1);
          else err('TypeError', `'${ty(a)}' object doesn't support item deletion`);
        } else err('SyntaxError', 'cannot delete that');
        break;
      }
      case 'with': {
        const f = ev(s.e, E);
        if (!(f instanceof PyFile))
          err('TypeError', `'${ty(f)}' object does not support the context manager protocol`);
        if (s.as) put({ t: 'n', n: s.as }, f, E);
        try {
          r = run(s.b, E);
        } finally {
          f.closed = true;
        }
        if (r) return r;
        break;
      }
      case 'try': {
        try {
          try {
            r = run(s.b, E);
            if (!r && s.e) r = run(s.e, E);
          } catch (x: any) {
            // Code that Python cannot read, or that never ends, cannot be caught.
            if (!(x instanceof PyErr) || !Object.hasOwn(PARENT, x.t)) throw x;
            const handler = s.h.find((h) => {
              if (!h.kind) return true;
              const kind = ev(h.kind, E);
              return (kind instanceof Tup ? kind.a : [kind]).some((k) =>
                k instanceof ErrType
                  ? isKind(x.t, k.n)
                  : err(
                      'TypeError',
                      'catching classes that do not inherit from BaseException is not allowed',
                    ),
              );
            });
            if (!handler) throw x;
            const e = new Exc(x.t, x.message);
            if (handler.as) put({ t: 'n', n: handler.as }, e, E);
            caught.push(e);
            r = run(handler.b, E);
            caught.pop();
          }
        } finally {
          const last = s.f ? run(s.f, E) : 0;
          if (last) r = last;
        }
        if (r) return r;
        break;
      }
      case 'if': {
        const c = s.c.find(([c]) => ((line = s.l), truth(ev(c, E))));
        r = c ? run(c[1], E) : s.e ? run(s.e, E) : 0;
        if (r) return r;
        break;
      }
      case 'while':
        while (((line = s.l), truth(ev(s.c, E)))) {
          r = run(s.b, E);
          if (r === BR) break;
          if (r instanceof Ret) return r;
        }
        break;
      case 'for':
        for (const x of [...iter(ev(s.it, E))]) {
          put(s.v, x, E);
          r = run(s.b, E);
          if (r === BR) break;
          if (r instanceof Ret) return r;
        }
        break;
    }
  }
  return 0;
};
const from = (x) =>
  Array.isArray(x)
    ? x.map(from)
    : x && typeof x === 'object'
      ? Object.entries(x).reduce((d, [k, v]) => (d.m.set('s' + k, [k, from(v)]), d), new Dict())
      : x;
/** A Python value as a JavaScript one. Objects can point at each other in a circle, so it stops at some point. */
const to = (x: any, deep = 0): any => {
  const more = (y: any) => to(y, deep + 1);
  if (x instanceof Flt) return x.n;
  if (Array.isArray(x)) return x.map(more);
  if (x instanceof Tup) return x.a.map(more);
  if (x instanceof Dict)
    return Object.fromEntries([...x.m.values()].map(([k, v]) => [str(k), more(v)]));
  if (x instanceof PySet) return { set: [...x.m.values()].map(more) };
  if (x instanceof Fn) return 'function';
  if (x instanceof Obj)
    return deep > 4
      ? { is: x.c.n }
      : { is: x.c.n, ...Object.fromEntries([...x.a].map(([k, v]) => [k, more(v)])) };
  return x instanceof Cls ? `class ${x.n}` : x;
};
/**
 * Runs a program. `vars` are variables that already exist when it starts, `world.files` are the
 * files it can open, and `world.input` is what the person at the keyboard types.
 */
export const runPython = (
  src,
  vars = {},
  world: { files?: Record<string, string>; input?: string[]; seed?: number } = {},
) => {
  out = '';
  shown = '';
  caught = [];
  // Neighbouring seeds should not give neighbouring numbers.
  seed = Math.imul((world.seed || 0) + 1, 0x9e3779b1);
  files = { ...world.files };
  typed = [...(world.input || [])];
  steps = 0;
  depth = 0;
  objects = 0;
  line = 1;
  const G = new Map(Object.entries(vars).map(([k, v]) => [k, from(v)])),
    R: any = { out: '', src, err: null };
  try {
    const P = parse(src);
    const r = run(P, { L: null, G });
    if (r instanceof Ret) err('SyntaxError', "'return' outside function");
    if (r) err('SyntaxError', "'break' outside loop");
  } catch (x) {
    if (!(x instanceof PyErr)) {
      if (x instanceof RangeError)
        x = new PyErr('RecursionError', 'maximum recursion depth exceeded', line);
      else throw x;
    }
    R.err = { t: x.t, m: x.message, l: x.l };
  }
  R.out = out;
  R.shown = shown;
  R.files = { ...files };
  /** Every variable that holds something you could draw, in the order they were made. */
  R.vars = () =>
    [...G]
      .filter(
        ([, v]) =>
          !(v instanceof Fn || v instanceof Cls || v instanceof Mod || v instanceof PyFile),
      )
      .map(([name, v]) => ({ name, type: ty(v), value: to(v), text: repr(v) }));
  R.v = (n) => (G.has(n) ? to(G.get(n)) : undefined);
  R.t = (n) => (G.has(n) ? ty(G.get(n)) : undefined);
  /** Tries one more line after the program, and gives back its value. `before` runs first. */
  R.ask = (code: string, before = '') => {
    files = { ...R.files };
    typed = [];
    out = '';
    steps = 0;
    depth = 0;
    try {
      const extra = new Map(G);
      run(parse(`${before}\nanswer = ${code}`), { L: null, G: extra });
      return { v: to(extra.get('answer')), out };
    } catch (x) {
      return { err: x.message, kind: x.t, out };
    }
  };
  /** Every class in the program with its methods, and every object that has a name or is in a list. */
  R.classes = () =>
    [...G.values()]
      .filter((x) => x instanceof Cls)
      .map((c) => ({
        name: c.n,
        base: c.base?.n,
        methods: [...c.m].filter(([, f]) => f instanceof Fn).map(([n]) => n),
      }));
  R.objects = () => {
    const found = new Set<Obj>();
    for (const x of G.values())
      for (const y of Array.isArray(x) ? x : [x]) if (y instanceof Obj) found.add(y);
    return [...found].map((x) => to(x));
  };
  R.call = (n, ...a) => {
    out = '';
    steps = 0;
    depth = 0;
    try {
      const v = to(call(G.get(n), a.map(from)));
      return { v, out };
    } catch (x) {
      return { err: x.message, out };
    }
  };
  return R;
};
