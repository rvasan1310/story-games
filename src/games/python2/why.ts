/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is a real program?',
  what: 'One that reads something, works with it, and gives something back, even when half of what it reads is broken. It is made of small pieces that you can test.',
  who: 'Everybody who works with data: scientists, shops, newspapers, and the people behind every app.',
  after: 'write a program that reads a messy file, does not fall over, and writes a report.',
  chapters: [
    'Search boxes clean what you type in exactly this way, so that " PIZZA " finds pizza.',
    'Counting with a dictionary is how a shop knows its best product, and how a site finds the most used password.',
    'Payment, maps and weather can all fail for a second. Good apps say "try again" and do not crash.',
    'Most jobs with data start like this: open a file, take the lines apart, and add something up.',
    'This is what a junior programmer does in the first week: take a messy file, and write a small tool that turns it into a report.',
  ],
};
