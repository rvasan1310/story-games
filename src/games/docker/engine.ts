/**
 * A pretend Docker.
 *
 * It has real images, containers, volumes and a build cache, as plain objects, and it copies the real
 * commands, options and error messages. The lists are shorter: Docker can be told which columns to
 * show, and Marguerite has done that.
 */
import { fail, find, parent } from '../../engine/shell';
import { state } from '../../engine/state';
import { HUB } from './story-data';

export interface Image {
  size: string;
  files: Record<string, string>;
  folder?: string;
  port?: string;
  /** The words after CMD. A string means that Docker hands the line to a shell. */
  command: string[] | string;
}
export interface Container {
  id: string;
  name: string;
  image: string;
  running: boolean;
  code: number;
  logs: string;
  port: string;
  files: Record<string, string>;
  folder: string;
  env: Record<string, string>;
  /** Which volume is plugged in where: { '/data': 'guestbook' } */
  mounts: Record<string, string>;
  project?: string;
  /** What it runs. It keeps this for life, even if the image is built again. */
  command: Image['command'];
}
export interface Docker {
  images: Record<string, Image>;
  containers: Container[];
  volumes: Record<string, Record<string, string>>;
  online: Record<string, Image>;
  cache: string[];
  made: number;
}

const world = (): Docker => state.docker;
export const box = (name: string) =>
  world().containers.find((c) => c.name === name || (name.length > 2 && c.id.startsWith(name)));

const full = (name: string) => (/:[^/]+$/.test(name) ? name : name + ':latest');
const code = (text: string) => `<code>${text}</code>`;

/** Long, random-looking numbers that are the same every time, so that saved games still work. */
const makeId = () => {
  let n = (++world().made * 2654435761) >>> 0;
  let id = '';
  while (id.length < 12) {
    n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0;
    id += n.toString(16).padStart(8, '0');
  }
  return id.slice(0, 12);
};

const table = (rows: string[][]) =>
  rows
    .map((row) =>
      row
        .map((cell, i) =>
          i === row.length - 1
            ? cell
            : cell.padEnd(Math.max(...rows.map((other) => other[i].length)) + 2),
        )
        .join('')
        .trimEnd(),
    )
    .join('\n');

/* ---------- images ---------- */

function getImage(name: string): Image {
  const docker = world();
  const wanted = full(name);
  if (docker.images[wanted]) return docker.images[wanted];
  const found = docker.online[wanted];
  if (!found)
    fail(
      `Unable to find image '${wanted}' locally\ndocker: Error response from daemon: pull access denied for ${wanted.split(':')[0]}, repository does not exist or may require 'docker login'`,
      `It is not on this computer, and not online either. See the names with ${code('docker images')}.`,
    );
  docker.images[wanted] = found;
  return found;
}

/** What the program inside prints, and whether it keeps running. */
function start(c: Container): void {
  let words = c.command;
  const stop = (exit: number, logs = '') => Object.assign(c, { running: false, code: exit, logs });
  const go = (logs: string) => Object.assign(c, { running: true, code: 0, logs });
  if (typeof words === 'string') {
    if (words.startsWith('['))
      return void stop(127, `/bin/sh: 1: ${words.split(' ')[0]}: not found`);
    words = words.split(/\s+/);
  }
  const [program, file] = words;
  if (program === 'window') return void go('The ticket window is open.');
  if (program === 'book') return void go('The guest book is open.');
  if (!/^python3?$/.test(program)) return void stop(0);
  // Python without a file waits for somebody to type. Nobody can, so it leaves at once.
  if (!file) return void stop(0);
  const text = c.files[`${c.folder}/${file}`];
  if (text == null)
    return void stop(
      2,
      `python: can't open file '${c.folder}/${file}': [Errno 2] No such file or directory`,
    );
  if (!/environ/.test(text)) return void go('Pudding is awake.');
  if (!c.env.TOWN)
    return void stop(
      1,
      `Traceback (most recent call last):\n  File "${c.folder}/${file}", line 2, in <module>\n    town = os.environ["TOWN"]\nKeyError: 'TOWN'`,
    );
  const song = (c.files[`${c.folder}/songs.txt`] || '').split('\n')[0];
  go(`Good evening, ${c.env.TOWN}!\nNow playing: ${song}`);
}

/** The files a container sees: its own, with the volumes laid over them. */
const filesOf = (c: Container) => {
  const files = { ...c.files };
  for (const [folder, volume] of Object.entries(c.mounts)) {
    for (const path of Object.keys(files)) if (path.startsWith(folder + '/')) delete files[path];
    for (const [name, text] of Object.entries(world().volumes[volume]))
      files[`${folder}/${name}`] = text;
  }
  return files;
};
function writeInto(c: Container, path: string, text: string) {
  const mount = Object.keys(c.mounts).find((folder) => path.startsWith(folder + '/'));
  if (mount) world().volumes[c.mounts[mount]][path.slice(mount.length + 1)] = text;
  else c.files[path] = text;
}

interface Wishes {
  name?: string;
  port?: string;
  env?: string[];
  mounts?: string[];
  words?: string[];
  project?: string;
}
function create(imageName: string, wishes: Wishes): Container {
  const docker = world();
  const image = getImage(imageName);
  const id = makeId();
  const name =
    wishes.name ||
    ['brave_curie', 'quiet_hopper', 'happy_turing'][docker.made % 3] +
      (docker.made > 3 ? docker.made : '');
  const other = docker.containers.find((c) => c.name === name);
  if (other)
    fail(
      `docker: Error response from daemon: Conflict. The container name "/${name}" is already in use by container "${other.id}". You have to remove (or rename) that container to be able to reuse that name.`,
      `The old one is still there, ${other.running ? 'and running' : 'even though it has stopped'}. Remove it first: ${code(`docker rm ${other.running ? '-f ' : ''}${name}`)}`,
    );
  let port = image.port || '';
  if (wishes.port) {
    const [, outside, inside] = wishes.port.match(/^(\d+):(\d+)(?:\/tcp)?$/) || [];
    if (!inside)
      fail(
        `docker: invalid publish: ${wishes.port}`,
        `It is the number outside, then the number inside: ${code('-p 8080:80')}`,
      );
    if (docker.containers.some((c) => c.running && c.port.includes(`:${outside}->`)))
      fail(
        `docker: Error response from daemon: Bind for 0.0.0.0:${outside} failed: port is already allocated`,
        'Another container already has that number. Stop it, or choose another one.',
      );
    port = `0.0.0.0:${outside}->${inside}/tcp`;
  }
  const mounts: Record<string, string> = {};
  for (const wish of wishes.mounts || []) {
    const [volume, folder] = wish.split(':');
    if (!folder?.startsWith('/'))
      fail(
        `docker: invalid volume specification: '${wish}'`,
        `It is the volume, then the folder inside: ${code('-v guestbook:/data')}`,
      );
    if (/^[./~]/.test(volume))
      fail(
        'You stop yourself.',
        `That would use a folder of this computer. Real Docker can do that too. Here, use the name of a volume: ${code('-v guestbook:/data')}`,
      );
    const place = folder.replace(/\/$/, '');
    // An empty volume starts with whatever the image had in that folder.
    if (!Object.keys((docker.volumes[volume] ||= {})).length)
      for (const [path, text] of Object.entries(image.files))
        if (path.startsWith(place + '/'))
          docker.volumes[volume][path.slice(place.length + 1)] = text;
    mounts[place] = volume;
  }
  const c: Container = {
    id,
    name,
    image: imageName,
    running: true,
    code: 0,
    logs: '',
    port,
    files: { ...image.files },
    folder: image.folder || '',
    env: Object.fromEntries(
      (wishes.env || []).map((pair) => [pair.split('=')[0], pair.split('=').slice(1).join('=')]),
    ),
    mounts,
    project: wishes.project,
    command: wishes.words?.length ? wishes.words : image.command,
  };
  start(c);
  docker.containers.push(c);
  return c;
}

/* ---------- reading what was typed ---------- */

/** Splits options from words. `takes` are the options that need a value, `flags` those that do not. */
function read(
  command: string,
  args: string[],
  flags: string[],
  takes: string[],
  stopAtWord = false,
) {
  const options: Record<string, string[]> = {};
  const words: string[] = [];
  for (let i = 0; i < args.length; i++) {
    let arg = args[i];
    if (stopAtWord && words.length) {
      words.push(arg);
      continue;
    }
    if (!/^-./.test(arg)) {
      words.push(arg);
      continue;
    }
    if (/^-[a-z]{2,}$/.test(arg) && [...arg.slice(1)].every((x) => flags.includes('-' + x))) {
      for (const x of arg.slice(1)) options['-' + x] = [];
      continue;
    }
    let value: string | undefined;
    if (/^--[^=]+=/.test(arg))
      [arg, value] = [arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)];
    if (takes.includes(arg)) {
      value ??= args[++i];
      if (value == null)
        fail(`flag needs an argument: ${arg}`, `Something has to come after ${code(arg)}.`);
      (options[arg] ||= []).push(value);
    } else if (flags.includes(arg)) options[arg] = [];
    else
      fail(
        /^--/.test(arg) ? `unknown flag: ${arg}` : `unknown shorthand flag: '${arg[1]}' in ${arg}`,
        flags.length + takes.length
          ? `In this story, <b>docker ${command}</b> knows ${[...flags, ...takes].map(code).join(', ')}.`
          : 'This one does not need any options.',
      );
  }
  return { options, words };
}
const need = (command: string, words: string[], example: string) =>
  words.length ||
  fail(`docker: '${command}' requires at least 1 argument`, `Say which one, like ${code(example)}`);
const get = (name: string): Container =>
  box(name) ||
  fail(
    `Error response from daemon: No such container: ${name}`,
    `See their names with ${code('docker ps -a')}.`,
  );
const running = (name: string) => {
  const c = get(name);
  if (!c.running)
    fail(
      `Error response from daemon: container ${c.id} is not running`,
      `It has stopped, so nobody is inside. Read why: ${code(`docker logs ${c.name}`)}`,
    );
  return c;
};

const status = (c: Container) => (c.running ? 'Up 1 minute' : `Exited (${c.code}) 1 minute ago`);
/** The PORTS column is left out when it would be empty, so that the list fits on a phone. */
const list = (containers: Container[]) => {
  const ports = containers.some((c) => c.running && c.port);
  return table(
    [
      ['NAMES', 'STATUS', 'PORTS'],
      ...containers.map((c) => [c.name, status(c), c.running ? c.port : '']),
    ].map((row) => (ports ? row : row.slice(0, 2))),
  );
};

/** Nobody throws away the only copy of the guest book. */
function guard(c: Container) {
  const names = c.files['/data/names.txt'] || '';
  if (!names.includes('Marguerite') || c.mounts['/data'] || state.saved) return;
  fail(
    'You stop yourself just in time.',
    `All those names are <b>inside</b> this container, and nowhere else. Removing it would delete them. Copy them out first: ${code(`docker cp ${c.name}:/data/names.txt .`)}`,
  );
}

/* ---------- build ---------- */

const KNOWN = ['FROM', 'WORKDIR', 'COPY', 'RUN', 'CMD', 'ENV', 'EXPOSE'];

function build(args: string[]): string {
  const { options, words } = read('build', args, [], ['-t', '--tag']);
  if (!words.length)
    fail(
      "docker: 'docker buildx build' requires 1 argument",
      `Do not forget the dot at the end. It means "the files are in this folder": ${code('docker build -t elephant .')}`,
    );
  const here = find(words[0]);
  if (here.err || !here.n.d)
    fail(
      `ERROR: unable to prepare context: path "${words[0]}" not found`,
      'The last word is the folder with the files. A dot means this folder.',
    );
  const recipe = here.n.d.Dockerfile;
  if (!recipe)
    fail(
      'ERROR: failed to build: failed to read dockerfile: open Dockerfile: no such file or directory',
      'There is no file called <b>Dockerfile</b> here.',
    );
  const lines = recipe.t.split('\n').filter((line: string) => line.trim() && line[0] !== '#');
  const docker = world();
  const files: Record<string, string> = {};
  const texts = Object.entries(here.n.d).filter(([, n]: any) => !n.d) as [string, { t: string }][];
  let folder = '';
  let command: Image['command'] = ['python3'];
  let key = '';
  const steps = lines.filter((line: string) => /^(FROM|WORKDIR|COPY|RUN)\b/i.test(line)).length;
  const report: string[] = [];
  lines.forEach((line: string, i: number) => {
    const name = line.split(/\s+/)[0].toUpperCase();
    const rest = line.slice(name.length).trim();
    if (!KNOWN.includes(name))
      fail(
        `ERROR: failed to build: dockerfile parse error on line ${i + 1}: unknown instruction: ${line.split(/\s+/)[0]}`,
        `Every line starts with a word that Docker knows, like ${KNOWN.slice(0, 5).map(code).join(', ')}.`,
      );
    if (!i && name !== 'FROM')
      fail(
        `ERROR: failed to build: dockerfile parse error on line 1: no build stage in current context`,
        'A Dockerfile starts with <code>FROM</code>.',
      );
    if (name === 'CMD') {
      try {
        command = rest.startsWith('[') ? JSON.parse(rest) : rest;
      } catch {
        command = rest;
      }
      return;
    }
    if (name === 'WORKDIR') folder = rest;
    key += line;
    if (name === 'COPY') {
      const [from] = rest.split(/\s+/);
      const copied = from === '.' ? texts : texts.filter(([x]) => x === from);
      if (!copied.length)
        fail(
          `ERROR: failed to build: failed to calculate checksum of ref: "/${from}": not found`,
          `There is no <b>${from}</b> in this folder.`,
        );
      for (const [file, { t }] of copied) {
        files[`${folder}/${file}`] = t;
        key += file + t;
      }
    }
    if (!/FROM|WORKDIR|COPY|RUN/.test(name)) return;
    const cached = report.length > 0 && docker.cache.includes(key);
    if (!cached) docker.cache.push(key);
    report.push(`=> ${cached ? 'CACHED ' : ''}[${report.length + 1}/${steps}] ${line}`);
  });
  const tag = options['-t']?.[0] || options['--tag']?.[0];
  if (tag) {
    if (/[A-Z]/.test(tag))
      fail(
        `ERROR: failed to build: invalid tag "${tag}": repository name must be lowercase`,
        'Image names use small letters only.',
      );
    docker.images[full(tag)] = { size: '148MB', files, folder, command };
    report.push(`=> => naming to docker.io/${tag.includes('/') ? '' : 'library/'}${full(tag)}`);
  } else
    state.tips.push(
      `It is built, but it has no name, so it is hard to find. Give it one: ${code('docker build -t elephant .')}`,
    );
  return report.join('\n');
}

/* ---------- compose ---------- */

const PROJECT = 'circus';
export const services: [string, string, Wishes][] = [
  ['tickets', `${HUB}/tickets`, { port: '8080:80' }],
  ['elephant', `${HUB}/elephant:1.0`, { env: ['TOWN=Saltmouth'] }],
  ['book', `${HUB}/book`, { mounts: ['circus_guestbook:/data'] }],
];

function compose([name, ...args]: string[]): string {
  const known = ['up', 'ps', 'logs', 'down'];
  if (!known.includes(name))
    fail(
      name ? `unknown docker command: "compose ${name}"` : 'Usage:  docker compose COMMAND',
      `In this story: ${known.map((x) => code(`docker compose ${x}`)).join(', ')}`,
    );
  if (!find('compose.yaml').n)
    fail(
      'no configuration file provided: not found',
      'It needs a <b>compose.yaml</b> in this folder.',
    );
  const docker = world();
  const mine = () => docker.containers.filter((c) => c.project === PROJECT);
  if (name === 'ps') {
    read('compose ps', args, ['-a'], []);
    return list(mine());
  }
  if (name === 'logs') {
    const { words } = read('compose logs', args, ['-f'], []);
    return mine()
      .filter((c) => !words.length || words.some((x) => c.name === `${PROJECT}-${x}-1`))
      .flatMap((c) => c.logs.split('\n').map((line) => `${c.name.slice(7)}  | ${line}`))
      .join('\n');
  }
  if (name === 'down') {
    const { options } = read('compose down', args, ['-v'], []);
    if ('-v' in options)
      fail(
        'You stop yourself.',
        '<code>-v</code> also deletes the volumes. The guest book is in there.',
      );
    const gone = mine();
    docker.containers = docker.containers.filter((c) => !gone.includes(c));
    return [
      ...gone.map((c) => ` ✔ Container ${c.name}  Removed`),
      ...(gone.length ? [` ✔ Network ${PROJECT}_default  Removed`] : []),
    ].join('\n');
  }
  const { options } = read('compose up', args, ['-d', '--build'], []);
  if (!('-d' in options))
    fail(
      'You press Ctrl+C.',
      `Without ${code('-d')} it stays in your terminal, and stops when you leave. Try ${code('docker compose up -d')}`,
    );
  const report: string[] = [];
  if (!mine().length) report.push(` ✔ Network ${PROJECT}_default  Created`);
  for (const [service, image, wishes] of services) {
    const full = `${PROJECT}-${service}-1`;
    if (box(full)) {
      report.push(` ✔ Container ${full}  Running`);
      continue;
    }
    if (!docker.images[image.includes(':') ? image : image + ':latest'])
      report.unshift(` ✔ Image ${image}  Pulled`);
    if (wishes.mounts && !docker.volumes.circus_guestbook)
      report.push(` ✔ Volume ${PROJECT}_guestbook  Created`);
    create(image, { ...wishes, name: full, project: PROJECT });
    report.push(` ✔ Container ${full}  Started`);
  }
  return report.join('\n');
}

/* ---------- the commands ---------- */

const commands: Record<string, (args: string[]) => string> = {
  images(args) {
    read('images', args, ['-a'], []);
    return table([
      ['REPOSITORY', 'TAG', 'SIZE'],
      ...Object.entries(world().images).map(([name, { size }]) => [
        ...(name.split(':') as [string, string]),
        size,
      ]),
    ]);
  },
  ps(args) {
    const { options } = read('ps', args, ['-a', '--all'], []);
    const all = '-a' in options || '--all' in options;
    return list(world().containers.filter((c) => all || c.running));
  },
  run(args) {
    const { options, words } = read(
      'run',
      args,
      ['-d', '--detach', '-i', '-t', '--rm'],
      ['--name', '-p', '--publish', '-e', '--env', '-v', '--volume'],
      true,
    );
    need('docker run', words, `docker run -d ${HUB}/tickets`);
    const both = (a: string, b: string) => [...(options[a] || []), ...(options[b] || [])];
    if (words[1]?.startsWith('-'))
      state.tips.push(
        `Everything after the name of the image goes to the program inside. Options like ${code(words[1])} go <b>before</b> the image.`,
      );
    const c = create(words[0], {
      name: options['--name']?.[0],
      port: both('-p', '--publish')[0],
      env: both('-e', '--env'),
      mounts: both('-v', '--volume'),
      words: words.slice(1),
    });
    const quiet = '-d' in options || '--detach' in options;
    let answer = c.id;
    if (!quiet) {
      answer = c.logs;
      if (c.running) {
        c.running = false;
        answer += '\n^C';
        state.tips.push(
          `Without ${code('-d')}, it stays in your terminal until you press Ctrl+C, and then it stops. Remove this one with ${code(`docker rm ${c.name}`)}, and try it with ${code('-d')}.`,
        );
      }
    }
    if ('--rm' in options && !c.running)
      world().containers = world().containers.filter((x) => x !== c);
    return answer;
  },
  start(args) {
    const { words } = read('start', args, [], []);
    need('docker start', words, 'docker start tickets');
    for (const c of words.map(get)) if (!c.running) start(c);
    return words.join('\n');
  },
  stop(args) {
    const { words } = read('stop', args, [], []);
    need('docker stop', words, 'docker stop tickets');
    for (const c of words.map(get)) if (c.running) Object.assign(c, { running: false, code: 0 });
    return words.join('\n');
  },
  rm(args) {
    const { options, words } = read('rm', args, ['-f', '--force'], []);
    need('docker rm', words, 'docker rm tickets');
    for (const c of words.map(get)) {
      if (c.running && !('-f' in options || '--force' in options))
        fail(
          `Error response from daemon: cannot remove container "${c.name}": container is running: stop the container before removing or force remove`,
          `Stop it first: ${code(`docker stop ${c.name}`)}. Or do both at once, with ${code(`docker rm -f ${c.name}`)}`,
        );
      guard(c);
      world().containers = world().containers.filter((x) => x !== c);
    }
    return words.join('\n');
  },
  logs(args) {
    const { words } = read('logs', args, ['-f', '--follow'], ['--tail', '-n']);
    need('docker logs', words, 'docker logs pudding');
    const { logs } = get(words[0]);
    if (!logs) state.tips.push('It did not print anything at all.');
    return logs;
  },
  exec(args) {
    const { words } = read('exec', args, ['-i', '-t'], [], true);
    need('docker exec', words, 'docker exec pudding ls');
    const c = running(words[0]);
    const [, program, ...rest] = words;
    if (!program)
      fail(
        "docker: 'docker exec' requires at least 2 arguments",
        `First the container, then the command to run in there: ${code(`docker exec ${c.name} ls`)}`,
      );
    const files = filesOf(c);
    const path = (name: string) =>
      (name.startsWith('/') ? name : `${c.folder}/${name}`).replace(/\/\.?$/, '');
    if (program === 'cat') {
      const place = path(rest[0] || '');
      if (files[place] == null)
        fail(
          `cat: ${rest[0] || ''}: No such file or directory`,
          `Look around in there first: ${code(`docker exec ${c.name} ls ${c.folder || '/data'}`)}`,
        );
      return files[place];
    }
    if (program === 'ls') {
      const place = path(rest.find((x) => x[0] !== '-') || '');
      const names = Object.keys(files)
        .filter((x) => x.startsWith(place + '/'))
        .map((x) => x.slice(place.length + 1).split('/')[0]);
      if (!names.length && place)
        fail(`ls: cannot access '${place}': No such file or directory`, 'There is no such folder.');
      return [...new Set(names)].sort().join('\n');
    }
    if (program === 'env' || program === 'printenv')
      return Object.entries(c.env)
        .map(([k, v]) => `${k}=${v}`)
        .join('\n');
    if (program === 'pwd') return c.folder || '/';
    if (/^(ba)?sh$/.test(program))
      fail(
        'You look into the box, and close it again.',
        `On a real computer, ${code('docker exec -it NAME sh')} gives you a whole terminal in there. In this story, run one command at a time: ${code('ls')}, ${code('cat')} or ${code('env')}.`,
      );
    return fail(
      `OCI runtime exec failed: exec failed: unable to start container process: exec: "${program}": executable file not found in $PATH`,
      'In this story, you can run <code>ls</code>, <code>cat</code> and <code>env</code> in there.',
    );
  },
  cp(args) {
    const { words } = read('cp', args, [], []);
    const [from = '', to = ''] = words;
    if (words.length !== 2 || from.includes(':') === to.includes(':'))
      fail(
        "docker: 'docker cp' requires a container on one side",
        `Like ${code('docker cp book:/data/names.txt .')}. A container's files are written as NAME:PATH.`,
      );
    if (from.includes(':')) {
      const [name, path] = from.split(':');
      const text = filesOf(get(name))[path.startsWith('/') ? path : '/' + path];
      if (text == null)
        fail(
          `Error response from daemon: Could not find the file ${path} in container ${name}`,
          `Look for it with ${code(`docker exec ${name} ls /data`)}`,
        );
      const file = path.split('/').at(-1)!;
      const place = find(to);
      const where = !place.err && place.n.d ? { n: place.n, name: file } : parent(to);
      if (where.err || !where.n?.d) fail(`invalid output path: ${to}`, 'A dot means this folder.');
      where.n.d[where.name] = { t: text, own: 'you' };
      state.seen.push(where.name);
      if (/Marguerite/.test(text)) state.saved = where.name;
      return `Successfully copied to ${to}`;
    }
    const file = find(from);
    if (file.err || file.n.d)
      fail(`lstat ${from}: no such file or directory`, 'See your files with <code>ls</code>.');
    const [name, path] = to.split(':');
    const c = get(name);
    const place = path.startsWith('/') ? path : '/' + path;
    const isFolder =
      /\/$/.test(place) || Object.keys(filesOf(c)).some((x) => x.startsWith(place + '/'));
    writeInto(c, isFolder ? `${place.replace(/\/$/, '')}/${file.parts.at(-1)}` : place, file.n.t);
    return `Successfully copied to ${to}`;
  },
  volume([what, ...args]) {
    const { volumes, containers } = world();
    if (what === 'ls')
      return table([['DRIVER', 'VOLUME NAME'], ...Object.keys(volumes).map((x) => ['local', x])]);
    if (what === 'create') {
      const { words } = read('volume create', args, [], []);
      need('docker volume create', words, 'docker volume create guestbook');
      volumes[words[0]] ||= {};
      return words[0];
    }
    if (what === 'rm') {
      const { words } = read('volume rm', args, [], []);
      need('docker volume rm', words, 'docker volume rm test');
      const [name] = words;
      if (!volumes[name]) fail(`Error response from daemon: get ${name}: no such volume`);
      const user = containers.find((c) => Object.values(c.mounts).includes(name));
      if (user)
        fail(
          `Error response from daemon: remove ${name}: volume is in use - [${user.id}]`,
          `<b>${user.name}</b> is using it.`,
        );
      if (volumes[name]['names.txt']) fail('You stop yourself.', 'The guest book is in there.');
      delete volumes[name];
      return name;
    }
    return fail(
      `unknown docker command: "docker volume ${what || ''}"`,
      `Try ${code('docker volume create guestbook')} or ${code('docker volume ls')}`,
    );
  },
  tag(args) {
    const { words } = read('tag', args, [], []);
    const [from, to] = words;
    if (words.length !== 2)
      fail(
        "docker: 'docker tag' requires 2 arguments",
        `First the name it has, then the new one: ${code(`docker tag elephant ${HUB}/elephant:1.0`)}`,
      );
    const { images } = world();
    if (!images[full(from)])
      fail(
        `Error response from daemon: No such image: ${full(from)}`,
        `See the names with ${code('docker images')}.`,
      );
    if (/[A-Z]/.test(to.split(':')[0]))
      fail(
        `Error parsing reference: "${to}" is not a valid repository/tag: repository name must be lowercase`,
      );
    images[full(to)] = images[full(from)];
    return '';
  },
  push(args) {
    const { words } = read('push', args, [], []);
    need('docker push', words, `docker push ${HUB}/elephant:1.0`);
    const docker = world();
    const name = full(words[0]);
    if (!docker.images[name])
      fail(
        `tag does not exist: ${name}`,
        words[0].includes(':')
          ? `See the names with ${code('docker images')}.`
          : `Without a tag, Docker looks for <b>latest</b>. Yours has the tag 1.0: ${code(`docker push ${HUB}/elephant:1.0`)}`,
      );
    if (!name.startsWith(HUB + '/'))
      fail(
        `push access denied, repository does not exist or may require authorization: server message: insufficient_scope: authorization failed`,
        `You can only push to your own page. The name has to begin with <b>${HUB}/</b>.`,
      );
    docker.online[name] = docker.images[name];
    return `The push refers to repository [docker.io/${name.split(':')[0]}]\n${name.split(':')[1]}: digest: sha256:${makeId()} size: 1786`;
  },
  pull(args) {
    const { words } = read('pull', args, [], []);
    need('docker pull', words, `docker pull ${HUB}/tickets`);
    const name = full(words[0]);
    const { online, images } = world();
    if (!online[name])
      fail(
        `Error response from daemon: pull access denied for ${name.split(':')[0]}, repository does not exist or may require 'docker login'`,
        'Check the name, letter by letter.',
      );
    images[name] = online[name];
    return `Status: Downloaded newer image for ${name}\ndocker.io/${name}`;
  },
  build,
  compose,
};

export function docker([name, ...args]: string[]): string {
  if (name === 'image' && args[0] === 'ls') return commands.images(args.slice(1));
  if (name === 'container' && args[0] === 'ls') return commands.ps(args.slice(1));
  if (name === '--version' || name === 'version') return 'Docker version 29.10.2';
  if (!name || !Object.hasOwn(commands, name))
    fail(
      name ? `docker: unknown command: docker ${name}` : 'Usage:  docker [OPTIONS] COMMAND',
      `In this story, docker knows ${Object.keys(commands).map(code).join(', ')}.`,
    );
  return commands[name](args);
}
