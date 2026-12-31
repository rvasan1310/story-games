/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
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
};
