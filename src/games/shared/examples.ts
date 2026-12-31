/**
 * The cheat sheet: one example for everything that the games teach.
 *
 * Each line has the name from the game's glossary, and then three texts:
 *   [something to type, what it does, when you would use it]
 * Some names are ideas, and not commands. Those have '' first, and an example in words.
 */
export type Example = [code: string, does: string, when: string];

/** Keeps backslashes as they are, for regex. */
const r = String.raw;

export const examples: Record<string, Record<string, Example>> = {
  linux: {
    ls: [
      'ls Documents',
      'Shows the names of everything in the folder Documents.',
      'You are on a computer without windows and icons, and you want to look around.',
    ],
    'ls -a': [
      'ls -a',
      'Also shows files that start with a dot, like .config.',
      'A program keeps its settings in a hidden file, and you need to find it.',
    ],
    cat: [
      'cat notes.txt',
      'Prints all of notes.txt on the screen.',
      'You want a quick look at a short file, without opening an editor.',
    ],
    cd: [
      'cd Documents',
      'Moves you into Documents. Type cd .. to go back up.',
      'Your project is in one folder, and you are standing in another.',
    ],
    grep: [
      'grep error log.txt',
      'Shows only the lines of log.txt that have "error" in them.',
      'An app crashed, and its log is ten thousand lines long.',
    ],
    'chmod +x': [
      'chmod +x backup.sh',
      'Lets backup.sh run as a program.',
      'You wrote a script, and Linux says "Permission denied" when you start it.',
    ],
    './file': [
      './backup.sh',
      'Runs backup.sh. The ./ means "from this folder".',
      'You want to start a script that you made or downloaded.',
    ],
    who: [
      'who',
      'Shows who is signed in right now, and since when.',
      'You want to restart a shared computer, and somebody may still be working on it.',
    ],
    'ps aux': [
      'ps aux',
      'Lists every program that is running, with its number.',
      'The computer is slow, and you want to know which program is to blame.',
    ],
    kill: [
      'kill 4312',
      'Asks the program with number 4312 to stop.',
      'A program hangs, and there is no window to close.',
    ],
    tail: [
      'tail -n 20 log.txt',
      'Shows the last 20 lines.',
      'Something went wrong just now. The newest lines are at the end.',
    ],
    find: [
      'find . -name "*.jpg"',
      'Finds every file that ends in .jpg, here and in all the folders below.',
      'You know that the photo is somewhere, but not where.',
    ],
    '|': [
      'ls | wc -l',
      'Sends the list from ls into wc, which counts the lines. Now you know how many files there are.',
      'One command cannot do the whole job, but two of them together can.',
    ],
    'ls -l': [
      'ls -l',
      'Shows who owns each file, how big it is, and who may open it.',
      'You get "Permission denied", and you want to know why.',
    ],
    'chmod +r': [
      'chmod +r notes.txt',
      'Lets everybody read notes.txt.',
      'A friend on the same computer cannot open a file that you want to share.',
    ],
    mv: [
      'mv draft.txt final.txt',
      'Gives the file a new name. With a folder at the end, it moves the file there.',
      'You want to tidy up, or give something a better name.',
    ],
    cp: [
      'cp settings.txt settings-old.txt',
      'Makes a copy, and keeps the first one.',
      'You are about to change an important file, and you want a way back.',
    ],
    echo: [
      'echo "Backup is done"',
      'Prints: Backup is done',
      'A script should tell you how far it is.',
    ],
    '>': [
      'ls > list.txt',
      'Saves the list in list.txt. If that file has something in it already, it is gone.',
      'You want to keep the answer of a command.',
    ],
    '>>': [
      'date >> diary.txt',
      "Adds today's date to the end of diary.txt, and keeps the rest.",
      'You are collecting lines in one file, day after day.',
    ],
  },
  linux2: {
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
  },
  linux3: {
    pwd: [
      'pwd',
      'Prints /home/sam/photos, if that is where you are.',
      'You opened a new window, and do not know where you are.',
    ],
    'absolute path': [
      'cat /etc/hostname',
      'The / at the start means: begin at the top. It works from every folder.',
      'You write a path into a script or a settings file.',
    ],
    'ls -a': [
      'ls -a',
      'Shows .bashrc and .ssh too, not only the normal files.',
      'Somebody says that there is a settings file, and you cannot see it.',
    ],
    'mkdir -p': [
      'mkdir -p work/2027/january',
      'Makes all three folders, also if work was not there yet.',
      'You start a new project with a few folders in it.',
    ],
    '*': [
      'ls *.pdf',
      'Shows every name that ends in .pdf.',
      'You want to do the same thing with many files.',
    ],
    cp: [
      'cp cv.docx cv-old.docx',
      'Makes a second file with the same text in it.',
      'You are going to change something, and want to keep the old one.',
    ],
    'cp -r': [
      'cp -r website website-backup',
      'Copies the folder, and all files and folders inside it.',
      'You try something big, and want a way back.',
    ],
    mv: [
      'mv IMG_2041.jpg passport.jpg',
      'The same photo has a better name now.',
      'A file is in the wrong place, or has a bad name.',
    ],
    rm: [
      'rm notes-old.txt',
      'The file is gone. There is no trash can.',
      'You are sure that nobody needs it any more.',
    ],
    'rm -r': [
      'rm -r test-folder',
      'The folder and everything in it are gone.',
      'You are done with a test, and want to clean up.',
    ],
    man: [
      'man cp',
      'Opens the manual of cp. Press q to close it.',
      'You know the command, but not the option.',
    ],
    '--help': [
      'zip --help',
      'Prints a short list of what zip can do.',
      'You want a quick look, and not the whole manual.',
    ],
    'ls -lt': [
      'ls -lt Downloads',
      'Your newest download is at the top.',
      'You just saved a file, and forgot its name.',
    ],
    less: [
      'less server.log',
      'Shows one screen. Space goes on, /error searches, q closes.',
      'A file is too long for cat.',
    ],
    'tail -f': [
      'tail -f server.log',
      'New lines appear while the program writes them.',
      'You click on a website, and want to see what the server says.',
    ],
    'Ctrl+C': [
      '',
      'Stops ping, a loop, or a script that hangs.',
      'Something is running, and your prompt does not come back.',
    ],
    nano: [
      'nano shopping.txt',
      'Opens the file. Type, then Ctrl+O to save and Ctrl+X to close.',
      'You have to change one line on a server.',
    ],
    vim: [
      'vim settings.conf',
      'Opens the file. Press i to type, and Esc when you are done.',
      'The server has no nano, and most of them have vim.',
    ],
    ':wq': [
      '',
      'Typed in vim, after Esc: it saves your changes and closes.',
      'You are in vim, and want to get out.',
    ],
    history: [
      'history | grep ssh',
      'Shows every ssh command that you typed before.',
      'You did it last month, and do not remember how.',
    ],
    which: [
      'which python3',
      'Prints /usr/bin/python3.',
      'You have two versions of a program, and want to know which one runs.',
    ],
    'wc -l': [
      'wc -l emails.txt',
      'Prints 412 emails.txt: there are 412 lines.',
      'You want to know how many there are.',
    ],
    'grep -i': [
      'grep -i invoice mail.txt',
      'Finds invoice, Invoice and INVOICE.',
      'You do not know how somebody wrote it.',
    ],
    'grep -c': [
      'grep -c ERROR app.log',
      'Prints one number, for example 17.',
      'Your boss asks how often it went wrong.',
    ],
    'grep -v': [
      'grep -v INFO app.log',
      'Shows the lines without INFO, so mostly the bad ones.',
      'A log is full of lines that say that all is well.',
    ],
    'grep -rn': [
      'grep -rn "old-site.com" website',
      'Shows every file and line where the old address still is.',
      'You rename something, and it is used in fifty files.',
    ],
    'grep -E': [
      'grep -E "warn|error" app.log',
      'Shows lines with warn and lines with error.',
      'You look for two things at the same time.',
    ],
    cut: [
      'cut -d, -f2 contacts.csv',
      'Shows only the second column, for example all emails.',
      'You need one column from a big table.',
    ],
    sort: ['sort names.txt', 'Puts the names in order, from A to Z.', 'A list is a mess.'],
    'uniq -c': [
      'sort votes.txt | uniq -c',
      'Prints 14 pizza and 9 pasta.',
      'You count answers from a form.',
    ],
    'sort -nr': [
      'sort -nr scores.txt',
      'Puts 120 above 99, and 99 above 7.',
      'You want the top ten.',
    ],
    tail: [
      'tail -n 20 app.log',
      'Shows the last 20 lines.',
      'A program just crashed, and the reason is at the end.',
    ],
    tr: [
      'tr a-z A-Z < title.txt',
      'Turns every small letter into a big one.',
      'You have to change one sign into another, in a whole file.',
    ],
    'sed -n': [
      "sed -n '120,130p' app.py",
      'Shows lines 120 to 130, and nothing else.',
      'An error message says: line 125.',
    ],
    'sed s': [
      "sed 's/2026/2027/' letter.txt",
      'Shows the letter with the new year in it. The file stays the same.',
      'You want to see first what a change would do.',
    ],
    'sed -i': [
      "sed -i 's/localhost/db.example.com/' app.conf",
      'Changes the address in the file itself.',
      'You have to change the same setting on ten servers.',
    ],
    awk: [
      "ps aux | awk '{print $2, $11}'",
      'Shows only the number and the name of each program.',
      'The columns have different numbers of spaces, and cut cannot do it.',
    ],
    'awk condition': [
      "awk '$3 > 500' orders.txt",
      'Keeps the orders where column 3 is more than 500.',
      'You only want the big ones.',
    ],
    'awk END': [
      "awk '{s += $2} END {print s}' hours.txt",
      'Adds up column 2, and prints the sum once.',
      'You want to know how many hours you worked.',
    ],
    'find -name': [
      "find ~ -name '*.pdf'",
      'Finds every PDF in your home folder, however deep it is.',
      'You know that you have the file somewhere.',
    ],
    'find -size': [
      'find /var -size +100M',
      'Shows files that are bigger than 100 megabytes.',
      'The disk is full, and you want to know why.',
    ],
    xargs: [
      "find . -name '*.log' | xargs wc -l",
      'Counts the lines of every file that find found.',
      'One command finds names, and the next one should use them.',
    ],
    diff: [
      'diff config.old config.new',
      'Shows the lines that are not the same.',
      'It worked yesterday, and somebody changed something.',
    ],
    'name=value': [
      'city=Baltimore',
      'Saves the word in a box called city.',
      'You use the same value many times.',
    ],
    '"$name"': [
      'echo "Hello from $city"',
      'Prints: Hello from Baltimore',
      'You want to use what you saved.',
    ],
    '$( )': [
      'echo "Today is $(date +%F)"',
      "Prints today's date in the middle of the sentence.",
      'One command needs the answer of another one.',
    ],
    export: [
      'export API_KEY=abc123',
      'Now a program that you start can read API_KEY.',
      'A guide says: set this environment variable.',
    ],
    PATH: [
      'echo $PATH',
      'Prints the folders, with : between them.',
      'You installed something, and the shell says command not found.',
    ],
    alias: [
      "alias gs='git status'",
      'Now gs does the same as git status.',
      'You type something long fifty times a day.',
    ],
    '~/.bashrc': [
      'nano ~/.bashrc',
      'Opens the file that every new terminal reads first.',
      'You want to keep an alias for good.',
    ],
    source: [
      'source ~/.bashrc',
      'Reads the file now, so you do not need a new window.',
      'You changed your .bashrc, and nothing happened.',
    ],
    '2>': [
      './backup.sh 2> errors.txt',
      'The answers stay on the screen, and the errors go into the file.',
      'You want to read the errors later.',
    ],
    '/dev/null': [
      'find / -name notes.txt 2> /dev/null',
      'Hides all the Permission denied lines.',
      'The errors are only noise.',
    ],
    '2>&1': [
      './build.sh > build.log 2>&1',
      'Puts everything in build.log, the good and the bad.',
      'A job runs at night, and you read the log in the morning.',
    ],
    '$?': [
      'echo $?',
      'Prints 0 if the last command went well.',
      'A program says nothing, and you want to know if it worked.',
    ],
    '&& ||': [
      'npm test && npm run deploy',
      'Puts the new version online only if the tests passed.',
      'The second step makes no sense if the first one failed.',
    ],
    tee: [
      './install.sh | tee install.log',
      'You see it happen, and you keep a copy.',
      'You may need to show somebody later what it said.',
    ],
  },
  linux4: {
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
    kill: [
      'kill 4410',
      'Asks program 4410 to stop.',
      'A program hangs, and has no window to close.',
    ],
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
  },
  python2: {
    'input()': [
      'name = input("Name? ")\nprint("Hi " + name)',
      'If you type Ada, it shows: Hi Ada',
      'The program needs to know something that only a person can tell it.',
    ],
    '.strip() and .lower()': [
      'text = "  YES "\nprint(text.strip().lower())',
      'Shows: yes',
      'People type spaces and capitals, and you want to compare what they typed.',
    ],
    'text[0]': [
      'word = "Python"\nprint(word[0], word[-1])',
      'Shows: P n',
      'You need the first or the last one, like the newest message.',
    ],
    'text[0:4]': [
      'date = "2026-12-29"\nprint(date[0:4])',
      'Shows: 2026',
      'You want one part of a text, or the first few items of a list.',
    ],
    '"a" in text': [
      'email = "ada@home.org"\nprint("@" in email)',
      'Shows: True',
      'You want to check for something, like an @ in an email address.',
    ],
    'len()': [
      'print(len("Python"), len([4, 8]))',
      'Shows: 6 2',
      'A password must have at least 8 letters, or you need an average.',
    ],
    'sorted()': [
      'print(sorted([3, 1, 2], reverse=True))',
      'Shows: [3, 2, 1]',
      'You show a high score list, or names from A to Z.',
    ],
    'set()': [
      'votes = ["Ada", "Bo", "Ada"]\nprint(len(set(votes)))',
      'Shows: 2',
      'You want to know how many different ones there are.',
    ],
    '.get()': [
      'stock = {"tea": 4}\nprint(stock.get("cake", 0))',
      'Shows 0, and does not stop with an error.',
      'A key may not be there yet, like when you count something for the first time.',
    ],
    '.items()': [
      'ages = {"Ada": 36}\nfor name, age in ages.items():\n    print(name, age)',
      'Shows: Ada 36',
      'You need the key and its value, one pair at a time.',
    ],
    'log[0]["boat"]': [
      'users = [{"name": "Ada"}]\nprint(users[0]["name"])',
      'Shows: Ada',
      'A website sent you a list of things, and each one has details.',
    ],
    SyntaxError: [
      'if 5 > 3\n    print("yes")',
      'Stops at line 1, because the colon is missing.',
      'You see this word, so you look for a missing sign and not for a wrong number.',
    ],
    'try / except': [
      'try:\n    print(int("ten"))\nexcept ValueError:\n    print("not a number")',
      'Shows: not a number',
      'Something can go wrong that is not your fault, like a strange answer.',
    ],
    None: [
      'def find(name):\n    return None\n\nprint(find("Ada") is None)',
      'Shows: True',
      'There is no answer, and 0 or an empty text would be a lie.',
    ],
    raise: [
      'def pay(amount):\n    if amount < 0:\n        raise ValueError("less than nothing")\n\npay(-5)',
      'Stops with: ValueError: less than nothing',
      'A function gets a value that makes no sense.',
    ],
    'open()': [
      'with open("list.txt") as file:\n    for line in file:\n        print(line.strip())',
      'Shows every line of the file list.txt.',
      'The data is in a file, and there is too much of it to type.',
    ],
    '.split()': [
      'print("Ada;36;London".split(";"))',
      "Shows: ['Ada', '36', 'London']",
      'A line from a file or a spreadsheet has several things in it.',
    ],
    import: [
      'import math\nprint(math.sqrt(49))',
      'Shows: 7.0',
      'Somebody has already written what you need.',
    ],
    'limit=10': [
      'def greet(name, word="Hi"):\n    print(word, name)\n\ngreet("Ada")\ngreet("Bo", "Hello")',
      'Shows Hi Ada, and then Hello Bo.',
      'A setting is nearly always the same, but not every time.',
    ],
    'file.write()': [
      'with open("note.txt", "w") as file:\n    file.write("milk")',
      'Makes a file called note.txt with the word milk in it.',
      'Something should still be there after the program ends.',
    ],
    '[x for x in list]': [
      'print([n * 2 for n in [1, 2, 3] if n > 1])',
      'Shows: [4, 6]',
      'You want the same list, but changed or with some items left out.',
    ],
    assert: [
      'def double(n):\n    return n * 2\n\nassert double(4) == 8\nprint("ok")',
      'Shows ok. If double were wrong, it would stop with an error.',
      'You want to know that it still works after you change something.',
    ],
  },
  python4: {
    '%': [
      'print(17 % 5)',
      'Shows 2, because 5 goes into 17 three times, and 2 is left.',
      'You want every second, third or tenth one, or you want to know if a number is even.',
    ],
    '//': [
      'print(17 // 5)',
      'Shows: 3',
      'You want to know how many whole ones fit, like boxes for eggs.',
    ],
    'range(1, 31)': [
      'for day in range(1, 4):\n    print(day)',
      'Shows 1, 2 and 3, but not 4.',
      'You count for people, and people start at 1.',
    ],
    break: [
      'for n in [5, 8, 9]:\n    if n > 6:\n        print(n)\n        break',
      'Shows 8, and does not look at the 9.',
      'You have found what you were looking for.',
    ],
    continue: [
      'for name in ["Ada", "", "Bo"]:\n    if name == "":\n        continue\n    print(name)',
      'Shows Ada and Bo, and skips the empty one.',
      'Some of the data is no good, and you want to go on with the rest.',
    ],
    'while True': [
      'n = 1\nwhile True:\n    n = n * 2\n    if n > 20:\n        break\nprint(n)',
      'Shows: 32',
      'You do not know how many rounds it takes, like in a menu or a game.',
    ],
    'print(end="")': [
      'print("Loading", end="")\nprint("...")',
      'Shows: Loading...',
      'You put a line together from several pieces.',
    ],
    'loop in a loop': [
      'for a in [1, 2]:\n    for b in [10, 20]:\n        print(a * b)',
      'Shows 10, 20, 20 and 40.',
      'Every one of these has to meet every one of those.',
    ],
    'sky[1][2]': [
      'seats = [["Ada", "Bo"], ["Cy", "Di"]]\nprint(seats[1][0])',
      'Shows: Cy',
      'Your data is a table, a map or a board.',
    ],
    'random.randint()': [
      'import random\n\nprint(random.randint(1, 100))',
      'Shows a number from 1 to 100, and another one the next time.',
      'You need a die, a secret number or a surprise.',
    ],
    'random.choice()': [
      'import random\n\nprint(random.choice(["left", "right"]))',
      'Shows left or right.',
      'A computer player has to do something, or somebody has to win a prize.',
    ],
    'counting tries': [
      'tries = 0\nwhile tries < 3:\n    tries = tries + 1\n    print("try", tries)',
      'Shows try 1, try 2 and try 3.',
      'A phone locks itself after too many wrong codes.',
    ],
    'for i in range(len())': [
      'names = ["Ada", "Bo"]\nfor i in range(len(names)):\n    print(i, names[i])',
      'Shows 0 Ada, and then 1 Bo.',
      'You need to know where something is, and not only what it is.',
    ],
    'a, b = b, a': [
      'a = 1\nb = 2\na, b = b, a\nprint(a, b)',
      'Shows: 2 1',
      'Two things have to change places, like in every sort.',
    ],
    'sort it yourself': [
      'n = [2, 1]\nif n[1] < n[0]:\n    n[0], n[1] = n[1], n[0]\nprint(n)',
      'Shows: [1, 2]',
      'Somebody asks you in an interview. In real work, use sorted().',
    ],
    'low, high, middle': [
      'keys = [2, 5, 9]\nmiddle = len(keys) // 2\nprint(keys[middle])',
      'Shows 5. If you want the 9, you never have to look at the 2.',
      'A sorted list is so long that you cannot look at everything.',
    ],
    'a function that calls itself': [
      'def stars(n):\n    if n == 0:\n        return ""\n    return "*" + stars(n - 1)\n\nprint(stars(4))',
      'Shows: ****',
      'Your data has the same shape inside itself, like folders.',
    ],
    'the way out': [
      'def count(n):\n    if n > 3:\n        return\n    print(n)\n    count(n + 1)\n\ncount(1)',
      'Shows 1, 2 and 3. At 4, it goes home.',
      'You write a function that calls itself. Write this part first.',
    ],
  },
  python3: {
    class: [
      'class Dog:\n    pass',
      'Describes a new kind of thing, called Dog. There is no dog yet.',
      'You have many things of the same kind, like players, orders or messages.',
    ],
    object: [
      'class Dog:\n    pass\n\nrex = Dog()\nprint(type(rex).__name__)',
      'Shows: Dog',
      'You need one real thing from the drawing, or a thousand of them.',
    ],
    'thing.name': [
      'class Dog:\n    pass\n\nrex = Dog()\nrex.age = 3\nprint(rex.age)',
      'Shows: 3',
      'Something has its own value, like the price of one product.',
    ],
    __init__: [
      'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nrex = Dog("Rex")\nprint(rex.name)',
      'Shows: Rex',
      'Nobody should be able to build one and forget something important.',
    ],
    self: [
      'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nrex, kit = Dog("Rex"), Dog("Kit")\nprint(rex.name, kit.name)',
      'Shows: Rex Kit. Each dog keeps its own name.',
      'Inside a class, whenever you mean this one and not the others.',
    ],
    'list of objects': [
      'class Dog:\n    def __init__(self, name):\n        self.name = name\n\ndogs = [Dog("Rex"), Dog("Kit")]\nfor dog in dogs:\n    print(dog.name)',
      'Shows: Rex, and then Kit.',
      'You want to do the same for all of them: draw every enemy, or send every order.',
    ],
    method: [
      'class Dog:\n    def bark(self):\n        return "Woof"\n\nrex = Dog()\nprint(rex.bark())',
      'Shows: Woof',
      'A thing should be able to do something with its own values.',
    ],
    'self.battery = ...': [
      'class Cup:\n    def __init__(self):\n        self.tea = 3\n\n    def sip(self):\n        self.tea = self.tea - 1\n\ncup = Cup()\ncup.sip()\nprint(cup.tea)',
      'Shows: 2',
      'Something happens to a thing: money goes out, or a player gets hit.',
    ],
    'self.work()': [
      'class Bell:\n    def ring(self):\n        print("ding")\n\n    def alarm(self):\n        self.ring()\n        self.ring()\n\nBell().alarm()',
      'Shows ding twice.',
      'One action is made of smaller ones that you have already.',
    ],
    __str__: [
      'class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def __str__(self):\n        return f"Dog {self.name}"\n\nprint(Dog("Rex"))',
      'Shows: Dog Rex',
      'You print an object, and want to see more than where it is in memory.',
    ],
    'class B(A)': [
      'class Animal:\n    def eat(self):\n        return "yum"\n\nclass Cat(Animal):\n    pass\n\nprint(Cat().eat())',
      'Shows yum. The cat got it from Animal.',
      'Two kinds of things are nearly the same.',
    ],
    'super()': [
      'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nclass Guide(Dog):\n    def __init__(self, name, owner):\n        super().__init__(name)\n        self.owner = owner\n\nprint(Guide("Rex", "Ada").name)',
      'Shows: Rex',
      'The new class needs everything the old one does, and a little more.',
    ],
    'one call, many kinds': [
      'class Cat:\n    def talk(self):\n        return "meow"\n\nclass Cow:\n    def talk(self):\n        return "moo"\n\nfor pet in [Cat(), Cow()]:\n    print(pet.talk())',
      'Shows meow, and then moo.',
      'A game draws a hundred different things with one loop.',
    ],
    'isinstance()': [
      'print(isinstance(5, int), isinstance("5", int))',
      'Shows: True False',
      'You want to check or count what kind of thing you have.',
    ],
    'house.robot.name': [
      'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nclass Owner:\n    def __init__(self, dog):\n        self.dog = dog\n\nada = Owner(Dog("Rex"))\nprint(ada.dog.name)',
      'Shows: Rex',
      'An order has a customer, and the customer has an address.',
    ],
    'self.houses = []': [
      'class Cart:\n    def __init__(self):\n        self.items = []\n\ncart = Cart()\ncart.items.append("tea")\nprint(len(cart.items))',
      'Shows: 1',
      'One thing collects many others, like a cart, a team or a playlist.',
    ],
    'a is b': [
      'a = [1]\nb = a\nc = [1]\nprint(a is b, a is c, a == c)',
      'Shows True False True. a and c look the same, but there are two of them.',
      'You change one thing, and another one changes too, and you want to know why.',
    ],
    'max(list, key=...)': [
      'words = ["hi", "hello", "hey"]\nprint(max(words, key=len))',
      'Shows: hello',
      'You want the longest, the cheapest or the closest one.',
    ],
  },
  python: {
    'print()': [
      'print("Hello")',
      'Shows: Hello',
      'You want to see something, or find out what your program is doing.',
    ],
    'name = value': [
      'age = 15',
      'Remembers 15 under the name age.',
      'You need something again later, like a score or a name.',
    ],
    '+': [
      'print("Py" + "thon")',
      'Shows: Python. With numbers, it adds: 2 + 3 is 5.',
      'You want to add up prices, or build a sentence.',
    ],
    'f"..."': [
      'name = "Ada"\nprint(f"Hi {name}")',
      'Shows: Hi Ada',
      'A message should have a name or a number in it that changes.',
    ],
    'type()': [
      'print(type("8"))\nprint(type(8))',
      "Shows <class 'str'>, which is text, and then <class 'int'>, which is a whole number.",
      'Two things will not fit together, and you want to know why.',
    ],
    'int() and str()': [
      'print(int("8") + 2)\nprint(str(8) + "2")',
      'Shows 10, and then 82, because the second one glues text together.',
      'A person typed a number, or a file has one in it. It arrives as text.',
    ],
    if: [
      'age = 15\nif age >= 13:\n    print("Welcome")',
      'Shows Welcome, because 15 is at least 13.',
      'Something should only happen sometimes.',
    ],
    else: [
      'light = "red"\nif light == "green":\n    print("Go")\nelse:\n    print("Wait")',
      'Shows: Wait',
      'There are two ways, and one of them must happen.',
    ],
    elif: [
      'score = 70\nif score > 90:\n    print("A")\nelif score > 60:\n    print("B")',
      'Shows: B',
      'There are more than two ways, like grades or menu choices.',
    ],
    'and / not': [
      'rain = True\numbrella = False\nif rain and not umbrella:\n    print("You get wet")',
      'Shows: You get wet. Both parts have to be true.',
      'A decision depends on two things.',
    ],
    for: [
      'for name in ["Ada", "Sam"]:\n    print(name)',
      'Shows Ada, and then Sam.',
      'You have a list, and want to do something with each thing in it.',
    ],
    'range()': [
      'for n in range(3):\n    print(n)',
      'Shows 0, 1 and 2. It starts at 0, and stops before 3.',
      'You want to do something exactly 3, or 3000, times.',
    ],
    '[list]': [
      'pets = ["cat", "dog"]\nprint(pets[0])',
      'Shows: cat. Python counts from 0.',
      'You have many things of one kind, like songs or scores.',
    ],
    while: [
      'n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1',
      'Shows 3, 2 and 1, and then stops.',
      'You do not know how often: until the battery is full, or the player gives up.',
    ],
    def: [
      'def greet(name):\n    print("Hi " + name)\n\ngreet("Sam")',
      'Teaches Python the word greet, and uses it. Shows: Hi Sam',
      'You are writing the same lines for the third time.',
    ],
    return: [
      'def double(n):\n    return n * 2\n\nprint(double(4))',
      'Hands 8 back, and print shows it.',
      'A function works something out, and you need the answer.',
    ],
    '{"key": value}': [
      'ages = {"Ada": 36, "Sam": 15}\nprint(ages["Sam"])',
      'Shows: 15',
      'You want to look something up by its name, like in a phone book.',
    ],
    '.append()': [
      'pets = ["cat"]\npets.append("dog")\nprint(pets)',
      "Shows: ['cat', 'dog']",
      'The list grows while the program is running.',
    ],
  },
  net: {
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
  },
  net2: {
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
  },
  net3: {
    layers: [
      '',
      'A page does not load, but ping works. So the first three floors are fine, and you look higher.',
      'Something is broken, and you do not know where to begin.',
    ],
    'ip link': [
      'ip link',
      'Shows eth0 and "state UP": a cable is plugged in, and there is somebody at the other end.',
      'Nothing works at all. Look at the cable before anything else.',
    ],
    'ip link set': [
      'sudo ip link set eth0 up',
      'Switches the socket eth0 on.',
      'Somebody switched it off, or a new computer has it off from the start.',
    ],
    'ip neigh': [
      'ip neigh',
      'Shows that 10.13.1.5 has the hardware address 52:54:00:13:01:05.',
      'You want to know which real device answers for an address.',
    ],
    ARP: [
      '',
      'Your laptop shouts "Who has 192.168.1.1?", and your router at home answers with its hardware address.',
      'It happens by itself, all the time. If nobody answers, the other device is not on your network.',
    ],
    'tcpdump -e': [
      'sudo tcpdump -n -e arp',
      'Shows all ARP questions and answers, with the hardware addresses in front.',
      'Two devices have the same address, and you want to find out which ones.',
    ],
    TCP: [
      '',
      'You download a file, and one piece gets lost. TCP notices, and asks for it again.',
      'Everything has to arrive: web pages, mails, files.',
    ],
    UDP: [
      '',
      'In a video call the picture jumps for a moment, and goes on. Nobody sends the old picture again.',
      'Being quick is more important than being complete.',
    ],
    'SYN, SYN-ACK, ACK': [
      '',
      '"Hello?" "Yes, hello?" "Good." After these three, two computers can talk.',
      'You read tcpdump, and want to see if a conversation has really begun.',
    ],
    'nc -zv': [
      'nc -zv 10.13.1.8 80',
      'Knocks on port 80 of 10.13.1.8, and says if it is open.',
      'A website does not load. Is anybody listening there at all?',
    ],
    RST: [
      '',
      'You knock on a port where no program listens, and get "Connection refused" at once.',
      'A quick no tells you that the computer is on, and the program is not.',
    ],
    'ss -tn': [
      'ss -tn',
      'Shows every TCP conversation of this computer, with both addresses.',
      'You want to see who is connected to your server right now.',
    ],
    dig: [
      'dig lifts.meridian.example',
      'Shows the question, the answer, and which DNS server gave it.',
      'A name leads to the wrong place, or to nothing.',
    ],
    'show interfaces status': [
      'show interfaces status',
      'Shows every port: connected, notconnect or disabled, with its name.',
      'You stand in front of a switch that you have never seen.',
    ],
    'show mac address-table': [
      'show mac address-table',
      'Shows that 52:54:00:13:0a:13 is behind port Gi0/13.',
      'You look for one device, and do not want to follow the cable by hand.',
    ],
    enable: [
      'sw1> enable\nsw1#',
      'From now on you may change things on this switch.',
      'Always first, before you go to the settings.',
    ],
    'configure terminal': [
      'sw1# configure terminal\nsw1(config)#',
      'Goes to the settings. With end you come back.',
      'You want to change something, and not only look.',
    ],
    interface: [
      'interface gi0/4',
      'Everything that you type next is for port Gi0/4.',
      'You want to change one port, and leave the others alone.',
    ],
    'no shutdown': [
      'interface gi0/4\nno shutdown',
      'Switches port Gi0/4 on.',
      'A port says "disabled". On Cisco devices, "no" in front turns a command around.',
    ],
    description: [
      'description Printer, room 212',
      'Writes a note on this port. Everybody sees it in show interfaces status.',
      'Always. In two years, somebody will be very thankful, and it may be you.',
    ],
    'interface range': [
      'interface range gi0/20 - 23\nshutdown',
      'Switches four ports off with one command.',
      'Many ports need the same setting.',
    ],
    'show running-config': [
      'show running-config',
      'Shows all settings of the switch, from top to bottom.',
      'You want to compare two switches, or check your own work.',
    ],
    'write memory': [
      'write memory',
      'Saves the settings, so that they are still there after a power cut.',
      'You are finished, and it works. People forget this one a lot.',
    ],
    vlan: [
      'vlan 20\nname guests',
      'Makes a new network with the number 20 and the name guests.',
      'Two groups should not see each other, and share the same switch.',
    ],
    'show vlan brief': [
      'show vlan brief',
      'Shows every vlan, and which ports are in it.',
      'A device cannot reach the others. Perhaps it is in the wrong one.',
    ],
    'switchport access vlan': [
      'interface gi0/3\nswitchport access vlan 20',
      'Whatever is plugged into Gi0/3 is now with the guests.',
      'You connect a computer, a printer or a camera.',
    ],
    'switchport mode trunk': [
      'interface gi0/24\nswitchport mode trunk',
      'Gi0/24 carries all vlans now, and puts a label on every packet.',
      'At the other end of the cable there is another switch, or a router.',
    ],
    'switchport trunk allowed vlan': [
      'switchport trunk allowed vlan add 30',
      'Vlan 30 may use this cable too.',
      'A vlan works on one floor and not on the next. Do not forget the word add.',
    ],
    'eth0.10': [
      'eth0.10  10.13.10.1/24',
      'A router has its own door in vlan 10, over the same cable as the others.',
      'Two vlans should talk to each other, under your rules.',
    ],
    'show spanning-tree': [
      'show spanning-tree',
      'Shows which switch is the root, and that port Gi0/23 is BLK, closed.',
      'You want to know which of two cables is used, and which one waits.',
    ],
    'spanning-tree vlan': [
      'spanning-tree vlan 1',
      'The switches look for circles now, and close one way in each.',
      'More than one switch. It is normally on, and should stay on.',
    ],
    'iw scan': [
      'sudo iw dev wlan0 scan',
      'Shows every Wi-Fi around you, its channel, and how loud it is.',
      'The Wi-Fi is slow, and you want to see who else is on your channel.',
    ],
    'channel 1, 6, 11': [
      'channel=11',
      'The neighbours use 1 and 6, so you take 11.',
      'You set up a Wi-Fi in a house with many others.',
    ],
    WPA3: [
      'wpa_key_mgmt=SAE',
      'Locks the Wi-Fi in the newest way. SAE is its technical name.',
      'Every new Wi-Fi. Old devices may need WPA2 as well.',
    ],
  },
  net4: {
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
  },
  git: {
    'git init': [
      'git init',
      'Starts keeping the history of the folder that you are in.',
      'You begin a new project, and want to be able to go back later.',
    ],
    'git status': [
      'git status',
      'Shows which files changed, and which are ready to be saved.',
      'You do not remember what you were doing. It is always safe to type.',
    ],
    'git add': [
      'git add index.html',
      'Puts index.html into the next save. A dot instead of a name takes everything.',
      'You changed five files, and only two of them belong together.',
    ],
    'git commit': [
      'git commit -m "Fix the menu"',
      'Saves what you added, with a note.',
      'Something works. Save it before you break it again.',
    ],
    'git diff': [
      'git diff',
      'Shows the lines that you changed and have not added yet. A minus is old, a plus is new.',
      'It worked an hour ago, and you want to know what you did.',
    ],
    'git log --oneline': [
      'git log --oneline',
      'Lists every save, one on each line, with the newest first.',
      'You want to find the day when something changed.',
    ],
    'git show': [
      'git show a1b2c3d',
      'Opens that one save: who, when, and which lines.',
      'You found a suspicious line in the log, and want to look inside.',
    ],
    'git restore': [
      'git restore index.html',
      'Throws away your changes in index.html, and brings back the saved one. This cannot be undone.',
      'Your idea did not work, and you want a clean start.',
    ],
    'git branch': [
      'git branch',
      'Lists your branches, with a star next to the one you are on.',
      'You forgot which version you are working on.',
    ],
    'git switch -c': [
      'git switch -c new-menu',
      'Makes a branch called new-menu, and moves you to it.',
      'You want to try something, without touching the version that works.',
    ],
    'git switch': [
      'git switch main',
      'Moves you back to the branch main. Your files change with it.',
      'Somebody needs a quick fix in the real version.',
    ],
    'git merge': [
      'git merge new-menu',
      'Brings the work from new-menu into the branch that you are on.',
      'Your experiment worked, and it should become part of the project.',
    ],
    conflict: [
      '',
      'You wrote "Open at 9", and a friend wrote "Open at 10", in the same line. Git asks you to choose.',
      'It happens when people work on the same file. It is normal, and nothing is broken.',
    ],
    'git revert': [
      'git revert a1b2c3d',
      'Makes a new save that undoes that old one. The history stays.',
      'A bad change is already online, and other people have it too.',
    ],
  },
  sql: {
    'SELECT ... FROM': [
      'SELECT name, city FROM customers;',
      'Shows two columns, for every customer.',
      'You want to see what is in a table.',
    ],
    '*': [
      'SELECT * FROM customers;',
      'Shows all of the columns.',
      'You see a table for the first time, and want to know what is in it.',
    ],
    WHERE: [
      "SELECT * FROM customers WHERE city = 'Rome';",
      'Shows only the customers from Rome.',
      'You do not want everybody. You want the ones that match.',
    ],
    'ORDER BY': [
      'SELECT * FROM orders ORDER BY price DESC;',
      'Puts the most expensive order first. Without DESC, the cheapest comes first.',
      'You want the newest, the biggest, or A to Z.',
    ],
    LIKE: [
      "SELECT * FROM customers WHERE name LIKE 'Mc%';",
      'Finds McBride and McKay. The % stands for anything.',
      'You only remember how a name begins.',
    ],
    DISTINCT: [
      'SELECT DISTINCT city FROM customers;',
      'Shows each city once, even if a hundred customers live there.',
      'You want to know which cities there are, and not see them again and again.',
    ],
    'AND / OR': [
      "SELECT * FROM customers WHERE city = 'Rome' AND age < 20;",
      'Both have to be true. With OR, one of them is enough.',
      'You are looking for something with two conditions.',
    ],
    'COUNT(*)': [
      'SELECT COUNT(*) FROM orders;',
      'Answers with one number: how many orders there are.',
      'Somebody asks "How many?"',
    ],
    'GROUP BY': [
      'SELECT city, COUNT(*) FROM customers GROUP BY city;',
      'Shows each city, with the number of customers in it.',
      'Somebody asks "How many in each city?", or in each month.',
    ],
    LIMIT: [
      'SELECT * FROM orders ORDER BY price DESC LIMIT 3;',
      'Shows the three most expensive orders.',
      'You want a top three, or only a small look at a huge table.',
    ],
    JOIN: [
      'SELECT customers.name, orders.price\nFROM customers\nJOIN orders ON orders.customer_id = customers.id;',
      'Shows who paid what. The names come from one table, and the prices from another.',
      'The answer is spread over two tables.',
    ],
    'IS NULL': [
      'SELECT * FROM customers WHERE phone IS NULL;',
      'Finds everybody without a phone number. With = NULL, you would find nobody.',
      'You want to know what is missing.',
    ],
    'LEFT JOIN': [
      'SELECT customers.name, orders.price\nFROM customers\nLEFT JOIN orders ON orders.customer_id = customers.id;',
      'Shows every customer, also those who never ordered. Their price is empty.',
      'You want to find who did not buy, come or answer.',
    ],
    INSERT: [
      "INSERT INTO customers (name, city) VALUES ('Ada', 'Rome');",
      'Adds Ada from Rome as a new row.',
      'Somebody fills in a form, and it has to be saved.',
    ],
    UPDATE: [
      "UPDATE customers SET city = 'Paris' WHERE name = 'Ada';",
      'Changes the city of Ada. Without the WHERE, everybody moves to Paris.',
      'Something is wrong, or has changed.',
    ],
    DELETE: [
      'DELETE FROM orders WHERE id = 7;',
      'Removes order 7. Without the WHERE, it removes all of them.',
      'Something should not be there. Run it as a SELECT first, to see what you would lose.',
    ],
  },
  sql2: {
    AS: [
      'SELECT AVG(price) AS average\nFROM orders o;',
      'The column is now called average, and the table can be called o.',
      'Other people read your answer, or a table name is long.',
    ],
    'AVG( )': [
      'SELECT AVG(price) FROM orders;',
      'Shows what an order costs on average.',
      'One number should stand for many. Look at the smallest and biggest too.',
    ],
    'ROUND( , 1)': [
      'SELECT ROUND(AVG(price), 1) FROM orders;',
      'Shows 12.4, and not 12.384615.',
      'A person is going to read the number.',
    ],
    HAVING: [
      'SELECT city, COUNT(*) FROM customers\nGROUP BY city\nHAVING COUNT(*) > 100;',
      'Shows only the cities with more than 100 customers.',
      'You want some of the groups, and not some of the rows.',
    ],
    'MIN( ), MAX( )': [
      'SELECT MIN(price), MAX(price) FROM orders;',
      'Shows the cheapest and the most expensive order.',
      'You see a table for the first time, and look for values that cannot be right.',
    ],
    'COUNT(DISTINCT ...)': [
      'SELECT COUNT(DISTINCT customer_id) FROM orders;',
      'Counts customers. If somebody has ordered ten times, that is still one.',
      'There are many rows, and you want to know how many people are behind them.',
    ],
    'JOIN ... JOIN': [
      'FROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN products p ON p.id = o.product_id',
      'Every order, with the name of the customer and of the product.',
      'What you need is in three tables. Write one JOIN after the other.',
    ],
    'CASE WHEN': [
      "CASE WHEN price > 100 THEN 'big'\n  ELSE 'small' END",
      'Writes big or small next to every order.',
      'You want words, or groups that are not in the table.',
    ],
    strftime: [
      "strftime('%w', day)   weekday\nstrftime('%Y-%m', day)   month",
      'Takes the weekday or the month out of a date.',
      'You want to count something for every month.',
    ],
    "'a' || 'b'": [
      "SELECT first || ' ' || last FROM people;",
      'Shows Ada Moss in one column.',
      'Two columns belong together on a letter or a label.',
    ],
    COALESCE: [
      "SELECT name, COALESCE(phone, 'no phone')\nFROM customers;",
      'Shows the number, or the words if there is none.',
      'There are empty values, and you do not want to show NULL to people.',
    ],
    '(SELECT ...)': [
      'WHERE price > (SELECT AVG(price) FROM orders)',
      'First finds the average, and then the orders above it.',
      'You compare rows with something that you would have to look up first.',
    ],
    'IN (SELECT ...)': [
      'WHERE id IN (SELECT customer_id FROM orders)',
      'Keeps the customers who are somewhere in the orders.',
      'You have a list, and it comes from another table.',
    ],
    'FROM (SELECT ...)': [
      'SELECT AVG(n) FROM (\n  SELECT COUNT(*) AS n FROM orders\n  GROUP BY customer_id\n);',
      'How many orders does a customer have, on average?',
      'You want to count first, and then do something with the counts.',
    ],
    'NOT EXISTS': [
      'WHERE NOT EXISTS (\n  SELECT * FROM orders o\n  WHERE o.customer_id = c.id\n)',
      'Keeps the customers who have never ordered anything.',
      'You look for what is missing.',
    ],
    'JOIN with itself': [
      'FROM staff s\nJOIN staff b ON b.id = s.boss_id',
      'Every person, next to the boss, who is in the same table.',
      'Rows of one table belong together, or you want to compare two of them.',
    ],
    UNION: [
      'SELECT email FROM customers\nUNION\nSELECT email FROM newsletter;',
      'One list with every address, each one once.',
      'Two lists should become one, for example to send one letter to everybody.',
    ],
    'UNION ALL': [
      'SELECT price FROM shop\nUNION ALL\nSELECT price FROM website;',
      'Puts everything under each other, and keeps what is the same.',
      'You want to add it up or count it. It is faster, too.',
    ],
    EXCEPT: [
      'SELECT email FROM newsletter\nEXCEPT\nSELECT email FROM customers;',
      'People who read the newsletter, and have never bought anything.',
      'What is in this list, and missing in the other one?',
    ],
    INTERSECT: [
      'SELECT email FROM newsletter\nINTERSECT\nSELECT email FROM customers;',
      'People who read the newsletter and buy something.',
      'Who or what is in both lists?',
    ],
    'SUM( )': [
      'SELECT city, SUM(price) FROM orders\nGROUP BY city;',
      'Shows how much money came in from every city.',
      'How much is it, all together? COUNT counts rows, and SUM adds up numbers.',
    ],
    WITH: [
      'WITH big AS (\n  SELECT * FROM orders WHERE price > 100\n)\nSELECT COUNT(*) FROM big;',
      'Makes a small table called big, just for this question.',
      'A query gets so long that you do not understand it any more.',
    ],
    'add up, then join': [
      '',
      'An order has 3 products and 2 payments. Joined, that is 6 rows, and the sum of the payments is three times too big.',
      'You want sums from two lists in one answer. Make one row for each first, using WITH.',
    ],
  },
  sql3: {
    'CREATE TABLE': [
      'CREATE TABLE books (\n  id INTEGER PRIMARY KEY,\n  title TEXT\n);',
      'Makes an empty table with two columns.',
      'You begin something new, and need a place for it.',
    ],
    'INTEGER, TEXT': [
      'pages INTEGER,\ntitle TEXT',
      'A whole number goes into pages, and words go into title.',
      'You make a table. If you will never calculate with it, take TEXT.',
    ],
    'PRIMARY KEY': [
      'id INTEGER PRIMARY KEY',
      'Every row gets its own number, and SQLite finds the next free one by itself.',
      'Every table should have one. Other tables point at it.',
    ],
    'NOT NULL': [
      'title TEXT NOT NULL',
      'A book without a title is refused, with an error.',
      'Without this value, the row would make no sense.',
    ],
    UNIQUE: [
      'email TEXT UNIQUE',
      'A second account with the same address is refused.',
      'Two rows with the same value would be a mistake.',
    ],
    DEFAULT: [
      "language TEXT DEFAULT 'English'",
      'If you say nothing about the language, it is English.',
      'Nearly all rows have the same value.',
    ],
    'say it once': [
      '',
      'The name of an author is in one row of authors. A hundred books point to it with a number.',
      'You see the same text in many rows. Give it its own table.',
    ],
    REFERENCES: [
      'author_id INTEGER REFERENCES authors (id)',
      'A book can only belong to an author who is really in the list.',
      'A row belongs to a row in another table.',
    ],
    'INSERT ... SELECT': [
      'INSERT INTO archive (id, title)\nSELECT id, title FROM books\nWHERE year < 1950;',
      'Copies the old books into the archive, all at once.',
      'The rows are there already, only in another place.',
    ],
    'ALTER TABLE': [
      'ALTER TABLE books ADD COLUMN pages INTEGER;',
      'Every book has a column for its pages now. It is still empty.',
      'The table is full already, and you need one more thing.',
    ],
    CHECK: [
      'price INTEGER CHECK (price > 0)',
      'A price of zero, or less than that, is refused.',
      'You know which values can never be right.',
    ],
    BEGIN: [
      'BEGIN;\nDELETE FROM books WHERE year < 1900;',
      'The rows look deleted, but only for you, and only for now.',
      'You are going to do something that you may want to take back.',
    ],
    COMMIT: [
      'COMMIT;',
      'Everything since BEGIN is final, and everybody can see it.',
      'You have looked at the result, and it is right.',
    ],
    ROLLBACK: [
      'ROLLBACK;',
      'The deleted books are back, as if nothing had happened.',
      'You have looked at the result, and it is terrible.',
    ],
    'all or nothing': [
      '',
      'You buy a ticket. The money goes, and the seat is yours. Never only one of them.',
      'Two changes make sense only together.',
    ],
    'EXPLAIN QUERY PLAN': [
      'EXPLAIN QUERY PLAN\nSELECT * FROM books WHERE year = 1999;',
      'Says SCAN if it reads every row, and SEARCH if it goes straight there.',
      'A question takes too long.',
    ],
    'CREATE INDEX': [
      'CREATE INDEX books_by_year ON books (year);',
      'All questions about a year are fast now, also with millions of books.',
      'People often look for this column, and the table is big.',
    ],
    'ROW_NUMBER( ) OVER': [
      'SELECT title,\n  ROW_NUMBER() OVER (ORDER BY year) AS nr\nFROM books;',
      'Numbers all books, the oldest first, and shows every one.',
      'You want the first of something, or places like in a race.',
    ],
    'PARTITION BY': [
      'ROW_NUMBER() OVER (\n  PARTITION BY author_id ORDER BY year\n)',
      'Begins again with 1 for every author.',
      'You want the newest order of each customer, or the best result of each class.',
    ],
    'SUM( ) OVER': [
      'SELECT day, sold,\n  SUM(sold) OVER (ORDER BY day)\nFROM sales;',
      'Next to every day, how much was sold until then.',
      'You want to see how something grows, day by day.',
    ],
    'CREATE VIEW': [
      'CREATE VIEW new_books AS\nSELECT * FROM books WHERE year > 2020;',
      'After that, SELECT * FROM new_books works, and it is always up to date.',
      'Many people need the same long question.',
    ],
    "''": [
      "WHERE name = 'O''Brien'",
      "Looks for O'Brien, with one quote.",
      "There is a ' in a name or in a text.",
    ],
    'SQL injection': [
      "name = '' OR '1'='1'",
      'The condition is always true, so the program shows all rows, and not one.',
      'You check a program that has a search box or a login.',
    ],
    '?': [
      'db.run(\n  "SELECT * FROM users WHERE name = ?",\n  [name]\n)',
      'Whatever somebody types is only ever a name.',
      'Always, when a value comes from outside. In PostgreSQL it is $1.',
    ],
    'only what they need': [
      'CREATE VIEW for_shop AS\nSELECT id, title FROM books;',
      'The shop sees the titles, and not what the books have cost.',
      'A program or a person needs only a part of the data.',
    ],
    'CREATE UNIQUE INDEX': [
      'CREATE UNIQUE INDEX one_vote\nON votes (person_id, poll_id);',
      'Everybody can vote in many polls, but only once in each.',
      'It is the combination of two columns that may not be there twice.',
    ],
  },
  cyber: {
    phishing: [
      '',
      '"Your package is waiting. Pay $1 now." It wants your card, and there is no package.',
      'A message is in a hurry, and wants a password, money or a click.',
    ],
    "sender's address": [
      '',
      'help@mybank.com.account-check.example is not from mybank.com. Read the end of the address first.',
      'A message says that it comes from your bank, your school or your boss.',
    ],
    grep: [
      'grep "Failed password" auth.log',
      'Shows only the sign-ins that went wrong.',
      'You want to know if somebody is trying to get in.',
    ],
    '| wc -l': [
      'grep "Failed password" auth.log | wc -l',
      'Answers with a number: how many times it went wrong.',
      'Three wrong passwords are a tired person. Three thousand are a robot.',
    ],
    'brute force': [
      '',
      '1234, password, summer... A program can try thousands of them while you read this.',
      'You see many failed sign-ins from one address, and then one that works.',
    ],
    'ufw deny from': [
      'sudo ufw deny from 203.0.113.9',
      'Blocks everything that comes from that address.',
      'One address is attacking you, and you want it to stop now.',
    ],
    hash: [
      '',
      'A good website does not keep your password. It keeps the fingerprint, and compares.',
      'You want to check something without keeping the secret itself.',
    ],
    sha256sum: [
      'sha256sum photo.jpg',
      'Prints 64 letters and numbers. Change one dot in the photo, and all of them are different.',
      'You want to know if a file is still exactly the same, or if a download is the real one.',
    ],
    passphrase: [
      '',
      '"correct" is weak. Four random words, like "lamp river tuba snow", are strong, and easy to remember.',
      'You need a password that you have to type by yourself.',
    ],
    'usermod -L': [
      'sudo usermod -L sam',
      'Locks the password of sam. With -U, it is open again.',
      "Somebody stole Sam's password, and you need time to think.",
    ],
    'two-step sign-in': [
      '',
      'The thief has your password, but not your phone. So they cannot get in.',
      'Turn it on for your email first. Every other password can be reset from there.',
    ],
    diff: [
      'diff old.conf new.conf',
      'Shows only the lines that are different.',
      'Something changed in a long file, and nobody says what.',
    ],
    'chmod o-w': [
      'chmod o-w gates.conf',
      'Other people can no longer change gates.conf.',
      'You find an important file that anybody can write to.',
    ],
    contain: [
      '',
      'Take the infected laptop off the wifi first. Then find out what happened.',
      'Something bad is happening right now.',
    ],
    evidence: [
      'cp auth.log auth-copy.log',
      'Keeps a copy of the log, before anybody cleans up.',
      'You want to know later how they got in.',
    ],
    backup: [
      'cp -r photos /media/usb/photos',
      'Copies the whole folder to a USB drive.',
      'Before anything goes wrong. Afterwards, it is too late.',
    ],
  },
  cyber2: {
    alert: [
      '',
      '"Sam signed in from Brazil." Maybe Sam is on vacation. Maybe it is not Sam.',
      'A tool shows you something odd, and a person has to look at it.',
    ],
    'false alarm': [
      '',
      'Sam really is in Brazil. Close the alert, and write that down.',
      'The same alert will ring again tomorrow, and your note saves somebody ten minutes.',
    ],
    severity: [
      '',
      "A loud alarm about a printer can wait. A quiet one about the boss's account cannot.",
      'Ten alerts are waiting, and you can only begin with one.',
    ],
    escalate: [
      '',
      '"This looks real. Here is what I saw, and when." Then it goes to somebody with more rights.',
      'You are sure that it is serious, or you are not sure and it could be.',
    ],
    baseline: [
      '',
      'Sam signs in at 9, Monday to Friday. So Sunday at 3 a.m. is strange.',
      'You want to notice what is unusual. For that, you need to know what is usual.',
    ],
    cut: [
      "cut -d ' ' -f 2 signins.txt",
      'Shows only the second word of every line.',
      'The lines are long, and you only care about the names.',
    ],
    'uniq -c': [
      'sort names.txt | uniq -c',
      'Shows each name once, with how often it was there.',
      'You want to know who appears the most.',
    ],
    sort: [
      'sort names.txt',
      'Puts the lines in order, from A to Z.',
      'You want to see things that belong together next to each other.',
    ],
    timeline: [
      '',
      '09:02 email opened. 09:03 password typed. 09:10 files copied. Now it is a story.',
      'You have to explain what happened, and in which order.',
    ],
    'cat a b': [
      'cat doors.log signins.log | sort',
      'Joins both logs, and puts the lines in order. It works when every line begins with the time.',
      'Two logs each know a part of the story.',
    ],
    'outgoing traffic': [
      '',
      'A camera that sends 40 GB at night is sending it to somebody.',
      'You are looking for stolen data, or for a device that works for somebody else.',
    ],
    'grep -v': [
      'grep -v office signins.txt',
      'Hides every line with "office" in it, and shows the rest.',
      'Most lines are normal, and you want them out of the way.',
    ],
    'sort -n -k': [
      'sort -n -k 3 traffic.txt',
      'Sorts by the number in the third column. The biggest is at the bottom.',
      'You want to know who sent the most.',
    ],
    'ufw deny out to': [
      'sudo ufw deny out to 203.0.113.9',
      'Nothing on this computer can send to that address any more.',
      'Something inside is talking to a stranger.',
    ],
    'head -n 1': [
      'sort signins.txt | head -n 1',
      'Shows only the first line, which is the earliest one.',
      'You want to know when it all began.',
    ],
    'default password': [
      '',
      'The camera came with admin and admin. So did every other camera of that kind.',
      'You plug in something new: a router, a camera, a printer. Change it first.',
    ],
    report: [
      '',
      '"On Tuesday at 03:12, somebody signed in as Sam. We locked the account at 03:20."',
      'It is over, and your boss, or the next shift, has to understand it in two minutes.',
    ],
    'clean backup': [
      '',
      "They got in on Tuesday. So Monday's backup is good, and Wednesday's has the thief in it.",
      'You are bringing files back after an attack.',
    ],
  },
  cyber3: {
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
  },
  cloud: {
    'the cloud': [
      '',
      'Your photos on your phone are also on a computer in a big building, far away.',
      'You need a computer or space today, and do not want to buy one.',
    ],
    'aws sts get-caller-identity': [
      'aws sts get-caller-identity',
      'Shows the account and the user that you are signed in with.',
      'Something says "access denied", and you may be the wrong user.',
    ],
    instance: [
      '',
      'You rent one for an afternoon, test your website on it, and give it back.',
      'You need a computer that is always on, and not under your desk.',
    ],
    region: [
      '',
      'us-east-1 is in Virginia, and eu-west-1 is in Ireland. Your list only shows one of them.',
      'You choose one close to your visitors. And when something is "gone", you look here first.',
    ],
    'aws configure set region': [
      'aws configure set region eu-west-1',
      'From now on, every command looks at Ireland.',
      'You are tired of typing --region every time.',
    ],
    'aws ec2 describe-instances': [
      'aws ec2 describe-instances',
      'Lists the computers that you rent in this region.',
      'You want to know what is running, and what you are paying for.',
    ],
    'aws ec2 start-instances': [
      'aws ec2 start-instances --instance-ids i-0abc12345def67890',
      'Switches on the computer with that ID.',
      'You stopped it for the weekend to save money, and it is Monday.',
    ],
    bucket: [
      '',
      'my-band-photos-2026 is a good name. photos was taken long ago.',
      'You have many files, like pictures for a website, or backups.',
    ],
    'aws s3 mb': [
      'aws s3 mb s3://my-band-photos-2026',
      'Makes a new, empty bucket. Nobody else can see it.',
      'You start a project, and it needs a place for its files.',
    ],
    'aws s3 cp': [
      'aws s3 cp poster.jpg s3://my-band-photos-2026/',
      'Copies poster.jpg into the bucket. Swap the two, and it comes back.',
      'You want to upload or download a file.',
    ],
    'aws s3 ls': [
      'aws s3 ls s3://my-band-photos-2026',
      'Lists the files in that bucket. Without a name, it lists your buckets.',
      'You want to check if the upload worked.',
    ],
    'public bucket': [
      '',
      'The pictures of an online shop are public. The list of its customers must never be.',
      'You decide who may see a file. When you are not sure, keep it private.',
    ],
    'aws s3api delete-bucket-policy': [
      'aws s3api delete-bucket-policy --bucket my-band-photos-2026',
      'Removes the rules of that bucket, also the one that lets strangers read it.',
      'You find out that a bucket is open to the whole world.',
    ],
    IAM: [
      '',
      'Ada may start computers. Sam may only look at photos. IAM keeps that list.',
      'More than one person uses the same account.',
    ],
    policy: [
      '',
      'AmazonS3ReadOnlyAccess means: you may look at files, and not change them.',
      'You want to give somebody exactly enough rights for their job.',
    ],
    'access key': [
      '',
      'A backup program uses a key to sign in, because it cannot type a password.',
      'A program needs your account. Keep the key out of your code, and out of GitHub.',
    ],
    'aws iam update-access-key': [
      'aws iam update-access-key --user-name sam --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive',
      'Switches that key off. With Active, it works again.',
      'A key may have leaked. Do this first, and look for the reason later.',
    ],
    'aws iam attach-user-policy': [
      'aws iam attach-user-policy --user-name sam --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess',
      'From now on, sam may look at all the files in S3.',
      'Somebody new needs rights. Give the smallest policy that works.',
    ],
    'pay for what you use': [
      '',
      'A computer for one hour can cost a few cents. A big one, forgotten for a month, can cost thousands.',
      'You are planning a project. Set an alarm for the bill before you do anything else.',
    ],
    'aws ec2 terminate-instances': [
      'aws ec2 terminate-instances --instance-ids i-0abc12345def67890',
      'Deletes that computer for good. You cannot get it back.',
      'A test is over, and you do not want to pay for it any more.',
    ],
    'security group': [
      '',
      'Port 443 is open for everybody. Port 22 is only open for the office.',
      'You put a computer online, and decide who may knock.',
    ],
    '0.0.0.0/0': [
      '',
      'A rule for 0.0.0.0/0 on port 443 is a shop with an open door. On port 22, it is an open back door.',
      'You read a security group, and want to know if the whole world may come in.',
    ],
    'aws ec2 revoke-security-group-ingress': [
      'aws ec2 revoke-security-group-ingress --group-id sg-0abc12345def67890 --protocol tcp --port 22 --cidr 0.0.0.0/0',
      'The world can no longer reach port 22.',
      'You find a door that should not be open.',
    ],
    'load balancer': [
      '',
      'Three tills in a supermarket, and somebody who sends you to the shortest line.',
      'One computer is not enough for all of your visitors.',
    ],
    'auto scaling group': [
      '',
      'You say: at least 2, at most 8. At night one of them breaks, and a new one starts by itself.',
      'You want to sleep, even when a computer does not.',
    ],
    'availability zone': [
      '',
      'us-east-1a and us-east-1b are different buildings. If one loses power, the other goes on.',
      'Your website should survive a fire, a flood or a broken cable.',
    ],
    'scale out and in': [
      '',
      'Eight computers on the day of the concert, and two on the day after.',
      'You have busy days and quiet days, and only want to pay for what you need.',
    ],
  },
  docker: {
    image: [
      '',
      'The image called postgres has a whole database in it, ready to start.',
      'You want to use a program without installing it.',
    ],
    container: [
      '',
      'One image of a game server, and three containers from it: three games at once.',
      'You want something to run, and to throw it away later.',
    ],
    'docker images': [
      'docker images',
      'Lists the images that you have, and how big they are.',
      'Your disk is full, or you forgot the name of one.',
    ],
    'docker run -d': [
      'docker run -d --name web nginx',
      'Starts the web server nginx in the background, and calls it web.',
      'You want to try a program in ten seconds.',
    ],
    'docker ps': [
      'docker ps',
      'Lists what is running, with names and ports.',
      'A website is down, and you want to know if it is even running.',
    ],
    '-p 8080:80': [
      'docker run -d -p 8080:80 nginx',
      'Now http://localhost:8080 on your computer shows the website inside.',
      'It is running, and your browser cannot reach it.',
    ],
    'docker stop': [
      'docker stop web',
      'Stops web. You can start it again with docker start web.',
      'You need a break, and not a goodbye.',
    ],
    'docker rm': [
      'docker rm web',
      'Throws the stopped container web away. The image stays.',
      'You want to use the name again, or tidy up.',
    ],
    Dockerfile: [
      'FROM python:3.13-slim\nCOPY game.py .\nCMD ["python", "game.py"]',
      'Three lines, and your game runs on every computer that has Docker.',
      'You want to share a program, and not the trouble of setting it up.',
    ],
    FROM: [
      'FROM node:22',
      'Starts with an image that already has Node.js in it.',
      'It is the first line of a Dockerfile. Choose the one with the language that you use.',
    ],
    'docker build -t': [
      'docker build -t my-game .',
      'Makes an image called my-game from the Dockerfile in this folder. Mind the dot.',
      'You wrote a Dockerfile, or changed your code.',
    ],
    'docker ps -a': [
      'docker ps -a',
      'Also lists the containers that have stopped.',
      'You started something, and docker ps does not show it.',
    ],
    CMD: [
      'CMD ["python", "game.py"]',
      'Runs game.py when somebody starts the container.',
      'Your container stops at once, because nobody told it what to do.',
    ],
    layer: [
      '',
      'You changed one line of code, and the build takes two seconds, because the other steps were kept.',
      'Your builds are slow. Put the steps that rarely change at the top.',
    ],
    'exit code': [
      '',
      'Exited (0): finished. Exited (1): something went wrong. Look at the logs.',
      'A container has stopped, and you want to know if that was a problem.',
    ],
    'docker logs': [
      'docker logs web',
      'Shows everything that web has printed.',
      'It stopped, or behaves strangely, and you want to know why.',
    ],
    '-e NAME=value': [
      'docker run -d -e POSTGRES_PASSWORD=secret postgres',
      'Starts a database, and tells it which password to use.',
      'The same image needs other settings on your computer than on the real server.',
    ],
    'docker exec': [
      'docker exec web ls /etc/nginx',
      'Lists the files in that folder, inside web.',
      'You want to look into the box while it is running.',
    ],
    rebuild: [
      'docker build -t my-game .',
      'Makes the image again, with your new files. Then start a new container from it.',
      'You changed your code, and still see the old version.',
    ],
    'docker cp': [
      'docker cp web:/etc/nginx/nginx.conf .',
      'Copies that file out of web, into this folder.',
      'Something in a container has to be saved, before you throw it away.',
    ],
    'docker volume create': [
      'docker volume create game-data',
      'Makes an empty volume called game-data.',
      'You start something that has to remember things.',
    ],
    volume: [
      '',
      'The game server gets an update, and all the players keep their scores.',
      'Data has to be there tomorrow, even if the container is not.',
    ],
    '-v guestbook:/data': [
      'docker run -d -v game-data:/data my-game',
      'What the program saves in /data goes into the volume game-data.',
      'You start a database, or anything else that saves files.',
    ],
    'docker tag': [
      'docker tag my-game ada/my-game:1.0',
      'Gives the same image a second name, with your user name and a version.',
      'You want to put it online, and the name has to say whose it is.',
    ],
    registry: [
      '',
      'Docker Hub is the biggest one. When you run nginx for the first time, it comes from there.',
      'You want to share an image, or use one that somebody else made.',
    ],
    'docker push': [
      'docker push ada/my-game:1.0',
      'Uploads your image to Docker Hub.',
      'Another computer, or another person, should be able to run it.',
    ],
    'compose.yaml': [
      'services:\n  web:\n    image: nginx\n    ports:\n      - "8080:80"',
      'Describes a container with its image and its port, in a file that you can keep in Git.',
      'Your project needs more than one container, or your docker run line is getting very long.',
    ],
    'docker compose up -d': [
      'docker compose up -d',
      'Starts everything in compose.yaml, in the background.',
      'It is morning, and you want your whole project to run.',
    ],
    'docker compose down': [
      'docker compose down',
      'Stops and removes all of it. The volumes stay.',
      'You are done for today.',
    ],
  },
  regex: {
    'plain text': [
      'cat',
      'Finds "cat" in "a cat", and also in "category".',
      'You know exactly what you are looking for.',
    ],
    '.': ['c.t', 'Finds cat, cot and c-t.', 'One letter could be anything, or is hard to read.'],
    [r`\d`]: [
      r`\d`,
      'In "Room 42", it finds the 4 and the 2.',
      'You are looking for numbers, and it does not matter which.',
    ],
    '+': [
      r`\d+`,
      'In "Room 42", it finds 42 as one piece.',
      'You do not know how long it is, but there is at least one.',
    ],
    [r`\.`]: [
      r`\d+\.\d+`,
      'Finds 3.14, and not 3x14.',
      'You mean a real dot, like in a price or a file name.',
    ],
    '[abc]': ['gr[ae]y', 'Finds gray and grey.', 'There are two or three ways to write something.'],
    '[A-Z]': [
      '[A-Z][a-z]+',
      'Finds words like Rome and Ada, with a capital at the start.',
      'You are looking for names.',
    ],
    '{3}': [
      r`\d{3}-\d{4}`,
      'Finds 555-0142.',
      'You know how long it has to be, like a phone number.',
    ],
    [r`\b`]: [
      r`\bcat\b`,
      'Finds cat, and not category.',
      'You want the whole word, and not a piece of another one.',
    ],
    '[^abc]': [r`[^0-9]`, 'In "12a4", it finds the a.', 'You want to find what does not belong.'],
    '^': [
      '^Error',
      'Finds Error, but only at the start of a line.',
      'In a log, the first word says what kind of line it is.',
    ],
    $: [
      r`\.jpg$`,
      'Finds .jpg, but only at the end of a line.',
      'You have a list of files, and want one kind.',
    ],
    '?': ['colou?r', 'Finds color and colour.', 'Something may be there, or not.'],
    '|': ['cat|dog', 'Finds cat, and finds dog.', 'You are looking for one of a few words.'],
    '.*': [
      'Total.*',
      'Finds "Total: 45 dollars": the word, and the rest of the line.',
      'You know how it begins, and want everything after it.',
    ],
    greedy: [
      '<.*>',
      'In "<b>hi</b>", it takes all of it, and not only <b>.',
      'Your pattern finds much more than you wanted.',
    ],
    '.*?': [
      '<.*?>',
      'In "<b>hi</b>", it finds <b>, and then </b>.',
      'You want to stop at the first end, and not at the last one.',
    ],
    '()': [
      r`(\d+):(\d+)`,
      'In "17:45", it finds the time, and remembers 17 and 45.',
      'You need the pieces, and not only the whole thing.',
    ],
    $1: [
      '$2 $1',
      'After (\\w+) (\\w+) has found "Ada Quill", this turns it into "Quill Ada".',
      'You want to change the order of things in a thousand lines at once.',
    ],
    [r`\w`]: [
      r`\w+`,
      'In "red-hot tea", it finds red, hot and tea.',
      'You are looking for words, and do not care which.',
    ],
    [r`\s`]: [
      r`bus\s+stop`,
      'Finds "bus stop", even with five spaces in between.',
      'People, and scanners, are not careful with spaces.',
    ],
    '{2,4}': [
      r`\b\d{2,4}\b`,
      'Finds 42 and 2026, and not 7.',
      'The length can change a little, and not too much.',
    ],
    'piece by piece': [
      r`^\d+ \w+ \w+$`,
      'First \\d+, then a space and \\w+, then one more. At the end, it finds "14 Harbor Rise".',
      'The pattern is long. Test each piece before you add the next one.',
    ],
  },
  git2: {
    'git config': [
      'git config --global user.name "Ada"',
      'Writes your name in every commit from now on.',
      'You have a new computer, or your commits have the wrong name.',
    ],
    'git clone': [
      'git clone git@github.com:ada/garden.git',
      'Makes a folder garden, with the project and its whole history.',
      'You join a project, or want to try one from GitHub.',
    ],
    'git log': [
      'git log',
      'Shows every commit with its name, time and message. q closes a long list.',
      'You are new in a project, and want to know what happened lately.',
    ],
    'git remote -v': [
      'git remote -v',
      'Shows the address for fetch, and the one for push.',
      'You do not remember where this folder came from.',
    ],
    origin: [
      'git push origin main',
      'Sends the branch main to the place called origin.',
      'You see origin in a command, and wonder what it is.',
    ],
    'git commit -am': [
      'git commit -am "Water the roses"',
      'Saves all changed files that Git knows. New files still need git add.',
      'You changed three files, and all of them belong together.',
    ],
    'git push': [
      'git push',
      'Sends your new commits to the shared project.',
      'Your work is done, and the others need it.',
    ],
    'git fetch': [
      'git fetch',
      'Gets the news from the hub. Your files stay exactly as they are.',
      'You want to look before you merge.',
    ],
    'main..origin/main': [
      'git log main..origin/main',
      'Shows the commits that are on the hub and not on your main.',
      'You fetched, and want to read what is new.',
    ],
    'git pull': [
      'git pull',
      'Brings the newest commits into your branch.',
      'It is morning, and you begin to work.',
    ],
    'git log --graph': [
      'git log --oneline --graph --all',
      'Draws every branch with lines on the left.',
      'You lost track of which branch came from where.',
    ],
    '<<<<<<<': [
      '<<<<<<< HEAD',
      'Below it are your lines, until =======. Then come theirs, until >>>>>>>.',
      'A pull or a merge says CONFLICT.',
    ],
    'git push -u': [
      'git push -u origin roses',
      'Sends the branch roses. After that, git push alone is enough.',
      'You push a new branch for the first time.',
    ],
    'gh pr create': [
      'gh pr create --title "New roses" --body "Red ones"',
      'Asks the team to look at your branch.',
      'Your branch is finished, and main is protected.',
    ],
    'gh pr view': [
      'gh pr view 12',
      'Shows request 12, with all comments.',
      'Somebody has written something about your work.',
    ],
    'gh pr diff': [
      'gh pr diff 12',
      'Shows every line that request 12 would change.',
      'Somebody asks you to look at their work.',
    ],
    'gh pr review': [
      'gh pr review 12 --approve',
      'Says that request 12 is good. --request-changes asks for something else.',
      'You have read all of it, and not only the title.',
    ],
    'gh pr merge': [
      'gh pr merge 12 --merge',
      'Brings request 12 into main on the hub.',
      'It has been approved, and all checks are green.',
    ],
    'git branch -d': [
      'git branch -d roses',
      'Takes the branch away. It refuses if work would get lost.',
      'The branch is merged, and nobody needs it any more.',
    ],
    '.gitignore': [
      'node_modules/',
      'One line in the file .gitignore. Git leaves that whole folder alone.',
      'git status shows hundreds of files that you did not write.',
    ],
    'git rm --cached': [
      'git rm --cached .env',
      'Git forgets .env, and the file stays on your computer.',
      'You committed something that should never have been there.',
    ],
    'git mv': [
      'git mv rose.txt roses.txt',
      'Renames the file, and Git still knows its history.',
      'A name does not fit any more.',
    ],
    'git stash': [
      'git stash',
      'Puts your changes away. git stash pop brings them back.',
      'Something urgent comes up while you are in the middle of a change.',
    ],
    'git branch -a': [
      'git branch -a',
      'Lists your branches, and those on the hub in front of remotes/origin.',
      'Somebody says: it is on my branch.',
    ],
  },
  git3: {
    'git commit --amend': [
      'git commit --amend -m "Water the roses"',
      'Replaces the last commit by one with a better message.',
      'You see the typo one second after you press Enter.',
    ],
    'git restore --staged': [
      'git restore --staged notes.txt',
      'Takes notes.txt out of the next commit. The file does not change.',
      'You typed git add . and it took too much.',
    ],
    'git restore': [
      'git restore roses.txt',
      'Throws away your changes in roses.txt, for good.',
      'You tried something, and it was a bad idea.',
    ],
    'HEAD~2': [
      'git show HEAD~2',
      'Opens the commit that is two steps before the newest one.',
      'You need an older commit, and do not want to look up its code.',
    ],
    'git reset --soft': [
      'git reset --soft HEAD~3',
      'Takes back three commits, and keeps their work ready to save.',
      'You want one good commit instead of three small ones.',
    ],
    'git restore --source': [
      'git restore --source=HEAD~5 roses.txt',
      'Brings roses.txt back as it was five commits ago.',
      'One file was better last week. The others are fine.',
    ],
    'git reset --hard': [
      'git reset --hard HEAD~1',
      'Throws the last commit away, and its changes too.',
      'You want to go back completely, and you are sure.',
    ],
    'git reflog': [
      'git reflog',
      'Shows where you have been, with a code for every step.',
      'Something is gone, and you do not know how that happened.',
    ],
    'git switch --detach': [
      'git switch --detach 4f0c2aa',
      'Shows the whole project as it was at that commit.',
      'You want to try the version from last month.',
    ],
    'detached HEAD': [
      'HEAD detached at 4f0c2aa',
      'You are only visiting. git switch main brings you home.',
      'git status says it, and it sounds worse than it is.',
    ],
    'git branch name code': [
      'git branch rescue 4f0c2aa',
      'Puts the branch rescue on that commit, so that it stays.',
      'You found a lost commit in the reflog.',
    ],
    'git clean': [
      'git clean -n',
      'Shows what would be deleted. Then git clean -f does it.',
      'Your folder is full of files that some program made.',
    ],
    'git rebase': [
      'git rebase main',
      'Puts your commits on top of the newest main.',
      'Your branch is a few days old, and main has moved on.',
    ],
    'git push --force-with-lease': [
      'git push --force-with-lease',
      'Replaces your branch on the hub, unless somebody else pushed to it.',
      'You rebased your own branch after you had pushed it.',
    ],
    'git rebase --abort': [
      'git rebase --abort',
      'Goes back to how it was before the rebase.',
      'There are too many conflicts, or you are tired.',
    ],
    'git rebase --continue': [
      'git rebase --continue',
      'Goes on with the next commit.',
      'You repaired the conflict and added the file.',
    ],
    'git rebase -i': [
      'git rebase -i HEAD~4',
      'Opens a list with your last four commits.',
      'You want to make them tidy before others read them.',
    ],
    'git log --author': [
      'git log --author=Ada',
      'Shows only what Ada did.',
      'Somebody asks what you did this week.',
    ],
    'git log --grep': [
      'git log --grep=roses',
      'Shows commits with roses in the message.',
      'You know what it was about, but not when it was.',
    ],
    'git log -S': [
      'git log -S waterPump',
      'Shows the commits that added or removed waterPump.',
      'A piece of code is gone, and you want to know who took it out.',
    ],
    'git log -- file': [
      'git log --oneline -- roses.txt',
      'Shows the history of one file only.',
      'You want to know how this file became what it is.',
    ],
    'git blame': [
      'git blame roses.txt',
      'Shows name, date and commit in front of every line.',
      'You read a strange line, and wonder why it is there.',
    ],
    'git bisect': [
      'git bisect start HEAD v1.0',
      'Starts a search: HEAD is bad, and v1.0 was good.',
      'It worked once. Now it does not, and nobody knows since when.',
    ],
    'git bisect run': [
      'git bisect run ./test.sh',
      'Tests every step with test.sh until the bad commit is found.',
      'You have a test that fails, and no time to do it by hand.',
    ],
    'git cherry-pick': [
      'git cherry-pick 4f0c2aa',
      'Copies that commit to the branch where you are.',
      'You need one repair from another branch, right now.',
    ],
    'git revert': [
      'git revert 4f0c2aa',
      'Adds a commit that undoes 4f0c2aa. The history stays.',
      'Something bad is in main, and the others have it already.',
    ],
    'git tag -a': [
      'git tag -a v1.2 -m "Spring"',
      'Calls this commit v1.2, for good.',
      'You give a version to other people.',
    ],
    'git push origin v2.0': [
      'git push origin v1.2',
      'Sends the tag v1.2. git push --tags sends all of them.',
      'You made a tag, and nobody else can see it.',
    ],
  },
};
