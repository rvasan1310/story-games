/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'show ip route': [
    'show ip route',
    'Shows every network that the router knows, and where it sends packets for it.',
    'Packets go the wrong way, or nowhere.',
  ],
  'ip route': [
    'ip route 10.3.0.0/16 10.0.13.2',
    'Everything for 10.3 goes to the router 10.0.13.2.',
    'A small network with one way out, which never changes.',
  ],
  'the way back': [
    '',
    'Your ping arrives, and the answer goes to a router that does not know you.',
    'You hear nothing, and one side swears that everything is fine.',
  ],
  'router ospf': [
    'router ospf',
    'Goes to the part of the settings where OSPF is set up.',
    'You have several routers, and more than one way between them.',
  ],
  'network ... area 0': [
    'network 10.0.0.0/8 area 0',
    'The router talks to others on all ports whose address begins with 10.',
    'You switch OSPF on. The area must be the same on both ends of a cable.',
  ],
  'show ip ospf neighbor': [
    'show ip ospf neighbor',
    'Shows two neighbours, both Full. They have told each other everything.',
    'A router does not learn any routes. Is anybody talking to it?',
  ],
  distance: [
    'S  [1/0]   typed in\nO  [110/20] from OSPF',
    'The router uses the first one, because 1 is lower than 110.',
    'OSPF has found a good way, and the router does not use it.',
  ],
  'AS number': [
    '',
    'Google has 15169. If you see that number in a path, your packet goes through Google.',
    'You read a path on the internet, and want to know whose networks are in it.',
  ],
  'router bgp': [
    'router bgp 64500',
    'Goes to the BGP settings. 64500 is our own number.',
    'Your network talks to an internet provider, or to two of them.',
  ],
  'neighbor ... remote-as': [
    'neighbor 192.0.2.1 remote-as 64510',
    'We talk to 192.0.2.1, and it has to be company 64510.',
    'You connect to a new provider. Both sides must have the right number.',
  ],
  'show bgp summary': [
    'show bgp summary',
    'Shows a number for a neighbour that talks, and Active for one that does not.',
    'The internet is gone. It is the first thing to look at.',
  ],
  'network 203.0.113.0/24': [
    'network 203.0.113.0/24',
    'Tells the whole world: send packets for these addresses to me.',
    'You have addresses of your own, and want them to be reachable.',
  ],
  'show ip bgp': [
    'show ip bgp',
    'Shows every network, and the row of companies on the way to it.',
    'You want to know why packets go through one provider, and not the other.',
  ],
  'the most exact way wins': [
    '203.0.113.0/24  via north\n203.0.113.0/25  via south',
    'For 203.0.113.9 both fit. The /25 wins, because it is more exact.',
    'Two routes fit the same address. This rule comes before all others.',
  ],
  IPv6: [
    '2001:db8:13:1::9',
    'One new address. There are enough to give every lamp in the world its own.',
    'Your provider gives you some, or your phone already has one.',
  ],
  '::': [
    '2001:db8:0:0:0:0:0:9\n2001:db8::9',
    'Both are the same address. The :: stands for the row of zeros.',
    'You read or write an IPv6 address. Use it only once in each.',
  ],
  'fe80::': [
    'fe80::5054:ff:fe01:a09',
    'An address that your computer made for itself, for its own cable.',
    'You see only this one, and no other: then nobody gave you a real address.',
  ],
  'ip -6': [
    'ip -6 route',
    'Shows the ways that your computer knows for IPv6.',
    'IPv4 works, and IPv6 does not. They have separate routes.',
  ],
  AAAA: [
    'dig example.com AAAA',
    'Asks DNS for the IPv6 address of example.com.',
    'You want to know if a website can be reached the new way.',
  ],
  certificate: [
    '',
    'Your browser shows a padlock. It has checked who the website is, and that the date is right.',
    'You run a website, and it should have https.',
  ],
  'openssl s_client': [
    'openssl s_client -connect example.com:443',
    'Connects like a browser, and shows the certificate of the site.',
    'A browser says that a site is not safe, and you want to know why.',
  ],
  'certbot renew': [
    'sudo certbot renew',
    'Gets a new certificate for every one that runs out soon.',
    'Best from a timer, twice a day, so that no person has to remember it.',
  ],
  'systemctl reload nginx': [
    'sudo systemctl reload nginx',
    'nginx reads its files again. Nobody who is on the site gets thrown out.',
    'You have a new certificate or new settings, and nothing has changed yet.',
  ],
  VPN: [
    '',
    'At the airport, everything goes through a tunnel to your office first. The airport sees only noise.',
    'You are away, and need something that is only inside the company.',
  ],
  'wg genkey': [
    'wg genkey > private.key\nwg pubkey < private.key',
    'Makes a secret key, and then the public key that belongs to it.',
    'You set up WireGuard on a new laptop. The secret one never leaves it.',
  ],
  'wg-quick up': [
    'sudo wg-quick up ./wg0.conf',
    'Opens the tunnel that is described in wg0.conf.',
    'You want in. With wg-quick down you close it again.',
  ],
  upstream: [
    'upstream radio {\n  server 10.1.0.21;\n  server 10.1.0.22;\n}',
    'nginx gives one visitor to .21, the next one to .22, and so on.',
    'One server is not enough, or you want a spare one.',
  ],
  'nginx -t': [
    'sudo nginx -t',
    'Reads the settings, and says "syntax is ok" or which line is wrong.',
    'Every time, before you reload. A missing ; can take a site down.',
  ],
  'load balancer': [
    '',
    'A shop has a sale. Ten servers do the work, and customers see only one address.',
    'Many visitors, or a site that may never be offline.',
  ],
};
