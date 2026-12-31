/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'git config': [
    'git config --global user.name "Ada"',
    'Writes your name in every commit from now on.',
    'You have a new computer, or your commits have the wrong name.',
  ],
  'git clone': [
    'git clone git@github.com:ada/garden.git',
    'Makes a folder garden, with the project and its whole history.',
    'You join a project, or want to try one from GitHub.',
  ],
  'git log': [
    'git log',
    'Shows every commit with its name, time and message. q closes a long list.',
    'You are new in a project, and want to know what happened lately.',
  ],
  'git remote -v': [
    'git remote -v',
    'Shows the address for fetch, and the one for push.',
    'You do not remember where this folder came from.',
  ],
  origin: [
    'git push origin main',
    'Sends the branch main to the place called origin.',
    'You see origin in a command, and wonder what it is.',
  ],
  'git commit -am': [
    'git commit -am "Water the roses"',
    'Saves all changed files that Git knows. New files still need git add.',
    'You changed three files, and all of them belong together.',
  ],
  'git push': [
    'git push',
    'Sends your new commits to the shared project.',
    'Your work is done, and the others need it.',
  ],
  'git fetch': [
    'git fetch',
    'Gets the news from the hub. Your files stay exactly as they are.',
    'You want to look before you merge.',
  ],
  'main..origin/main': [
    'git log main..origin/main',
    'Shows the commits that are on the hub and not on your main.',
    'You fetched, and want to read what is new.',
  ],
  'git pull': [
    'git pull',
    'Brings the newest commits into your branch.',
    'It is morning, and you begin to work.',
  ],
  'git log --graph': [
    'git log --oneline --graph --all',
    'Draws every branch with lines on the left.',
    'You lost track of which branch came from where.',
  ],
  '<<<<<<<': [
    '<<<<<<< HEAD',
    'Below it are your lines, until =======. Then come theirs, until >>>>>>>.',
    'A pull or a merge says CONFLICT.',
  ],
  'git push -u': [
    'git push -u origin roses',
    'Sends the branch roses. After that, git push alone is enough.',
    'You push a new branch for the first time.',
  ],
  'gh pr create': [
    'gh pr create --title "New roses" --body "Red ones"',
    'Asks the team to look at your branch.',
    'Your branch is finished, and main is protected.',
  ],
  'gh pr view': [
    'gh pr view 12',
    'Shows request 12, with all comments.',
    'Somebody has written something about your work.',
  ],
  'gh pr diff': [
    'gh pr diff 12',
    'Shows every line that request 12 would change.',
    'Somebody asks you to look at their work.',
  ],
  'gh pr review': [
    'gh pr review 12 --approve',
    'Says that request 12 is good. --request-changes asks for something else.',
    'You have read all of it, and not only the title.',
  ],
  'gh pr merge': [
    'gh pr merge 12 --merge',
    'Brings request 12 into main on the hub.',
    'It has been approved, and all checks are green.',
  ],
  'git branch -d': [
    'git branch -d roses',
    'Takes the branch away. It refuses if work would get lost.',
    'The branch is merged, and nobody needs it any more.',
  ],
  '.gitignore': [
    'node_modules/',
    'One line in the file .gitignore. Git leaves that whole folder alone.',
    'git status shows hundreds of files that you did not write.',
  ],
  'git rm --cached': [
    'git rm --cached .env',
    'Git forgets .env, and the file stays on your computer.',
    'You committed something that should never have been there.',
  ],
  'git mv': [
    'git mv rose.txt roses.txt',
    'Renames the file, and Git still knows its history.',
    'A name does not fit any more.',
  ],
  'git stash': [
    'git stash',
    'Puts your changes away. git stash pop brings them back.',
    'Something urgent comes up while you are in the middle of a change.',
  ],
  'git branch -a': [
    'git branch -a',
    'Lists your branches, and those on the hub in front of remotes/origin.',
    'Somebody says: it is on my branch.',
  ],
};
