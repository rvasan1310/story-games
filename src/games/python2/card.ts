/** What the front page knows about The Keeper's Logbook, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'python2',
  partOf: 'python',
  title: "The Keeper's Logbook",
  topic: 'Python, part 2: real programs',
  pitch:
    'A wet logbook, a drawer of cards and a radio full of noise. Write programs that read, count and never fall over.',
  theme: () => 'lamplight',
  crop: '560 0 460 460',
  length: 5,
};
