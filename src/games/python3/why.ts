/** Why anybody would want to learn this, for the game's page and for the end of each chapter. */
import type { Why } from '../../types';

export const why: Why = {
  title: 'What is object-oriented programming?',
  what: 'A way to keep things that belong together in one place: what something is, and what it can do. You describe it once, and then build as many as you need.',
  who: 'Almost everybody who writes bigger programs. Games, apps and websites are full of objects.',
  after: 'write a class, build objects from it, and say why that beats a pile of loose variables.',
  chapters: [
    'In a game, every enemy is an object from one class. In a shop, every order is. The programmer writes it once, and there can be a million.',
    'A bank account is an object with a balance. Only its own methods may change it, so nobody can take out more than there is.',
    'On your screen, buttons, boxes and pictures are all based on one class. Each one draws itself in its own way.',
    'A playlist has songs, and a song has an artist. Real programs are objects that hold other objects.',
    'Taxi and delivery apps do this all day: they load a list, pick the best driver for each call, and say so when there is nobody.',
  ],
};
