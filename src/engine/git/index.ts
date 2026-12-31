/**
 * Git for the bash games: `git` and `gh` become commands in the terminal.
 *
 *   small.ts      the simple Git of part 1, and of the detective work in Inspector
 *   repo.ts       what Git remembers, and the files in the folder
 *   compare.ts    differences, and merging
 *   commands.ts   the commands for every day
 *   hub.ts        working with others: clone, push, pull, pull requests
 *   past.ts       builds the histories that a chapter begins with
 *   help.ts       friendly words for errors
 *   rewrite.ts    changing the past: stash, reset, rebase, cherry-pick, bisect
 *   game.ts       what every Git story shares, and drawings.ts for its pictures
 *
 * tests/unit/git-real.test.ts compares it with the real Git, line by line.
 */
import './commands';
import './hub';
import './rewrite';

export { theyPush } from './hub';
export * from './past';
export * from './repo';
