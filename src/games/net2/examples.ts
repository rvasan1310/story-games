/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  DHCP: [
    '',
    'You join the wifi at a cafe, and a second later you have an address. That was DHCP.',
    'Many devices come and go, and nobody wants to type in numbers.',
  ],
  '169.254': [
    '',
    'Your laptop shows 169.254.10.3. It asked for an address, and nobody answered.',
    'The wifi looks fine, and nothing works. This number tells you why.',
  ],
  lease: [
    '',
    'A cafe lends an address for an hour. After that, somebody else can have it.',
    'A place has many visitors, and not enough addresses for all of them forever.',
  ],
  'dhcp-range': [
    'dhcp-range=192.168.1.50,192.168.1.150,12h',
    'Gives away the addresses from .50 to .150, for twelve hours each.',
    'You set up a small network with dnsmasq, and choose how many devices fit.',
  ],
  dhclient: [
    'sudo dhclient eth0',
    'Asks for an address on the network card eth0.',
    'DHCP works again, and your computer still has the old address, or none.',
  ],
  ipcalc: [
    'ipcalc 192.168.1.0/24',
    'Shows the first address, the last one, and that 254 devices fit.',
    'You are planning a network, and do not want to count by hand.',
  ],
  '/22 or /26': [
    '',
    'A /26 has room for 62 devices. A /22 has room for 1022.',
    'Ten tills need a small network. A whole school needs a big one.',
  ],
  broadcast: [
    '',
    'In 192.168.1.0/24, it is 192.168.1.255. Everybody hears what is sent there.',
    'A device wants to ask everybody at once: "Who can give me an address?"',
  ],
  'private address': [
    '',
    '192.168.1.20 is used in millions of homes at the same time. That is fine, because it stays inside.',
    'You want to know if an address is inside your network, or out on the internet.',
  ],
  'public address': [
    'curl ifconfig.me',
    'Asks a website which address it sees when you visit.',
    'Somebody outside needs to reach you, or a server has to let you in.',
  ],
  NAT: [
    '',
    'Five phones at home, one address outside. The router remembers which answer belongs to whom.',
    'Many devices have to share one connection.',
  ],
  MASQUERADE: [
    'sudo iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE',
    'Everything that leaves through eth0 gets the address of this router.',
    'You are turning a Linux computer into a router.',
  ],
  'conntrack -L': [
    'sudo conntrack -L',
    'Lists every connection that the router is remembering, with both addresses.',
    'Somebody outside complains about your address, and you need to know which device it was.',
  ],
  tcpdump: [
    'sudo tcpdump -i eth0 port 53',
    'Shows every DNS question that passes by on eth0.',
    'Two computers disagree about what was sent. This shows you.',
  ],
  'Discover, Offer, Request, Ack': [
    '',
    '"Is there an address for me?" "Take this one." "Yes, please." "It is yours."',
    'Somebody does not get an address, and you want to see at which step it stops.',
  ],
  'ip neigh': [
    'ip neigh',
    'Lists the devices nearby, with their IP address and their hardware address.',
    'You know the IP address of a strange device, and want to know which device it is.',
  ],
  'bridge fdb show': [
    'bridge fdb show',
    'Lists hardware addresses, and the socket where each of them was seen.',
    'You have found a bad device on paper, and now you need the cable.',
  ],
  'ip link set': [
    'sudo ip link set eth0 down',
    'Switches eth0 off. With up at the end, it goes on again.',
    'You want to cut off one cable, without walking to it.',
  ],
  'bottom to top': [
    '',
    'No internet? Is the cable in? Is there an address? Does the router answer? Does the outside? Do names work?',
    'Everything seems broken, and people are asking when it will work again.',
  ],
  'ip route replace': [
    'sudo ip route replace default via 192.168.1.1',
    'From now on, traffic for the internet goes to 192.168.1.1.',
    'Your computer is using the wrong router.',
  ],
};
