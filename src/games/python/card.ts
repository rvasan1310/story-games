/** What the front page knows about Pip and the Storm, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'python',
  title: 'Pip and the Storm',
  topic: 'Python',
  pitch: 'A dark lighthouse, a ferry in trouble and a robot that only understands Python.',
  theme: () => 'rust',
  showMiddle: true,
  crop: '520 0 460 460',
  poster,
  length: 5,
};
