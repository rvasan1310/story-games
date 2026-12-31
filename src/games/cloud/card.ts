/** What the front page knows about The Lemon Cake Incident, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'cloud',
  title: 'The Lemon Cake Incident',
  topic: 'Cloud',
  pitch:
    "Your grandmother's bakery is suddenly famous, and her website runs on a smoking laptop. Move it to the cloud.",
  theme: () => 'lemon',
  crop: '540 120 460 340',
  poster,
  length: 5,
};
