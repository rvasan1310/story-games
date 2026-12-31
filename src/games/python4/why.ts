/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What does it mean to think like a programmer?',
  what: 'To cut a problem into steps that are so small that a computer can do them. The commands are easy. Finding the steps is the real work.',
  who: 'Everybody who writes code, and it is what most job interviews test. It also helps with cooking for ten people.',
  after:
    'build a small game, search and sort a list yourself, and write a function that calls itself.',
  chapters: [
    'Remainders are everywhere: the colour of every second line in a table, leap years, and the last digit on a credit card.',
    'A photo filter goes through every row and every column of a picture, and changes one dot at a time.',
    'Even the biggest games are one loop: read what the player does, change the world, draw it again.',
    'When you search a database with a billion names, it finds yours in about thirty looks, because it is sorted.',
    'When you delete a folder, the computer deletes everything in it, and everything in that. It is a function that calls itself.',
  ],
};
