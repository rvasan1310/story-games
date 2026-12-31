/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  ls: [
    'ls Documents',
    'Shows the names of everything in the folder Documents.',
    'You are on a computer without windows and icons, and you want to look around.',
  ],
  'ls -a': [
    'ls -a',
    'Also shows files that start with a dot, like .config.',
    'A program keeps its settings in a hidden file, and you need to find it.',
  ],
  cat: [
    'cat notes.txt',
    'Prints all of notes.txt on the screen.',
    'You want a quick look at a short file, without opening an editor.',
  ],
  cd: [
    'cd Documents',
    'Moves you into Documents. Type cd .. to go back up.',
    'Your project is in one folder, and you are standing in another.',
  ],
  grep: [
    'grep error log.txt',
    'Shows only the lines of log.txt that have "error" in them.',
    'An app crashed, and its log is ten thousand lines long.',
  ],
  'chmod +x': [
    'chmod +x backup.sh',
    'Lets backup.sh run as a program.',
    'You wrote a script, and Linux says "Permission denied" when you start it.',
  ],
  './file': [
    './backup.sh',
    'Runs backup.sh. The ./ means "from this folder".',
    'You want to start a script that you made or downloaded.',
  ],
  who: [
    'who',
    'Shows who is signed in right now, and since when.',
    'You want to restart a shared computer, and somebody may still be working on it.',
  ],
  'ps aux': [
    'ps aux',
    'Lists every program that is running, with its number.',
    'The computer is slow, and you want to know which program is to blame.',
  ],
  kill: [
    'kill 4312',
    'Asks the program with number 4312 to stop.',
    'A program hangs, and there is no window to close.',
  ],
  tail: [
    'tail -n 20 log.txt',
    'Shows the last 20 lines.',
    'Something went wrong just now. The newest lines are at the end.',
  ],
  find: [
    'find . -name "*.jpg"',
    'Finds every file that ends in .jpg, here and in all the folders below.',
    'You know that the photo is somewhere, but not where.',
  ],
  '|': [
    'ls | wc -l',
    'Sends the list from ls into wc, which counts the lines. Now you know how many files there are.',
    'One command cannot do the whole job, but two of them together can.',
  ],
  'ls -l': [
    'ls -l',
    'Shows who owns each file, how big it is, and who may open it.',
    'You get "Permission denied", and you want to know why.',
  ],
  'chmod +r': [
    'chmod +r notes.txt',
    'Lets everybody read notes.txt.',
    'A friend on the same computer cannot open a file that you want to share.',
  ],
  mv: [
    'mv draft.txt final.txt',
    'Gives the file a new name. With a folder at the end, it moves the file there.',
    'You want to tidy up, or give something a better name.',
  ],
  cp: [
    'cp settings.txt settings-old.txt',
    'Makes a copy, and keeps the first one.',
    'You are about to change an important file, and you want a way back.',
  ],
  echo: [
    'echo "Backup is done"',
    'Prints: Backup is done',
    'A script should tell you how far it is.',
  ],
  '>': [
    'ls > list.txt',
    'Saves the list in list.txt. If that file has something in it already, it is gone.',
    'You want to keep the answer of a command.',
  ],
  '>>': [
    'date >> diary.txt',
    "Adds today's date to the end of diary.txt, and keeps the rest.",
    'You are collecting lines in one file, day after day.',
  ],
};
