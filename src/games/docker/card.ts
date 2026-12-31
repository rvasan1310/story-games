/** What the front page knows about The Elephant in the Box, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'docker',
  title: 'The Elephant in the Box',
  topic: 'Docker',
  pitch:
    'A small circus, a different computer in every town, and a tin elephant who only works on one of them.',
  theme: () => 'tent',
  crop: '540 40 440 400',
  poster,
  length: 5,
};
