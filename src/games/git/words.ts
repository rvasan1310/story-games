/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  'version control': [
    'A program that remembers every version of your files, and who changed what.',
    'Almost every software team in the world works with one. Git is the most common.',
    'Without it:\nreport.txt\nreport-final.txt\nreport-final-REALLY.txt',
    '',
  ],
  repository: [
    'A folder that Git watches, together with its whole history. Short: repo.',
    'One project is usually one repo. That is what people share on GitHub.',
    'my-game/\n  game.py\n  .git/   <- the memory',
    '',
  ],
  'staging area': [
    'The place where you put what goes into the next save.',
    'You changed ten files, and only two belong together. You can save just those two.',
    'A suitcase on the bed. You can still take things out before you close it.',
    '',
  ],
  commit: [
    'One saved moment, with a message, a name and a time.',
    'You can always come back to it. So you can try things without fear.',
    '7bff121 Arrive at the tower',
    '',
  ],
  diff: [
    'The difference between two versions, line by line.',
    'Teams read this before they accept new code. It is called a code review.',
    '-Four eggs\n+Five eggs',
    '',
  ],
  // Chapter 2
  'commit hash': [
    'The short code of a commit. Git makes it from everything that is in it.',
    'Two people can talk about exactly the same moment, without mixing them up.',
    '"It broke in 12150fd" is better than "it broke last Tuesday".',
    '',
  ],
  author: [
    'The person who made a commit. Git writes the name down with every one.',
    'If a line is strange, you can ask the one who wrote it.',
    'commit 12150fd\nAuthor: you',
    '',
  ],
  'working copy': [
    'The files as they are on your disk now, with changes that are not saved yet.',
    'git restore throws those changes away for good. They were never in the history.',
    'Your notes on the desk, before you put them into the folder.',
    '',
  ],
  // Chapter 3
  'feature branch': [
    'A side road for one new thing, so that main keeps working.',
    'You can break everything there, and nobody notices.',
    'main\nnew-login\nfix-typo',
    '',
  ],
  checkout: [
    'Going to another branch or an older moment. All your files change to how they were there.',
    'It is the old word for git switch. You will still see git checkout in many guides.',
    'git switch main\ngit checkout main   the same',
    '',
  ],
  diverge: [
    'Two branches that both got new commits, so they are not the same any more.',
    'That is normal when two people work at the same time. Later you bring them together.',
    '      B   follow-ida\nA <\n      C   follow-calloway',
    '',
  ],
  // Chapter 4
  'fast-forward': [
    'The easy way to bring two branches together. Nothing new was on main, so Git just moves it forward.',
    'If you see this word, there was nothing to decide.',
    'Nobody touched the book while you were away. You read on at the last page.',
    '',
  ],
  'merge conflict': [
    'Two people changed the same line, and Git does not know who is right.',
    'It looks scary, and it is only a question. A person has to answer it.',
    'You: dinner at seven.\nYour friend: dinner at eight.',
    '',
  ],
  'merge commit': [
    'A commit with two parents. It joins two branches.',
    'Afterwards you can still see which work came from where.',
    '536ba11 One night again\n  from main\n  and from follow-calloway',
    '',
  ],
  // Chapter 5
  history: [
    'All commits, from the first to the last. Nothing disappears just because it was changed later.',
    'A password that you once saved is still in there, also after you delete it. Never save one.',
    'git log --oneline\ngit show 002b271',
    '',
  ],
  'undo safely': [
    'git revert makes a new commit that does the opposite. The old one stays.',
    'Other people already have the old one. If you rewrite the past, their copies break.',
    'In a bank, nobody rubs out a wrong payment. They book it back.',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'Wake the Recorder': ['version control', 'repository'],
    'Choose notes.txt for the next save': ['staging area'],
    'Save this moment with a short note': ['commit'],
    'Find out what changed in your notes': ['diff'],
  },
  2: {
    'List every saved moment': ['commit hash'],
    'Open the moment called "Ida did not do it"': ['author'],
    'Bring back the letter as you saved it': ['working copy'],
  },
  3: {
    'Start a timeline called follow-ida': ['feature branch'],
    'Go back to main': ['checkout'],
    'Save what Calloway told you': ['diverge'],
  },
  4: {
    'Bring follow-ida into main': ['fast-forward'],
    'Bring in follow-calloway as well': ['merge conflict'],
    'Save the finished merge': ['merge commit'],
  },
  5: {
    'Open the moment called "Tidy up the notes"': ['history'],
    'Undo "Tidy up the notes"': ['undo safely'],
  },
};
