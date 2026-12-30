/**
 * A small, safe copy of a Linux terminal.
 *
 * Files are plain objects: { t: 'text' } is a file and { d: { name: ... } } is a folder.
 * Nothing here can touch the player's real computer.
 */
import { byId, escapeHtml } from './dom';
import { changeMeter, output, print, say, tip } from './print';
import { game, history, replaying, state } from './state';
import { showCommand } from './show';
import { chapter, finish, passTask } from './story';

/** Makes a file. Files belong to ORIN unless you say otherwise, so players cannot change them. */
export const file = (t: string, own = 'orin', extra = {}) => ({ t, own, ...extra });
export const folder = (d: Record<string, any>) => ({ d });

/** Remembers that something happened, so the story can react after the output is printed. */
export const emit = (name: string, data?: any) => state.events.push([name, data]);
const cwdName = () =>
  '~' +
  state.cwd
    .slice(1)
    .map((x) => '/' + x)
    .join('');

/** Stops a command with an error message, and a tip to help the player. */
export const fail = (message: string, help = ''): never => {
  throw { m: message, t: help };
};
/** Follows a path like ~/lab/notes.txt. Returns the file or folder, or an error. */
export const find = (path: string): any => {
  const parts = path.startsWith('/') ? [] : path[0] === '~' ? [state.home] : [...state.cwd];
  for (const s of path.replace(/^~/, '').split('/')) {
    if (!s || s === '.') continue;
    if (s === '..') parts.pop();
    else parts.push(s);
  }
  let n = state.root;
  for (const s of parts) {
    if (!n.d) return { err: 'Not a directory' };
    if (n.lock) return { err: 'Permission denied' };
    if (!Object.hasOwn(n.d, s)) return { err: 'No such file or directory' };
    n = n.d[s];
  }
  return { n, parts };
};
export const parent = (path: string): any => {
  const m = path.replace(/\/+$/, '').match(/^(.*\/)?([^/]+)$/);
  if (!m || /^(\.\.?|~)$/.test(m[2])) return { err: 'Is a directory' };
  return { ...find(m[1] || '.'), name: m[2] };
};
export const owner = (n) => n.own || state.owner;
const mode = (n) =>
  n.d
    ? n.lock
      ? 'drwx------'
      : 'drwxr-xr-x'
    : '-' +
      ['', '', '']
        .map(
          (_, i) =>
            (n.r === false ? '-' : 'r') +
            ((i ? n.open : n.w !== false) ? 'w' : '-') +
            (n.x ? 'x' : '-'),
        )
        .join('');
const readable = (c, path) => {
  const r = find(path);
  if (r.err)
    fail(
      `${c}: ${path}: ${r.err}`,
      /^[a-z]/.test(path) && !r.err.startsWith('P')
        ? 'Check the name with <code>ls</code>. Spelling and dots matter.'
        : '',
    );
  if (r.n.d)
    fail(`${c}: ${path}: Is a directory`, 'That is a folder. Go inside it with <code>cd</code>.');
  if (r.n.r === false) fail(`${c}: ${path}: Permission denied`, (emit('noread', r), ''));
  return r;
};
const input = (c, files, stdin) => {
  if (files.length)
    return files
      .map((f) => {
        const r = readable(c, f);
        emit('read', { file: r.parts.at(-1), r, cmd: c });
        return r.n.t;
      })
      .join('\n');
  if (stdin != null) return stdin;
  fail(`${c}: missing file name`, `Tell it which file, like <code>${c} notes.txt</code>`);
};
const count = (a) => {
  let n = 10;
  const f = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '-n') n = +a[++i];
    else if (/^-n?\d+$/.test(a[i])) n = +a[i].replace(/\D/g, '');
    else f.push(a[i]);
  }
  return [n || 10, f];
};
const place = (c, a) => {
  if (a.length < 2)
    fail(
      `${c}: missing destination`,
      `It needs two names, from and to: <code>${c} old.txt new.txt</code>`,
    );
  const s = find(a[0]);
  if (s.err) fail(`${c}: cannot stat '${a[0]}': ${s.err}`, 'Check the name with <code>ls</code>.');
  if (s.n.d) fail(`${c}: ${a[0]} is a folder`, 'Here, only files can be moved.');
  let t = find(a[1]),
    name = s.parts.at(-1);
  if (t.err || !t.n.d) {
    if (/\/$/.test(a[1])) fail(`${c}: cannot create '${a[1]}': Not a directory`);
    const q = parent(a[1]);
    if (q.err || !q.n.d) fail(`${c}: cannot create '${a[1]}': ${q.err || 'Not a directory'}`);
    t = q;
    name = q.name;
  }
  if (t.n.lock) fail(`${c}: cannot create '${a[1]}': Permission denied`);
  const old = t.n.d[name];
  if (old && (old.d || owner(old) !== state.user))
    fail(`${c}: cannot overwrite '${name}': Permission denied`);
  return {
    s,
    dir: t.n,
    name,
    from: find('/' + s.parts.slice(0, -1).join('/')).n,
    old: s.parts.at(-1),
    where: t.parts || [],
  };
};
export const builtins = {
  ls(a) {
    const fl = a
        .filter((x) => x[0] === '-')
        .join('')
        .replace(/-/g, ''),
      t = a.find((x) => x[0] !== '-') || '.';
    if (/[^alh]/.test(fl)) fail('ls: this terminal only knows -a and -l');
    const r = find(t);
    if (r.err || r.n.lock) fail(`ls: cannot open '${t}': ${r.err || 'Permission denied'}`);
    let names = r.n.d ? Object.keys(r.n.d).sort() : [t];
    if (r.n.d) names = fl.includes('a') ? ['.', '..', ...names] : names.filter((x) => x[0] !== '.');
    const node = (x) => (/^\.\.?$/.test(x) ? { d: {} } : r.n.d ? r.n.d[x] : r.n),
      show = (x) => (node(x).d ? `<b>${escapeHtml(x)}/</b>` : escapeHtml(x));
    const line = (x, f) =>
      fl.includes('l') ? `${mode(node(x))} ${owner(node(x)).padEnd(4)} ${f(x)}` : f(x);
    names.forEach((x) => {
      if (!/^\.\.?$/.test(x) && !state.seen.includes(x)) state.seen.push(x);
    });
    emit('ls', { fl, here: (r.parts || [])[1], parts: r.parts });
    if (r.n.d)
      state.drawn = {
        fl,
        names: Object.keys(r.n.d).sort(),
        parts: { path: r.parts, folders: Object.keys(r.n.d).filter((x) => r.n.d[x].d) },
        about: (x) => `${mode(node(x))} ${owner(node(x))}`,
      };
    state.html =
      names.map((x) => line(x, show)).join(fl.includes('l') ? '\n' : '   ') || '<i>(empty)</i>';
    return names.map((x) => line(x, (y) => y)).join('\n');
  },
  cat(a, i) {
    return input('cat', a, i);
  },
  head(a, i) {
    const [n, f] = count(a);
    const all = input('head', f, i).split('\n');
    emit('part', { all, n });
    return all.slice(0, n).join('\n');
  },
  tail(a, i) {
    const [n, f] = count(a);
    const all = input('tail', f, i).split('\n');
    emit('part', { all, n, end: true });
    return all.slice(-n).join('\n');
  },
  wc(a, i) {
    const t = input(
      'wc',
      a.filter((x) => x[0] !== '-'),
      i,
    );
    return a.includes('-l')
      ? String(t ? t.split('\n').length : 0)
      : `${t.split('\n').length} ${t.split(/\s+/).length} ${t.length}`;
  },
  sort(a, i) {
    return input(
      'sort',
      a.filter((x) => x[0] !== '-'),
      i,
    )
      .split('\n')
      .sort()
      .join('\n');
  },
  grep(a, i) {
    const fl = a.filter((x) => /^-[a-z]+$/.test(x)).join(''),
      [w, ...f] = a.filter((x) => !/^-[a-z]+$/.test(x));
    if (!w || (!f.length && i == null))
      fail(
        'usage: grep WORD FILE',
        'The word first, then the file: <code>grep word file.txt</code>',
      );
    const low = (x) => (fl.includes('i') ? x.toLowerCase() : x),
      all = input('grep', f, i).split('\n'),
      hit = all
        .map((l, k) => [l, k + 1])
        .filter(([l]) => low(l).includes(low(w)) !== fl.includes('v'));
    if (!hit.length)
      state.tips.push(
        'No lines matched. <code>grep</code> says nothing when it finds nothing. Capital letters count, so check those too.',
      );
    emit('grep', { hits: hit.map((x) => x[0]), all });
    const pre = (k) => (fl.includes('n') ? k + ':' : '');
    state.html = hit
      .map(
        ([l, k]) =>
          pre(k) +
          escapeHtml(l)
            .split(escapeHtml(w))
            .join(`<b>${escapeHtml(w)}</b>`),
      )
      .join('\n');
    return hit.map(([l, k]) => pre(k) + l).join('\n');
  },
  find(a) {
    const at = a[0] && a[0][0] !== '-' ? a.shift() : '.',
      k = a.indexOf('-name'),
      pat = k >= 0 ? a[k + 1] : '*';
    if (k >= 0 && !pat)
      fail(
        "find: missing argument to `-name'",
        'Give it a pattern: <code>find . -name "*215*"</code>',
      );
    if (k < 0 && a.length)
      fail(
        `find: unknown option '${a[0]}'`,
        'This terminal knows <code>find . -name "*word*"</code>',
      );
    const r = find(at);
    if (r.err) fail(`find: '${at}': ${r.err}`);
    const re = new RegExp(
        '^' +
          pat
            .replace(/[.+^${}()|[\]\\]/g, '\\$&')
            .replace(/\*/g, '.*')
            .replace(/\?/g, '.') +
          '$',
      ),
      got = [];
    const walk = (n, path, name) => {
      if (re.test(name)) got.push(path);
      if (n.d && !n.lock)
        for (const x of Object.keys(n.d).sort()) walk(n.d[x], path.replace(/\/$/, '') + '/' + x, x);
    };
    walk(r.n, at, at);
    emit('find', { got, at, pat });
    if (!got.length)
      state.tips.push(
        'Nothing found. Stars mean "anything", so <code>"*215*"</code> finds any name with 215 in it. Try it from <code>~</code>, the top of the ship.',
      );
    return got.join('\n');
  },
  cd(a) {
    const t = a[0] || '~',
      r = find(t);
    if (r.err)
      fail(
        `cd: ${t}: ${r.err}`,
        r.err[0] === 'N'
          ? 'Use <code>ls</code> to see what is here. <code>cd ..</code> takes you up one level.'
          : '',
      );
    if (!r.n.d) fail(`cd: ${t}: Not a directory`, 'That is a file. Read it with <code>cat</code>.');
    if (r.n.lock)
      fail(
        `cd: ${t}: Permission denied`,
        game.lockedTip || 'The door is locked. ORIN controls it.',
      );
    if (!r.parts.length) fail('cd: /: that is as far as you can go', 'You are already at the top.');
    const no = chapter().stop?.(r.parts);
    if (no) fail('The door will not open.', no);
    state.cwd = r.parts;
    emit('cd', { room: r.parts[1] || '' });
    return '';
  },
  pwd() {
    return '/' + state.cwd.join('/');
  },
  chmod(a) {
    if (a.length < 2)
      fail(
        'usage: chmod +x FILE',
        'Say what to allow, then the file: <code>chmod +x plan.sh</code>',
      );
    const r = find(a[1]);
    if (r.err) fail(`chmod: cannot access '${a[1]}': ${r.err}`);
    if (r.n.d || owner(r.n) !== state.user)
      fail(
        `chmod: changing permissions of '${a[1]}': Operation not permitted`,
        'You can only change files that you own.',
      );
    const m = a[0].match(/^([ugoa]*)([+-])([rwx]+)$/),
      n = a[0].match(/^([0-7])[0-7][0-7]$/),
      n1 = n && +n[1],
      was = mode(r.n);
    // `open` means everybody may change the file, which is almost never a good idea.
    if (/^[go]*[go]-/.test(a[0])) r.n.open = false;
    else if (m) for (const k of m[3]) r.n[k] = m[2] === '+';
    else if (n) {
      r.n.open = /[2367]$/.test(a[0]);
      r.n.r = !!(n1 & 4);
      r.n.w = !!(n1 & 2);
      r.n.x = !!(n1 & 1);
    } else
      fail(
        `chmod: invalid mode: '${a[0]}'`,
        'Try <code>+x</code> to allow running or <code>+r</code> to allow reading.',
      );
    emit('chmod', { n: r.n, file: r.parts.at(-1), was, now: mode(r.n) });
    return '';
  },
  cp(a) {
    const q = place('cp', a);
    if (q.s.n.r === false)
      fail(`cp: cannot open '${a[0]}': Permission denied`, 'You cannot copy what you cannot read.');
    // Copying over a file changes its text but keeps its owner and permissions, like real Linux.
    const existing = q.dir.d[q.name];
    q.dir.d[q.name] = existing ? { ...existing, t: q.s.n.t } : { ...q.s.n, own: state.user };
    state.seen.push(q.name);
    emit('put', q);
    return '';
  },
  mv(a) {
    const q = place('mv', a);
    if (owner(q.s.n) !== state.user)
      fail(`mv: cannot move '${a[0]}': Permission denied`, 'That file is not yours.');
    delete q.from.d[q.old];
    q.dir.d[q.name] = q.s.n;
    state.seen.push(q.name);
    emit('put', { ...q, moved: 1 });
    return '';
  },
  echo(a) {
    return a.join(' ');
  },
  who() {
    const people: string[] = state.who || [state.user + '    pts/0'];
    emit('who', { people });
    return people.join('\n');
  },
  whoami() {
    return state.user;
  },
  ps(a) {
    const all = /a/.test(a.join('')),
      ps = state.procs.filter((x) => all || x[0] === state.user);
    emit('ps', { all, programs: ps });
    return [
      'USER  PID  COMMAND',
      ...ps.map(([u, i, c]) => `${u.padEnd(5)} ${String(i).padEnd(4)} ${c}`),
    ].join('\n');
  },
  kill(a) {
    const id = a.find((x) => /^\d+$/.test(x));
    if (!id) fail('usage: kill PID', 'It needs the number from <code>ps aux</code>, not the name.');
    const q = state.procs.find((x) => x[1] === +id);
    if (!q) fail(`kill: (${id}) - No such process`, 'Check the PID column in <code>ps aux</code>.');
    if (q[0] !== state.user)
      fail(
        `kill: (${id}) - Operation not permitted`,
        'You can only stop programs that belong to you.',
      );
    if (q[2] === 'bash') fail('kill: that is the terminal you are typing in', 'Let us not.');
    state.procs = state.procs.filter((x) => x !== q);
    emit('kill', { pid: +id, program: q[2], left: state.procs });
    return '';
  },
  history() {
    return history.map((h, i) => `${i + 1}  ${h}`).join('\n');
  },
  help() {
    state.tips.push(
      'Commands in this chapter: ' +
        state.chips.map((k) => `<code>${escapeHtml(k)}</code>`).join(', ') +
        '. Up arrow brings back your last command, and Tab finishes a name. Stuck? Press Hint.',
    );
    return '';
  },
  clear() {
    byId('out').innerHTML = '';
    return '';
  },
  sudo() {
    emit('forbidden', 'sudo');
    fail(`${state.user} is not in the sudoers file.`);
  },
  rm() {
    emit('forbidden', 'rm');
    fail('rm: Permission denied');
  },
  exit() {
    fail('exit: there is nowhere to go', 'Use the Chapters button to leave the game.');
  },
};

const NOT_INSTALLED = [
  'nano',
  'vim',
  'vi',
  'bash',
  'sh',
  'touch',
  'mkdir',
  'less',
  'man',
  'curl',
  'ping',
];

/** Runs a script with ./name, if it is allowed to run. */
function runFile(path: string, args: string[] = []) {
  const r = find(path);
  const name = r.parts?.at(-1);
  if (r.err) fail(`${path}: ${r.err}`);
  if (r.n.d) fail(`${path}: Is a directory`);
  if (!r.n.x) {
    emit('norun', { n: r.n, file: name });
    fail(
      `${path}: Permission denied`,
      `The file is here, but it is not allowed to run yet. <code>chmod +x ${escapeHtml(name)}</code> will fix that.`,
    );
  }
  emit('run', { n: r.n, file: name });
  return game.runFile?.(name, r.n, args) || '';
}

/** Splits a line into words, quotes and symbols: echo "hi" > a.txt */
export function tokens(raw: string): { t?: string; op?: string }[] {
  return (raw.match(/"[^"]*"|'[^']*'|>>|[>|]|[^\s>|"']+/g) || []).map((x) =>
    /^["']/.test(x) ? { t: x.slice(1, -1) } : /^(>>?|\|)$/.test(x) ? { op: x } : { t: x },
  );
}

/** Turns `a | b > file` into its commands and the file to write to. */
function readLine(raw: string) {
  const parts = tokens(raw);
  const commands: string[][] = [[]];
  let target: [string, string] | null = null;
  for (let i = 0; i < parts.length; i++) {
    const { op, t } = parts[i];
    if (op === '|') commands.push([]);
    else if (op) {
      if (!parts[i + 1]?.t)
        fail(
          'syntax error: no file name after ' + op,
          'Say where the text should go: <code>echo hello > file.txt</code>',
        );
      target = [op, parts[++i].t!];
    } else commands.at(-1)!.push(t!);
  }
  return { commands, target };
}

/** Works out the kindest thing to say about a command that does not exist. */
function explainUnknown(name: string) {
  const lower = name.toLowerCase();
  const here = find(name);
  const known = (x: string) => Object.hasOwn(builtins, x) || Object.hasOwn(game.commands || {}, x);
  if (known(lower))
    return `Linux cares about capital letters. Try <code>${escapeHtml(lower)}</code>`;
  if (NOT_INSTALLED.includes(name))
    return 'That is a real command, but this terminal does not have it.';
  if (/^ls-/.test(name)) return 'Put a space before the dash: <code>ls -a</code>';
  if (/^cd\./.test(name)) return 'Put a space after cd: <code>cd ..</code>';
  if (!here.err)
    return here.n.run || /\.sh$/.test(name)
      ? `To run a file in this folder, put <code>./</code> in front: <code>./${escapeHtml(name)}</code>`
      : `<b>${escapeHtml(name)}</b> is here, but start with a command, like <code>${here.n.d ? 'cd' : 'cat'} ${escapeHtml(name)}</code>`;
  return 'No harm done, typos cost nothing. Press Hint if you are stuck.';
}

/** Saves output into a file, for > and >>. */
function writeTo([arrow, path]: [string, string], text: string) {
  const where = parent(path);
  if (where.err || !where.n.d || where.n.lock) fail(`${path}: ${where.err || 'Permission denied'}`);
  const old = where.n.d[where.name];
  /** How many lines were in the file already, and stay there. */
  const kept = arrow === '>>' && old?.t ? old.t.split('\n').length : 0;
  const gone = arrow === '>' && !!old?.t;
  if (old && (old.d || owner(old) !== state.user || old.w === false))
    fail(`${path}: ${old.d ? 'Is a directory' : 'Permission denied'}`);
  if (old) old.t = arrow === '>>' && old.t ? old.t + '\n' + text : text;
  else where.n.d[where.name] = { t: text };
  state.seen.push(where.name);
  emit('write', { file: where.name, n: where.n.d[where.name], op: arrow, kept, gone });
}

const FREE = ['help', 'history', 'clear', 'echo'];

/**
 * Runs one line, prints the result, and lets the story react.
 * `line` is what really runs, for games that fill in variables first.
 */
export function runShell(raw: string, filledIn = raw) {
  print(`${prompt(true)} ${escapeHtml(raw)}`, 'cmd');
  state.events = [];
  state.tips = [];
  state.html = null;
  state.drawn = null;
  const from = [...state.cwd];
  let text = '';
  let worked = true;
  let costs = false;
  let last: string[] = [];
  let target: [string, string] | null = null;
  /** Every command on the line, and what came out of it. */
  const stages: { words: string[]; text: string }[] = [];
  try {
    const line = readLine(filledIn);
    target = line.target;
    let pipe: string | undefined;
    for (const words of line.commands) {
      const [name, ...args] = words;
      last = words;
      if (!name) fail('syntax error near |', 'A pipe needs a command on both sides.');
      state.html = null;
      if (!FREE.includes(name)) costs = true;
      const extra = game.commands || {};
      if (Object.hasOwn(extra, name)) pipe = extra[name](args, pipe);
      else if (Object.hasOwn(builtins, name)) pipe = (builtins as any)[name](args, pipe);
      else if (name.includes('/')) pipe = runFile(name, args);
      else fail(`${name}: command not found`, explainUnknown(name));
      stages.push({ words, text: pipe || '' });
    }
    text = pipe || '';
    if (target) {
      writeTo(target, text);
      state.html = null;
    }
  } catch (problem: any) {
    if (!problem.m) throw problem;
    worked = false;
    output(escapeHtml(problem.m));
    if (problem.t) state.tips.unshift(problem.t);
    state.events = state.events.filter(([name]: [string]) => /^no|forbidden/.test(name));
  }
  if (worked && text && !target) output(state.html || escapeHtml(text));
  if (worked && text && !target) emit('shown', { text });
  state.tips.forEach(tip);
  if (game.showsCommands && !replaying) {
    if (worked && stages.length > 1) state.events.push(['pipe', { stages }]);
    drawCommand(last, from, worked ? text : null);
  }
  for (const [name, data] of state.events) {
    if (state.over || state.choice) break;
    if (name === 'forbidden') game.onForbidden?.(data);
    else chapter().on?.[name]?.(data || {});
  }
  if (state.over || state.choice) return;
  if (costs && worked) {
    changeMeter(-1);
    if (state.meter === 0) return finish('empty');
    if (state.meter === 15) say(game.lowMeter || 'Your chest hurts. Not much air left.');
  }
  if (!state.task) return;
  /** What the story checks: the last command, its words, everything printed, and the whole line. */
  const attempt = {
    ok: worked,
    name: last[0],
    args: last.slice(1),
    text,
    raw: raw.trim(),
    target: target?.[1],
    read: state.events
      .filter(([n]: [string]) => n === 'read')
      .map(([, d]: [string, any]) => d.file),
  };
  const verdict = state.task.check(attempt);
  if (verdict === true) passTask(attempt);
  else if (typeof verdict === 'string' && verdict) tip(verdict);
}

/** Gives the panel over the picture what it needs, see show.ts. */
function drawCommand([name, ...args]: string[], from: string[], text: string | null) {
  /** The rooms that the player knows about, so that the map does not spoil anything. */
  const rooms = (path: string[]) => {
    const here = find('/' + path.join('/')).n?.d || {};
    return Object.keys(here).filter(
      (x) => here[x].d && (state.seen.includes(x) || from.includes(x) || state.cwd.includes(x)),
    );
  };
  const events = state.events
    .filter(([key]: [string]) => key !== 'ls' || state.drawn)
    .map(([key, data]: [string, any]) => [
      key,
      key === 'ls' ? state.drawn : key === 'cd' ? { rooms } : data,
    ]);
  showCommand({ name, args, from, events, text: text ?? undefined });
}

/* ---------- used by every game that has a terminal ---------- */

/** The starting state for a terminal game. */
export const shellState = (root: any, cwd: string[], machine: string, user = 'you') => ({
  root,
  cwd,
  home: cwd[0],
  machine,
  user,
  owner: user,
  who: null,
  procs: [],
  events: [],
  tips: [],
  html: null,
});

export const prompt = (plain = false) => {
  const name = `${state.user}@${state.machine}:`;
  return `${plain ? name : `<span class="h">${name}</span>`}${escapeHtml(cwdName())}$`;
};

/** Files the player has already seen in this folder, shown as buttons. */
export const visibleFiles = () =>
  Object.keys(find('.').n?.d || {}).filter(
    (name) => state.seen.includes(name) && !state.chips.includes(name),
  );

/** Finishes a half-typed file name, for the Tab key. */
export function completePath(line: string) {
  const m = line.match(/^(.*?)([^\s/]*)$/)!;
  const dir = (m[1].match(/\S*$/) || [''])[0];
  const r = find(dir || '.');
  if (!m[2] || r.err || !r.n.d) return null;
  const matches = Object.keys(r.n.d).filter((name) => name.startsWith(m[2]));
  return matches.length === 1 ? m[1] + matches[0] + (r.n.d[matches[0]].d ? '/' : '') : line;
}
