/** What the front page knows about The Missing Hour, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'git3',
  partOf: 'git',
  title: 'The Missing Hour',
  topic: 'Git, part 3',
  pitch:
    'The tower clock has only twenty-three hours, and nobody ever noticed. Somebody took one out, long ago, and wrote it down in Git.',
  theme: () => 'belfry',
  crop: '486 0 460 460',
  length: 5,
};
