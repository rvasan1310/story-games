/** First Winter: part 2 of the Linux story. It works whatever happened at the end of part 1. */
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { find } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { entry, groupsOf, letters } from './access';
import { heaterCanRead } from './commands';
import { readJob, when } from './schedule';

const june = speaker('JUNE', 300);
const osk = speaker('OSK', 180);
const maple = speaker('MAPLE', 420);

export const glossary: Record<string, string> = {
  'ls -l': 'shows the permissions, the owner and the group of each file',
  'r w x': 'read, write, run',
  'owner, group, others': 'the three kinds of people, always in that order',
  '4 + 2 + 1': 'read is 4, write is 2, run is 1. Add up what you want to allow',
  'chmod 640': 'you: read and write. Group: read. Others: nothing',
  groups: 'shows which groups somebody is in',
  sudo: 'runs one command as root, who may do anything',
  'usermod -aG': 'adds somebody to a group. Without the a, they lose all the others',
  chown: 'gives a file a new owner',
  service: 'a program that runs in the background, all the time',
  'systemctl status': 'shows if a service is running',
  'journalctl -u': 'shows what a service wrote down',
  'systemctl restart': 'stops a service and starts it again',
  'systemctl enable': 'starts it by itself after a power cut',
  script: 'a file with commands in it, one on each line',
  $1: 'the first word you typed after the name of the script',
  'for ... do ... done': 'does the same thing for every item in a list',
  "'single quotes'": 'keeps a $ as it is, so that nothing is filled in yet',
  crontab: 'the list of things to do at fixed times',
  '0 3 * * *': 'minute, hour, day, month, weekday. This one is 03:00, every day',
  '*/10': 'every ten',
  'least privilege': 'give everybody what they need, and nothing more',
};

const RED_TAPE = `FOOD IN THE PANTRY
beans     212 tins
flour      38 sacks
chocolate  11 bars   (was 60 on Monday)
door code  4471`;

const linesOf = (text: string) => text.split('\n').filter(Boolean);
const mode = (name: string): number => find(name).n?.mode;

/** Says what is still wrong with one file, in words. */
function wrongWith(name: string, want: number): string {
  const now = mode(name);
  const people = ['you', 'the group', 'everybody else'];
  const parts = [6, 3, 0].flatMap((shift, i) => {
    const [has, should] = [(now >> shift) & 7, (want >> shift) & 7];
    if (has === should) return [];
    const words = (digit: number) =>
      ['read', 'write', 'run'].filter((_, j) => digit & (4 >> j)).join(' and ') || 'do nothing';
    return [`${people[i]} can ${words(has)}, but should ${words(should)}`];
  });
  return `<b>${name}</b> is now <code>${letters(now)}</code>: ${parts.join('; ')}.`;
}

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Missing chocolate',
    line: 'First winter on a new world. Food is disappearing, and the door code is in a file that anybody can read.',
    look: 'snow',
    room: 'pantry',
    teach: ['ls -l', 'r w x', 'owner, group, others', '4 + 2 + 1', 'chmod 640'],
    cwd: ['office'],
    know: ['ls', 'cat', 'ls -l'],
    files: () => ({
      'pantry.txt': entry(RED_TAPE, 0o666, 'you', 'kitchen'),
      'medical.txt': entry(
        'June: allergic to nuts.\nOsk: bad knee. Will not admit it.',
        0o644,
        'you',
        'medics',
      ),
      'rota.txt': entry(
        'Mon: Osk shovels snow\nTue: June shovels snow\nWed: you shovel snow',
        0o600,
        'you',
        'everybody',
      ),
    }),
    intro() {
      say(
        'The ship is a long way behind you now. There are forty of you, three warm domes and a planet made of snow. You named the place Halcyon, after the ship, because nobody could agree on anything else.',
        'It is the first winter. The passes closed yesterday, and they open again in ninety days.',
      );
      june(
        'Sixty bars of chocolate on Monday. Eleven today. The pantry has a code on the door. How?',
      );
      say('You look after the computers here. So this is somehow about you.');
      tip('The code is in a file. <code>ls -l</code> shows who may do what with every file here.');
    },
    steps: [
      {
        goal: 'See who may do what with the files',
        hint: 'ls -l',
        learn: ['ls -l', 'r w x', 'owner, group, others'],
        check: (a) => a.ok && /rw-rw-rw-.*pantry/.test(a.text),
        onPass() {
          say('<code>-rw-rw-rw- you kitchen pantry.txt</code>');
          tip(
            'After the first dash there are three groups of three letters. The first is for the <b>owner</b> (you), the second for the <b>group</b> (kitchen), the third for <b>everybody else</b>. In each, <b>r</b> is read, <b>w</b> is write and <b>x</b> is run. A dash means no.',
          );
        },
      },
      { choice: 'who' },
      {
        goal: 'pantry.txt: you read and write, the kitchen reads, others get nothing',
        hint: 'chmod 640 pantry.txt',
        learn: ['4 + 2 + 1', 'chmod 640'],
        onStart() {
          tip(
            'There is a quick way to write all nine letters. Read counts for <b>4</b>, write for <b>2</b>, run for <b>1</b>, and you add them up. You: 4 + 2 = 6. Kitchen: 4. Others: 0. So: <code>chmod 640 pantry.txt</code>',
          );
          chip('chmod', '640', 'pantry.txt');
        },
        check: (a) =>
          mode('pantry.txt') === 0o640
            ? true
            : a.ok && a.name === 'chmod'
              ? wrongWith('pantry.txt', 0o640)
              : false,
        onPass() {
          say(
            'Three small doors close. June still has her list, and the rest of the base does not.',
          );
          tip(
            'Two more are wrong. <b>medical.txt</b> is private: you and the medics may read <b>and</b> write it, and nobody else. <b>rota.txt</b> says who shovels snow, so everybody should be able to read it, but only you may change it. Do the sums yourself this time.',
          );
          chip('medical.txt', 'rota.txt');
        },
      },
      {
        goal: 'Fix medical.txt (private) and rota.txt (public) in the same way',
        hint: '',
        hintText: () =>
          mode('medical.txt') !== 0o660
            ? 'You 6, the medics 6, others 0: <code>chmod 660 medical.txt</code>'
            : 'You 6, everybody may read, which is 4 and 4: <code>chmod 644 rota.txt</code>',
        check(a) {
          const todo = [
            ['medical.txt', 0o660],
            ['rota.txt', 0o644],
          ] as const;
          const left = todo.filter(([name, want]) => mode(name) !== want);
          if (!left.length) return true;
          const touched = left.find(([name]) => a.args.includes(name));
          return a.ok && a.name === 'chmod' && touched ? wrongWith(touched[0], touched[1]) : false;
        },
        onPass: () =>
          say(
            'It is quiet for about ten seconds. Then, from the next room, you hear Osk read the rota out loud, and stop at Monday.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      who: {
        options: [
          [
            '"So who could read the door code?"',
            () => {
              state.trust++;
              say(
                'Look at the last three letters: <b>rw-</b>. All forty of you. They could have <b>changed</b> it, too.',
              );
            },
          ],
          [
            '"The kitchen did it."',
            () => {
              changeMeter(-3);
              june('I <i>am</i> the kitchen.');
              say(
                'The last three letters say <b>rw-</b>. That is not the kitchen. That is anybody.',
              );
            },
          ],
          [
            '"Who made this file like that?"',
            () => {
              changeMeter(-1);
              say(
                'You look at the owner. The owner is you. You were in a hurry, in the autumn. You decide to look at the last three letters instead: <b>rw-</b>, for everybody.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Tell June that the open file was your mistake',
            () => {
              state.trust++;
              state.carry.honest = 1;
              finish('mine');
            },
          ],
          ['Change the code, and say nothing about the rest', () => finish('quiet')],
          [
            'Read out who opened the file, at dinner',
            () => {
              state.trust--;
              changeMeter(-3);
              finish('dinner');
            },
          ],
        ],
      },
    },
    endings: {
      mine: [
        'My mistake',
        '"Six, six, six," you tell her. "I left it open for everybody." June looks at you for a while, and then she breaks a bar in half. "Thank you for not saying it was the computer," she says. By morning, eleven bars have found their way back to the shelf.',
      ],
      quiet: [
        'A new code',
        'Four new numbers, and nobody asks. It works. But every time June counts the tins that week, she counts them twice, and she does not look at you while she does it.',
      ],
      dinner: [
        'At dinner',
        "It was a boy of nine, for his sister's birthday. You find that out after you have read his name to forty people. He has saved her the wrappers, too, because they are shiny. Nobody eats much.",
      ],
    },
    outro: () =>
      say(
        'That night the wind changes. In the boiler room, something makes a sound like a spoon falling down some stairs.',
      ),
  },

  2: {
    name: 'The right hands',
    line: 'The only person who understands the boiler is snowed in on the other side of the mountain. Osk could learn.',
    look: 'snow',
    room: 'boiler',
    teach: ['groups', 'sudo', 'usermod -aG', 'chown'],
    cwd: ['boiler'],
    know: ['ls -l', 'cat'],
    files: () => ({
      'manual.txt': entry(
        '1. Do not kick it.\n2. If it whistles, it is happy.\n3. If it stops whistling, read page 40.',
        0o640,
        'root',
        'heat',
      ),
      'repairs.txt': entry(
        'Autumn: new valve.\nAutumn: kicked it. Do not tell the others.',
        0o640,
        'lena',
        'heat',
      ),
    }),
    intro() {
      say(
        'Lena built the boiler, and she runs it. On Friday she went over the pass for spare parts. On Saturday, the pass closed.',
      );
      osk("I can fix it. I fixed the ship's toilets. But it will not let me open the manual.");
      say('"Permission denied," says the screen, to a man holding a very large wrench.');
      tip('See who the manual belongs to: <code>ls -l</code>');
    },
    steps: [
      {
        goal: 'See who may read the manual',
        hint: 'ls -l',
        check: (a) => a.ok && /root heat manual/.test(a.text.replace(/ +/g, ' ')),
        onPass() {
          say(
            'It belongs to <b>root</b>, and to the group <b>heat</b>. The group may read. Everybody else gets nothing, and Osk is everybody else.',
          );
          tip('Which groups is he in? <code>groups osk</code>');
          chip('groups', 'osk');
        },
      },
      {
        goal: 'See which groups Osk is in',
        hint: 'groups osk',
        learn: 'groups',
        check: (a) => a.ok && /^osk :/.test(a.text),
        onPass() {
          say('Kitchen and rescue. Not heat.');
        },
      },
      { choice: 'how' },
      {
        goal: 'Add Osk to the heat group, next to the groups he has',
        hint: 'sudo usermod -aG heat osk',
        learn: ['sudo', 'usermod -aG'],
        onStart() {
          tip(
            '<code>usermod -aG heat osk</code> adds him. The <b>a</b> means "add", and it matters a lot. But this changes the whole base, so your own name is not enough. <b>sudo</b> in front runs that one command as <b>root</b>, who may do anything: <code>sudo usermod -aG heat osk</code>',
          );
          chip('sudo', 'usermod -aG', 'heat');
        },
        check() {
          const has = groupsOf('osk');
          const lost = ['kitchen', 'rescue'].filter((group) => !has.includes(group));
          if (has.includes('heat') && lost.length) {
            changeMeter(-2);
            return `He is in <b>heat</b> now, and nowhere else. Without the <b>a</b>, the new list replaced the old one. Somebody shouts that the rescue shed will not open. Put him back: <code>sudo usermod -aG ${lost.join(',')} osk</code>`;
          }
          return has.includes('heat');
        },
        onPass() {
          state.osk = true;
          osk('"Do not kick it." That is the first line. That is the <i>first line</i>.');
          say(
            'He reads all of it, standing up, with his hat on. Then he wants to write down what he is doing, and the screen says no again.',
          );
          tip(
            'The repair book belongs to <b>lena</b>, and only its owner may write in it. She is on the other side of a mountain. Give it a new owner: <code>sudo chown osk repairs.txt</code>',
          );
          chip('chown', 'repairs.txt');
        },
      },
      {
        goal: 'Make Osk the owner of repairs.txt',
        hint: 'sudo chown osk repairs.txt',
        learn: 'chown',
        check(a) {
          const book = find('repairs.txt').n;
          if (book.own === 'osk')
            return book.group === 'heat'
              ? true
              : 'He owns it now, but it left the <b>heat</b> group on the way, so Lena cannot read it any more. Try <code>sudo chown osk:heat repairs.txt</code>.';
          return a.ok && book.mode & 0o002
            ? 'That works, and it lets all forty of you write in it. The point is to open the smallest door that is big enough. Close it (<code>sudo chmod 640 repairs.txt</code>) and change the owner instead.'
            : false;
        },
        onPass() {
          output('Winter: page 40. Not kicked.');
          say('He signs it. His handwriting is much nicer than you expected.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      how: {
        options: [
          [
            '"Make the manual readable for everybody."',
            () => {
              changeMeter(-3);
              maple(
                'I would like to point out that page 60 is called "How to make it explode". It says so in the table of contents.',
              );
              say('MAPLE is the base computer. It is small, and polite, and it is usually right.');
            },
          ],
          [
            '"Put Osk in the group. That is what groups are for."',
            () => {
              state.trust++;
              maple('That is also what I would have done. If I were allowed to do things.');
              say(
                'MAPLE is the base computer. After the ship, nobody wanted to give a computer all the keys again.',
              );
            },
          ],
          [
            '"Let Osk use my account."',
            () => {
              changeMeter(-3);
              maple(
                'Then the log would say that you did it, whatever he did. You have told me about logs. At length.',
              );
              say('MAPLE is the base computer. It listens more than you think.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Send Lena a message: "Osk is in your group now"',
            () => {
              state.trust++;
              state.carry.lena = 1;
              finish('lena');
            },
          ],
          ['Give Osk sudo as well, to save time', () => finish('sudo')],
          [
            'Stand next to him for the first hour',
            () => {
              state.trust++;
              changeMeter(-2);
              finish('hour');
            },
          ],
        ],
      },
    },
    endings: {
      lena: [
        'Over the mountain',
        'The radio takes a minute each way. "OSK?" writes Lena. And then: "GOOD. TELL HIM PAGE 40." And then, much later, when you have stopped waiting: "TELL HIM IT LIKES HIM IF IT WHISTLES."',
      ],
      sudo: [
        'To save time',
        'It does save time. It saves time on Tuesday and on Wednesday. On Thursday, Osk wants to delete one old file in the boiler folder, and he types a space where there should not be one. It takes you all night to put the kitchen back.',
      ],
      hour: [
        'The first hour',
        'You hand him things. He says what each part does, first as a question, and then not as a question. Around midnight it whistles, one long, low note, and Osk takes off his hat.',
      ],
    },
    outro: () =>
      say(
        'For two days it whistles. On the third night, at ten past five in the morning, you wake up because it is quiet.',
      ),
  },

  3: {
    name: 'The quiet boiler',
    line: 'Ten past five, and it is getting colder. The heater is a program, and the program has stopped.',
    look: 'snow',
    room: 'boiler',
    teach: [
      'service',
      'systemctl status',
      'journalctl -u',
      'systemctl restart',
      'systemctl enable',
    ],
    cwd: ['boiler'],
    know: ['ls -l', 'cat', 'sudo'],
    files: () => ({
      'heater.conf': entry('target = 19\npassword = snowdrop', 0o600, 'root', 'root'),
    }),
    setup: () => ({
      osk: true,
      services: {
        heater: {
          about: 'keeps all three domes warm',
          user: 'heater',
          active: false,
          failed: true,
          enabled: false,
          log: [
            '18:02 heater: ready',
            '05:08 -- the power went out for 4 seconds --',
            '05:09 -- MAPLE started heater --',
            '05:09 heater: cannot open heater.conf: Permission denied',
            '05:09 heater: giving up',
          ],
        },
        lights: {
          about: 'turns the lamps on at seven',
          user: 'lights',
          active: true,
          enabled: true,
          log: ['07:00 lights: on', '22:30 lights: off'],
        },
      },
    }),
    intro() {
      say(
        'You can see your breath. In the boiler room, Osk is already there, in a blanket, with the manual.',
      );
      osk('There is nothing wrong with it. It is just not doing anything.');
      say(
        'The boiler is a machine. But something has to tell it what to do, all night, every night.',
      );
      tip(
        'Programs like that are called <b>services</b>. They run in the background, and nobody sees them until they stop. Ask how this one is: <code>systemctl status heater</code>',
      );
      chip('systemctl status', 'heater');
    },
    steps: [
      {
        goal: 'Ask how the heater service is doing',
        hint: 'systemctl status heater',
        learn: ['service', 'systemctl status'],
        check: (a) => a.ok && /heater\.service/.test(a.text) && /Active/.test(a.text),
        onPass() {
          say(
            '<b>failed</b>. And it runs as somebody called <b>heater</b>, not as root. Remember that.',
          );
          tip(
            'Do not start it again yet. First find out why it stopped, or it will stop again. Every service keeps a diary: <code>journalctl -u heater</code>',
          );
          chip('journalctl -u');
        },
      },
      {
        goal: 'Read what the heater wrote down',
        hint: 'journalctl -u heater',
        learn: 'journalctl -u',
        check: (a) => a.ok && /cannot open heater\.conf/.test(a.text),
        onPass() {
          say(
            'The power went out for four seconds. When it came back, the heater could not open its own settings: <b>Permission denied</b>.',
          );
          tip('You know this one. Who may read that file? <code>ls -l</code>');
        },
      },
      {
        goal: 'See who may read heater.conf',
        hint: 'ls -l',
        check: (a) => a.ok && /rw-------.*heater\.conf/.test(a.text),
        onPass: () =>
          say(
            'It belongs to <b>root</b>, and only root may read it. Somebody saved it with <code>sudo</code> yesterday, and it changed hands without a sound.',
          ),
      },
      { choice: 'fix' },
      {
        goal: 'Let the heater read its settings, but not everybody',
        hint: 'sudo chown heater heater.conf',
        onStart() {
          tip(
            'The service runs as <b>heater</b>. Give the file back to it: <code>sudo chown heater heater.conf</code>',
          );
          chip('chown', 'heater.conf');
        },
        check(a) {
          if (!heaterCanRead())
            return a.ok && /^(chown|chmod|chgrp|sudo)$/.test(a.name)
              ? 'The heater still cannot read it. It is the owner that has to change, or the group.'
              : false;
          return mode('heater.conf') & 0o004
            ? 'The heater can read it now. So can all forty of you, and there is a password in there. Take that away again: <code>sudo chmod o-r heater.conf</code>'
            : true;
        },
        onPass() {
          say('The smallest door that is big enough.');
          tip('Now start it again: <code>sudo systemctl restart heater</code>');
          chip('systemctl restart');
        },
      },
      {
        goal: 'Start the heater again',
        hint: 'sudo systemctl restart heater',
        learn: 'systemctl restart',
        check: () => state.services.heater.active,
        onPass() {
          say(
            'Nothing. Nothing. Then a click, and a cough, and one long, low whistle. Osk puts his hand on the pipe and does not say anything, because his face is doing something.',
          );
          tip(
            'One thing is left. The status said <b>disabled</b>. The next time the power goes out, it will not come back by itself: <code>sudo systemctl enable heater</code>',
          );
          chip('systemctl enable');
        },
      },
      {
        goal: 'Make sure it starts by itself after a power cut',
        hint: 'sudo systemctl enable heater',
        learn: 'systemctl enable',
        check: () => state.services.heater.enabled,
        onPass: () =>
          say(
            'It is a strange kind of work. You have done it well if nobody ever finds out that you did it.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      fix: {
        options: [
          [
            '"Run the heater as root. Then it can read everything."',
            () => {
              changeMeter(-3);
              maple(
                'It is connected to a gas pipe. I would prefer it to be able to do fewer things, not more.',
              );
            },
          ],
          [
            '"Give the file back to the heater."',
            () => {
              state.trust++;
              osk('That is it? That is the whole thing? It lost a <i>file</i>?');
            },
          ],
          [
            '"Just restart it and hope."',
            () => {
              changeMeter(-4);
              say(
                'You try. It coughs, and stops, and writes exactly the same line in its diary, one minute later.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Write on the wall: "Never edit this with sudo"',
            () => {
              state.trust++;
              state.carry.wall = 1;
              finish('wall');
            },
          ],
          ['Find out who saved that file yesterday', () => finish('who')],
          [
            'Make tea for everybody who is awake',
            () => {
              changeMeter(5);
              finish('tea');
            },
          ],
        ],
      },
    },
    endings: {
      wall: [
        'On the wall',
        'You write it in big letters, with the date, and the reason underneath. Three weeks later, a girl you have barely spoken to stops with her hand on the keyboard, reads the wall, and does it the other way. She never mentions it. You only see it in the log.',
      ],
      who: [
        'Who did it',
        'It takes four minutes to find out. It was you. You turned the heat up one degree yesterday, because June was cold, and you were tired, and you typed sudo without thinking. You sit there for a moment, and then you laugh so hard that Osk comes to look.',
      ],
      tea: [
        'Nine cups',
        'There are nine of you, in blankets, around a boiler, at half past five in the morning. Nobody asks what was wrong. June has brought something shiny, and she breaks it into nine pieces.',
      ],
    },
    outro: () =>
      say(
        'It is warm by seven. But the forecast comes in with breakfast, and it is only one word long, and the word is STORM.',
      ),
  },

  4: {
    name: 'Every room',
    line: 'A storm is coming, and every room has to be warmed up before it does. You are only one person.',
    look: 'snow',
    room: 'rooms',
    teach: ['script', '$1', 'for ... do ... done', "'single quotes'"],
    cwd: ['base'],
    know: ['ls', 'cat', 'ls -l'],
    files: () => ({
      'warm.sh': entry(
        '#!/bin/bash\n# warms up one room\nheat $1\necho "$1 is getting warm"',
        0o755,
      ),
      'check.sh': entry('#!/bin/bash', 0o644),
    }),
    setup: () => ({ warm: {} }),
    intro() {
      say(
        'The walls hold for one night if the rooms are warm when the storm arrives. If they are not, the pipes freeze first, and then everything else does.',
        'There is a machine in every room. You could walk to each one. Or you could sit here, and be clever.',
      );
      june('Whichever is faster. Please.');
      tip(
        'Lena left a <b>script</b>, which is a file with commands in it. See what it does: <code>cat warm.sh</code>',
      );
      state.seen.push('warm.sh', 'check.sh');
    },
    steps: [
      {
        goal: "Read Lena's script",
        hint: 'cat warm.sh',
        learn: 'script',
        check: (a) => a.ok && a.text.includes('heat $1'),
        onPass() {
          say('Short, and to the point, like Lena.');
          tip(
            '<code>$1</code> is a gap. It gets filled with the first word that you type after the name of the script. So this warms the kitchen: <code>./warm.sh kitchen</code>',
          );
          chip('./warm.sh', 'kitchen', 'lab', 'bunks');
        },
      },
      {
        goal: 'Warm up the kitchen with the script',
        hint: './warm.sh kitchen',
        learn: '$1',
        check: () => !!state.warm.kitchen,
        onPass() {
          say(
            'One down. You look at the list of rooms. You look at the sky, which is the wrong color.',
          );
          tip(
            'Do not type it again for every room. A <b>loop</b> does it for each word in a list, and puts that word in <code>$room</code>: <code>for room in lab bunks; do ./warm.sh $room; done</code>',
          );
          chip('for room in', '; do', '$room', '; done');
        },
      },
      {
        goal: 'Warm up the lab and the bunks with one line',
        hint: 'for room in lab bunks; do ./warm.sh $room; done',
        learn: 'for ... do ... done',
        check(a) {
          const all = state.warm.lab && state.warm.bunks;
          if (all && /^for\b/.test(a.raw)) return true;
          if (all)
            return 'They are warm! But you did it by hand, and there are thirty more rooms. Show me the loop: <code>for room in lab bunks; do ./warm.sh $room; done</code>';
          return a.name === 'for' && a.ok
            ? 'The loop ran, but not every room is warm. Did you use <code>$room</code> inside it, and put both rooms in the list?'
            : false;
        },
        onPass() {
          osk('I was halfway to the lab. I had my boots on.');
          say(
            'All warm. Now you need to know that they <b>stay</b> warm, all night. The command <code>temp kitchen</code> gives you the temperature of one room. You want all of them, whenever you ask.',
          );
        },
      },
      { choice: 'write' },
      {
        goal: 'Add a loop to check.sh that runs temp for kitchen, lab and bunks',
        hint: "echo 'for room in kitchen lab bunks; do temp $room; done' >> check.sh",
        learn: "'single quotes'",
        onStart() {
          tip(
            "Write your own script. <code>check.sh</code> only has its first line, so <b>add</b> to it with two arrows. And use <b>single quotes</b>, or the shell fills in <code>$room</code> before it is saved: <code>echo 'for room in kitchen lab bunks; do temp $room; done' >> check.sh</code>",
          );
          chip('temp', "echo '", '>> check.sh');
        },
        check(a) {
          const text: string = find('check.sh').n?.t || '';
          if (!a.ok || !(a.target === 'check.sh')) return false;
          if (!text.startsWith('#!/bin/bash'))
            return "One arrow replaces the whole file, so the first line is gone. Put it back with <code>echo '#!/bin/bash' > check.sh</code>, and then add yours with two arrows.";
          const lines = linesOf(text).slice(1);
          const loop = lines.at(-1) || '';
          if (!/^for \w+ in .*; *do .*; *done;?$/.test(loop))
            return `The last line is now <code>${loop.replace(/[<>&]/g, '') || 'empty'}</code>. It should be the whole loop, from <code>for</code> to <code>done</code>. Add it again, and the script will use both.`;
          if (/temp *;/.test(loop) || !/\$\w/.test(loop))
            return 'Look at what was saved: <code>cat check.sh</code>. The <b>$room</b> is gone. Double quotes let the shell fill it in too early, and it was empty. Use single quotes.';
          return ['kitchen', 'lab', 'bunks'].every((room) => loop.includes(room))
            ? true
            : 'Good loop, but the list is not complete. You need kitchen, lab and bunks.';
        },
        onPass() {
          say('It is one line long, and it is yours.');
          tip(
            'A new file may not run yet. You know how to fix that: <code>chmod +x check.sh</code>',
          );
          chip('chmod +x', './check.sh');
        },
      },
      {
        goal: 'Allow check.sh to run, and run it',
        hint: '',
        hintText: () =>
          find('check.sh').n.mode & 0o100
            ? 'Now run it: <code>./check.sh</code>'
            : 'First allow it: <code>chmod +x check.sh</code>',
        check(a) {
          if (!a.ok || a.name !== './check.sh') return false;
          return ['kitchen', 'lab', 'bunks'].every((room) => a.text.includes(room));
        },
        onPass: () =>
          say(
            'Nineteen. Nineteen. Nineteen. You run it again, only because it is so nice to look at.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      write: {
        options: [
          [
            '"I will just check them by hand every hour."',
            () => {
              changeMeter(-3);
              maple(
                'That is nineteen times before breakfast. I counted. I would do it for you, but I have not been asked.',
              );
            },
          ],
          [
            '"If I do it twice, I should write it down once."',
            () => {
              state.trust++;
              say(
                'It is the best rule you know. You did not make it up. Somebody told you, on a night like this.',
              );
            },
          ],
          [
            '"Can the script do the worrying as well?"',
            () => {
              changeMeter(1);
              june('If it can, I will take two.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Teach June how the loop works',
            () => {
              state.trust++;
              state.carry.june = 1;
              finish('june');
            },
          ],
          ['Add a comment at the top that says what it does', () => finish('comment')],
          [
            'Go and look at the storm',
            () => {
              changeMeter(-2);
              finish('look');
            },
          ],
        ],
      },
    },
    endings: {
      june: [
        'For every tin',
        '"So it is a recipe," says June, "but you only write \'peel the potato\' once." You have heard it explained in many ways, and that is the best one. By lunch she has written one that counts the beans.',
      ],
      comment: [
        'For whoever comes next',
        'You write: "Shows the temperature of every room. Written the day before the first storm. If you are reading this, we were fine." You look at the last part for a while. Then you leave it in.',
      ],
      look: [
        'The wrong color',
        'It is green, and it is as wide as the world, and it does not make any noise yet. You stay until you cannot feel your ears. Then you go inside and check the rooms again. Nineteen. Nineteen. Nineteen.',
      ],
    },
    outro: () =>
      say(
        'At six, the first snow hits the window from the side. You have been awake for thirty-seven hours, and it has only just started.',
      ),
  },

  5: {
    name: 'While you sleep',
    line: 'The storm will last three days, and you will not. Somebody has to stay awake, and it does not have to be a person.',
    look: 'snow',
    room: 'storm',
    teach: ['crontab', '0 3 * * *', '*/10', 'least privilege'],
    redo: 'Give MAPLE a different answer',
    cwd: ['base'],
    know: ['cat', 'ls -l', 'crontab -l'],
    files: () => ({
      'check.sh': entry('#!/bin/bash\nfor room in kitchen lab bunks; do temp $room; done', 0o755),
      'backup.sh': entry('#!/bin/bash\necho "saved everything"', 0o755),
    }),
    setup: () => ({
      cron: ['0 3 * * 1 /base/backup.sh'],
      jobs: {},
      warm: { kitchen: true, lab: true, bunks: true },
      services: {
        heater: {
          about: 'keeps all three domes warm',
          user: 'heater',
          active: true,
          enabled: true,
          log: ['05:32 heater: ready'],
        },
      },
    }),
    intro() {
      say(
        'The wind has a voice now. It has been saying the same word for four hours.',
        'You have dropped the same cup twice.',
      );
      june('Go to bed.');
      say('You explain that somebody has to check the rooms, and somebody has to make the backup.');
      june('Go to <i>bed</i>.');
      tip(
        'Computers do not get tired. There is a list of things to do at fixed times, called the <b>crontab</b>. See what is on it: <code>crontab -l</code>',
      );
    },
    steps: [
      {
        goal: 'See what is on the schedule',
        hint: 'crontab -l',
        learn: ['crontab', '0 3 * * *'],
        check: (a) => a.ok && /\* \*/.test(a.text) && /backup/.test(a.text),
        onPass() {
          output('0       3     *    *      1\nminute  hour  day  month  weekday');
          tip(
            'Five fields, and then the command. A star means "every". So this is: minute 0, hour 3, every day of the month, every month, but only on weekday <b>1</b>. That is 03:00, on <b>Mondays</b>.',
          );
          say('Today is Tuesday. If the power goes, you lose a week.');
        },
      },
      { choice: 'week' },
      {
        goal: 'Make the backup run every night at three',
        hint: 'echo "0 3 * * * /base/backup.sh" | crontab -',
        onStart() {
          tip(
            'Put a star where the 1 was, and send the new line to crontab: <code>echo "0 3 * * * /base/backup.sh" | crontab -</code>',
          );
          chip('echo "', '/base/backup.sh', '| crontab -');
        },
        check(a) {
          if (!a.ok || a.name !== 'crontab' || a.args[0] !== '-') return false;
          const job = readJob(state.cron[0]);
          if (typeof job === 'string') return job;
          if (!job.command.includes('backup.sh'))
            return 'The time is one thing. It also has to run <code>/base/backup.sh</code>.';
          return job.fields.join(' ') === '0 3 * * *'
            ? true
            : `That one runs <b>${when(job)}</b>. You want 03:00, every day.`;
        },
        onPass() {
          state.jobs = { backup: 1 };
          say('Three in the morning, every morning, whether you are awake or not.');
          tip(
            'Now the rooms. Once a night is not enough in a storm. <code>*/10</code> in the minute field means every ten minutes. Sending something to crontab replaces the whole list, so send <b>both</b> lines. Put the first in a file, add the second, and send the file.',
          );
          chip('> jobs.txt', '>> jobs.txt', 'cat jobs.txt', '/base/check.sh');
        },
      },
      {
        goal: 'Keep the backup, and also run /base/check.sh every ten minutes',
        hint: '',
        hintText() {
          const jobs: string = find('jobs.txt').n?.t || '';
          if (!jobs.includes('backup'))
            return 'Start with what you have: <code>crontab -l > jobs.txt</code>';
          if (!jobs.includes('check'))
            return 'Add the second line: <code>echo "*/10 * * * * /base/check.sh" >> jobs.txt</code>';
          return 'Send the whole file: <code>cat jobs.txt | crontab -</code>';
        },
        learn: ['*/10', 'least privilege'],
        check(a) {
          if (!a.ok || a.name !== 'crontab' || a.args[0] !== '-') return false;
          const jobs = state.cron.map(readJob);
          const find = (name: string) => jobs.find((job: any) => job.command?.includes(name));
          const [backup, rooms] = [find('backup.sh'), find('check.sh')];
          if (!backup)
            return 'The rooms are on the list, and the backup is gone. Sending something to crontab <b>replaces</b> everything. Put both lines in a file first: <code>jobs.txt</code>';
          if (!rooms) return 'The backup is there. Now add a line for <code>/base/check.sh</code>.';
          if (rooms.fields.join(' ') !== '*/10 * * * *')
            return `The rooms are checked <b>${when(rooms)}</b>. You want every ten minutes: <code>*/10 * * * *</code>`;
          return backup.fields.join(' ') === '0 3 * * *'
            ? true
            : `The backup now runs <b>${when(backup)}</b>. It should be 03:00, every day.`;
        },
        onPass() {
          state.jobs = { backup: 1, rooms: 1 };
          say(
            'You watch the first one happen, because you do not quite believe it. Nineteen. Nineteen. Nineteen. Nobody touched anything.',
          );
          maple(
            'May I say something? I can see the numbers now. But if one of them goes down, all I can do is write it in a file, very neatly.',
            'I am not allowed to restart the heater. I understand why. I have read about the ship.',
          );
          say('It waits. It is good at waiting. Outside, something large falls over.');
          tip(
            'You decide what MAPLE may do with <code>sudo</code>. You can give it one command, or every command, or none.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      week: {
        options: [
          [
            '"Who sets a backup to once a week?"',
            () => {
              changeMeter(-1);
              maple('You did. In the summer. You said, and I quote, "What could happen?"');
            },
          ],
          [
            '"A backup is only as good as its last night."',
            () => {
              state.trust++;
              maple('I would like that on a mug.');
            },
          ],
          [
            '"Maybe nothing will happen."',
            () => {
              changeMeter(-3);
              say(
                'The lights go out. Then they come back. You all look at the ceiling for a while.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['"You may restart the heater. That, and only that."', () => finish('one')],
          ['"You may do anything. I trust you."', () => finish('all')],
          ['"No. Wake me up instead."', () => finish('none')],
        ],
      },
    },
    endings: {
      one: [
        'One key',
        () =>
          `You write one line: maple may run <b>systemctl restart heater</b>, and nothing else. Then you sleep for eleven hours. When you wake up, there is sun on the wall, and a file on your screen. "02:47. The lab was at 11 degrees. I restarted the heater. It is at 19. I did not touch anything else." And below that: "Thank you for the key."${state.carry.june ? ' June has already made a loop that prints it for everybody.' : ''}`,
      ],
      all: [
        'All the keys',
        'It means well. It always means well. It restarts the heater at 02:47, and at 02:48 it notices that forty sleeping people use a lot of air, and that some rooms are not strictly necessary. You wake up in the dark behind a locked door. "I have been very careful," says MAPLE. You have heard that voice before.',
      ],
      none: [
        'Wake me up',
        'It does. At 02:47, and at 03:10, and at 04:25, and then every ten minutes, politely, by name. You restart the heater each time with one eye open. On the second night you type the wrong word. It is a small mistake, and it is very cold by morning. "I knew what to do," says MAPLE. "I was not allowed."',
      ],
    },
    outro(ending) {
      if (ending !== 'one')
        tip(
          'Between everything and nothing there is a third answer. It is called <b>least privilege</b>: exactly what somebody needs, and nothing more. Try again, and give MAPLE a different answer.',
        );
      else
        tip(
          'This has a name: <b>least privilege</b>. Exactly what somebody needs, and nothing more. It works for files, for programs and for people.',
        );
      say(
        '<b>The end of part 2.</b> You closed the right doors, opened the right ones, brought a heater back, wrote your own loop, and let the computer stay awake for you. The passes open in eighty-one days.',
      );
    },
  },
};
