/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  top: [
    'top',
    'Shows a live list. The program on top works the hardest.',
    'The computer is slow, and the fan is loud.',
  ],
  'ps aux': [
    'ps aux | grep firefox',
    'Shows all firefox programs, with their numbers.',
    'You need the number of a program.',
  ],
  kill: ['kill 4410', 'Asks program 4410 to stop.', 'A program hangs, and has no window to close.'],
  'kill -9': [
    'kill -9 4410',
    'Program 4410 is gone at once.',
    'You tried kill, and nothing happened.',
  ],
  'free -h': [
    'free -h',
    'Shows, for example, 2.1Gi under available.',
    'You wonder if you need more memory.',
  ],
  'df -h': [
    'df -h',
    'Shows, for example, 91% for the disk.',
    'A program says: no space left on device.',
  ],
  'du -sh': [
    'du -sh ~/Downloads',
    'Prints 14G and the name of the folder.',
    'You want to know what takes up the space.',
  ],
  'sort -h': [
    'du -sh * | sort -h',
    'Puts the biggest folder at the bottom, right above your prompt.',
    'You have sizes such as 900K, 48M and 9G.',
  ],
  '&': [
    './render.sh &',
    'Starts it, and gives you the prompt back.',
    'A job takes twenty minutes, and you have other things to do.',
  ],
  jobs: [
    'jobs',
    'Shows [1]+ Running ./render.sh &',
    'You forgot what is still running in this window.',
  ],
  'Ctrl+Z': [
    '',
    'The program stops for now, and you can type again.',
    'You want to do one quick thing, without closing the program.',
  ],
  bg: [
    'bg',
    'The paused program goes on, but behind your terminal.',
    'You forgot the & at the end.',
  ],
  nohup: [
    'nohup ./train.py &',
    'Goes on after you close the laptop, and writes to nohup.out.',
    'A job on a server takes all night.',
  ],
  'apt update': [
    'sudo apt update',
    'Fetches the list. It installs nothing.',
    'You are about to install something.',
  ],
  'apt search': [
    'apt search markdown',
    'Shows programs that have something to do with markdown.',
    'You know what you need, but not the name.',
  ],
  'apt install': [
    'sudo apt install git',
    'Puts git and everything it needs on the computer.',
    'A guide says: first install git.',
  ],
  'apt upgrade': [
    'sudo apt upgrade',
    'Every program gets its newest version.',
    'Once a week, to close security holes.',
  ],
  'apt remove': [
    'sudo apt remove telnet',
    'Takes telnet off the computer.',
    'You do not use it, and less software is safer.',
  ],
  'tar -tzf': [
    'tar -tzf backup.tar.gz',
    'Lists the files in it, and changes nothing.',
    'You want to know what will land in your folder.',
  ],
  'tar -xzf': [
    'tar -xzf node.tar.gz',
    'Unpacks it into this folder.',
    'You downloaded a program, and it ends in .tar.gz.',
  ],
  'tar -czf': [
    'tar -czf site.tar.gz website',
    'Puts the whole folder into one small file.',
    'You want to make a backup, or send many files.',
  ],
  gzip: [
    'gzip access.log',
    'Turns it into access.log.gz, often ten times smaller.',
    'Old logs take too much space.',
  ],
  'zip -r': [
    'zip -r homework.zip homework',
    'Makes a zip that everybody can open.',
    'You send a folder to somebody with Windows.',
  ],
  'ln -s': [
    'ln -s /var/www/site ~/site',
    'Now ~/site opens the folder that is far away.',
    'You always go to the same deep folder.',
  ],
  'ip a': [
    'ip a',
    'Look for inet, for example 192.168.1.20.',
    'Somebody asks for the address of your computer.',
  ],
  'ping -c 3': [
    'ping -c 3 example.com',
    'Sends three questions, and shows how long the answers took.',
    'A website does not open, and you want to know if it is you.',
  ],
  curl: [
    'curl https://example.com',
    'Prints the code of the page.',
    'You want to test a website or an API, without a browser.',
  ],
  'ss -tln': [
    'ss -tln',
    'Shows, for example, 0.0.0.0:80.',
    'You started a web server, and want to see if it listens.',
  ],
  'ssh-keygen': [
    'ssh-keygen -t ed25519',
    'Makes id_ed25519 and id_ed25519.pub in ~/.ssh',
    'GitHub or a server asks for your public key.',
  ],
  'ssh-copy-id': [
    'ssh-copy-id sam@server.com',
    'From now on you get in without a password.',
    'You go to the same server every day.',
  ],
  ssh: [
    'ssh sam@server.com',
    'Your prompt changes: you are on the server now.',
    'You have to repair something on a computer far away.',
  ],
  exit: ['exit', 'Closes the connection to the server.', 'You are done there.'],
  scp: [
    'scp report.pdf sam@server.com:docs/',
    'Puts the file in the folder docs on the server.',
    'You need one file on another computer.',
  ],
  'rsync -av': [
    'rsync -av photos/ sam@server.com:photos/',
    'Sends all photos. The next time, only the new ones.',
    'You make a backup every week.',
  ],
  '#!/bin/bash': [
    '#!/bin/bash',
    'The first line of a file. It says: use bash for this.',
    'You start a new script.',
  ],
  'if [ ]': [
    'if [ "$name" = "sam" ]; then echo hi; fi',
    'Says hi only if the name is sam.',
    'A script should not always do the same thing.',
  ],
  '-f': [
    '[ -f notes.txt ] && echo "it is there"',
    'Speaks only if there is such a file.',
    'You do not want to write over something by accident.',
  ],
  '-gt': [
    '[ "$count" -gt 100 ] && echo "too many"',
    'Speaks only if count is more than 100.',
    'You compare numbers in a script.',
  ],
  'exit 1': [
    'exit 1',
    'Ends the script, and tells everybody that it went wrong.',
    'Something is missing, and going on makes no sense.',
  ],
  'bash -x': [
    'bash -x deploy.sh',
    'Shows every line with a + in front, before it runs.',
    'A script does something that you do not understand.',
  ],
  'while read': [
    'while read name; do echo "Hi $name"; done < guests.txt',
    'Says hi to everybody on the list.',
    'You have a file, and want to do something for each line.',
  ],
  'name() { }': [
    'mkcd() { mkdir -p "$1" && cd "$1"; }',
    'Now mkcd photos makes a folder and goes into it.',
    'You always type the same two or three commands together.',
  ],
  'systemctl status': [
    'systemctl status nginx',
    'Says active (running), or failed.',
    'A website is down.',
  ],
  'journalctl -u': [
    'journalctl -u nginx -n 50',
    'Shows the last 50 lines that nginx wrote.',
    'A service does not start, and you want to know why.',
  ],
  'du | sort | tail': [
    'sudo du -ah /var | sort -h | tail',
    'Shows the ten biggest things in /var.',
    'A server is full, and nobody knows why.',
  ],
  'systemctl restart': [
    'sudo systemctl restart nginx',
    'Stops the web server and starts it again.',
    'You changed its settings.',
  ],
  'crontab -e': [
    'crontab -e',
    'Opens your own list of jobs in an editor.',
    'Something should happen every night, without you.',
  ],
  '*/10 * * * *': [
    '*/10 * * * * ~/check.sh',
    'Runs check.sh at 0, 10, 20, 30, 40 and 50 minutes past every hour.',
    'You want to look at something often, but not all the time.',
  ],
};
