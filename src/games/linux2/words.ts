/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  group: [
    'A set of users who share the same rights, like everybody who works in the kitchen.',
    'You give the right once, to the group. New people only have to join it.',
    'medics: june, tess, osk',
    '',
  ],
  'octal mode': [
    'A permission written as three numbers: for you, for the group, and for everybody else.',
    'It is short, and you will meet it in every guide and every error message.',
    '640\n6  you: read 4 + write 2\n4  group: read 4\n0  others: nothing',
    '',
  ],
  // Chapter 2
  root: [
    'The user who may do everything. Every Linux computer has one.',
    'One wrong command as root can delete the whole system, so nobody works as root all day.',
    'The caretaker with the key to every door in the building.',
    '',
  ],
  'access control': [
    'All the rules about who may do what.',
    'Most leaks do not need a clever hacker. A door was open for too many people.',
    'medical.txt: medics may read\npantry.txt: the kitchen may read',
    '',
  ],
  administrator: [
    'Somebody who may change how the computer works, for example with sudo.',
    'Every use of sudo is written down with a name. That is better than one shared root password.',
    'A phone asks for your code before you install something. sudo does the same.',
    '',
  ],
  // Chapter 3
  daemon: [
    'A program that runs in the background, without a window. Linux people often say this instead of service.',
    'That is why so many names end in d, such as sshd. It is not a spelling mistake.',
    'sshd   waits for people to sign in\ncrond  starts jobs at fixed times',
    '',
  ],
  'root cause': [
    'The first thing that went wrong, and not only what you see at the end.',
    'If you only restart the program, it stops again next week.',
    'The room is cold.\nThe heater is off.\nIt could not read its settings.  <- here',
    '',
  ],
  'service account': [
    'A user that belongs to a program, and not to a person.',
    'If somebody breaks into that program, they only get what this small account may do.',
    'The heater runs as the user heater. It can read heater.conf, and not much else.',
    '',
  ],
  // Chapter 4
  shebang: [
    'The first line of a script. It begins with #! and says which program reads the rest.',
    'Without it, the computer has to guess, and sometimes it guesses wrong.',
    '#!/bin/bash\n#!/usr/bin/python3',
    '',
  ],
  argument: [
    'What you type after the name of a command or script. The script finds the first one in $1.',
    'One script can then do many jobs, and you do not need a new one for each room.',
    './warm.sh kitchen\nHere $1 is kitchen.',
    '',
  ],
  automation: [
    'Letting the computer do the boring work for you.',
    'It does not get tired and does not forget. Companies pay people for exactly this.',
    'By hand: 40 rooms, 40 commands.\nWith a loop: one line.',
    '',
  ],
  // Chapter 5
  cron: [
    'The program that looks at the clock every minute, and starts what is on your list.',
    'Backups, reports and clean-ups all over the world run like this, while people sleep.',
    '0 3 * * *   /base/backup.sh\nevery day at 03:00',
    '',
  ],
  'standard input': [
    'What goes into a command. A pipe fills it, or you do, by typing.',
    'Many commands take a dash as a file name. It means: read it from there.',
    'echo "..." | crontab -\nThe dash is what came through the pipe.',
    '',
  ],
  monitoring: [
    'Checking all the time if things still work, and telling somebody when they do not.',
    'You want to hear about a problem from your computer, and not from a customer.',
    '*/10 * * * *  /base/check.sh\nLook every ten minutes.',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'See who may do what with the files': ['group'],
    'pantry.txt: you read and write, the kitchen reads, others get nothing': ['octal mode'],
  },
  2: {
    'See who may read the manual': ['root'],
    'See which groups Osk is in': ['access control'],
    'Add Osk to the heat group, next to the groups he has': ['administrator'],
  },
  3: {
    'Ask how the heater service is doing': ['daemon'],
    'Read what the heater wrote down': ['root cause'],
    'Let the heater read its settings, but not everybody': ['service account'],
  },
  4: {
    "Read Lena's script": ['shebang'],
    'Warm up the kitchen with the script': ['argument'],
    'Warm up the lab and the bunks with one line': ['automation'],
  },
  5: {
    'See what is on the schedule': ['cron'],
    'Make the backup run every night at three': ['standard input'],
    'Keep the backup, and also run /base/check.sh every ten minutes': ['monitoring'],
  },
};
