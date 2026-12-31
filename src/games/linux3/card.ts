/** What the front page knows about The Station Under the Ice, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'linux3',
  partOf: 'linux',
  title: 'The Station Under the Ice',
  topic: 'Linux, part 3',
  pitch:
    'The snow melts, and there is a hatch in the ground. Nine people lived down there. Their computer still knows where they went.',
  theme: () => 'thaw',
  crop: '520 0 460 460',
  length: 5,
};
