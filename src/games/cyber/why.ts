/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is cybersecurity?',
  what: 'Keeping computers, accounts and information safe from people who should not have them.',
  who: 'Security teams in companies, banks, hospitals and governments. The first habits are useful for everybody.',
  after:
    'spot a fake email, read a sign-in log, and know what to do first when something is wrong.',
  chapters: [
    'Many real attacks begin with one email. Looking at the address of the sender takes five seconds.',
    'Computers on the internet get wrong passwords from strangers all day long. The log shows who tries, and how often.',
    'Long passphrases and a second step at sign-in stop most stolen passwords from working.',
    'Security tools compare fingerprints of files all the time. If a file changed and nobody knows why, somebody looks.',
    'Real teams practice this. Stop the damage first, keep the evidence, and then repair.',
  ],
};
