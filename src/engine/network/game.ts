/** What Networking part 3 and part 4 share: a terminal, and the consoles of switches and routers. */
import { escapeHtml } from '../dom';
import { bashDrawings } from '../bash/drawings';
import { bashGame } from '../bash/game';
import {
  bashState,
  complete,
  forgetNotes,
  help,
  prompt,
  runLine,
  settle,
  visibleFiles,
  type Attempt,
} from '../bash/index';
import { at as clock } from '../bash/files';
import type { Io } from '../bash/run';
import { print, output, tip } from '../print';
import { showCommand } from '../show';
import { replaying, state } from '../state';
import { consoleLine, consolePrompt, nextWords } from './console';
import { networkDrawings } from './drawings';
import { consoleHelp, networkHelp } from './help';
import { readAddress } from './addresses';
import { reach, type Device, type Lab } from './lab';
import './host';
import './services';
import './tls';

export const NOW = clock(11, 5, 21, 0);
export const net = () => state.lab as Lab;
export const dev = (name: string): Device => net().devices[name];
export const port = (device: string, name: string) => dev(device).ports[name];
/** Does a packet get from here to there, and back? */
export const works = (from: string, to: string) => {
  const address = readAddress(to);
  return !!address && reach(net(), from, address).how === 'ok';
};
/** This line was typed on a switch or a router, and it was understood. "show vlan brief" */
export const typed = (a: Attempt, ...commands: string[]) =>
  a.ok && a.name === 'console' && commands.some((one) => state.typed === one);
export const on = (device: string) => state.console?.device === device;

/** What to type to get to a device from where the player is now. The first computer is `state.home`. */
export function goTo(where: string): string[] {
  if (!where) return [];
  const { console: here, machine } = state;
  const up = here && !/^(user|exec)$/.test(here.mode) ? ['end'] : [];
  if (here?.device === where) return up;
  const leave = here ? [...up, 'exit'] : [];
  if (machine === where) return leave;
  const back = state.trips?.length ? ['exit'] : [];
  return [...leave, ...back, ...(where === state.first ? [] : [`ssh ${where}`])];
}
/** A hint that begins with the way to the right device. */
export const at = (where: string, ...codes: (string | (() => string))[]) => ({
  hintText: () =>
    [...goTo(where), ...codes.map((code) => (typeof code === 'string' ? code : code()))]
      .map((code) => `<code>${code.replace(/</g, '&lt;')}</code>`)
      .join(', then '),
});

/** The same for things that you type in the settings. */
export const inSettings = (where: string, ...codes: (string | (() => string))[]) => ({
  hintText: () => {
    const here = state.console;
    const inside = here?.device === where && !/^(user|exec)$/.test(here.mode);
    const locked = here?.device === where ? here.mode === 'user' : state.locked?.includes(where);
    if (inside) return at('', ...codes).hintText();
    return at(where, ...(locked ? ['enable'] : []), 'configure terminal', ...codes).hintText();
  },
});

/** One line on a switch or a router. */
function runConsole(raw: string) {
  const before = consolePrompt();
  print(`${escapeHtml(before)} ${escapeHtml(raw)}`, 'cmd');
  if (!raw.trim()) return;
  forgetNotes();
  state.typedLines.push(raw);
  state.now += 1;
  const { device } = state.console;
  let [out, err] = ['', ''];
  const io: Io = {
    in: null,
    screen: true,
    out: (text) => (out += text),
    err: (text) => (err += text),
  };
  const code = raw.trim() === '^C' ? 0 : consoleLine(raw, io);
  if ((out + err).trim()) output(escapeHtml((out + err).replace(/\n+$/, '')).replace(/^\n+/, ''));
  if (state.notUnderstood) tip(consoleHelp());
  else if (err) help(err, 'console');
  if (state.closing) {
    state.console = null;
    output(`Connection to ${escapeHtml(device)} closed.`);
  }
  if (!replaying && !err && state.typed)
    showCommand({
      name: `> ${state.typed}`,
      args: raw.trim().split(/\s+/),
      from: state.cwd,
      events: [],
      text: out,
    });
  settle(
    { ok: !code, code, raw: raw.trim(), name: 'console', args: [device], out, err, read: [] },
    !err && !/^(\?|exit|end|enable)/.test(raw.trim()),
  );
}

export const netGame = {
  ...bashGame,
  partOf: 'net',
  song: 'net',
  clock: 1,
  explain: networkHelp,
  drawings: { ...bashDrawings, ...networkDrawings },
  newState: (c: any) => {
    const { root, ...extra } = c.computer();
    return {
      ...bashState(root, { now: NOW, names: {}, today: '2027-11-05', ...extra }),
      first: extra.machine,
      console: null,
    };
  },
  run: (raw: string) => (state.console ? runConsole(raw) : runLine(raw)),
  prompt: () => {
    if (!state.console) return prompt();
    return escapeHtml(consolePrompt());
  },
  extraChips: () =>
    state.console ? ['?', ...(/\(/.test(consolePrompt()) ? ['end'] : ['exit'])] : visibleFiles(),
  complete(line: string): string | null {
    if (!state.console) return complete(line);
    const words = line.replace(/^\s+/, '');
    const next = nextWords(net().devices[state.console.device], state.console.mode, words)
      .map(([word]) => word)
      .filter((word) => /^[a-z]/.test(word));
    const last = words.split(/\s+/).pop()!;
    if (!last || next.length !== 1) return line;
    return line.slice(0, line.length - last.length) + next[0] + ' ';
  },
};
