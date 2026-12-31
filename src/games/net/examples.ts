/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'IP address': [
    '',
    '192.168.1.20 could be your phone at home, and 192.168.1.1 your router.',
    'You want to connect to a printer, a camera or a server.',
  ],
  'ip addr': [
    'ip addr',
    'Shows the addresses of this computer. Look for the word inet.',
    'Somebody asks "What is your IP?", or you want to know if you got one at all.',
  ],
  ping: [
    'ping example.com',
    'Sends small messages, and shows how long each answer takes. Ctrl+C stops it.',
    'A page does not load, and you want to know if the other side is there.',
  ],
  gateway: [
    '',
    'At home, the gateway is your router. Everything for the internet goes there first.',
    'You can reach the printer, and not the internet. Then look at the gateway.',
  ],
  traceroute: [
    'traceroute example.com',
    'Lists every stop between you and example.com.',
    'Something is slow or broken on the way, and you want to know where.',
  ],
  ssh: [
    'ssh sam@192.168.1.50',
    'Signs you in to that computer as sam. What you type now happens over there.',
    'The server is in another building, or in another country.',
  ],
  'ip route': [
    'ip route',
    'Shows where traffic goes. The line with "default" is your way to the internet.',
    'You have an address, but nothing outside answers.',
  ],
  '/24': [
    '',
    '192.168.1.20/24 and 192.168.1.77/24 are neighbors. 192.168.2.5 is not.',
    'Two devices are next to each other, and cannot see each other.',
  ],
  'ip addr add': [
    'sudo ip addr add 192.168.1.50/24 dev eth0',
    'Gives this computer the address 192.168.1.50. It is gone after a restart.',
    'A server needs an address right now, and nothing hands them out.',
  ],
  DNS: [
    '',
    'You type example.com, DNS answers with a number, and your browser goes there.',
    'A site works by its number, but not by its name. Then DNS is the problem.',
  ],
  nslookup: [
    'nslookup example.com',
    'Shows the address that belongs to example.com, and who told you.',
    'You want to check if a name leads to the right place.',
  ],
  '/etc/resolv.conf': [
    'cat /etc/resolv.conf',
    'Shows which DNS server this computer asks.',
    'Names lead to strange places, and you want to know who is giving the answers.',
  ],
  port: [
    '',
    'Websites use port 443, and ssh uses port 22. Same address, different doors.',
    'One service works and another does not, on the same computer.',
  ],
  'ss -tln': [
    'ss -tln',
    'Lists the ports on this computer that wait for visitors.',
    'You want to know what a server has open, before somebody else finds out.',
  ],
  ufw: [
    'sudo ufw allow 443',
    'Lets visitors in on port 443, for a website.',
    'You want to close everything, and open only what you need.',
  ],
};
