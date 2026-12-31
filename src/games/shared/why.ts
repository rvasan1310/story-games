/**
 * Why anybody would want to learn this.
 *
 * `what`, `who` and `after` are on the game's page, for people who have never heard of the tool.
 * `chapters` has one line for the end of each chapter: where that skill turns up in real life.
 * Keep it short, and write it for somebody who is new to all of it.
 */
export interface Why {
  title: string;
  what: string;
  who: string;
  after: string;
  chapters: string[];
}

export const why: Record<string, Why> = {
  linux: {
    title: 'What is Linux?',
    what: 'A system that runs computers, like Windows or macOS. You often control it by typing instead of clicking.',
    who: 'Most websites run on Linux computers, and Android phones are built on it. People in IT and security use it every day.',
    after: 'move around a computer, find files and fix small problems, just by typing.',
    chapters: [
      'A website is down, and its computer is far away. You connect to it, look at its files with these commands, and start the broken program again.',
      'A computer is suddenly very slow. You list what is running, find the program that is stuck, and stop it.',
      'An app crashed at night. You search thousands of lines in its log for the few that say why.',
      '"Permission denied" is one of the most common errors on Linux. Now you know where to look first.',
      'People put commands that they type every day into a script. After that, one word does the whole job.',
    ],
  },
  linux2: {
    title: 'What does a system administrator do?',
    what: 'They keep computers safe and working. They decide who may do what, and which programs run by themselves.',
    who: 'Everybody who looks after a server, and many people who work with the cloud.',
    after:
      'set permissions, repair a program that stopped, and let the computer do a job every night.',
    chapters: [
      'A file with passwords that everybody can read is a real way to get hacked. Checking permissions is one of the first things a security team does.',
      'When somebody new joins a team, you give them the rights for their job, and no more.',
      'A website goes down because one service has stopped. This is how you see that, read why, and start it again.',
      'Nobody sets up a hundred computers by hand. They write one script, and let it go through the list.',
      'Backups usually run in the middle of the night, on a schedule just like this one.',
    ],
  },
  linux3: {
    title: 'What can you do with text in a terminal?',
    what: 'On Linux nearly everything is a text file: settings, logs, lists. A few small tools can search, change and count all of it.',
    who: 'Developers, data people, and everybody who has to find one line in a million.',
    after: 'find anything, change a hundred files at once, and look up what you do not know.',
    chapters: [
      'A folder with four hundred downloads. With a star and three commands you sort it in a minute, and not in an evening.',
      'Nobody remembers every option, also not after twenty years. Looking it up in the manual is a normal part of the job.',
      'A shop had an attack last night. You count which address knocked most often, and block it, before the first coffee.',
      'A company gets a new name. One line changes it in two thousand files, and you check with another line that it worked.',
      'A guide says: set this variable, and add this to your PATH. Many people copy that and hope. You know what it does.',
    ],
  },
  linux4: {
    title: 'What is it like to run a server?',
    what: 'You keep a computer alive that you never see. You watch it, repair it, copy things to it, and teach it to look after itself.',
    who: 'System administrators, cloud and DevOps engineers, and everybody with a small website of their own.',
    after:
      'find out why a computer is slow or full, work on one far away, and write scripts that decide.',
    chapters: [
      'A website is slow on the busiest day of the year. These are the first commands that somebody types.',
      'You set up a new computer. Update, install, unpack, link: on the first day you do all four.',
      'Most servers in the world have no screen and no keyboard. This is how people work with them, every day.',
      'A check that used to take somebody ten minutes every morning is now a script. It only speaks when something is wrong.',
      'Something breaks at night. You find it, repair it, and make sure that it does not come back. That is the whole job, in one evening.',
    ],
  },
  python: {
    title: 'What is Python?',
    what: 'A language for telling a computer what to do. It reads almost like English, so many people start with it.',
    who: 'Scientists, people who work with data and AI, web developers, and anybody who is tired of doing the same thing by hand.',
    after: 'write small programs that decide, repeat and remember things.',
    chapters: [
      'Every message with your name in it, like "Hi Sam, your order has shipped", is made this way.',
      'If the password is right, let them in. If not, say no. Every app is full of small decisions like this.',
      'Renaming one photo is easy. Renaming five thousand is a loop with a few lines.',
      'Programmers put a job into a function once, and then use it everywhere. When it has a mistake, they fix it in one place.',
      'A contact list, a shopping cart, the scores in a game: they are all lists and dictionaries, with loops that go through them.',
    ],
  },
  python2: {
    title: 'What is a real program?',
    what: 'One that reads something, works with it, and gives something back, even when half of what it reads is broken. It is made of small pieces that you can test.',
    who: 'Everybody who works with data: scientists, shops, newspapers, and the people behind every app.',
    after: 'write a program that reads a messy file, does not fall over, and writes a report.',
    chapters: [
      'Search boxes clean what you type in exactly this way, so that " PIZZA " finds pizza.',
      'Counting with a dictionary is how a shop knows its best product, and how a site finds the most used password.',
      'Payment, maps and weather can all fail for a second. Good apps say "try again" and do not crash.',
      'Most jobs with data start like this: open a file, take the lines apart, and add something up.',
      'This is what a junior programmer does in the first week: take a messy file, and write a small tool that turns it into a report.',
    ],
  },
  python4: {
    title: 'What does it mean to think like a programmer?',
    what: 'To cut a problem into steps that are so small that a computer can do them. The commands are easy. Finding the steps is the real work.',
    who: 'Everybody who writes code, and it is what most job interviews test. It also helps with cooking for ten people.',
    after:
      'build a small game, search and sort a list yourself, and write a function that calls itself.',
    chapters: [
      'Remainders are everywhere: the colour of every second line in a table, leap years, and the last digit on a credit card.',
      'A photo filter goes through every row and every column of a picture, and changes one dot at a time.',
      'Even the biggest games are one loop: read what the player does, change the world, draw it again.',
      'When you search a database with a billion names, it finds yours in about thirty looks, because it is sorted.',
      'When you delete a folder, the computer deletes everything in it, and everything in that. It is a function that calls itself.',
    ],
  },
  python3: {
    title: 'What is object-oriented programming?',
    what: 'A way to keep things that belong together in one place: what something is, and what it can do. You describe it once, and then build as many as you need.',
    who: 'Almost everybody who writes bigger programs. Games, apps and websites are full of objects.',
    after:
      'write a class, build objects from it, and say why that beats a pile of loose variables.',
    chapters: [
      'In a game, every enemy is an object from one class. In a shop, every order is. The programmer writes it once, and there can be a million.',
      'A bank account is an object with a balance. Only its own methods may change it, so nobody can take out more than there is.',
      'On your screen, buttons, boxes and pictures are all based on one class. Each one draws itself in its own way.',
      'A playlist has songs, and a song has an artist. Real programs are objects that hold other objects.',
      'Taxi and delivery apps do this all day: they load a list, pick the best driver for each call, and say so when there is nobody.',
    ],
  },
  net: {
    title: 'What is networking?',
    what: 'How computers find each other and talk. It is what happens between your phone and a website.',
    who: 'The people who keep the internet working in schools, hospitals and offices. Security teams need it too.',
    after: 'find out why something is offline, one step at a time.',
    chapters: [
      '"The internet is not working." The first thing that a technician does is ping, to see how far it still works.',
      'When a video call is slow, traceroute shows the way that your data takes, and where it gets stuck.',
      'A new printer or server that nobody can reach often has one wrong number in its address.',
      'When a website has moved and people still land on the old one, the reason is often DNS, the phone book of the internet.',
      'Every open port is a door. Before a server goes online, somebody checks which ones are open, and closes the rest.',
    ],
  },
  net2: {
    title: 'What does a network engineer do?',
    what: 'They give thousands of phones an address, keep groups apart, and share a single way out to the internet.',
    who: 'The people who set up the wifi at schools, stadiums and airports.',
    after:
      'explain how home wifi works, plan the size of a network, and find a problem from the bottom up.',
    chapters: [
      'Your phone gets an address by DHCP every time it joins a wifi network. When the addresses run out, the wifi shows full bars, and nothing loads.',
      'Offices put guests, workers and payment machines on separate networks, so that a guest cannot reach the money.',
      'Your router at home does this right now. All of your devices share one public address.',
      'When nobody can explain a problem, engineers look at the traffic itself. It shows what the computers really said.',
      'Good technicians do not guess. Cable, address, router, name, and then the app: one thing at a time.',
    ],
  },
  net3: {
    title: 'What is inside the walls?',
    what: 'Every office, school and hospital has cabinets full of switches. Somebody has to set them up, and find out why floor nine is offline.',
    who: 'Network technicians and system administrators. The switch language here is close to what Cisco switches use, and those are in very many buildings.',
    after: 'find a broken connection layer by layer, set up a switch with vlans, and stop a loop.',
    chapters: [
      '"The internet is broken" can mean a loose cable or a wrong address. Going floor by floor, you find out which one in minutes.',
      'A page does not open. Is the computer off, is the program not running, or does a firewall block it? One knock tells you.',
      'Your first day in a new office: a cabinet, a switch, and no plan. This is how you find out what is plugged in where.',
      'The cameras, the guests and the payment machines hang on the same switch, and must never see each other.',
      'A loop between switches can stop a whole hospital. It really happened, in Boston, in 2002, and it took days.',
    ],
  },
  net4: {
    title: 'How does the world stay connected?',
    what: 'The internet has no middle. It is thousands of networks that tell each other the way. Here you run one of them.',
    who: 'Network engineers at internet providers, cloud companies and banks, and everybody who runs a website.',
    after:
      'read a routing table, explain BGP and IPv6, repair a certificate, build a tunnel, and share work between servers.',
    chapters: [
      'A digger cuts a cable in the street, and your internet still works. Routers found another way before you noticed.',
      'In 2021 Facebook was gone for six hours, because its routers had stopped telling the world where it was.',
      'Your phone probably has an IPv6 address right now. In many countries most phones do.',
      'The padlock in your browser, and the VPN of your company: how you can talk safely in a cafe.',
      'Big websites are never one computer. And when several things break at once, the calm person with a method wins.',
    ],
  },
  git: {
    title: 'What is Git?',
    what: 'A way to save every version of your work, so that you can go back, or try something without breaking it.',
    who: 'Almost every programmer. It is also how many people work on the same project without overwriting each other.',
    after: 'save your work in steps, look at old versions, and undo a mistake.',
    chapters: [
      'No more "essay_final_v2_REALLY_final". Each commit is a saved step, with a note that says what changed.',
      'Something worked yesterday, and today it does not. Git shows you exactly which lines are different.',
      'A team tries a new idea on a branch. If it does not work, the real project was never touched.',
      'Two people changed the same line. This happens in every team, and a person has to decide what stays.',
      'A bad change is already online. Reverting it is often the quickest way to repair the site.',
    ],
  },
  sql: {
    title: 'What is SQL?',
    what: 'A language for asking questions about information that is kept in tables. That is how most apps keep it.',
    who: 'Developers, analysts, banks, shops and hospitals. It is one of the most useful skills in an office.',
    after: 'find, count, combine and change information in a database.',
    chapters: [
      'When you look up your order in a shop, something like this runs: show me the orders where the customer is you.',
      'Finding every customer whose name starts with "Mc", without the doubles, is one line of SQL.',
      '"How many did we sell in each city?" Offices answer questions like that with GROUP BY, all day long.',
      'Names are in one table and orders are in another. A JOIN puts them side by side.',
      'An UPDATE without a WHERE changes every row. Many people in tech have done that once, and never again.',
    ],
  },
  sql2: {
    title: 'What can SQL do that a list cannot?',
    what: 'It can compare, combine and check. A few good lines answer questions that would take a week with paper.',
    who: 'Data analysts, developers, and people who work with numbers at banks, hospitals and shops. These are the topics that SQL interviews ask about.',
    after:
      'ask a question inside a question, join three tables, compare two lists, and notice when a sum is wrong.',
    chapters: [
      '"Which shops sell less than usual?" That is an average for each shop, and HAVING to keep only the bad ones.',
      'Orders, customers and products are in three tables. Every report in a company joins them.',
      '"Which customers have never bought anything again?" Shops ask that every month, and it is one query.',
      'Two companies become one, and have two lists of customers. Who is on both? Who is missing?',
      'A report says that sales have doubled. Often a JOIN has counted things twice. The person who sees that is worth a lot.',
    ],
  },
  sql3: {
    title: 'Who builds a database, and who protects it?',
    what: 'Somebody has to decide which tables there are, and which mistakes are not possible. Here that is you.',
    who: 'Backend developers, database administrators and security teams. SQL injection is also a topic in the Security+ exam.',
    after:
      'design tables with rules, use transactions, make a slow query fast, and explain how SQL injection works and how to stop it.',
    chapters: [
      'Every app begins like this: which tables, which columns, and what must never happen. Changing it later is much more work.',
      'An online shop writes your address once. A thousand orders point to it, and when you move, one row changes.',
      'You send money to a friend, and the server dies in the middle. Transactions are why it is never just gone.',
      'A page takes nine seconds to load. Very often the answer is one index, and somebody looks like a magician.',
      'Real companies have lost the data of millions of customers through one search box. The fix is a question mark.',
    ],
  },
  cyber: {
    title: 'What is cybersecurity?',
    what: 'Keeping computers, accounts and information safe from people who should not have them.',
    who: 'Security teams in companies, banks, hospitals and governments. The first habits are useful for everybody.',
    after:
      'spot a fake email, read a sign-in log, and know what to do first when something is wrong.',
    chapters: [
      'Many real attacks begin with one email. Looking at the address of the sender takes five seconds.',
      'Computers on the internet get wrong passwords from strangers all day long. The log shows who tries, and how often.',
      'Long passphrases and a second step at sign-in stop most stolen passwords from working.',
      'Security tools compare fingerprints of files all the time. If a file changed and nobody knows why, somebody looks.',
      'Real teams practice this. Stop the damage first, keep the evidence, and then repair.',
    ],
  },
  cyber2: {
    title: 'What does a security analyst do?',
    what: 'They look at alarms all day, and work out which ones are real.',
    who: 'Security operations centers, or SOCs. For many people, it is the first job in security.',
    after: 'sort alarms, find what is unusual in a log, and write a short report.',
    chapters: [
      'Real teams get more alarms than they can read. Knowing which ones can wait is a big part of the job.',
      'A sign-in at 3 a.m. is only strange if you know what a normal night looks like.',
      'One log is a hint. Three logs that agree on the time are a story that you can prove.',
      'Stolen data has to leave through the network. That is why analysts also watch what goes out.',
      'After every incident, somebody writes down what happened, so that it does not happen twice. Clear writing is a security skill.',
    ],
  },
  cyber3: {
    title: 'What does a security audit look for?',
    what: 'Somebody from outside checks if you really do what you say: who can read what, what is weak, and how you prove it.',
    who: 'Auditors, insurers, and the security teams that have to answer them. The Security+ exam covers the same five areas.',
    after:
      'lock up secrets, find and fix weak spots, split a network, search logs, and prove all of it.',
    chapters: [
      'Every website with a padlock, every chat app and every software update uses keys, signatures and certificates like these.',
      'Security teams scan their own networks every week. The hard part is not finding holes. It is choosing which one to fix first.',
      'In big attacks on shops and hospitals, one small computer opened the way to all the others. Walls between networks stop that.',
      'This is the daily work of a security analyst: search the logs, follow one person through them, and turn it into an alert.',
      'Every company that wants a big customer, insurance or a certificate has to show risks, rules and evidence like these.',
    ],
  },
  cloud: {
    title: 'What is the cloud?',
    what: 'Renting computers and storage from a big company, instead of buying your own. AWS, from Amazon, is one of the biggest.',
    who: 'Companies of every size, from a shop with one website to the apps on your phone.',
    after: 'explain what cloud words mean, keep files private, and know why a bill can explode.',
    chapters: [
      'A new company does not buy a server. It rents one, and it is ready in a few minutes.',
      'Files with private information leak again and again because somebody made a bucket public by mistake.',
      'A key that lands on GitHub can be found within minutes. Switch it off first, and ask questions later.',
      'People have woken up to bills of thousands of dollars. Set a budget alarm on your first day.',
      'Shops grow for Black Friday and shrink again on Monday, with a group of computers like this one.',
    ],
  },
  docker: {
    title: 'What is Docker?',
    what: 'A way to pack a program into a box with everything that it needs, so that it runs the same on every computer.',
    who: 'People who build and run websites and apps. It solves an old problem: "But it works on my computer!"',
    after: 'start a program in a box, read why it stopped, and build a box of your own.',
    chapters: [
      'You want to try a database for an hour. You start it in a container, and afterwards you throw it away. Nothing is left on your computer.',
      'A team keeps a Dockerfile next to its code. Somebody new can run the whole project on the first day.',
      'When an app stops at night, "docker logs" is often the first thing that anybody types.',
      'Databases in containers keep their data in volumes. People who forget that do it only once.',
      'One file that starts the website, the database and everything else is how many developers begin their day.',
    ],
  },
  regex: {
    title: 'What is regex?',
    what: 'A way to describe what a text looks like, so that a computer can find it. Like "two letters, a dash and three numbers".',
    who: 'Programmers, security analysts, writers, and people with a very large and messy spreadsheet.',
    after:
      'search for a kind of text instead of one exact word, and change thousands of lines at once.',
    chapters: [
      'Searching a long document for any number, and not for one number, is where most people start.',
      'When a website says "this is not a valid postcode", there is often a pattern like yours behind it.',
      'Analysts search logs with patterns like these, to find every line that starts with an error.',
      'Dates from two countries, in one list? Groups turn them all around in one go.',
      'Forms, search tools and code editors all use patterns that somebody built like this, piece by piece.',
    ],
  },
  git2: {
    title: 'How do people work on one project together?',
    what: 'Everybody has a full copy. You send your commits to a shared place, and get the ones from the others.',
    who: 'Every team that writes software, on GitHub, GitLab or something like it. Writers and scientists use it too.',
    after:
      'join a project on GitHub, work on a branch, ask for a review, and solve a conflict without panic.',
    chapters: [
      'Your first day in a new team. You clone the project, look at who did what, and send your first small change.',
      'Your push is rejected, because somebody was faster. This happens every day, and it takes one minute.',
      'Most teams never write in main directly. They make a branch and a pull request, and somebody else reads it.',
      'Somebody put a password in a public project. Robots find it within minutes. Now you know what to do first.',
      'Four people, three branches, and one report that has to be ready at ten. A normal morning in a team.',
    ],
  },
  git3: {
    title: 'What do you do when Git goes wrong?',
    what: 'Git keeps nearly everything, even what looks deleted. These commands find it, repair it, and make it tidy.',
    who: 'The person in the team that everybody asks for help. That is a good person to be.',
    after:
      'undo nearly any mistake, get lost work back, clean up your commits, and find the one that broke something.',
    chapters: [
      'A typo in a message, a file that you forgot, three commits called "wip". You repair it before anybody sees it.',
      'You did a hard reset, and a day of work is gone. It is not. You find it in the reflog and bring it back.',
      'Your branch is a week old and full of small repairs. You make it tidy before the others have to read it.',
      'It worked last month, and there are three hundred commits since then. Git finds the bad one in nine tests.',
      'A repair has to go live tonight, without the ten unfinished things around it. Pick one commit, tag it, send it.',
    ],
  },
};
