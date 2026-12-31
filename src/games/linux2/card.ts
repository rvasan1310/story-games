/** What the front page knows about First Winter, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'linux2',
  partOf: 'linux',
  title: 'First Winter',
  topic: 'Linux, part 2',
  pitch:
    'Forty people, three warm domes and ninety days of snow. Decide who may do what, and keep the heater alive.',
  theme: () => 'snow',
  crop: '520 0 460 460',
  length: 5,
};
