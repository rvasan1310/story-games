/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What does a system administrator do?',
  what: 'They keep computers safe and working. They decide who may do what, and which programs run by themselves.',
  who: 'Everybody who looks after a server, and many people who work with the cloud.',
  after:
    'set permissions, repair a program that stopped, and let the computer do a job every night.',
  chapters: [
    'A file with passwords that everybody can read is a real way to get hacked. Checking permissions is one of the first things a security team does.',
    'When somebody new joins a team, you give them the rights for their job, and no more.',
    'A website goes down because one service has stopped. This is how you see that, read why, and start it again.',
    'Nobody sets up a hundred computers by hand. They write one script, and let it go through the list.',
    'Backups usually run in the middle of the night, on a schedule just like this one.',
  ],
};
