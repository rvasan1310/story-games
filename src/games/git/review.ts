/** The Git review quiz. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

export const review: Review = {
  intro:
    'The clock is ticking again, and Constable Wren has started a band. She keeps the songs in Git. No hints this time.',
  reference: `Files      lyrics.txt  chords.txt
Timelines  main  slower
Saved      c3d4e5f  Change the ending
           b2c3d4e  Add a second verse
           a1b2c3d  First song`,
  check: commandCheck(['git', 'ls', 'cat']),
  questions: [
    // Chapter 1
    {
      id: 'add',
      chapter: 1,
      idea: 'git add',
      ask: 'You changed lyrics.txt. Choose it for the next save.',
      answer: 'git add lyrics.txt',
      accept: /^git (add|stage) (\.\/)?lyrics\.txt$/,
    },
    {
      id: 'commit',
      chapter: 1,
      idea: 'git commit',
      ask: 'Save what you chose, with the note: New chorus',
      answer: 'git commit -m "New chorus"',
      accept: /^git commit (-m|--message) ?=?"New chorus\.?"$/i,
    },
    {
      id: 'diff',
      chapter: 1,
      idea: 'git diff',
      ask: 'See exactly which lines you changed, before you choose anything.',
      answer: 'git diff',
      accept: /^git diff( lyrics\.txt)?$/,
    },
    {
      id: 'status',
      chapter: 1,
      idea: 'git status',
      ask: 'See which files changed, and which are ready to save.',
      answer: 'git status',
      accept: /^git status( -s| --short)?$/,
    },
    {
      id: 'init',
      chapter: 1,
      idea: 'git init',
      ask: 'Start recording a new folder.',
      answer: 'git init',
      accept: /^git init( -b \w+)?( \.)?$/,
    },
    // Chapter 2
    {
      id: 'restore',
      chapter: 2,
      idea: 'git restore',
      ask: 'You ruined chords.txt and have not saved it. Bring it back to how it was.',
      answer: 'git restore chords.txt',
      accept: /^git (restore|checkout( --| HEAD( --)?)?) (\.\/)?chords\.txt$/,
    },
    {
      id: 'log',
      chapter: 2,
      idea: 'git log --oneline',
      ask: 'List every saved moment, with one line for each.',
      answer: 'git log --oneline',
      accept: /^git log (?=.*(--oneline|--pretty=oneline))[-=\w ]+$/,
    },
    {
      id: 'show',
      chapter: 2,
      idea: 'git show',
      ask: 'Open the saved moment called Add a second verse, to see what it changed.',
      answer: 'git show b2c3d4e',
      accept: /^git show (b2c3d4e|b2c3\w*|HEAD(~1?|\^))$/,
    },
    // Chapter 3
    {
      id: 'create',
      chapter: 3,
      idea: 'git switch -c',
      ask: 'Start a new timeline called louder, and move to it.',
      answer: 'git switch -c louder',
      accept: /^git (switch (-c|--create)|checkout -b) louder$/,
    },
    {
      id: 'switch',
      chapter: 3,
      idea: 'git switch',
      ask: 'You are on slower. Go back to main.',
      answer: 'git switch main',
      accept: /^git (switch|checkout) main$/,
    },
    {
      id: 'branch',
      chapter: 3,
      idea: 'git branch',
      ask: 'List the timelines, to see which one you are on.',
      answer: 'git branch',
      accept: /^git branch( -a| -v| --list)?$/,
    },
    // Chapter 4
    {
      id: 'merge',
      chapter: 4,
      idea: 'git merge',
      ask: 'You are on main. Bring the timeline called slower into it.',
      answer: 'git merge slower',
      accept: /^git merge( --no-ff| --no-edit)? slower$/,
    },
    {
      id: 'conflict',
      chapter: 4,
      idea: 'conflict',
      ask: 'When does Git stop a merge and ask you to sort out a conflict?',
      options: [
        'Whenever two timelines have different files',
        'When one timeline is older than the other',
        'When both changed the same line in different ways',
        'Every time you merge into main',
      ],
      answer: 'When both changed the same line in different ways',
      why: 'If the changes are in different places, Git puts them together by itself.',
    },
    {
      id: 'solved',
      chapter: 4,
      idea: 'git add',
      ask: 'You sorted out a conflict in chords.txt. Tell Git that this file is ready.',
      answer: 'git add chords.txt',
      accept: /^git (add|stage) ((\.\/)?chords\.txt|\.|-A)$/,
    },
    // Chapter 5
    {
      id: 'revert',
      chapter: 5,
      idea: 'git revert',
      ask: 'Undo the moment called First song, by adding its opposite.',
      answer: 'git revert a1b2c3d',
      accept: /^git revert( --no-edit)? (a1b2c3d|a1b2\w*|HEAD(~2|~~|\^\^))$/,
    },
    {
      id: 'stays',
      chapter: 5,
      idea: 'git revert',
      ask: 'You revert an old moment. What happens to it?',
      options: [
        'It stays in the history, and a new one cancels it out',
        'It disappears from the history',
        'It moves to a new timeline',
        'Everything after it is deleted',
      ],
      answer: 'It stays in the history, and a new one cancels it out',
      why: 'That is why it is safe when other people share your history. Nothing they have goes missing.',
    },
    {
      id: 'newest',
      chapter: 5,
      idea: 'git show',
      ask: 'Before you undo anything, look at what Change the ending really changed.',
      answer: 'git show c3d4e5f',
      accept: /^git show( c3d4e5f| c3d4\w*| HEAD)?$/,
    },
  ],
};
