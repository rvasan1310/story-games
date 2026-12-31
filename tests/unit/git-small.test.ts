import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The game engine draws on the page, and there is no page here. Git only needs fail().
vi.mock('../../src/engine/shell', () => ({
  fail: (m: string) => {
    throw { m };
  },
}));
const { newRepo, runGit } = await import('../../src/engine/git/small');

/** A script is a list of git commands and file writes: ['write', name, text] or ['git', ...args]. */
type Script = string[][];

function playInGame(script: Script) {
  let files: Record<string, string> = {};
  const desk = {
    read: () => ({ ...files }),
    write: (next: Record<string, string>) => (files = { ...next }),
  };
  const repo = newRepo();
  const worked: boolean[] = [];
  for (const [kind, ...rest] of script) {
    if (kind === 'write') files[rest[0]] = rest[1];
    else
      try {
        // Real Git reports a merge conflict as a failure, so count it as one here too.
        worked.push(!runGit(repo, desk, rest).includes('CONFLICT'));
      } catch {
        worked.push(false);
      }
  }
  const attempt = (args: string[]) => runGit(repo, desk, args);
  return {
    files,
    worked,
    branches: attempt(['branch']),
    messages: attempt(['log', '--oneline'])
      .split('\n')
      .map((l) => l.replace(/^\w+( \(.*?\))? /, ''))
      .sort(),
  };
}

function playInRealGit(script: Script) {
  const dir = mkdtempSync(join(tmpdir(), 'git-'));
  const git = (...args: string[]) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=you',
        '-c',
        'user.email=a@b.c',
        '-c',
        'merge.conflictStyle=merge',
        '-c',
        'core.editor=true',
        '-c',
        'commit.gpgsign=false',
        ...args,
      ],
      { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    );
  git('init', '-b', 'main');
  const worked: boolean[] = [];
  for (const [kind, ...rest] of script) {
    if (kind === 'write') writeFileSync(join(dir, rest[0]), rest[1] + '\n');
    else
      try {
        git(...rest);
        worked.push(true);
      } catch {
        worked.push(false);
      }
  }
  const files = Object.fromEntries(
    readdirSync(dir)
      .filter((f) => f !== '.git')
      .map((f) => [f, readFileSync(join(dir, f), 'utf8').replace(/\n$/, '')]),
  );
  const result = {
    files,
    worked,
    branches: git('branch').replace(/\n$/, ''),
    messages: git('log', '--format=%s').trim().split('\n').sort(),
  };
  rmSync(dir, { recursive: true, force: true });
  return result;
}

const start: Script = [
  ['write', 'notes.txt', 'one\ntwo\nthree'],
  ['git', 'add', 'notes.txt'],
  ['git', 'commit', '-m', 'First'],
];
const two: Script = [
  ...start,
  ['git', 'switch', '-c', 'left'],
  ['write', 'notes.txt', 'one\nLEFT\nthree'],
  ['git', 'add', '.'],
  ['git', 'commit', '-m', 'Left'],
  ['git', 'switch', 'main'],
  ['git', 'switch', '-c', 'right'],
];

const scripts: Record<string, Script> = {
  'saving and saving again': [
    ...start,
    ['write', 'b.txt', 'hi'],
    ['git', 'add', '.'],
    ['git', 'commit', '-m', 'Second'],
    ['git', 'commit', '-m', 'Nothing'],
  ],
  'committing without adding': [
    ...start,
    ['write', 'notes.txt', 'changed'],
    ['git', 'commit', '-m', 'Oops'],
  ],
  'restoring a file': [...start, ['write', 'notes.txt', 'ruined'], ['git', 'restore', 'notes.txt']],
  'branches keep separate files': two,
  'fast-forward merge': [...two, ['git', 'switch', 'main'], ['git', 'merge', 'left']],
  'merge with different files': [
    ...two,
    ['write', 'other.txt', 'x'],
    ['git', 'add', '.'],
    ['git', 'commit', '-m', 'Right'],
    ['git', 'merge', 'left', '--no-edit'],
  ],
  'merge conflict': [
    ...two,
    ['write', 'notes.txt', 'one\nRIGHT\nthree'],
    ['git', 'add', '.'],
    ['git', 'commit', '-m', 'Right'],
    ['git', 'merge', 'left'],
  ],
  'fixing a conflict': [
    ...two,
    ['write', 'notes.txt', 'one\nRIGHT\nthree'],
    ['git', 'add', '.'],
    ['git', 'commit', '-m', 'Right'],
    ['git', 'merge', 'left'],
    ['git', 'commit', '-m', 'Too early'],
    ['write', 'notes.txt', 'one\nBOTH\nthree'],
    ['git', 'add', 'notes.txt'],
    ['git', 'commit', '-m', 'Agreed'],
  ],
  'switching with unsaved work': [
    ...two,
    ['write', 'notes.txt', 'unsaved'],
    ['git', 'switch', 'left'],
  ],
  'reverting an older commit': [
    ...start,
    ['write', 'notes.txt', 'one\ntwo'],
    ['git', 'add', '.'],
    ['git', 'commit', '-m', 'Remove a line'],
    ['write', 'b.txt', 'later'],
    ['git', 'add', '.'],
    ['git', 'commit', '-m', 'Later'],
    ['git', 'revert', 'HEAD~1'],
  ],
};

describe('our Git gives the same results as real Git', () => {
  for (const [name, script] of Object.entries(scripts))
    it(name, () => expect(playInGame(script)).toEqual(playInRealGit(script)));
});
