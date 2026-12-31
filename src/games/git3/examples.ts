/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'git commit --amend': [
    'git commit --amend -m "Water the roses"',
    'Replaces the last commit by one with a better message.',
    'You see the typo one second after you press Enter.',
  ],
  'git restore --staged': [
    'git restore --staged notes.txt',
    'Takes notes.txt out of the next commit. The file does not change.',
    'You typed git add . and it took too much.',
  ],
  'git restore': [
    'git restore roses.txt',
    'Throws away your changes in roses.txt, for good.',
    'You tried something, and it was a bad idea.',
  ],
  'HEAD~2': [
    'git show HEAD~2',
    'Opens the commit that is two steps before the newest one.',
    'You need an older commit, and do not want to look up its code.',
  ],
  'git reset --soft': [
    'git reset --soft HEAD~3',
    'Takes back three commits, and keeps their work ready to save.',
    'You want one good commit instead of three small ones.',
  ],
  'git restore --source': [
    'git restore --source=HEAD~5 roses.txt',
    'Brings roses.txt back as it was five commits ago.',
    'One file was better last week. The others are fine.',
  ],
  'git reset --hard': [
    'git reset --hard HEAD~1',
    'Throws the last commit away, and its changes too.',
    'You want to go back completely, and you are sure.',
  ],
  'git reflog': [
    'git reflog',
    'Shows where you have been, with a code for every step.',
    'Something is gone, and you do not know how that happened.',
  ],
  'git switch --detach': [
    'git switch --detach 4f0c2aa',
    'Shows the whole project as it was at that commit.',
    'You want to try the version from last month.',
  ],
  'detached HEAD': [
    'HEAD detached at 4f0c2aa',
    'You are only visiting. git switch main brings you home.',
    'git status says it, and it sounds worse than it is.',
  ],
  'git branch name code': [
    'git branch rescue 4f0c2aa',
    'Puts the branch rescue on that commit, so that it stays.',
    'You found a lost commit in the reflog.',
  ],
  'git clean': [
    'git clean -n',
    'Shows what would be deleted. Then git clean -f does it.',
    'Your folder is full of files that some program made.',
  ],
  'git rebase': [
    'git rebase main',
    'Puts your commits on top of the newest main.',
    'Your branch is a few days old, and main has moved on.',
  ],
  'git push --force-with-lease': [
    'git push --force-with-lease',
    'Replaces your branch on the hub, unless somebody else pushed to it.',
    'You rebased your own branch after you had pushed it.',
  ],
  'git rebase --abort': [
    'git rebase --abort',
    'Goes back to how it was before the rebase.',
    'There are too many conflicts, or you are tired.',
  ],
  'git rebase --continue': [
    'git rebase --continue',
    'Goes on with the next commit.',
    'You repaired the conflict and added the file.',
  ],
  'git rebase -i': [
    'git rebase -i HEAD~4',
    'Opens a list with your last four commits.',
    'You want to make them tidy before others read them.',
  ],
  'git log --author': [
    'git log --author=Ada',
    'Shows only what Ada did.',
    'Somebody asks what you did this week.',
  ],
  'git log --grep': [
    'git log --grep=roses',
    'Shows commits with roses in the message.',
    'You know what it was about, but not when it was.',
  ],
  'git log -S': [
    'git log -S waterPump',
    'Shows the commits that added or removed waterPump.',
    'A piece of code is gone, and you want to know who took it out.',
  ],
  'git log -- file': [
    'git log --oneline -- roses.txt',
    'Shows the history of one file only.',
    'You want to know how this file became what it is.',
  ],
  'git blame': [
    'git blame roses.txt',
    'Shows name, date and commit in front of every line.',
    'You read a strange line, and wonder why it is there.',
  ],
  'git bisect': [
    'git bisect start HEAD v1.0',
    'Starts a search: HEAD is bad, and v1.0 was good.',
    'It worked once. Now it does not, and nobody knows since when.',
  ],
  'git bisect run': [
    'git bisect run ./test.sh',
    'Tests every step with test.sh until the bad commit is found.',
    'You have a test that fails, and no time to do it by hand.',
  ],
  'git cherry-pick': [
    'git cherry-pick 4f0c2aa',
    'Copies that commit to the branch where you are.',
    'You need one repair from another branch, right now.',
  ],
  'git revert': [
    'git revert 4f0c2aa',
    'Adds a commit that undoes 4f0c2aa. The history stays.',
    'Something bad is in main, and the others have it already.',
  ],
  'git tag -a': [
    'git tag -a v1.2 -m "Spring"',
    'Calls this commit v1.2, for good.',
    'You give a version to other people.',
  ],
  'git push origin v2.0': [
    'git push origin v1.2',
    'Sends the tag v1.2. git push --tags sends all of them.',
    'You made a tag, and nobody else can see it.',
  ],
};
