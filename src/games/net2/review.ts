/** The review quiz for Ten Thousand Phones. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

export const review: Review = {
  intro:
    "Imke's brother runs a campsite in the mountains. It has wifi, in the way that a tent has walls. No hints this time.",
  reference: `Router    192.168.8.1
Tents     192.168.8.0/24
Rangers   192.168.9.0/28
Outside   eth1`,
  check: commandCheck(
    'ip ipcalc dhclient curl conntrack iptables tcpdump bridge ping cat grep wc nslookup arp sudo route'.split(
      ' ',
    ),
  ),
  questions: [
    // Chapter 1
    {
      id: 'made-up',
      chapter: 1,
      idea: '169.254',
      ask: 'A laptop has the address 169.254.80.3. What does that tell you?',
      options: [
        'It is on a secret network',
        'It asked for an address, and nobody answered',
        'Its address has been stolen',
        'It is connected and working',
      ],
      answer: 'It asked for an address, and nobody answered',
      why: 'So do not look at the laptop first. Look for the thing that should have answered: DHCP.',
    },
    {
      id: 'again',
      chapter: 1,
      idea: 'dhclient',
      ask: 'DHCP is fixed now. Make the network card eth0 ask for an address again.',
      answer: 'dhclient eth0',
      accept: /^(sudo )?dhclient( -v)? eth0$/,
    },
    {
      id: 'lease',
      chapter: 1,
      idea: 'lease',
      ask: 'A café runs out of addresses every afternoon, although only thirty people are inside. What helps most?',
      options: [
        'A longer lease, so people keep their address',
        'A faster internet connection',
        'A new password for the wifi',
        'A shorter lease, so addresses come back sooner',
      ],
      answer: 'A shorter lease, so addresses come back sooner',
      why: 'The addresses belong to people who went home hours ago.',
    },
    {
      id: 'range',
      chapter: 1,
      idea: 'dhcp-range',
      ask: 'The router is 192.168.8.1. Which range can it safely give away?',
      options: [
        '192.168.8.10 to 192.168.8.200',
        '192.168.8.1 to 192.168.8.200',
        '192.168.8.0 to 192.168.8.255',
        '192.168.9.10 to 192.168.9.200',
      ],
      answer: '192.168.8.10 to 192.168.8.200',
      why: "The second one gives away the router's own address, and the last one is on another street.",
    },
    {
      id: 'dhcp',
      chapter: 1,
      idea: 'DHCP',
      ask: 'What does DHCP do?',
      options: [
        'Turns names into addresses',
        'Checks passwords',
        'Gives devices an address when they join',
        'Blocks unknown devices',
      ],
      answer: 'Gives devices an address when they join',
      why: 'Turning names into addresses is DNS. The two are easy to mix up.',
    },
    // Chapter 2
    {
      id: 'calc',
      chapter: 2,
      idea: 'ipcalc',
      ask: "Find out where the rangers' network begins and ends, and how many devices fit.",
      answer: 'ipcalc 192.168.9.0/28',
    },
    {
      id: 'size',
      chapter: 2,
      idea: '/22 or /26',
      ask: 'You need room for 100 devices. Which is the smallest network that fits?',
      options: ['/24, with 254', '/26, with 62', '/25, with 126', '/27, with 30'],
      answer: '/25, with 126',
      why: 'A /24 works too, but more than half of it would stay empty.',
    },
    {
      id: 'last',
      chapter: 2,
      idea: 'broadcast',
      ask: 'Why can you not give 192.168.8.255 to a tent in 192.168.8.0/24?',
      options: [
        'It is reserved for the router',
        'It is the broadcast address, which means everybody',
        'The number is too high for a computer',
        'It belongs to the next network',
      ],
      answer: 'It is the broadcast address, which means everybody',
      why: 'The first address, 192.168.8.0, is taken as well. It is the name of the network.',
    },
    // Chapter 3
    {
      id: 'outside',
      chapter: 3,
      idea: 'public address',
      ask: 'Ask a website which address the rest of the world sees.',
      answer: 'curl ifconfig.me',
      accept:
        /^curl( -\w+)? (https?:\/\/)?(ifconfig\.me|icanhazip\.com|ipinfo\.io\/ip|api\.ipify\.org)\/?$/,
    },
    {
      id: 'who',
      chapter: 3,
      idea: 'conntrack -L',
      ask: 'Somebody complains about your outside port 50881. Find out which tent it was.',
      answer: 'conntrack -L | grep 50881',
      accept: /^(sudo )?conntrack -L( -n)? \| grep "?(dport=)?50881"?$/,
    },
    {
      id: 'nat',
      chapter: 3,
      idea: 'NAT',
      ask: 'Two hundred tents share one public address. How does the router know which tent an answer is for?',
      options: [
        'It sends the answer to all of them',
        'The website tells it the name of the tent',
        'It guesses, and tries again if it is wrong',
        'It remembers which port it used for each tent',
      ],
      answer: 'It remembers which port it used for each tent',
      why: 'That list is what conntrack shows you.',
    },
    {
      id: 'private',
      chapter: 3,
      idea: 'private address',
      ask: 'Which of these is a public address?',
      options: ['192.168.8.1', '10.0.0.5', '203.0.113.5', '172.16.4.4'],
      answer: '203.0.113.5',
      why: 'The private ones are 10.x, 192.168.x, and 172.16.x to 172.31.x.',
    },
    {
      id: 'rule',
      chapter: 3,
      idea: 'MASQUERADE',
      ask: "Let the tents, 192.168.8.0/24, use the router's address when they go out through eth1.",
      answer: 'iptables -t nat -A POSTROUTING -s 192.168.8.0/24 -o eth1 -j MASQUERADE',
      accept:
        /^(sudo )?iptables -t nat -A POSTROUTING (-s 192\.168\.8\.0\/24 -o eth1|-o eth1 -s 192\.168\.8\.0\/24) -j MASQUERADE$/,
    },
    // Chapter 4
    {
      id: 'listen',
      chapter: 4,
      idea: 'tcpdump',
      ask: 'Listen to the traffic, but only to DHCP, which uses port 67.',
      answer: 'tcpdump -n port 67',
      accept: /^(sudo )?tcpdump( -n| -i \w+)* (udp )?port 67( or (port )?68)?$/,
    },
    {
      id: 'four',
      chapter: 4,
      idea: 'Discover, Offer, Request, Ack',
      ask: 'You see one Discover, and then two Offers from different addresses. What is going on?',
      options: [
        'Two devices are giving out addresses',
        'The phone asked twice',
        'That is normal, there are always two',
        'The network is full',
      ],
      answer: 'Two devices are giving out addresses',
      why: 'Often it is a wifi box that somebody brought from home. Sometimes it is an attack. Find it either way.',
    },
    {
      id: 'off',
      chapter: 4,
      idea: 'ip link set',
      ask: 'The box is plugged in to port3. Switch that socket off.',
      answer: 'ip link set port3 down',
      accept: /^(sudo )?ip l(ink)? set (dev )?port3 down$/,
    },
    {
      id: 'mac',
      chapter: 4,
      idea: 'ip neigh',
      ask: 'See which hardware address belongs to each neighbor.',
      answer: 'ip neigh',
      accept: /^(ip n(eigh(bou?r)?)?( show)?|arp( -\w+)?)$/,
    },
    {
      id: 'socket',
      chapter: 4,
      idea: 'bridge fdb show',
      ask: 'You know the hardware address ends in 7e:22. Find out which socket it is behind.',
      answer: 'bridge fdb show | grep 7e:22',
      accept: /^(sudo )?bridge fdb( show)? \| grep( -i)? "?7e:22"?$/,
    },
    // Chapter 5
    {
      id: 'order',
      chapter: 5,
      idea: 'bottom to top',
      ask: 'Nothing works. In which order do you check?',
      options: [
        'Name, outside, gateway, address, cable',
        'Whatever changed color last',
        'Cable, address, gateway, outside, name',
        'Restart everything, then the cable',
      ],
      answer: 'Cable, address, gateway, outside, name',
      why: 'Each one needs the one below it. The first that fails is the problem.',
    },
    {
      id: 'gateway',
      chapter: 5,
      idea: 'ip route replace',
      ask: 'A laptop in the tents has the wrong gateway. Change it to the router.',
      answer: 'ip route replace default via 192.168.8.1',
      accept: /^(sudo )?ip r(oute)? (replace|change) default via 192\.168\.8\.1( dev eth0)?$/,
    },
    {
      id: 'street',
      chapter: 5,
      idea: 'bottom to top',
      ask: 'A till at 10.1.1.40/27 has the gateway 10.1.1.1. The network runs from .33 to .62. What is wrong?',
      options: [
        'The till needs a new cable',
        "The gateway is not on the till's own network",
        'The address is private',
        'Nothing, that is correct',
      ],
      answer: "The gateway is not on the till's own network",
      why: 'The door has to be on your own street, or you can never reach it.',
    },
  ],
};
