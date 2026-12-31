/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is Linux?',
  what: 'A system that runs computers, like Windows or macOS. You often control it by typing instead of clicking.',
  who: 'Most websites run on Linux computers, and Android phones are built on it. People in IT and security use it every day.',
  after: 'move around a computer, find files and fix small problems, just by typing.',
  chapters: [
    'A website is down, and its computer is far away. You connect to it, look at its files with these commands, and start the broken program again.',
    'A computer is suddenly very slow. You list what is running, find the program that is stuck, and stop it.',
    'An app crashed at night. You search thousands of lines in its log for the few that say why.',
    '"Permission denied" is one of the most common errors on Linux. Now you know where to look first.',
    'People put commands that they type every day into a script. After that, one word does the whole job.',
  ],
};
