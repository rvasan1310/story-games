/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  amend: [
    'To make something better that is already written.',
    'The last commit is replaced by a new one. That is fine as long as nobody else has the old one.',
    'before:  4f0c2aa Oli the big wheel\nafter:   91b7d3e Oil the big wheel',
    '',
  ],
  staged: [
    'Chosen for the next commit. git add puts something on the stage, and git restore --staged takes it off.',
    'You can change ten files, and still save only the two that belong together.',
    'your files -> staged -> commit',
    '',
  ],
  HEAD: [
    'The place where you are now in the history. Nearly always that is the newest commit of your branch.',
    'You can count back from it, without looking up any codes.',
    'HEAD     now\nHEAD~1   one before\nHEAD~3   three before',
    '',
  ],
  // Chapter 2
  hard: [
    'The kind of reset that changes your files too.',
    'Commits can be brought back afterwards. Changes that you never saved cannot.',
    '--soft   only the branch moves\n--hard   the branch and all files',
    '',
  ],
  reflog: [
    'The diary of HEAD. Git writes a line every time you move, on your computer only.',
    'It keeps them for about three months. So nearly nothing that you committed is really gone.',
    'a1b2c3d HEAD@{0}: reset: moving to HEAD~4\n9f8e7d6 HEAD@{1}: commit: Page 5',
    '',
  ],
  // Chapter 3
  rebase: [
    'To give your commits another base: they are made again, on top of a newer commit.',
    'The history becomes one line that is easy to read.',
    'before   main: M - C - D\n         yours: M - A - B\nafter    M - C - D - A - B',
    '',
  ],
  'golden rule': [
    'Only rewrite commits that nobody else has. That goes for amend, reset and rebase.',
    'If you rewrite what others already use, they have the old ones, you have the new ones, and nothing fits.',
    'your own branch: yes\nmain: never',
    '',
  ],
  squash: [
    'To make one commit out of several.',
    'While you work, commit as often as you like. Before the others read it, make it tidy.',
    'pick   a1b2c3d rope\nfixup  4d5e6f7 typo\nfixup  8a9b0c1 argh',
    '',
  ],
  // Chapter 4
  blame: [
    'A list that says for every line who wrote it, and when.',
    'It is not for finding somebody to be angry with. It finds the commit, and the commit says why.',
    '4f0c2aa3 (Agnes 1966-01-20) small wheel  50',
    '',
  ],
  'half and half': [
    'If you always test the one in the middle, half of what is left is gone after every test.',
    'A thousand commits need only ten tests.',
    '16 -> 8 -> 4 -> 2 -> 1',
    '',
  ],
  // Chapter 5
  'cherry-pick': [
    'To take one good thing, and leave the rest.',
    'A repair is on another branch, and you need it now, without everything else that is there.',
    'git cherry-pick 4f0c2aa',
    '',
  ],
  release: [
    'A version that is ready for other people. It gets a tag, such as v2.0.',
    'If somebody has a problem with v2.0, you can go to exactly that commit, also in three years.',
    'v1.0 -> v1.1 -> v2.0',
    '',
  ],
};

export const wordsAt: WordsAt = {
  1: {
    'Repair the message of the last commit: Oil, and not Oli': ['amend'],
    'Take cake.txt out of the next commit, and keep the file': ['staged'],
    'Take the last three commits back, but keep the work in them': ['HEAD'],
  },
  2: {
    'Throw the last commit away, with everything in it': ['hard'],
    'Show every place where you have been': ['reflog'],
  },
  3: {
    'Put your branch chime on top of main': ['rebase'],
    'Go to the branch lamp, and rebase it on main': ['golden rule'],
    'Make one commit out of the four on ropes. In the list, leave pick in the first line, and write fixup in the others':
      ['squash'],
  },
  4: {
    'See who wrote every line of gears.txt': ['blame'],
    'Start the hunt: it is bad now, and it was good at v1.0': ['half and half'],
  },
  5: {
    'Bring only the commit "Give the hour back" into main': ['cherry-pick'],
    'Put the tag v2.0 on this commit, with a message': ['release'],
  },
};
