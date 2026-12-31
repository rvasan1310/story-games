/** What the front page knows about The Thirteenth Floor, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'net3',
  partOf: 'net',
  title: 'The Thirteenth Floor',
  topic: 'Networking, part 3',
  pitch:
    'A new tower opens on Monday. It has forty floors, and there is no thirteen. But something on the thirteenth floor is online.',
  theme: () => 'meridian',
  crop: '520 0 460 460',
  length: 5,
};
