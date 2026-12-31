import { execFileSync } from 'node:child_process';
import { beforeEach, expect, it } from 'vitest';
import { setState } from '../../src/engine/state';
import { tokens } from '../../src/engine/shell';
import { textTools } from '../../src/games/cyber2/commands';
import { OUTGOING, signInLog, TONIGHT } from '../../src/games/cyber2/evidence';

beforeEach(() => setState({ tips: [], events: [] }));

/** Runs a line of cut, sort and uniq with our versions. */
const ours = (line: string, text: string) =>
  line.split(' | ').reduce((piped, command) => {
    const [name, ...args] = tokens(command).map((word) => word.t!);
    return textTools[name](args, piped);
  }, text);
const real = (line: string, text: string) =>
  execFileSync('sh', ['-c', line], { input: text + '\n', env: { ...process.env, LC_ALL: 'C' } })
    .toString()
    .replace(/\n$/, '');

const LINES = [
  'cut -d " " -f 4',
  'cut -d" " -f3',
  'cut -f 2 -d :',
  'cut -d , -f 2',
  'cut -d " " -f 9',
  'sort',
  'sort -r',
  'sort -n',
  'sort -n -k 4',
  'sort -nr -k 4',
  'sort -k 3',
  'sort -k 2 -r',
  'uniq',
  'uniq -c',
  'cut -d " " -f 4 | sort | uniq -c',
  'cut -d " " -f 4 | sort | uniq -c | sort -n',
  'cut -d " " -f 3 | sort | uniq -c | sort -rn',
];
const TEXTS = { signInLog: signInLog(), OUTGOING, tonight: Object.values(TONIGHT).join('\n') };

// Windows has no cut or uniq to compare with, so these are skipped there. GitHub still runs them.
const compare = it.skipIf(process.platform === 'win32');
for (const [name, text] of Object.entries(TEXTS))
  compare.each(LINES)(`${name}: %s, like real Linux`, (line) =>
    expect(ours(line, text)).toBe(real(line, text)),
  );
