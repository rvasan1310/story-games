/** What the festival's routers and switches have written down. All of it is made up. */
import { OUTSIDE } from './commands';

/** One hundred phones, and not one address left. */
export const LEASES = [...Array(100)]
  .map((_, i) => `192.168.1.${100 + i}  ${['phone', 'phone', 'watch', 'tablet'][(i * 7) % 4]}  24h`)
  .join('\n');
export const OLD_CONFIG = 'dhcp-range=192.168.1.100,192.168.1.199,24h';

/** One conversation, seen from both sides of the router. */
const talk = (inside: string, port: number, to: string, outsidePort: number) =>
  `tcp src=${inside} dst=${to} sport=${port} dport=443  src=${to} dst=${OUTSIDE} sport=443 dport=${outsidePort}`;
export const CONVERSATIONS = [
  talk('10.20.0.31', 50112, '198.51.100.9', 41007),
  talk('10.20.4.12', 49201, '198.51.100.40', 41011),
  talk('10.20.2.118', 51877, '198.51.100.9', 41015),
  talk('10.20.1.77', 51322, '192.0.2.200', 41022),
  talk('10.20.0.204', 60120, '198.51.100.71', 41029),
  talk('10.20.4.70', 40555, '198.51.100.40', 41033),
  talk('10.20.3.9', 53008, '198.51.100.9', 41036),
];
export const COMPLAINT = `From: Night desk, Ferry Tickets Ltd
Subject: Please make it stop
Since 21:14 one of your devices has asked us for the same page 40 times a second.
We only see your outside address and a port number: ${OUTSIDE}, port 41022.
Who is it?`;

export const ROGUE = '192.168.0.1';
export const ROGUE_MAC = '02:5a:33:90:0c:01';
export const PACKETS = `21:40:01 IP 10.20.0.31.50112 > 198.51.100.9.443: tcp 517
21:40:01 IP 198.51.100.9.443 > 10.20.0.31.50112: tcp 1448
21:40:02 IP 0.0.0.0.68 > 255.255.255.255.67: DHCP Discover from a phone
21:40:02 IP 192.168.0.1.67 > 255.255.255.255.68: DHCP Offer 192.168.0.23, gateway 192.168.0.1
21:40:02 IP 10.20.0.1.67 > 255.255.255.255.68: DHCP Offer 10.20.1.90, gateway 10.20.0.1
21:40:03 IP 0.0.0.0.68 > 255.255.255.255.67: DHCP Request 192.168.0.23
21:40:03 IP 192.168.0.1.67 > 255.255.255.255.68: DHCP Ack 192.168.0.23
21:40:04 IP 10.20.2.118.51877 > 198.51.100.9.443: tcp 230
21:40:04 IP 10.20.4.12.49201 > 198.51.100.40.443: tcp 91
21:40:05 IP 192.168.0.23.50200 > 198.51.100.9.443: tcp 0, no answer
21:40:06 IP 198.51.100.40.443 > 10.20.4.12.49201: tcp 1448
21:40:06 IP 192.168.0.23.50201 > 198.51.100.9.443: tcp 0, no answer`.split('\n');

/** Which device is behind which socket of the big switch. */
export const DEVICES = [
  ['02:5a:11:08:77:01', 'port1'],
  ['02:5a:11:08:41:9e', 'port2'],
  ['02:5a:20:e1:05:33', 'port4'],
  ['02:5a:33:90:0c:01', 'port7'],
  ['02:5a:1d:77:20:c4', 'port8'],
];
