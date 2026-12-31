/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  repository: [
    'A project folder with a memory: all files, and every commit that was ever made. People say "repo".',
    'You never get only the newest version. You also get the reasons, back to the first day.',
    'museum/\n  boats.txt\n  .git/      the memory',
    '',
  ],
  remote: [
    'A copy of the project in another place, that everybody in the team can reach.',
    'It is where your work meets the work of the others. On real projects it is often GitHub or GitLab.',
    'origin  git@hub:tower/museum.git',
    '',
  ],
  // Chapter 2
  'fetch or pull': [
    'fetch only looks what is new. pull looks, and then also merges it into your branch.',
    'If you want to read first and decide later, use fetch.',
    'git pull  =  git fetch  +  git merge',
    '',
  ],
  'merge commit': [
    'A commit with two parents. It joins two lines of work.',
    'It shows that two people worked at the same time, and where that came together.',
    '*   Merge branch main\n|\\\n| * Watch the door\n* | Describe the paint\n|/',
    '',
  ],
  'merge conflict': [
    'Two people changed the same lines, and Git cannot know who is right.',
    'It happens in every team. It is not an error, it is a question.',
    '<<<<<<< HEAD\n6 boats\n=======\n7 boats\n>>>>>>> origin/main',
    '',
  ],
  // Chapter 3
  'pull request': [
    'A question to your team: please look at my branch, and take it into main if it is good. GitLab calls it a merge request.',
    'Two people see more than one, and mistakes are cheap as long as they are not in main.',
    'branch -> pull request -> review -> main',
    '',
  ],
  review: [
    'Reading somebody else’s change before it goes into main, and saying what you think.',
    'It finds mistakes, and it is also how people in a team learn from each other.',
    'gh pr review 2 --request-changes',
    '',
  ],
  // Chapter 4
  ignore: [
    'Telling Git to act as if a file is not there.',
    'Things that a program makes, or that only matter on your computer, would only be in the way of the others.',
    '*.log\nnode_modules/\n.env',
    '',
  ],
  secret: [
    'A password or a key that a program needs. It is often in a file called .env.',
    'Robots search public projects for keys all day. A key that was in a commit has to be changed, also if you delete it.',
    '.env         CAMERA_KEY=...\n.gitignore   .env',
    '',
  ],
  stash: [
    'A drawer for changes that are not finished.',
    'Something urgent comes up, and you need a clean folder right now.',
    'git stash\n...repair the sign...\ngit stash pop',
    '',
  ],
  // Chapter 5
  workflow: [
    'The order in which a team does things, the same every time.',
    'Nobody has to ask how it works, and main is always good.',
    '1. pull main\n2. new branch\n3. commit, push\n4. pull request\n5. merge, tidy up',
    '',
  ],
};

export const wordsAt: WordsAt = {
  1: {
    'Copy the shared case to your computer': ['repository'],
    'Find out where the shared copy is': ['remote'],
  },
  2: {
    'Look what is new on the hub, without changing your own files': ['fetch or pull'],
    'Draw the history': ['merge commit'],
    'Get what Bram did': ['merge conflict'],
  },
  3: {
    'Open a pull request, with a title and a few words': ['pull request'],
    "See what Wren's request (number 2) would change": ['review'],
  },
  4: {
    'Write .gitignore, so that Git leaves these alone: all .log files, the folder frames, and .env':
      ['ignore'],
    'Try to read codes.txt in an older commit': ['secret'],
    'Put your half plan away, without committing it': ['stash'],
  },
  5: {
    'Start a branch called report, from the newest main': ['workflow'],
  },
};
