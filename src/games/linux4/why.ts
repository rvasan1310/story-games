/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is it like to run a server?',
  what: 'You keep a computer alive that you never see. You watch it, repair it, copy things to it, and teach it to look after itself.',
  who: 'System administrators, cloud and DevOps engineers, and everybody with a small website of their own.',
  after:
    'find out why a computer is slow or full, work on one far away, and write scripts that decide.',
  chapters: [
    'A website is slow on the busiest day of the year. These are the first commands that somebody types.',
    'You set up a new computer. Update, install, unpack, link: on the first day you do all four.',
    'Most servers in the world have no screen and no keyboard. This is how people work with them, every day.',
    'A check that used to take somebody ten minutes every morning is now a script. It only speaks when something is wrong.',
    'Something breaks at night. You find it, repair it, and make sure that it does not come back. That is the whole job, in one evening.',
  ],
};
