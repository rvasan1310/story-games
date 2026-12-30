/**
 * Runs the tree that parse.ts makes. It works like bash: every command has an input, an output,
 * a second output for errors, and a number at the end (0 means: it worked).
 *
 * tests/unit/bash.test.ts runs the same lines in the real bash, and compares.
 */
import { MANUAL } from './manual';
import { state } from '../state';
import { byName, glob, globPattern, look, may, write, type Node } from './files';
import {
  parse,
  plain,
  SyntaxProblem,
  type Command,
  type List,
  type Pipeline,
  type Redirect,
  type Word,
} from './parse';

/** What a command reads. Two commands in a loop can share it, so it remembers how far they got. */
export interface Input {
  text: string;
  at: number;
}
export interface Io {
  in: Input | null;
  out: (text: string, html?: string) => void;
  err: (text: string) => void;
  /** True if the output goes to the screen. ls looks different then. */
  screen: boolean;
}
/** Every command is one of these. It gives back its number, and nothing means 0. */
export type Tool = (args: string[], io: Io) => number | void;

/** The script, and its $1, $2... */
interface Scope {
  name: string;
  args: string[];
  script: boolean;
  trace?: boolean;
}

export class Exit {
  constructor(public code: number) {}
}
class Return {
  constructor(public code: number) {}
}
class Leave {
  constructor(public again: boolean) {}
}
/** Something went wrong in a tool. The message is printed, and the number is what the tool gives back. */
export class Problem {
  constructor(
    public message: string,
    public code = 1,
  ) {}
}
/** A command that does not end by itself, such as ping. The player has to stop it. */
export class Running {
  constructor(public label: string) {}
}

export const tools: Record<string, Tool> = {};
let scope: Scope = { name: 'bash', args: [], script: false };
let steps = 0;

export const readAll = (io: Io): string => {
  if (!io.in) return '';
  const rest = io.in.text.slice(io.in.at);
  io.in.at = io.in.text.length;
  return rest;
};
/** How bash begins its own complaints: "bash: " or "./save.sh: line 3: ". */
const me = (line = 1) => (scope.script ? `${scope.name}: line ${line}: ` : 'bash: ');

/* ---------- from words to text ---------- */

function sum(code: string): number {
  const parts = code.match(/\d+|[A-Za-z_]\w*|\*\*|[<>=!]=|&&|\|\||[-+*/%()<>!?:$]|\S/g) || [];
  let i = 0;
  const wrong = (): never => {
    throw new SyntaxProblem(`${code}: syntax error: operand expected`);
  };
  const levels: Record<string, (x: number, y: number) => number>[] = [
    { '||': (x, y) => +(!!x || !!y) },
    { '&&': (x, y) => +(!!x && !!y) },
    { '==': (x, y) => +(x === y), '!=': (x, y) => +(x !== y) },
    {
      '<': (x, y) => +(x < y),
      '>': (x, y) => +(x > y),
      '<=': (x, y) => +(x <= y),
      '>=': (x, y) => +(x >= y),
    },
    { '+': (x, y) => x + y, '-': (x, y) => x - y },
    {
      '*': (x, y) => x * y,
      '/': (x, y) => (y ? Math.trunc(x / y) : wrongZero()),
      '%': (x, y) => (y ? x % y : wrongZero()),
    },
  ];
  const wrongZero = (): never => {
    throw new SyntaxProblem(`${code}: division by 0`);
  };
  const value = (): number => {
    const part = parts[i++];
    if (part === '$') return value();
    if (part === '(') {
      const inside = level(0);
      if (parts[i++] !== ')') wrong();
      return inside;
    }
    if (part === '-') return -value();
    if (part === '+') return value();
    if (part === '!') return +!value();
    if (/^\d+$/.test(part || '')) return +part!;
    if (/^[A-Za-z_]/.test(part || '')) return parseInt(state.vars[part!] || '0', 10) || 0;
    return wrong();
  };
  const power = (): number => {
    const base = value();
    if (parts[i] !== '**') return base;
    i++;
    return base ** power();
  };
  const level = (n: number): number => {
    if (n === levels.length) return power();
    let left = level(n + 1);
    while (Object.hasOwn(levels[n], parts[i] || ''))
      left = levels[n][parts[i++]!](left, level(n + 1));
    return left;
  };
  if (!parts.length) return 0;
  const result = level(0);
  if (i < parts.length) wrong();
  return result;
}

function variable(name: string): string {
  if (name === '?') return String(state.code || 0);
  if (name === '#') return String(scope.args.length);
  if (name === '@' || name === '*') return scope.args.join(' ');
  if (name === '0') return scope.name;
  if (name === '$') return '2204';
  if (name === '!') return String(state.jobs?.at(-1)?.pid || '');
  if (/^\d+$/.test(name)) return scope.args[+name - 1] ?? '';
  if (name === 'PWD') return '/' + state.cwd.join('/');
  if (name === 'RANDOM') return String((state.lucky = ((state.lucky || 7) * 7919 + 13) % 32768));
  return state.vars[name] ?? '';
}
/** ${file%.txt}, ${path##*\/}, ${name:-you} and friends. */
function changed(value: string, op: string, arg: string): string {
  const cut = (longest: boolean, end: boolean) => {
    const fits = globPattern(arg);
    const order = [...Array(value.length + 1).keys()];
    if (longest !== end) order.reverse();
    for (const at of order) {
      const piece = end ? value.slice(at) : value.slice(0, at);
      if (fits.test(piece)) return end ? value.slice(0, at) : value.slice(at);
    }
    return value;
  };
  if (op === 'length') return String(value.length);
  if (op === ':-' || op === ':=') return value || arg;
  if (op === '%' || op === '%%')
    return cut(op === '%', true) === value ? value : cutEnd(op === '%%');
  if (op === '#' || op === '##') return cut(op === '##', false);
  if (op === '^^') return value.toUpperCase();
  if (op === ',,') return value.toLowerCase();
  const [from, to = ''] = arg.split('/');
  return op === '//' ? value.split(from).join(to) : value.replace(from, () => to);

  function cutEnd(longest: boolean) {
    const fits = globPattern(arg);
    const order = [...Array(value.length + 1).keys()];
    if (!longest) order.reverse();
    const at = order.find((n) => fits.test(value.slice(n)));
    return at === undefined ? value : value.slice(0, at);
  }
}

/** What comes out of $(command). */
export function capture(code: string, io: Io): string {
  let text = '';
  inOwnShell(() => {
    state.code = runList(parse(code), { ...io, out: (more) => (text += more), screen: false });
  });
  return text.replace(/\n+$/, '');
}
/** Changes that are made in here are forgotten afterwards. */
function inOwnShell(run: () => void) {
  const [vars, cwd] = [state.vars, state.cwd];
  state.vars = { ...vars };
  try {
    run();
  } catch (signal) {
    if (!(signal instanceof Exit)) throw signal;
    state.code = signal.code;
  } finally {
    state.vars = vars;
    state.cwd = cwd;
  }
}

/** a{1,2} is a1 a2, and {1..3} is 1 2 3. */
function braces(word: Word): Word[] {
  const at = word.findIndex(
    (p) => p.kind === 'text' && !p.quoted && /\{[^{}]*(,|\.\.)[^{}]*\}/.test(p.text),
  );
  if (at < 0) return [word];
  const piece = word[at] as { text: string };
  const [all, inside] = piece.text.match(/\{([^{}]*(?:,|\.\.)[^{}]*)\}/)!;
  const range = inside.match(/^(-?\d+)\.\.(-?\d+)$|^([a-zA-Z])\.\.([a-zA-Z])$/);
  let options = inside.split(',');
  if (range) {
    const number = range[1] !== undefined;
    const from = number ? +range[1] : range[3].charCodeAt(0);
    const to = number ? +range[2] : range[4].charCodeAt(0);
    const wide = number && /^0\d/.test(range[1]) ? range[1].length : 0;
    options = [...Array(Math.min(500, Math.abs(to - from) + 1))].map((_, i) => {
      const n = from + (to < from ? -i : i);
      return number ? String(n).padStart(wide, '0') : String.fromCharCode(n);
    });
  } else if (!inside.includes(',')) return [word];
  const start = piece.text.indexOf(all);
  return options.flatMap((option) =>
    braces([
      ...word.slice(0, at),
      {
        kind: 'text',
        text: piece.text.slice(0, start) + option + piece.text.slice(start + all.length),
        quoted: false,
      },
      ...word.slice(at + 1),
    ]),
  );
}

/** One word can become none, one or many: $files, *.txt and {a,b} do that. */
function expand(word: Word, io: Io): string[] {
  return braces(word).flatMap((one) => fields(one, io));
}
function valueOf(piece: Exclude<Word[number], { kind: 'text' }>, io: Io): string {
  if (piece.kind === 'command') return capture(piece.code, io);
  if (piece.kind === 'sum')
    return String(sum(piece.code.replace(/\$\{?(\w+)\}?/g, (_, n) => variable(n))));
  const value = variable(piece.name);
  if (!piece.op) return value;
  const arg = piece.arg ? joined(piece.arg, io) : '';
  if (piece.op === ':=' && !value) state.vars[piece.name] = arg;
  return changed(value, piece.op, arg);
}
function fields(word: Word, io: Io): string[] {
  // `text` is what it says, and `pattern` is the same with a \ in front of quoted stars.
  let now: { text: string; pattern: string } | null = null;
  const done: { text: string; pattern: string }[] = [];
  const safe = (text: string) => text.replace(/[*?[\]\\]/g, '\\$&');
  const add = (text: string, quoted: boolean) => {
    now ||= { text: '', pattern: '' };
    now.text += text;
    now.pattern += quoted ? safe(text) : text;
  };
  const next = () => {
    if (now) done.push(now);
    now = null;
  };
  word.forEach((piece, i) => {
    if (piece.kind === 'text') {
      let { text } = piece;
      if (!i && !piece.quoted && /^~(\/|$)/.test(text))
        text = (state.vars.HOME || '') + text.slice(1);
      return add(text, piece.quoted);
    }
    if (piece.kind === 'var' && piece.name === '@' && !piece.op) {
      if (!piece.quoted)
        scope.args.forEach((arg) =>
          arg
            .split(/\s+/)
            .filter(Boolean)
            .forEach((part) => (next(), add(part, false))),
        );
      else
        scope.args.forEach((arg, n) => {
          if (n) next();
          add(arg, true);
        });
      return;
    }
    const value = valueOf(piece, io);
    if (piece.quoted) return add(value, true);
    if (/^\s/.test(value)) next();
    value
      .split(/\s+/)
      .filter(Boolean)
      .forEach((part, n) => {
        if (n) next();
        add(part, false);
      });
    if (/\S\s+$/.test(value)) next();
  });
  next();
  return done.flatMap(({ text, pattern }) => {
    if (!/(^|[^\\])[*?[]/.test(pattern)) return [text];
    const found = glob(pattern);
    return found.length ? found : [text];
  });
}
/** One word that stays one word, such as the value of a variable. */
const joined = (word: Word, io: Io): string =>
  word
    .map((piece, i) =>
      piece.kind !== 'text'
        ? valueOf(piece, io)
        : !i && !piece.quoted && /^~(\/|$)/.test(piece.text)
          ? (state.vars.HOME || '') + piece.text.slice(1)
          : piece.text,
    )
    .join('');
/** For [[ x == *.txt ]] and case: quoted parts are not a pattern. */
const patternOf = (word: Word, io: Io) =>
  word
    .map((piece) => {
      const value = piece.kind === 'text' ? piece.text : valueOf(piece, io);
      return piece.quoted ? value.replace(/[*?[\]\\]/g, '\\$&') : value;
    })
    .join('');

/* ---------- running ---------- */

/** The files that the output goes to are made first, even if the command then fails. */
function redirect(list: Redirect[], io: Io): Io | null {
  let now = { ...io };
  for (const { op, to } of list) {
    if (op === '2>&1') {
      now = { ...now, err: (text) => now.out(text) };
      const out = now.out;
      now.err = (text) => out(text);
      continue;
    }
    if (op === '>&2') {
      const err = now.err;
      now.out = (text) => err(text);
      now.screen = false;
      continue;
    }
    if (op === '<<<') {
      now.in = { text: joined(to!, io) + '\n', at: 0 };
      continue;
    }
    const names = expand(to!, io);
    if (names.length !== 1) {
      io.err(`${me()}${plain(to) || '$file'}: ambiguous redirect\n`);
      return null;
    }
    const [path] = names;
    if (op === '<') {
      const found = look(path);
      const problem =
        found.err ??
        (found.node!.d ? 'Is a directory' : may(found.node!, 4) ? undefined : 'Permission denied');
      if (problem) {
        io.err(`${me()}${path}: ${problem}\n`);
        return null;
      }
      now.in = { text: found.node!.t || '', at: 0 };
      continue;
    }
    const nowhere = path === '/dev/null';
    const add = op === '>>' || op === '2>>';
    const before = look(path);
    const old = before.err === undefined ? before.node.t || '' : null;
    const problem = nowhere ? undefined : write(path, '', add);
    if (problem) {
      io.err(`${me()}${path}: ${problem}\n`);
      return null;
    }
    if (!nowhere) state.wrote = { path, op, old, add };
    const sink = (text: string) => {
      if (!nowhere) write(path, text, true);
    };
    if (op === '>' || op === '>>' || op === '&>') {
      now.out = sink;
      now.screen = false;
    }
    if (op === '2>' || op === '2>>' || op === '&>') now.err = sink;
  }
  return now;
}

export function runList(list: List, io: Io): number {
  let code = 0;
  for (const item of list) {
    if (item.then === '&&' && code !== 0) continue;
    if (item.then === '||' && code === 0) continue;
    if (item.background) {
      startJob(item.source, item.pipeline, io);
      code = 0;
    } else code = runPipeline(item.pipeline, io);
    state.code = code;
  }
  return code;
}

/** Something that ends with & runs behind the scenes, and gives the terminal back at once. */
function startJob(source: string, pipeline: Pipeline, io: Io) {
  const pid = (state.nextPid = (state.nextPid || 3100) + 1);
  const number = Math.max(0, ...state.jobs.map((job: any) => job.number)) + 1;
  const job = { number, pid, command: source, state: 'Running' };
  let done = false;
  inOwnShell(() => {
    try {
      runPipeline(pipeline, { ...io, in: { text: '', at: 0 } });
      done = true;
    } catch (signal) {
      if (!(signal instanceof Running)) throw signal;
    }
  });
  io.err(`[${number}] ${pid}\n`);
  job.state = done ? 'Done' : 'Running';
  state.jobs.push(job);
  if (!done) state.procs.push({ user: state.user, pid, cpu: 0.3, mem: 0.1, command: source });
}

function runPipeline({ commands, not }: Pipeline, io: Io): number {
  let code = 0;
  if (commands.length === 1) code = runCommand(commands[0], io);
  else {
    let input = io.in;
    commands.forEach((command, i) => {
      const last = i === commands.length - 1;
      let text = '';
      inOwnShell(() => {
        code = runCommand(command, {
          ...io,
          in: input,
          out: last ? io.out : (more) => (text += more),
          screen: last && io.screen,
        });
        state.code = code;
      });
      code = state.code;
      if (state.stages)
        state.stages.push({
          words: [(command as any).source || command.type],
          text: last ? '' : text.replace(/\n$/, ''),
        });
      input = { text, at: 0 };
    });
  }
  return not ? +!code : code;
}

const tooLong = () => {
  if (++steps > 4000) {
    steps = 0;
    throw new Running('a loop that never ends');
  }
};
export const freshSteps = () => (steps = 0);

function runCommand(command: Command, outer: Io): number {
  tooLong();
  if (command.type === 'function') {
    state.functions[command.name] = command.body;
    return 0;
  }
  const io = redirect(command.redirects, outer);
  if (!io) return 1;
  if (command.type === 'simple') return runSimple(command, io);
  if (command.type === 'group') return runList(command.body, io);
  if (command.type === 'if') {
    for (const [test, body] of command.tests) if (!runList(test, io)) return runList(body, io);
    return command.otherwise ? runList(command.otherwise, io) : 0;
  }
  if (command.type === 'case') {
    const value = joined(command.word, io);
    for (const [patterns, body] of command.ways)
      if (patterns.some((pattern) => globPattern(patternOf(pattern, io)).test(value)))
        return runList(body, io);
    return 0;
  }
  let code = 0;
  /** Runs the inside once. Gives back false if the loop should stop. */
  const turn = (body: List) => {
    try {
      code = runList(body, io);
    } catch (signal) {
      if (!(signal instanceof Leave)) throw signal;
      return signal.again;
    }
    return true;
  };
  if (command.type === 'for') {
    const values = command.list ? command.list.flatMap((word) => expand(word, io)) : scope.args;
    for (const value of values) {
      tooLong();
      if (scope.trace) io.err(`+ for ${command.name} in ${command.source}\n`);
      state.vars[command.name] = value;
      if (!turn(command.body)) break;
    }
    return code;
  }
  while (!runList(command.test, io) !== command.until) {
    tooLong();
    if (!turn(command.body)) break;
  }
  return code;
}

function runSimple(command: Extract<Command, { type: 'simple' }>, io: Io): number {
  let words = command.words;
  // An alias is only used by people, and not in scripts.
  const first = plain(words[0]);
  if (first && !scope.script && Object.hasOwn(state.aliases, first)) {
    const instead = parse(state.aliases[first])[0]?.pipeline.commands[0];
    if (instead?.type === 'simple') words = [...instead.words, ...words.slice(1)];
  }
  const double = plain(words[0]) === '[[';
  state.lastSub = 0;
  if (double) return runDouble(words.slice(1, -1), io);
  const args = words.flatMap((word) => expand(word, io));
  if (!args.length) {
    for (const [name, value] of command.sets) state.vars[name] = joined(value, io);
    // x=$(command) keeps the number of the command.
    return command.sets.some(([, value]) => value.some((piece) => piece.kind === 'command'))
      ? state.code
      : 0;
  }
  if (scope.trace)
    io.err(`+ ${args.map((arg) => (/^[\w./:=@%+,-]+$/.test(arg) ? arg : `'${arg}'`)).join(' ')}\n`);
  const before = state.vars;
  if (command.sets.length) {
    state.vars = { ...before };
    for (const [name, value] of command.sets) {
      state.vars[name] = joined(value, io);
      state.exported = [...new Set([...state.exported, name])];
    }
  }
  try {
    return call(args, io, lineOf(command));
  } finally {
    if (command.sets.length) state.vars = before;
  }
}
const lineOf = (command: { source: string }) => {
  const at =
    scope.script && scope.lines
      ? scope.lines.findIndex((line) => line.includes(command.source.split('\n')[0]))
      : -1;
  return at + 1 || 1;
};
interface Scope {
  lines?: string[];
}

/** Runs one command with its words: a function, a tool, or a file. */
export function call(args: string[], io: Io, line = 1): number {
  const [name, ...rest] = args;
  if (name === 'exit') throw new Exit(rest[0] === undefined ? state.code : +rest[0] & 255);
  if (name === 'return') throw new Return(rest[0] === undefined ? state.code : +rest[0]);
  if (name === 'break' || name === 'continue') throw new Leave(name === 'continue');
  if (Object.hasOwn(state.functions, name))
    return inScope({ ...scope, args: rest }, () => runList(state.functions[name], io));
  if (name === 'source' || name === '.') {
    const found = look(rest[0] || '');
    if (found.err !== undefined || found.node.d) {
      io.err(`${me(line)}${rest[0] || name}: ${found.err || 'is a directory'}\n`);
      return 1;
    }
    return inScope({ ...scope, name: scope.name }, () => runList(parse(found.node!.t || ''), io));
  }
  if (name === 'bash' || name === 'sh') return runBash(rest, io);
  if (name.includes('/')) return runFile(name, rest, io, line);
  const file = findProgram(name);
  if (file && !file.startsWith('/usr/bin/')) return runFile(file, rest, io, line);
  if (file && Object.hasOwn(tools, name)) return use(name, rest, io);
  if (BUILT_IN.includes(name) && Object.hasOwn(tools, name)) return use(name, rest, io);
  if (state.shop?.[name] && !state.shop[name].have)
    io.err(`Command '${name}' not found, but can be installed with:\nsudo apt install ${name}\n`);
  else io.err(`${me(line)}${name}: command not found\n`);
  state.unknown = name;
  return 127;
}
function use(name: string, args: string[], io: Io): number {
  try {
    if (args.includes('--help') && MANUAL[name]) {
      const page = MANUAL[name];
      io.out(`Usage: ${page.use}\n${page.is[0].toUpperCase() + page.is.slice(1)}.\n\n`);
      page.options.forEach(([option, does]) => io.out(`  ${option.padEnd(26)} ${does}\n`));
      state.helped = name;
      return 0;
    }
    const code = tools[name](args, io);
    return typeof code === 'number' ? code : 0;
  } catch (problem) {
    if (!(problem instanceof Problem)) throw problem;
    io.err(problem.message + '\n');
    return problem.code;
  }
}
/** These are part of bash itself, so they work without a PATH. */
export const BUILT_IN =
  'let cd pwd echo printf read test [ export unset alias unalias type history jobs fg bg wait kill true false set local shift help umask'.split(
    ' ',
  );

/** Looks through the folders in PATH, from left to right. */
export function findProgram(name: string): string | undefined {
  for (const folder of (state.vars.PATH || '').split(':')) {
    if (folder === '/usr/bin') {
      if (Object.hasOwn(tools, name) && (!state.shop?.[name] || state.shop[name].have))
        return `/usr/bin/${name}`;
      continue;
    }
    const found = look(`${folder}/${name}`);
    if (found.err === undefined && !found.node.d && found.node.mode & 0o111)
      return `${folder}/${name}`;
  }
}

function inScope(next: Scope, run: () => number): number {
  const before = scope;
  scope = next;
  try {
    return run();
  } catch (signal) {
    if (!(signal instanceof Return)) throw signal;
    return signal.code;
  } finally {
    scope = before;
  }
}
function runBash(args: string[], io: Io): number {
  const trace = args[0] === '-x';
  if (trace) args = args.slice(1);
  if (args[0] === '-c') return runScript(args[1] || '', 'bash', args.slice(2), io, trace);
  if (args[0] === '-n') {
    const found = look(args[1] || '');
    if (found.err !== undefined) return (io.err(`bash: ${args[1]}: ${found.err}\n`), 127);
    parse(found.node.t || '');
    return 0;
  }
  if (!args.length) {
    if (io.in) return runScript(readAll(io), 'bash', [], io, trace);
    return 0;
  }
  const found = look(args[0]);
  if (found.err !== undefined || found.node.d) {
    io.err(`bash: ${args[0]}: ${found.err || 'Is a directory'}\n`);
    return found.err ? 127 : 126;
  }
  return runScript(found.node.t || '', args[0], args.slice(1), io, trace);
}
function runFile(path: string, args: string[], io: Io, line: number): number {
  const found = look(path);
  if (found.err !== undefined) {
    io.err(`${me(line)}${path}: ${found.err}\n`);
    return 127;
  }
  const node: Node = found.node;
  if (node.d) return (io.err(`${me(line)}${path}: Is a directory\n`), 126);
  if (!may(node, 1)) return (io.err(`${me(line)}${path}: Permission denied\n`), 126);
  if (node.program) return state.programs[node.program](args, io) || 0;
  return runScript(node.t || '', path, args, io);
}
/** A script is a new bash. It only gets the variables that were exported. */
function runScript(code: string, name: string, args: string[], io: Io, trace = false): number {
  const before = { vars: state.vars, cwd: state.cwd, functions: state.functions, was: scope };
  state.vars = Object.fromEntries(
    Object.entries(state.vars).filter(([key]) => state.exported.includes(key)),
  ) as Record<string, string>;
  state.functions = {};
  scope = { name, args, script: true, trace, lines: code.split('\n') };
  try {
    return runList(parse(code), io);
  } catch (signal) {
    if (signal instanceof Exit || signal instanceof Return) return signal.code;
    if (signal instanceof SyntaxProblem) {
      io.err(`${name}: line ${code.split('\n').length}: ${signal.message}\n`);
      return 2;
    }
    throw signal;
  } finally {
    state.vars = before.vars;
    state.cwd = before.cwd;
    state.functions = before.functions;
    scope = before.was;
  }
}

/* ---------- tests ---------- */

/** -f file, a = b, 3 -gt 2. Gives back undefined if it is not one of these. */
export function check(args: string[], io: Io, asPattern = false): boolean | undefined {
  if (args[0] === '!' && args.length > 1) {
    const inside = check(args.slice(1), io, asPattern);
    return inside === undefined ? undefined : !inside;
  }
  if (args.length === 1) return args[0] !== '';
  if (args.length === 2) {
    const [flag, value] = args;
    if (flag === '-z') return value === '';
    if (flag === '-n') return value !== '';
    if (!/^-[efdrwxsL]$/.test(flag)) return;
    const found = look(value, flag !== '-L');
    if (found.err !== undefined) return false;
    const { node } = found;
    return {
      '-e': true,
      '-f': !node.d,
      '-d': !!node.d,
      '-L': !!node.link,
      '-s': !!(node.size || node.t || node.d),
      '-r': may(node, 4),
      '-w': may(node, 2),
      '-x': may(node, 1),
    }[flag];
  }
  if (args.length !== 3) return;
  const [left, how, right] = args;
  if (how === '=' || how === '==')
    return asPattern ? globPattern(right).test(left) : left === right;
  if (how === '!=') return asPattern ? !globPattern(right).test(left) : left !== right;
  if (how === '<') return byName(left, right) < 0;
  if (how === '>') return byName(left, right) > 0;
  if (how === '=~') return new RegExp(right).test(left);
  if (!/^-(eq|ne|gt|lt|ge|le)$/.test(how)) return;
  for (const side of [left, right])
    if (!/^\s*-?\d+\s*$/.test(side)) {
      throw new Problem(`${me()}[: ${side}: integer expression expected`, 2);
    }
  const [x, y] = [+left, +right];
  return {
    '-eq': x === y,
    '-ne': x !== y,
    '-gt': x > y,
    '-lt': x < y,
    '-ge': x >= y,
    '-le': x <= y,
  }[how];
}
function runDouble(words: Word[], io: Io): number {
  const parts: string[][] = [[]];
  const signs: string[] = [];
  let pattern = false;
  for (const word of words) {
    const sign = plain(word);
    if (sign === '&&' || sign === '||') {
      signs.push(sign);
      parts.push([]);
      pattern = false;
    } else {
      parts.at(-1)!.push(pattern ? patternOf(word, io) : joined(word, io));
      if (sign === '==' || sign === '=' || sign === '!=') pattern = true;
    }
  }
  let result = !!check(parts[0], io, true);
  signs.forEach((sign, i) => {
    if (sign === '&&') result = result && !!check(parts[i + 1], io, true);
    else result = result || !!check(parts[i + 1], io, true);
  });
  return +!result;
}
tools.test = (args, io) => {
  // [ a -a b ] and [ a -o b ]: rare today, but old scripts have them.
  const at = args.findIndex((arg) => arg === '-o' || arg === '-a');
  if (at > 0 && args.length > 3) {
    const [left, right] = [args.slice(0, at), args.slice(at + 1)].map(
      (part) => !tools.test(part, io),
    );
    return +!(args[at] === '-a' ? left && right : left || right);
  }
  if (!args.length) return 1;
  const result = check(args, io);
  if (result === undefined) {
    io.err(
      args.length === 2 || args.length === 3
        ? `${me()}[: ${args[args.length - 2]}: ${args.length === 2 ? 'unary' : 'binary'} operator expected\n`
        : `${me()}[: too many arguments\n`,
    );
    return 2;
  }
  return +!result;
};
tools['['] = (args, io) => {
  if (args.at(-1) !== ']') {
    io.err(`${me()}[: missing \`]'\n`);
    return 2;
  }
  return tools.test(args.slice(0, -1), io);
};
tools.shift = (args) => {
  scope.args = scope.args.slice(+(args[0] || 1));
};
tools.read = (args, io) => {
  const names = args.filter((arg, i) => arg[0] !== '-' && args[i - 1] !== '-p');
  const ask = args.indexOf('-p');
  if (ask >= 0 && io.in === null) io.err(args[ask + 1] || '');
  if (!io.in) {
    if (state.typed?.length) {
      const answer = state.typed.shift();
      state.vars[names[0] || 'REPLY'] = answer;
      return 0;
    }
    return 1;
  }
  if (io.in.at >= io.in.text.length) {
    names.forEach((name) => (state.vars[name] = ''));
    return 1;
  }
  const end = io.in.text.indexOf('\n', io.in.at);
  const line = io.in.text.slice(io.in.at, end < 0 ? undefined : end);
  io.in.at = end < 0 ? io.in.text.length : end + 1;
  const words = line.trim().split(/\s+/);
  if (!names.length) state.vars.REPLY = line;
  names.forEach((name, i) => {
    state.vars[name] =
      i === names.length - 1
        ? names.length === 1
          ? line.trim()
          : line.trim().split(/\s+/).slice(i).join(' ')
        : words[i] || '';
  });
  return end < 0 ? 1 : 0;
};
/** let "i++" and let "i = i + 2". It ends with 0 if the answer is not zero, like a true question. */
tools.let = (args) => {
  const fill = (code: string) =>
    String(sum(code.replace(/\$?\{?\b([A-Za-z_]\w*)\b\}?/g, (_, name) => variable(name) || '0')));
  let answer = '0';
  for (const code of args) {
    const step = code.match(/^\s*(\w+)\s*(\+\+|--)\s*$/);
    const set = code.match(/^\s*([A-Za-z_]\w*)\s*([-+*/%]?)=(?!=)(.*)$/);
    if (step) {
      answer = variable(step[1]) || '0';
      state.vars[step[1]] = String(+answer + (step[2] === '++' ? 1 : -1));
    } else if (set) {
      answer = fill(set[2] ? `${variable(set[1]) || 0} ${set[2]} (${set[3]})` : set[3]);
      state.vars[set[1]] = answer;
    } else answer = fill(code);
  }
  return +answer ? 0 : 1;
};
