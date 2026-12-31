/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'ls -l': [
    'ls -l report.txt',
    'Shows something like: -rw-r----- 1 sam staff 812 report.txt',
    'You want to check who can read a file before you put anything private in it.',
  ],
  'r w x': [
    '',
    'rw- means: this person may read and change the file, but not run it.',
    'You read the first part of ls -l, and want to know what the letters say.',
  ],
  'owner, group, others': [
    '',
    'In rw-r-----, the owner has rw-, the group has r--, and others have --- (nothing).',
    'Your team may see a file, and the rest of the company may not.',
  ],
  '4 + 2 + 1': [
    '',
    '7 is 4+2+1: everything. 6 is 4+2: read and write. 5 is 4+1: read and run.',
    'You see a number like 755 in a guide, and want to know what it allows.',
  ],
  'chmod 640': [
    'chmod 640 salaries.txt',
    'You can read and change it, your group can only read it, and nobody else can open it.',
    'A file with private information is open to everybody.',
  ],
  groups: [
    'groups sam',
    'Shows the groups that sam is in.',
    'Sam cannot open the team folder, and everybody else can.',
  ],
  sudo: [
    'sudo systemctl restart nginx',
    'Runs that one command as root, the user who may do anything.',
    'A job needs more rights than you have, like restarting a web server.',
  ],
  'usermod -aG': [
    'sudo usermod -aG staff sam',
    'Adds sam to the group staff. He has to sign in again to notice it.',
    'Somebody new joins the team, and needs the same files.',
  ],
  chown: [
    'sudo chown sam report.txt',
    'Makes sam the owner of report.txt.',
    'Somebody left the company, and their files need a new owner.',
  ],
  service: [
    '',
    'A web server is a service. It starts with the computer, and waits for visitors all day.',
    'Something has to keep running, even when nobody is signed in.',
  ],
  'systemctl status': [
    'systemctl status nginx',
    'Shows if the web server nginx is running, and its last few messages.',
    'A website is down. This is a good first question.',
  ],
  'journalctl -u': [
    'journalctl -u nginx',
    'Shows everything that nginx has written down.',
    'A service stopped, and you want to know why.',
  ],
  'systemctl restart': [
    'sudo systemctl restart nginx',
    'Stops nginx, and starts it again.',
    'You changed its settings, and it has to read them again.',
  ],
  'systemctl enable': [
    'sudo systemctl enable nginx',
    'From now on, nginx starts by itself when the computer starts.',
    'After a power cut, the website should come back without you.',
  ],
  script: [
    '',
    'A file called morning.sh with three commands in it. You type its name, and all three run.',
    'You type the same commands every day.',
  ],
  $1: [
    'echo "Hello $1"',
    'In a script that you start with ./hi.sh Sam, this prints: Hello Sam',
    'One script should work for any name, file or room.',
  ],
  'for ... do ... done': [
    'for f in *.txt; do echo "$f"; done',
    'Goes through all the .txt files, and prints the name of each one.',
    'You have to do the same thing to a hundred files.',
  ],
  "'single quotes'": [
    "echo '$HOME'",
    'Prints $HOME, just like that. With double quotes, it would print your home folder.',
    'You are writing a line into a script, and the $ should wait until later.',
  ],
  crontab: [
    'crontab -e',
    'Opens your list of timed jobs, so that you can add one.',
    'Something has to happen at night, and you would like to sleep.',
  ],
  '0 3 * * *': [
    '0 3 * * * /home/sam/backup.sh',
    'Runs the backup every day at three in the morning.',
    'You want a job to run when nobody is using the computer.',
  ],
  '*/10': [
    '*/10 * * * * /home/sam/check.sh',
    'Runs the check every ten minutes.',
    'You want to notice a problem soon, and not tomorrow.',
  ],
  'least privilege': [
    '',
    'The person who writes the news page can change the news page, and not the passwords.',
    'You decide what somebody may do. If their account is stolen, the thief gets very little.',
  ],
};
