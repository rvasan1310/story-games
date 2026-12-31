import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, expect, it } from 'vitest';
import { setGame, setState } from '../../src/engine/state';
import { games } from './helpers/games';
import { changeMode, entry, letters, may } from '../../src/games/linux2/access';
import { commands } from '../../src/games/linux2/commands';
import { readJob, when } from '../../src/games/linux2/schedule';
import { runScript } from '../../src/games/linux2/script';

// Windows has no chmod or bash to compare with, so these are skipped there. GitHub still runs them.
const compare = it.skipIf(process.platform === 'win32');

compare('changes permissions like the real chmod', () => {
  const dir = mkdtempSync(join(tmpdir(), 'winter-'));
  const path = join(dir, 'file');
  writeFileSync(path, '');
  const changes =
    '640 644 600 755 0750 +x -x o-r g+w u-w a+r a-w go-rwx u=rw,g=r,o= +w +rw ug+x o=r u+x,g-r'.split(
      ' ',
    );
  for (const start of [0o666, 0o600, 0o755, 0o000, 0o421])
    for (const change of changes) {
      chmodSync(path, start);
      execFileSync('sh', ['-c', `umask 022; chmod ${change} "$0"`, path]);
      const real = execFileSync('ls', ['-l', path]).toString().slice(1, 10);
      expect(letters(changeMode(start, change)!), `${start.toString(8)} ${change}`).toBe(real);
    }
  rmSync(dir, { recursive: true });
  for (const nonsense of ['64', '888', 'x', '+q', 'z+r', '6400'])
    expect(changeMode(0o644, nonsense), nonsense).toBe(null);
});

beforeEach(() => {
  setGame(games.linux2);
  setState({
    user: 'you',
    people: { you: ['you'], osk: ['osk', 'heat'], june: ['june'] },
    groups: ['heat', 'kitchen'],
    tips: [],
    events: [],
    seen: [],
    cwd: ['base'],
    home: 'base',
    root: { d: { base: { d: {} } } },
  });
});

it('looks at one digit only: the first that fits', () => {
  const file = entry('', 0o046, 'you', 'heat');
  // The owner gets the first digit, even when everybody else is allowed more.
  expect(may('you', 4, file)).toBe(false);
  expect(may('osk', 4, file)).toBe(true);
  expect(may('osk', 2, file)).toBe(false);
  expect(may('june', 2, file)).toBe(true);
  expect(may('root', 2, file)).toBe(true);
  expect(may('root', 1, file)).toBe(false);
});

it('usermod without -a throws the other groups away, as it really does', () => {
  commands.sudo(['usermod', '-G', 'kitchen', 'osk']);
  expect(commands.groups(['osk'])).toBe('osk : osk kitchen');
  commands.sudo(['usermod', '-aG', 'heat', 'osk']);
  expect(commands.groups(['osk'])).toBe('osk : osk kitchen heat');
  expect(commands.whoami([])).toBe('you');
});

const SCRIPTS: [string, string[]][] = [
  ['#!/bin/bash\n# a comment\necho "hello $1"', ['kitchen']],
  ['echo "$2 and $1 and $3."', ['a', 'b']],
  ['for room in kitchen lab bunks; do echo "$room is warm"; done', []],
  ['for n in 1 2 3; do echo $n; echo next; done', []],
  ['for x in $1 $2; do echo "x is $x"; done', ['one', 'two']],
  ["echo 'costs $5'", []],
  ['name="Osk"\necho "hi $name"\nname=June\necho "hi ${name}"', []],
  ['echo "a   b"   c', []],
  ['for a in x y; do for b in 1 2; do echo $a$b; done; done', []],
];
compare.each(SCRIPTS)('runs like real bash: %s', (script, args) => {
  const real = execFileSync('bash', ['-c', script, 'script', ...args])
    .toString()
    .trimEnd();
  expect(runScript(script, args)).toBe(real);
});

it('reads a schedule, and explains it in words', () => {
  const words = (line: string) => {
    const job = readJob(line);
    return typeof job === 'string' ? job : when(job);
  };
  expect(words('0 3 * * * x')).toBe('at 03:00, every day');
  expect(words('0 3 * * 1 x')).toBe('at 03:00, on Monday');
  expect(words('*/10 * * * * x')).toBe('every 10 minutes');
  expect(words('10 * * * * x')).toBe('every hour, at 10 minutes past');
  expect(words('* 3 * * * x')).toBe('every minute, while the hour is 3');
  expect(words('* * * * * x')).toBe('every single minute');
  expect(words('3 0 * * * x')).toBe('at 00:03, every day');
  expect(words('0 3 * * x')).toContain('needs five fields');
  expect(words('0 25 * * * x')).toContain('an hour goes from 0 to 23');
  expect(words('0 3am * * * x')).toContain('does not know what that means');
});
