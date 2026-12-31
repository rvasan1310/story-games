/** What the front page knows about Wake up, Pod 7, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'linux',
  title: 'Wake up, Pod 7',
  topic: 'Linux',
  pitch: 'You wake on a dying spaceship. The only thing working is an old terminal.',
  theme: (n) => (n === 5 ? 'blue' : n ? 'teal' : 'red'),
  crop: '600 0 460 460',
  poster,
  length: 5,
};
