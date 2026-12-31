/** What the front page knows about Off the Map, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'net4',
  partOf: 'net',
  title: 'Off the Map',
  topic: 'Networking, part 4',
  pitch:
    'Three islands, one broken cable in the sea, and forty thousand people. For the rest of the internet, they do not exist any more.',
  theme: () => 'islands',
  crop: '430 0 460 460',
  length: 5,
};
