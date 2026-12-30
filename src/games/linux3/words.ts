/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  'home directory': [
    'Your own folder on a Linux computer. ~ is short for it.',
    'Everything that belongs to you goes here, and other people normally cannot change it.',
    '~            /home/you\n~/rescue     /home/you/rescue',
    '',
  ],
  directory: [
    'The Linux word for a folder. The two words mean exactly the same.',
    'It is where the d in mkdir and cd comes from, and most guides use this word.',
    'mkdir  make directory\ncd     change directory',
    '',
  ],
  wildcard: [
    'A sign that stands for other letters. * is any number of them, and ? is exactly one.',
    'One line does the work of a hundred clicks.',
    '*.jpg       every picture\nlog-0?.txt  log-01.txt to log-09.txt',
    '',
  ],
  // Chapter 2
  option: [
    'A small extra after a command that changes what it does. It begins with a dash. People also say flag.',
    'You do not have to remember them. The manual has the full list.',
    'ls -l -t   two options\nls -lt     the same, shorter',
    '',
  ],
  interrupt: [
    'Telling a running program to stop, with Ctrl+C.',
    'On your phone you close an app that hangs. In a terminal, this is how.',
    'ping example.com\n^C',
    '',
  ],
  'configuration file': [
    'A text file with the settings of a program. The name often ends in .conf.',
    'On a server there are no windows with buttons. You change a line in a file.',
    'mode=thaw\nspeed=2',
    '',
  ],
  // Chapter 3
  CSV: [
    'A table saved as plain text. Every line is a row, with commas between the columns.',
    'Every spreadsheet can save one, so a lot of the data you get at work looks like this.',
    'day,time,door,name\n03-18,05:12,lake,wren',
    '',
  ],
  pipeline: [
    'Several commands in a row, with | in between. Each one works on what the last one gives it.',
    'You build it one step at a time, and look at the result after every step.',
    'cut -d, -f4 doors.csv | sort | uniq -c',
    '',
  ],
  // Chapter 4
  'stream editor': [
    'A program that changes text while it flows past, without opening it in a window. That is what sed stands for.',
    'It can change the same word in a thousand files, while you drink something.',
    "sed 's/ice/water/' lake.conf",
    '',
  ],
  field: [
    'One column in a line of text. awk counts them from 1.',
    'As soon as you can take out one column, you can sort it, count it or add it up.',
    'hatch  340  -21\n$1     $2   $3',
    '',
  ],
  // Chapter 5
  'environment variable': [
    'A variable that every program can see. You make one with export.',
    'Programs find their settings there: a language, an address, a secret key. Never put the secret in the code.',
    'export LANG=en_US.UTF-8\nexport API_KEY=...',
    '',
  ],
  'standard error': [
    'The second way out of a program, only for problems. Its number is 2. The normal way out is number 1.',
    'You can save the answers and still see the errors, or the other way around.',
    'tune all > good.txt 2> bad.txt',
    '',
  ],
  'exit code': [
    'The number that a program leaves behind when it ends. 0 means that all went well.',
    'Programs cannot read an error message, but they can read a number.',
    'tune 5\necho $?\n1',
    '',
  ],
};

export const wordsAt: WordsAt = {
  1: {
    'Ask the computer which folder you are in': ['directory'],
    'In one go, make the folders ~/rescue/photos and ~/rescue/logs': ['home directory'],
    'Copy all four photos to ~/rescue/photos with one command': ['wildcard'],
  },
  2: {
    'List the folder logs, long, with the newest file first. The manual says how': ['option'],
    'Follow radio/heartbeat.log while it grows, and then stop with Ctrl+C': ['interrupt'],
    'Open pump.conf in nano, change mode=ice to mode=thaw, and save it': ['configuration file'],
  },
  3: {
    'From doors.csv, show only the names. They are in column 4, and commas are in between': ['CSV'],
    'Count how often each name is there, with the biggest number on top': ['pipeline'],
  },
  4: {
    'The diary has 54 lines, mostly soup. Show only lines 39 to 42': ['stream editor'],
    'ice.txt: show only the place and the temperature, columns 1 and 3': ['field'],
  },
  5: {
    'Listen: run /station/tools/tune 7. It needs to see your variable': ['environment variable'],
    'tune all tries every channel, and most only give errors. Hide the errors': ['standard error'],
    'Try channel 5, and then print the number that it left behind': ['exit code'],
  },
};
