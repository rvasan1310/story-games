/** The City Goes Dark: the networking game. */
import { escapeHtml } from '../../engine/dom';
import { output, print, tip } from '../../engine/print';
import { fail, tokens } from '../../engine/shell';
import { passTask, spendTurn } from '../../engine/story';
import type { Game, Task } from '../../types';
import { replaying, state } from '../../engine/state';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { review } from './review';
import { commands, hosts, isIP } from './commands';
import { showCommand } from '../../engine/show';
import { drawings } from './drawings';
import { words, wordsAt } from './words';

const prompt = () => `<span class="h">${hosts[state.host].u}@${state.host}:</span>~$`;
const FREE = ['help', 'clear', 'history', 'echo'];

/** Writing to a file. The only one that matters tonight is /etc/resolv.conf. */
function writeFile(command: string, path: string, text: string) {
  if (command !== 'echo' || path !== '/etc/resolv.conf')
    fail(
      `${path}: Permission denied`,
      'The only file worth changing tonight is <code>/etc/resolv.conf</code>.',
    );
  const server = text.match(/^nameserver\s+(\S+)$/)?.[1];
  if (!server || !isIP(server))
    fail(
      'that line would break the file, so you stop yourself',
      'It has to read exactly: <code>nameserver 10.0.0.53</code>',
    );
  if (state.host !== 'desk') fail(`${path}: Permission denied`, 'Do that on your own computer.');
  if (state.chapter !== 4) fail(`${path}: it is fine as it is`);
  state.world.dns = server;
}

/** Splits the line, finds the command and runs it. */
function runCommand(raw: string) {
  const words: string[] = [];
  let target = '';
  const parts = tokens(raw);
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].op === '|')
      fail('pipes are not needed in this story', 'One command at a time here.');
    if (parts[i].op) {
      target = parts[++i]?.t || '';
      if (!target) fail('syntax error: no file name after the arrow');
    } else words.push(parts[i].t!);
  }
  if (words[0] === 'sudo') words.shift();
  let name = words.shift() || fail('nothing to run');
  if (name === 'tracert' || name === 'tracepath') name = 'traceroute';
  state.command = name;
  if (!Object.hasOwn(commands, name)) {
    const lower = name.toLowerCase();
    fail(
      `${name}: command not found`,
      Object.hasOwn(commands, lower)
        ? `Capital letters count. Try <code>${escapeHtml(lower)}</code>`
        : isIP(name) || /\.city$/.test(name)
          ? `That is an address. Put a command in front, like <code>ping ${escapeHtml(name)}</code>`
          : name === 'ipconfig'
            ? 'That is the Windows version. Here it is <code>ip addr</code>'
            : 'Typos cost nothing. Press Hint if you are stuck.',
    );
  }
  const printed = commands[name](words);
  let text = printed;
  if (target) {
    writeFile(name, target, text);
    text = '';
  }
  state.text = text;
  state.args = words;
  state.printed = printed;
  if (text) output(escapeHtml(text));
}

const networking: Game = {
  id: 'net',
  mode: 'line',
  title: 'The City Goes Dark',
  topic: 'Networking',
  pitch: 'It is 2 a.m., half the city is offline and a hospital is on battery. Find the break.',
  blurb: 'Trace broken connections through a sleeping city, one real network command at a time.',
  meter: 'Backup',
  sheetTitle: 'Networking you know',
  counted: 'ideas learned',
  theme: () => 'blue',
  realNote:
    'These are real Linux networking commands. Replies are shortened here, and some need admin rights on a real computer.',
  outOfMeter: [
    'Out of battery',
    'The backup power runs out. On the line, the beeping slows, and somebody starts to shout. Then the line goes dead too.',
  ],
  shareQuestion: 'Could you get a hospital back online at 2 a.m.?',
  glossary,
  concepts: ['IP address', 'gateway', '/24', 'DNS', 'port', '/etc/resolv.conf'],
  review,
  chapters,
  poster,
  crop: '590 0 460 460',
  wideCrop: '380 30 700 430',
  scene,
  words,
  wordsAt,
  drawings,
  forget: { 1: ['manual'], 4: ['reached'] },
  newState: (c) => ({ nodes: {}, host: 'desk', world: c.world() }),
  prompt,
  currentGoal: () => [state.task?.goal || '', ''],
  showHint() {
    const task: Task = state.task;
    tip(
      'Hint: ' + (task.hintText ? task.hintText() : `type <code>${escapeHtml(task.hint)}</code>`),
    );
  },
  run(input) {
    print(`${hosts[state.host].u}@${state.host}:~$ ${escapeHtml(input)}`, 'cmd');
    state.reply = null;
    state.text = '';
    try {
      runCommand(input);
    } catch (problem: any) {
      if (!problem.m) throw problem;
      state.command = '';
      output(escapeHtml(problem.m));
      if (problem.t) tip(problem.t);
      return;
    }
    if (!replaying)
      showCommand({
        name: state.command,
        args: state.args,
        from: [],
        events: [],
        text: state.printed,
      });
    if (!FREE.includes(state.command) && !spendTurn()) return;
    const task: Task = state.task;
    if (task.check()) passTask();
    else {
      const help = task.miss?.();
      if (help) tip(help);
      else if (state.command === 'ping' && String(task.hint).startsWith('ping '))
        tip(
          'Good to know, but that is not the one we need now. Read the goal again, or press Hint.',
        );
    }
  },
};
export default networking;
