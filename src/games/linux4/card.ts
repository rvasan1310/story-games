/** What the front page knows about The Line to the Valley, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'linux4',
  partOf: 'linux',
  title: 'The Line to the Valley',
  topic: 'Linux, part 4',
  pitch:
    'Two groups of people, two hundred kilometres of mud, and one old computer in between. Keep it running until they meet.',
  theme: () => 'meadow',
  crop: '520 0 460 460',
  length: 5,
};
