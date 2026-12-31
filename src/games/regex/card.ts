/** What the front page knows about The Room of Lost Letters, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'regex',
  title: 'The Room of Lost Letters',
  topic: 'Regex',
  pitch:
    'Four million letters that nobody could deliver. For forty years, somebody has been writing to a street that does not exist.',
  theme: () => 'post',
  crop: '564 30 440 400',
  poster,
  length: 5,
};
