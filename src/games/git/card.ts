/** What the front page knows about One Night, Twice, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'git',
  title: 'One Night, Twice',
  topic: 'Git',
  pitch:
    'A clock has stopped, its keeper is gone, and the night keeps changing. Save it before it does.',
  theme: () => 'noir',
  crop: '530 0 460 460',
  poster,
  length: 5,
};
