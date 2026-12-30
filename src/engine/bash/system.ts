/** The tools for files, folders, programs, disks and packages. */
import { state } from '../state';
import { sha256 } from '../sha256';
import {
  above,
  byName,
  copyNode,
  globPattern,
  human,
  letters,
  look,
  may,
  newNode,
  show,
  sizeOf,
  split,
  when,
  write,
  type Node,
} from './files';
import { BUILT_IN, call, findProgram, readAll, Running, tools, type Io } from './run';
import { linesOf, options, stop, textOf } from './text';
import { MANUAL } from './manual';

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const root = () => state.user === 'root';

/* ---------- looking around ---------- */

tools.pwd = (_, io) => io.out(show(state.cwd) + '\n');
tools.cd = (args, io) => {
  const home = state.vars.HOME || '/';
  const to = args[0] === undefined ? home : args[0] === '-' ? state.vars.OLDPWD || home : args[0];
  if (args.length > 1) stop('bash: cd: too many arguments');
  const found = look(to);
  const problem =
    found.err ??
    (!found.node!.d ? 'Not a directory' : may(found.node!, 1) ? undefined : 'Permission denied');
  if (problem) stop(`bash: cd: ${to}: ${problem}`);
  state.vars.OLDPWD = show(state.cwd);
  // The way you came stays, also if a part of it is a link.
  state.cwd = found.node && look(show(split(to)), false).node?.link ? split(to) : found.parts!;
  if (args[0] === '-') io.out(show(state.cwd) + '\n');
  state.moved = true;
};
tools.ls = (args, io) => {
  const { has, rest } = options('ls', args, 'laAhtSrRd1Fi', '', {
    all: 'a',
    human: 'h',
    'human-readable': 'h',
    reverse: 'r',
    recursive: 'R',
    color: '1',
  });
  const paths = rest.length ? rest : ['.'];
  let code = 0;
  const order = (list: [string, Node][]) => {
    list.sort(([x], [y]) => byName(x, y));
    if (has.t) list.sort(([, x], [, y]) => y.time - x.time);
    if (has.S) list.sort(([, x], [, y]) => sizeOf(y) - sizeOf(x));
    if (has.r) list.reverse();
    return list;
  };
  const size = (node: Node) => (has.h ? human(sizeOf(node)) : String(sizeOf(node)));
  const print = (list: [string, Node][], total: boolean) => {
    const color = (name: string, node: Node) =>
      node.d || node.mode & 0o111 || node.link ? `<b>${escape(name)}</b>` : escape(name);
    if (!has.l) {
      if (!list.length) return;
      const gap = io.screen && !has['1'] ? '  ' : '\n';
      io.out(
        list.map(([name]) => name).join(gap) + '\n',
        list.map(([name, node]) => color(name, node)).join(gap) + '\n',
      );
      return;
    }
    const wide = (pick: (node: Node) => string) =>
      Math.max(0, ...list.map(([, node]) => pick(node).length));
    const links = (node: Node) =>
      String(node.d ? 2 + Object.values(node.d).filter((child) => child.d).length : 1);
    const [n, own, group, big] = [
      wide(links),
      wide((x) => x.own),
      wide((x) => x.group),
      wide(size),
    ];
    if (total)
      io.out(
        `total ${has.h ? human(list.reduce((all, [, node]) => all + Math.ceil(sizeOf(node) / 4096) * 4096, 0)) : list.reduce((all, [, node]) => all + Math.ceil(sizeOf(node) / 4096) * 4, 0)}\n`,
      );
    for (const [name, node] of list) {
      const t = when(node.time);
      const old = state.now - node.time > 60 * 24 * 182;
      const start = `${letters(node)} ${links(node).padStart(n)} ${node.own.padEnd(own)} ${node.group.padEnd(group)} ${size(node).padStart(big)} ${t.monthName} ${String(+t.day).padStart(2)} ${old ? ' ' + t.year : `${t.hour}:${t.minute}`} `;
      const end = node.link ? ` -> ${node.link}` : '';
      io.out(start + name + end + '\n', escape(start) + color(name, node) + escape(end) + '\n');
    }
  };
  const folders: [string, Node][] = [];
  const files: [string, Node][] = [];
  for (const path of paths) {
    // With -l, a link is shown as a link, unless there is a / at the end.
    const real = look(path, !has.l || path.endsWith('/'));
    if (real.err !== undefined) {
      io.err(`ls: cannot access '${path}': ${real.err}\n`);
      code = 2;
    } else if (real.node.d && !has.d) folders.push([path, real.node]);
    else files.push([path, real.node]);
  }
  print(order(files), false);
  let first = !files.length;
  const open = (path: string, node: Node) => {
    if (!may(node, 4)) {
      io.err(`ls: cannot open directory '${path}': Permission denied\n`);
      code = 2;
      return;
    }
    if (paths.length > 1 || has.R) io.out(`${first ? '' : '\n'}${path}:\n`);
    first = false;
    const inside = Object.entries(node.d!).filter(([name]) => has.a || has.A || name[0] !== '.');
    const list = order(inside);
    if (has.a) list.unshift(['.', node], ['..', look(path + '/..').node || node]);
    print(list, true);
    state.listed = {
      path,
      names: list.map(([name, one]) => ({ name, folder: !!one.d })),
      flags: Object.keys(has).join(''),
    };
    if (has.R)
      for (const [name, child] of inside)
        if (child.d) open(`${path.replace(/\/$/, '')}/${name}`, child);
  };
  order(folders).forEach(([path, node]) => open(path, node));
  return code;
};
tools.tree = (args, io) => {
  const { has, rest } = options('tree', args, 'da', 'L');
  const path = rest[0] || '.';
  const found = look(path);
  if (found.err !== undefined || !found.node.d)
    return (io.out(`${path}  [error opening dir]\n\n0 directories, 0 files\n`), 2);
  let [folders, files] = [0, 0];
  io.out(path + '\n');
  const walk = (node: Node, start: string, depth: number) => {
    const list = Object.entries(node.d!)
      .filter(([name, child]) => (has.a || name[0] !== '.') && (!has.d || child.d))
      .sort(([x], [y]) => byName(x, y));
    list.forEach(([name, child], i) => {
      const last = i === list.length - 1;
      if (child.d) folders++;
      else files++;
      io.out(`${start}${last ? '└── ' : '├── '}${name}\n`);
      if (child.d && (!has.L || depth < +has.L))
        walk(child, start + (last ? '    ' : '│   '), depth + 1);
    });
  };
  walk(found.node, '', 1);
  io.out(
    `\n${folders} director${folders === 1 ? 'y' : 'ies'}, ${files} file${files === 1 ? '' : 's'}\n`,
  );
};
tools.file = (args, io) => {
  for (const path of args) {
    const found = look(path);
    const node = found.node;
    const kind =
      found.err !== undefined
        ? `cannot open \`${path}' (${found.err})`
        : node!.d
          ? 'directory'
          : node!.pack
            ? { tar: 'gzip compressed data', gz: 'gzip compressed data', zip: 'Zip archive data' }[
                node!.pack.kind
              ]
            : /^#!.*bash/.test(node!.t || '')
              ? 'Bourne-Again shell script, ASCII text executable'
              : node!.t
                ? 'ASCII text'
                : 'empty';
    io.out(`${path}: ${kind}\n`);
  }
};
tools.stat = (args, io) => {
  for (const path of args) {
    const found = look(path, false);
    if (found.err !== undefined) return (io.err(`stat: cannot statx '${path}': ${found.err}\n`), 1);
    const t = when(found.node.time);
    io.out(
      `  File: ${path}\n  Size: ${sizeOf(found.node)}\nAccess: (${found.node.mode.toString(8).padStart(4, '0')}/${letters(found.node)})  Uid: ${found.node.own}   Gid: ${found.node.group}\nModify: ${t.year}-${t.month}-${t.day} ${t.hour}:${t.minute}:00\n`,
    );
  }
};
tools.basename = ([path = '', end = ''], io) => {
  const name = path.replace(/\/+$/, '').split('/').pop() || '/';
  io.out((end && name !== end && name.endsWith(end) ? name.slice(0, -end.length) : name) + '\n');
};
tools.dirname = ([path = ''], io) =>
  io.out((path.replace(/\/+$/, '').match(/^(.*)\/[^/]*$/)?.[1] ?? '.') + '\n');
tools.realpath = tools.readlink = (args, io) => {
  const found = look(args.filter((arg) => arg[0] !== '-')[0] || '');
  if (found.err !== undefined) return 1;
  io.out(show(found.parts) + '\n');
};

/* ---------- making, moving and removing ---------- */

tools.mkdir = (args, io) => {
  const { has, rest } = options('mkdir', args, 'pv', 'm', { parents: 'p' });
  if (!rest.length) stop("mkdir: missing operand\nTry 'mkdir --help' for more information.");
  let code = 0;
  for (const path of rest) {
    const steps = has.p ? split(path).map((_, i, all) => show(all.slice(0, i + 1))) : [path];
    for (const step of steps) {
      const found = look(step);
      if (found.err === undefined) {
        if (has.p && found.node.d) continue;
        io.err(`mkdir: cannot create directory '${path}': File exists\n`);
        code = 1;
        break;
      }
      const spot = above(step);
      const problem = spot.err || (may(spot.dir, 2) ? undefined : 'Permission denied');
      if (problem) {
        io.err(`mkdir: cannot create directory '${path}': ${problem}\n`);
        code = 1;
        break;
      }
      spot.dir.d![spot.name] = newNode({ d: {} });
    }
  }
  return code;
};
tools.rmdir = (args, io) => {
  let code = 0;
  for (const path of args.filter((arg) => arg[0] !== '-')) {
    const found = look(path, false);
    const problem =
      found.err ??
      (!found.node!.d
        ? 'Not a directory'
        : Object.keys(found.node!.d).length
          ? 'Directory not empty'
          : undefined);
    if (problem) {
      io.err(`rmdir: failed to remove '${path}': ${problem}\n`);
      code = 1;
    } else delete above(path).dir.d![above(path).name];
  }
  return code;
};
tools.touch = (args, io) => {
  if (!args.length) stop("touch: missing file operand\nTry 'touch --help' for more information.");
  let code = 0;
  for (const path of args.filter((arg) => arg[0] !== '-')) {
    const found = look(path);
    if (found.err === undefined) {
      found.node.time = state.now;
      continue;
    }
    const spot = above(path);
    const problem = spot.err || (may(spot.dir, 2) ? undefined : 'Permission denied');
    if (problem) {
      io.err(`touch: cannot touch '${path}': ${problem}\n`);
      code = 1;
    } else spot.dir.d![spot.name] = newNode({ t: '' });
  }
  return code;
};
/** cp and mv: many things into one folder, or one thing to a new name. */
const carry = (name: 'cp' | 'mv') => {
  tools[name] = (args, io) => {
    const { has, rest } = options(name, args, name === 'cp' ? 'rRaivnpfu' : 'ivnfu', 't', {
      recursive: 'r',
      verbose: 'v',
    });
    const deep = has.r || has.R || has.a;
    if (!rest.length)
      stop(`${name}: missing file operand\nTry '${name} --help' for more information.`);
    if (rest.length === 1)
      stop(
        `${name}: missing destination file operand after '${rest[0]}'\nTry '${name} --help' for more information.`,
      );
    const to = rest.pop()!;
    const target = look(to);
    const into = target.err === undefined && !!target.node.d;
    if (rest.length > 1 && !into)
      stop(
        `${name}: target '${to}'${target.err === undefined ? '' : ''}: ${target.err === undefined ? 'Not a directory' : target.err}`,
      );
    let code = 0;
    const bad = (message: string) => {
      io.err(`${name}: ${message}\n`);
      code = 1;
    };
    for (const from of rest) {
      const found = look(from, name === 'cp' && !has.a);
      if (found.err !== undefined) {
        bad(`cannot stat '${from}': ${found.err}`);
        continue;
      }
      const { node, parts } = found;
      if (name === 'cp' && node.d && !deep) {
        bad(`-r not specified; omitting directory '${from}'`);
        continue;
      }
      if (name === 'cp' && !may(node, 4)) {
        bad(`cannot open '${from}' for reading: Permission denied`);
        continue;
      }
      const base = split(from).at(-1)!;
      const path = into ? `${to.replace(/\/+$/, '')}/${base}` : to;
      const spot = above(path);
      if (spot.err || !spot.name) {
        bad(
          `cannot ${name === 'cp' ? `create ${node.d ? 'directory' : 'regular file'}` : `move '${from}' to`} '${path}': ${spot.err || 'Not a directory'}`,
        );
        continue;
      }
      const old = spot.dir.d![spot.name];
      if (old === node) {
        bad(
          name === 'cp'
            ? `'${from}' and '${path}' are the same file`
            : `'${from}' and '${path}' are the same file`,
        );
        continue;
      }
      if (node.d && show([...split(path)]).startsWith(show(parts) + '/')) {
        bad(
          name === 'cp'
            ? `cannot copy a directory, '${from}', into itself, '${path}'`
            : `cannot move '${from}' to a subdirectory of itself, '${path}'`,
        );
        continue;
      }
      if (has.n && old) continue;
      if (old && !old.d && node.d) {
        bad(`cannot overwrite non-directory '${path}' with directory '${from}'`);
        continue;
      }
      const source = above(from);
      if (
        !may(spot.dir, 2) ||
        (old && !old.d && name === 'cp' && !may(old, 2)) ||
        (name === 'mv' && !may(source.dir, 2))
      ) {
        bad(
          name === 'cp'
            ? `cannot create regular file '${path}': Permission denied`
            : `cannot move '${from}' to '${path}': Permission denied`,
        );
        continue;
      }
      if (name === 'mv') {
        if (old?.d && Object.keys(old.d).length) {
          bad(`cannot move '${from}' to '${path}': Directory not empty`);
          continue;
        }
        delete source.dir.d![source.name];
        spot.dir.d![spot.name] = node;
      } else {
        const copy = copyNode(node);
        const fresh = (one: Node) => {
          if (has.a || has.p) return;
          one.time = state.now;
          one.own = one.group = state.user;
          Object.values(one.d || {}).forEach(fresh);
        };
        fresh(copy);
        if (old?.d && copy.d) Object.assign(old.d, copy.d);
        else if (old && !old.d)
          Object.assign(old, { t: copy.t, size: copy.size, pack: copy.pack, time: copy.time });
        else spot.dir.d![spot.name] = copy;
      }
      if (has.v) io.out(`${name === 'mv' ? 'renamed ' : ''}'${from}' -> '${path}'\n`);
      (state.carried ||= []).push({ from, to: path, moved: name === 'mv' });
    }
    return code;
  };
};
carry('cp');
carry('mv');
tools.rm = (args, io) => {
  const { has, rest } = options('rm', args, 'rRfivd', '', { recursive: 'r', force: 'f' });
  if (!rest.length && !has.f) stop("rm: missing operand\nTry 'rm --help' for more information.");
  let code = 0;
  for (const path of rest) {
    const found = look(path, false);
    if (found.err !== undefined) {
      if (!has.f || found.err !== 'No such file or directory') {
        io.err(`rm: cannot remove '${path}': ${found.err}\n`);
        code = 1;
      }
      continue;
    }
    const { node, parts } = found;
    if (/(^|\/)\.\.?\/?$/.test(path))
      stop(`rm: refusing to remove '.' or '..' directory: skipping '${path}'`);
    if (parts.length < 2) {
      state.forbidden = path;
      stop(`rm: it is dangerous to operate recursively on '${show(parts)}'`);
    }
    if (node.d && !(has.r || has.R)) {
      io.err(`rm: cannot remove '${path}': Is a directory\n`);
      code = 1;
      continue;
    }
    const spot = above(path);
    if (!may(spot.dir, 2)) {
      io.err(`rm: cannot remove '${path}': Permission denied\n`);
      code = 1;
      continue;
    }
    delete spot.dir.d![spot.name];
    if (has.v) io.out(`removed ${node.d ? 'directory ' : ''}'${path}'\n`);
    (state.removed ||= []).push({ path, folder: !!node.d });
  }
  return code;
};
tools.ln = (args, io) => {
  const { has, rest } = options('ln', args, 'sfn');
  const [target, to = '.'] = rest;
  if (!target) stop("ln: missing file operand\nTry 'ln --help' for more information.");
  const end = look(to);
  const path = end.err === undefined && end.node.d ? `${to}/${target.split('/').pop()}` : to;
  const spot = above(path);
  if (spot.err) stop(`ln: failed to create symbolic link '${path}': ${spot.err}`);
  if (spot.dir.d![spot.name] && !has.f)
    stop(`ln: failed to create ${has.s ? 'symbolic' : 'hard'} link '${path}': File exists`);
  if (!has.s) {
    const found = look(target);
    if (found.err !== undefined) return stop(`ln: failed to access '${target}': ${found.err}`);
    spot.dir.d![spot.name] = found.node;
    return;
  }
  spot.dir.d![spot.name] = newNode({ link: target, mode: 0o777 });
  void io;
};
tools.chmod = (args, io) => {
  const deep = /^-R/.test(args[0]);
  const [mode, ...paths] = deep ? args.slice(1) : args;
  if (!mode || !paths.length)
    stop(
      `chmod: missing operand${mode ? ` after '${mode}'` : ''}\nTry 'chmod --help' for more information.`,
    );
  const change = (was: number, folder: boolean): number => {
    if (/^[0-7]{3,4}$/.test(mode)) return parseInt(mode, 8) & 0o777;
    let now = was;
    for (const part of mode.split(',')) {
      const m = part.match(/^([ugoa]*)([-+=])([rwxX]*)$/);
      if (!m)
        return stop(`chmod: invalid mode: '${mode}'\nTry 'chmod --help' for more information.`);
      const bits = [...m[3]].reduce(
        (all, c) => all | ({ r: 4, w: 2, x: 1, X: folder ? 1 : 0 } as any)[c],
        0,
      );
      const who = !m[1] || m[1].includes('a') ? 'ugo' : m[1];
      for (const w of who) {
        const shift = { u: 6, g: 3, o: 0 }[w as 'u'];
        const usual = !m[1] && w !== 'u' ? bits & ~2 : bits;
        if (m[2] === '+') now |= usual << shift;
        else if (m[2] === '-') now &= ~(bits << shift);
        else now = (now & ~(7 << shift)) | (bits << shift);
      }
    }
    return now;
  };
  let code = 0;
  for (const path of paths) {
    const found = look(path);
    if (found.err !== undefined) {
      io.err(`chmod: cannot access '${path}': ${found.err}\n`);
      code = 1;
      continue;
    }
    if (!root() && found.node.own !== state.user) {
      io.err(`chmod: changing permissions of '${path}': Operation not permitted\n`);
      code = 1;
      continue;
    }
    const walk = (node: Node) => {
      node.mode = change(node.mode, !!node.d);
      if (deep) Object.values(node.d || {}).forEach(walk);
    };
    state.mode = { path, was: letters(found.node) };
    walk(found.node);
    state.mode.now = letters(found.node);
  }
  return code;
};
tools.chown = (args, io) => {
  const deep = args[0] === '-R';
  const [who, ...paths] = deep ? args.slice(1) : args;
  if (!who || !paths.length)
    stop("chown: missing operand\nTry 'chown --help' for more information.");
  const [user, group] = who.split(':');
  if (user && !state.users.includes(user)) stop(`chown: invalid user: '${who}'`);
  let code = 0;
  for (const path of paths) {
    const found = look(path);
    if (found.err !== undefined || !root()) {
      io.err(
        found.err !== undefined
          ? `chown: cannot access '${path}': ${found.err}\n`
          : `chown: changing ownership of '${path}': Operation not permitted\n`,
      );
      code = 1;
      continue;
    }
    const walk = (node: Node) => {
      if (user) node.own = user;
      if (group !== undefined) node.group = group || user;
      if (deep) Object.values(node.d || {}).forEach(walk);
    };
    walk(found.node);
  }
  return code;
};

const BYTES: Record<string, number> = { c: 1, k: 1024, M: 1024 ** 2, G: 1024 ** 3 };
tools.find = (args, io) => {
  const starts: string[] = [];
  while (args.length && !/^[-(!]/.test(args[0])) starts.push(args.shift()!);
  if (!starts.length) starts.push('.');
  type Test = (node: Node, path: string, name: string) => boolean;
  let ways: Test[][] = [[]];
  let [deepest, shallow] = [Infinity, 0];
  const actions: ((path: string) => void)[] = [];
  let not = false;
  const add = (test: Test) => {
    const flip = not;
    not = false;
    ways.at(-1)!.push(flip ? (...all) => !test(...all) : test);
  };
  const together: [string[], string[]][] = [];
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    const value = () => {
      const next = args[++i];
      return next === undefined ? stop(`find: missing argument to \`${flag}'`) : next;
    };
    if (flag === '!' || flag === '-not') not = true;
    else if (flag === '-o') ways.push([]);
    else if (flag === '-and' || flag === '-a') continue;
    else if (flag === '-name' || flag === '-iname') {
      const re = globPattern(flag === '-iname' ? value().toLowerCase() : value());
      add((_, __, name) => re.test(flag === '-iname' ? name.toLowerCase() : name));
    } else if (flag === '-path') {
      const re = globPattern(value());
      add((_, path) => re.test(path));
    } else if (flag === '-type') {
      const type = value();
      if (!/^[fdl]$/.test(type)) stop(`find: Unknown argument to -type: ${type}`);
      add((node) => (type === 'd' ? !!node.d : type === 'l' ? !!node.link : !node.d && !node.link));
    } else if (flag === '-size') {
      const m = value().match(/^([-+]?)(\d+)([ckMG]?)$/);
      if (!m) return stop(`find: invalid argument \`${args[i]}' to \`-size'`);
      const unit = BYTES[m[3]] || 512;
      add((node) => {
        const n = Math.ceil((node.d ? 4096 : sizeOf(node)) / unit);
        return m[1] === '+' ? n > +m[2] : m[1] === '-' ? n < +m[2] : n === +m[2];
      });
    } else if (flag === '-mtime' || flag === '-mmin') {
      const m = value().match(/^([-+]?)(\d+)$/);
      if (!m) return stop(`find: invalid argument \`${args[i]}' to \`${flag}'`);
      const unit = flag === '-mtime' ? 1440 : 1;
      add((node) => {
        const n = Math.floor((state.now - node.time) / unit);
        return m[1] === '+' ? n > +m[2] : m[1] === '-' ? n < +m[2] : n === +m[2];
      });
    } else if (flag === '-empty')
      add((node) =>
        node.link ? false : node.d ? !Object.keys(node.d).length : sizeOf(node) === 0,
      );
    else if (flag === '-user') ((user) => add((node) => node.own === user))(value());
    else if (flag === '-maxdepth') deepest = +value();
    else if (flag === '-mindepth') shallow = +value();
    else if (flag === '-print') actions.push((path) => io.out(path + '\n'));
    else if (flag === '-delete')
      actions.push((path) => void tools.rm([look(path).node?.d ? '-r' : '-f', path], io));
    else if (flag === '-exec' || flag === '-ok') {
      const command: string[] = [];
      while (args[++i] !== ';' && args[i] !== '+') {
        if (i >= args.length) stop("find: missing argument to `-exec'");
        command.push(args[i]);
      }
      if (args[i] === '+') {
        const paths: string[] = [];
        together.push([command, paths]);
        actions.push((path) => paths.push(path));
      } else
        actions.push(
          (path) =>
            void call(
              command.map((word) => word.split('{}').join(path)),
              io,
            ),
        );
    } else stop(`find: unknown predicate \`${flag}'`);
  }
  const found: string[] = [];
  let code = 0;
  const walk = (node: Node, path: string, name: string, depth: number) => {
    if (depth >= shallow && ways.some((tests) => tests.every((test) => test(node, path, name))))
      found.push(path);
    if (!node.d || depth >= deepest) return;
    if (!may(node, 4)) {
      io.err(`find: '${path}': Permission denied\n`);
      code = 1;
      return;
    }
    for (const child of Object.keys(node.d).sort(byName))
      walk(node.d[child], `${path.replace(/\/$/, '')}/${child}`, child, depth + 1);
  };
  for (const start of starts) {
    const here = look(start);
    if (here.err !== undefined) {
      io.err(`find: '${start}': ${here.err}\n`);
      code = 1;
    } else walk(here.node, start, start.split('/').pop() || start, 0);
  }
  state.found = { paths: found, start: starts[0] };
  if (!actions.length) found.forEach((path) => io.out(path + '\n'));
  else found.forEach((path) => actions.forEach((run) => run(path)));
  for (const [command, paths] of together)
    if (paths.length)
      code =
        call(
          command.flatMap((word) => (word === '{}' ? paths : [word])),
          io,
        ) || code;
  return code;
};

/* ---------- disks and memory ---------- */

const GB = 1024 ** 3;
const blocks = (node: Node): number =>
  node.size !== undefined && !node.d ? node.size : Math.ceil(sizeOf(node) / 4096) * 4096;
const usage = (node: Node): number =>
  blocks(node) + Object.values(node.d || {}).reduce((all, child) => all + usage(child), 0);
tools.du = (args, io) => {
  const { has, rest } = options('du', args, 'shac', 'd', {
    'max-depth': 'd',
    summarize: 's',
    'human-readable': 'h',
  });
  let code = 0;
  let sum = 0;
  const line = (size: number, path: string) =>
    io.out(`${has.h ? human(size) : Math.ceil(size / 1024)}\t${path}\n`);
  for (const path of rest.length ? rest : ['.']) {
    const found = look(path);
    if (found.err !== undefined) {
      io.err(`du: cannot access '${path}': ${found.err}\n`);
      code = 1;
      continue;
    }
    const walk = (node: Node, here: string, depth: number) => {
      const max = has.s ? 0 : has.d ? +has.d : Infinity;
      if (node.d && !may(node, 4)) {
        io.err(`du: cannot read directory '${here}': Permission denied\n`);
        code = 1;
      } else
        for (const name of Object.keys(node.d || {}).sort(byName)) {
          const child = node.d![name];
          if (child.d || has.a) walk(child, `${here.replace(/\/$/, '')}/${name}`, depth + 1);
        }
      if (depth <= max && (node.d || has.a || !depth)) line(usage(node), here);
    };
    walk(found.node, path, 0);
    sum += usage(found.node);
  }
  if (has.c) line(sum, 'total');
  return code;
};
/** How full the disk is: what the system needs, and every file that is really there. */
export const disk = () => {
  const { size, system } = state.disk;
  const used = system + usage(state.root);
  return { size, used: Math.min(size, used), free: Math.max(0, size - used) };
};
tools.df = (args, io) => {
  const { has } = options('df', args, 'hT', '', { 'human-readable': 'h' });
  const { size, used, free } = disk();
  const n = (bytes: number) => (has.h ? human(bytes) : String(Math.round(bytes / 1024)));
  const rows = [
    [
      'Filesystem',
      has.h ? 'Size' : '1K-blocks',
      'Used',
      has.h ? 'Avail' : 'Available',
      'Use%',
      'Mounted on',
    ],
    ['/dev/sda1', n(size), n(used), n(free), `${Math.ceil((used / size) * 100)}%`, '/'],
    ...(state.disk.more || []).map(([name, total, taken, where]: any) => [
      name,
      n(total),
      n(taken),
      n(total - taken),
      `${Math.ceil((taken / total) * 100)}%`,
      where,
    ]),
  ];
  const wide = rows[0].map((_: string, i: number) => Math.max(...rows.map((row) => row[i].length)));
  rows.forEach((row) =>
    io.out(
      row
        .map((cell: string, i: number) =>
          i === 0 || i === 5 ? cell.padEnd(i ? 0 : wide[0]) : cell.padStart(wide[i]),
        )
        .join(' ') + '\n',
    ),
  );
};
tools.free = (args, io) => {
  const { has } = options('free', args, 'hmg');
  const total = (state.memory || 8) * GB;
  const used = Math.min(
    total * 0.97,
    total * (0.08 + state.procs.reduce((all: number, p: any) => all + p.mem, 0) / 100),
  );
  const n = (bytes: number) =>
    (has.h
      ? human(bytes).replace(/([KMGT])$/, '$1i')
      : String(Math.round(bytes / (has.m ? 1024 ** 2 : has.g ? GB : 1024)))
    ).padStart(12);
  io.out(
    `${''.padEnd(7)}${['total', 'used', 'free', 'available'].map((name) => name.padStart(12)).join('')}\n${'Mem:'.padEnd(7)}${n(total)}${n(used)}${n((total - used) * 0.4)}${n(total - used)}\n${'Swap:'.padEnd(7)}${n(2 * GB)}${n(0)}${n(2 * GB)}\n`,
  );
};
tools.uptime = (_, io) => {
  const t = when(state.now);
  const load = state.procs.reduce((all: number, p: any) => all + p.cpu, 0) / 100;
  io.out(
    ` ${t.hour}:${t.minute}:00 up ${state.updays || 12} days,  3:41,  1 user,  load average: ${(load + 0.05).toFixed(2)}, ${(load + 0.04).toFixed(2)}, ${(load * 0.8 + 0.02).toFixed(2)}\n`,
  );
};
tools.date = (args, io) => {
  const t = when(state.now);
  const form = args.find((arg) => arg[0] === '+');
  if (!form)
    return io.out(
      `${t.dayName} ${t.monthName} ${String(+t.day).padStart(2)} ${t.hour}:${t.minute}:00 UTC ${t.year}\n`,
    );
  const parts: Record<string, string> = {
    Y: t.year,
    m: t.month,
    d: t.day,
    H: t.hour,
    M: t.minute,
    S: '00',
    F: `${t.year}-${t.month}-${t.day}`,
    T: `${t.hour}:${t.minute}:00`,
    a: t.dayName,
    b: t.monthName,
    y: t.year.slice(2),
    s: String(Date.UTC(2027, 0, 1) / 1000 + state.now * 60),
  };
  io.out(form.slice(1).replace(/%(\w)/g, (all, c) => parts[c] ?? all) + '\n');
};
tools.uname = (args, io) =>
  io.out(
    args.includes('-a')
      ? `Linux ${state.machine} 6.8.0-45-generic x86_64 GNU/Linux\n`
      : args.includes('-r')
        ? '6.8.0-45-generic\n'
        : 'Linux\n',
  );
tools.hostname = (_, io) => io.out(state.machine + '\n');
tools.whoami = (_, io) => io.out(state.user + '\n');
tools.id = ([user = state.user], io) => {
  if (!state.users.includes(user)) stop(`id: '${user}': no such user`);
  const n =
    user === 'root' ? 0 : 1000 + state.users.filter((u: string) => u !== 'root').indexOf(user);
  const groups = Object.entries(state.groups as Record<string, string[]>)
    .filter(([, list]) => list.includes(user))
    .map(([name], i) => `${n + 100 + i}(${name})`);
  io.out(`uid=${n}(${user}) gid=${n}(${user}) groups=${[`${n}(${user})`, ...groups].join(',')}\n`);
};
tools.groups = ([user = state.user], io) =>
  io.out(
    [
      user,
      ...Object.entries(state.groups as Record<string, string[]>)
        .filter(([, list]) => list.includes(user))
        .map(([name]) => name),
    ].join(' ') + '\n',
  );
tools.who = tools.w = (_, io) =>
  io.out((state.online || [`${state.user}    pts/0        2027-04-12 08:55`]).join('\n') + '\n');

/* ---------- programs ---------- */

tools.ps = (args, io) => {
  const flags = args.join('').replace(/-/g, '');
  const all = /[ae]/.test(flags);
  const list = all ? state.procs : state.procs.filter((p: any) => p.user === state.user);
  const sort = args.find((arg) => arg.startsWith('--sort'))?.replace(/^--sort=?-?/, '') || '';
  const sorted = sort
    ? list.slice().sort((x: any, y: any) => (/cpu/.test(sort) ? y.cpu - x.cpu : y.mem - x.mem))
    : list;
  if (!all && !/[ux]/.test(flags)) {
    io.out('    PID CMD\n');
    sorted.forEach((p: any) => io.out(`${String(p.pid).padStart(7)} ${p.command.split(' ')[0]}\n`));
    return;
  }
  const wide = Math.max(8, ...sorted.map((p: any) => p.user.length));
  io.out(`${'USER'.padEnd(wide)}     PID %CPU %MEM COMMAND\n`);
  for (const p of sorted)
    io.out(
      `${p.user.padEnd(wide)} ${String(p.pid).padStart(7)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${p.command}\n`,
    );
};
tools.top = tools.htop = (_, io) => {
  tools.uptime([], { ...io, out: (text) => io.out('top -' + text) });
  io.out(`Tasks: ${state.procs.length} total\n\n    PID USER      %CPU  %MEM COMMAND\n`);
  state.procs
    .slice()
    .sort((x: any, y: any) => y.cpu - x.cpu)
    .slice(0, 6)
    .forEach((p: any) =>
      io.out(
        `${String(p.pid).padStart(7)} ${p.user.padEnd(8)} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(5)} ${p.command.split(' ')[0].split('/').pop()}\n`,
      ),
    );
  if (io.screen) throw new Running('top');
};
const end = (p: any, signal: string, name: string, io: Io): number => {
  if (!root() && p.user !== state.user) {
    io.err(
      `${name === 'kill' ? `bash: kill: (${p.pid})` : `pkill: killing pid ${p.pid} failed:`} ${name === 'kill' ? '- ' : ''}Operation not permitted\n`,
    );
    return 1;
  }
  if (p.stubborn && !/^(9|KILL|SIGKILL)$/.test(signal)) {
    state.deaf = p.pid;
    return 0;
  }
  state.procs = state.procs.filter((one: any) => one !== p);
  const job = state.jobs.find((one: any) => one.pid === p.pid);
  if (job) state.jobs = state.jobs.filter((one: any) => one !== job);
  (state.ended ||= []).push(p);
  p.onEnd?.();
  return 0;
};
tools.kill = (args, io) => {
  let signal = 'TERM';
  if (/^-(\d+|[A-Z]+)$/.test(args[0] || '')) signal = args.shift()!.slice(1);
  if (!args.length)
    stop(
      'kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]',
      2,
    );
  let code = 0;
  for (const arg of args) {
    const job = arg[0] === '%' && state.jobs.find((one: any) => one.number === +arg.slice(1));
    const pid = job ? job.pid : +arg;
    const p = state.procs.find((one: any) => one.pid === pid);
    if (arg[0] !== '%' && !/^\d+$/.test(arg))
      io.err(`bash: kill: ${arg}: arguments must be process or job IDs\n`);
    else if (!p)
      io.err(
        arg[0] === '%'
          ? `bash: kill: ${arg}: no such job\n`
          : `bash: kill: (${arg}) - No such process\n`,
      );
    else {
      code = end(p, signal, 'kill', io) || code;
      continue;
    }
    code = 1;
  }
  return code;
};
tools.pkill = tools.killall = (args, io) => {
  const signal = /^-(\d+|[A-Z]+)$/.test(args[0] || '') ? args.shift()!.slice(1) : 'TERM';
  const word = args.filter((arg) => arg !== '-f')[0];
  if (!word) stop('pkill: no matching criteria specified', 2);
  const list = state.procs.filter((p: any) => p.command.includes(word) && p.command !== 'bash');
  return list.length ? Math.max(...list.map((p: any) => end(p, signal, 'pkill', io))) : 1;
};
tools.pgrep = (args, io) => {
  const word = args.filter((arg) => arg[0] !== '-')[0] || '';
  if (!word) stop('pgrep: no matching criteria specified', 2);
  const list = state.procs.filter((p: any) => p.command.includes(word));
  list.forEach((p: any) =>
    io.out(`${p.pid}${args.some((arg) => /^-\w*[al]/.test(arg)) ? ' ' + p.command : ''}\n`),
  );
  return list.length ? 0 : 1;
};
tools.jobs = (_, io) => {
  state.jobs.forEach((job: any, i: number) => {
    const sign = i === state.jobs.length - 1 ? '+' : i === state.jobs.length - 2 ? '-' : ' ';
    io.out(
      `[${job.number}]${sign}  ${job.state.padEnd(24)}${job.command}${job.state === 'Running' ? ' &' : ''}\n`,
    );
  });
  state.jobs = state.jobs.filter((job: any) => job.state !== 'Done');
};
const jobOf = (name: string, arg?: string) => {
  const job = arg
    ? state.jobs.find((one: any) => one.number === +arg.replace('%', ''))
    : state.jobs.filter((one: any) => one.state !== 'Done').at(-1);
  return job || stop(`bash: ${name}: ${arg || 'current'}: no such job`);
};
tools.fg = ([arg], io) => {
  const job = jobOf('fg', arg);
  io.out(job.command + '\n');
  state.jobs = state.jobs.filter((one: any) => one !== job);
  state.fromJob = job;
  throw new Running(job.command);
};
tools.bg = ([arg], io) => {
  const job = jobOf('bg', arg);
  job.state = 'Running';
  io.out(`[${job.number}]+ ${job.command} &\n`);
};
tools.wait = () => {
  if (state.jobs.some((job: any) => job.state === 'Running')) throw new Running('wait');
};
tools.sleep = ([time = '']) => {
  const m = time.match(/^(\d*\.?\d+)([smhd]?)$/);
  if (!m)
    return stop(
      time
        ? `sleep: invalid time interval '${time}'\nTry 'sleep --help' for more information.`
        : "sleep: missing operand\nTry 'sleep --help' for more information.",
    );
  const seconds = +m[1] * ({ m: 60, h: 3600, d: 86400 }[m[2]] || 1);
  if (seconds > 5) throw new Running(`sleep ${time}`);
};
tools.nohup = (args, io) => {
  if (!args.length) stop("nohup: missing operand\nTry 'nohup --help' for more information.");
  io.err("nohup: ignoring input and appending output to 'nohup.out'\n");
  state.nohup = args.join(' ');
  write('nohup.out', '', true);
  return call(args, {
    ...io,
    out: (text) => void write('nohup.out', text, true),
    err: (text) => void write('nohup.out', text, true),
    screen: false,
  });
};
tools.watch = (args) => {
  throw new Running(`watch ${args.join(' ')}`);
};
tools.time = (args, io) => {
  if (!args.length) return;
  const code = call(args, io);
  io.err('\nreal\t0m0.012s\nuser\t0m0.004s\nsys\t0m0.003s\n');
  return code;
};

/* ---------- the shell itself ---------- */

tools.true = () => 0;
tools.false = () => 1;
tools.set = () => 0;
tools.umask = (_, io) => io.out('0022\n');
tools.local = tools.export = (args, io) => {
  if (!args.length)
    Object.keys(state.vars)
      .filter((name) => state.exported.includes(name))
      .sort(byName)
      .forEach((name) => io.out(`declare -x ${name}="${state.vars[name]}"\n`));
  for (const arg of args) {
    const [name, ...value] = arg.split('=');
    if (!/^[A-Za-z_]\w*$/.test(name)) stop(`bash: export: \`${arg}': not a valid identifier`);
    if (arg.includes('=')) state.vars[name] = value.join('=');
    if (!state.exported.includes(name)) state.exported = [...state.exported, name];
  }
};
tools.local = (args) => {
  for (const arg of args)
    if (arg.includes('=')) state.vars[arg.split('=')[0]] = arg.split('=').slice(1).join('=');
};
tools.unset = (args) =>
  args.forEach((name) => (delete state.vars[name], delete state.functions[name]));
tools.env = tools.printenv = (args, io) => {
  if (args[0]) {
    if (state.vars[args[0]] === undefined) return 1;
    return io.out(state.vars[args[0]] + '\n');
  }
  for (const name of state.exported)
    if (state.vars[name] !== undefined) io.out(`${name}=${state.vars[name]}\n`);
};
tools.alias = (args, io) => {
  let code = 0;
  if (!args.length)
    Object.keys(state.aliases)
      .sort(byName)
      .forEach((name) => io.out(`alias ${name}='${state.aliases[name]}'\n`));
  for (const arg of args) {
    const [name, ...value] = arg.split('=');
    if (arg.includes('=')) state.aliases[name] = value.join('=');
    else if (Object.hasOwn(state.aliases, name)) io.out(`alias ${name}='${state.aliases[name]}'\n`);
    else {
      io.err(`bash: alias: ${name}: not found\n`);
      code = 1;
    }
  }
  return code;
};
tools.unalias = (args) => args.forEach((name) => delete state.aliases[name]);
tools.which = (args, io) => {
  let code = 0;
  for (const name of args) {
    const found = findProgram(name);
    if (
      found &&
      !(
        found.startsWith('/usr/bin/') &&
        [
          'cd',
          'export',
          'alias',
          'read',
          'source',
          'jobs',
          'fg',
          'bg',
          'history',
          'type',
          'unset',
          'set',
          'local',
          'shift',
          'help',
        ].includes(name)
      )
    )
      io.out(found + '\n');
    else code = 1;
  }
  return code;
};
tools.type = (args, io) => {
  let code = 0;
  for (const name of args)
    if (Object.hasOwn(state.aliases, name))
      io.out(`${name} is aliased to \`${state.aliases[name]}'\n`);
    else if (Object.hasOwn(state.functions, name)) io.out(`${name} is a function\n`);
    else if (BUILT_IN.includes(name) || name === 'source' || name === 'exit')
      io.out(`${name} is a shell builtin\n`);
    else if (findProgram(name)) io.out(`${name} is ${findProgram(name)}\n`);
    else {
      io.err(`bash: type: ${name}: not found\n`);
      code = 1;
    }
  return code;
};
tools.history = (args, io) => {
  const list: string[] = state.typedLines;
  const n = +args[0] || list.length;
  list
    .slice(-n)
    .forEach((line, i, some) =>
      io.out(`${String(list.length - some.length + i + 1).padStart(5)}  ${line}\n`),
    );
};
tools.clear = () => {
  state.wipe = true;
};
tools.man = (args, io) => {
  const name = args.filter((arg) => arg[0] !== '-').at(-1);
  if (!name) stop("What manual page do you want?\nFor example, try 'man man'.");
  const page = MANUAL[name!];
  if (!page) return (io.err(`No manual entry for ${name}\n`), 16);
  io.out(
    `${name!.toUpperCase()}(1)                User Commands\n\nNAME\n       ${name} - ${page.is}\n\nSYNOPSIS\n       ${page.use}\n\nOPTIONS\n${page.options.map(([flag, does]) => `       ${flag}\n              ${does}\n`).join('')}${page.more ? `\n${page.more}\n` : ''}`,
  );
  state.manual = name;
  if (io.screen)
    state.tips.push(
      'A real manual fills the whole screen. Space goes on, <b>/word</b> searches, and <b>q</b> closes it.',
    );
};
tools.help = (_, io) => {
  void io;
  state.tips.push(
    'Everything you can type is a normal Linux command. Up arrow brings back the last line, Tab finishes a name, and <code>man</code> explains a command. Stuck? Press Hint.',
  );
};

/* ---------- archives ---------- */

const pack = (paths: string[], name: string, io: Io): [string, Node][] => {
  const files: [string, Node][] = [];
  const walk = (path: string, node: Node) => {
    files.push([path + (node.d ? '/' : ''), node.d ? { ...node, d: {} } : { ...node }]);
    for (const child of Object.keys(node.d || {}).sort(byName))
      walk(`${path}/${child}`, node.d![child]);
  };
  for (const path of paths) {
    const found = look(path, false);
    if (found.err !== undefined) {
      io.err(
        name === 'tar'
          ? `tar: ${path}: Cannot stat: ${found.err}\n`
          : `\tzip warning: name not matched: ${path}\n`,
      );
      state.packProblem = true;
    } else
      walk(
        path
          .replace(/\/+$/, '')
          .replace(/^\.\/(?=.)/, '')
          .replace(/^\//, ''),
        found.node,
      );
  }
  return files;
};
const unpack = (files: [string, Node][], to: string, only: string[]) => {
  const done: string[] = [];
  for (const [path, node] of files) {
    if (
      only.length &&
      !only.some((one) => path === one || path.startsWith(one.replace(/\/?$/, '/')))
    )
      continue;
    const full = `${to}/${path}`.replace(/\/$/, '');
    tools.mkdir(['-p', node.d ? full : full.replace(/\/[^/]*$/, '') || '/'], {
      in: null,
      out() {},
      err() {},
      screen: false,
    });
    if (!node.d) {
      const spot = above(full);
      if (spot.err || !may(spot.dir, 2))
        stop(`tar: ${path}: Cannot open: ${spot.err || 'Permission denied'}`, 2);
      spot.dir.d![spot.name] = { ...node, own: state.user, group: state.user };
    }
    done.push(path);
  }
  return done;
};
/** Text gets a lot smaller. This is only a guess, but it is always the same one. */
const packedSize = (files: [string, Node][]) =>
  Math.round(files.reduce((all, [, node]) => all + (node.d ? 0 : sizeOf(node)), 0) * 0.27) + 180;
tools.tar = (args, io) => {
  if (args[0] && args[0][0] !== '-') args = ['-' + args[0], ...args.slice(1)];
  if (/^-\w*f$/.test(args[0] || '') && args.length === 1)
    stop(
      "tar: Old option 'f' requires an argument.\nTry 'tar --help' or 'tar --usage' for more information.",
      2,
    );
  const { has, rest } = options('tar', args, 'cxtzvjJ', 'fC', {
    create: 'c',
    extract: 'x',
    list: 't',
    file: 'f',
  });
  const how = ['c', 'x', 't'].filter((letter) => has[letter]);
  if (how.length !== 1)
    stop(
      "tar: You must specify one of the '-Acdtrux', '--delete' or '--test-label' options\nTry 'tar --help' or 'tar --usage' for more information.",
      2,
    );
  if (!has.f)
    stop(
      'tar: Refusing to read archive contents from terminal (missing -f option?)\ntar: Error is not recoverable: exiting now',
      2,
    );
  const name = String(has.f);
  const line = (path: string, node: Node) => {
    const t = when(node.time);
    return `${letters(node)} ${node.own}/${node.group} ${String(node.d ? 0 : sizeOf(node)).padStart(9)} ${t.year}-${t.month}-${t.day} ${t.hour}:${t.minute} ${path}\n`;
  };
  if (has.c) {
    if (!rest.length)
      stop(
        "tar: Cowardly refusing to create an empty archive\nTry 'tar --help' or 'tar --usage' for more information.",
        2,
      );
    state.packProblem = false;
    const files = pack(rest, 'tar', io);
    if (has.v) files.forEach(([path]) => io.out(path + '\n'));
    const problem = write(name, '\u001f\u008b(packed)');
    if (problem)
      stop(`tar: ${name}: Cannot open: ${problem}\ntar: Error is not recoverable: exiting now`, 2);
    Object.assign(look(name).node!, {
      pack: { kind: 'tar', files },
      size: has.z
        ? packedSize(files)
        : files.reduce(
            (all, [, node]) => all + 512 + Math.ceil((node.d ? 0 : sizeOf(node)) / 512) * 512,
            1024,
          ),
    });
    state.packed = { name, files: files.map(([path]) => path), way: 'in' };
    if (state.packProblem) stop('tar: Exiting with failure status due to previous errors', 2);
    return;
  }
  const found = look(name);
  if (found.err !== undefined)
    return stop(
      `tar: ${name}: Cannot open: ${found.err}\ntar: Error is not recoverable: exiting now`,
      2,
    );
  if (found.node.pack?.kind !== 'tar')
    return stop(
      'tar: This does not look like a tar archive\ntar: Exiting with failure status due to previous errors',
      2,
    );
  const { files } = found.node.pack;
  if (has.t) {
    files.forEach(([path, node]) => io.out(has.v ? line(path, node) : path + '\n'));
    state.packed = { name, files: files.map(([path]) => path), way: 'look' };
    return;
  }
  const to = String(has.C || '.');
  if (look(to).err !== undefined)
    stop(`tar: ${to}: Cannot open: ${look(to).err}\ntar: Error is not recoverable: exiting now`, 2);
  const done = unpack(files, to, rest);
  if (has.v) done.forEach((path) => io.out(path + '\n'));
  state.packed = { name, files: done, way: 'out' };
};
tools.gzip = (args, io) => {
  const { has, rest } = options('gzip', args, 'dk');
  if (has.d) return tools.gunzip(rest, io);
  for (const path of rest) {
    const found = look(path);
    if (found.err !== undefined || found.node.d)
      return stop(`gzip: ${path}: ${found.err || 'is a directory -- ignored'}`);
    const spot = above(path);
    const files: [string, Node][] = [[spot.name, { ...found.node }]];
    spot.dir.d![spot.name + '.gz'] = newNode({
      t: '(packed)',
      size: packedSize(files),
      pack: { kind: 'gz', files },
      time: found.node.time,
    });
    if (!has.k) delete spot.dir.d![spot.name];
    state.packed = { name: path + '.gz', files: [spot.name], way: 'in' };
  }
};
tools.gunzip = (args) => {
  for (const path of args.filter((arg) => arg[0] !== '-')) {
    const found = look(path);
    if (found.err !== undefined) return stop(`gzip: ${path}: ${found.err}`);
    if (found.node.pack?.kind !== 'gz')
      return stop(
        `gzip: ${path}: ${/\.gz$/.test(path) ? 'not in gzip format' : 'unknown suffix -- ignored'}`,
      );
    const spot = above(path);
    delete spot.dir.d![spot.name];
    spot.dir.d![spot.name.replace(/\.gz$/, '')] = found.node.pack.files[0][1];
    state.packed = { name: path, files: [spot.name.replace(/\.gz$/, '')], way: 'out' };
  }
};
tools.zcat = (args, io) => {
  for (const path of args) io.out(look(path).node?.pack?.files[0][1].t || '');
};
tools.zip = (args, io) => {
  const { has, rest } = options('zip', args, 'rq');
  const [given, ...paths] = rest;
  if (!paths.length) stop('zip error: Nothing to do!', 12);
  const name = /\.zip$/.test(given) ? given : given + '.zip';
  const files = pack(paths, 'zip', io).filter(
    ([path]) => has.r || paths.some((one) => one.replace(/\/$/, '') === path.replace(/\/$/, '')),
  );
  write(name, 'PK(packed)');
  Object.assign(look(name).node!, { pack: { kind: 'zip', files }, size: packedSize(files) });
  if (!has.q)
    files.forEach(([path, node]) =>
      io.out(`  adding: ${path} (${node.d ? 'stored 0%' : 'deflated 73%'})\n`),
    );
  state.packed = { name, files: files.map(([path]) => path), way: 'in' };
};
tools.unzip = (args, io) => {
  const { has, rest } = options('unzip', args, 'lqo', 'd');
  if (!rest.length) stop('unzip: which file? For example: unzip photos.zip', 10);
  const found = look(rest[0] || '');
  if (found.err !== undefined || found.node.pack?.kind !== 'zip')
    return stop(`unzip:  cannot find or open ${rest[0]}, ${rest[0]}.zip or ${rest[0]}.ZIP.`, 9);
  const { files } = found.node.pack;
  if (has.l) {
    io.out('  Length      Name\n---------     ----\n');
    files.forEach(([path, node]) =>
      io.out(`${String(node.d ? 0 : sizeOf(node)).padStart(9)}     ${path}\n`),
    );
    return;
  }
  io.out(`Archive:  ${rest[0]}\n`);
  if (has.d) tools.mkdir(['-p', String(has.d)], io);
  unpack(files, String(has.d || '.'), []).forEach((path) =>
    io.out(
      `${/\/$/.test(path) ? '   creating' : '  inflating'}: ${has.d ? has.d + '/' : ''}${path}\n`,
    ),
  );
  state.packed = { name: rest[0], files: files.map(([path]) => path), way: 'out' };
};
tools.sha256sum = (args, io) => {
  let code = 0;
  if (args[0] === '-c') {
    let wrong = 0;
    for (const line of linesOf(textOf('sha256sum', args[1] || '-', io) || '')) {
      const [hash, name] = line.split(/ [ *]/);
      const text = textOf('sha256sum', name, io);
      const good = text !== null && sha256(text) === hash;
      if (!good) wrong++;
      io.out(`${name}: ${good ? 'OK' : 'FAILED'}\n`);
    }
    if (wrong)
      io.err(
        `sha256sum: WARNING: ${wrong} computed checksum${wrong > 1 ? 's' : ''} did NOT match\n`,
      );
    return +!!wrong;
  }
  for (const path of args.length ? args : ['-']) {
    const text = path === '-' ? readAll(io) : textOf('sha256sum', path, io);
    if (text === null) code = 1;
    else io.out(`${sha256(text)}  ${path}\n`);
  }
  return code;
};

/* ---------- sudo and packages ---------- */

tools.sudo = (args, io) => {
  while (args[0] === '-E' || args[0] === '-H') args.shift();
  if (!args.length) stop('usage: sudo -h | -K | -k | -V\nusage: sudo [-u user] command');
  if (!state.groups.sudo?.includes(state.user)) stop(`${state.user} is not in the sudoers file.`);
  if (/^(-i|-s|su|bash|sh)$/.test(args[0]) && args.length === 1) {
    state.tips.push(
      'That would make you root until you remember to stop. One command at a time is safer.',
    );
    return 1;
  }
  const me = state.user;
  state.user = 'root';
  state.usedSudo = true;
  const home = state.aliases;
  state.aliases = {};
  try {
    if (args[0] === 'cd') stop('sudo: cd: command not found');
    return call(args, io);
  } finally {
    state.user = me;
    state.aliases = home;
  }
};
tools.apt = tools['apt-get'] = (args, io) => {
  const words = args.filter((arg) => arg[0] !== '-');
  const [what, ...names] = words;
  const shop = state.shop as Record<string, any>;
  const lock = () => {
    if (!root())
      stop(
        'E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?',
        100,
      );
  };
  if (what === 'update') {
    lock();
    state.fresh = true;
    const old = Object.values(shop).filter((one) => one.have && one.have !== one.version).length;
    io.out(
      `Hit:1 http://archive.halcyon.example stable InRelease\nReading package lists... Done\n${old ? `${old} package${old > 1 ? 's' : ''} can be upgraded. Run 'apt list --upgradable' to see them.` : 'All packages are up to date.'}\n`,
    );
  } else if (what === 'search') {
    const word = names.join(' ').toLowerCase();
    const list = Object.entries(shop).filter(([name, one]) =>
      `${name} ${one.about}`.toLowerCase().includes(word),
    );
    list.forEach(([name, one]) =>
      io.out(
        `${name}/stable ${one.version} amd64${one.have ? ' [installed]' : ''}\n  ${one.about}\n\n`,
      ),
    );
    if (!list.length) io.out('');
  } else if (what === 'show') {
    const one = shop[names[0]];
    if (!one) stop(`E: No packages found`, 100);
    io.out(`Package: ${names[0]}\nVersion: ${one.version}\nDescription: ${one.about}\n`);
  } else if (what === 'list') {
    io.out('Listing... Done\n');
    for (const [name, one] of Object.entries(shop))
      if (
        args.includes('--upgradable')
          ? one.have && one.have !== one.version
          : args.includes('--installed')
            ? one.have
            : true
      )
        io.out(
          `${name}/stable ${one.version} amd64${args.includes('--upgradable') ? ` [upgradable from: ${one.have}]` : one.have ? ' [installed]' : ''}\n`,
        );
  } else if (what === 'install') {
    lock();
    for (const name of names) {
      const one = shop[name];
      if (!one || (one.needsUpdate && !state.fresh))
        stop(`E: Unable to locate package ${name}`, 100);
      if (one.have === one.version) {
        io.out(`${name} is already the newest version (${one.version}).\n`);
        continue;
      }
      io.out(
        `The following NEW packages will be installed:\n  ${name}\nUnpacking ${name} (${one.version}) ...\nSetting up ${name} (${one.version}) ...\n`,
      );
      one.have = one.version;
      state.installed = name;
      one.onInstall?.();
    }
  } else if (what === 'upgrade' || what === 'full-upgrade') {
    lock();
    const old = Object.entries(shop).filter(([, one]) => one.have && one.have !== one.version);
    io.out(
      old.length
        ? `The following packages will be upgraded:\n  ${old.map(([name]) => name).join(' ')}\n`
        : '',
    );
    for (const [name, one] of old) {
      io.out(`Setting up ${name} (${one.version}) over (${one.have}) ...\n`);
      one.have = one.version;
    }
    io.out(`${old.length} upgraded, 0 newly installed, 0 to remove.\n`);
    state.upgraded = old.length;
  } else if (what === 'remove' || what === 'purge' || what === 'autoremove') {
    lock();
    for (const name of names) {
      if (!shop[name]?.have) {
        io.out(`Package '${name}' is not installed, so not removed\n`);
        continue;
      }
      shop[name].have = '';
      io.out(`The following packages will be REMOVED:\n  ${name}\nRemoving ${name} ...\n`);
      state.uninstalled = name;
    }
  } else stop(`E: Invalid operation ${what || ''}`, 100);
};

/* ---------- services ---------- */

tools.systemctl = (args, io) => {
  const words = args.filter((arg) => arg[0] !== '-');
  const [what, given = ''] = words;
  const name = given.replace(/\.service$/, '');
  if (what === 'daemon-reload') return;
  if (what === 'list-units' || !what) {
    Object.entries(state.services as Record<string, any>).forEach(([one, s]) =>
      io.out(
        `${(one + '.service').padEnd(20)} ${s.active ? 'active  running' : s.failed ? 'failed  failed ' : 'inactive dead  '} ${s.about}\n`,
      ),
    );
    return;
  }
  const service = state.services?.[name];
  if (!service) return stop(`Unit ${name || '?'}.service could not be found.`, 4);
  if (what === 'is-active')
    return (
      io.out((service.active ? 'active' : service.failed ? 'failed' : 'inactive') + '\n'),
      service.active ? 0 : 3
    );
  if (what === 'status') {
    io.out(
      `${service.active ? '●' : service.failed ? '×' : '○'} ${name}.service - ${service.about}\n     Loaded: loaded (/etc/systemd/system/${name}.service; ${service.enabled ? 'enabled' : 'disabled'})\n     Active: ${service.active ? 'active (running)' : service.failed ? 'failed (Result: exit-code)' : 'inactive (dead)'}\n${service.log
        .slice(-3)
        .map((line: string) => line + '\n')
        .join('')}`,
    );
    return service.active ? 0 : 3;
  }
  if (!root()) stop(`Failed to ${what} ${name}.service: Access denied`, 4);
  if (what === 'enable' || what === 'disable') {
    service.enabled = what === 'enable';
    if (args.includes('--now')) service.active = service.enabled;
    if (service.enabled)
      io.err(`Created symlink /etc/systemd/system/multi-user.target.wants/${name}.service.\n`);
    return;
  }
  if (what === 'stop') return void (service.active = service.failed = false);
  if (!/^(re)?start$|^reload$/.test(what)) stop(`Unknown command verb '${what}'.`);
  const problem = service.canStart?.();
  if (problem) {
    service.active = false;
    service.failed = true;
    service.log.push(problem);
    stop(
      `Job for ${name}.service failed because the control process exited with error code.\nSee "systemctl status ${name}.service" and "journalctl -xeu ${name}.service" for details.`,
    );
  }
  service.active = true;
  service.failed = false;
  service.log.push(`${service.stamp || 'Apr 12 09:00:00'} ${name}: ready`);
};
tools.journalctl = (args, io) => {
  const { has } = options('journalctl', args, 'xefr', 'unp', { 'no-pager': 'e' });
  const services = state.services as Record<string, any>;
  const name = String(has.u || '').replace(/\.service$/, '');
  if (name && !services[name]) return io.out('-- No entries --\n');
  const lines: string[] = name
    ? services[name].log
    : Object.values(services)
        .flatMap((one) => one.log)
        .sort(byName);
  (has.n ? lines.slice(-+has.n) : lines).forEach((line) => io.out(line + '\n'));
  if (has.f) throw new Running('journalctl -f');
};
tools.crontab = (args, io) => {
  if (args[0] === '-l') {
    if (!state.cron.length) stop(`no crontab for ${state.user}`);
    return io.out(state.cron.join('\n') + '\n');
  }
  if (args[0] === '-r') return void (state.cron = []);
  if (args[0] === '-e' || !args.length) {
    state.editor = {
      name: 'crontab',
      path: null,
      text: state.cron.join('\n') + (state.cron.length ? '\n' : ''),
      program: 'nano',
    };
    return;
  }
  const text = args[0] === '-' ? readAll(io) : textOf('crontab', args[0], io);
  if (text === null) return 1;
  installCron(text);
};
/** Every line needs five times and a command. */
export function installCron(text: string) {
  const lines = linesOf(text).filter((line) => line.trim());
  lines.forEach((line, i) => {
    if (line[0] === '#') return;
    const parts = line.trim().split(/\s+/);
    if (
      parts.length < 6 ||
      parts.slice(0, 5).some((part) => !/^(\*|\d+(-\d+)?(,\d+(-\d+)?)*)(\/\d+)?$/.test(part))
    )
      stop(
        `"crontab":${i + 1}: bad ${parts.length < 6 ? 'command' : 'minute'}\nerrors in crontab file, can't install.`,
      );
  });
  state.cron = lines;
}

/* ---------- editors ---------- */

const edit =
  (program: 'nano' | 'vim'): ((args: string[], io: Io) => number | void) =>
  (args, io) => {
    const path = args.filter((arg) => arg[0] !== '-' && arg[0] !== '+')[0];
    if (path && look(path).node?.d) return stop(`${path} is a directory`);
    if (path && look(path).node && !may(look(path).node!, 4))
      return stop(`${path}: Permission denied`);
    if (!io.screen)
      return stop(`${program}: it needs the whole screen, so it does not work in a pipe`);
    state.editor = {
      name: path || 'New Buffer',
      path: path || null,
      text: path ? look(path).node?.t || '' : '',
      program,
      isNew: !path || !!look(path).err,
      as: state.user,
    };
  };
tools.nano = tools.pico = edit('nano');
tools.vim = tools.vi = edit('vim');
