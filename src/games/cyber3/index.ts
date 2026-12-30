/** The Inspector: part 3 of the cybersecurity game. */
import { say, tip } from '../../engine/print';
import { completePath, prompt, runShell, shellState, visibleFiles } from '../../engine/shell';
import { state } from '../../engine/state';
import type { Game, Task } from '../../types';
import { poster, scene } from './art';
import { chapters, glossary } from './chapters';
import { secretTools } from './commands';
import { drawings } from './drawings';
import { review } from './review';
import { words } from './words';

const game: Game = {
  id: 'cyber3',
  partOf: 'cyber',
  song: 'cyber',
  mode: 'line',
  title: 'The Inspector',
  topic: 'Cybersecurity, part 3',
  pitch:
    'An inspector has one week to decide if the zoo is safe. Keep a secret, find the weak spots, and prove it.',
  blurb:
    'Lock up secrets, catch a forged message, and face the inspector. It follows the five areas of the Security+ exam.',
  meter: 'Coffee',
  sheetTitle: 'Security you can prove',
  counted: 'ideas learned',
  theme: () => 'ledger',
  realNote:
    'These are real tools: GnuPG, OpenSSL, Nmap, ufw and Splunk. The game knows a small part of each one. Only scan networks where you have permission.',
  outOfMeter: [
    'Out of coffee',
    'You fall asleep with your chin on the keyboard. When you wake up, Ms Crane has gone, and there is a note in very small letters: "Unattended computer. Minus ten."',
  ],
  lowMeter: 'You are running out of coffee.',
  shareQuestion: 'Two messages, and one is a forgery. Could you tell which?',
  glossary,
  concepts: [
    'CIA triad',
    'encryption',
    'symmetric, asymmetric',
    'public key',
    'private key',
    'digital signature',
    'certificate',
    'openssl x509',
    'CVE, CVSS',
    'segmentation',
    'least privilege',
    'SIEM',
    'incident response',
    'risk register',
    'SLE, ARO, ALE',
    'security policy',
  ],
  review,
  chapters,
  poster,
  crop: '560 0 460 460',
  wideCrop: '430 0 660 460',
  scene,
  words,
  forget: { 1: ['called', 'trap'], 2: ['fish'] },
  newState: (c) => {
    const start = shellState({ d: { [c.cwd[0]]: c.files() } }, c.cwd, 'larkspur');
    return {
      ...start,
      checked: {},
      /** The network of this chapter, and the firewall in the middle of it. */
      net: c.net?.(),
      rules: [],
      /** A file on the desk, or undefined. */
      here: (name: string) => start.root.d[c.cwd[0]].d[name],
    };
  },
  commands: secretTools,
  showsCommands: true,
  drawings,
  onForbidden: () => say('Ms Crane looks up. You take your hands off the keyboard.'),
  prompt,
  complete: completePath,
  extraChips: visibleFiles,
  currentGoal: () => [state.task?.goal || '', ''],
  showHint() {
    const task: Task = state.task;
    tip('Hint: ' + (task.hintText ? task.hintText() : `type <code>${task.hint}</code>`));
  },
  run: runShell,
};
export default game;
