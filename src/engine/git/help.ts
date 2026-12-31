/** The kindest thing to say about an error from Git. The real ones are long, and sound angry. */
import { state } from '../state';

const says: [RegExp, string | (() => string)][] = [
  [
    /not a git repository/,
    'There is no Git in this folder. <code>cd</code> into the project first.',
  ],
  [
    /fetch first|tip of your current branch is behind/,
    'Nothing is lost. The hub has something that you do not have yet, so get that first: <code>git pull</code>',
  ],
  [
    /stale info/,
    'Somebody sent something since you last looked. <code>git fetch</code>, and look at it first.',
  ],
  [
    /divergent branches/,
    'Both sides have new commits. Git only wants to know how to join them. Once is enough: <code>git config --global pull.rebase false</code>',
  ],
  [
    /no upstream branch/,
    () =>
      `The hub does not know this branch yet. The first time it needs a name: <code>git push -u origin ${branchHere()}</code>`,
  ],
  [
    /Protected branch/,
    'Nobody may push to main here. Put your commit on a branch, and open a pull request.',
  ],
  [
    /unmerged files|needs merge/,
    'There is still a conflict. Repair the file, then <code>git add</code> it. <code>git status</code> shows which one.',
  ],
  [
    /not concluded your merge/,
    'The last merge is not finished. <code>git commit</code> finishes it.',
  ],
  [
    /did not match any file|bad source/,
    'Git does not know that name. Look with <code>git status</code> or <code>ls</code>.',
  ],
  [
    /would be overwritten/,
    'You have changes that are not saved. <code>git commit</code> them, or put them away for a moment with <code>git stash</code>.',
  ],
  [
    /not fully merged/,
    'There are commits on that branch that are nowhere else. That is why Git asks twice.',
  ],
  [
    /cannot delete branch/,
    'You are standing on it. <code>git switch</code> to another branch first.',
  ],
  [
    /invalid reference|unknown revision|bad revision/,
    'There is no branch, tag or commit with that name. <code>git branch -a</code> and <code>git log --oneline</code> show which ones there are.',
  ],
  [
    /a branch is expected/,
    'That is a commit, and not a branch. To look around there: <code>git switch --detach</code> and the code.',
  ],
  [/already exists/, 'That name is taken.'],
  [
    /unstaged changes|uncommitted changes/,
    'Commit your changes first, or put them away with <code>git stash</code>.',
  ],
  [
    /could not apply/,
    'Both sides changed the same lines. Repair the file, <code>git add</code> it, and go on. Or stop, and everything is as before: <code>--abort</code>',
  ],
  [
    /first push the current branch/,
    () => `The hub has to see the branch first: <code>git push -u origin ${branchHere()}</code>`,
  ],
  [/base branch policy/, 'Somebody else has to say yes to it first.'],
  [/is not a git command/, 'Check the spelling. <code>git help</code> shows the common ones.'],
  [
    /clean.requireForce/,
    'This deletes files for good, so Git wants to be sure. <code>-n</code> shows what would go, and <code>-f</code> does it.',
  ],
  [
    /ignored by one of your/,
    'That file is on the list in <code>.gitignore</code>, so Git leaves it alone. That is what the list is for.',
  ],
  [/dubious|Aborting commit/, 'A commit needs a message.'],
];
const branchHere = () => {
  const repo = state.root?.d && findHead();
  return repo || 'name';
};
const findHead = (): string => {
  let node = state.root;
  let found = '';
  for (const part of ['', ...state.cwd]) {
    node = part ? node?.d?.[part] : node;
    if (node?.d?.['.git']?.repo) found = node.d['.git'].repo.head;
  }
  return found;
};
export function gitHelp(err: string): string | undefined {
  const found = says.find(([pattern]) => pattern.test(err));
  return typeof found?.[1] === 'function' ? found[1]() : found?.[1];
}
