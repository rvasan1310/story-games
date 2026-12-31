/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is Git?',
  what: 'A way to save every version of your work, so that you can go back, or try something without breaking it.',
  who: 'Almost every programmer. It is also how many people work on the same project without overwriting each other.',
  after: 'save your work in steps, look at old versions, and undo a mistake.',
  chapters: [
    'No more "essay_final_v2_REALLY_final". Each commit is a saved step, with a note that says what changed.',
    'Something worked yesterday, and today it does not. Git shows you exactly which lines are different.',
    'A team tries a new idea on a branch. If it does not work, the real project was never touched.',
    'Two people changed the same line. This happens in every team, and a person has to decide what stays.',
    'A bad change is already online. Reverting it is often the quickest way to repair the site.',
  ],
};
