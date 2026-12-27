/** The Night Shift: part 2 of the zoo. It teaches what security teams do with alerts and logs. */
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { file, find, folder } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import {
  CHANGES,
  EVERYTHING,
  KIOSK,
  OUTGOING,
  QUEUE,
  signInLog,
  STAFF,
  STRANGER,
  TONIGHT,
} from './evidence';

const tess = speaker('TESS', 230);
const priya = speaker('PRIYA', 300);

export const glossary: Record<string, string> = {
  alert: 'a computer saying "this looks odd". It might be wrong',
  'false alarm': 'an alert with an innocent reason. Write the reason down',
  severity: 'how loud an alert is. Loud does not mean dangerous',
  escalate: 'pass it to somebody who can act on it',
  baseline: 'what normal looks like. You need it to notice what is not',
  cut: 'keeps one column of every line',
  'uniq -c': 'counts lines that are the same, if they are next to each other',
  sort: 'puts lines in order. -n sorts by number',
  timeline: 'everything that happened, from every log, in order',
  'cat a b': 'joins several files together',
  'outgoing traffic': 'what leaves your network. Stolen things have to leave too',
  'grep -v': 'hides the lines that contain a word',
  'sort -n -k': 'sorts by the number in one column',
  'ufw deny out to': 'stops your computers from sending to one address',
  'head -n 1': 'shows only the first line',
  'default password': 'the one it came with. Everybody knows it',
  report: 'when it began, who, how, and what you did',
  'clean backup': 'one from before the attacker got in, not just the newest',
};

const text = (body: string) => file(body, 'priya');
const logs = (files: Record<string, string>) =>
  folder(Object.fromEntries(Object.entries(files).map(([name, body]) => [name, text(body)])));
const linesOf = (body: string) => body.split('\n').filter(Boolean);
/** True if the last number on each line goes up all the way, or down all the way. */
const bySize = (lines: string[]) => {
  const sizes = lines.map((line) => Number(line.split(' ').pop()));
  const up = [...sizes].sort((a, b) => a - b).join();
  return [sizes.join(), [...sizes].reverse().join()].includes(up);
};
/** True if every line is in time order. */
const inOrder = (lines: string[]) => lines.every((line, i) => !i || lines[i - 1] <= line);

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'The bird that cried wolf',
    line: 'Your first night shift. Four alarms are ringing, and three of them are nothing.',
    look: 'owl',
    room: 'desk',
    teach: ['alert', 'severity', 'false alarm', 'escalate'],
    cwd: ['shift'],
    know: ['ls', 'cat'],
    files: () => logs({ 'queue.txt': QUEUE, 'changes.txt': CHANGES, 'staff.txt': STAFF }),
    setup: () => ({ queue: { 1: 'new', 2: 'new', 3: 'new', 4: 'new' } }),
    intro() {
      say(
        'A quarter past ten at night at Larkspur Zoo. Everything with eyes is either asleep or looking at you.',
        'Since the business with the gates, the zoo has a new alarm system. It is called WARBLER. When something odd happens on the network, it chirps.',
      );
      tess(
        'I am Tess, I do the nights. That thing has not stopped since half past nine. I put a towel over it.',
      );
      say('You take the towel off. Four alerts are waiting.');
      tip('See what it is so upset about: <code>cat queue.txt</code>');
      state.seen.push('queue.txt');
    },
    steps: [
      {
        goal: 'Read the queue of alerts',
        hint: 'cat queue.txt',
        learn: ['alert', 'severity'],
        check: (a) => a.ok && /WHAT HAPPENED/.test(a.text),
        onPass() {
          say('Two are marked HIGH, one MEDIUM, and one LOW.');
          tip(
            'That is the <b>severity</b>: how worried the computer is. It does not know your zoo. It only knows its rules.',
          );
        },
      },
      { choice: 'first' },
      {
        goal: 'Find out what changed at the zoo today',
        hint: 'cat changes.txt',
        onStart: () => {
          tip(
            'Before you chase anything, look for a boring reason. The day shift leaves notes: <code>cat changes.txt</code>',
          );
          chip('changes.txt');
        },
        check: (a) => a.ok && /WHAT CHANGED/.test(a.text) && (state.flags.changes = true),
        onPass() {
          say(
            'An incubator. A camera that has forgotten its password. A backup that is always enormous.',
            'You feel your shoulders come down.',
          );
          tip(
            'An alert with an innocent reason is a <b>false alarm</b>. Close each one by its number: <code>close 1</code>. Leave the one you cannot explain.',
          );
          chip('close');
        },
      },
      {
        goal: 'Close the three false alarms',
        hint: '',
        hintText: () =>
          `Match each alert with a line in the notes. Next: <code>close ${['1', '3', '4'].find((n) => state.queue[n] === 'new')}</code>`,
        learn: 'false alarm',
        check: () => ['1', '3', '4'].every((n) => state.queue[n] === 'closed'),
        onPass() {
          say('The chirping gets thinner, and then there is only one bird left.');
          output(linesOf(QUEUE)[2]);
          say('LOW. The quietest one of the four. Finch looks after the parrots.');
          tip('Is that strange? It depends where Finch is: <code>cat staff.txt</code>');
          chip('staff.txt');
        },
      },
      {
        goal: 'Find out where Finch is tonight',
        hint: 'cat staff.txt',
        check: (a) => a.ok && /WHO IS WHERE/.test(a.text) && (state.flags.staff = true),
        onPass() {
          say(
            'In Peru. Watching birds. <b>No phone, no laptop.</b>',
            'You read it twice. Then you look at the clock on the alert. Somebody was Finch twenty minutes ago.',
          );
          tip(
            'You cannot explain it, so it is not yours to close. <b>Escalate</b> it, which means passing it to somebody who can act: <code>raise 2</code>',
          );
          chip('raise');
        },
      },
      {
        goal: 'Raise the alert you cannot explain',
        hint: 'raise 2',
        learn: 'escalate',
        check: () => state.queue[2] === 'raised',
        onPass() {
          priya('It is half past ten. Tell me it is not the penguin.');
          say('It is not the penguin.');
          priya(
            'Finch sent me a postcard yesterday. A real one. With a stamp. What do you want to do?',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      first: {
        options: [
          [
            'Start with the loudest one',
            () => {
              changeMeter(-3);
              tess('That is what I did last week. It was a toaster.');
            },
          ],
          [
            'Start with whatever I can explain fastest',
            () => {
              state.trust++;
              say(
                'Clear away the noise, and see what is left. It is how you find anything in a zoo.',
              );
            },
          ],
          [
            'Put the towel back',
            () => {
              changeMeter(-3);
              say('It chirps through the towel.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Lock the account now, and explain later',
            () => {
              state.trust++;
              state.carry.locked = 1;
              finish('lock');
            },
          ],
          [
            'Leave it open, and watch what they do',
            () => {
              state.carry.watched = 1;
              finish('watch');
            },
          ],
          [
            'Send Finch an email to ask',
            () => {
              state.trust--;
              changeMeter(-3);
              finish('email');
            },
          ],
        ],
      },
    },
    endings: {
      lock: [
        'Locked',
        'Finch\'s account goes dark. If it really was Finch, he will be annoyed for one afternoon in January. "I can live with that," says Priya. You can hear her looking for her shoes.',
      ],
      watch: [
        'Watching',
        'It is a gamble, and you say so out loud. A thief who thinks nobody is looking leaves footprints. A thief nobody stops also leaves with things. Priya is quiet for a second. "One hour," she says.',
      ],
      email: [
        'You have mail',
        'You write a polite message to Finch. Four minutes later, he answers. "All fine! It was me :)" You look at the staff list again. No phone, no laptop. You have just told the thief that you noticed.',
      ],
    },
    outro: () =>
      say('Out in the dark, in the aviary, something large says "hello" in the voice of a man.'),
  },

  2: {
    name: 'Normal is boring',
    line: 'Twelve days of sign-ins, and one of them is a lie. First find out what an ordinary day looks like.',
    look: 'owl',
    room: 'desk',
    teach: ['baseline', 'cut', 'uniq -c', 'sort'],
    cwd: ['shift'],
    know: ['cat', 'grep'],
    files: () => logs({ 'signin.log': signInLog() }),
    intro() {
      priya('I am in the car. Is it only Finch?');
      say(
        'Good question. The sign-in log goes back twelve days, and every line looks exactly like every other line.',
      );
      tip(
        'You cannot spot something strange until you know what normal is. That is called the <b>baseline</b>. Start with one person: <code>grep finch signin.log</code>',
      );
      chip('finch', 'signin.log');
      state.seen.push('signin.log');
    },
    steps: [
      {
        goal: "See all of Finch's sign-ins",
        hint: 'grep finch signin.log',
        learn: 'baseline',
        check: (a) =>
          a.ok &&
          linesOf(a.text).length > 3 &&
          linesOf(a.text).every((line) => line.includes('finch')),
        onPass() {
          say(
            `Every morning, the same desk: <b>10.0.8.21</b>. Then a holiday. Then tonight, from <b>${STRANGER}</b>.`,
            'That is how it looks when somebody borrows a name. The name is right, and everything around it is wrong.',
          );
          tip(
            'Now do it for everybody at once. The address is the <b>4th</b> word on each line, and there is a space between the words. <code>cut</code> keeps only that column: <code>cut -d " " -f 4 signin.log</code>',
          );
          chip('cut -d " " -f 4');
        },
      },
      {
        goal: 'Keep only the addresses',
        hint: 'cut -d " " -f 4 signin.log',
        learn: 'cut',
        check: (a) =>
          a.ok &&
          (linesOf(a.text).length > 30 && linesOf(a.text).every((x) => /^[\d.]+$/.test(x))
            ? true
            : a.name === 'cut'
              ? 'That is a different column. Count the words on a line: date, time, name, <b>address</b>.'
              : false),
        onPass() {
          say('A long, dull column of numbers. Dull is good. You want to know how dull.');
          tip(
            '<code>uniq -c</code> counts lines that are the same, but only if they are next to each other. So put them in order first: <code>cut -d " " -f 4 signin.log | sort | uniq -c</code>',
          );
          chip('| sort', '| uniq -c');
        },
      },
      {
        goal: 'Count how often each address appears',
        hint: 'cut -d " " -f 4 signin.log | sort | uniq -c',
        learn: 'uniq -c',
        check: (a) =>
          a.ok &&
          (linesOf(a.text).length === 6 && /\d+ 192\.0\.2\.50/.test(a.text)
            ? true
            : a.raw.includes('uniq') && !a.raw.includes('sort')
              ? 'Close. Without <code>sort</code> in the middle, the same address is counted again and again.'
              : false),
        onPass() {
          state.counted = true;
          say(
            'Thirty-eight sign-ins turn into <b>six lines</b>. You can see the whole zoo at once.',
          );
          tip(
            'Rare things are the interesting ones. Add <code>| sort -n</code> to the end, to put the smallest numbers first.',
          );
          chip('| sort -n');
        },
      },
      {
        goal: 'Put the rarest address first',
        hint: 'cut -d " " -f 4 signin.log | sort | uniq -c | sort -n',
        learn: 'sort',
        check: (a) => a.ok && linesOf(a.text).length === 6 && /^\s*1 192\.0\.2\.50/.test(a.text),
        onPass: () =>
          say(
            `Two addresses do not belong to a desk at the zoo. <b>192.0.2.50</b> was here once. <b>${STRANGER}</b> was here three times.`,
            'You only knew about one of those three.',
          ),
      },
      { choice: 'rare' },
      {
        goal: `See who used ${STRANGER}`,
        hint: `grep ${STRANGER} signin.log`,
        onStart: () => {
          tip('Turn the question around. Do not ask about the person. Ask about the address.');
          chip(STRANGER);
        },
        check: (a) =>
          a.ok &&
          linesOf(a.text).length === 3 &&
          linesOf(a.text).every((x) => x.includes(STRANGER)),
        onPass: () =>
          say(
            'Finch, tonight. And before that, somebody called <b>kiosk</b>, at 02:14 and at 01:40, days ago.',
            'There is nobody at the zoo called Kiosk. There is, however, a ticket machine.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      rare: {
        options: [
          [
            '"192.0.2.50 is the thief. It is the rarest."',
            () => {
              changeMeter(-3);
              tess(
                "On Saturday? That was me, at my sister's house. I wanted to see if the bats had eaten.",
              );
              say('Rare means "look here first". It does not mean "guilty".');
            },
          ],
          [
            '"Let me ask who was away from their desk."',
            () => {
              state.trust++;
              tess('The one from Saturday is me. My sister has terrible wifi and a very nice dog.');
              say('One mystery less, for the price of one question.');
            },
          ],
          [
            '"Block them both."',
            () => {
              changeMeter(-4);
              tess('You just locked me out of the feeding times. The otters are looking at me.');
              say('You undo it.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Tell Priya it started days ago',
            () => {
              state.trust++;
              finish('early');
            },
          ],
          [
            'Go and look at the ticket machine',
            () => {
              changeMeter(-3);
              finish('machine');
            },
          ],
          [
            'Write "kiosk" on your hand, and keep reading',
            () => {
              state.carry.hand = 1;
              finish('hand');
            },
          ],
        ],
      },
    },
    endings: {
      early: [
        'Not just tonight',
        'The car goes quiet. "Days," says Priya. "So tonight is not the beginning." No, you say. Tonight is the part where they come and get it.',
      ],
      machine: [
        'The ticket machine',
        'It stands by the gate with its screen glowing, very proud of itself. WELCOME TO LARKSPUR ZOO, it says. Underneath, in small letters: SETUP NOT COMPLETE.',
      ],
      hand: [
        'Kiosk',
        'You write it next to a phone number and a drawing of an owl. It is the kind of note that makes no sense in the morning, unless it turns out to be the whole answer.',
      ],
    },
    outro: () => say('At one minute past eleven, very softly, the alarm system had chirped again.'),
  },

  3: {
    name: 'Three witnesses',
    line: 'The doors, the files and the sign-ins each saw a piece of it. Put them in the same room.',
    look: 'owl',
    room: 'map',
    teach: ['cat a b', 'sort', 'timeline'],
    cwd: ['logs'],
    know: ['cat', 'grep', 'sort'],
    files: () => logs(TONIGHT),
    intro() {
      say(
        "A new alert, marked LOW: somebody opened the east door of the aviary with a badge. It is Finch's badge.",
      );
      tess('Finch is in Peru.');
      say('Finch is in Peru. You look at each other.');
      tip(
        'Up to now this was a person on the internet. Doors are different. Look at the door log: <code>cat doors.log</code>',
      );
      state.seen.push(...Object.keys(TONIGHT));
    },
    steps: [
      {
        goal: 'See which doors were opened tonight',
        hint: 'cat doors.log',
        check: (a) => a.ok && /aviary-east/.test(a.text),
        onPass() {
          state.known = 1;
          say(
            'The staff gate at 22:48. The aviary at 23:01. Somebody has walked through your zoo with a badge that should be in a drawer.',
          );
          tip(
            'One log is one witness. You have three. <code>cat</code> can read them all at once: <code>cat doors.log files.log signin.log</code>. Then sort them, so that the times are in order: add <code>| sort</code>.',
          );
          chip('doors.log files.log signin.log', '| sort');
        },
      },
      {
        goal: 'Put all three logs together, in order of time',
        hint: 'cat doors.log files.log signin.log | sort',
        learn: ['cat a b', 'sort'],
        check(a) {
          const lines = linesOf(a.text);
          if (!a.ok || lines.length < 11) return false;
          return inOrder(lines)
            ? true
            : 'All the pieces are there, but the times jump around. Add <code>| sort</code> to the end.';
        },
        onPass() {
          state.known = 2;
          say('Now it is a story. But Tess is in it too, feeding things.');
          tip(
            'Keep only the lines about Finch, and save them in a file. A <b>timeline</b> is the first thing anybody will ask you for: <code>cat doors.log files.log signin.log | grep finch | sort > timeline.txt</code>',
          );
          chip('| grep finch', '> timeline.txt');
        },
      },
      {
        goal: 'Save a timeline of everything "Finch" did, in timeline.txt',
        hint: 'cat doors.log files.log signin.log | grep finch | sort > timeline.txt',
        learn: 'timeline',
        check(a) {
          const saved = find('timeline.txt').n?.t;
          if (!a.ok || saved == null) return false;
          const lines = linesOf(saved);
          if (lines.some((line) => !line.includes('finch')))
            return 'There are other people in that file. Put <code>| grep finch</code> in the middle.';
          if (lines.length < 6)
            return `That has ${lines.length} of the 6 lines. Did you use all three logs?`;
          return inOrder(lines)
            ? true
            : 'All six are there. Now add <code>| sort</code> before the arrow.';
        },
        onPass() {
          state.known = 3;
          say('It is saved. Six lines. You read them slowly, like a sentence.');
          tip('Read what you made: <code>cat timeline.txt</code>');
          chip('timeline.txt');
        },
      },
      {
        goal: 'Read your timeline',
        hint: 'cat timeline.txt',
        check: (a) => a.ok && /printed a new badge/.test(a.text) && /aviary-east/.test(a.text),
        onPass() {
          state.known = 4;
          say(
            'They signed in as Finch. They looked at a <b>map</b> of the aviary. They copied the <b>chip numbers</b> of the parrots. They <b>printed themselves a badge</b>. And then they stopped being on the internet, and came here.',
          );
          tess('The Admiral.');
          say(
            'The Admiral is a hyacinth macaw. He is seventy years old, he can say eleven rude things in Portuguese, and he is worth more than the car park.',
          );
          say('The last line says 23:01. It is four minutes past.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      end: {
        options: [
          [
            'Turn on every light in the aviary, and call the police',
            () => {
              state.trust++;
              state.carry.admiral = 1;
              finish('lights');
            },
          ],
          [
            'Run there yourself',
            () => {
              changeMeter(-6);
              finish('run');
            },
          ],
          [
            'Take the badge away, so that no door opens for it',
            () => {
              state.trust++;
              state.carry.admiral = 1;
              finish('badge');
            },
          ],
        ],
      },
    },
    endings: {
      lights: [
        'Every light at once',
        'Two hundred birds wake up together and tell everybody about it. It is the loudest thing you have ever heard. A figure in a dark coat runs for the fence with an empty bag. On his branch, the Admiral says something in Portuguese.',
      ],
      run: [
        'In the dark',
        'You get there in ninety seconds, with a torch and no plan. A shape goes past you, fast, and knocks you into a bush. You are fine. The bag was moving. "Never on your own," says Tess, helping you up. "Not for a parrot. Not for anything."',
      ],
      badge: [
        'The door that did not open',
        'You switch the badge off. Somewhere inside the aviary, somebody pushes a door that worked four minutes ago. They try it again. By the time the police arrive, they have been sitting on an upturned bucket for a quarter of an hour, being insulted by a macaw.',
      ],
    },
    outro: () =>
      say(
        state.carry.admiral
          ? 'The Admiral is safe. But Tess is frowning at the ceiling. "How did they know when I was in the reptile house?" she says.'
          : 'They find the bag by the fence at half past eleven, with the Admiral inside it, furious. "How did they know when I was in the reptile house?" says Tess.',
      ),
  },

  4: {
    name: 'What left the building',
    line: 'Somebody told the thief exactly when to come. It was not a person.',
    look: 'owl',
    room: 'aviary',
    teach: ['outgoing traffic', 'sort -n -k', 'grep -v', 'ufw deny out to'],
    cwd: ['logs'],
    know: ['cat', 'grep', 'sort'],
    files: () => logs({ 'outgoing.log': OUTGOING }),
    intro() {
      say(
        'Midnight. The police have gone, and the birds have nearly stopped shouting.',
        'Tess walks a different way every night. The thief still knew where she was. So something at the zoo has been talking.',
      );
      tip(
        'Until now you have watched what comes in. Look at the <b>outgoing traffic</b> instead. Stolen things have to leave: <code>cat outgoing.log</code>',
      );
      state.seen.push('outgoing.log');
    },
    steps: [
      {
        goal: 'See what the zoo has been sending out',
        hint: 'cat outgoing.log',
        learn: 'outgoing traffic',
        check: (a) => a.ok && /aviary-camera/.test(a.text) && /backup-server/.test(a.text),
        onPass() {
          say('Time, device, where it went, and how many megabytes.');
          tip(
            'Put the biggest at the bottom. The size is the <b>4th</b> column, and it is a number: <code>sort -n -k 4 outgoing.log</code>',
          );
          chip('sort -n -k 4', 'outgoing.log');
        },
      },
      {
        goal: 'Sort them by size',
        hint: 'sort -n -k 4 outgoing.log',
        learn: 'sort -n -k',
        check(a) {
          const lines = linesOf(a.text);
          if (!a.ok || lines.length !== 10) return false;
          if (bySize(lines)) return true;
          return a.name === 'sort'
            ? 'It sorted, but not by size. You need <code>-k 4</code> for the column, and <code>-n</code> so that it treats them as numbers.'
            : false;
        },
        onPass: () =>
          say(
            'The biggest by far is <b>backup-server</b>, with 9400. Your heart jumps, and then you remember. It does that every night. It is supposed to.',
          ),
      },
      { choice: 'big' },
      {
        goal: 'Hide the backup, and sort what is left by size',
        hint: 'grep -v backup outgoing.log | sort -n -k 4',
        learn: 'grep -v',
        onStart: () => {
          tip(
            'Take away what you already understand. <code>grep -v</code> shows every line that does <b>not</b> contain a word: <code>grep -v backup outgoing.log | sort -n -k 4</code>',
          );
          chip('grep -v', 'backup', '| sort -n -k 4');
        },
        check(a) {
          const lines = linesOf(a.text);
          if (!a.ok || a.text.includes('backup') || lines.length !== 8) return false;
          return bySize(lines)
            ? true
            : 'The backup is gone. Now sort the rest: add <code>| sort -n -k 4</code>.';
        },
        onPass() {
          say(
            `With the noise gone, it is easy to see. <b>aviary-camera</b>. Three times tonight, about 700 megabytes each, to <b>${STRANGER}</b>.`,
            'You look up. On the wall above the branch, a small red light looks back.',
          );
          tess('It has been sending them pictures. Of me. Of where I walk.');
          tip(
            `Stop it. The firewall works in both directions, and this time you are closing the way <b>out</b>: <code>ufw deny out to ${STRANGER}</code>`,
          );
          chip('ufw deny out to', STRANGER);
        },
      },
      {
        goal: 'Stop the camera from sending anything else',
        hint: `ufw deny out to ${STRANGER}`,
        learn: 'ufw deny out to',
        check: () => state.blocked.includes(STRANGER),
        onPass() {
          state.quiet = true;
          say('The red light goes out. For the first time tonight, nobody is watching.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      big: {
        options: [
          [
            '"Stop the backup, just in case."',
            () => {
              changeMeter(-3);
              priya(
                'Please do not. If tonight gets worse, that backup is the only thing I want in the world.',
              );
            },
          ],
          [
            '"That is normal. What does it look like without it?"',
            () => {
              state.trust++;
              say('You are starting to like boring things. Boring things can be crossed out.');
            },
          ],
          [
            '"Is it the camera?"',
            () => {
              changeMeter(2);
              tess('Which camera?');
              say('You have a feeling. Now get the proof.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Unplug the camera, and keep it as evidence',
            () => {
              state.trust++;
              state.carry.camera = 1;
              finish('evidence');
            },
          ],
          [
            'Wipe it, and put it back on the wall',
            () => {
              changeMeter(-3);
              finish('wipe');
            },
          ],
          ['Point it at Kevin', () => finish('kevin')],
        ],
      },
    },
    endings: {
      evidence: [
        'In a paper bag',
        'You unplug it, write the time on a paper bag, and sign it. In the morning, a detective opens the bag and says "Oh, well done" in a voice that makes the whole night feel shorter.',
      ],
      wipe: [
        'Good as new',
        'It works perfectly now. It has also forgotten everything it ever knew, including who was talking to it. You realise this about four seconds after you press the button.',
      ],
      kevin: [
        'Penguin television',
        "It cannot reach the thief any more, so it is only for you. Kevin stands in front of it for an hour. He is asleep, or he is acting. By one o'clock, Tess has made popcorn.",
      ],
    },
    outro: () =>
      say(
        'You have a name, an address and a timeline. What you still do not have is the beginning. How did somebody get into a camera?',
      ),
  },

  5: {
    name: 'Before breakfast',
    line: 'The zoo opens at nine. Find the first footprint, write it down, and choose the right backup.',
    look: 'owl',
    room: 'dawn',
    teach: ['head -n 1', 'default password', 'report', 'clean backup'],
    redo: 'Do the last part again',
    cwd: ['morning'],
    know: ['ls', 'cat', 'grep'],
    files: () =>
      logs({
        'everything.log': EVERYTHING,
        'kiosk.txt': KIOSK,
        'zoo-12-09.img': '(a backup of every system, made on 9 December)',
        'zoo-12-14.img': '(a backup of every system, made on 14 December)',
        'zoo-12-18.img': '(a backup of every system, made on 18 December)',
      }),
    intro() {
      say('Five in the morning. The sky over the otters is going grey.');
      priya(
        'The director will be here at eight, and he will ask me one thing. "Is it over?" What do I tell him?',
      );
      say('You do not know yet. You know how it ended. You need to know how it <b>began</b>.');
      tip(
        `Priya has put every log into one file, in order. Find the stranger's lines, and keep only the first one: <code>grep ${STRANGER} everything.log | head -n 1</code>`,
      );
      chip(STRANGER, 'everything.log', '| head -n 1');
    },
    steps: [
      {
        goal: 'Find the very first time the stranger got in',
        hint: `grep ${STRANGER} everything.log | head -n 1`,
        learn: 'head -n 1',
        check: (a) =>
          a.ok &&
          (linesOf(a.text).length === 1 && a.text.startsWith('12-11 02:14')
            ? true
            : linesOf(a.text).length > 1 && a.text.includes(STRANGER)
              ? 'The first one is in there. Add <code>| head -n 1</code> to keep only the top line.'
              : false),
        onPass() {
          say(
            '<b>12-11, 02:14.</b> Eight days ago. They have been in the building, in a way, for more than a week.',
            'And they came in as the ticket machine.',
          );
          tip(
            'Marlo set it up the day before. The instructions are still here: <code>cat kiosk.txt</code>',
          );
          chip('kiosk.txt');
        },
      },
      {
        goal: "Read the ticket machine's instructions",
        hint: 'cat kiosk.txt',
        learn: 'default password',
        check: (a) => a.ok && /QUICK START/.test(a.text),
        onPass() {
          say(
            'The name is kiosk. The password is kiosk. It says so on the internet, in eleven languages, with a picture.',
          );
          tip(
            'That is a <b>default password</b>: the one it came with. People who want to get in try those first.',
          );
        },
      },
      { choice: 'marlo' },
      {
        goal: 'Write report.txt: when it began, from which address, and through what',
        hint: `echo "Began 12-11 from ${STRANGER} through the kiosk" > report.txt`,
        learn: 'report',
        onStart: () => {
          tip(
            'Three facts, in one plain sentence, that somebody can read before coffee. Use <code>echo "..." > report.txt</code>',
          );
          chip('echo "', '> report.txt');
        },
        check(a) {
          const report = find('report.txt').n?.t;
          if (!a.ok || report == null) return false;
          const missing = [
            [/12-11/, 'the day it began (look at the first line you found)'],
            [new RegExp(STRANGER.replace(/\./g, '\\.')), 'the address it came from'],
            [/kiosk|ticket/i, 'what they came in through'],
          ].filter(([pattern]) => !(pattern as RegExp).test(report));
          return missing.length
            ? `It still needs ${missing.map(([, what]) => what).join(', and ')}. Write the whole sentence again.`
            : true;
        },
        onPass() {
          priya('One sentence. No drama. I could kiss you. I am not going to.');
          say(
            'One thing is left. You cannot trust these computers any more. Every system has to be put back the way it was, from a backup.',
          );
          tip(
            'There are three: <code>ls</code> shows them. The newest one has the most in it. But think about <b>when they got in</b>. Then type <code>restore</code> and a name.',
          );
          chip('restore', 'zoo-12-09.img', 'zoo-12-14.img', 'zoo-12-18.img');
        },
      },
      {
        goal: 'Choose a backup, and restore it',
        hint: '',
        hintText: () =>
          'They got in on 12-11, so everything made after that has them inside it. You want the last one from before: <code>restore zoo-12-09.img</code>',
        learn: 'clean backup',
        check: () => !!state.restored,
        onPass() {
          if (state.restored !== '12-09') return finish('again');
          say(
            'It takes forty minutes. You lose ten days of ticket sales, and a spreadsheet about hay. You also lose <b>them</b>.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      marlo: {
        options: [
          [
            '"Marlo should have known better."',
            () => {
              state.trust--;
              priya(
                'Marlo feeds giraffes. Nobody told him there was a password. That one is on us.',
              );
            },
          ],
          [
            '"Nobody told him. We need a checklist."',
            () => {
              state.trust++;
              priya('Write it. I will print it. I will put it on a wall with a penguin on it.');
            },
          ],
          [
            '"Why was a ticket machine able to reach a camera?"',
            () => {
              state.trust++;
              priya(
                'That is a much better question than the one I was going to ask. Put it in the plan for January.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Change every default password before the gates open', () => finish('dawn')],
          ['Ask for a bigger, louder alarm system', () => finish('louder')],
          ['Go home. You have earned it', () => finish('home')],
        ],
      },
    },
    endings: {
      dawn: [
        'Good morning',
        () =>
          `There are fourteen of them. The till. The vending machine. The egg incubator, whose password was "egg". At ten to nine, you change the last one, and the gates open on time. The director asks if it is over. "Yes," says Priya, "and I can show you why." ${state.carry.admiral ? 'In the aviary, the Admiral tells the first school party of the day something their teacher will not translate.' : 'In the aviary, the Admiral is still telling everybody about the bag.'}`,
      ],
      louder: [
        'Twice as loud',
        'The director loves it. It costs more than the otters. It arrives in February, it chirps four hundred times a day, and by March there is a towel over it. The ticket machine\'s password is still "kiosk".',
      ],
      home: [
        'Asleep on the bus',
        'You sleep for nine hours. At two in the morning, somebody tries the ticket machine again. Name: kiosk. Password: kiosk. The clean backup was so clean that it put the old password back, too.',
      ],
      again: [
        'They came with the furniture',
        () =>
          `The backup from ${state.restored} is newer, and it is nearly perfect. It has the hay spreadsheet. It also has a small extra account, made at 02:31 one night, that nobody remembers. At nine minutes past nine, WARBLER chirps. Severity: LOW.`,
      ],
    },
    outro(ending) {
      if (ending !== 'dawn')
        tip(
          'Two things have to be true at the end: they are <b>out</b> (a backup from before they came), and they <b>cannot come back the same way</b> (fix how they got in). Try the last part again.',
        );
      say(
        '<b>The end of part 2.</b> You read alerts, you knew what normal was, you built a timeline and you found the first footprint. That is the real job.',
      );
    },
  },
};
