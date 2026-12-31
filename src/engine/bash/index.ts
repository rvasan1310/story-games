/**
 * A terminal with a real (small) bash in it, for Linux parts 3 and 4.
 *
 * runLine() is what a game calls with every line that the player types. It runs the line, prints
 * what comes out, draws what it did, and then asks the story if the task is done.
 */
import { byId, escapeHtml } from '../dom';
import { changeMeter, output, print, say, tip } from '../print';
import { showCommand } from '../show';
import { game, replaying, state } from '../state';
import { finish, passTask } from '../story';
import { glob, look, show, write, type Node } from './files';
import { leaveMachine } from './network';
import { parse, SyntaxProblem, type List } from './parse';
import { Exit, findProgram, freshSteps, Problem, Running, runList, tools, type Io } from './run';
import { installCron } from './system';
import './text';

export interface Attempt {
  /** It ended with the number 0. */
  ok: boolean;
  code: number;
  raw: string;
  /** The last command on the line, and its words. */
  name: string;
  args: string[];
  out: string;
  err: string;
  /** Names of the files that were read. */
  read: string[];
  /** What the player closed or saved in the editor. */
  saved?: string;
}

/** Everything a computer needs. A chapter can change any of it. */
export const bashState = (root: Node, extra: Record<string, any> = {}) => {
  const user = extra.user || 'you';
  const home = user === 'root' ? '/root' : `/home/${user}`;
  return {
    root,
    cwd: home.slice(1).split('/'),
    user,
    machine: 'station',
    year: 2027,
    now: 0,
    ip: '10.4.0.7',
    vars: { HOME: home, USER: user, SHELL: '/bin/bash', PATH: `${home}/bin:/usr/bin`, LANG: 'C' },
    exported: ['HOME', 'USER', 'SHELL', 'PATH', 'LANG'],
    aliases: {},
    functions: {},
    programs: {},
    code: 0,
    procs: [],
    jobs: [],
    cron: [],
    services: {},
    users: ['root', user],
    groups: { sudo: [user] },
    disk: { size: 40 * 1024 ** 3, system: 9 * 1024 ** 3 },
    hosts: {},
    machines: {},
    shop: {},
    typedLines: [],
    tips: [],
    read: [],
    ...extra,
  };
};

const FREE = /^\s*(echo|help|history|clear|man|\w+ --help|type|which|pwd)\b[^>|;&]*$/;
/** What we noticed while the line was running. It is thrown away before the next one. */
const NOTES = [
  'wrote',
  'part',
  'grep',
  'changed',
  'listed',
  'mode',
  'found',
  'removed',
  'carried',
  'packed',
  'installed',
  'uninstalled',
  'upgraded',
  'saved',
  'pinged',
  'sent',
  'visited',
  'ended',
  'deaf',
  'unknown',
  'forbidden',
  'moved',
  'usedSudo',
  'usedPassword',
  'manual',
  'wipe',
  'nohup',
  'helped',
  // Git
  'looked',
  'cloned',
  'committed',
  'merged',
  'fetched',
  'refused',
  'guarded',
  'pushed',
  'forced',
  'stuck',
  'reviewed',
  'leftBehind',
  // Networks
  'typed',
  'closing',
  'notUnderstood',
  'asked',
  'traced',
  'knocked',
  'heard',
];

export const forgetNotes = () => NOTES.forEach((note) => delete state[note]);

export function runLine(raw: string) {
  if (state.editor) return closeEditor(raw);
  if (state.running) return stopRunning(raw);
  let line = raw;
  // !! is the last line again. People use it for: sudo !!
  if (/(^|\s)!!/.test(line) && state.typedLines.length)
    line = line.replace(/!!/g, () => state.typedLines.at(-1));
  const before = promptText();
  print(`${escapeHtml(before)} ${escapeHtml(line)}`, 'cmd');
  let list: List;
  try {
    list = parse(line);
  } catch (problem) {
    if (!(problem instanceof SyntaxProblem)) throw problem;
    output(escapeHtml(`bash: ${problem.message}`));
    tip(
      problem.unfinished
        ? /matching `(["'])/.test(problem.message)
          ? 'There is one quote too many, or one is missing. They always come in pairs.'
          : 'Bash is still waiting for the end of this, for example a <code>)</code>, <code>done</code> or <code>fi</code>.'
        : 'Bash does not understand the order of this. Look at the signs in it.',
    );
    return;
  }
  if (!list.length) return;
  state.typedLines.push(line);
  if (game.clock) state.now += game.clock;
  forgetNotes();
  state.stages = [];
  state.tips = [];
  state.read = [];
  freshSteps();
  let [out, err, html] = ['', '', ''];
  const screen: Io = {
    in: null,
    screen: true,
    out: (text, colored) => {
      out += text;
      html += colored ?? escapeHtml(text);
    },
    err: (text) => {
      err += text;
      html += escapeHtml(text);
    },
  };
  state.showing = screen;
  const last = lastWords(list);
  try {
    state.code = runList(list, screen);
  } catch (signal) {
    if (signal instanceof Running) {
      // A script that waits is called by its own name, and not by the sleep inside it.
      const own = /^(fg|top|htop)$/.test(last.name);
      const label = own ? signal.label : [last.name, ...last.args].join(' ');
      state.running = { label, name: last.name };
    } else if (signal instanceof Exit) {
      if (!leaveMachine(screen))
        tip('That would close the terminal. Use the Chapters button to leave the game.');
      else state.left = true;
      state.code = signal.code;
    } else if (signal instanceof SyntaxProblem || signal instanceof Problem) {
      err += signal.message;
      html += escapeHtml(`bash: ${signal.message}\n`);
      state.code = 1;
    } else throw signal;
  }
  for (const job of state.jobs.filter((one: any) => one.state === 'Done')) {
    html += escapeHtml(`[${job.number}]+  Done                    ${job.command}\n`);
    state.jobs = state.jobs.filter((one: any) => one !== job);
  }
  if (state.wipe) byId('out').innerHTML = '';
  if (html.trim()) output(html.replace(/\n+$/, ''));
  if (err && !state.running) help(err, last.name);
  state.tips.forEach(tip);
  if (state.running)
    tip(
      state.running.label === 'top'
        ? '<code>top</code> keeps going until you press <b>q</b>.'
        : `<b>${escapeHtml(state.running.label)}</b> is still running, so the terminal is busy. <b>Ctrl+C</b> stops it.`,
    );
  // Some commands write to the error door when all is well, such as nohup and ssh-copy-id.
  // And for nc, a closed port is an answer too.
  const fine = !err || !state.code || isProgram(last.name) || state.knocked;
  if (!replaying && !state.editor && fine) draw(last, out, line);
  // The editor is open now. The story goes on when it closes.
  if (state.editor) return void (state.editor.line = { raw: line.trim(), ...last });
  // Names that were on the screen become buttons.
  const seen = Object.keys(look('.').node?.d || {}).filter((one) => out.includes(one));
  if (last.name === 'ls' || state.known)
    state.known = [...new Set([...(state.known || []), ...seen])];
  settle(
    {
      ok: state.code === 0 && !state.running,
      code: state.code,
      raw: line.trim(),
      ...last,
      out,
      err,
      read: state.read,
    },
    !err && !FREE.test(line),
  );
}

/** The last simple command on the line. That is usually the one that matters. */
function lastWords(list: List): { name: string; args: string[] } {
  const command = list.at(-1)!.pipeline.commands.at(-1)!;
  if (command.type !== 'simple') return { name: command.type, args: [] };
  const words = command.words.map((word) =>
    word
      .map((piece) =>
        piece.kind === 'text'
          ? piece.text
          : piece.kind === 'var'
            ? '$' + piece.name
            : '$(' + piece.code + ')',
      )
      .join(''),
  );
  return { name: words[0] || '', args: words.slice(1) };
}

/** A program that belongs to the story, such as tune. */
const isProgram = (name: string) => !!look(findProgram(name) || name).node?.program;

function draw({ name, args }: { name: string; args: string[] }, text: string, line: string) {
  const events: [string, any][] = [];
  if (state.wrote) {
    const { path, op, old } = state.wrote;
    const node = look(path).node;
    if (node && op !== '2>' && op !== '2>>') {
      const kept = op === '>>' && old ? old.replace(/\n$/, '').split('\n').length : 0;
      events.push([
        'write',
        {
          file: path.split('/').pop(),
          n: { t: (node.t || '').replace(/\n$/, '') },
          op: op === '&>' ? '>' : op,
          kept,
          gone: op === '>' && !!old,
        },
      ]);
    }
  }
  if (state.stages.length > 1) {
    state.stages.at(-1).text = text.replace(/\n$/, '');
    events.push([
      'pipe',
      { stages: state.stages.map((stage: any) => ({ ...stage, words: stage.words })) },
    ]);
  }
  if (state.helped) name = '--help';
  if (isProgram(name)) name = name.split('/').pop()!;
  if (Object.hasOwn(state.functions, name)) name = 'your own';
  if (/&$/.test(line) && name !== 'nohup') name = '&';
  // A script, or a program that belongs to the story.
  if (!events.length && !Object.hasOwn(game.drawings || {}, `$${name}`)) {
    const file = look(findProgram(name) || name).node;
    if (file?.t && !file.program) events.push(['run', { file: name.split('/').pop(), n: file }]);
  }
  showCommand({ name, args, from: state.cwd, events: events.slice(0, 1), text });
}

/** Asks the story what it thinks, and takes a turn from the meter. */
export function settle(attempt: Attempt, costs: boolean) {
  if (state.forbidden) game.onForbidden?.(state.forbidden);
  if (state.over || state.choice) return;
  if (costs) {
    changeMeter(-1);
    if (state.meter === 0) return finish('empty');
    if (state.meter === 15) say(game.lowMeter || '');
  }
  if (!state.task) return;
  const verdict = state.task.check(attempt);
  if (verdict === true) passTask(attempt);
  else if (typeof verdict === 'string' && verdict) tip(verdict);
}

/** The kindest thing to say about an error. Real errors are short, and beginners need more. */
export function help(err: string, name: string) {
  const special = game.explain?.(err);
  if (special) return tip(special);
  const known = state.unknown as string | undefined;
  if (known) {
    const lower = known.toLowerCase();
    const file = look(known);
    if (lower !== known && Object.hasOwn(tools, lower))
      return tip(`Linux cares about capital letters. Try <code>${escapeHtml(lower)}</code>`);
    if (/but can be installed/.test(err)) return;
    if (file.node && !file.node.d)
      return tip(
        `To run a file in this folder, put <code>./</code> in front: <code>./${escapeHtml(known)}</code>`,
      );
    if (/^(ls|cd|cat|rm|mv|cp)-/.test(known))
      return tip('Put a space before the dash: <code>ls -a</code>');
    return tip('No harm done, typos cost nothing. Press Hint if you are stuck.');
  }
  const says: [RegExp, string][] = [
    [
      /Is a directory/,
      name === 'rm'
        ? 'That is a folder. <code>rm -r</code> removes a folder with everything in it.'
        : 'That is a folder, and not a file.',
    ],
    [/omitting directory/, 'That is a folder. <code>cp -r</code> copies it with everything in it.'],
    [
      /No such file or directory/,
      name === 'mkdir'
        ? 'The folder above it does not exist yet. <code>mkdir -p</code> makes all of them.'
        : 'Check the name with <code>ls</code>, and where you are with <code>pwd</code>. Tab can finish a name for you.',
    ],
    [/^bash: \.\/.*Permission denied/m, 'It is not allowed to run yet: <code>chmod +x</code>'],
    [
      /are you root|Permission denied|Access denied|not permitted/,
      'You are not allowed to do that as yourself. Sometimes <code>sudo</code> in front is the answer.',
    ],
    [
      /Unable to locate package/,
      'Check the spelling. If it is right, the list of packages is old: <code>sudo apt update</code>',
    ],
    [/Directory not empty/, 'There is still something in it. <code>ls -a</code> shows what.'],
    [/File exists/, 'There is already something with that name.'],
    [
      /invalid option|unrecognized option/,
      `<code>man ${escapeHtml(name)}</code> shows which options there are.`,
    ],
    [
      /unary operator expected/,
      'One side was empty. Put quotes around the variable: <code>"$name"</code>',
    ],
    [/ambiguous redirect/, 'The name after the arrow has to be exactly one file.'],
  ];
  const found = says.find(([pattern]) => pattern.test(err));
  if (found) tip(found[1]);
}

/** Something has the terminal, for example ping. Only Ctrl+C, Ctrl+Z and q get through. */
function stopRunning(raw: string) {
  const key = raw.trim();
  const { label, name } = state.running;
  const quits = label === 'top' || /^watch/.test(label);
  const stop = key === '^C' || (quits && key.toLowerCase() === 'q');
  if (!stop && key !== '^Z') {
    tip(
      `The terminal is busy with <b>${escapeHtml(label)}</b>. ${label === 'top' ? 'Type <b>q</b> to leave it.' : 'Press <b>Ctrl+C</b> to stop it, or the button below.'}`,
    );
    return;
  }
  const job = state.fromJob;
  state.running = null;
  delete state.fromJob;
  if (key === '^Z') {
    const number = Math.max(0, ...state.jobs.map((one: any) => one.number)) + 1;
    const pid = (state.nextPid = (state.nextPid || 3100) + 1);
    state.jobs.push(
      job ? { ...job, state: 'Stopped' } : { number, pid, command: label, state: 'Stopped' },
    );
    if (!job) state.procs.push({ user: state.user, pid, cpu: 0, mem: 0.1, command: label });
    output(escapeHtml(`^Z\n[${job?.number || number}]+  Stopped                 ${label}`));
  } else {
    output(key === '^C' ? '^C' : '(top closes)');
    if (job) state.procs = state.procs.filter((one: any) => one.pid !== job.pid);
  }
  state.code = key === '^C' ? 130 : key === '^Z' ? 148 : 0;
  if (!replaying) showCommand({ name: key, args: [name], from: state.cwd, events: [], text: '' });
  settle(
    { ok: true, code: state.code, raw: key, name: key, args: [name], out: '', err: '', read: [] },
    false,
  );
}

/** The editor sends "^O" with the text when it saves, and "^X" when it closes. */
function closeEditor(raw: string) {
  const { name, program } = state.editor;
  const [key, ...rest] = raw.split('\n');
  if (key === '^O' || key === '^OX') {
    const text = rest.join('\n').replace(/\n*$/, '\n');
    const problem = state.editor.finish ? undefined : saveFile(text);
    print(
      `${program === 'nano' ? 'nano' : 'vim'}: ${problem ? `could not save ${escapeHtml(name)}: ${escapeHtml(problem)}` : `saved <b>${escapeHtml(name)}</b>, ${text.split('\n').length - 1} lines`}`,
      'o',
    );
    state.editor.text = text;
    state.editor.saved = !problem;
  } else if (key !== '^X') return;
  if (key === '^O') return;
  if (state.editor.finish) return goOn();
  const { saved } = state.editor;
  if (!replaying && saved)
    showCommand({ name: program, args: [name], from: state.cwd, events: [], text: '' });
  state.editor = null;
  const attempt = { ok: true, code: 0, raw: program, name: program, args: [name] };
  settle({ ...attempt, out: '', err: '', read: [], saved: saved ? name : undefined }, true);
}
/** Puts the text in the file. Gives back what went wrong, if something did. */
function saveFile(text: string): string | undefined {
  const { path, name } = state.editor;
  const real = path || state.newName;
  if (name === 'crontab') {
    try {
      installCron(text);
    } catch (wrong) {
      if (!(wrong instanceof Problem)) throw wrong;
      return wrong.message;
    }
    return;
  }
  if (!real) return 'it has no name yet';
  const me = state.user;
  state.user = state.editor.as || me;
  const problem = write(real, text === '\n' ? '' : text);
  state.user = me;
  return problem;
}
/** Git opened the editor, and waited. Now it goes on with what was written. */
function goOn() {
  const { text, finish: then, line } = state.editor;
  state.editor = null;
  let [out, err, html] = ['', '', ''];
  const screen: Io = {
    in: null,
    screen: true,
    out: (more, colored) => {
      out += more;
      html += colored ?? escapeHtml(more);
    },
    err: (more) => {
      err += more;
      html += escapeHtml(more);
    },
  };
  state.code = 0;
  try {
    then(text, screen);
  } catch (problem) {
    if (!(problem instanceof Problem)) throw problem;
    screen.err(problem.message + '\n');
    state.code = problem.code;
  }
  if (html.trim()) output(html.replace(/\n+$/, ''));
  if (state.code) help(err, line.name);
  // Git can ask for more than one message.
  if (state.editor) return void (state.editor.line = line);
  if (!replaying) draw(line, out, line.raw);
  settle({ ...line, ok: !state.code, code: state.code, out, err, read: [] }, true);
}

/* ---------- what the screen needs ---------- */

export const promptText = () => {
  if (state.running) return '';
  const path = show(state.cwd);
  const home = state.vars.HOME;
  const where =
    path === home ? '~' : path.startsWith(home + '/') ? '~' + path.slice(home.length) : path;
  return `${state.user}@${state.machine}:${where}$`;
};
export const prompt = () => {
  const text = promptText();
  const at = text.indexOf(':') + 1;
  if (state.running) return `<span class="h">${escapeHtml(state.running.label)}</span>`;
  // Phones hide the first part. On another computer it has to stay, because it says where you are.
  if (state.trips?.length) return escapeHtml(text);
  return `<span class="h">${escapeHtml(text.slice(0, at))}</span>${escapeHtml(text.slice(at))}`;
};
/** Files in this folder, as buttons. */
export const visibleFiles = () => {
  if (state.running) return state.running.label === 'top' ? ['q'] : ['^C', '^Z'];
  return Object.keys(look('.').node?.d || {})
    .filter((name) => name[0] !== '.' && !state.chips.includes(name) && state.known?.includes(name))
    .slice(0, 8);
};
/** The Tab key: finishes a name, or as much of it as is certain. */
export function complete(line: string): string | null {
  const word = line.match(/[^\s"'|;&<>]*$/)![0];
  if (!word) return null;
  const first = !line.slice(0, -word.length).trim();
  let names: string[];
  if (first && !word.includes('/'))
    names = Object.keys(tools).filter((name) => name.startsWith(word) && /^[a-z]/.test(name));
  else {
    const home = /^~\//.test(word);
    const path = home ? state.vars.HOME + word.slice(1) : word;
    names = glob(path.replace(/[*?[\]]/g, '\\$&') + '*')
      .map((name) => (look(name).node?.d ? name + '/' : name))
      .map((name) => (home ? '~' + name.slice(state.vars.HOME.length) : name));
    if (/^\.\//.test(word))
      names = names.map((name) => (name.startsWith('./') ? name : './' + name));
  }
  if (!names.length) return line;
  let same = names[0];
  for (const name of names) while (!name.startsWith(same)) same = same.slice(0, -1);
  if (same.length < word.length) return line;
  return (
    line.slice(0, line.length - word.length) +
    same +
    (names.length === 1 && !same.endsWith('/') ? ' ' : '')
  );
}
