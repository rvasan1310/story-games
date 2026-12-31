/** What the front page knows about The Night Shift, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'cyber2',
  partOf: 'cyber',
  title: 'The Night Shift',
  topic: 'Cybersecurity, part 2',
  pitch:
    'Four alarms are ringing at the zoo, and three of them are nothing. Read alerts and logs the way a security team does.',
  theme: () => 'owl',
  crop: '560 0 460 460',
  length: 5,
};
