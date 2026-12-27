/** Something Is Loose: the story. Everything here is about defending, never attacking. */
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { file, folder } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import {
  ATTACKER,
  BAD_SCRIPT,
  EMAILS,
  GOOD_SCRIPT,
  KNOWN_GOOD,
  LEAKED,
  signInLog,
  STAFF_HASHES,
  WEB_LOG,
} from './evidence';

const marlo = speaker('MARLO', 200);
const priya = speaker('PRIYA', 300);
const vet = speaker('DR. OKO', 250);

export const glossary: Record<string, string> = {
  phishing: 'a fake message that tries to make you give something away',
  "sender's address": 'the part after the @ says who really sent it',
  grep: 'finds lines that contain a word',
  '| wc -l': 'counts the lines',
  'brute force': 'guessing passwords again and again until one works',
  'ufw deny from': 'blocks one address',
  hash: 'a fingerprint of some text. You cannot turn it back',
  sha256sum: 'makes the fingerprint of a file',
  passphrase: 'a few random words. Long beats complicated',
  'usermod -L': 'locks an account so nobody can sign in',
  'two-step sign-in': 'a password plus a code from your phone',
  diff: 'shows how two files are different',
  'chmod o-w': 'stops everybody else from changing a file',
  contain: 'cut the attacker off first',
  evidence: 'save the logs before you clean up',
  backup: 'a good copy, kept somewhere safe',
};

const readAll = (names: string[]) => names.every((name) => state.flags[name]);
const remember = (attempt: any) =>
  attempt.read?.forEach((name: string) => (state.flags[name] = true));
const text = (body: string) => file(body, 'priya');

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'You have mail',
    line: 'First day in the security office of a zoo. Three emails are waiting, and one of them is lying.',
    look: 'jungle',
    room: 'office',
    teach: ['phishing', "sender's address", 'grep'],
    cwd: ['desk', 'mail'],
    know: ['ls', 'cat', 'cd'],
    files: () => ({
      mail: folder(
        Object.fromEntries(Object.entries(EMAILS).map(([name, body]) => [name, text(body)])),
      ),
      logs: folder({ 'web.log': text(WEB_LOG) }),
    }),
    intro() {
      say(
        'Your office at Larkspur Zoo used to be a broom cupboard. There are two screens, a mug, and a penguin.',
      );
      marlo(
        'That is Kevin. He got out last night. The gate opened by itself at three in the morning, and he walked here. I am Marlo, I do the feeding. You are the computer person?',
      );
      say('You are the computer person. You have been the computer person for four minutes.');
      tip(
        'Start with your inbox. <code>ls</code> shows the emails, and <code>cat 1.eml</code> opens one. Read all three.',
      );
      state.seen.push(...Object.keys(EMAILS));
    },
    steps: [
      {
        goal: 'Read all three emails',
        hint: '',
        hintText: () =>
          `Next one: <code>cat ${Object.keys(EMAILS).find((name) => !state.flags[name])}</code>`,
        check(attempt) {
          remember(attempt);
          return readAll(Object.keys(EMAILS));
        },
        onPass: () =>
          say(
            'A welcome, a warning and a lot of fish. One of these people is not who they say they are.',
          ),
      },
      { choice: 'fake' },
      () => {
        say(
          'Look at the address after the @. The zoo is <b>larkspurzoo</b>. This one says <b>larkspurz00</b>, with two zeros. Add a deadline, a threat and a link, and you have the full set.',
        );
        tip(
          'This is called <b>phishing</b>. Did anybody click? The zoo keeps a list of the web pages people open. Search it with <code>grep</code>: <code>grep larkspurz00 ~/logs/web.log</code>',
        );
        chip('grep', 'larkspurz00', '~/logs/web.log');
      },
      {
        goal: 'Find out who opened the fake page',
        hint: 'grep larkspurz00 ~/logs/web.log',
        learn: ['grep', 'phishing', "sender's address"],
        check: (a) => a.ok && /thank-you/.test(a.text),
        onPass() {
          say(
            '<b>vet</b>, at 07:12. And then a page called "thank-you", which means that somebody typed something in and pressed the button.',
          );
          marlo(
            'That is Dr. Oko. She has been up since four with a giraffe. She would have clicked on anything.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      fake: {
        options: [
          [
            'The welcome from Priya',
            () => {
              changeMeter(-3);
              say(
                "It sounds friendly, it asks for nothing, and it comes from the zoo's own address. Priya is your boss. Look for the one that is in a hurry.",
              );
            },
          ],
          [
            'The warning from IT Support',
            () => {
              state.trust++;
              say('Yes. Also, you <i>are</i> IT support. You would have remembered sending it.');
            },
          ],
          [
            'The fish delivery',
            () => {
              changeMeter(-3);
              marlo('No, the herring is real. I wish it was not.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Go and tell Dr. Oko yourself, kindly',
            () => {
              state.trust++;
              state.carry.kind = 1;
              finish('kind');
            },
          ],
          [
            'Email all staff about her mistake',
            () => {
              state.trust--;
              finish('email');
            },
          ],
          [
            'Say nothing and keep looking',
            () => {
              changeMeter(-3);
              finish('quiet');
            },
          ],
        ],
      },
    },
    endings: {
      kind: [
        'No shouting',
        'Dr. Oko goes white, and then very practical. "I typed my password," she says. "At ten past seven. What do you need from me?" She tells you everything in two minutes. People do, if you do not shout.',
      ],
      email: [
        'Reply all',
        'You name her in front of ninety people. By lunchtime three others have quietly told you that they clicked it too. The rest have stopped telling you things.',
      ],
      quiet: [
        'Saying nothing',
        "You keep it to yourself. At ten o'clock Dr. Oko changes her password to the same one with a 2 on the end, and feels much safer.",
      ],
    },
    outro: () =>
      say(
        'You look at the times again. She clicked at 07:12. The penguin gate opened at 03:12. That is four hours <b>before</b> she gave her password away.',
      ),
  },

  2: {
    name: 'Who knocked?',
    line: 'Somebody got in before the email was even opened. The sign-in log saw everything.',
    look: 'jungle',
    room: 'tank',
    teach: ['grep', '| wc -l', 'brute force', 'ufw deny from'],
    cwd: ['desk', 'logs'],
    know: ['ls', 'cat', 'grep'],
    files: () => ({
      logs: folder({ 'signin.log': text(signInLog()) }),
      cameras: folder({
        'tank9.txt': text(
          '03:01  Something is at the control panel.\n03:03  It is wet.\n03:05  It has a lot of arms.\n03:07  It looks at the camera, and then it covers the camera.',
        ),
      }),
    }),
    intro() {
      priya(
        'Morning. Priya, I hired you. The good news is that Kevin is back in his pool. The bad news is that somebody signed in to the gate system at three in the morning, and it was not us.',
      );
      say(
        'Every time somebody tries to sign in, the computer writes it down. It is all in <b>signin.log</b>, and it is long.',
      );
      tip(
        'Do not read it all. Ask for the lines you want: <code>grep Failed signin.log</code>. To count them instead of showing them, add <code>| wc -l</code>.',
      );
      chip('Failed', 'Accepted', 'signin.log', '| wc -l');
      state.seen.push('signin.log');
    },
    steps: [
      {
        goal: 'Count the failed sign-ins',
        hint: 'grep Failed signin.log | wc -l',
        learn: ['grep', '| wc -l'],
        check: (a) =>
          a.ok &&
          (a.text.trim() === '44'
            ? true
            : /Failed/.test(a.text)
              ? 'That is all of them. Now count them: add <code>| wc -l</code> to the end.'
              : false),
        onPass() {
          say('Forty-four, in one night. People mistype their passwords, but not like that.');
          tip('Did any of them get in? Look for the word <code>Accepted</code>.');
        },
      },
      {
        goal: 'Find the sign-ins that worked',
        hint: 'grep Accepted signin.log',
        check: (a) =>
          a.ok &&
          a.name === 'grep' &&
          a.text.split('\n').filter((l: string) => /Accepted/.test(l)).length >= 5,
        onPass() {
          say(
            `Staff addresses start with 10.0.8. One of these does not: <b>vet</b>, at 03:12, from <b>${ATTACKER}</b>.`,
          );
          vet('At twelve minutes past three I had my arm in a giraffe.');
          tip('What else did that address do? Search for the address itself.');
          chip(ATTACKER);
        },
      },
      {
        goal: 'See everything that address did',
        hint: `grep ${ATTACKER} signin.log`,
        learn: 'brute force',
        check: (a) =>
          a.ok &&
          a.name === 'grep' &&
          a.text.includes('Failed password for admin') &&
          a.text.includes('Accepted password for vet'),
        onPass() {
          say(
            'Once a minute, all night. First it tried <b>admin</b>. Then it tried <b>vet</b>, again and again, until one worked.',
          );
          tip(
            'That is called <b>brute force</b>: guessing until you get lucky. So the fake email was a second try, from somebody who was already inside.',
          );
          say(
            'But four of the failures do not fit. They come from <b>tank9-panel</b>, inside the zoo, and the names are odd: "jjjjjjjj" and "88888".',
          );
        },
      },
      { choice: 'tank' },
      {
        goal: 'Check the camera at tank 9',
        hint: 'cat ~/cameras/tank9.txt',
        check: (a) => a.ok && /lot of arms/.test(a.text),
        onStart: () => {
          tip(
            'Do not guess when you can check. The camera notes are in <code>~/cameras/tank9.txt</code>.',
          );
          chip('~/cameras/tank9.txt');
        },
        onPass() {
          marlo(
            'That is the Professor. He is an octopus. He works out the lid about once a month.',
          );
          say(
            'Not every strange thing is an attack. Some of it is just somebody with eight arms and a lot of free time.',
            `The other one is real. Shut the door on <b>${ATTACKER}</b>.`,
          );
          tip(`The firewall can block one address: <code>ufw deny from ${ATTACKER}</code>`);
          chip('ufw deny from');
        },
      },
      {
        goal: 'Block the real attacker',
        hint: `ufw deny from ${ATTACKER}`,
        learn: 'ufw deny from',
        check: () => state.blocked.includes(ATTACKER),
        onPass: () =>
          say(
            'Blocked. It will hold for a while. Somebody patient will simply come back from a different address, so you need to know how they got that password.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      tank: {
        options: [
          [
            '"There are two attackers."',
            () => {
              changeMeter(-3);
              priya(
                'Maybe. But one of them types like somebody leaning on a keyboard. Is there a camera down there?',
              );
            },
          ],
          [
            '"Let us look before we panic."',
            () => {
              state.trust++;
              priya('I knew I hired the right person.');
            },
          ],
          [
            '"Turn off everything near tank 9."',
            () => {
              changeMeter(-5);
              marlo('That is the pump for the seahorses. Please do not turn off the seahorses.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Give the Professor his own keyboard',
            () => {
              state.trust++;
              state.carry.octopus = 1;
              finish('keyboard');
            },
          ],
          ['Put a heavier lid on tank 9', () => finish('lid')],
          [
            'Tell the director it was all the octopus',
            () => {
              state.trust--;
              finish('blame');
            },
          ],
        ],
      },
    },
    endings: {
      keyboard: [
        'A colleague',
        'It is an old one, not plugged in to anything. He takes it to the back of the tank and types all afternoon. Marlo says he has never seen him so happy.',
      ],
      lid: [
        'The lid',
        'It weighs forty kilos. The next morning it is on the floor, very neatly, with a crab shell on top of it.',
      ],
      blame: [
        'The wrong report',
        'The director is delighted and puts the octopus on a poster. He also cancels the security budget. You go back and explain it properly, which takes much longer.',
      ],
    },
    outro: () =>
      say(
        'That night, forty-one minutes after you blocked the first address, somebody knocks from a new one.',
      ),
  },

  3: {
    name: 'Weak locks',
    line: 'It took twenty-six guesses to get in. Find out why it was so easy.',
    look: 'jungle',
    room: 'office',
    teach: ['hash', 'sha256sum', 'passphrase', 'usermod -L', 'two-step sign-in'],
    cwd: ['desk'],
    know: ['ls', 'cat', 'grep'],
    files: () => ({
      'staff.hashes': text(STAFF_HASHES),
      'leaked.txt': text(LEAKED),
      'a.txt': text('penguin1'),
      'b.txt': text('penguin2'),
    }),
    intro() {
      priya('Twenty-six guesses. My phone takes more than that to recognise my face.');
      say(
        'A good computer never stores passwords. It stores a fingerprint of each one, called a <b>hash</b>. The same password always gives the same hash, but you cannot turn a hash back into a password.',
      );
      tip(
        'Try it. <b>a.txt</b> and <b>b.txt</b> are different by one letter. Make both fingerprints: <code>sha256sum a.txt b.txt</code>',
      );
      chip('sha256sum', 'a.txt', 'b.txt');
      state.seen.push('staff.hashes', 'leaked.txt');
    },
    steps: [
      {
        goal: 'Compare the fingerprints of a.txt and b.txt',
        hint: 'sha256sum a.txt b.txt',
        learn: ['sha256sum', 'hash'],
        check(attempt) {
          if (attempt.name === 'sha256sum') remember(attempt);
          return readAll(['a.txt', 'b.txt']);
        },
        onPass() {
          say('One letter changed, and nothing about the two fingerprints looks the same.');
          tip('Now look at the ones the zoo has stored: <code>cat staff.hashes</code>');
        },
      },
      {
        goal: "Look at the staff's stored hashes",
        hint: 'cat staff.hashes',
        check: (a) => a.ok && /finch/.test(a.text) && /vet/.test(a.text),
        onPass() {
          say(
            'Four names and four fingerprints. You cannot read them backwards. But attackers do not try to.',
            'They have long lists of common passwords, with every hash worked out already. All they have to do is look for a match. So you do the same, before they do it again.',
          );
          tip(
            'Copy the first eight letters or so of a hash, and search for them in the leaked list. For the vet: <code>grep c3c39d55 leaked.txt</code>'.replace(
              'c3c39d55',
              vetHash(),
            ),
          );
          chip('leaked.txt', vetHash(), finchHash());
        },
      },
      {
        goal: "Check the vet's hash against the leaked list",
        hint: '',
        hintText: () => `Type <code>grep ${vetHash()} leaked.txt</code>`,
        check: (a) =>
          a.ok &&
          a.name === 'grep' &&
          a.text.trim().endsWith('penguin1') &&
          !a.text.trim().includes('\n'),
        onPass() {
          say('<b>penguin1</b>.');
          vet('In my defence, I like penguins, and I was told to include a number.');
          say(
            "It is on every list in the world. One more person's hash is in that file too. It belongs to <b>finch</b>, the director.",
          );
        },
      },
      {
        goal: "Check the director's hash as well",
        hint: '',
        hintText: () => `Type <code>grep ${finchHash()} leaked.txt</code>`,
        check: (a) =>
          a.ok &&
          a.name === 'grep' &&
          a.text.trim().endsWith('sunshine') &&
          !a.text.trim().includes('\n'),
        onPass: () => priya('Oh no. He chose that himself. He had a <i>meeting</i> about it.'),
      },
      { choice: 'best' },
      () => {
        tip(
          'While Dr. Oko thinks of a new one, nobody should be able to use her account. Lock it with <code>usermod -L vet</code>. The L stands for lock.',
        );
        chip('usermod -L', 'vet');
      },
      {
        goal: "Lock the vet's account until she has a new password",
        hint: 'usermod -L vet',
        learn: ['usermod -L', 'passphrase', 'two-step sign-in'],
        check: () => state.locked.includes('vet'),
        onPass() {
          say("Somewhere far away, somebody's screen says <i>access denied</i>.");
          tip(
            'Even a good password can be stolen. <b>Two-step sign-in</b> means you also need a code from your phone, so a stolen password is not enough by itself.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      best: {
        options: [
          [
            'P3ngu1n!',
            () => {
              changeMeter(-3);
              say(
                'It looks tricky to a person. To a computer it is the word "penguin" with the usual swaps, and it tries those first.',
              );
            },
          ],
          [
            'teapot-gravel-otter-seventeen',
            () => {
              state.trust++;
              say(
                'Four random words. Long, easy to remember, and not on any list. That is called a <b>passphrase</b>.',
              );
            },
          ],
          [
            'penguin1penguin1',
            () => {
              changeMeter(-3);
              say(
                'Longer is better, but the lists include doubles too. Try something that nobody else would ever have written down.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Turn on two-step sign-in for everybody',
            () => {
              state.trust++;
              state.carry.twoStep = 1;
              finish('everyone');
            },
          ],
          [
            'Only for the people who run the gates',
            () => {
              state.carry.twoStep = 1;
              finish('gates');
            },
          ],
          [
            'Ask the director to choose first',
            () => {
              state.trust++;
              finish('director');
            },
          ],
        ],
      },
    },
    endings: {
      everyone: [
        'Everybody',
        "There is a queue outside the broom cupboard until four o'clock. Marlo has a phone from 2009 and strong opinions. By the end of the day everyone is set up, and three people have thanked you.",
      ],
      gates: [
        'The important doors',
        'Six people, twenty minutes. It is not perfect, but it covers the doors with teeth behind them. You write "everyone else" on a sticky note and put it where you will see it.',
      ],
      director: [
        'Sunshine',
        'Director Finch looks at the word on your notepad for a while. "My daughter chose that," he says. Then he picks four new words, and he will not tell anybody what they are, which is exactly right.',
      ],
    },
    outro: () =>
      say(
        'You are putting on your coat when Marlo calls. The gate timetable looks different. He did not change it.',
      ),
  },

  4: {
    name: 'What changed?',
    line: 'The attacker left something behind. Compare the files, find the line that does not belong, and put it right.',
    look: 'jungle',
    room: 'gate',
    teach: ['sha256sum', 'diff', 'backup', 'chmod o-w'],
    cwd: ['desk', 'gates'],
    know: ['ls', 'cat', 'ls -l'],
    files: () => ({
      gates: folder({
        'gates.sh': { t: BAD_SCRIPT, own: 'you', x: true, open: true },
        'known-good.txt': text(KNOWN_GOOD),
        backup: folder({ 'gates.sh': text(GOOD_SCRIPT) }),
      }),
    }),
    intro() {
      say(
        'One small script runs every gate in the zoo. It is called <b>gates.sh</b>, and it looks perfectly normal.',
      );
      marlo('It has always looked like that. I think. I do not know. It is all brackets to me.');
      say(
        "Luckily, whoever set this up wrote down the script's fingerprint on the day it was finished. If even one letter has changed, the fingerprint will be different.",
      );
      tip(
        'Make the fingerprint of the script as it is now: <code>sha256sum gates.sh</code>. Then read the one from before: <code>cat known-good.txt</code>.',
      );
      chip('sha256sum', 'known-good.txt');
      state.seen.push('gates.sh', 'known-good.txt', 'backup');
    },
    steps: [
      {
        goal: 'Get both fingerprints, now and before',
        hint: '',
        hintText: () =>
          state.flags['gates.sh']
            ? 'Now the old one: <code>cat known-good.txt</code>'
            : 'Start with <code>sha256sum gates.sh</code>',
        learn: 'sha256sum',
        check(attempt) {
          if (attempt.name === 'sha256sum' || attempt.read?.includes('known-good.txt'))
            remember(attempt);
          return readAll(['gates.sh', 'known-good.txt']);
        },
        onPass() {
          say(
            'They do not match. Not even the first letter. Somebody has changed the script that opens the cages.',
          );
          tip(
            'There is a good copy in the <b>backup</b> folder. <code>diff</code> compares two files and shows only the lines that are different: <code>diff backup/gates.sh gates.sh</code>',
          );
          chip('diff', 'backup/gates.sh');
        },
      },
      {
        goal: 'Find the line that changed',
        hint: 'diff backup/gates.sh gates.sh',
        learn: 'diff',
        check: (a) => a.ok && a.name === 'diff' && /open_all/.test(a.text),
        onPass() {
          output(
            'close_all --at 17:45     what it used to say\nopen_all  --at 18:00     what it says now',
          );
          marlo('Open all. All of <i>what?</i>');
          say(
            "All of everything. At six o'clock, with four hundred visitors still walking to the car park.",
          );
        },
      },
      { choice: 'fix' },
      {
        goal: 'Put the good script back from the backup',
        hint: 'cp backup/gates.sh gates.sh',
        learn: 'backup',
        onStart() {
          tip(
            '<code>cp</code> copies a file. Copy the good one over the bad one: <code>cp backup/gates.sh gates.sh</code>',
          );
          chip('cp');
        },
        check: () => state.root.d.desk.d.gates.d['gates.sh']?.t === GOOD_SCRIPT,
        onPass() {
          say(
            "The good script is back. But how did they change it in the first place? They only had the vet's account, and vets do not run the gates.",
          );
          tip(
            'Look at who is allowed to change it: <code>ls -l</code>. The letters come in three groups of three: the owner, the team, and <b>everybody else</b>.',
          );
        },
      },
      {
        goal: 'See who is allowed to change gates.sh',
        hint: 'ls -l',
        check: (a) => a.ok && a.name === 'ls' && /rwxrwxrwx/.test(a.text),
        onPass() {
          say(
            '<b>-rwxrwxrwx</b>. Read, write, run, for everybody. Any account in the building could have rewritten it.',
          );
          tip(
            'Take away the write permission from others: <code>chmod o-w gates.sh</code>. The <b>o</b> means others, and <b>-w</b> means no writing.',
          );
          chip('chmod o-w');
        },
      },
      {
        goal: 'Stop everybody else from changing it',
        hint: 'chmod o-w gates.sh',
        learn: 'chmod o-w',
        check: () => state.root.d.desk.d.gates.d['gates.sh']?.open === false,
        onPass: () => priya('Who set it up like that?'),
      },
      { choice: 'end' },
    ],
    choices: {
      fix: {
        options: [
          [
            'Delete the bad line by hand',
            () => {
              changeMeter(-3);
              say(
                'You could. But if they changed one line that you noticed, they might have changed another that you did not. A clean copy is safer.',
              );
            },
          ],
          [
            'Take a photo of the screen first',
            () => {
              state.trust++;
              state.carry.photo = 1;
              say(
                'Good habit. In five minutes it will be fixed, and somebody is going to ask what it looked like.',
              );
            },
          ],
          [
            'Unplug the gates',
            () => {
              changeMeter(-3);
              marlo(
                'If you unplug them, they stay open. I know. I also think that is a strange choice.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            '"I will find out, and I will not make it about blame."',
            () => {
              state.trust++;
              finish('why');
            },
          ],
          ['"It does not matter now."', () => finish('move')],
          [
            '"Let us check every other script too."',
            () => {
              state.trust++;
              state.carry.checked = 1;
              changeMeter(-4);
              finish('check');
            },
          ],
        ],
      },
    },
    endings: {
      why: [
        'Nine years ago',
        'It was Priya. Nine years ago, on a Friday, to get an old printer working. She remembers the printer. "It never did work," she says. You both look at the wall for a bit.',
      ],
      move: [
        'Moving on',
        '"It matters a little," says Priya. She writes it on the whiteboard, under a drawing of a penguin. Things that are not written down tend to happen twice.',
      ],
      check: [
        'One more',
        "You check forty scripts. Thirty-nine are fine. The fortieth is in the ticket machines, and it has been quietly waiting for six o'clock too. You are very glad you asked.",
      ],
    },
    outro: () =>
      say(
        'It is twenty-nine minutes past five. Every screen in the office goes black, and then a message appears, one letter at a time.',
      ),
  },

  5: {
    name: 'Twenty minutes',
    line: 'They are in the system now, and the gates open at six. You have time for three things. The order matters.',
    look: 'jungle',
    room: 'gate',
    teach: ['contain', 'evidence', 'backup'],
    redo: 'Try a different plan',
    cwd: ['desk', 'response'],
    know: ['ls', 'cat'],
    files: () => ({
      response: folder({
        'plan.txt': text(`WHEN SOMETHING GOES WRONG
isolate.sh        cut the gate network off, so nobody outside can reach it
save-evidence.sh  copy the logs somewhere safe, before anything is cleaned
restore.sh        wipe the gate system and rebuild it from the backup
tell-everyone.sh  warn the staff and the visitors
pay.sh            send them the money. (Who added this one?)
Each one takes about six minutes.`),
        ...Object.fromEntries(
          ['isolate.sh', 'save-evidence.sh', 'restore.sh', 'tell-everyone.sh', 'pay.sh'].map(
            (name) => [name, { t: `#!/bin/bash\n# see plan.txt`, own: 'you', x: true, run: 1 }],
          ),
        ),
      }),
    }),
    intro() {
      output(
        'YOU CLOSED ONE DOOR. WE HAVE OTHERS.\nALL GATES OPEN AT 18:00.\nPAY, OR COUNT YOUR FLAMINGOS.',
      );
      if (state.carry.twoStep)
        say(
          'They could not sign in as staff this time, so they have come in through the gate network itself. It took them all day. That is something.',
        );
      else
        say(
          'They have signed in as somebody else. You never did turn on two-step sign-in for the gates.',
        );
      priya('Forty minutes ago I was choosing a cake for your first week. What do we do?');
      say('There is a folder for this. You asked for it on your first day, and Priya made it.');
      tip('Read the plan first: <code>cat plan.txt</code>');
      state.seen.push('plan.txt');
    },
    steps: [
      {
        goal: 'Read the plan',
        hint: 'cat plan.txt',
        check: (a) => a.ok && /isolate\.sh/.test(a.text),
        onPass: () =>
          say('Five scripts. Six minutes each. Twenty minutes left. You can run <b>three</b>.'),
      },
      { choice: 'think' },
      {
        goal: 'Run three scripts, in the order you think is right',
        hint: '',
        hintText: () =>
          [
            'Cut them off before anything else, or they will undo whatever you fix: <code>./isolate.sh</code>',
            'Cleaning up destroys the clues, so copy them first: <code>./save-evidence.sh</code>',
            'Now it is safe to rebuild: <code>./restore.sh</code>',
          ][state.ran.length],
        learn: ['contain', 'evidence', 'backup'],
        onStart() {
          tip(
            'Run a script with <code>./</code> in front, like <code>./isolate.sh</code>. You choose which three, and which goes first.',
          );
          chip(
            './isolate.sh',
            './save-evidence.sh',
            './restore.sh',
            './tell-everyone.sh',
            './pay.sh',
          );
        },
        check: () => state.ran.length === 3,
        onPass: () => finish(judgePlan(state.ran)),
      },
    ],
    choices: {
      think: {
        options: [
          [
            'Ask Priya what matters most',
            () => {
              state.trust++;
              priya(
                'If they are still inside, anything you fix, they can break again. Start there.',
              );
            },
          ],
          [
            'Ask Marlo what matters most',
            () => {
              state.trust++;
              marlo(
                'The animals. And the people. And knowing who did it, because I would like a word with them.',
              );
            },
          ],
          [
            'Start straight away',
            () => {
              changeMeter(4);
              say('You crack your knuckles. The penguin looks impressed.');
            },
          ],
        ],
      },
    },
    endings: {
      contained: [
        '18:00',
        () =>
          `You cut them off, you save the logs, and you rebuild the gates from the backup. At six o'clock, every lock in the zoo clicks. Closed. The logs go to the police that evening, and it turns out that three other zoos had the same visitor.${state.carry.octopus ? ' At the back of tank 9, somebody types "88888" and seems very satisfied.' : ''} Priya brings out the cake. It has a penguin on it. Kevin is not amused.`,
      ],
      back: [
        'They were still inside',
        'You rebuild everything, and it looks perfect for four minutes. Then the screens go black again, because nobody ever closed the way in. At six o\'clock you are standing in the car park with your arms out, saying "good flamingo" in a very calm voice.',
      ],
      gone: [
        'No clues',
        'The gates stay shut and everybody goes home safely. It is a good result. But when the police ask who did it, all you have is a clean, empty, freshly rebuilt system. Somewhere, somebody is choosing another zoo.',
      ],
      open: [
        'Something is loose',
        "They are cut off, but the timer was already running inside the gate system, and you never rebuilt it. At six o'clock the gates open. The otters are found in the gift shop. The flamingos are on the roof. Nobody is hurt, and the photographs are wonderful.",
      ],
      paid: [
        'You paid',
        'The money goes, and the message changes. "THANK YOU. THAT WAS THE FIRST PAYMENT." The gates open anyway at six. The police officer is kind about it. "They always say it will be the last one," she says.',
      ],
    },
    outro(ending) {
      if (ending !== 'contained')
        tip(
          'Real security teams use this order: <b>contain</b> it, <b>save the evidence</b>, then <b>clean up and restore</b>. Try a different plan and see what changes.',
        );
      say(
        '<b>The end.</b> You started by reading three emails. You just handled your first real incident.',
      );
    },
  },
};

/** Works out what happens from the three scripts and the order they ran in. */
function judgePlan(ran: string[]): string {
  const at = (name: string) => ran.indexOf(name + '.sh');
  if (at('pay') >= 0) return 'paid';
  if (at('isolate') < 0 || (at('restore') >= 0 && at('restore') < at('isolate'))) return 'back';
  if (at('restore') < 0) return 'open';
  if (at('save-evidence') < 0 || at('save-evidence') > at('restore')) return 'gone';
  return 'contained';
}

/** The start of somebody's hash, short enough to type. */
const hashOf = (name: string) =>
  STAFF_HASHES.split('\n')
    .find((line) => line.startsWith(name))!
    .split(/\s+/)[1]
    .slice(0, 8);
function vetHash() {
  return hashOf('vet');
}
function finchHash() {
  return hashOf('finch');
}
