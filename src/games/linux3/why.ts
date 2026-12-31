/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What can you do with text in a terminal?',
  what: 'On Linux nearly everything is a text file: settings, logs, lists. A few small tools can search, change and count all of it.',
  who: 'Developers, data people, and everybody who has to find one line in a million.',
  after: 'find anything, change a hundred files at once, and look up what you do not know.',
  chapters: [
    'A folder with four hundred downloads. With a star and three commands you sort it in a minute, and not in an evening.',
    'Nobody remembers every option, also not after twenty years. Looking it up in the manual is a normal part of the job.',
    'A shop had an attack last night. You count which address knocked most often, and block it, before the first coffee.',
    'A company gets a new name. One line changes it in two thousand files, and you check with another line that it worked.',
    'A guide says: set this variable, and add this to your PATH. Many people copy that and hope. You know what it does.',
  ],
};
