/** The Station Under the Ice: part 3 of the Linux story. */
import { at, here, inside, isDir, lines, names, task, used } from '../../engine/bash/task';
import { findProgram } from '../../engine/bash/run';
import { dir, text } from '../../engine/bash/files';
import { changeMeter, chip, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import {
  computer,
  DOORS,
  ENGINE,
  kestrel,
  messy,
  NOTE,
  NOTES,
  PUMP,
  SYSTEM,
  typedByCrew,
  wet,
} from './computer';
import { tune, tuned } from './radio';

const june = speaker('JUNE', 300);
const osk = speaker('OSK', 180);
const maple = speaker('MAPLE', 420);
const wren = speaker('WREN', 240);

export const glossary: Record<string, string> = {
  pwd: 'says which folder you are in',
  'absolute path': 'a path that starts with / and works from everywhere',
  'ls -a': 'shows everything here, also the hidden files. Their names start with a dot',
  'mkdir -p': 'makes a folder, and the folders above it if they are missing',
  '*': 'stands for any letters. *.jpg is every name that ends in .jpg',
  cp: 'copies files. The last word is where they go',
  'cp -r': 'copies a folder with everything in it',
  mv: 'moves a file, or gives it a new name',
  rm: 'deletes a file, for good',
  'rm -r': 'deletes a folder with everything in it, for good',
  man: 'opens the manual of a command',
  '--help': 'a short list of what a command can do',
  'ls -lt': 'a long list, with the newest file first',
  less: 'reads a long file, one screen at a time',
  'tail -f': 'shows the end of a file, and every new line as it comes',
  'Ctrl+C': 'stops the program that has your terminal',
  nano: 'a simple editor. ^O saves and ^X closes',
  vim: 'an editor that is on almost every server. i to type, Esc to stop typing',
  ':wq': 'in vim: save and close. :q! closes without saving',
  history: 'the commands that were typed in this account',
  which: 'says where a command lives',
  'wc -l': 'counts lines',
  'grep -i': 'finds lines, in big and small letters',
  'grep -c': 'counts the lines it finds',
  'grep -v': 'shows the lines that do NOT have the word',
  'grep -rn': 'looks through every file in a folder, and shows the line numbers',
  'grep -E': 'finds more than one thing: "this|that"',
  cut: 'keeps one column. -d, says where to cut and -f4 says which piece',
  sort: 'puts lines in order',
  'uniq -c': 'counts lines that are the same and next to each other',
  'sort -nr': 'sorts by number, the biggest first',
  tail: 'shows the last lines. tail -n 1 shows one',
  tr: 'changes one letter into another, everywhere',
  'sed -n': "shows only some lines: sed -n '5,8p'",
  'sed s': "replaces text: sed 's/old/new/'",
  'sed -i': 'replaces text inside the file itself',
  awk: "takes columns: awk '{print $1}' shows the first one",
  'awk condition': "keeps lines where something is true: awk '$2 > 100'",
  'awk END': 'does something once, after the last line. Good for a sum',
  'find -name': 'finds files by name, in this folder and all folders inside it',
  'find -size': 'finds files by size. +10M is bigger than 10 megabytes',
  xargs: 'turns lines into words behind another command',
  diff: 'shows what is different between two files',
  'name=value': 'saves a value in a variable. No spaces around the =',
  '"$name"': 'puts the value there. The quotes keep it in one piece',
  '$( )': 'runs a command, and puts what it says right here',
  export: 'lets the programs that you start see a variable',
  PATH: 'the list of folders where the shell looks for commands',
  alias: 'your own short name for a command',
  '~/.bashrc': 'a file that the shell reads every time it starts',
  source: 'runs a file in this shell, so that its settings stay',
  '2>': 'sends only the errors somewhere else',
  '/dev/null': 'a hole. What goes in is gone',
  '2>&1': 'sends the errors to the same place as the rest',
  '$?': 'the number that the last command left behind. 0 means it went well',
  '&& ||': 'and then, or else: the next one runs only if this one went well, or badly',
  tee: 'shows the text and saves it too',
};
export const concepts = [
  'absolute path',
  '*',
  '--help',
  'Ctrl+C',
  'vim',
  ':wq',
  'sed s',
  'awk condition',
  'awk END',
  'find -name',
  'find -size',
  'name=value',
  '"$name"',
  '$( )',
  'PATH',
  '~/.bashrc',
  '2>',
  '/dev/null',
  '2>&1',
  '$?',
  '&& ||',
  'export',
];

const crewHome = () => names('/station/crew').length === 9;
const TMP = ['a1.tmp', 'a2.tmp', 'render.tmp'];

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'The hatch',
    line: 'The snow melts, and there is a door in the ground. Somebody lived here before you.',
    look: 'thaw',
    room: 'hatch',
    teach: ['pwd', 'mkdir -p', '*', 'cp -r', 'mv', 'rm -r'],
    computer: () => computer(messy()),
    intro() {
      say(
        'Spring comes to Halcyon in one loud night. In the morning half of the snow is gone, and Osk is standing in the mud next to the lake, looking down.',
      );
      osk('That is a door.');
      say(
        'It is. A round metal hatch in the ground, with rust on it. You are the first forty people on this planet. Everybody knows that. It is on the mugs.',
        'Under the hatch there is a ladder, and under the ladder there is a hall. The lights come on, one by one, as if they had been waiting.',
      );
      maple(
        'THERE IS A COMPUTER HERE. IT IS CALLED KESTREL. IT RUNS LINUX. IT IS OLDER THAN I AM.',
      );
      june('How long will the lights last?');
      maple('I DO NOT KNOW. SAVE WHAT YOU CAN. START WITH: WHERE ARE WE?');
    },
    steps: [
      task(
        'Ask the computer which folder you are in',
        'pwd',
        ['pwd', 'absolute path'],
        (a) => used(a, 'pwd'),
        () => {
          say(
            '<code>/home/you</code>. The computer has a guest account, and its name is "you". That is a little too friendly for a door in the ground.',
          );
          tip(
            'This is an <b>absolute path</b>: it begins with <code>/</code>, the top of the whole computer. A path like that works from everywhere.',
          );
        },
      ),
      task(
        'Go to /station and show everything in it, also what is hidden',
        'cd /station',
        'ls -a',
        (a) =>
          here() !== '/station'
            ? a.name === 'ls'
              ? 'Go there first: <code>cd /station</code>'
              : false
            : a.out.includes('.letter')
              ? true
              : a.name === 'ls' && a.ok
                ? 'That is a lot. But hidden files need <code>-a</code>.'
                : false,
        () => {
          state.seen = true;
          say('Photos, logs, maps, rubbish. Whoever lived here did not clean up on the last day.');
          june('That is what a home looks like when people leave in a hurry.');
          tip(
            'Names that start with a dot are <b>hidden</b>. Plain <code>ls</code> does not show them, so that you do not trip over them every day.',
          );
        },
        lines('cd /station', 'ls -a'),
      ),
      { choice: 'letter' },
      task(
        'In one go, make the folders ~/rescue/photos and ~/rescue/logs',
        'mkdir -p ~/rescue/photos ~/rescue/logs',
        'mkdir -p',
        (a) =>
          isDir('/home/you/rescue/photos') && isDir('/home/you/rescue/logs')
            ? true
            : /No such file/.test(a.err)
              ? 'There is no <b>rescue</b> yet, so nothing can go inside it. <code>-p</code> makes the parents too.'
              : a.name === 'mkdir' && a.ok
                ? 'Good. You need both: photos <b>and</b> logs.'
                : false,
        () => {
          tip('<code>~</code> is short for your own folder, <code>/home/you</code>.');
        },
      ),
      task(
        'Copy all four photos to ~/rescue/photos with one command',
        'cp *.jpg ~/rescue/photos',
        ['*', 'cp'],
        (a) => {
          const saved = names('/home/you/rescue/photos').filter((name) => /\.jpg$/.test(name));
          return saved.length === 4
            ? true
            : saved.length
              ? `${saved.length} of 4 are safe. <code>*.jpg</code> means: every name that ends in .jpg.`
              : a.name === 'cp' && a.ok
                ? 'They went somewhere else. The last word is the place where they should go.'
                : false;
        },
        () => {
          state.photos = true;
          say(
            'The first picture: nine people in front of the hatch, squinting at the sun. They look pleased with themselves.',
          );
          osk('Nine. So where are they?');
          tip(
            'The shell fills in the <code>*</code> <b>before</b> cp starts. To see what it will be, try <code>ls *.jpg</code> first.',
          );
        },
      ),
      task(
        'Copy the whole folder crew to ~/rescue',
        'cp -r crew ~/rescue',
        'cp -r',
        (a) =>
          names('/home/you/rescue/crew').length === 9
            ? true
            : /omitting/.test(a.err)
              ? 'cp skips folders. With <code>-r</code> it goes inside and takes everything.'
              : false,
        () => {
          say('Nine small files, one for each. Ines, captain. Wren, radio. Tomas, cook.');
          chip('map-FINAL-final2.txt');
        },
      ),
      task(
        'Give map-FINAL-final2.txt a normal name: map.txt',
        'mv map-FINAL-final2.txt map.txt',
        'mv',
        () => !!at('/station/map.txt') && !at('/station/map-FINAL-final2.txt'),
        () => {
          state.map = true;
          maple('I FEEL BETTER NOW.');
          tip(
            'There is no command for a new name. In Linux, that is the same as moving a file to the same place with another name.',
          );
        },
      ),
      task(
        'Move all four logs to ~/rescue/logs',
        'mv log-*.txt ~/rescue/logs',
        [],
        () => {
          const saved = names('/home/you/rescue/logs').filter((name) => /^log-/.test(name)).length;
          const left = names('/station').filter((name) => /^log-/.test(name)).length;
          return saved === 4 && !left
            ? true
            : saved === 4
              ? 'They are copied, but the old ones are still here. <code>mv</code> moves them.'
              : false;
        },
        () => {
          say(
            'The last one is from day 70. "Ines has called everybody together. No joking today."',
          );
          tip(
            'Careful with <code>*</code>: here, <code>*.txt</code> would have taken the map as well. <code>log-*.txt</code> takes only the logs.',
          );
        },
      ),
      task(
        'Delete the three .tmp files, and nothing else',
        'rm *.tmp',
        'rm',
        () =>
          TMP.every((name) => !at(`/station/${name}`))
            ? true
            : TMP.some((name) => !at(`/station/${name}`))
              ? 'Not all of them are gone yet. <code>*.tmp</code> takes every one.'
              : false,
        () => {
          tip(
            'Linux has no trash can. <code>rm</code> does not ask, and nothing comes back. Good habit: type <code>ls *.tmp</code> first, look at the list, and only then change <b>ls</b> to <b>rm</b>.',
          );
          if (!at('/station/map.txt') || !crewHome())
            say(
              'Something else went with them. June saw it, and says nothing. You saw that she saw.',
            );
        },
        {
          onStart: () => tip('The disk is almost full of rubbish, and it is old. Make some room.'),
        },
      ),
      task(
        'Delete the folder junk with everything in it',
        'rm -r junk',
        'rm -r',
        (a) =>
          !at('/station/junk')
            ? true
            : /Is a directory|not empty/.test(a.err)
              ? 'It is a folder, and it is not empty. <code>-r</code> goes inside first.'
              : false,
        () => {
          say(
            'Somebody named Tomas had a high score of 99,120 in something. Now nobody will ever beat it.',
          );
          tip(
            'You will see <code>rm -rf</code> in many guides. The <b>f</b> means: never complain. Before you press Enter on one of those, read the path twice.',
          );
          say('Behind the wall something hums, stops, and hums again. The lights blink.');
          june('We have it all on your side. Do we go up?');
        },
      ),
      { choice: 'leave' },
    ],
    choices: {
      letter: {
        options: [
          [
            'Read .letter out loud, for everybody',
            () => {
              state.carry.letter = 'all';
              state.trust++;
              say(
                '"To whoever opens the hatch. We did not die down here. Please do not be sad in our kitchen. The rest is in the radio room. W."',
              );
              osk('I was not sad. I was thinking about the kitchen.');
            },
          ],
          [
            'Read it first, alone',
            () => {
              state.carry.letter = 'you';
              say(
                'It says that they did not die here, and that the rest is in the radio room. It is signed with a W. You keep it to yourself for now, and June sees that you do.',
              );
            },
          ],
          [
            'Leave it. It is a letter',
            () => {
              state.carry.letter = 'closed';
              say('Somebody hid it. You copy it later, and you do not open it today.');
              june('There is a W on it. I can wait for a W.');
            },
          ],
        ],
      },
      leave: {
        options: [
          ['Go up now. You have what you came for', () => finish('up')],
          [
            'Stay ten minutes longer, and find the radio room',
            () => {
              changeMeter(-6);
              finish('radio');
            },
          ],
          ['Leave the lights on, and a mug of tea on the table', () => finish('tea')],
        ],
      },
    },
    endings: {
      up: [
        'Nine faces',
        'You climb out into the sun with nine strangers in your pocket. That evening the photos go around the kitchen, from hand to hand. Forty people look at nine, and nobody says the thing about the mugs.',
      ],
      radio: [
        'The room behind the kitchen',
        'It is there, behind a door with a drawing of a bird. A chair, a headset, a small green light. The light is on. It has been on the whole time.',
      ],
      tea: [
        'Somebody was here',
        'It is a silly thing to do. June does not laugh. She puts a second mug next to it, "because nobody drinks tea alone," and you leave the hatch open a little.',
      ],
    },
    outro: () =>
      say('At night MAPLE wakes you up. KESTREL IS MAKING A SOUND, it says. IT IS NOT THE PUMP.'),
  },

  2: {
    name: 'Read the manual',
    line: 'The pump under the lake is angry. Nobody here has ever used this computer, but it knows how to help itself.',
    look: 'thaw',
    room: 'pump',
    teach: ['man', '--help', 'less', 'Ctrl+C', 'nano', ':wq', 'history'],
    computer: () =>
      computer(
        kestrel({
          logs: dir({
            'engine.log': text(ENGINE, { time: 100000 }),
            'doors.log': text('03-02 the doors are fine\n', { time: 60000 }),
            'beans.log': text('02-20 the beans are up\n', { time: 50000 }),
          }),
          'pump.conf': text(PUMP),
          'sign.txt': text(NOTE),
          radio: dir({
            'heartbeat.log': text(
              [...Array(6)].map((_, i) => `09:0${i} still here`).join('\n') + '\n',
            ),
          }),
          tools: dir({
            beacon: text('(a program)\n', { mode: 0o755, program: 'beacon' }),
          }),
        }),
        {
          cwd: ['station'],
          vars: {
            HOME: '/home/you',
            USER: 'you',
            SHELL: '/bin/bash',
            PATH: '/usr/bin:/station/tools',
          },
          typedLines: [...typedByCrew],
          programs: {
            beacon: (_: string[], io: any) => io.out('beacon: on. Sending since 03-18.\n'),
          },
        },
      ),
    intro() {
      if (state.carry.e1 === 'radio')
        say('This time you know where the radio room is. The small green light is still on.');
      else
        say(
          'The sound comes from a door that you had not opened, with a drawing of a bird on it. A radio room.',
        );
      say(
        'You go down again at first light. The floor of the hall is wet. Somewhere below, the pump of the lake door coughs like an old man.',
      );
      osk('Can you fix it?');
      say(
        'You have never seen this computer before yesterday. But that is less of a problem than it sounds.',
      );
      maple('NOBODY KNOWS EVERY COMMAND. PEOPLE WHO LOOK CLEVER KNOW WHERE TO LOOK.');
    },
    steps: [
      task(
        'Open the manual of ls',
        'man ls',
        'man',
        () => state.manual === 'ls',
        () => {
          tip(
            'Every manual page is built in the same way: <b>NAME</b>, how you write it, and then the options. You never read all of it. Look for the one word that you need. Here: <b>sort by time</b>.',
          );
        },
      ),
      task(
        'List the folder logs, long, with the newest file first. The manual says how',
        'ls -lt logs',
        'ls -lt',
        (a) =>
          a.name === 'ls' && a.ok && /engine[^]*doors[^]*beans/.test(a.out) && /rw/.test(a.out)
            ? true
            : a.name === 'ls' && a.ok
              ? /rw/.test(a.out)
                ? 'Long, yes, but this is by name. In the manual, look for "sort by time".'
                : 'Add <code>-l</code> for the long list, with dates.'
              : false,
        () => {
          say('<b>engine.log</b> is the newest. That is where the people were busy at the end.');
        },
      ),
      task(
        'Read logs/engine.log one screen at a time',
        'less logs/engine.log',
        'less',
        (a) =>
          a.read.includes('engine.log') && a.name === 'less'
            ? true
            : a.read.includes('engine.log')
              ? 'You saw it all fly past. For long files there is <code>less</code>. It stops after every screen.'
              : false,
        () => {
          say(
            'The last two lines are not from the pump. They are from somebody called Abel. "If the lake wins, set mode=thaw in pump.conf." And: "Goodbye, pump. You were the best of us."',
          );
          osk('I like him.');
          tip(
            'In the real less, Space goes on, <b>/word</b> searches, and <b>q</b> closes. The manual opens in less too, so <b>q</b> gets you out of there as well.',
          );
        },
      ),
      task(
        'Follow radio/heartbeat.log while it grows, and then stop with Ctrl+C',
        'tail -f radio/heartbeat.log',
        ['tail -f', 'Ctrl+C'],
        (a) => a.name === '^C' && /^tail/.test(a.args[0]),
        () => {
          say(
            'Still here, still here, still here. One line every minute, for years, to nobody. That was the sound.',
          );
          tip(
            '<b>Ctrl+C</b> is the most useful key in a terminal. If something hangs, or never ends, or you do not know what you started: Ctrl+C.',
          );
        },
        {
          ...lines('tail -f radio/heartbeat.log', '^C'),
          onStart: () =>
            tip(
              '<code>tail -f</code> shows the end of a file and keeps waiting for more. It will never stop by itself.',
            ),
        },
      ),
      { choice: 'heart' },
      task(
        'Ask sed for its short help. You will need it one day',
        'sed --help',
        '--help',
        () =>
          state.helped === 'sed'
            ? true
            : state.helped || state.manual
              ? 'That works for every command. Now for sed.'
              : false,
        () => {
          say(
            'It is a small wall of words. You do not understand half of it, and that is fine. You know now that the wall is there.',
          );
          tip(
            '<code>--help</code> is quick, <code>man</code> is complete. Both work without the internet, 2,000 metres under a mountain or on a train.',
          );
        },
      ),
      task(
        'Open pump.conf in nano, change mode=ice to mode=thaw, and save it',
        'nano pump.conf',
        'nano',
        (a) =>
          /^mode=thaw$/m.test(inside('/station/pump.conf'))
            ? /^speed=2$/m.test(inside('/station/pump.conf'))
              ? true
              : 'The mode is right, but the line <b>speed=2</b> is gone. Put it back.'
            : a.name === 'nano'
              ? 'Closed, but the file still says something else. It needs a line that is exactly <b>mode=thaw</b>, and you have to save.'
              : false,
        () => {
          state.thaw = true;
          say(
            'For a second nothing happens. Then the pump clears its throat, and the hum goes deep and even. The water on the floor finds the drain and leaves without a word.',
          );
          osk('Goodbye, pump. Hello, pump.');
          tip(
            'In nano, <b>^</b> means Ctrl. So <b>^O</b> saves (write <b>O</b>ut) and <b>^X</b> closes. The two lines at the bottom always tell you.',
          );
        },
        { fill: PUMP.replace('ice', 'thaw') },
      ),
      task(
        'In vim, finish the last line of sign.txt: the beacon is on',
        'vim sign.txt',
        ['vim', ':wq'],
        (a) =>
          /^the beacon is on$/m.test(inside('/station/sign.txt'))
            ? true
            : a.name === 'vim'
              ? 'The last line should be: <b>the beacon is on</b>. Press <b>i</b> to type, <b>Esc</b> when you are done, and then <b>:wq</b>.'
              : false,
        () => {
          say('Somebody stopped typing in the middle of a word. Now the sentence is finished.');
          tip(
            'Now you can do what thousands of people search for every day: get out of vim. <b>Esc</b>, then <b>:wq</b> to save, or <b>:q!</b> to throw it all away. Many servers have nothing else than vim, so it is worth knowing.',
          );
        },
        {
          fill: NOTE.replace('is of\n', 'is on\n'),
          onStart: () => {
            say(
              'On the wall screen a sentence stops in the middle. The file is still open in somebody’s head.',
            );
            tip(
              'vim is strange at first. When it opens, letters are commands. Press <b>i</b> to type (insert), <b>Esc</b> to stop typing, and <b>:wq</b> to save and quit.',
            );
          },
        },
      ),
      task(
        'See what was typed in this account before you came',
        'history',
        'history',
        (a) => used(a, 'history'),
        () => {
          say(
            'The top of the list is not yours. Somebody read the engine log, copied the radio files "to truck", and switched on a thing called <b>beacon</b>. Then: exit.',
          );
          june('The last person who sat in that chair.');
          tip(
            'Arrow up brings back the last line, and <code>!!</code> stands for all of it. The classic: you forgot sudo, so you type <code>sudo !!</code>',
          );
          chip('beacon');
        },
      ),
      task(
        'Find out where the command beacon lives',
        'which beacon',
        'which',
        (a) => (used(a, 'which') || used(a, 'type')) && a.out.includes('/station/tools/beacon'),
        () => {
          say('<code>/station/tools/beacon</code>. A home-made program, and it is running.');
          maple(
            'IT SENDS ONE SENTENCE, ALL DAY, IN ALL DIRECTIONS. WE NEVER LISTENED ON THAT CHANNEL.',
          );
        },
      ),
      { choice: 'beacon' },
    ],
    choices: {
      heart: {
        options: [
          [
            'Leave it on. It has worked so hard',
            () => {
              state.trust++;
              say('It costs almost nothing. 09:12 still here.');
            },
          ],
          [
            'Write your names on a paper, and put it on the screen',
            () => {
              state.carry.paper = true;
              say(
                'Forty names, because Osk says that half a list is rude. "Still here" is true again now.',
              );
            },
          ],
          ['Say nothing, and keep reading', () => say('You have a wet floor. The heart can wait.')],
        ],
      },
      beacon: {
        options: [
          ['Listen to the beacon first, all of it', () => finish('listen')],
          ['Switch it off. You do not know who hears it', () => finish('off')],
          ['Call June and Osk, and decide it together', () => finish('three')],
        ],
      },
    },
    endings: {
      listen: [
        'One sentence',
        'You put the headset on. A voice, a little tired: "This is Kestrel station. We are nine. We have gone to a better place, and we do not mean that the way it sounds." Then it starts again.',
      ],
      off: [
        'Quiet',
        'You switch it off, and the silence is worse. Eleven minutes later you switch it on again. "Good," says June, who has been standing behind you for ten of them.',
      ],
      three: [
        'Three heads, one headset',
        'You all lean in, ear to ear to ear. A voice says that they are nine, and that they have gone to a better place, "and we do not mean that the way it sounds." Osk laughs so hard that he misses the end.',
      ],
    },
    outro: () =>
      say(
        'There is a file with every door in the station, and who went through it. It has hundreds of lines. Somewhere in there, nine people leave.',
      ),
  },

  3: {
    name: 'The last one out',
    line: 'A door that wrote down everything. Hundreds of lines, one question: who left, and when?',
    look: 'thaw',
    room: 'doors',
    teach: ['wc -l', 'grep -i', 'grep -v', 'grep -rn', 'cut', 'uniq -c', 'sort -nr'],
    computer: () =>
      computer(
        kestrel({
          'doors.csv': text(DOORS),
          'system.log': text(SYSTEM),
          notes: dir(Object.fromEntries(Object.entries(NOTES).map(([name, t]) => [name, text(t)]))),
        }),
        { cwd: ['station'] },
      ),
    intro() {
      say(
        'The doors of Kestrel have card readers. Every card, every door, every minute is in one file. Nobody ever read it, because nobody ever wants to read a file like that.',
      );
      june('We do not have to read it. We have to ask it.');
      maple(
        'DAY, TIME, DOOR, NAME, IN OR OUT. WITH COMMAS. THIS IS THE MOST BEAUTIFUL THING IN THE BUILDING.',
      );
      tip(
        'Each command here does one small thing. The trick of Linux is to put them in a row, with <code>|</code> in between.',
      );
    },
    steps: [
      task(
        'How many lines does doors.csv have?',
        'wc -l doors.csv',
        'wc -l',
        (a) => used(a, 'wc') && /\b382\b/.test(a.out),
        () => {
          say('382 lines. You would be done by dinner, and you would have made three mistakes.');
        },
      ),
      task(
        'Show every line about the lake door. Sometimes it is written lake, sometimes Lake',
        'grep -i lake doors.csv',
        'grep -i',
        (a) =>
          a.ok &&
          a.read.includes('doors.csv') &&
          /,lake,/.test(a.out) &&
          /,Lake,/.test(a.out) &&
          !/kitchen/.test(a.out)
            ? true
            : a.name === 'grep' && a.ok
              ? 'You have only one of the two. <code>-i</code> does not care about capital letters.'
              : false,
        () => {
          state.lake = true;
          osk('Two weeks of people looking at the ice. And then the 14th.');
          say('On the 14th, late in the evening: eight lines, one minute apart. All of them out.');
        },
      ),
      task(
        'Now only the number: how many of those lines are there?',
        'grep -ic lake doors.csv',
        'grep -c',
        (a) => a.ok && a.out.trim() === String(DOORS.match(/lake/gi)!.length),
        () => {
          tip(
            'The same answer as <code>grep -i lake doors.csv | wc -l</code>, only shorter. There are nearly always two ways.',
          );
        },
      ),
      task(
        'system.log is full of heartbeats. Show all the other lines',
        'grep -v heartbeat system.log',
        'grep -v',
        (a) =>
          a.ok && /nobody inside/.test(a.out) && !/heartbeat/.test(a.out)
            ? true
            : /heartbeat/.test(a.out)
              ? 'That is the noise. <code>-v</code> turns it around: everything <b>without</b> that word.'
              : false,
        () => {
          say(
            'Sixty lines become five. A meeting. A lake door that opened by itself. The lights. Four days later, the beacon. And then: "nobody inside. Going to sleep."',
          );
          june(
            'It was the station that wrote that. I am going to be sad in their kitchen after all.',
          );
          tip(
            'In a real log most lines say that nothing is wrong. Throwing those away is half of the work.',
          );
        },
      ),
      { choice: 'theory' },
      task(
        'Somebody wrote about ice. Search all files in the folder notes, with line numbers',
        'grep -rn ice notes',
        'grep -rn',
        (a) =>
          a.ok && /notes\/kofi\.txt:\d+:/.test(a.out)
            ? true
            : /Is a directory/.test(a.err)
              ? 'notes is a folder. <code>-r</code> goes inside, into every file.'
              : /kofi\.txt:/.test(a.out)
                ? 'That is the one. Add <code>-n</code> to see on which line it is.'
                : false,
        () => {
          say('Kofi, 212 centimetres on the 9th. 121 on the 13th. "This is not normal."');
          osk('The lake was coming up. They did not run away. They did the sums.');
        },
      ),
      task(
        'Show the lines with "error" or "beacon" in system.log, with one grep',
        'grep -E "error|beacon" system.log',
        'grep -E',
        (a) =>
          a.ok &&
          a.out.trim().split('\n').length === 2 &&
          /error/.test(a.out) &&
          /beacon/.test(a.out)
            ? true
            : a.name === 'grep' && !a.ok
              ? 'Nothing. Without <code>-E</code>, grep looks for the sign <b>|</b> itself.'
              : false,
        () =>
          tip(
            'The <code>|</code> between the quotes means <b>or</b>. Outside of quotes it is a pipe. The quotes make all the difference.',
          ),
      ),
      task(
        'From doors.csv, show only the names. They are in column 4, and commas are in between',
        'cut -d, -f4 doors.csv',
        'cut',
        (a) =>
          a.ok && /^ines$/m.test(a.out) && !/,/.test(a.out) && !/\b(in|out|hall)\b/.test(a.out)
            ? true
            : used(a, 'cut')
              ? '<code>-d,</code> says: cut at the commas. <code>-f4</code> says: keep piece number four.'
              : false,
        () =>
          tip(
            'Now you have 382 names, and that is not an answer yet. Do not type it all again: arrow up brings the line back, and you add to it.',
          ),
      ),
      task(
        'Count how often each name is there, with the biggest number on top',
        'cut -d, -f4 doors.csv | sort | uniq -c | sort -nr',
        ['sort', 'uniq -c', 'sort -nr'],
        (a) => {
          const rows = a.out
            .trim()
            .split('\n')
            .map((line) => line.trim().split(/\s+/));
          if (
            rows.length === 9 &&
            rows[0][1] === 'wren' &&
            rows.every((cells, i) => !i || +cells[0] <= +rows[i - 1][0])
          )
            return true;
          if (!used(a, 'cut')) return false;
          if (rows.length > 9 && rows[0].length === 2)
            return 'The same name is there many times. <code>uniq</code> only sees lines that are <b>next to each other</b>, so <code>sort</code> comes first.';
          if (rows.length === 9 && rows[0].length === 2)
            return 'Nine names, nine numbers. Now put the biggest on top: <code>| sort -nr</code>';
          return 'One step at a time: <code>sort</code> puts the same names together, <code>uniq -c</code> counts them, and <code>sort -nr</code> puts the biggest on top.';
        },
        () => {
          state.counted = true;
          say('Wren, by a long way. Radio, hall, radio, kitchen, radio.');
          june('W.');
          tip(
            '<code>sort | uniq -c | sort -nr</code> is worth learning by heart. Which page is visited most? Which address tries the most passwords? Which error comes back? It is always this line.',
          );
        },
      ),
      task(
        'Who was the last person through the lake door? Show only that one line',
        'grep -i lake doors.csv | tail -n 1',
        'tail',
        (a) =>
          a.ok && a.out.trim() === '03-18,05:12,lake,wren,out'
            ? true
            : /03-18,05:12/.test(a.out)
              ? 'It is in there, at the end. Show only the last line: <code>| tail -n 1</code>'
              : false,
        () => {
          state.last = true;
          say(
            '<b>03-18, 05:12, lake, wren, out.</b> Eight people left on the 14th, in the evening. One stayed for four more days, alone, until the beacon was running. Then she put on her coat.',
          );
        },
      ),
      { choice: 'wren' },
    ],
    choices: {
      theory: {
        options: [
          [
            '"They were afraid of something."',
            () =>
              say('Osk looks at the dark end of the hall. "Thank you," he says. "Very helpful."'),
          ],
          [
            '"They left together. That is a good sign."',
            () => {
              state.trust++;
              june('Yes. People who run do not switch off the lights in the hall.');
            },
          ],
          [
            '"I do not know yet."',
            () => say('MAPLE seems to like that answer. THAT IS WHERE EVERY GOOD SEARCH BEGINS.'),
          ],
        ],
      },
      wren: {
        options: [
          ['Sit in her chair for a while', () => finish('chair')],
          ['Look for her file, and read who she was', () => finish('file')],
          ['Put a chair for her next to the lake door', () => finish('door')],
        ],
      },
    },
    endings: {
      chair: [
        'Four days',
        'It is a good chair. From here you can see the green light, the clock, and the door. You try to imagine four days of that, and get to about ten minutes.',
      ],
      file: [
        'Somebody has to stay',
        '"Somebody has to stay until the beacon runs. I said yes before I had finished thinking." You read it twice. You know a lot of people like that. Some of them are standing next to you.',
      ],
      door: [
        'A place to put your boots on',
        'It is an odd thing to do for somebody who has been gone for so long. But the door is where she sat down and tied her boots, and now there is something to sit on.',
      ],
    },
    outro: () =>
      say(
        'They left. They were not lost, and they were not in a hurry. So there must be a map of where they went. It is just that all the other files got wet.',
      ),
  },

  4: {
    name: 'Wet paper',
    line: 'The other files are a mess: the wrong words, no order, everywhere. Fix the text, and it tells you where they went.',
    look: 'thaw',
    room: 'desk',
    teach: ['tr', 'sed -i', 'awk', 'awk END', 'find -name', 'xargs', 'diff'],
    computer: () => computer(wet(), { cwd: ['station'] }),
    intro() {
      say(
        'June has made a table out of a door. On it lies everything from the radio room: diaries, lists, route plans. Some of it is dry.',
      );
      june('They went north, or they did not. It is in here somewhere.');
      maple('TEXT IS A MATERIAL. YOU CAN CUT IT, SEW IT, AND WEIGH IT. I WILL HOLD THE LAMP.');
    },
    steps: [
      task(
        'crew.txt is one long line. Put every name on its own line',
        "tr ',' '\\n' < crew.txt",
        'tr',
        (a) =>
          a.ok && /^ines\nwren\nabel/.test(a.out)
            ? true
            : a.name === 'tr' && /extra operand/.test(a.err)
              ? '<code>tr</code> does not open files. Give it the text with <code>&lt; crew.txt</code>'
              : false,
        () =>
          tip(
            '<code>\\n</code> means: a new line. <code>tr</code> can do more small things: <code>tr -d</code> deletes letters, and <code>tr a-z A-Z</code> makes MAPLE happy.',
          ),
      ),
      task(
        'The diary has 54 lines, mostly soup. Show only lines 39 to 42',
        "sed -n '39,42p' diary.txt",
        'sed -n',
        (a) => {
          const rows = a.out.trim().split('\n');
          return a.ok && rows.length === 4 && /Kofi/.test(rows[0]) && /voted/.test(rows[3])
            ? true
            : used(a, 'sed') && rows.length > 10
              ? 'sed shows every line, if you do not stop it. <code>-n</code> says: only show what I ask for with <b>p</b>.'
              : false;
        },
        () => {
          say(
            '"Mira saw steam in the north. Warm ground. A valley." And the line after that: "We voted. Nine hands for the valley."',
          );
          osk('Steam. We have looked at that steam all winter! I said it was a cloud.');
        },
      ),
      task(
        'ice.txt: show only the place and the temperature, columns 1 and 3',
        "awk '{print $1, $3}' ice.txt",
        'awk',
        (a) =>
          a.ok && /^place temp\nhatch -21\n/.test(a.out)
            ? true
            : used(a, 'awk') && a.ok
              ? 'Almost. <code>$1</code> is the first column, <code>$3</code> the third, with a comma in between.'
              : false,
        () =>
          tip(
            '<code>cut</code> needs exactly one sign between the columns. <code>awk</code> does not care how many spaces there are, and that is why people use it for the output of other commands.',
          ),
      ),
      task(
        'On ice thinner than 100 cm you cannot walk. Show those lines',
        "awk '$2 < 100' ice.txt",
        'awk condition',
        (a) =>
          a.ok && a.out === 'lake 90 -2\ntruck 65 -1\n'
            ? true
            : used(a, 'awk') && a.ok
              ? 'The thickness is in column 2, and you want the small numbers: <code>$2 &lt; 100</code>'
              : /No such file/.test(a.err)
                ? 'The shell saw your <code>&lt;</code> and looked for a file. Put single quotes around everything for awk.'
                : false,
        () => {
          state.thin = true;
          say(
            'The lake, and the place where the truck stood. Sixty-five centimetres. They got it out just in time, or they did not.',
          );
        },
      ),
      task(
        'How many kilos of food did they take? Add up column 2 of food.txt',
        "awk '{s += $2} END {print s}' food.txt",
        'awk END',
        (a) =>
          a.ok && /\b350\b/.test(a.out)
            ? true
            : used(a, 'awk') && a.ok
              ? 'For every line: add column 2 to a sum. After the last one, at <b>END</b>: print it.'
              : false,
        () => {
          state.sum = true;
          june(
            '350 kilos for nine people. That is a month and a half, with chocolate. Nobody packs like that for a walk.',
          );
          tip(
            '<code>s</code> starts at nothing, and <code>s += $2</code> adds a little more on every line. This is a small spreadsheet, in one line.',
          );
        },
      ),
      { choice: 'chocolate' },
      task(
        'In lake.conf, change every "ice" to "water", inside the file',
        "sed -i 's/ice/water/' lake.conf",
        ['sed s', 'sed -i'],
        (a) =>
          inside('/station/lake.conf') ===
          '# what to do when the lake comes up\nfloor=water\nwalls=water\npump=full\n'
            ? true
            : a.ok && /floor=water/.test(a.out)
              ? 'It looks right on the screen. The file is still the old one: without <code>-i</code>, sed only shows you.'
              : false,
        () => {
          say(
            'Below you, the pump reads its new orders and gets to work. The floor will hold for a few weeks more.',
          );
          tip(
            'Look first, change later: run it without <code>-i</code>, check, then add it. <code>sed -i.bak</code> keeps the old file as well. And <code>s/ice/water/<b>g</b></code> changes more than one in the same line.',
          );
        },
        {
          onStart: () =>
            tip("<code>sed 's/old/new/'</code> replaces text. The s is for substitute."),
        },
      ),
      task(
        'Find every file in here whose name ends in .note',
        "find . -name '*.note'",
        'find -name',
        (a) =>
          used(a, 'find') && (a.out.match(/\.note/g) || []).length === 4 && !/wav|txt/.test(a.out),
        () => {
          say(
            'In the truck, on a shelf, on the fridge, on a desk. Somebody hid them where you would look, if you lived here.',
          );
          tip(
            'The quotes matter. Without them, the shell fills in the <code>*</code> itself, before find has seen it.',
          );
        },
      ),
      task(
        'Read all four notes with one line',
        "find . -name '*.note' | xargs cat",
        'xargs',
        (a) => a.ok && [1, 2, 3, 4].every((n) => a.out.includes(`(${n})`)),
        () => {
          state.notes = true;
          say(
            'Four notes, one voice. The truck, the pan, the soup. "Listen on channel 7. We will talk every night."',
          );
          tip(
            "find can do it alone too: <code>find . -name '*.note' -exec cat {} \\;</code>. The <code>{}</code> is the place for the name. If names have spaces in them, that way is safer.",
          );
        },
      ),
      task(
        'Something in here is big. Find the files bigger than 10 megabytes',
        'find . -size +10M',
        'find -size',
        (a) => used(a, 'find') && a.out.trim().endsWith('cassette.wav') && !/note/.test(a.out),
        () => {
          say(
            'A recording, 48 megabytes. Nine people singing, badly, in a truck. Tomas is the loud one.',
          );
          tip('When a disk is full, this is the line that finds out why.');
        },
      ),
      task(
        'There are two routes. Show what is different between route-1.txt and route-2.txt',
        'diff route-1.txt route-2.txt',
        'diff',
        (a) => used(a, 'diff') || (a.name === 'diff' && /red rock/.test(a.out)),
        () => {
          state.route = true;
          say(
            'Not over the island. They stayed on land, slept at the red rock, and then went north, to the valley with the steam.',
          );
          tip(
            'A line with <code>&lt;</code> is only in the first file, and one with <code>&gt;</code> only in the second. Git shows you changes in almost the same way.',
          );
          osk('I know that rock. It is four hours from here.');
        },
      ),
      { choice: 'rock' },
    ],
    choices: {
      chocolate: {
        options: [
          [
            '"46 kilos of chocolate. We would have liked them."',
            () => {
              state.trust++;
              june('I already do.');
            },
          ],
          [
            '"Tea, 14 kilos. Serious people."',
            () => osk('You can never have too much tea. That is not a joke.'),
          ],
          [
            '"Did they know how far it was?"',
            () => june('I do not think so. I think that is what the chocolate is for.'),
          ],
        ],
      },
      rock: {
        options: [
          ['Drive to the red rock today', () => finish('rock')],
          ['First listen on channel 7', () => finish('listen')],
          ['Tell all forty at dinner, and let everybody decide', () => finish('vote')],
        ],
      },
    },
    endings: {
      rock: [
        'Red rock',
        'It takes five hours, because Osk wants to be right about the four. Behind the rock there is a ring of stones, very old, and in the middle a mug. It says: FIRST ON THE PLANET. So they had mugs as well.',
      ],
      listen: [
        'Channel 7',
        'You turn the dial. Noise, noise, and then a click, as if somebody was about to speak and thought better of it. The panel asks for a word that you do not have.',
      ],
      vote: [
        'Forty hands',
        'You tell it from the beginning: the hatch, the pump, the soup. When you get to "nine hands for the valley", somebody at the back puts a hand up. Then somebody else. You had not even asked a question.',
      ],
    },
    outro: () =>
      say(
        'In the radio room there is a small sticker under the desk, where only somebody who fixes things would look. It has one word on it: <b>heron</b>.',
      ),
  },

  5: {
    name: 'Channel seven',
    line: 'The radio is a program, and it hides its answers from you. Learn how the shell itself thinks.',
    look: 'thaw',
    room: 'radio',
    teach: ['name=value', '$( )', 'export', 'PATH', '~/.bashrc', '2>&1', '&& ||'],
    computer: () =>
      computer(
        kestrel(
          {
            crew: dir(
              Object.fromEntries(
                ['ines', 'wren', 'abel', 'sato', 'tomas', 'lio', 'mira', 'kofi', 'petra'].map(
                  (name) => [`${name}.txt`, text(name + '\n')],
                ),
              ),
            ),
            tools: dir({ tune: text('(a program)\n', { mode: 0o755, program: 'tune' }) }),
          },
          { '.bashrc': text('# this file runs when the shell starts\n') },
        ),
        { cwd: ['station'], programs: { tune } },
      ),
    intro() {
      say(
        'The radio room, evening. The dial is a program called <b>tune</b>. The green light is on, and you have one word: heron.',
      );
      maple(
        'THE SHELL IS NOT ONLY A PLACE TO START PROGRAMS. IT IS A LANGUAGE. YOU HAVE BEEN SPEAKING IT ALL ALONG.',
      );
      june('Then say something to them.');
    },
    steps: [
      task(
        'Save the word heron in a variable called code, and print it with echo',
        'code=heron',
        ['name=value', '"$name"'],
        (a) =>
          state.vars.code !== 'heron'
            ? /command not found/.test(a.err)
              ? 'No spaces around the <code>=</code>. With spaces, bash thinks that <b>code</b> is a command.'
              : a.out.trim() === 'heron'
                ? 'That is the word itself. Save it first: <code>code=heron</code>'
                : false
            : a.name === 'echo' && a.out.trim() === 'heron'
              ? true
              : a.name === 'echo' && a.out.trim() === 'code'
                ? 'The <code>$</code> is missing. Without it, code is only a word.'
                : false,
        () =>
          tip(
            'Make it a habit to put quotes around a variable: <code>"$code"</code>. If there is a space in it one day, it still stays in one piece. In <b>single</b> quotes, <code>$</code> is only a letter.',
          ),
        lines('code=heron', 'echo "$code"'),
      ),
      task(
        'Print "9 people", but let a command count the files in crew',
        'echo "$(ls crew | wc -l) people"',
        '$( )',
        (a) =>
          a.out.trim() === '9 people' && /\$\(|`/.test(a.raw)
            ? true
            : a.out.trim() === '9 people'
              ? 'Right answer, but you counted. Let the computer: <code>$(ls crew | wc -l)</code>'
              : false,
        () =>
          tip(
            '<code>$( )</code> runs what is inside, and puts the answer in its place. A very common one: <code>backup-$(date +%F).tar.gz</code>',
          ),
      ),
      task(
        'Listen: run /station/tools/tune 7. It needs to see your variable',
        'export code',
        'export',
        () =>
          tuned.has('7')
            ? true
            : state.exported.includes('code')
              ? false
              : 'Channel 7 says that <b>$code</b> is empty. You know the word, but the program does not. <code>export code</code> lets it see.',
        () => {
          wren(
            'This is Wren, from Kestrel. If you hear this, you found the sticker. Well done. We are in the valley. It is warm here, and it smells of eggs again.',
          );
          say('Nobody in the room says anything. Then there is a second click.');
          tip(
            'A normal variable belongs only to your shell. After <code>export</code>, every program that you start gets a copy. That is how people give programs a password or a setting. <code>env</code> shows all of them.',
          );
        },
        lines('export code', '/station/tools/tune 7'),
      ),
      { choice: 'first' },
      task(
        'Make tune work without the long path: add /station/tools to your PATH',
        'PATH=$PATH:/station/tools',
        'PATH',
        (a) => {
          const path = state.vars.PATH as string;
          if (!path.includes('/usr/bin'))
            return 'Oh. Now the shell cannot find anything any more, not even <code>ls</code>. The old PATH has to stay in there: <code>PATH=/usr/bin:/station/tools</code>';
          return findProgram('tune')
            ? true
            : a.name === 'tune'
              ? 'The shell looks through the folders in <b>PATH</b>, and nowhere else. See them with <code>echo $PATH</code>'
              : false;
        },
        () =>
          tip(
            'PATH is a list of folders with <b>:</b> in between. "Command not found" does not always mean that it is not there. Often it only means: not in one of these folders.',
          ),
      ),
      task(
        'Give ls -lt a short name: lt',
        "alias lt='ls -lt'",
        'alias',
        (a) =>
          state.aliases.lt === 'ls -lt'
            ? true
            : a.name === 'alias' && Object.keys(state.aliases).length
              ? 'The name is <b>lt</b>, and it stands for <b>ls -lt</b>.'
              : false,
        () =>
          tip(
            'Everybody who works in a terminal collects a few of these. But look out: they are gone when you close the window.',
          ),
      ),
      task(
        'Keep it for good: add the alias to ~/.bashrc, and load that file',
        'echo "alias lt=\'ls -lt\'" >> ~/.bashrc',
        ['~/.bashrc', 'source'],
        (a) => {
          const file = inside('/home/you/.bashrc');
          if (!/^alias lt=(['"])ls -lt\1$/m.test(file))
            return a.name === 'source' || state.wrote
              ? "The file does not have the line yet. It should say exactly: <b>alias lt='ls -lt'</b>"
              : false;
          if (!file.includes('# this file runs'))
            return 'The new line is in, but the old ones are gone. One arrow replaces, two arrows add. It is only a comment this time, so: load the file with <code>source ~/.bashrc</code>';
          return a.name === 'source' || a.name === '.'
            ? true
            : 'Saved. A new terminal would read it by itself. This one was open already, so: <code>source ~/.bashrc</code>';
        },
        () => {
          say(
            'Osk has watched this for a while. "So the computer has habits," he says. "You wrote them down for it."',
          );
          tip(
            'Your PATH line can go in there as well. <code>source</code> runs a file in <b>this</b> shell. A script that you start in the normal way gets its own, and takes its variables with it when it ends.',
          );
        },
        lines('echo "alias lt=\'ls -lt\'" >> ~/.bashrc', 'source ~/.bashrc'),
      ),
      task(
        'tune all tries every channel, and most only give errors. Hide the errors',
        'tune all 2> /dev/null',
        ['2>', '/dev/null'],
        (a) =>
          /^tune/.test(a.raw) && /channel 7/.test(a.out) && !a.err
            ? true
            : a.err && /channel 7/.test(a.out)
              ? 'There is so much noise in it. The errors come out of door number <b>2</b>, so send only that one away: <code>2&gt; /dev/null</code>'
              : /all >/.test(a.raw)
                ? 'Now the answers are gone and the noise is still here. <code>&gt;</code> takes the normal text. For the errors it is <code>2&gt;</code>'
                : false,
        () =>
          tip(
            'Every program has two ways out: <b>1</b> for answers and <b>2</b> for errors. On your screen they look the same. <code>/dev/null</code> is a file that forgets everything.',
          ),
      ),
      task(
        'MAPLE wants all of it. Save the answers and the errors in night.txt',
        'tune all > night.txt 2>&1',
        '2>&1',
        (a) => {
          const file = inside('night.txt') || inside('/station/night.txt');
          return /channel 7/.test(file) && /noise/.test(file) && !a.err
            ? true
            : /channel 7/.test(file)
              ? /2>&1 *>/.test(a.raw)
                ? 'The order matters. First say where 1 goes, then send 2 to the same place.'
                : 'The answers are in the file, but the errors were on your screen. <code>2&gt;&amp;1</code> at the end means: send 2 where 1 goes.'
              : false;
        },
        () => {
          maple('THANK YOU. I LIKE THE NOISE. THERE IS A LOT OF INFORMATION IN NOTHING.');
          tip(
            'Every job that runs at night should end with this, so that you can read in the morning what went wrong. <code>&amp;&gt; night.txt</code> is the short way.',
          );
        },
      ),
      task(
        'Try channel 5, and then print the number that it left behind',
        'tune 5',
        '$?',
        (a) => a.name === 'echo' && /\$\?/.test(a.raw) && a.out.trim() === '1',
        () =>
          tip(
            '<b>0</b> means that it went well, and everything else means that it did not. It feels upside down, but there is only one way to do it right and there are many ways to go wrong. Scripts look at this number all the time.',
          ),
        lines('tune 5', 'echo $?'),
      ),
      task(
        'One line: try channel 7, and print "awake" only if that went well',
        'tune 7 && echo awake',
        '&& ||',
        (a) =>
          a.ok && /tune 7.*&&/.test(a.raw) && /awake/.test(a.out)
            ? true
            : /;/.test(a.raw) && /awake/.test(a.out)
              ? 'With <code>;</code> it prints "awake" even if channel 7 is dead. Use <code>&amp;&amp;</code>'
              : false,
        () =>
          tip(
            '<code>||</code> is the other half: <code>tune 5 || echo asleep</code> only speaks if it went <b>wrong</b>.',
          ),
      ),
      task(
        'It is nine o’clock. Listen to channel 9, and save what you hear in first.txt at the same time',
        'tune 9 | tee first.txt',
        'tee',
        (a) =>
          /Halcyon/.test(inside('first.txt') || inside('/station/first.txt')) &&
          /Halcyon/.test(a.out)
            ? true
            : /Halcyon/.test(inside('first.txt') || inside('/station/first.txt'))
              ? 'It is saved, but nobody in the room heard it. <code>tee</code> does both.'
              : /Halcyon/.test(a.out)
                ? 'Everybody heard it. Nobody saved it. Again, with <code>| tee first.txt</code>'
                : false,
        () => {
          state.voice = true;
          say(
            'This is not a recording. You can hear a chair, and somebody breathing, and in the back a pan.',
          );
          june('That is a big pan.');
          say('The green light goes orange. It means: you can speak now.');
        },
        {
          onStart: () => {
            say('At one minute to nine, a channel that was dead all day begins to hiss.');
          },
        },
      ),
      { choice: 'speak' },
    ],
    choices: {
      first: {
        options: [
          [
            '"She sounds happy."',
            () => {
              state.trust++;
              june('She sounds like somebody who has slept.');
            },
          ],
          [
            '"It is a recording. It could be old."',
            () => {
              state.carry.careful = true;
              maple('CORRECT. THE FILE IS OLD. THE CARRIER WAVE IS NOT.');
            },
          ],
          [
            'Play it again',
            () =>
              say(
                'You play it again. Nobody minds. On the third time Osk says the last line along with her.',
              ),
          ],
        ],
      },
      speak: {
        options: [
          ['"Hello. We are forty, and we found your soup."', () => finish('soup')],
          ['Give the microphone to June', () => finish('june')],
          ['Let MAPLE say it', () => finish('maple')],
        ],
      },
    },
    endings: {
      soup: [
        'The soup is still good',
        'For a moment there is only hiss. Then a man’s voice, very loud, much too close to the microphone: "DID YOU EAT IT?" And behind him, somebody laughing. A lot of somebodies. Many more than nine.',
      ],
      june: [
        'Doctor to doctor',
        'June takes the microphone, and says her name, and then does not know how to go on. "It is all right," says an old voice. "Take your time. We have waited a while. Is everybody warm?"',
      ],
      maple: [
        'KESTREL, THIS IS MAPLE',
        'MAPLE says hello, and gives the temperature, the date and the number of people. There is a silence. "Well," says a woman’s voice at last, "that is not what I expected. Are you a tree?"',
      ],
    },
    outro: () =>
      say(
        'The station is awake again. The lights stay on, the pump hums, and there are people in the valley. Somebody has to keep all of it running.',
      ),
  },
};
