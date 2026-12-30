/** The tools that read text: cat, grep, sort, sed, awk and friends. */
import { state } from '../state';
import { byName, look, may, write } from './files';
import { runAwk } from './awk';
import { runSed } from './sed';
import { call, Problem, readAll, Running, tools, type Io } from './run';

/** Stops a tool with a message. */
export const stop = (message: string, code = 1): never => {
  throw new Problem(message, code);
};
export const usage = (name: string, letter: string): never =>
  stop(
    letter.startsWith('--')
      ? `${name}: unrecognized option '${letter}'\nTry '${name} --help' for more information.`
      : `${name}: invalid option -- '${letter}'\nTry '${name} --help' for more information.`,
    name === 'ls' || name === 'grep' ? 2 : 1,
  );

/**
 * Sorts the words into options and the rest. `takes` are the letters that need a value, like -n 5.
 * Long names can be given as { recursive: 'r' }.
 */
export function options(
  name: string,
  args: string[],
  known: string,
  takes = '',
  long: Record<string, string> = {},
): { has: Record<string, string | true>; rest: string[] } {
  const has: Record<string, string | true> = {};
  const rest: string[] = [];
  let only = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (only || arg === '-' || arg[0] !== '-') rest.push(arg);
    else if (arg === '--') only = true;
    else if (arg.startsWith('--')) {
      const [word, value] = arg.slice(2).split('=');
      if (!Object.hasOwn(long, word)) usage(name, arg);
      has[long[word]] = value ?? true;
    } else
      for (let j = 1; j < arg.length; j++) {
        const letter = arg[j];
        if (takes.includes(letter)) {
          const value = arg.slice(j + 1) || args[++i];
          if (value === undefined) stop(`${name}: option requires an argument -- '${letter}'`);
          has[letter] = value;
          break;
        }
        if (!known.includes(letter)) usage(name, letter);
        has[letter] = true;
      }
  }
  return { has, rest };
}

/** The text of a file, or what came through the pipe. */
export function textOf(name: string, path: string, io: Io): string | null {
  if (path === '-') return readAll(io);
  const found = look(path);
  const problem =
    found.err ??
    (found.node!.d ? 'Is a directory' : may(found.node!, 4) ? undefined : 'Permission denied');
  if (problem) {
    io.err(`${name}: ${name === 'sed' ? "can't read " : ''}${path}: ${problem}\n`);
    return null;
  }
  state.read.push(found.parts!.at(-1));
  return found.node!.t || '';
}
/** All files one after the other. `bad` says if one of them could not be read. */
function inputs(name: string, paths: string[], io: Io): { list: [string, string][]; bad: boolean } {
  if (!paths.length) {
    if (!io.in) stop(`${name}: it waits for you to type something`, 130);
    return { list: [['-', readAll(io)]], bad: false };
  }
  const list = paths
    .map((path) => [path, textOf(name, path, io)] as [string, string | null])
    .filter((pair): pair is [string, string] => pair[1] !== null);
  return { list, bad: list.length < paths.length };
}
export const linesOf = (text: string) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'));
const print = (io: Io, lines: string[]) => lines.length && io.out(lines.join('\n') + '\n');

tools.cat = (args, io) => {
  const { has, rest } = options('cat', args, 'nA', '', { number: 'n' });
  const { list, bad } = inputs('cat', rest, io);
  let n = 0;
  for (const [, text] of list)
    io.out(
      has.n
        ? linesOf(text)
            .map((line) => `${String(++n).padStart(6)}\t${line}\n`)
            .join('')
        : text,
    );
  return +bad;
};
tools.less = tools.more = (args, io) => {
  const { list, bad } = inputs(
    'less',
    args.filter((arg) => arg[0] !== '-' || arg === '-'),
    io,
  );
  list.forEach(([, text]) => io.out(text));
  if (io.screen && !bad)
    state.tips.push(
      'On a real computer, <code>less</code> shows one page at a time. Space goes on, <b>b</b> goes back, <b>/word</b> searches, and <b>q</b> closes it.',
    );
  return +bad;
};
const part = (name: string, end: boolean) => {
  tools[name] = (given, io) => {
    const args = given.map((arg, i) =>
      given[i - 1] === '-n' ? arg : arg.replace(/^-(\d+)$/, '-n$1'),
    );
    const { has, rest } = options(name, args, 'qf', 'nc', { lines: 'n', follow: 'f' });
    const { list, bad } = inputs(name, rest, io);
    const asked = String(has.n ?? 10);
    if (!/^[-+]?\d+$/.test(asked)) stop(`${name}: invalid number of lines: '${asked}'`);
    const n = Math.abs(+asked);
    list.forEach(([path, text], i) => {
      if (list.length > 1 && !has.q) io.out(`${i ? '\n' : ''}==> ${path} <==\n`);
      const all = linesOf(text);
      const some = end
        ? asked[0] === '+'
          ? all.slice(n - 1)
          : n
            ? all.slice(-n)
            : []
        : asked[0] === '-'
          ? all.slice(0, -n)
          : all.slice(0, n);
      print(io, some);
      state.part = { all, n, end };
    });
    if (has.f && !bad) throw new Running(`${name} ${given.join(' ')}`);
    return +bad;
  };
};
part('head', false);
part('tail', true);

tools.wc = (args, io) => {
  const { has, rest } = options('wc', args, 'lwcm', '', { lines: 'l', words: 'w', bytes: 'c' });
  const { list, bad } = inputs('wc', rest, io);
  const every = !has.l && !has.w && !has.c && !has.m;
  const rows = list.map(([path, text]) => {
    const numbers = [
      (every || has.l) && (text.match(/\n/g) || []).length,
      (every || has.w) && (text.match(/\S+/g) || []).length,
      ((every || has.c || has.m) && path !== '-' && look(path).node?.size) ||
        new TextEncoder().encode(text).length,
    ];
    return {
      path,
      numbers: [every || has.l, every || has.w, every || has.c || has.m].flatMap((wanted, i) =>
        wanted ? [numbers[i] as number] : [],
      ),
    };
  });
  if (rows.length > 1)
    rows.push({
      path: 'total',
      numbers: rows[0].numbers.map((_, i) => rows.reduce((all, row) => all + row.numbers[i], 0)),
    });
  // Real wc makes the columns as wide as the biggest number, or 7 if it reads from a pipe.
  const alone = rows.length === 1 && rows[0].numbers.length === 1;
  const wide = alone
    ? 0
    : rest.length
      ? String(
          list.reduce(
            (all, [path, text]) =>
              all + (look(path).node?.size || new TextEncoder().encode(text).length),
            0,
          ),
        ).length
      : 7;
  for (const { path, numbers } of rows)
    io.out(
      numbers.map((n) => String(n).padStart(wide)).join(' ') +
        (path === '-' ? '' : ' ' + path) +
        '\n',
    );
  return +bad;
};

/** Old grep and sed patterns write \( \) \+ where newer ones write ( ) +. */
export function pattern(source: string, extended: boolean): string {
  let text = source
    .replace(
      /\[:(\w+):\]/g,
      (_, name) =>
        ({
          digit: '0-9',
          alpha: 'A-Za-z',
          alnum: 'A-Za-z0-9',
          upper: 'A-Z',
          lower: 'a-z',
          space: '\\s',
          punct: '!-\\/:-@\\[-`{-~',
        })[name as string] || '',
    )
    .replace(/\\([<>])/g, '\\b');
  if (extended) return text;
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '[') {
      const end = text.indexOf(']', i + 2);
      if (end > 0) {
        out += text.slice(i, end + 1);
        i = end;
        continue;
      }
    }
    if (c === '\\' && /[(){}+?|]/.test(text[i + 1] || '')) out += text[++i];
    else if (c === '\\') out += c + (text[++i] || '');
    else if (/[(){}+?|]/.test(c)) out += '\\' + c;
    else if (c === '*' && (i === 0 || text[i - 1] === '^')) out += '\\*';
    else out += c;
  }
  return out;
}

tools.grep = (args, io) => {
  const { has, rest } = options('grep', args, 'invcrRlLEFwoqhHs', 'eABCm', {
    'ignore-case': 'i',
    'line-number': 'n',
    'invert-match': 'v',
    count: 'c',
    recursive: 'r',
    color: 'z',
    'extended-regexp': 'E',
  });
  const wanted = (has.e as string) ?? rest.shift();
  if (wanted === undefined)
    return stop(
      "Usage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.",
      2,
    );
  let source = has.F ? wanted.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : pattern(wanted, !!has.E);
  if (has.w) source = `\\b(?:${source})\\b`;
  let re: RegExp;
  try {
    re = new RegExp(source, has.i ? 'i' : '');
  } catch {
    return stop('grep: Invalid regular expression', 2);
  }
  const all = new RegExp(source, has.i ? 'gi' : 'g');
  const deep = has.r || has.R;
  /** A file with its text, or what is wrong with it. */
  const files: [string, string, string?][] = [];
  let bad = false;
  if (!rest.length && !deep) files.push(...inputs('grep', [], io).list);
  const walk = (path: string) => {
    const found = look(path);
    if (found.err === undefined && found.node.d) {
      if (!deep) return void ((bad = true), io.err(`grep: ${path}: Is a directory\n`));
      if (!may(found.node, 4))
        return void ((bad = true), io.err(`grep: ${path}: Permission denied\n`));
      for (const name of Object.keys(found.node.d).sort(byName))
        walk(`${path.replace(/\/$/, '')}/${name}`);
      return;
    }
    let problem = '';
    const text = textOf('grep', path, { ...io, err: (message) => (problem = message) });
    if (text === null) bad = true;
    files.push([path, text || '', has.s ? '' : problem]);
  };
  if (deep && !rest.length) {
    const here = look('.').node!.d!;
    for (const name of Object.keys(here).sort(byName)) walk(name);
  }
  rest.forEach(walk);
  const names = !has.h && (has.H || deep || rest.length > 1);
  const [before, after] = [+(has.B || has.C || 0), +(has.A || has.C || 0)];
  let hits = 0;
  const found: string[] = [];
  const seen: string[] = [];
  let printed = false;
  for (const [path, text, problem] of files) {
    if (problem) io.err(problem);
    if (problem) continue;
    const lines = linesOf(text);
    seen.push(...lines);
    const fits = lines.map((line) => re.test(line) !== !!has.v);
    let n = fits.filter(Boolean).length;
    if (has.m) n = Math.min(n, +has.m);
    hits += n;
    found.push(...lines.filter((_, i) => fits[i]));
    if (has.q) continue;
    if (has.l) {
      if (n) io.out(path + '\n');
      continue;
    }
    if (has.c) {
      io.out(`${names ? path + ':' : ''}${n}\n`);
      continue;
    }
    let last = -1;
    let left = has.m ? +has.m : Infinity;
    lines.forEach((line, i) => {
      const near = fits.slice(Math.max(0, i - after), i + before + 1).some(Boolean);
      if (!near || (fits[i] && left-- <= 0)) return;
      if ((before || after) && printed && i > last + 1) io.out('--\n');
      if ((before || after) && last === -1 && printed) printed = true;
      last = i;
      printed = true;
      const sign = fits[i] ? ':' : '-';
      const start = (names ? path + sign : '') + (has.n ? i + 1 + sign : '');
      const pieces = has.o ? line.match(all) || [] : [line];
      for (const piece of pieces)
        io.out(
          start + piece + '\n',
          (start && mark(start, piece, has.v ? null : all)) || mark('', piece, has.v ? null : all),
        );
    });
  }
  state.grep = { hits: found, all: seen, word: wanted };
  if (!hits && !bad && io.screen)
    state.tips.push(
      'Nothing matched, so <code>grep</code> says nothing. Capital letters count, unless you add <code>-i</code>.',
    );
  return hits ? (bad ? 2 : 0) : bad ? 2 : 1;
};
const safe = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** The match in color. */
const mark = (start: string, line: string, re: RegExp | null) => {
  if (!re) return safe(start + line) + '\n';
  let html = safe(start);
  let at = 0;
  for (const m of line.matchAll(re)) {
    if (!m[0]) continue;
    html += safe(line.slice(at, m.index)) + `<b>${safe(m[0])}</b>`;
    at = m.index! + m[0].length;
  }
  return html + safe(line.slice(at)) + '\n';
};

const UNITS: Record<string, number> = { K: 1, M: 2, G: 3, T: 4 };
const amount = (text: string, big: boolean) => {
  const m = text.trim().match(/^(-?\d*\.?\d+)([KMGT])?/);
  if (!m) return 0;
  return +m[1] * (big && m[2] ? 1024 ** UNITS[m[2]] : 1);
};
tools.sort = (args, io) => {
  const { has, rest } = options('sort', args, 'nruhfb', 'kto', {
    reverse: 'r',
    'numeric-sort': 'n',
    unique: 'u',
  });
  const { list, bad } = inputs('sort', rest, io);
  const lines = list.flatMap(([, text]) => linesOf(text));
  const key = has.k
    ? String(has.k).match(/^(\d+)(?:\.\d+)?([a-z]*)(?:,(\d+)(?:\.\d+)?([a-z]*))?$/)
    : null;
  if (has.k && !key) stop(`sort: invalid field specification '${has.k}'`, 2);
  const flags = (key?.[2] || '') + (key?.[4] || '');
  const own = !!flags;
  const [numeric, big, back, fold] = ['n', 'h', 'r', 'f'].map((f) =>
    own ? flags.includes(f) : !!has[f],
  );
  const pieces = (line: string) =>
    has.t ? line.split(String(has.t)) : line.match(/\s*\S+/g) || [];
  const value = (line: string) =>
    key
      ? pieces(line)
          .slice(+key[1] - 1, key[3] ? +key[3] : undefined)
          .join(String(has.t || ''))
      : line;
  const compare = (x: string, y: string) => {
    let [p, q] = [value(x), value(y)];
    if (numeric || big) return amount(p, big) - amount(q, big);
    if (fold) [p, q] = [p.toUpperCase(), q.toUpperCase()];
    return byName(p, q);
  };
  const sorted = lines
    .slice()
    .sort(
      (x, y) => compare(x, y) * (back ? -1 : 1) || (has.u ? 0 : byName(x, y) * (has.r ? -1 : 1)),
    );
  const result = has.u
    ? sorted.filter((line, i) => !i || compare(sorted[i - 1], line) !== 0)
    : sorted;
  if (has.o) write(String(has.o), result.map((line) => line + '\n').join(''));
  else print(io, result);
  return bad ? 2 : 0;
};
tools.uniq = (args, io) => {
  const { has, rest } = options('uniq', args, 'cdui', '', { count: 'c', repeated: 'd' });
  const { list, bad } = inputs('uniq', rest.slice(0, 1), io);
  const groups: [string, number][] = [];
  for (const line of linesOf(list[0]?.[1] || '')) {
    const last = groups.at(-1);
    const same = last && (has.i ? last[0].toLowerCase() === line.toLowerCase() : last[0] === line);
    if (same) last[1]++;
    else groups.push([line, 1]);
  }
  print(
    io,
    groups
      .filter(([, n]) => (has.d ? n > 1 : has.u ? n === 1 : true))
      .map(([line, n]) => (has.c ? `${String(n).padStart(7)} ${line}` : line)),
  );
  return +bad;
};
/** 1,3-5 as a function that says yes or no. */
const ranges = (text: string) => {
  const parts = text.split(',').map((one) => {
    const m = one.match(/^(\d*)(-?)(\d*)$/);
    if (!m || (!m[1] && !m[3])) return stop(`cut: invalid field value '${text}'`);
    return [+(m[1] || 1), m[2] ? +(m[3] || Infinity) : +m[1]];
  });
  return (n: number) => parts.some(([from, to]) => n >= from && n <= to);
};
tools.cut = (args, io) => {
  const { has, rest } = options('cut', args, 's', 'dfc', { delimiter: 'd', fields: 'f' });
  if (!has.f && !has.c)
    stop(
      "cut: you must specify a list of bytes, characters, or fields\nTry 'cut --help' for more information.",
    );
  const split = String(has.d ?? '\t');
  if (split.length !== 1)
    stop("cut: the delimiter must be a single character\nTry 'cut --help' for more information.");
  const keep = ranges(String(has.f || has.c));
  const { list, bad } = inputs('cut', rest, io);
  for (const [, text] of list)
    print(
      io,
      linesOf(text).flatMap((line) => {
        if (has.c) return [[...line].filter((_, i) => keep(i + 1)).join('')];
        if (!line.includes(split)) return has.s ? [] : [line];
        return [
          line
            .split(split)
            .filter((_, i) => keep(i + 1))
            .join(split),
        ];
      }),
    );
  return +bad;
};
const letterSet = (text: string) =>
  text
    .replace(/\[:upper:\]/g, 'A-Z')
    .replace(/\[:lower:\]/g, 'a-z')
    .replace(/\[:digit:\]/g, '0-9')
    .replace(/\[:space:\]/g, ' \t\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/(.)-(.)/gs, (_, from, to) => {
      let all = '';
      for (let c = from.charCodeAt(0); c <= to.charCodeAt(0); c++) all += String.fromCharCode(c);
      return all;
    });
tools.tr = (args, io) => {
  const { has, rest } = options('tr', args, 'dsc');
  if (!rest.length) stop("tr: missing operand\nTry 'tr --help' for more information.");
  if (!has.d && !has.s && rest.length < 2)
    stop(
      `tr: missing operand after '${rest[0]}'\nTwo strings must be given when translating.\nTry 'tr --help' for more information.`,
    );
  if (!io.in) stop('tr: it only reads from a pipe, and not from a file', 130);
  let from = letterSet(rest[0]);
  const to = letterSet(rest[1] || '');
  let text = readAll(io);
  const inFrom = (c: string) => from.includes(c) !== !!has.c;
  if (has.d) text = [...text].filter((c) => !inFrom(c)).join('');
  else if (rest.length > 1)
    text = [...text]
      .map((c) => (inFrom(c) ? (has.c ? to.at(-1)! : (to[from.indexOf(c)] ?? to.at(-1)!)) : c))
      .join('');
  if (has.s) {
    const set = rest.length > 1 ? to : from;
    text = [...text]
      .filter(
        (c, i, all) => !(c === all[i - 1] && set.includes(c) !== (!!has.c && rest.length < 2)),
      )
      .join('');
  }
  io.out(text);
};
tools.rev = (args, io) => {
  for (const [, text] of inputs('rev', args, io).list)
    print(
      io,
      linesOf(text).map((line) => [...line].reverse().join('')),
    );
};
tools.nl = (args, io) => {
  let n = 0;
  for (const [, text] of inputs('nl', args, io).list)
    print(
      io,
      linesOf(text).map((line) => (line ? `${String(++n).padStart(6)}\t${line}` : '       ')),
    );
};
tools.tee = (args, io) => {
  const { has, rest } = options('tee', args, 'a', '', { append: 'a' });
  const text = readAll(io);
  let bad = 0;
  for (const path of rest) {
    const problem = write(path, text, !!has.a);
    if (problem) {
      io.err(`tee: ${path}: ${problem}\n`);
      bad = 1;
    }
  }
  io.out(text);
  return bad;
};
tools.xargs = (args, io) => {
  let [size, name] = [Infinity, ''];
  while (args[0]?.[0] === '-') {
    const flag = args.shift()!;
    if (flag.startsWith('-n')) size = +(flag.slice(2) || args.shift()!);
    else if (flag.startsWith('-I')) name = flag.slice(2) || args.shift()!;
    else if (flag !== '-r' && flag !== '-t') usage('xargs', flag[1] || '');
  }
  const command = args.length ? args : ['echo'];
  const text = readAll(io);
  const quiet = { ...io, in: { text: '', at: 0 } };
  let code = 0;
  if (name) {
    for (const line of linesOf(text))
      if (line.trim())
        code = call(
          command.map((word) => word.split(name).join(line.trim())),
          quiet,
        )
          ? 123
          : code;
    return code;
  }
  const words = text.split(/\s+/).filter(Boolean);
  do code = call([...command, ...words.splice(0, size)], quiet) ? 123 : code;
  while (words.length);
  return code;
};
tools.sed = (args, io) => {
  const { has, rest } = options(
    'sed',
    args.map((arg) => (/^-i.+/.test(arg) ? '--in-place=' + arg.slice(2) : arg)),
    'nEri',
    'e',
    {
      'in-place': 'i',
      quiet: 'n',
      'regexp-extended': 'E',
    },
  );
  const script = (has.e as string) ?? rest.shift();
  if (script === undefined)
    return stop('Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...');
  const extended = !!(has.E || has.r);
  if (!has.i) {
    const { list, bad } = inputs('sed', rest, io);
    io.out(runSed(script, list.map(([, text]) => text).join(''), !!has.n, extended));
    return bad ? 2 : 0;
  }
  if (!rest.length) stop('sed: no input files');
  let bad = 0;
  for (const path of rest) {
    const text = textOf('sed', path, io);
    if (text === null) {
      bad = 2;
      continue;
    }
    if (typeof has.i === 'string') write(path + has.i, text);
    const problem = write(path, runSed(script, text, !!has.n, extended));
    if (problem) stop(`sed: couldn't open file ${path}: ${problem}`, 4);
    state.changed = { path, was: text, now: look(path).node!.t };
  }
  return bad;
};
tools.awk = (args, io) => {
  const vars: Record<string, string> = {};
  let split = ' ';
  while (args[0]?.[0] === '-' && args[0].length > 1) {
    const flag = args.shift()!;
    const value = flag.slice(2) || args.shift() || '';
    if (flag.startsWith('-F')) split = value.replace('\\t', '\t');
    else if (flag.startsWith('-v')) vars[value.split('=')[0]] = value.split('=').slice(1).join('=');
    else stop(`awk: not an option: ${flag}`, 2);
  }
  const program = args.shift();
  if (program === undefined)
    return stop('usage: awk [-F fs][-v var=value][prog | -f progfile][file ...]', 2);
  const needsInput = !/^\s*BEGIN\s*\{[^}]*\}\s*$/.test(program);
  const { list, bad } = needsInput ? inputs('awk', args, io) : { list: [], bad: false };
  io.out(
    runAwk(
      program,
      list.map(([, text]) => text),
      split,
      vars,
    ),
  );
  return bad ? 2 : 0;
};
tools.diff = (args, io) => {
  const { has, rest } = options('diff', args, 'uqrw', '', { unified: 'u', brief: 'q' });
  if (rest.length < 2)
    stop(
      `diff: missing operand${rest[0] ? ` after '${rest[0]}'` : ''}\ndiff: Try 'diff --help' for more information.`,
      2,
    );
  const [a, b] = rest.map((path) => textOf('diff', path, io));
  if (a === null || b === null) return 2;
  if (a === b) return 0;
  if (has.q) return (io.out(`Files ${rest[0]} and ${rest[1]} differ\n`), 1);
  const [x, y] = [linesOf(a), linesOf(b)];
  // The longest list of lines that both files have, in the same order.
  const table = Array.from({ length: x.length + 1 }, () => Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--)
      table[i][j] =
        x[i] === y[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const edits: { i: number; j: number; gone: string[]; added: string[] }[] = [];
  for (let i = 0, j = 0; i < x.length || j < y.length;) {
    if (i < x.length && j < y.length && x[i] === y[j]) {
      i++;
      j++;
      continue;
    }
    const edit = { i, j, gone: [] as string[], added: [] as string[] };
    while ((i < x.length || j < y.length) && !(i < x.length && j < y.length && x[i] === y[j]))
      if (j >= y.length || (i < x.length && table[i + 1][j] >= table[i][j + 1]))
        edit.gone.push(x[i++]);
      else edit.added.push(y[j++]);
    edits.push(edit);
  }
  const range = (from: number, n: number) => (n === 1 ? `${from + 1}` : `${from + 1},${from + n}`);
  for (const { i, j, gone, added } of edits) {
    const how = gone.length && added.length ? 'c' : gone.length ? 'd' : 'a';
    io.out(
      `${gone.length ? range(i, gone.length) : i}${how}${added.length ? range(j, added.length) : j}\n`,
    );
    gone.forEach((line) => io.out(`< ${line}\n`));
    if (how === 'c') io.out('---\n');
    added.forEach((line) => io.out(`> ${line}\n`));
  }
  return 1;
};
tools.echo = (args, io) => {
  let [line, codes] = [true, false];
  while (/^-[neE]+$/.test(args[0] || '')) {
    if (args[0].includes('n')) line = false;
    if (args[0].includes('e')) codes = true;
    args = args.slice(1);
  }
  const text = args.join(' ');
  io.out((codes ? unescape(text) : text) + (line ? '\n' : ''));
};
const unescape = (text: string) =>
  text.replace(/\\([nt\\])/g, (_, c) => ({ n: '\n', t: '\t', '\\': '\\' })[c as string]!);
/** printf "%-10s %5d\n" name 3 */
export function format(pattern: string, values: string[]): string {
  const codes = unescape(pattern);
  const left = [...values];
  let out = '';
  do
    out += codes.replace(
      /%(-?)(0?)(\d*)(?:\.(\d+))?([sdifc%])/g,
      (_, minus, zero, wide, digits, kind) => {
        if (kind === '%') return '%';
        const value = left.shift() ?? '';
        let text = value;
        if (/[di]/.test(kind)) text = String(Math.trunc(+value || 0));
        else if (kind === 'f') text = (+value || 0).toFixed(digits === undefined ? 6 : +digits);
        else if (kind === 'c') text = value.slice(0, 1);
        else if (digits !== undefined) text = value.slice(0, +digits);
        return minus ? text.padEnd(+wide) : text.padStart(+wide, zero && kind !== 's' ? '0' : ' ');
      },
    );
  while (left.length && /%-?\d*(?:\.\d+)?[sdifc]/.test(codes) && left.length < values.length);
  return out;
}
tools.printf = (args, io) => {
  if (!args.length) stop('printf: usage: printf [-v var] format [arguments]', 2);
  io.out(format(args[0], args.slice(1)));
};
tools.seq = (args, io) => {
  if (!args.length) stop("seq: missing operand\nTry 'seq --help' for more information.");
  const [a, b, c] = args.map(Number);
  const [from, step, to] =
    args.length === 1 ? [1, 1, a] : args.length === 2 ? [a, 1, b] : [a, b, c];
  if ([from, step, to].some(isNaN) || !step)
    stop(`seq: invalid floating point argument: '${args.find((x) => isNaN(+x))}'`);
  const all: string[] = [];
  for (let n = from; step > 0 ? n <= to : n >= to; n += step) if (all.push(String(n)) > 2000) break;
  print(io, all);
};
tools.egrep = (args, io) => tools.grep(['-E', ...args], io);
tools.fgrep = (args, io) => tools.grep(['-F', ...args], io);
