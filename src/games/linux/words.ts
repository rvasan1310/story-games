/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  terminal: [
    'A window where you type what the computer should do, instead of clicking.',
    'Most servers have no screen and no mouse. This is the only way to talk to them.',
    'Click a folder to open it, or type:\ncd photos',
    '',
  ],
  command: [
    'One order for the computer. The first word says what to do, and the rest says what to do it with.',
    'If you can read one command, you can read them all. They are built in the same way.',
    'cat  note.txt\nwhat  with what',
    '',
  ],
  option: [
    'A dash with a letter that changes how a command works. People also call it a flag.',
    'You do not need to learn a new command for every small difference.',
    'ls     normal files\nls -a  hidden files, too',
    '',
  ],
  directory: [
    'Another word for a folder. That is where the d in cd comes from: change directory.',
    'Every file lives in one, and commands look in the one where you are now.',
    'The error "No such file or directory" only means: no file or folder with that name is here.',
    '',
  ],
  permission: [
    'What somebody is allowed to do with a file: read it, change it, or run it.',
    'It stops people and programs from touching what is not theirs.',
    'You can read the menu in a restaurant. You cannot write in it.',
    '',
  ],
  // Chapter 2
  user: [
    'An account on the computer. Many people can use the same computer at the same time.',
    'Every file and every program belongs to one. That is how the computer knows what is allowed.',
    'A program such as a web server often has a user of its own, too.',
    '',
  ],
  process: [
    'A program that is running right now. Each one has a number, the PID.',
    'When a computer is slow or stuck, one of them is usually the reason.',
    'A recipe in a book is a program. Somebody cooking it is a process.',
    '',
  ],
  signal: [
    'A short message to a program, such as "please stop". The command kill sends one.',
    'A normal kill lets the program tidy up first. kill -9 does not, so it is the last thing to try.',
    'kill 311     please stop\nkill -9 311  stop now',
    '',
  ],
  // Chapter 3
  log: [
    'A file where a program writes down what happens, line by line. The newest line is at the end.',
    'When something breaks at night, the log is the only one who saw it.',
    '03:01  backup started\n03:04  disk is full\n03:04  backup failed',
    '',
  ],
  wildcard: [
    'The star. It stands for any letters, or none at all.',
    'You can find files when you only know a part of the name.',
    '*.txt   notes.txt, a.txt\n*215*   day215.a, .day215.c',
    '',
  ],
  pipeline: [
    'Small commands in a row. Each one works on what the last one gave it.',
    'Linux has few big tools and many small ones. This is how they do big things together.',
    'cat crew.log | grep VALE | wc -l\nread it, keep some, count them',
    '',
  ],
  // Chapter 4
  owner: [
    'The user that a file belongs to. The owner decides who may do what with it.',
    '"Permission denied" very often means that the file belongs to somebody else.',
    '-rw-r--r-- orin sweep.txt\nThe owner is orin.',
    '',
  ],
  path: [
    'The way to a file, folder by folder, with a / in between.',
    'With a path, you can use a file without going there first.',
    '~/cryo_bay/pod_4\nhome, then cryo_bay, then pod_4',
    '',
  ],
  // Chapter 5
  output: [
    'What a command prints. Normally it goes to your screen.',
    'You can send it into a file instead, and keep it.',
    'date            on the screen\ndate > now.txt  into a file',
    '',
  ],
  script: [
    'A text file full of commands. Run it, and the computer does all of them, from top to bottom.',
    'Anything that you do twice, a script can do for you, also at night.',
    '#!/bin/bash\ncp photos.zip backup/\necho "Saved"',
    '',
  ],
};

/** Which words appear after which command, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    ls: ['terminal', 'command'],
    'ls -a': ['option'],
    cd: ['directory'],
    'chmod +x': ['permission'],
  },
  2: {
    who: ['user'],
    'ps aux': ['process'],
    kill: ['signal'],
  },
  3: {
    tail: ['log'],
    find: ['wildcard'],
    '|': ['pipeline'],
  },
  4: {
    'ls -l': ['owner'],
    mv: ['path'],
  },
  5: {
    echo: ['output'],
    'chmod +x': ['script'],
  },
};
