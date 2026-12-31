/** What the front page knows about The City Goes Dark, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'net',
  title: 'The City Goes Dark',
  topic: 'Networking',
  pitch: 'It is 2 a.m., half the city is offline and a hospital is on battery. Find the break.',
  theme: () => 'blue',
  crop: '590 0 460 460',
  poster,
  length: 5,
};
