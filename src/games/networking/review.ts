/** The networking review quiz. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

export const review: Review = {
  intro: 'The hospital told a school about you. Their network has opinions. No hints this time.',
  reference: `Your laptop   192.168.1.20
Gateway       192.168.1.1
Library       192.168.1.50
Account       admin
Website       school.lan`,
  check: commandCheck(
    'ip ping traceroute tracepath ssh nslookup dig host cat less ss netstat ufw ifconfig echo sudo ls hostname route'.split(
      ' ',
    ),
  ),
  questions: [
    // Chapter 1
    {
      id: 'ping',
      chapter: 1,
      idea: 'ping',
      ask: 'Check that the gateway answers.',
      answer: 'ping 192.168.1.1',
      accept: /^ping( -c ?\d+)? 192\.168\.1\.1$/,
    },
    {
      id: 'address',
      chapter: 1,
      idea: 'ip addr',
      ask: "Look up your own laptop's address.",
      answer: 'ip addr',
      accept: /^(ip a(ddr(ess)?)?( show| list)?|ifconfig|hostname -I)$/,
    },
    {
      id: 'gateway',
      chapter: 1,
      idea: 'gateway',
      ask: 'What does a gateway do?',
      options: [
        'Turns names into numbers',
        'Passes traffic out of your local network',
        'Stores the passwords of every device',
        'Makes the wifi signal stronger',
      ],
      answer: 'Passes traffic out of your local network',
      why: 'If you can reach your neighbours but nothing further away, check the gateway first.',
    },
    {
      id: 'same',
      chapter: 1,
      idea: 'IP address',
      ask: 'Two computers on one network have the same IP address. What goes wrong?',
      options: [
        'Nothing, that is normal',
        'They swap files with each other',
        'Both become twice as slow',
        'Traffic for one can end up at the other',
      ],
      answer: 'Traffic for one can end up at the other',
      why: 'It is like two houses with the same street address. The post cannot know which one you mean.',
    },
    // Chapter 2
    {
      id: 'trace',
      chapter: 2,
      idea: 'traceroute',
      ask: 'You cannot reach 10.4.0.9. Show every stop on the way there.',
      answer: 'traceroute 10.4.0.9',
      accept: /^(traceroute|tracepath)( -n)? 10\.4\.0\.9$/,
    },
    {
      id: 'ssh',
      chapter: 2,
      idea: 'ssh',
      ask: 'Sign in to the library computer from your laptop.',
      answer: 'ssh admin@192.168.1.50',
      accept: /^ssh (admin@192\.168\.1\.50|-l admin 192\.168\.1\.50|192\.168\.1\.50 -l admin)$/,
    },
    {
      id: 'route',
      chapter: 2,
      idea: 'ip route',
      ask: 'Show which way your traffic goes.',
      answer: 'ip route',
      accept: /^(ip r(oute)?( show| list)?|route( -n)?)$/,
    },
    // Chapter 3
    {
      id: 'street',
      chapter: 3,
      idea: '/24',
      ask: 'Your address is 192.168.1.20/24. Which device is on the same street?',
      options: ['192.168.2.20', '10.168.1.20', '192.168.1.77', '192.186.1.21'],
      answer: '192.168.1.77',
      why: 'With /24, the first three numbers have to match. Look closely at the last option: 186 is not 168.',
    },
    {
      id: 'give',
      chapter: 3,
      idea: 'ip addr add',
      ask: 'Give the network card eth0 the address 192.168.1.30/24.',
      answer: 'ip addr add 192.168.1.30/24 dev eth0',
      accept: /^(sudo )?ip a(ddr(ess)?)? add 192\.168\.1\.30\/24 dev eth0$/,
    },
    {
      id: 'library',
      chapter: 3,
      idea: 'ping',
      ask: 'Check that the library computer answers.',
      answer: 'ping 192.168.1.50',
      accept: /^ping( -c ?\d+)? 192\.168\.1\.50$/,
    },
    // Chapter 4
    {
      id: 'dns',
      chapter: 4,
      idea: 'DNS',
      ask: 'You can ping a server by its number, but not by its name. What is most likely broken?',
      options: ['DNS', 'The cable', 'The gateway', 'The server'],
      answer: 'DNS',
      why: 'The number works, so the road is fine. Only the phone book is wrong.',
    },
    {
      id: 'lookup',
      chapter: 4,
      idea: 'nslookup',
      ask: 'Ask DNS which number belongs to school.lan.',
      answer: 'nslookup school.lan',
      accept: /^(nslookup|dig|host) school\.lan$/,
    },
    {
      id: 'resolv',
      chapter: 4,
      idea: '/etc/resolv.conf',
      ask: 'Read the file that says which DNS server you use.',
      answer: 'cat /etc/resolv.conf',
      accept: /^(cat|less) \/etc\/resolv\.conf$/,
    },
    // Chapter 5
    {
      id: 'open',
      chapter: 5,
      idea: 'ss -tln',
      ask: 'List the ports that are open and waiting on this computer.',
      answer: 'ss -tln',
      accept: /^(sudo )?(ss|netstat) -(?=[a-z]*l)[a-z]+$/,
    },
    {
      id: 'deny',
      chapter: 5,
      idea: 'ufw',
      ask: 'Nobody uses port 8080 here any more. Close it with the firewall.',
      answer: 'ufw deny 8080',
      accept: /^(sudo )?ufw (deny|reject)( in)? 8080(\/tcp)?$/,
    },
    {
      id: 'port',
      chapter: 5,
      idea: 'port',
      ask: 'Why do you close the ports you do not use?',
      options: [
        'Open ports make the computer slower',
        'Every open port is one more way in',
        'A computer can only have ten open',
        'They use up your IP addresses',
      ],
      answer: 'Every open port is one more way in',
      why: 'If nothing needs a door, lock it. There is less to watch, and less to go wrong.',
    },
    {
      id: 'allow',
      chapter: 5,
      idea: 'ufw',
      ask: 'You sign in with SSH, which uses port 22. Let it through the firewall.',
      answer: 'ufw allow 22',
      accept: /^(sudo )?ufw allow( in)? (22(\/tcp)?|ssh|OpenSSH)$/,
    },
  ],
};
