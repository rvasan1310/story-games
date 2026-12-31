/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What do you do when Git goes wrong?',
  what: 'Git keeps nearly everything, even what looks deleted. These commands find it, repair it, and make it tidy.',
  who: 'The person in the team that everybody asks for help. That is a good person to be.',
  after:
    'undo nearly any mistake, get lost work back, clean up your commits, and find the one that broke something.',
  chapters: [
    'A typo in a message, a file that you forgot, three commits called "wip". You repair it before anybody sees it.',
    'You did a hard reset, and a day of work is gone. It is not. You find it in the reflog and bring it back.',
    'Your branch is a week old and full of small repairs. You make it tidy before the others have to read it.',
    'It worked last month, and there are three hundred commits since then. Git finds the bad one in nine tests.',
    'A repair has to go live tonight, without the ten unfinished things around it. Pick one commit, tag it, send it.',
  ],
};
