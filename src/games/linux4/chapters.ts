/** The Line to the Valley: part 4 of the Linux story, and the last one. */
import { at, inside, isDir, lines, names, task, tryScript, used } from '../../engine/bash/task';
import { say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { ABEL, boxes, busy, flood, line, scripts, usedNow, withDisk } from './computer';

const june = speaker('JUNE', 300);
const osk = speaker('OSK', 180);
const maple = speaker('MAPLE', 420);
const nell = speaker('NELL', 340);
const wren = speaker('WREN', 240);

export const glossary: Record<string, string> = {
  top: 'shows which programs work the hardest, live. q closes it',
  'ps aux': 'shows every program, with its number (PID)',
  kill: 'asks a program to stop. It needs the PID',
  'kill -9': 'stops a program right now, even if it does not listen',
  'free -h': 'shows how much memory is left',
  'df -h': 'shows how full each disk is',
  'du -sh': 'shows how big each folder is',
  'sort -h': 'sorts sizes such as 48M and 9G in the right order',
  '&': 'at the end of a line: start it behind the terminal',
  jobs: 'shows what you started behind the terminal',
  'Ctrl+Z': 'puts the program on pause',
  bg: 'lets a paused program go on, behind the terminal. fg brings it back',
  nohup: 'keeps a program going after you close the terminal',
  'apt update': 'fetches the newest list of programs',
  'apt search': 'looks in that list',
  'apt install': 'puts a program on the computer',
  'apt upgrade': 'gives every program its newest version',
  'apt remove': 'takes a program off the computer',
  'tar -tzf': 'shows what is in an archive, without opening it',
  'tar -xzf': 'unpacks an archive',
  'tar -czf': 'packs files and folders into one small archive',
  gzip: 'makes one file smaller',
  'zip -r': 'packs a folder in a way that Windows and Mac can open too',
  'ln -s': 'makes a link: a second name that points to a file or folder',
  'ip a': 'shows the addresses of this computer',
  'ping -c 3': 'asks another computer three times if it is there',
  curl: 'fetches a web page or a file, in the terminal',
  'ss -tln': 'shows which ports are open on this computer',
  'ssh-keygen': 'makes a pair of keys: one secret, one to give away',
  'ssh-copy-id': 'gives your public key to another computer',
  ssh: 'opens a terminal on another computer',
  exit: 'closes that terminal, and brings you home',
  scp: 'copies a file to another computer',
  'rsync -av': 'copies a folder, and next time only what changed',
  '#!/bin/bash': 'the first line of a script: bash reads the rest',
  'if [ ]': 'asks a question. The spaces inside the brackets have to be there',
  '-f': 'in [ ]: is there a file with this name?',
  '-gt': 'in [ ]: is this number greater than that one? -lt is less than',
  'exit 1': 'ends a script and says: this went wrong',
  'bash -x': 'runs a script and shows every line before it does it',
  'while read': 'does something for every line of a file',
  'name() { }': 'makes a function: your own command, made of other commands',
  'systemctl status': 'shows if a service is running',
  'journalctl -u': 'shows what a service wrote down',
  'du | sort | tail': 'finds the biggest things on a disk',
  'systemctl restart': 'stops a service, and starts it again',
  'crontab -e': 'opens the list of jobs that run by themselves',
  '*/10 * * * *': 'every ten minutes',
};
export const concepts = [
  '&',
  'Ctrl+Z',
  '#!/bin/bash',
  'if [ ]',
  '-f',
  '-gt',
  'exit 1',
  'while read',
  'name() { }',
  'du | sort | tail',
  '*/10 * * * *',
];

const running = (pid: number) => state.procs.some((p: any) => p.pid === pid);
const job = (name: string, how = 'Running') =>
  state.jobs.some((one: any) => one.command.includes(name) && one.state === how);
const home = '/home/you';
/** The script, wherever the player saved it. */
const found = (name: string) =>
  [`/station/${name}`, `${home}/${name}`].find((path) => at(path)) || '';
/** Tries a script with something changed, and puts it back afterwards. */
function withFile<T>(path: string, t: string | null, what: () => T): T {
  const parts = path.split('/');
  const name = parts.pop()!;
  const folder = at(parts.join('/'))!.d!;
  const old = folder[name];
  if (t === null) delete folder[name];
  else folder[name] = { ...(old || at('/station/level.txt')!), t };
  try {
    return what();
  } finally {
    delete folder[name];
    if (old) folder[name] = old;
  }
}
const heronHas = (test: (name: string, node: any) => boolean): boolean => {
  const walk = (node: any): boolean =>
    Object.entries(node.d || {}).some(([name, child]) => test(name, child) || walk(child));
  return walk(state.machine === 'heron' ? state.root : state.machines.heron.root);
};

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Too hot',
    line: 'The old station has a job again. Its fan screams, its memory is full, and something on it is playing a game.',
    look: 'meadow',
    room: 'fan',
    teach: ['top', 'kill', 'kill -9', 'free -h', 'df -h', 'du -sh', 'jobs'],
    computer: busy,
    intro() {
      say(
        'Three weeks after the first hello. Every evening at nine the forty of you and the seventy-one of them talk, through one old computer under a lake.',
        'Tonight it is hot in the radio room. The fan makes a noise like a small plane, and every word arrives four seconds late.',
      );
      wren('She did that in my time, too. She gets hot when somebody asks too much of her.');
      maple('IT IS NOT ME. I AM POLITE.');
      tip('First question, always: <b>what is this computer doing?</b>');
    },
    steps: [
      task(
        'See which program works the hardest. Close it again with q',
        'top',
        'top',
        (a) => a.args[0] === 'top' && (a.name === 'q' || a.name === '^C'),
        () => {
          say('96 percent, and it is called <b>snake</b>.');
          osk('An animal?');
          tip(
            '<code>top</code> is alive: it changes every few seconds. The one on top uses the most <b>CPU</b>, the part that thinks.',
          );
        },
        lines('top', 'q'),
      ),
      task(
        'Find the number (PID) of snake, without reading the whole list',
        'ps aux | grep snake',
        'ps aux',
        (a) =>
          a.ok && /\b2210\b/.test(a.out) && !/init/.test(a.out)
            ? true
            : used(a, 'ps') && /2210/.test(a.out)
              ? 'It is in there. Let grep find the line for you: <code>ps aux | grep snake</code>'
              : false,
        () => {
          say(
            '<code>/usr/games/snake --auto</code>. Tomas’ game. It has been playing against itself since the day they left, for the high score that you deleted.',
          );
          tip('<code>pgrep snake</code> gives you only the number.');
        },
      ),
      { choice: 'snake' },
      task(
        'Ask program 2210 to stop',
        'kill 2210',
        'kill',
        () => !running(2210),
        () => {
          state.cool = true;
          say('The fan takes a breath, and then a slower one.');
          tip(
            '<code>kill</code> sounds worse than it is. It asks the program to stop, so it can save its things first. <code>pkill snake</code> does the same with the name.',
          );
        },
      ),
      task(
        'It is cooler, but still slow. See how much memory is left',
        'free -h',
        'free -h',
        (a) => a.name === 'free' && a.ok,
        () => {
          say('8 gigabytes, and hardly one available.');
          tip(
            'Look at <b>available</b>, not at <b>free</b>. Linux uses empty memory to remember files, and gives it back when somebody needs it.',
          );
        },
      ),
      task(
        'Find the program that eats the memory, and stop it. This one does not listen',
        'kill -9 1877',
        'kill -9',
        (a) =>
          !running(1877)
            ? true
            : state.deaf === 1877
              ? 'It heard you, and it does nothing. <code>kill -9</code> does not ask.'
              : /mem/.test(a.raw) && used(a, 'ps')
                ? 'There: <b>atlas</b>, number 1877, with 71 percent.'
                : false,
        () => {
          say(
            'The atlas closes. It had every map of the planet open at the same time, "just in case". Abel’s idea.',
          );
          tip(
            '<b>-9</b> gives the program no time to save anything. Ask politely first, and use this only when it does not listen.',
          );
        },
        lines('ps aux --sort=-%mem | head -n 4', 'kill 1877', 'kill -9 1877'),
      ),
      task(
        'Now the disk. How full is it?',
        'df -h',
        'df -h',
        (a) => a.name === 'df' && a.ok,
        () =>
          tip(
            'The <b>h</b> is for <b>h</b>uman: gigabytes, and not a number with eleven digits. You will see it in <code>free -h</code>, <code>ls -lh</code> and <code>du -h</code> as well.',
          ),
      ),
      task(
        'Which folder in /station is the biggest? Put it last',
        'du -sh /station/* | sort -h',
        ['du -sh', 'sort -h'],
        (a) => {
          const rows = a.out.trim().split('\n');
          return used(a, 'du') && /cache$/.test(rows.at(-1)!) && rows.length > 3
            ? true
            : used(a, 'du') && a.ok && /cache/.test(a.out)
              ? 'Those are the sizes. Now in order: <code>| sort -h</code> understands M and G.'
              : false;
        },
        () => {
          say(
            '<b>cache</b>, more than 17 gigabytes. There is a README in it, and it is from Abel: "Everything in here can be made again. Delete it any time."',
          );
          tip(
            '<code>df</code> says <b>that</b> it is full. <code>du</code> says <b>where</b>. You always need both.',
          );
        },
      ),
      task(
        'Delete the cache folder',
        'rm -r cache',
        [],
        () => !at('/station/cache'),
        () => {
          state.space = true;
          say('Seventeen gigabytes of old map pieces are gone, and nobody will ever miss them.');
          maple('THE LINE IS CLEAR. I CAN HEAR THE GOATS.');
        },
      ),
      task(
        'Start ./survey.sh behind the terminal, and check that it is running',
        './survey.sh &',
        ['&', 'jobs'],
        (a) =>
          a.name === 'jobs' && job('survey')
            ? true
            : job('survey')
              ? 'It is running, and you can go on typing. Look at it with <code>jobs</code>'
              : /survey/.test(a.raw) || a.name === '^C'
                ? 'It takes ten minutes, and your terminal has to wait. Stop it with Ctrl+C, and put a <code>&amp;</code> at the end this time.'
                : false,
        () =>
          tip(
            'One terminal, many programs. The <code>&amp;</code> puts it behind you, and the prompt comes back at once.',
          ),
        {
          ...lines('./survey.sh &', 'jobs'),
          onStart: () =>
            osk(
              'Good. Now I need the depth of the lake, the maps for the valley, and somebody to listen at night. All at the same time.',
            ),
        },
      ),
      task(
        'Start ./upload.sh without the &. Then put it on pause, and let it go on behind you',
        './upload.sh',
        ['Ctrl+Z', 'bg'],
        (a) =>
          job('upload')
            ? true
            : job('upload', 'Stopped')
              ? 'It is on pause. <code>bg</code> lets it go on, in the background.'
              : /upload/.test(a.raw)
                ? 'Now it has your terminal. <b>Ctrl+Z</b> puts it on pause.'
                : false,
        () =>
          tip(
            'Everybody forgets the <code>&amp;</code> sometimes. Now you can repair that without starting again. <code>fg</code> does the opposite: it brings the program back to the front.',
          ),
        lines('./upload.sh', '^Z', 'bg'),
      ),
      task(
        'Start ./listen.sh so that it goes on when you close the terminal',
        'nohup ./listen.sh &',
        'nohup',
        (a) =>
          /nohup/.test(a.raw) && job('listen')
            ? true
            : job('listen')
              ? 'It runs, but it stops when you close the window. Put <code>nohup</code> in front.'
              : a.name === '^C'
                ? 'That one needs a <code>&amp;</code> as well, or you have to stay all night.'
                : false,
        () => {
          say(
            'You switch off the screen. The green light stays on. Somebody is listening, and it does not have to be you.',
          );
          tip(
            'For something that must <b>always</b> run, you would make it a service, as you did with the heater.',
          );
        },
      ),
      { choice: 'night' },
    ],
    choices: {
      snake: {
        options: [
          [
            '"Let it finish this round."',
            () => {
              state.trust++;
              say('You wait. It bites itself at 4,102. It was not even close.');
            },
          ],
          [
            '"Tell Tomas on the radio first."',
            () => {
              state.carry.tomas = true;
              say('There is a long silence. "How many points?" says Tomas.');
            },
          ],
          ['"Off with it."', () => maple('EFFICIENT.')],
        ],
      },
      night: {
        options: [
          ['Go to sleep. It runs without you', () => finish('sleep')],
          ['Stay up and listen a little', () => finish('stay')],
          ['Write down for the others what you did', () => finish('notes')],
        ],
      },
    },
    endings: {
      sleep: [
        'It runs without you',
        'You sleep for nine hours. In the morning there is a lake with a depth, a valley with its maps, and a file with one line in it: 03:12, somebody in the valley snores.',
      ],
      stay: [
        'The night line',
        'At two in the morning a very small voice says: "Hello? Are you the snow people?" You say yes. "Okay," says the voice, and goes back to bed.',
      ],
      notes: [
        'A page on the wall',
        '"If she gets hot: top. If she gets slow: free -h. If she stops: df -h." By the end of the week somebody has drawn a snake next to it.',
      ],
    },
    outro: () =>
      say(
        'Two days later a box comes over the radio. It takes six hours to arrive, and its name ends in <b>.tar.gz</b>.',
      ),
  },

  2: {
    name: 'Boxes',
    line: 'The valley sends a present, and you have to open it first. New programs, old programs, and a box to send back.',
    look: 'meadow',
    room: 'boxes',
    teach: ['apt update', 'apt install', 'tar -xzf', 'tar -czf', 'gzip', 'ln -s'],
    computer: boxes,
    intro() {
      say(
        'The snow is only on the hills now. On the table in the radio room there is a list, in June’s handwriting: weather, presents, tidy up.',
      );
      nell(
        'Hi! I am Nell. I do the computers here. I am sixteen, and I have questions, but first: open the box. Oh, and you need a weather program. There are storms in April.',
      );
      osk('Sixteen.');
      june('Be quiet, Osk.');
    },
    steps: [
      task(
        'Fetch the newest list of programs',
        'sudo apt update',
        'apt update',
        (a) =>
          state.fresh
            ? true
            : /are you root/.test(a.err)
              ? 'Programs are for everybody on this computer, so only root may touch them: <code>sudo</code>'
              : false,
        () =>
          tip(
            'This does not install anything. It only learns what there is. Without it, the computer works with a list from last year.',
          ),
      ),
      task(
        'Look in the list for something about the weather',
        'apt search weather',
        'apt search',
        (a) => used(a, 'apt') && /skywatch/.test(a.out),
        () => say('<b>skywatch</b>: reads a weather station and warns you. That sounds right.'),
      ),
      task(
        'Install skywatch',
        'sudo apt install skywatch',
        'apt install',
        () => state.shop.skywatch.have === state.shop.skywatch.version,
        () => {
          state.sky = true;
          say(
            'A small weather house appears on the screen. It says: rain on Thursday. Osk goes outside to check, on a Tuesday.',
          );
          tip(
            'On your phone this is the app store. <b>apt</b> belongs to Debian and Ubuntu. Fedora says <code>dnf</code>, Alpine says <code>apk</code>, and a Mac has <code>brew</code>. The idea is the same.',
          );
        },
      ),
      task(
        'Give all the old programs their newest version',
        'sudo apt upgrade',
        'apt upgrade',
        () =>
          state.shop.openssh.have === state.shop.openssh.version &&
          state.shop.rsync.have === state.shop.rsync.version,
        () => {
          say(
            'Two programs were old, and one of them was <b>openssh</b>, the front door of the whole computer.',
          );
          tip(
            'Most attacks do not need a genius. They use a hole that was closed a year ago, on a computer where nobody typed this.',
          );
        },
      ),
      task(
        'Take snake off this computer',
        'sudo apt remove snake',
        'apt remove',
        () => !state.shop.snake.have,
        () => osk('Rest well, snake.'),
        {
          onStart: () =>
            tip(
              '<b>update</b>, <b>install</b>, <b>upgrade</b>, <b>remove</b>. That is nearly all of it.',
            ),
        },
      ),
      { choice: 'gift' },
      task(
        'Look what is inside gift.tar.gz, without unpacking it',
        'tar -tzf gift.tar.gz',
        'tar -tzf',
        (a) => (isDir('/station/gift') ? true : used(a, 'tar') && /gift\/letter\.txt/.test(a.out)),
        () =>
          tip(
            'The letters: <b>t</b> is look (table), <b>x</b> is unpack (extract), <b>c</b> is pack (create). <b>z</b> means it is also made smaller, and <b>f</b> means: the name of the file comes now.',
          ),
      ),
      task(
        'Unpack it, and read gift/letter.txt',
        'tar -xzf gift.tar.gz',
        'tar -xzf',
        (a) =>
          a.read.includes('letter.txt')
            ? true
            : isDir('/station/gift')
              ? 'It is open. Now read the letter: <code>cat gift/letter.txt</code>'
              : false,
        () => {
          state.open = true;
          say('A recipe. And a question: "We have bees. Do you want bees?"');
          june('Yes. Tell them yes. I do not know where we will put them.');
        },
        lines('tar -xzf gift.tar.gz', 'cat gift/letter.txt'),
      ),
      task(
        'Pack letters and photos into one file: answer.tar.gz',
        'tar -czf answer.tar.gz letters photos',
        'tar -czf',
        () => {
          const files: string[] =
            at('/station/answer.tar.gz')?.pack?.files.map(([name]) => name) || [];
          if (!files.length) return false;
          return files.some((name) => /osk\.txt/.test(name)) &&
            files.some((name) => /hatch\.jpg/.test(name))
            ? true
            : 'The box is there, but something is missing. Both folders have to go in: <b>letters</b> and <b>photos</b>.';
        },
        () => {
          state.answer = true;
          say(
            '"Dear Tomas. Which pan." That is the whole letter. Osk worked on it for two evenings.',
          );
          tip(
            'The name of the new archive comes <b>first</b>, right after the f. If you turn it around, tar tries to write over your files.',
          );
        },
      ),
      task(
        'winter.log is 80 megabytes of cold. Make it smaller',
        'gzip winter.log',
        'gzip',
        () => !!at('/station/winter.log.gz'),
        () =>
          tip(
            '<code>gzip</code> takes <b>one</b> file and puts a smaller one in its place. <code>zcat</code> reads it without unpacking, and <code>gunzip</code> makes it big again.',
          ),
      ),
      task(
        'Nell’s tablet cannot open tar. Pack the folder songs into songs.zip',
        'zip -r songs.zip songs',
        'zip -r',
        () => {
          const files = at('/station/songs.zip')?.pack?.files;
          if (!files) return false;
          return files.some(([name]) => /wav/.test(name))
            ? true
            : 'The folder is in there, but it is empty. <code>-r</code> takes what is inside, too.';
        },
        () => say('Everybody can open a zip: Windows, a Mac, a phone, a sixteen-year-old.'),
      ),
      task(
        'June always needs reports/april/today.txt. Make a link to it here, called today',
        'ln -s reports/april/today.txt today',
        'ln -s',
        () => {
          const link = at('/station') && (at('/station')!.d!.today as any);
          return !link
            ? false
            : link.link && at('/station/today')
              ? true
              : link.link
                ? 'The link is there, but it points at nothing. First the real path, and then the new name.'
                : 'That is a copy, and it will be old tomorrow. <code>ln -s</code> makes a link.';
        },
        () => {
          june('One word. I can remember one word.');
          tip(
            'A link is a sign on a door, and not a second room. If you change <b>today</b>, you change the real file. <code>ls -l</code> shows where it points, with an arrow.',
          );
        },
      ),
      { choice: 'send' },
    ],
    choices: {
      gift: {
        options: [
          [
            '"Look first, and open it later."',
            () => {
              state.trust++;
              maple('CORRECT. EVEN WITH FRIENDS.');
            },
          ],
          [
            '"It is from friends. Open it!"',
            () => june('Then let us at least look what it is. For fun.'),
          ],
          ['"What if it is bees?"', () => osk('It is a file. ... It is a file, is it not?')],
        ],
      },
      send: {
        options: [
          ['Put one more thing in: a mug', () => finish('mug')],
          ['Put in the high score of the snake', () => finish('snake')],
          ['Send it as it is, right now', () => finish('now')],
        ],
      },
    },
    endings: {
      mug: [
        'FIRST ON THE PLANET',
        'You cannot send a mug by radio. So you send a picture of all forty, held up high. Ten minutes later a picture comes back. It is nine old ones, and the words are the same.',
      ],
      snake: [
        '4,102',
        'Tomas reads the number out loud, in the valley, in front of everybody. "I had ninety-nine thousand," he says. And then: "It was alone. You play badly when you are alone."',
      ],
      now: [
        'Six hours',
        'It takes six hours, and you all pretend to do something else. At midnight, the answer is one word, from Tomas. "Big."',
      ],
    },
    outro: () =>
      say(
        'Six hours for one box is too long. Nell says that there is a better way: a line from computer to computer. She says you need a key.',
      ),
  },

  3: {
    name: 'The key',
    line: 'Sit at a computer that is two hundred kilometres away. No password, no window, only a key and a line.',
    look: 'meadow',
    room: 'line',
    teach: ['ping -c 3', 'curl', 'ssh-keygen', 'ssh', 'scp', 'rsync -av'],
    computer: line,
    intro() {
      say(
        'Lena from the workshop has put a mast on the hill. Mira has put one in the valley. In between there is nothing but wet grass, and now a signal.',
      );
      nell(
        'My computer is called heron. Yes, like the word under the desk. Everything here is called heron. Come and visit!',
      );
      maple('ONE STEP AT A TIME. WHO ARE WE? ARE THEY THERE? MAY WE COME IN?');
    },
    steps: [
      task(
        'What is the address of this computer?',
        'ip a',
        'ip a',
        (a) =>
          (a.name === 'ip' && /inet 10\.4/.test(a.out)) ||
          (a.name === 'hostname' && /10\.4/.test(a.out)),
        () =>
          tip(
            '<code>10.4.0.7</code> is yours. <b>127.0.0.1</b> is on every computer in the world, and always means: me.',
          ),
      ),
      task(
        'Ask heron three times if it is there',
        'ping -c 3 heron',
        'ping -c 3',
        (a) =>
          a.ok &&
          state.pinged?.name &&
          /heron|10\.4\.0\.9/.test(state.pinged.name) &&
          a.name === 'ping'
            ? true
            : a.name === '^C' && /heron/.test(a.args[0])
              ? 'It answers, and it would have gone on until summer. With <code>-c 3</code> it stops by itself.'
              : false,
        () => {
          state.up = true;
          say(
            'Three questions, three answers, 48 milliseconds each. Two hundred kilometres, and it is faster than you can blink.',
          );
        },
      ),
      task(
        'heron has a small web page. Fetch http://heron/status',
        'curl http://heron/status',
        'curl',
        (a) => /"goats"/.test(a.out) || (state.saved && /goats/.test(inside(state.saved))),
        () => {
          say('Seventy-one people, twelve goats, and the road is open.');
          tip(
            'No pictures and no buttons, only the text itself. This is how programs talk to each other. <code>-o name</code> saves it in a file, and <code>-I</code> asks only if it works.',
          );
        },
      ),
      task(
        'See which ports are open on your own computer',
        'ss -tln',
        'ss -tln',
        (a) => a.name === 'ss' && a.ok,
        () =>
          tip(
            'Every open port is a door with somebody behind it. 22 is ssh, 80 is the web, 7007 is the beacon. If there is one that you cannot explain, find out what it is.',
          ),
        { onStart: () => maple('BEFORE YOU VISIT ANYBODY, LOOK AT YOUR OWN DOORS.') },
      ),
      task(
        'Make a pair of keys for yourself',
        'ssh-keygen -t ed25519',
        'ssh-keygen',
        () => !!at(`${home}/.ssh/id_ed25519.pub`) || !!at(`${home}/.ssh/id_rsa.pub`),
        () => {
          state.key = true;
          tip(
            'Two files. <b>id_ed25519</b> is the secret half, and it never leaves this computer: not by mail, not in a chat, not on GitHub. <b>id_ed25519.pub</b> is the public half. You may give that one to everybody.',
          );
        },
      ),
      { choice: 'key' },
      task(
        'Give your public key to the user guest on heron',
        'ssh-copy-id guest@heron',
        'ssh-copy-id',
        () => heronHas((name) => name === 'authorized_keys'),
        () => {
          say('It asks for a password, one last time. Nell types it for you, from the other side.');
          nell(
            'From now on your key opens the door. A password can be guessed. That thing cannot.',
          );
        },
      ),
      task(
        'Go to heron as guest, and read welcome.txt there',
        'ssh guest@heron',
        'ssh',
        (a) =>
          a.read.includes('welcome.txt')
            ? true
            : state.machine === 'heron'
              ? 'You are there! Look at the prompt: it says <b>guest@heron</b>. Now read <code>cat welcome.txt</code>'
              : /Permission denied/.test(a.err)
                ? 'You are <b>guest</b> over there: <code>ssh guest@heron</code>'
                : false,
        () => {
          state.there = true;
          say(
            '"Mira is my grandmother. There are 71 of us now." You read it on their screen, in their house, without going outside.',
          );
          tip(
            'Before every command, look at the <b>prompt</b>. It says on which computer you are. The worst mistakes happen on the right command and the wrong computer.',
          );
        },
        lines('ssh guest@heron', 'cat welcome.txt'),
      ),
      task(
        'Come home again',
        'exit',
        'exit',
        () => state.machine === 'kestrel',
        () => say('One word, and you are back under your lake.'),
      ),
      task(
        'Without staying there: ask heron how long it has been on (uptime)',
        'ssh guest@heron uptime',
        [],
        (a) =>
          a.ok && /212 days/.test(a.out) && state.machine === 'kestrel'
            ? true
            : state.machine === 'heron'
              ? 'That works too, but you are standing in their kitchen again. <code>exit</code>, and then put the command behind: <code>ssh guest@heron uptime</code>'
              : /days/.test(a.out)
                ? 'That is this computer. Ask heron: <code>ssh guest@heron uptime</code>'
                : false,
        () =>
          tip(
            'One command, one answer, back at home. With a loop you can ask a hundred computers like this.',
          ),
      ),
      task(
        'Send photo-01.jpg to guest on heron',
        'scp photo-01.jpg guest@heron:',
        'scp',
        () =>
          heronHas((name) => name === 'photo-01.jpg')
            ? true
            : names('/station').some((name) => /@|heron/.test(name))
              ? 'Without the <b>:</b> at the end, scp thinks that it is a file name. Now you have a file called guest@heron. It happens to everybody once.'
              : false,
        () => {
          say(
            'Nine people in front of a hatch. For a while nobody on the other side says anything.',
          );
          wren('Look at Abel’s hair.');
          tip(
            'It is <code>cp</code> with a computer in front: <code>user@computer:folder</code>. It works in the other direction as well.',
          );
        },
      ),
      task(
        'Now the whole folder photos, but only what heron does not have yet',
        'rsync -av photos/ guest@heron:photos/',
        'rsync -av',
        () =>
          heronHas((name) => name === 'osk-in-mud.jpg')
            ? heronHas((name, node) => name === 'photos' && !!node.d?.photos)
              ? 'They arrived, in a folder photos <b>inside</b> the folder photos. With a <code>/</code> at the end, rsync means: what is in it. It is fine this time.'
              : true
            : false,
        () => {
          state.sync = true;
          nell('OSK. The mud! I am putting that one on the wall.');
          tip(
            'Type the same line again and look: it sends nothing. rsync compares both sides first. That is why nearly every backup in the world is made like this. <code>-n</code> shows what it would do, without doing it.',
          );
        },
      ),
      { choice: 'door' },
    ],
    choices: {
      key: {
        options: [
          [
            '"Can I send Nell both files? Just to be safe."',
            () => {
              nell('NO. Sorry. No! Only the one that ends in .pub.');
              tip(
                'Good that you asked. If somebody else ever sees the secret half, you throw the pair away and make a new one.',
              );
            },
          ],
          [
            '"The public one. The other one stays here."',
            () => {
              state.trust++;
              nell('Oh good. The last person asked me for my password.');
            },
          ],
          [
            '"What if I lose it?"',
            () =>
              nell(
                'Then you make a new one, and I delete the old one here. Nobody has to change a password.',
              ),
          ],
        ],
      },
      door: {
        options: [
          ['Give Nell a key to Kestrel, too', () => finish('both')],
          ['First ask the forty', () => finish('ask')],
          ['Invite them. Not by ssh. For real', () => finish('invite')],
        ],
      },
    },
    endings: {
      both: [
        'Two doors',
        'You make her a guest account, and tell her where the rubbish is and which files are private. Four minutes later there is a new file in your folder. It is a drawing of a goat, made of letters.',
      ],
      ask: [
        'A short meeting',
        '"She is sixteen, she runs a computer for seventy-one people, and she would like a key," you say. "Is somebody against it?" Somebody asks if she could have a look at the heating.',
      ],
      invite: [
        'For real',
        'There is a rustle on the other side. A door. Many voices, all at once. Then Nell, a little out of breath: "They say yes. They say yes! How many can we bring?"',
      ],
    },
    outro: () =>
      say(
        'Seven people and a truck, at the end of April, when the road is dry. That is the plan. The lake has not heard about it.',
      ),
  },

  4: {
    name: 'Night shift',
    line: 'You cannot look at the lake all night. A script can. Teach it to decide.',
    look: 'meadow',
    room: 'night',
    teach: ['#!/bin/bash', 'if [ ]', '-f', '-gt', 'bash -x', 'while read', 'name() { }'],
    computer: scripts,
    intro() {
      say(
        'It has rained for six days. The lake is brown, and closer than it was. Somebody goes down to look every hour, and in the morning everybody is grey.',
      );
      june('I am a doctor. I say: sleep. Is there nobody else who can look at a number?');
      maple('I CAN. BUT YOU HAVE TO TELL ME WHAT TO THINK ABOUT IT.');
      tip('So far your scripts did the same thing every time. Now they will <b>decide</b>.');
    },
    steps: [
      task(
        'Write alarm.sh: if there is a file /station/alarm, say ALARM. If not, say quiet',
        'nano alarm.sh',
        ['#!/bin/bash', 'if [ ]', '-f'],
        (a) => {
          const path = found('alarm.sh');
          if (!path)
            return a.name === 'nano' || a.name === 'vim'
              ? 'Nothing was saved. Call it <b>alarm.sh</b>.'
              : false;
          const no = withFile('/station/alarm', null, () => tryScript(path));
          const yes = withFile('/station/alarm', 'wet', () => tryScript(path));
          if (/unexpected|syntax/.test(no.out))
            return `Bash cannot read it: <b>${no.out.split(': ').slice(1).join(': ')}</b>. Every <b>if</b> needs a <b>then</b>, and a <b>fi</b> at the end.`;
          if (/command not found|missing/.test(no.out + yes.out))
            return 'The brackets need air: <code>[ -f /station/alarm ]</code>, with a space after the first and before the last one.';
          if (/quiet/i.test(yes.out) && /quiet/i.test(no.out))
            return 'I put an alarm there to test it, and it still said quiet. Look at the path after <b>-f</b>.';
          if (!/quiet/i.test(no.out))
            return 'There is no alarm now, so it should say <b>quiet</b>. That goes after the <b>else</b>.';
          return /alarm/i.test(yes.out)
            ? true
            : 'With an alarm it should say <b>ALARM</b>. That goes after the <b>then</b>.';
        },
        () => {
          state.script = true;
          say(
            'We tried it twice behind your back: once with an alarm, and once without. It was right both times.',
          );
          tip(
            'Read it out loud: <b>if</b> this is true, <b>then</b> do this, <b>else</b> do that, and <b>fi</b> is "if" backwards. <code>-f</code> asks for a file, and <code>-d</code> asks for a folder.',
          );
        },
        {
          fill: '#!/bin/bash\nif [ -f /station/alarm ]; then\n  echo "ALARM"\nelse\n  echo "quiet"\nfi\n',
          onStart: () =>
            tip(
              'It looks like this:<br><code>if [ -f name ]; then</code><br><code>&nbsp;&nbsp;echo "..."</code><br><code>else</code><br><code>&nbsp;&nbsp;echo "..."</code><br><code>fi</code>',
            ),
        },
      ),
      task(
        'Let alarm.sh run, and start it',
        'chmod +x alarm.sh',
        [],
        (a) => a.ok && /^quiet$/im.test(a.out) && /^(\.\/|\/|~\/).*alarm\.sh$/.test(a.raw),
        () => say('<b>quiet</b>. A good word.'),
        lines('chmod +x alarm.sh', './alarm.sh'),
      ),
      task(
        'Write water.sh: read the number in level.txt. If it is greater than 80 say HIGH, else say fine',
        'nano water.sh',
        '-gt',
        (a) => {
          const path = found('water.sh');
          if (!path)
            return a.name === 'nano' || a.name === 'vim'
              ? 'Nothing was saved. Call it <b>water.sh</b>.'
              : false;
          const say = (level: number) =>
            withFile('/station/level.txt', `${level}\n`, () => tryScript(path).out);
          const [low, edge, high, small] = [say(12), say(80), say(93), say(9)];
          if (/integer expression/.test(low))
            return 'It compared something that is not a number. <code>$(cat level.txt)</code> gives you what is <b>in</b> the file.';
          if (/syntax|unexpected/.test(low))
            return `Bash cannot read it: <b>${low.split(': ').slice(1).join(': ')}</b>`;
          if (/HIGH/i.test(small) && !/HIGH/i.test(low))
            return 'It says that 9 is more than 80. That is what happens with <b>&gt;</b>: it compares words. For numbers it is <code>-gt</code>.';
          if (!/HIGH/i.test(high)) return 'I tried it with 93, and it did not say HIGH.';
          if (!/fine/i.test(low)) return 'I tried it with 12, and it should have said fine.';
          return /HIGH/i.test(edge)
            ? 'So close. At exactly 80 it should still be fine: greater than, <code>-gt</code>, and not <code>-ge</code>.'
            : true;
        },
        () => {
          state.water = true;
          say(
            'We gave it four numbers, and it was right four times. The real one tonight is 86. <b>HIGH.</b>',
          );
          osk('I could have told you that. My socks could have told you that.');
          tip(
            '<code>-gt</code> greater than, <code>-lt</code> less than, <code>-eq</code> equal, <code>-ge</code> greater or equal. For text you use <code>=</code> and <code>!=</code>.',
          );
        },
        {
          fill: '#!/bin/bash\nlevel=$(cat /station/level.txt)\nif [ "$level" -gt 80 ]; then\n  echo "HIGH"\nelse\n  echo "fine"\nfi\n',
          onStart: () =>
            tip(
              'Two pieces that you know already: <code>level=$(cat /station/level.txt)</code> puts the number in a variable, and <code>if [ "$level" -gt 80 ]</code> asks if it is greater than 80.',
            ),
        },
      ),
      { choice: 'boots' },
      task(
        'Abel’s old boots.sh gives an error. Run it so that it shows every line before it does it',
        'bash -x boots.sh',
        'bash -x',
        (a) =>
          /^(bash|sh) -x /.test(a.raw) && /boots/.test(a.raw)
            ? true
            : /boots\.sh/.test(a.raw)
              ? 'Yes, that is the error. Now see what bash sees: <code>bash -x boots.sh</code>'
              : false,
        () => {
          say(
            'Look at the line with the <b>+</b> and the brackets. On the left side of <b>-gt</b> there is nothing. The number was there one line before, in <b>level</b>.',
          );
          tip(
            '<code>-x</code> shows every line <b>after</b> the variables are filled in. When a script does something strange, start here and not with staring.',
          );
        },
        {
          onStart: () =>
            osk(
              'Abel wrote one of those, thirty years ago. It never worked. He said that it needed time.',
            ),
        },
      ),
      task(
        'Repair boots.sh. One word in it is spelled wrong',
        'nano boots.sh',
        [],
        () => {
          const path = '/station/boots.sh';
          if (inside(path) === ABEL) return false;
          const [high, low] = [
            tryScript(path).out,
            withFile('/station/level.txt', '20\n', () => tryScript(path).out),
          ];
          return /boots on/.test(high) && /slippers/.test(low)
            ? true
            : `It still does not work. It says: <b>${high.split('\n')[0]}</b>`;
        },
        () => {
          say('<b>levle</b>. Thirty years, and it was two letters in the wrong order.');
          wren('He is standing next to me. He says that he knew it.');
          tip(
            'A variable that does not exist is not an error in bash. It is just empty. <code>set -u</code> at the top of a script makes it complain, and many people always write that line.',
          );
        },
        { fill: ABEL.replace('levle', 'level') },
      ),
      task(
        'levels.txt has a place and a number on every line. For each, print: place: number',
        'while read place cm; do echo "$place: $cm"; done < levels.txt',
        'while read',
        (a) =>
          a.ok && /^lake: 86\nhall: 3\nkitchen: 0\nroad: 41\n?$/.test(a.out)
            ? /while|awk|sed/.test(a.raw) || a.raw.includes('.sh')
              ? true
              : false
            : /^while read/.test(a.raw) && a.ok
              ? 'Almost. It should look like <b>lake: 86</b>, once for every line.'
              : false,
        () => {
          state.levels = true;
          tip(
            '<code>read place cm</code> takes one line, puts the first word in <b>place</b> and the rest in <b>cm</b>. The <code>&lt; levels.txt</code> at the very end feeds the whole loop. A <b>for</b> goes through words, and a <b>while read</b> goes through lines.',
          );
        },
        { onStart: () => tip('<code>while read place cm; do ... ; done &lt; levels.txt</code>') },
      ),
      task(
        'Write call.sh: it needs a name. Without one, say who? and end with exit 1. With one, say: calling NAME',
        'nano call.sh',
        'exit 1',
        (a) => {
          const path = found('call.sh');
          if (!path)
            return a.name === 'nano' || a.name === 'vim'
              ? 'Nothing was saved. Call it <b>call.sh</b>.'
              : false;
          const [none, one] = [tryScript(path), tryScript(path, 'nell')];
          if (/syntax|unexpected/.test(none.out))
            return `Bash cannot read it: <b>${none.out.split(': ').slice(1).join(': ')}</b>`;
          if (/calling/.test(none.out))
            return 'Without a name it still calls somebody. After "who?" the script has to stop: <code>exit 1</code>';
          if (!/who/i.test(none.out)) return 'I started it without a name, and it did not ask who.';
          if (none.code !== 1)
            return `It asked "who?", and then said that all went well (${none.code}). Other programs only see the number, so end it with <code>exit 1</code>.`;
          if (!/calling nell/.test(one.out))
            return 'I started it with the name nell. It should say: calling nell. The first word is <code>$1</code>.';
          return one.code === 0
            ? true
            : 'With a name it works, but it ends with a number that means "wrong". The <b>exit 1</b> belongs only to the part without a name.';
        },
        () => {
          say(
            'Now it does the right thing, and it also <b>says</b> when it cannot. That is the difference between a script for you and one that other people can use.',
          );
          tip(
            '<code>$1</code> is the first word, <code>$@</code> is all of them, and <code>$#</code> is how many. <code>-z</code> asks if something is empty.',
          );
        },
        {
          fill: '#!/bin/bash\nif [ -z "$1" ]; then\n  echo "who?"\n  exit 1\nfi\necho "calling $1"\n',
          onStart: () => tip('<code>[ -z "$1" ]</code> is true if there was no first word.'),
        },
      ),
      task(
        'Make a function called hi that prints: hi NAME. Then say hi to nell',
        'hi() { echo "hi $1"; }',
        'name() { }',
        (a) =>
          state.functions.hi && a.ok && a.out.trim() === 'hi nell' && /hi nell$/.test(a.raw)
            ? true
            : state.functions.hi && a.name !== 'hi'
              ? 'The shell knows a new word. Try it: <code>hi nell</code>'
              : state.functions.hi
                ? 'It should print: <b>hi nell</b>'
                : /syntax/.test(a.err)
                  ? 'Look at the air again: a space after <b>{</b>, and a <b>;</b> before the <b>}</b>.'
                  : false,
        () => {
          nell('Hi!');
          tip(
            'A function is a small script that lives in your shell. An alias only changes the front of a line. A function can put the word anywhere. Good ones go in <code>~/.bashrc</code>.',
          );
        },
        lines('hi() { echo "hi $1"; }', 'hi nell'),
      ),
      { choice: 'watch' },
    ],
    choices: {
      boots: {
        options: [
          [
            'Wake up everybody',
            () => {
              say('Forty people in pyjamas look at 86 centimetres of brown water. Then at you.');
              june('Next time it can wait until 90.');
            },
          ],
          [
            'Wake up only Osk',
            () => {
              state.trust++;
              osk('I was awake. ... I was nearly awake.');
            },
          ],
          [
            'Look at it again in an hour',
            () => maple('I WILL LOOK. THAT IS WHY YOU ARE WRITING THIS.'),
          ],
        ],
      },
      watch: {
        options: [
          ['Let the script do the night shift, and sleep', () => finish('sleep')],
          ['Show June how it works, line by line', () => finish('june')],
          ['Send it to Nell, and ask what she would change', () => finish('nell')],
        ],
      },
    },
    endings: {
      sleep: [
        'Nobody looks at the lake',
        'It is the first night in a week in which nobody goes down the ladder. At 04:10 the script says HIGH, and at 04:11 it says it again. At 05:00 it says fine. You read all of it at breakfast.',
      ],
      june: [
        'If, then, else',
        'June reads it with her finger on the screen. "If the level is greater than eighty," she says. "But that is just a sentence." "Yes," you say. "That is the secret."',
      ],
      nell: [
        'One comment',
        'It comes back in a minute, with one line changed and a note: "put quotes around $level, otherwise it breaks if the file is empty. everything else is really good. are you a professional?"',
      ],
    },
    outro: () =>
      say(
        'On the 29th the truck leaves the valley, with seven people and two goats. At six in the evening it begins to rain again. This time it does not stop.',
      ),
  },

  5: {
    name: 'Flood night',
    line: 'Rain, a full disk, a dead line, and seven people on the road. Nobody tells you which command to use.',
    look: 'meadow',
    room: 'flood',
    teach: [
      'systemctl status',
      'journalctl -u',
      'du | sort | tail',
      'systemctl restart',
      'crontab -e',
    ],
    computer: flood,
    intro() {
      say(
        'Twenty past nine in the evening. The rain is so loud that you have to shout. Somewhere between the red rock and the lake there is a truck, and the only thing that tells it where the road is, is the line.',
      );
      nell('...estrel? We can’t s... which side of the... hello? He... ');
      say('And then nothing. The green light is off. It has never been off.');
      osk('Do something. Please.');
      tip(
        'Tonight the goals do not tell you <b>how</b>. Everything you need is something you have done before. And there is always more than one way.',
      );
    },
    steps: [
      task(
        'The service is called line. What happened to it?',
        'systemctl status line',
        'systemctl status',
        (a) => /line: (cannot|giving)/.test(a.out),
        () => say('<b>failed</b>. It did not break. It gave up.'),
      ),
      task(
        'Find out why. What did it write down first?',
        'journalctl -u line',
        'journalctl -u',
        (a) => /No space left on device/.test(a.out),
        () => {
          say(
            '<b>No space left on device.</b> Twenty minutes ago the disk was full, and the line had nowhere to put its words.',
          );
          june('In April we made seventeen gigabytes of room!');
        },
      ),
      task(
        'Something has filled the disk. Find the file',
        'sudo du -ah /var /station | sort -h | tail',
        'du | sort | tail',
        (a) =>
          /door\.log/.test(a.out)
            ? true
            : used(a, 'df')
              ? 'Yes, full. That says <b>that</b>, and not <b>where</b>. <code>du</code> and <code>find</code> know where. Do not forget <b>/var</b>, where the logs live.'
              : used(a, 'du') && /cache|station/.test(a.out)
                ? 'It is not in here. Logs that nobody reads live in <b>/var/log</b>.'
                : false,
        () => {
          say(
            '<b>/var/log/door.log</b>, almost thirty gigabytes. The sensor at the lake door has touched water, and it writes that down. Four thousand times a second.',
          );
          tip(
            'This is one of the most common reasons why a real server stops: a log that nobody looked at.',
          );
        },
      ),
      { choice: 'log' },
      task(
        'Keep the last 100 lines of it in ~/door-end.log. Then get rid of the big one',
        'tail -n 100 /var/log/door.log > ~/door-end.log',
        [],
        () => {
          const kept = inside(`${home}/door-end.log`).split('\n').filter(Boolean).length;
          const big = at('/var/log/door.log')?.size;
          if (!big && kept !== 100) {
            return kept
              ? true
              : 'The disk has room again. The last lines are gone, and nobody will know at what time the water came. You write that down, too. Put a note in <b>~/door-end.log</b>.';
          }
          if (kept === 100 && big)
            return 'Saved. Now the big one: it belongs to root, so <code>sudo rm</code>.';
          return kept && kept !== 100 && big
            ? `There are ${kept} lines in it, and Lena asked for 100.`
            : kept === 100 && !big;
        },
        () => {
          state.space = true;
          say(
            `The disk is ${usedNow()}% full. Upstairs, somebody has started to boil water, because that is what people do.`,
          );
          tip('Look at what the log says <b>before</b> you delete it. It is the only witness.');
        },
        lines('tail -n 100 /var/log/door.log > ~/door-end.log', 'sudo rm /var/log/door.log'),
      ),
      task(
        'Bring the line back',
        'sudo systemctl restart line',
        'systemctl restart',
        () => state.services.line.active,
        () => {
          state.lineUp = true;
          say('Green.');
          nell('...llo? KESTREL! We are at a river that is not on the map!');
          wren('That is the old lake road, child. Stay left of it. Left. I have walked it.');
        },
      ),
      task(
        'The water is winning. Set speed=9 in pump.conf, and restart the pump',
        "sed -i 's/speed=2/speed=9/' pump.conf",
        [],
        () => {
          const file = inside('/station/pump.conf');
          const { pump } = state.services;
          if (!/^speed=9$/m.test(file)) return false;
          if (!/^mode=thaw$/m.test(file))
            return 'The speed is right, but the line <b>mode=thaw</b> is gone. Put it back.';
          return pump.log.length > 1
            ? true
            : 'The file is right, and the pump has not read it yet. Services read their settings when they start.';
        },
        () => {
          state.pump = true;
          say(
            'The pump goes up, and up, to a note that you have never heard from it. The water in the hall stops at the second step. It stays there.',
          );
          osk('Come on, old friend.');
        },
        lines("sed -i 's/speed=2/speed=9/' pump.conf", 'sudo systemctl restart pump'),
      ),
      task(
        'This must not happen again. Write ~/watch.sh: say FULL if the disk is over 90 percent, else say OK',
        'nano ~/watch.sh',
        [],
        (a) => {
          const path = found('watch.sh');
          if (!path)
            return a.name === 'nano' || a.name === 'vim'
              ? 'Nothing was saved. It should be <b>~/watch.sh</b>.'
              : false;
          const say = (percent: number) => withDisk(percent, () => tryScript(path).out);
          const [low, high] = [say(40), say(97)];
          if (/syntax|unexpected/.test(low))
            return `Bash cannot read it: <b>${low.split(': ').slice(1).join(': ')}</b>`;
          if (/integer expression/.test(low))
            return 'It got something that is not a plain number. Perhaps there is still a <b>%</b> on it: <code>tr -d %</code> takes it away.';
          if (!/FULL/.test(high))
            return 'I filled the disk to 97 percent to test it, and it did not say FULL.';
          return /FULL/.test(low) || !/OK/.test(low)
            ? 'I tried it with 40 percent, and it should have said only OK.'
            : true;
        },
        () => {
          state.watch = true;
          say('We tried it with an empty disk and with a full one. It was right both times.');
          maple('I COULD HAVE DONE THAT. BUT YOU DID IT IN SEVEN LINES.');
        },
        {
          fill: '#!/bin/bash\nused=$(df / | tail -n 1 | awk \'{print $5}\' | tr -d %)\nif [ "$used" -gt 90 ]; then\n  echo "FULL"\nelse\n  echo "OK"\nfi\n',
          onStart: () =>
            tip(
              'One step at a time. <code>df /</code> shows two lines. The last one has the percentage in column 5, with a <b>%</b> behind it that has to go. Try it on the command line first, and add one piece at a time.',
            ),
        },
      ),
      task(
        'Let the computer run ~/watch.sh every ten minutes, all by itself',
        'crontab -e',
        ['crontab -e', '*/10 * * * *'],
        (a) => {
          const jobs = state.cron.filter((one: string) => one[0] !== '#' && /watch\.sh/.test(one));
          if (!jobs.length)
            return a.name === 'nano' && a.saved ? 'There is no job for watch.sh in it yet.' : false;
          if (!jobs.some((one: string) => /^(\*\/10|0,10,20,30,40,50) \* \* \* \* /.test(one)))
            return 'It is in the list, but not every ten minutes. The first place is for the minutes: <code>*/10 * * * *</code>';
          const path = found('watch.sh');
          return at(path)!.mode & 0o100 ||
            jobs.some((one: string) => /(bash|sh) \S*watch/.test(one))
            ? true
            : 'The job is there, but cron is not allowed to run the script. <code>chmod +x ~/watch.sh</code>';
        },
        () => {
          state.cronDone = true;
          tip(
            'Cron has no screen, so what the script says would be lost. That is what <code>&gt;&gt; ~/watch.log 2&gt;&amp;1</code> at the end is for. You see: every piece from this course turns up again.',
          );
        },
        {
          ...lines('chmod +x ~/watch.sh', 'crontab -e'),
          fill: '*/10 * * * * /home/you/watch.sh >> /home/you/watch.log 2>&1\n',
        },
      ),
      task(
        'If the lake wins, nothing may be lost. Get a copy of the folder crew to heron',
        'rsync -av crew guest@heron:',
        [],
        () =>
          heronHas((name) => name === 'names.txt') ||
          heronHas(
            (_, node) => !!node.pack?.files.some(([name]: [string]) => /names\.txt/.test(name)),
          ),
        () => {
          state.safe = true;
          say('Nine names, now in two places. Whatever the water does tonight.');
          tip(
            'rsync, scp or tar: you decide. A backup only counts if it is <b>somewhere else</b>.',
          );
        },
        {
          onStart: () =>
            tip(
              'You are <b>guest</b> on heron. This is a new night, so it will ask for the password. Nell’s brother is there, and he types it.',
            ),
        },
      ),
      task(
        'They are close, and they cannot see the hatch. There is a service called lamp. Turn it on',
        'sudo systemctl start lamp',
        [],
        () => state.services.lamp.active,
        () => {
          state.lamp = true;
          say('Up on the hill the big lamp comes on. The rain is suddenly made of silver.');
          nell('I SEE IT! I SEE YOU! LEFT, GRANDMA, LEFT!');
          say(
            'Two small lights come around the bend. They bounce. They stop. You hear a door, and then, very clearly, a goat.',
          );
        },
      ),
      { choice: 'hello' },
    ],
    choices: {
      log: {
        options: [
          [
            '"Delete it. Now!"',
            () =>
              say(
                'Your hand is already on the keys. "Wait," says Lena from the ladder. "I need the end of it. When did the water come in?"',
              ),
          ],
          [
            '"Keep the end of it. We need to know when it began."',
            () => {
              state.trust++;
              say(
                '"Yes," says Lena from the ladder. "The last hundred lines. Then get rid of it."',
              );
            },
          ],
          [
            '"Move it somewhere else."',
            () => maple('THERE IS NO SOMEWHERE ELSE. THE DISK IS FULL. THAT IS THE PROBLEM.'),
          ],
        ],
      },
      hello: {
        options: [
          ['Run up the ladder', () => finish('run')],
          ['Stay with the pump until they are inside', () => finish('stay')],
          ['Put the soup on', () => finish('soup')],
        ],
      },
    },
    endings: {
      run: [
        'Forty and seven',
        'You are out of the hatch before Osk. Seven wet people stand in the light of the lamp, and one of them is old and small and has a scarf over her mouth. She looks past you, at the round metal door. "You oiled it," says Wren.',
      ],
      stay: [
        'Still here',
        'You stay. Somebody has to, until it is done. After a while there are steps on the ladder, slow ones, and an old woman sits down in the chair next to you, as if she had only been out for a moment. She looks at the green light. "Still here," says Wren.',
      ],
      soup: [
        'Beans, rice, salt',
        'Six hours, no hurry, the recipe says. So it is not ready. But it is warm, and it smells right, and when Tomas comes in he does not say hello. He takes the spoon. He tastes. He looks at Osk. "Which pan?" he says.',
      ],
    },
    outro() {
      say(
        'In the morning the rain has stopped. The lake is as high as the second step, and no higher. In the kitchen under the ground there are forty-seven people and two goats, and there are not enough mugs.',
        'You arrived on this planet with a computer that you were a little afraid of. Now you find things in it, repair it, teach it, and send it out into the night to look for people. You did not learn that by heart. You looked it up, you tried it, and you tried it again. That is all that anybody does.',
      );
      maple('END OF LOG. ... NO. I DO NOT LIKE THAT. NEW LOG.');
    },
  },
};
