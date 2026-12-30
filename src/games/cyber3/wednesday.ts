/** Chapter 3: security architecture. */
import { changeMeter, learn, say, tip, word } from '../../engine/print';
import { folder } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { ROOMS } from './evidence';
import { flat, mayPass, rooms } from './network';
import { buttons, crane, director, from, priya } from './people';

/** The player types on the thermometer, the way a thief would. */
function onThermometer(address: string) {
  state.machine = 'thermometer';
  state.here_ip = address;
}
const KEEPER = '10.0.20.7';
const THERMOMETER = '10.0.30.52';

export const wednesday: Chapter = {
  name: 'Walls inside walls',
  line: 'Today the inspector is the thief. She has a chair, a thermometer, and the whole zoo.',
  look: 'ledger',
  room: 'plan',
  teach: ['segmentation', 'least privilege', 'ufw route allow', 'nc -zv'],
  cwd: ['office'],
  know: ['ls', 'cat'],
  net: flat,
  files: () => folder({}),
  intro() {
    say('Wednesday. Ms Crane is not in the office. She is in the aquarium, on her chair.');
    if (state.carry.fish === 'off')
      say(
        'The thermometer is back on the wall. At three in the morning the water was too cold, and nobody was awake to see it. The fish are fine. Tess is not speaking to you.',
      );
    else if (state.carry.fish === 'hidden')
      say('The thermometer hangs behind her. She has put a small paper flag on it.');
    crane('Good morning. My name is Neil. I have just walked into your thermometer.');
    say('She turns her laptop around, so that you can type.');
    crane('You be my hands. What can I reach from here?');
    onThermometer('10.0.8.52');
    tip(
      'With <code>-zv</code>, <code>nc</code> knocks on one door and tells you if it opens. The gates are at 10.0.8.9, and they listen on port 443: <code>nc -zv 10.0.8.9 443</code>',
    );
  },
  steps: [
    {
      goal: 'From the thermometer, knock on the door of the gates',
      hint: 'nc -zv 10.0.8.9 443',
      learn: 'nc -zv',
      onStart: () => buttons('nc -zv', '10.0.8.9', '443'),
      check: (a) =>
        a.ok &&
        a.name === 'nc' &&
        (state.knocked.ip === '10.0.8.9' && state.knocked.result === 'open'
          ? true
          : 'Nothing there. The gates are at 10.0.8.9, port 443: <code>nc -zv 10.0.8.9 443</code>'),
      onPass() {
        state.stolen = 1;
        say('<b>Succeeded.</b> A thermometer has just shaken hands with the tiger gate.');
        crane('And the medical records?');
        tip('The vet is at 10.0.8.21. Her database listens on port 5432.');
      },
    },
    {
      goal: "From the thermometer, knock on the vet's database",
      hint: 'nc -zv 10.0.8.21 5432',
      onStart: () => buttons('nc -zv', '10.0.8.21', '5432'),
      check: (a) =>
        a.ok &&
        a.name === 'nc' &&
        (state.knocked.ip === '10.0.8.21' && state.knocked.result === 'open'
          ? true
          : 'The vet is at 10.0.8.21, port 5432: <code>nc -zv 10.0.8.21 5432</code>'),
      onPass() {
        state.stolen = 2;
        say('<b>Succeeded.</b>');
        crane('Biscuit weighs 5.2 kilos, and is afraid of balloons. I know everything now.');
        word('lateral movement');
        crane('One bad thermometer, and I have the whole zoo. How do you stop me?');
      },
    },
    { choice: 'stop' },
    {
      goal: "Read Priya's plan for the rooms",
      hint: 'cat rooms.txt',
      learn: 'segmentation',
      onStart() {
        state.machine = 'larkspur';
        state.net = rooms();
        state.split = true;
        state.stolen = 0;
        state.root.d.office.d['rooms.txt'] = from(ROOMS);
        state.seen.push('rooms.txt');
        say(
          'At eleven, Priya comes back with a grey box, a lot of cable, and a sandwich. By noon, the zoo has five networks instead of one. The box stands in the middle, and everything between the rooms has to go through it.',
        );
        tip('That is <b>segmentation</b>. Read which room is which: <code>cat rooms.txt</code>');
        buttons();
      },
      check: (a) => a.read.includes('rooms.txt'),
      onPass() {
        crane('Five rooms. And between them?');
        priya('Doors. They are all open at the moment.');
        tip(
          'First you close everything. <b>Routed</b> is the traffic that goes through the box, from one room to another: <code>ufw default deny routed</code>',
        );
      },
    },
    {
      goal: 'Close every door between the rooms',
      hint: 'ufw default deny routed',
      learn: 'ufw default deny routed',
      onStart: () => buttons('ufw default deny routed'),
      check: (a) => a.ok && a.name === 'ufw' && state.routed === 'deny',
      onPass() {
        say(
          'It is very quiet for about nine seconds. Then your phone rings.',
          'It is Finch. He is standing in front of a gate that does not open. Behind him are twelve penguins.',
        );
        word('implicit deny');
        crane('Now open only what somebody needs. One door at a time, and with a reason.');
        tip(
          'The keepers need the gates. Say <b>who</b>, <b>where to</b>, and <b>which port</b>: <code>ufw route allow from 10.0.20.0/24 to 10.0.40.10 port 443</code>',
        );
      },
    },
    {
      goal: 'Let the keepers reach the gates, on port 443 only',
      hint: 'ufw route allow from 10.0.20.0/24 to 10.0.40.10 port 443',
      learn: ['ufw route allow', 'least privilege'],
      onStart: () => buttons('ufw route allow', 'from 10.0.20.0/24', 'to 10.0.40.10', 'port 443'),
      check(a) {
        if (!a.ok || a.name !== 'ufw') return false;
        const takeBack = (why: string) => {
          state.rules = [];
          return `${why} Priya takes that rule out again.`;
        };
        if (mayPass('10.0.10.5', '10.0.40.10', 443))
          return takeBack('Now the visitors can open the tiger gate, too.');
        if (mayPass(KEEPER, '10.0.40.30', 5432))
          return takeBack(
            'The keepers can now read the medical records. They only need the gates.',
          );
        if (!mayPass(KEEPER, '10.0.40.10', 443))
          return state.rules.length
            ? takeBack(
                'The gate is still closed. The keepers are <code>10.0.20.0/24</code>, and the gates are <code>10.0.40.10</code>.',
              )
            : false;
        return mayPass(KEEPER, '10.0.40.10', 22)
          ? takeBack(
              'That opens every port of the gate computer. They need one: <code>port 443</code>.',
            )
          : true;
      },
      onPass() {
        say('The gate opens. Twelve penguins walk through it, in a line, very annoyed.');
        tip(
          'That is <b>least privilege</b>: everybody gets exactly what they need for their work, and nothing more.',
        );
        crane('And my thermometer?');
        say(
          'It has one job. When the water gets too cold, it has to tell the alarm, which is at 10.0.40.20, on port 1883.',
        );
        tip(
          'The room for gadgets is <code>10.0.30.0/24</code>, and the karaoke machine is in there, too. So do not open the door for the whole room. Open it for one address: <code>10.0.30.52</code>.',
        );
      },
    },
    {
      goal: 'Let the thermometer, and nothing else, reach the alarm on port 1883',
      hint: 'ufw route allow from 10.0.30.52 to 10.0.40.20 port 1883',
      onStart: () => buttons('ufw route allow', 'from 10.0.30.52', 'to 10.0.40.20', 'port 1883'),
      check(a) {
        if (!a.ok || a.name !== 'ufw') return false;
        const takeBack = (why: string) => {
          state.rules = state.rules.slice(0, 1);
          return `${why} Priya takes that rule out again.`;
        };
        if (mayPass('10.0.30.60', '10.0.40.20', 1883))
          return takeBack(
            'That lets the karaoke machine in as well. Only the thermometer: <code>from 10.0.30.52</code>.',
          );
        if (mayPass(THERMOMETER, '10.0.40.10', 443) || mayPass(THERMOMETER, '10.0.40.20', 22))
          return takeBack(
            'That is more than it needs. One computer and one port: <code>to 10.0.40.20 port 1883</code>.',
          );
        if (mayPass(THERMOMETER, '10.0.40.20', 1883)) return true;
        return state.rules.length > 1
          ? takeBack('The alarm still hears nothing. It is at <code>10.0.40.20</code>, port 1883.')
          : false;
      },
      onPass() {
        say('On the wall, the alarm blinks once. 24.1 degrees. It can hear the fish again.');
        crane('Good. I am still Neil, and I am still in your thermometer.');
        onThermometer(THERMOMETER);
        tip(
          'Try it again, as the thief. The gates are at 10.0.40.10 now. <code>-w 2</code> means: do not wait longer than two seconds. <code>nc -zv -w 2 10.0.40.10 443</code>',
        );
      },
    },
    {
      goal: 'Be the thief again, and knock on the gates',
      hint: 'nc -zv -w 2 10.0.40.10 443',
      onStart: () => buttons('nc -zv -w 2', '10.0.40.10', '443'),
      check: (a) =>
        a.ok &&
        a.name === 'nc' &&
        (state.knocked.ip === '10.0.40.10' && state.knocked.result === 'blocked'
          ? true
          : state.knocked.result === 'open'
            ? 'That is the alarm, and it should hear you. Now try the gates: <code>nc -zv -w 2 10.0.40.10 443</code>'
            : 'Try the gates: <code>nc -zv -w 2 10.0.40.10 443</code>'),
      onPass() {
        state.machine = 'larkspur';
        say(
          '<b>Timed out.</b> The gate does not say no. It does not say anything. From here, it is not there at all.',
        );
        crane('Hm.');
        say('It is the nicest thing that she has said all week.');
        word('compensating control');
        priya(
          'One more. The ticket website. The whole internet has to reach it. Where does it go?',
        );
      },
    },
    { choice: 'website' },
    {
      goal: 'Show Ms Crane every door that you opened',
      hint: 'ufw show added',
      learn: 'ufw show added',
      onStart() {
        crane('Now read me the list. All of it.');
        tip('<code>ufw show added</code> prints every rule that you have made.');
        buttons('ufw show added');
      },
      check: (a) => a.ok && a.name === 'ufw' && a.args.join(' ') === 'show added',
      onPass() {
        say('Two lines. You can explain both of them. She nods, about one centimeter.');
        word('defense in depth');
        say('The door opens. It is the director, with a phone in his hand.');
        director('Nothing works! I am the director. Just let my phone go everywhere, would you?');
        crane('He is inside the building. So he is safe. Yes?');
        word('zero trust');
      },
    },
    { choice: 'end' },
  ],
  choices: {
    stop: {
      options: [
        [
          'Put a better password on the gates',
          () => {
            changeMeter(-3);
            crane(
              'Do that, too. But I am still standing in front of the gate, and I have all night.',
            );
          },
        ],
        [
          'Put walls between the computers',
          () => {
            state.trust++;
            crane('Ships have done it for a long time. One hole, one wet room. Not one wet ship.');
          },
        ],
        [
          'Put a camera on the thermometer',
          () => {
            changeMeter(-3);
            crane('Then you can watch me take the tiger. In color.');
          },
        ],
      ],
      after() {
        priya('Give me until noon.');
      },
    },
    website: {
      options: [
        [
          'With the gates and the records. It is important',
          () => {
            changeMeter(-3);
            crane('So the whole internet may knock on the wall next to the tiger. No.');
          },
        ],
        [
          'In a room of its own, between the internet and the zoo',
          () => {
            state.trust++;
            crane('And if I break into it?');
            say('"Then you are in a room with a ticket website. Nothing else."');
          },
        ],
        [
          'On the network for the visitors',
          () => {
            changeMeter(-3);
            crane('Next to four hundred phones that you know nothing about. No.');
          },
        ],
      ],
      after() {
        state.outside = true;
        learn('segmentation');
        say('Priya gives it the fifth room. The internet can reach it, and it can reach nobody.');
        word('screened subnet');
      },
    },
    end: {
      options: [
        [
          'Ask what he needs, and open only that, with a code on his phone',
          () => {
            state.trust++;
            finish('narrow');
          },
        ],
        [
          'Say no. No exceptions',
          () => {
            finish('no');
          },
        ],
        [
          'He is the boss. Open everything for his phone',
          () => {
            state.trust--;
            changeMeter(-3);
            finish('open');
          },
        ],
      ],
    },
  },
  endings: {
    narrow: [
      'One small door',
      'It turns out that he needs the opening hours and the cake order. You open two ports, and he has to confirm on his phone that it is really him. He is happy in four minutes. "People rarely want everything," says Ms Crane. "They only say it faster."',
    ],
    no: [
      'The wall holds, for now',
      'He leaves. An hour later you see a new network called DIRECTORS_OWN_WIFI. He bought it at the gas station. "If the safe way is too hard, people build another one," says Ms Crane. You spend the evening finding the cable.',
    ],
    open: [
      'Just for his phone',
      'It takes you one line. At six, his phone is lying on a table in the café, unlocked, next to a boy with an ice cream. The boy can now open every gate in the zoo. Priya takes the rule out at midnight. She does not say anything, which is worse.',
    ],
  },
  outro() {
    say(
      'The grey box blinks all night. Most of the lights are red. For the first time, that is a good thing.',
    );
    crane('Walls: yes. Tomorrow I will see if anybody is awake behind them.');
  },
};
