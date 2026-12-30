/** Chapter 2: threats and weak spots. */
import { changeMeter, say, tip, word } from '../../engine/print';
import { folder } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { INVENTORY, SCAN } from './evidence';
import { flat } from './network';
import { buttons, crane, from, priya, text } from './people';

export const tuesday: Chapter = {
  name: 'The hole in the aquarium',
  line: 'You know every computer in the zoo. Except for the two that nobody told you about.',
  look: 'ledger',
  room: 'map',
  teach: ['nmap', 'nmap -sV', 'CVE, CVSS', 'apt install --only-upgrade'],
  cwd: ['office'],
  know: ['ls', 'cat'],
  net: flat,
  files: () => folder({ 'inventory.txt': text(INVENTORY) }),
  intro() {
    say(
      'Tuesday. Ms Crane has brought her own chair. Biscuit has moved from the printer to her suitcase.',
    );
    crane('Holes, then. An easy question first. How many computers do you have?');
    say('You have a list. You wrote it yourself, and you are a little proud of it.');
    tip('Read it: <code>cat inventory.txt</code>');
    state.seen.push('inventory.txt');
  },
  steps: [
    {
      goal: 'Read your list of computers',
      hint: 'cat inventory.txt',
      onStart: () => buttons(),
      check: (a) => a.read.includes('inventory.txt'),
      onPass() {
        crane('Five. And who told you that?');
        say('"I counted them," you say.');
        crane('Let the network count them.');
        word('asset');
        tip(
          'With <code>-sn</code>, <code>nmap</code> calls every address and writes down who answers. The zoo is <code>10.0.8.0/24</code>, which means all 256 addresses that start with 10.0.8: <code>nmap -sn 10.0.8.0/24</code>',
        );
      },
    },
    {
      goal: 'Ask the whole network who is there',
      hint: 'nmap -sn 10.0.8.0/24',
      learn: 'nmap -sn',
      onStart: () => buttons('nmap -sn', '10.0.8.0/24'),
      check: (a) =>
        a.ok &&
        a.name === 'nmap' &&
        (!a.text.includes('10.0.8.60')
          ? 'That is only a part of it. Ask the whole zoo: <code>nmap -sn 10.0.8.0/24</code>'
          : a.args.includes('-sn')
            ? true
            : 'That works, but it knocks on a thousand doors of every computer. To see who is there, add <code>-sn</code>.'),
      onPass() {
        state.found = true;
        say('Seven answers. Your list has five. Two of them do not even have a name.');
        crane('10.0.8.52 and 10.0.8.60. Friends of yours?');
        tip(
          'Only scan networks that are yours, or where you have permission in writing. Without that, it can be a crime, even if you only look.',
        );
      },
    },
    { choice: 'strangers' },
    {
      goal: 'Find out what 10.0.8.52 is listening on',
      hint: 'nmap 10.0.8.52',
      learn: 'nmap',
      onStart() {
        tip(
          'Without <code>-sn</code>, it knocks on the thousand most common <b>ports</b> of one computer. A port is a door, and a program waits behind it: <code>nmap 10.0.8.52</code>',
        );
        buttons('nmap', '10.0.8.52');
      },
      check: (a) =>
        a.ok &&
        a.name === 'nmap' &&
        (a.text.includes('telnet')
          ? true
          : a.text.includes('80/tcp') &&
            'Port 80, a web page. You open it. It says WELCOME TO SINGALONG. That is the karaoke machine from the staff kitchen. Now the other one: <code>nmap 10.0.8.52</code>'),
      onPass() {
        state.fish = true;
        say(
          'One door is open: 23, <b>telnet</b>. You follow the cable along the wall, down the stairs, and into the aquarium. It ends in the water.',
          'It is a thermometer. Somebody put the fish on the internet so that they could read the temperature at home.',
        );
        priya('Telnet has no encryption. And this one has no password. It just says "hello".');
        word('attack surface');
        crane('A casino was once robbed through its fish tank. I carry the newspaper with me.');
        say('She does. She shows you.', 'Now she points at the ticket website.');
        tip(
          'That one has to be open, because visitors use it. So the question is what is behind the door. <code>-sV</code> asks for the <b>version</b>: <code>nmap -sV 10.0.8.30</code>',
        );
      },
    },
    {
      goal: 'Find out which version the ticket website runs',
      hint: 'nmap -sV 10.0.8.30',
      learn: 'nmap -sV',
      onStart: () => buttons('nmap -sV', '10.0.8.30'),
      check: (a) =>
        a.ok &&
        a.name === 'nmap' &&
        (a.text.includes('Apache httpd')
          ? true
          : a.text.includes('10.0.8.30') &&
            'The right computer, but it does not say the version. Add <code>-sV</code>, with a capital V.'),
      onPass() {
        say(
          '<b>Apache httpd 2.4.49.</b> Priya reads it over your shoulder, and puts down her tea.',
        );
        priya('That is from 2021.');
        word('vulnerability', 'exploit');
        say('Ms Crane has a machine that looks up every version for you. She prints the result.');
        state.root.d.office.d['scan.txt'] = from(SCAN);
        state.seen.push('scan.txt');
        tip('Read it: <code>cat scan.txt</code>');
      },
    },
    {
      goal: 'Read what the scan found',
      hint: 'cat scan.txt',
      learn: 'CVE, CVSS',
      onStart: () => buttons(),
      check: (a) => a.read.includes('scan.txt'),
      onPass() {
        tip(
          'Every known hole gets a number, its <b>CVE</b>, so that the whole world means the same one. The <b>CVSS</b> score says how bad it could be, from 0 to 10.',
        );
        crane(
          'Two of them have a 9.8, and one has no number at all. You can fix one before lunch.',
        );
      },
    },
    { choice: 'first' },
    {
      goal: 'Put the new version of apache2 on the ticket website',
      hint: 'apt install --only-upgrade apache2',
      learn: 'apt install --only-upgrade',
      onStart() {
        state.machine = 'tickets';
        say('Priya signs you in on the ticket website. Your prompt changes.');
        tip(
          'The new version is waiting. You can see it with <code>apt list --upgradable</code>. Put it in: <code>apt install --only-upgrade apache2</code>',
        );
        buttons('apt list --upgradable', 'apt install --only-upgrade', 'apache2');
      },
      check: (a) =>
        a.ok &&
        a.name === 'apt' &&
        (a.text.includes('Setting up apache2')
          ? true
          : a.text.includes('upgradable from') &&
            'There it is: from 2.4.49 to 2.4.66. Now install it: <code>apt install --only-upgrade apache2</code>'),
      onPass() {
        state.machine = 'larkspur';
        word('patch');
        crane('Is it fixed?');
        say('"Yes," you say.');
        crane('How do you know?');
        tip(
          'Never believe that a hole is closed. Look again, the same way that you found it: <code>nmap -sV 10.0.8.30</code>',
        );
      },
    },
    {
      goal: 'Check that the hole is really gone',
      hint: 'nmap -sV 10.0.8.30',
      onStart: () => buttons('nmap -sV', '10.0.8.30'),
      check: (a) => a.ok && a.name === 'nmap' && a.text.includes('Apache httpd 2.4.66'),
      onPass() {
        state.patched = true;
        say('<b>2.4.66.</b> She writes something down. It is a very short word.');
        crane('And the thermometer?');
        say(
          'You look for a new version. The company that made it closed in 2014. Their website now sells candles.',
        );
        word('end of life');
        priya('So we know that it is broken, and nobody will ever fix it.');
        crane('What do you do with a hole that you cannot close?');
      },
    },
    { choice: 'end' },
  ],
  choices: {
    strangers: {
      options: [
        [
          'Pull the plug on both of them',
          () => {
            changeMeter(-3);
            say('Somewhere in the building, a song stops in the middle. Somebody shouts.');
            crane('You switched off something, and you do not know what. In a hospital, too?');
            say('You plug them in again.');
          },
        ],
        [
          'Find out what they are first',
          () => {
            state.trust++;
            crane('Yes. A name, an owner, and a reason to be here. In that order.');
          },
        ],
        [
          'Add them to the list as "other"',
          () => {
            changeMeter(-3);
            crane('I once found a zoo with ninety-one "others". One of them was a crocodile.');
          },
        ],
      ],
    },
    first: {
      options: [
        [
          'The office computer. It has a 9.8',
          () => {
            changeMeter(-3);
            crane(
              'Read the small print. That one only works if you forward your keys to the computer of a thief. Do you?',
            );
            say('You do not. Nobody at the zoo does. The number is high, and the danger is low.');
          },
        ],
        [
          'The ticket website. It is being attacked right now',
          () => {
            state.trust++;
            crane('Why?');
            say('"Anybody in the world can reach it. And people are using that hole today."');
            crane('The number says how bad. It does not say how likely. Go on.');
          },
        ],
        [
          'The thermometer. It has no password',
          () => {
            changeMeter(-3);
            crane(
              'It is bad. But to reach it, he has to be in the building. The website is open to the whole world.',
            );
          },
        ],
      ],
      after() {
        tip(
          'Fix first what attackers can <b>reach</b>, and what they are <b>already using</b>. Then look at the score.',
        );
        word('threat');
      },
    },
    end: {
      options: [
        [
          'Switch it off. A keeper can read the temperature by hand',
          () => {
            state.carry.fish = 'off';
            finish('unplug');
          },
        ],
        [
          'Keep it, but put it where it can hurt nobody',
          () => {
            state.trust++;
            state.carry.fish = 'wall';
            finish('wall');
          },
        ],
        [
          'Do not mention it, and hope that she forgets',
          () => {
            state.trust--;
            changeMeter(-3);
            state.carry.fish = 'hidden';
            finish('hide');
          },
        ],
      ],
    },
  },
  endings: {
    unplug: [
      'The old way',
      'You pull the cable out of the wall. The hole is gone, and so is the thermometer. Tess, who does the nights, gets a glass one on a string, and a notebook. She has to go down there every hour until morning. She thanks you in a voice that you will remember.',
    ],
    wall: [
      'A room of its own',
      'You draw a square on the back of the scan, and write THERMOMETER in it. Around it you draw a wall. Ms Crane turns the paper around, and looks at it for a long time. "One wall," she says. "Now do the rest of the zoo."',
    ],
    hide: [
      'The thing about the fish',
      'You talk about the weather. Ms Crane talks about the weather. Then she goes down to the aquarium, alone, and stays there for twenty minutes. When she comes back, her sleeve is wet. "You knew," she says, and writes it down.',
    ],
  },
  outro() {
    say(
      'It gets dark. The ticket website hums, new and clean. In the aquarium, a small red light says 24.1 degrees to anybody who asks.',
    );
    crane('Holes: some. Tomorrow I will be the thief.');
  },
};
