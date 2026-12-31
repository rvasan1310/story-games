/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'git init': [
    'git init',
    'Starts keeping the history of the folder that you are in.',
    'You begin a new project, and want to be able to go back later.',
  ],
  'git status': [
    'git status',
    'Shows which files changed, and which are ready to be saved.',
    'You do not remember what you were doing. It is always safe to type.',
  ],
  'git add': [
    'git add index.html',
    'Puts index.html into the next save. A dot instead of a name takes everything.',
    'You changed five files, and only two of them belong together.',
  ],
  'git commit': [
    'git commit -m "Fix the menu"',
    'Saves what you added, with a note.',
    'Something works. Save it before you break it again.',
  ],
  'git diff': [
    'git diff',
    'Shows the lines that you changed and have not added yet. A minus is old, a plus is new.',
    'It worked an hour ago, and you want to know what you did.',
  ],
  'git log --oneline': [
    'git log --oneline',
    'Lists every save, one on each line, with the newest first.',
    'You want to find the day when something changed.',
  ],
  'git show': [
    'git show a1b2c3d',
    'Opens that one save: who, when, and which lines.',
    'You found a suspicious line in the log, and want to look inside.',
  ],
  'git restore': [
    'git restore index.html',
    'Throws away your changes in index.html, and brings back the saved one. This cannot be undone.',
    'Your idea did not work, and you want a clean start.',
  ],
  'git branch': [
    'git branch',
    'Lists your branches, with a star next to the one you are on.',
    'You forgot which version you are working on.',
  ],
  'git switch -c': [
    'git switch -c new-menu',
    'Makes a branch called new-menu, and moves you to it.',
    'You want to try something, without touching the version that works.',
  ],
  'git switch': [
    'git switch main',
    'Moves you back to the branch main. Your files change with it.',
    'Somebody needs a quick fix in the real version.',
  ],
  'git merge': [
    'git merge new-menu',
    'Brings the work from new-menu into the branch that you are on.',
    'Your experiment worked, and it should become part of the project.',
  ],
  conflict: [
    '',
    'You wrote "Open at 9", and a friend wrote "Open at 10", in the same line. Git asks you to choose.',
    'It happens when people work on the same file. It is normal, and nothing is broken.',
  ],
  'git revert': [
    'git revert a1b2c3d',
    'Makes a new save that undoes that old one. The history stays.',
    'A bad change is already online, and other people have it too.',
  ],
};
