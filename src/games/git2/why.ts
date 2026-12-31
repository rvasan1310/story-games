/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'How do people work on one project together?',
  what: 'Everybody has a full copy. You send your commits to a shared place, and get the ones from the others.',
  who: 'Every team that writes software, on GitHub, GitLab or something like it. Writers and scientists use it too.',
  after:
    'join a project on GitHub, work on a branch, ask for a review, and solve a conflict without panic.',
  chapters: [
    'Your first day in a new team. You clone the project, look at who did what, and send your first small change.',
    'Your push is rejected, because somebody was faster. This happens every day, and it takes one minute.',
    'Most teams never write in main directly. They make a branch and a pull request, and somebody else reads it.',
    'Somebody put a password in a public project. Robots find it within minutes. Now you know what to do first.',
    'Four people, three branches, and one report that has to be ready at ten. A normal morning in a team.',
  ],
};
