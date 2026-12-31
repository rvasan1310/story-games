/** What the front page knows about The Inspector, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'cyber3',
  partOf: 'cyber',
  title: 'The Inspector',
  topic: 'Cybersecurity, part 3',
  pitch:
    'An inspector has one week to decide if the zoo is safe. Keep a secret, find the weak spots, and prove it.',
  theme: () => 'ledger',
  crop: '560 0 460 460',
  length: 5,
};
