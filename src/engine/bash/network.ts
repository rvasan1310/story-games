/** ping, curl, ssh, scp, rsync and friends. Other computers live in state.machines and state.hosts. */
import { state } from '../state';
import { above, byName, copyNode, look, may, newNode, sizeOf, write, type Node } from './files';
import { call, Running, runList, tools, type Io } from './run';
import { parse } from './parse';
import { options, stop } from './text';

/** What the network knows about another computer. */
export interface Host {
  ip: string;
  up: boolean;
  ms?: number;
  /** Pages: '/status' to what it says, or a function. */
  web?: Record<string, string | (() => string)>;
  /** The computer behind it, for ssh. */
  machine?: string;
}
const hostOf = (name: string): [string, Host] | undefined =>
  Object.entries(state.hosts as Record<string, Host>).find(
    ([one, host]) => one === name || host.ip === name,
  );

tools.ping = (args, io) => {
  const { has, rest } = options('ping', args, 'q', 'cwi');
  const [name] = rest;
  if (!name) stop('ping: usage error: Destination address required', 2);
  const found = hostOf(name);
  if (!found && !/^[\d.]+$/.test(name)) stop(`ping: ${name}: Name or service not known`, 2);
  const host = found?.[1];
  io.out(`PING ${name} (${host?.ip || name}) 56(84) bytes of data.\n`);
  const count = has.c ? +has.c : 3;
  if (host?.up)
    for (let n = 1; n <= count; n++)
      io.out(
        `64 bytes from ${host.ip}: icmp_seq=${n} ttl=63 time=${((host.ms || 2) + ((n * 7) % 5) / 10).toFixed(1)} ms\n`,
      );
  state.pinged = { name, ok: !!host?.up };
  if (!has.c) throw new Running(`ping ${name}`);
  io.out(
    `\n--- ${name} ping statistics ---\n${count} packets transmitted, ${host?.up ? count : 0} received, ${host?.up ? 0 : 100}% packet loss\n`,
  );
  return host?.up ? 0 : 1;
};
const fetch = (
  url: string,
  tool: string,
): { body: string; code: number; path: string; bytes?: Node } => {
  const m = url.match(/^(?:https?:\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/);
  if (!m) return stop(`${tool}: (3) URL using bad/illegal format or missing URL`, 3);
  const [, name, port, path = '/'] = m;
  const found =
    name === 'localhost' || name === '127.0.0.1'
      ? (['localhost', state.local || { ip: '127.0.0.1', up: true }] as [string, Host])
      : hostOf(name);
  if (!found)
    return stop(
      tool === 'wget'
        ? `wget: unable to resolve host address '${name}'`
        : `curl: (6) Could not resolve host: ${name}`,
      6,
    );
  if (!found[1].up || !found[1].web)
    return stop(
      `${tool}: (7) Failed to connect to ${name} port ${port || (url.startsWith('https') ? 443 : 80)}: Connection refused`,
      7,
    );
  const page = found[1].web[path];
  if (page === undefined) return { body: '404 Not Found\n', code: 404, path };
  const body = typeof page === 'function' ? page() : page;
  if (body === '')
    return stop(
      `${tool}: (7) Failed to connect to ${name} port ${port || 80}: Connection refused`,
      7,
    );
  return { body, code: /^5\d\d /.test(body) ? +body.slice(0, 3) : 200, path };
};
tools.curl = (args, io) => {
  const { has, rest } = options('curl', args, 'OsSILfk', 'oHdX', {
    silent: 's',
    head: 'I',
    fail: 'f',
    location: 'L',
  });
  if (!rest.length) stop("curl: try 'curl --help' for more information", 2);
  const { body, code, path } = fetch(rest[0], 'curl');
  state.fetched = { url: rest[0], code };
  if (has.I)
    return io.out(
      `HTTP/1.1 ${code} ${code === 200 ? 'OK' : code === 404 ? 'Not Found' : 'Error'}\nContent-Type: text/plain\nContent-Length: ${body.length}\n`,
    );
  if (has.f && code >= 400) stop(`curl: (22) The requested URL returned error: ${code}`, 22);
  const file = has.o ? String(has.o) : has.O ? path.split('/').pop()! : '';
  if (has.O && !file)
    stop(
      'curl: Remote file name has no length!\ncurl: (23) Failed writing received data to disk/application',
      23,
    );
  if (!file) return io.out(body);
  save(file, body, path);
  if (!has.s)
    io.err(
      `  % Total    % Received\n100  ${look(file).node ? sizeOf(look(file).node!) : body.length}  100\n`,
    );
};
/** Some downloads are archives, and not text. */
function save(file: string, body: string, path: string) {
  const problem = write(file, body);
  if (problem) stop(`Warning: Failed to open the file ${file}: ${problem}`, 23);
  const real = state.downloads?.[path];
  if (real) {
    const spot = above(file);
    spot.dir.d![spot.name] = {
      ...copyNode(real),
      own: state.user,
      group: state.user,
      time: state.now,
    };
  }
  state.saved = file;
}
tools.wget = (args, io) => {
  const { rest, has } = options('wget', args, 'qc', 'O');
  if (!rest.length) stop('wget: missing URL\nUsage: wget [OPTION]... [URL]...');
  const { body, code, path } = fetch(rest[0], 'wget');
  if (code !== 200) return (io.err(`ERROR ${code}: Not Found.\n`), 8);
  const file = String(has.O || path.split('/').pop() || 'index.html');
  save(file, body, path);
  io.err(`Saving to: '${file}'\n'${file}' saved\n`);
};
tools.ip = (args, io) => {
  const what = args.filter((arg) => arg[0] !== '-')[0] || '';
  if (/^a/.test(what))
    io.out(
      `1: lo: <LOOPBACK,UP>\n    inet 127.0.0.1/8\n2: eth0: <BROADCAST,UP>\n    inet ${state.ip}/24\n`,
    );
  else if (/^r/.test(what))
    io.out(
      `default via ${state.ip.replace(/\d+$/, '1')} dev eth0\n${state.ip.replace(/\d+$/, '0')}/24 dev eth0\n`,
    );
  else
    stop(
      'Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\nwhere  OBJECT := { address | route | link }',
      255,
    );
};
tools.ss = (args, io) => {
  io.out(`State   Local Address:Port   Process\n`);
  for (const [port, name] of state.ports || []) {
    const service = state.services?.[name];
    if (!service || service.active)
      io.out(
        `LISTEN  ${`0.0.0.0:${port}`.padEnd(20)} ${/p/.test(args.join('')) ? name : ''}`.trimEnd() +
          '\n',
      );
  }
};

/* ---------- ssh ---------- */

/** The things that change when you sit at another computer. */
const HERE = [
  'root',
  'cwd',
  'user',
  'machine',
  'vars',
  'exported',
  'aliases',
  'functions',
  'procs',
  'jobs',
  'services',
  'disk',
  'ip',
  'cron',
  'groups',
  'users',
  'shop',
  'ports',
  'local',
  'memory',
  'updays',
];
const packUp = () => Object.fromEntries(HERE.map((key) => [key, state[key]]));
/** Reads user@name, or name alone. Short names can come from ~/.ssh/config. */
function target(text: string): { user: string; machine: any; name: string; host: Host } {
  let [user, name] = text.includes('@') ? text.split('@') : ['', text];
  const config = look((state.vars.HOME || '') + '/.ssh/config').node?.t || '';
  const block = config.split(/^Host\s+/m).find((one: string) => one.split(/\s/)[0] === name);
  if (block) {
    user ||= block.match(/User\s+(\S+)/i)?.[1] || '';
    name = block.match(/HostName\s+(\S+)/i)?.[1] || name;
  }
  user ||= state.user;
  const found = hostOf(name);
  if (!found)
    return stop(`ssh: Could not resolve hostname ${name}: Name or service not known`, 255);
  const [, host] = found;
  if (!host.up) return stop(`ssh: connect to host ${name} port 22: No route to host`, 255);
  const machine = state.machines[host.machine || ''];
  if (!machine) return stop(`ssh: connect to host ${name} port 22: Connection refused`, 255);
  return { user, machine, name, host };
}
const homeOf = (user: string) => (user === 'root' ? '/root' : `/home/${user}`);
const inTree = (root: Node, path: string): Node | undefined =>
  path
    .split('/')
    .filter(Boolean)
    .reduce((node: Node | undefined, part) => node?.d?.[part], root);
/** A key works if the other computer knows the public half of it. */
function hasKey(user: string, machine: any): boolean {
  const mine = look((state.vars.HOME || '') + '/.ssh/id_ed25519.pub').node?.t?.trim();
  const allowed = inTree(machine.root, `${homeOf(user)}/.ssh/authorized_keys`)?.t || '';
  return !!mine && allowed.includes(mine);
}
/** Without a key, the other computer asks for a password. In the story, somebody else has to type it. */
function enter(user: string, machine: any, name: string, io: Io): void {
  if (!(user in machine.homes))
    return stop(`${user}@${name}: Permission denied (publickey,password).`, 255);
  if (hasKey(user, machine)) return;
  if (machine.password) {
    io.err(`${user}@${name}'s password: ********\n`);
    state.usedPassword = true;
    return;
  }
  stop(`${user}@${name}: Permission denied (publickey).`, 255);
}
/** Goes to the other computer. Gives back a function that comes home again. */
function go(user: string, machine: any): () => void {
  const before = packUp();
  Object.assign(state, {
    ...machine,
    user,
    cwd: homeOf(user).split('/').filter(Boolean),
    vars: { HOME: homeOf(user), USER: user, PATH: '/usr/bin', SHELL: '/bin/bash', ...machine.vars },
    exported: ['HOME', 'USER', 'PATH', 'SHELL'],
    aliases: {},
    functions: {},
    jobs: machine.jobs || [],
  });
  return () => {
    // What was changed over there stays changed over there.
    for (const key of ['root', 'procs', 'services', 'cron', 'jobs', 'shop'])
      machine[key] = state[key];
    Object.assign(state, before);
  };
}
tools.ssh = (args, io) => {
  const { rest } = options('ssh', args, 'vtA', 'piJLo');
  const [where, ...command] = rest;
  if (!where) stop('usage: ssh [-p port] [-i identity_file] destination [command]', 255);
  const { user, machine, name } = target(where);
  enter(user, machine, name, io);
  state.visited = { name: machine.machine, user };
  const home = go(user, machine);
  if (command.length) {
    try {
      return runList(parse(command.join(' ')), { ...io, in: io.in });
    } finally {
      home();
    }
  }
  (state.trips ||= []).push({ home, name });
  io.out(machine.hello || `Welcome to ${machine.machine}.\n`);
};
/** `exit` on another computer brings you back. Gives back false if you are at home already. */
export function leaveMachine(io: Io): boolean {
  const trip = state.trips?.pop();
  if (!trip) return false;
  trip.home();
  io.out(`logout\nConnection to ${trip.name} closed.\n`);
  return true;
}
tools['ssh-keygen'] = (args, io) => {
  const { has } = options('ssh-keygen', args, 'q', 'tCfNb');
  const type = String(has.t || 'ed25519');
  if (!/^(ed25519|rsa|ecdsa)$/.test(type)) stop(`unknown key type ${type}`, 255);
  const folder = `${state.vars.HOME}/.ssh`;
  tools.mkdir(['-p', folder], io);
  look(folder).node!.mode = 0o700;
  const path = `${folder}/id_${type}`;
  if (look(path).node) stop(`${path} already exists.\nOverwrite (y/n)? n`);
  write(
    path,
    '-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmU\n(this half is secret)\n-----END OPENSSH PRIVATE KEY-----\n',
  );
  look(path).node!.mode = 0o600;
  write(
    path + '.pub',
    `ssh-${type} AAAAC3NzaC1lZDI1NTE5AAAAIHalcyonStationKey ${state.user}@${state.machine}\n`,
  );
  io.out(
    `Generating public/private ${type} key pair.\nYour identification has been saved in ${path}\nYour public key has been saved in ${path}.pub\n`,
  );
};
tools['ssh-copy-id'] = (args, io) => {
  const { rest } = options('ssh-copy-id', args, 'f', 'ip');
  if (!rest[0]) stop('Usage: ssh-copy-id [user@]hostname');
  const key =
    look(`${state.vars.HOME}/.ssh/id_ed25519.pub`).node?.t ||
    look(`${state.vars.HOME}/.ssh/id_rsa.pub`).node?.t;
  if (!key) stop('/usr/bin/ssh-copy-id: ERROR: No identities found');
  const { user, machine, name } = target(rest[0]);
  enter(user, machine, name, io);
  const home = go(user, machine);
  tools.mkdir(['-p', '.ssh'], io);
  write('.ssh/authorized_keys', key!, true);
  home();
  io.out(
    `Number of key(s) added: 1\n\nNow try logging into the machine, with:   "ssh '${rest[0]}'"\n`,
  );
};
/** Copies between two computers. One of the two paths looks like user@name:path. */
const send = (tool: 'scp' | 'rsync', args: string[], io: Io) => {
  const { has, rest } = options(
    tool,
    args,
    tool === 'scp' ? 'rpCq' : 'avzrnPhtu',
    tool === 'scp' ? 'Pi' : 'e',
    { 'dry-run': 'n', delete: 'D', progress: 'P', archive: 'a' },
  );
  if (rest.length < 2)
    stop(
      tool === 'scp'
        ? 'usage: scp [-r] source ... target'
        : 'rsync error: syntax or usage error (code 1)',
    );
  const to = rest.pop()!;
  const deep = has.r || has.a;
  const remote = (text: string) => text.match(/^([^/:]+):(.*)$/);
  const away = remote(to) || remote(rest[0]);
  const place = (text: string) => {
    const m = remote(text);
    return { path: m ? m[2] || '.' : text, far: !!m };
  };
  let trip: ReturnType<typeof target> | undefined;
  if (away) {
    trip = target(away[1]);
    enter(trip.user, trip.machine, trip.name, io);
  }
  const there = <T>(far: boolean, run: () => T): T => {
    if (!far) return run();
    const home = go(trip!.user, trip!.machine);
    try {
      return run();
    } finally {
      home();
    }
  };
  const expandHome = (path: string) => path.replace(/^~(?=\/|$)/, state.vars.HOME);
  const sent: string[] = [];
  const names = new Set<string>();
  let bytes = 0;
  const goal = place(to);
  for (const from of rest) {
    const source = place(from);
    const found = there(source.far, () => {
      const path = expandHome(source.path);
      const one = look(path);
      return {
        one,
        readable: one.node ? may(one.node, 4) : false,
        base: path.replace(/\/+$/, '').split('/').pop()!,
      };
    });
    if (found.one.err !== undefined)
      stop(
        tool === 'scp'
          ? `scp: ${source.path}: ${found.one.err}`
          : `rsync: [sender] link_stat "${source.path}" failed: ${found.one.err} (2)`,
        tool === 'scp' ? 1 : 23,
      );
    const node = found.one.node!;
    if (node.d && !deep) {
      io[tool === 'scp' ? 'err' : 'out'](
        tool === 'scp'
          ? `scp: ${source.path}: not a regular file\n`
          : `skipping directory ${source.path}\n`,
      );
      return tool === 'scp' ? 1 : 0;
    }
    // With rsync, a / at the end means: what is inside, and not the folder itself.
    const inside = tool === 'rsync' && /\/$/.test(from) && !!node.d;
    const copy = copyNode(node);
    there(goal.far, () => {
      const path = expandHome(goal.path);
      const end = look(path);
      if (tool === 'rsync' && end.err !== undefined && (node.d || /\/$/.test(path)) && !has.n)
        tools.mkdir(['-p', path], io);
      const folder = look(path);
      const full = inside
        ? path
        : folder.node?.d
          ? `${path.replace(/\/$/, '')}/${found.base}`
          : path;
      const merge = (one: Node, where: string, label: string) => {
        const old = look(where).node;
        if (one.d) {
          if (!old && !has.n) {
            const spot = above(where);
            if (spot.err) stop(`${tool}: ${where}: ${spot.err}`);
            spot.dir.d![spot.name] = newNode({ d: {} });
          }
          if (label && !old && tool === 'rsync') sent.push(label + '/');
          for (const name of Object.keys(one.d).sort(byName))
            merge(one.d[name], `${where}/${name}`, label ? `${label}/${name}` : name);
          if (has.D && old?.d)
            for (const name of Object.keys(old.d))
              if (!one.d[name]) {
                sent.push(`deleting ${label ? label + '/' : ''}${name}`);
                if (!has.n) delete old.d[name];
              }
          return;
        }
        names.add(label);
        if (tool === 'rsync' && old && old.t === one.t && old.size === one.size) return;
        sent.push(label);
        bytes += sizeOf(one);
        if (has.n) return;
        const spot = above(where);
        if (spot.err) stop(`${tool}: ${where}: ${spot.err}`);
        if (!may(spot.dir, 2) || (old && !may(old, 2)))
          stop(`${tool}: ${where}: Permission denied`);
        spot.dir.d![spot.name] = {
          ...one,
          own: state.user,
          group: state.user,
          time: has.a ? one.time : state.now,
        };
      };
      merge(copy, full, inside ? '' : found.base);
    });
  }
  if (tool === 'scp') sent.forEach((name) => io.out(`${name.padEnd(28)} 100%\n`));
  else if (has.v)
    io.out(
      `sending incremental file list\n${sent.map((name) => name + '\n').join('')}\nsent ${bytes + 60 * names.size + 90} bytes  received ${35 + 19 * sent.length} bytes\ntotal size is ${bytes}${has.n ? ' (DRY RUN)' : ''}\n`,
    );
  state.sent = { tool, files: sent, dry: !!has.n, to };
};
tools.scp = (args, io) => send('scp', args, io);
tools.rsync = (args, io) => send('rsync', args, io);
void call;
