/** What the front page knows about Something Is Loose, before anybody opens it. */
import type { Card } from '../../types';
import { poster } from './art';

export const card: Card = {
  id: 'cyber',
  title: 'Something Is Loose',
  topic: 'Cybersecurity',
  pitch:
    'First day in the security office of a zoo. A gate opened by itself at 3 a.m., and there is a penguin at your desk.',
  theme: () => 'jungle',
  showMiddle: true,
  crop: '540 0 460 460',
  poster,
  length: 5,
};
