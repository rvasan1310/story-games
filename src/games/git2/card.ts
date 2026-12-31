/** What the front page knows about A New Boat Every Morning, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'git2',
  partOf: 'git',
  title: 'A New Boat Every Morning',
  topic: 'Git, part 2',
  pitch:
    'Somebody adds a boat to a painting in the museum, every night, behind locked doors. Four people share one case, and they all write in it.',
  theme: () => 'gallery',
  crop: '564 0 460 460',
  length: 5,
};
