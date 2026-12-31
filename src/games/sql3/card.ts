/** What the front page knows about Nine Hundred Umbrellas, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'sql3',
  partOf: 'sql',
  title: 'Nine Hundred Umbrellas',
  topic: 'SQL, part 3',
  pitch:
    'In a town where it always rains, everybody shares the umbrellas, and the list of them has just washed away. Build a new one, and keep it safe.',
  theme: () => 'drizzle',
  crop: '560 0 460 460',
  length: 5,
};
