/** What the front page knows about Ten Thousand Phones, before anybody opens it. */
import type { Card } from '../../types';

export const card: Card = {
  id: 'net2',
  partOf: 'net',
  title: 'Ten Thousand Phones',
  topic: 'Networking, part 2',
  pitch:
    'A festival on an island, and the network keeps running out of numbers. Learn DHCP, subnets, NAT and how to listen to traffic.',
  theme: () => 'lagoon',
  crop: '540 0 460 460',
  length: 5,
};
