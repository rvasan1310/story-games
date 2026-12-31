/** What the front page knows about The Guest in 313, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'sql',
  title: 'The Guest in 313',
  topic: 'SQL',
  pitch:
    'Your first night at a grand old hotel. The bell is ringing for a room that does not exist.',
  theme: () => 'plum',
  crop: '540 0 460 460',
  poster,
  length: 5,
};
