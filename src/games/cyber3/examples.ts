/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'CIA triad': [
    '',
    'A bank: only you see your balance, nobody can change it, and it is there on Sunday. That is C, I and A.',
    'You want to know what a problem really broke, or what a tool protects. It is also a favorite exam question.',
  ],
  encryption: [
    '',
    'Your phone is encrypted. A thief who takes it out of your bag gets a brick, and not your photos.',
    'Something could be lost, stolen or read on the way: laptops, backups, messages.',
  ],
  'gpg -c': [
    'gpg -c diary.txt',
    'Asks for a passphrase, and makes a locked copy called diary.txt.gpg. The first file stays.',
    'You want to put a private file on a USB drive, or in the cloud.',
  ],
  'shred -u': [
    'shred -u old-passwords.txt',
    'Writes nonsense over the file, and then removes it. On newer SSD drives, traces can still be left.',
    'You delete something private. A normal delete only takes the name off the door.',
  ],
  'symmetric, asymmetric': [
    '',
    'A house key locks and opens: symmetric. A mailbox lets anybody put a letter in, and only you take it out: asymmetric.',
    'You choose how to protect something. For yourself, one key is enough. For other people, use a pair.',
  ],
  'public key': [
    '',
    'You can print it on your website. All that anybody can do with it is send you secrets, and check your signature.',
    'Somebody wants to send you something private, or you connect to GitHub or a server without a password.',
  ],
  'private key': [
    '',
    'It stays on your computer. If it leaks, make a new pair, and tell everybody.',
    'You open what was locked for you, or sign something. Nobody honest will ever ask you for it.',
  ],
  'gpg --list-keys': [
    'gpg --list-keys',
    'Lists the people whose public keys you have.',
    'You want to send somebody a secret, and need to know if you have their key.',
  ],
  'gpg -e -r': [
    'gpg -e -r ada report.txt',
    'Makes report.txt.gpg, and only Ada can open it. Even you cannot.',
    'You send something private by email, which other people could read on the way.',
  ],
  'digital signature': [
    '',
    'Your phone only installs an update if the signature of its maker fits. A changed one is refused.',
    'You need to be sure who something came from, like an update, a contract or a payment.',
  ],
  'gpg --verify': [
    'gpg --verify linux.iso.sig linux.iso',
    'Says "Good signature", or "BAD signature" if even one letter was changed.',
    'You download a program or a system, and want to know that nobody has touched it.',
  ],
  certificate: [
    '',
    "Your bank's website shows one that a known company has checked. Your browser reads it before you see the page.",
    'Your browser warns you about a site. Now you know what it did not like.',
  ],
  'openssl x509': [
    'openssl x509 -in site.crt -noout -subject -issuer -dates',
    'Shows who a certificate is for, who vouches for them, and when it ends.',
    'A website suddenly stops working for everybody. Very often, its certificate has just run out.',
  ],
  'nmap -sn': [
    'nmap -sn 192.168.1.0/24',
    'Lists every device in your home that answers: phones, the TV, the printer.',
    'You want to know who is on your own Wi-Fi, or if your list of computers is complete.',
  ],
  nmap: [
    'nmap 192.168.1.20',
    'Shows which doors of that computer are open, such as 22 for ssh or 443 for a website.',
    'You have set up a server, and want to see it the way that an attacker would.',
  ],
  'nmap -sV': [
    'nmap -sV 192.168.1.20',
    'Says not only "http", but also "Apache httpd 2.4.49".',
    'A new hole is in the news, and you need to know if you run that version.',
  ],
  'CVE, CVSS': [
    '',
    'CVE-2021-44228 is Log4Shell, with a score of 10. Everybody in the world uses the same number for it.',
    'You read a security alert, or decide which update cannot wait until Monday.',
  ],
  'apt install --only-upgrade': [
    'apt install --only-upgrade openssl',
    'Updates that one program, and leaves everything else alone. On most computers you need sudo.',
    'One program has a hole, and you do not want to change the whole server today.',
  ],
  'nc -zv': [
    'nc -zv 192.168.1.20 22',
    'Says "succeeded" or "refused", and nothing at all if a firewall is in between.',
    'Something cannot connect, and you want to know if the door is open at all.',
  ],
  segmentation: [
    '',
    'Guests in a café get their own Wi-Fi. They cannot see the till, even if they try.',
    'You plan a network with things that you do not trust, such as cameras, guests or old machines.',
  ],
  'ufw default deny routed': [
    'ufw default deny routed',
    'Nothing gets from one network to another through this computer, until you allow it.',
    'You set up a Linux computer as the firewall between two networks.',
  ],
  'ufw route allow': [
    'ufw route allow from 10.0.1.0/24 to 10.0.2.5 port 5432',
    'Lets that network reach one database, on one port.',
    'The web servers need the database, and nobody else does.',
  ],
  'least privilege': [
    '',
    'The person who writes the newsletter can edit the newsletter, and not the salaries.',
    'You give somebody an account, a key or a role. Start with nothing, and add what they need.',
  ],
  'ufw show added': [
    'ufw show added',
    'Prints your rules the way you typed them, one per line.',
    'Somebody asks why a port is open, or you want to clean up old rules.',
  ],
  SIEM: [
    '',
    'Splunk, Microsoft Sentinel and Elastic are well-known ones. They collect logs from thousands of computers.',
    'You work in a security team. It is usually the first screen that you open.',
  ],
  'splunk search': [
    'splunk search "index=web status=500"',
    'Finds every page that failed, on all web servers at once.',
    'You know what you are looking for, but not on which computer it happened.',
  ],
  'stats count by': [
    'splunk search "index=web | stats count by status"',
    'One line for each status, and how often it happened.',
    'You have too many events to read, and want to see what is normal and what is not.',
  ],
  'stats dc': [
    'splunk search "index=web | stats dc(user) by src"',
    'How many different users came from each address. dc means distinct count.',
    'One address with forty users is a school, or a thief. Now you can ask.',
  ],
  '| where': [
    'splunk search "index=web | stats count as n by src | where n > 100"',
    'Keeps only the addresses with more than 100 visits.',
    'You turn a search into an alert, and it should only wake you for something big.',
  ],
  'incident response': [
    '',
    'A plan that says who calls whom, who may switch things off, and what gets written down.',
    'Something bad happens at 3 a.m. That is the worst time to invent a plan.',
  ],
  'risk register': [
    '',
    'A simple table: what could happen, how likely, how bad, who owns it, and what you do about it.',
    'Your boss asks what you are worried about, or an auditor asks to see the list.',
  ],
  'SLE, ARO, ALE': [
    '',
    'A stolen laptop costs 2000. You lose three a year. 2000 times 3 is 6000 a year.',
    'You want money for security, and have to show that it costs less than the problem.',
  ],
  bc: [
    'echo "2000 * 3" | bc',
    'Prints 6000. It knows + - * / and brackets.',
    'You need a quick sum in the terminal, or in a script.',
  ],
  'security policy': [
    '',
    '"All laptops must be encrypted before they leave the office." Anybody can check that.',
    'New people start, and need to know the rules, or something went wrong because nobody knew them.',
  ],
  'sha256sum -c': [
    'sha256sum -c SHA256SUMS',
    'Says OK or FAILED for every file on the list.',
    'You download Linux and check it before you install it, or keep logs as evidence.',
  ],
  'gpg --detach-sign': [
    'gpg --detach-sign release.zip',
    'Makes release.zip.sig. Everybody with your public key can check it.',
    'You publish a file, and people should be able to see that it is really from you.',
  ],
};
