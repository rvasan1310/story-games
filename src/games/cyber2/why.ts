/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What does a security analyst do?',
  what: 'They look at alarms all day, and work out which ones are real.',
  who: 'Security operations centers, or SOCs. For many people, it is the first job in security.',
  after: 'sort alarms, find what is unusual in a log, and write a short report.',
  chapters: [
    'Real teams get more alarms than they can read. Knowing which ones can wait is a big part of the job.',
    'A sign-in at 3 a.m. is only strange if you know what a normal night looks like.',
    'One log is a hint. Three logs that agree on the time are a story that you can prove.',
    'Stolen data has to leave through the network. That is why analysts also watch what goes out.',
    'After every incident, somebody writes down what happened, so that it does not happen twice. Clear writing is a security skill.',
  ],
};
