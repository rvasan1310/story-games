/** Everything the player investigates: emails, logs and scripts. All names and addresses are made up. */
import { sha256 } from '../../engine/sha256';

/** 203.0.113.x is reserved for examples, so it can never be somebody's real computer. */
export const ATTACKER = '203.0.113.77';

export const EMAILS = {
  '1.eml': `From: Priya Nair <priya@larkspurzoo.example>
Subject: Welcome!
Your badge is at the front gate. Coffee is free.
The penguin gate opened by itself last night, so please start there.`,
  '2.eml': `From: IT Support <support@larkspurz00.example>
Subject: URGENT: your account closes TODAY
All staff must confirm their password within 1 hour or lose access.
Confirm now: http://larkspurz00.example/login`,
  '3.eml': `From: Fishmonger Bros <orders@fishbros.example>
Subject: Saturday delivery
200 kg of herring, side entrance, 7 a.m. as usual.
Track it here: http://fishbros.example/orders`,
};

export const WEB_LOG = `07:02 priya   http://weather.example
07:09 marlo   http://fishbros.example/orders
07:12 vet     http://larkspurz00.example/login
07:12 vet     http://larkspurz00.example/thank-you
07:30 finch   http://news.example`;

/** Builds a sign-in log: ordinary mornings, a flood of guesses, and something odd from tank 9. */
export function signInLog(): string {
  const lines: string[] = [];
  const time = (minutes: number) =>
    `${String((minutes / 60) | 0).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  lines.push(`${time(62)} Accepted password for marlo from 10.0.8.14`);
  for (let i = 0; i < 14; i++)
    lines.push(`${time(120 + i)} Failed password for admin from ${ATTACKER}`);
  for (let i = 0; i < 26; i++)
    lines.push(`${time(150 + i)} Failed password for vet from ${ATTACKER}`);
  ['jjjjjjjj', '88888', 'pppppppppp', 'jj'].forEach((junk, i) =>
    lines.push(`${time(181 + i * 2)} Failed password for ${junk} from tank9-panel`),
  );
  lines.push(`${time(192)} Accepted password for vet from ${ATTACKER}`);
  lines.push(
    `${time(425)} Accepted password for priya from 10.0.8.2`,
    `${time(431)} Accepted password for vet from 10.0.8.9`,
    `${time(460)} Accepted password for you from 10.0.8.30`,
  );
  return lines.join('\n');
}

const GUESSES = [
  '123456',
  'password',
  'qwerty',
  'letmein',
  'dragon',
  'penguin1',
  'football',
  'iloveyou',
  'sunshine',
  'welcome1',
];
export const LEAKED = GUESSES.map((word) => `${sha256(word)}  ${word}`).join('\n');
export const STAFF_HASHES = [
  ['priya', 'marmalade-lantern-goat-forty'],
  ['marlo', 'herring over breakfast please'],
  ['vet', 'penguin1'],
  ['finch', 'sunshine'],
]
  .map(([name, password]) => `${name.padEnd(6)} ${sha256(password)}`)
  .join('\n');

export const GOOD_SCRIPT = `#!/bin/bash
# opens the feeding gates for the keepers
open_gate penguins --for keepers
open_gate otters --for keepers
close_all --at 17:45`;
export const BAD_SCRIPT = `#!/bin/bash
# opens the feeding gates for the keepers
open_gate penguins --for keepers
open_gate otters --for keepers
open_all --at 18:00`;
export const KNOWN_GOOD = `${sha256(GOOD_SCRIPT)}  gates.sh`;
