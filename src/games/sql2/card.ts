/** What the front page knows about Eleven Minutes, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'sql2',
  partOf: 'sql',
  title: 'Eleven Minutes',
  topic: 'SQL, part 2',
  pitch:
    'A night train is eleven minutes late. Every night, for nine years, and nobody complains. Find out where the minutes go.',
  theme: () => 'timetable',
  crop: '500 0 460 460',
  length: 5,
};
