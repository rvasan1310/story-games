/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is Docker?',
  what: 'A way to pack a program into a box with everything that it needs, so that it runs the same on every computer.',
  who: 'People who build and run websites and apps. It solves an old problem: "But it works on my computer!"',
  after: 'start a program in a box, read why it stopped, and build a box of your own.',
  chapters: [
    'You want to try a database for an hour. You start it in a container, and afterwards you throw it away. Nothing is left on your computer.',
    'A team keeps a Dockerfile next to its code. Somebody new can run the whole project on the first day.',
    'When an app stops at night, "docker logs" is often the first thing that anybody types.',
    'Databases in containers keep their data in volumes. People who forget that do it only once.',
    'One file that starts the website, the database and everything else is how many developers begin their day.',
  ],
};
