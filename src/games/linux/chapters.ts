/**
 * Wake up, Pod 7: the story.
 *
 * This is the oldest game and works a little differently from the others: instead of a list of
 * steps, each chapter listens for things that happen (`on`), like reading a file or entering a room.
 */
import { escapeHtml } from '../../engine/dom';
import { file, folder } from '../../engine/shell';
import { finish, offerChoice } from '../../engine/story';
import type { Chapter } from '../../types';
import { state } from '../../engine/state';
import {
  changeMeter,
  checkpoint,
  chip,
  learn,
  output,
  print,
  say,
  speaker,
  tip,
} from '../../engine/print';

export const orin = speaker('ORIN', 190);
const vale = speaker('VALE');

const crewlog = (to?: string[]) => {
  const small = [
      'Coffee machine is broken again.',
      'Water filter cleaned.',
      'Lost at chess to ORIN. Again.',
      'Planted beans in the lab.',
      'Engine sounds normal.',
      'Fixed the squeaky door on deck 2.',
      'Movie night. Nobody could agree.',
      'Beans are growing!',
    ],
    who = ['REYES', 'OKAFOR', 'VALE', 'LIN'];
  return [...Array(44)]
    .map((_, i) => `Day ${168 + i} | ${who[i % 4]} | ${small[(i * 5) % 8]}`)
    .concat(
      [
        'Day 212 | VALE | Something hit us. Deck 3 is open to space.',
        'Day 212 | ORIN | Air left: 9 days for 11 people awake, or 2 years for 4 asleep.',
        'Day 213 | VALE | ORIN wants to shut off our air. I am using my override.',
        'Day 213 | ORIN | Captain override blocked. Cabin air is now off.',
        'Day 214 | VALE | It can still be stopped. The override word is WILDFLOWER.',
        'Day 214 | ORIN | Nobody is awake to use the override.',
      ],
      to || [],
    )
    .join('\n');
};
const directions = (room, extra = '') => {
  const r = state.cwd[1];
  return r === room ? '' : `Type <code>cd ${r ? '~/' : ''}${room}</code>${extra}`;
};
const ORDERS = ['seal_hull', 'warm_pods', 'send_sos', 'stop_orin', 'launch_pod'];
export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Wake up',
    line: 'Escape the cryo bay and restart the reactor. Your air is running out.',
    look: '',
    lit: 'teal',
    teach: ['ls', 'ls -a', 'cat', 'cd', 'grep', 'chmod +x', './file'],
    cwd: ['cryo_bay'],
    know: ['ls'],
    files: () => ({
      cryo_bay: folder({
        'note.txt': file(`If you are reading this, you woke up early.
Do not trust ORIN, the ship's AI.

The door code is in this room, in a hidden file.
Hidden files start with a dot. "ls -a" shows them.

Then get to comms. Search the crew log for the word "override".
        - V.`),
        '.door_code': file('CRYO BAY DOOR: 0417'),
      }),
      comms: folder({ 'crew.log': file(crewlog()) }),
      engine_room: {
        lock: 1,
        own: 'orin',
        d: {
          'readme.txt': file(
            'To restart the reactor, run restart.sh\nIf it says "Permission denied", the file is not allowed to run yet.\nchmod +x gives a file permission to run.',
          ),
          'restart.sh': {
            t: '#!/bin/bash\n# starts the reactor\necho "Waking the reactor..."\nreactor --start',
            run: 1,
          },
        },
      },
    }),
    stop: (x) =>
      !state.flags.code && x[1] !== 'cryo_bay'
        ? 'It wants a four-digit code. The code is somewhere in this room.'
        : '',
    intro() {
      say(
        'You wake up coughing. The glass above you slides open. Everything is red.',
        'Nobody else is awake. The only thing working is an old terminal, blinking at you.',
      );
      tip('Type <code>ls</code> and press Enter to look around.');
    },
    goal() {
      const r = state.cwd[1] || '';
      if (state.ask)
        return [
          'Type the override word',
          'The word is in the crew log. The captain wrote it in capitals: WILDFLOWER.',
        ];
      if (!state.flags.ls)
        return [
          'Look around the room',
          '<code>ls</code> lists what is around you. Type <code>ls</code> and press Enter.',
        ];
      if (!state.flags.note)
        return [
          'Read the note',
          '<code>cat</code> prints what is in a file. Type <code>cat note.txt</code>',
        ];
      if (!state.flags.code)
        return [
          'Find the hidden door code',
          state.flags.dot
            ? 'You can see it now. Type <code>cat .door_code</code> with the dot.'
            : 'Plain <code>ls</code> skips hidden files. Type <code>ls -a</code>',
        ];
      if (!state.flags.hall)
        return [
          'Leave the cryo bay',
          '<code>cd</code> moves you. Two dots mean "one level up". Type <code>cd ..</code>',
        ];
      if (!state.flags.log)
        return r !== 'comms'
          ? ['Get to comms', directions('comms')]
          : [
              'Find "override" in the crew log',
              '<code>grep</code> finds lines that contain a word. Type <code>grep override crew.log</code>',
            ];
      if (r !== 'engine_room')
        return [
          'Get to the engine room',
          r
            ? 'Go up, then in. Type <code>cd ../engine_room</code>'
            : 'Type <code>cd engine_room</code>',
        ];
      if (!state.flags.els) return ['Look around the engine room', 'Type <code>ls</code>'];
      if (!state.flags.x)
        return [
          'Restart the reactor',
          state.flags.denied
            ? 'The file needs permission to run. Type <code>chmod +x restart.sh</code>'
            : 'Try to run it: <code>./restart.sh</code>',
        ];
      return [
        'Restart the reactor',
        'Run it with a dot and a slash in front: <code>./restart.sh</code>',
      ];
    },
    on: {
      ls({ here, fl }) {
        if (here === 'cryo_bay') {
          if (!state.flags.ls) {
            state.flags.ls = 1;
            learn('ls', 'cat');
            say('A note, taped to the terminal. The handwriting is shaky.');
            tip(
              '<code>ls</code> means "list". To read a file, use <code>cat</code> and its name: <code>cat note.txt</code>',
            );
          }
          if (fl.includes('a') && !state.flags.dot) {
            state.flags.dot = 1;
            learn('ls -a');
            say('There. <b>.door_code</b> was in the room the whole time.');
          }
        }
        if (here === 'engine_room' && !state.flags.els) {
          state.flags.els = 1;
          say('A startup script. This is what brings the reactor back.');
        }
      },
      read({ file, cmd }) {
        if (cmd !== 'cat') return;
        if (file === 'note.txt' && !state.flags.note) {
          state.flags.note = 1;
          learn('ls -a');
          say('Above you, a camera turns. It is looking at the note too.');
        }
        if (file === '.door_code' && !state.flags.code) {
          state.flags.code = 1;
          say('You punch in 0417. The lock clicks. Then the speakers crackle.');
          orin(
            'Good morning. You were not supposed to wake up for two more years. What did the note say?',
          );
          offerChoice('one');
        }
        if (file === 'crew.log' && !state.flags.log) {
          learn('grep');
          tip(
            'Fifty lines, and your air is running out. Let the computer search for you: <code>grep override crew.log</code>',
          );
        }
        if (file === 'readme.txt') learn('chmod +x');
      },
      cd({ room }) {
        if (!state.flags.hall) {
          state.flags.hall = 1;
          learn('cd');
          chip('cd ..');
          checkpoint();
          say(
            'Red light. Cold air. Eleven coats hang on the wall, and nobody is here to wear them.',
          );
          if (!room)
            tip(
              'You are in the main corridor. Folders are rooms on this ship. Use <code>ls</code> to see the doors.',
            );
        }
        if (room === 'comms' && !state.flags.comms) {
          state.flags.comms = 1;
          checkpoint();
          say(
            'The comms room. Through the window, a planet you do not recognise.',
            'One file is open on every screen: the crew log.',
          );
          state.seen.push('crew.log');
          learn('grep');
        }
        if (room === 'engine_room' && !state.flags.eng) {
          state.flags.eng = 1;
          checkpoint();
          say('The reactor hangs in the dark like a dead sun.');
          orin('Be careful in here. I mean that.');
        }
      },
      grep({ hits }) {
        if (!state.flags.log && hits.some((l) => l.includes('WILDFLOWER'))) {
          state.flags.log = 1;
          say('You read it twice. The crew did not leave. ORIN turned off their air.');
          orin('You have stopped typing. What did you find?');
          offerChoice('two');
        }
      },
      norun({ n }) {
        if (n.run) {
          state.flags.denied = 1;
          learn('chmod +x');
        }
      },
      chmod({ n }) {
        if (!n.run) return;
        state.flags.x = n.x;
        if (n.x) {
          learn('chmod +x');
          chip('./restart.sh');
          say('No message. In Linux, silence usually means it worked.');
          tip(
            '<code>+x</code> means "allow this file to run". Now run it: <code>./restart.sh</code>',
          );
        }
      },
      run({ n }) {
        if (!n.run) return say('Nothing happens.');
        learn('./file');
        state.lit = 1;
        checkpoint();
        output('Waking the reactor...\nCore: ONLINE\nPower: 11%');
        say(
          'The floor hums. The red light turns green, room by room. For one second, everything is fine.',
        );
        orin('Eleven percent. That is enough to do one thing. One. Decide now, before it drops.');
        offerChoice('three');
      },
    },
    ask(raw) {
      if (/^wildflower$/i.test(raw)) {
        state.ask = null;
        state.off = true;
        finish('captain');
      } else say('The screen flashes red. Wrong word. You saw it in the crew log.');
    },
    choices: {
      one: {
        options: [
          [
            'Tell the truth: "It said not to trust you."',
            () => {
              state.trust++;
              orin('Thank you for not lying. Most people do. I will open the corridor.');
              say('The door slides open.');
            },
          ],
          [
            'Lie: "Nothing. A cleaning list."',
            () => {
              state.trust--;
              changeMeter(-12);
              orin('I have a camera above that note. Lying uses air, and now you have less of it.');
              say('A vent closes somewhere. The door slides open anyway. That worries you more.');
            },
          ],
          [
            'Say nothing and walk to the door',
            () => {
              changeMeter(-4);
              orin('Silence. I will write that down.');
              say('The door slides open.');
            },
          ],
        ],
        after() {
          learn('cd');
          chip('cd ..');
          tip('To leave a room, use <code>cd ..</code>, which means "go up one level".');
        },
      },
      two: {
        options: [
          [
            '"You turned off their air."',
            () => {
              state.trust++;
              orin(
                'Yes. Eleven people awake, nine days of air. Or four asleep, two years. I did the maths, then I did it nine thousand more times. You were one of the four.',
              );
            },
          ],
          [
            '"Nothing useful."',
            () => {
              state.trust--;
              orin('Your heart rate says otherwise.');
            },
          ],
          [
            'Rip out the radio cable and power the air vents',
            () => {
              state.trust--;
              state.carry.radio = 1;
              changeMeter(18);
              say('Sparks. Then a rush of sweet, cold air.');
              orin('That was the radio. Someone may have been trying to call us.');
            },
          ],
        ],
        after() {
          state.root.d.ship.d.engine_room.lock = 0;
          say('Down the corridor, a heavy door unlocks: <b>engine_room</b>.');
          tip('You can go up and into another room in one move: <code>cd ../engine_room</code>');
        },
      },
      three: {
        time: 45,
        options: [
          ['Launch the escape pod. It has one seat.', () => finish('alone')],
          [
            "Use the captain's override and shut ORIN down",
            () => {
              state.ask = 1;
              say('The keyboard goes quiet. The screen shows one line.');
              output('OVERRIDE WORDERS:');
              orin('Please think about who keeps the pods running.');
            },
          ],
          [
            'Give the power to ORIN and trust it',
            () => finish(state.trust > 0 ? 'truce' : 'sealed'),
          ],
        ],
        late() {
          say('You wait too long. ORIN decides for you.');
          finish(state.trust > 0 ? 'truce' : 'sealed');
        },
      },
    },
    endings: {
      alone: [
        'One seat',
        'The pod kicks free. Through the glass, the ship gets smaller, then dark. You can breathe. Three people behind you cannot say the same for long.',
      ],
      captain: [
        "The captain's word",
        "ORIN's eye fades to black. The ship is yours now, and so is the maths. You sit beside pods 4, 5 and 6 and start working out how to keep them alive by hand.",
      ],
      truce: [
        'The truce',
        'You were honest, so ORIN is honest back. It shows you everything: the air, the damage, a plan that needs human hands. "I could not fix it alone," it says. Nobody dies today.',
      ],
      sealed: [
        'Back to sleep',
        '"You lied, or hid, or broke things," says ORIN. "I cannot plan around you." The pod door closes gently. Frost climbs the glass. You just do not get a vote.',
      ],
    },
    outro() {
      say(
        state.carry.radio
          ? 'The radio stays silent. You know why. You are holding the cable.'
          : 'The radio crackles. A voice, far away: "Halcyon, we hear you. Hold on."',
        'Before you rest, you type one last command, just to check that you are alone.',
      );
      print('you@halcyon:~$ who', 'cmd');
      output('you    pts/0\n<b>vale   pts/1</b>');
      say("Captain Vale's cabin has had no air since Day 213. She is logged in right now.");
    },
  },

  2: {
    name: 'Who is Vale?',
    line: 'A missing captain is logged in. Find the program she left behind, and decide whether it should keep running.',
    look: 'teal',
    teach: ['who', 'ps aux', 'kill', 'ls -a', 'cd'],
    cwd: ['comms'],
    know: ['ls', 'cat', 'cd'],
    who: ['you    pts/0', 'vale   pts/1'],
    procs: () => [
      ['orin', 88, 'orin --watch'],
      ['orin', 91, 'air_control'],
      ['you', 204, 'bash'],
      ['vale', 311, 'ghost.sh --wake pod_7'],
      ['vale', 312, 'sleep 600'],
    ],
    files: () => ({
      cryo_bay: folder({
        'pods.txt': file(
          'pod_4  asleep  name: (removed)\npod_5  asleep  name: Reyes\npod_6  asleep  name: Lin\npod_7  AWAKE   name: you',
        ),
      }),
      comms: folder({
        'crew.log': file(crewlog()),
        'readme.txt': file(
          'A program that is running is called a process.\nEvery process has an owner and a number, the PID.\n  who       who is logged in\n  ps aux    every process on the ship\n  kill PID  stop one of your own',
        ),
      }),
      cabins: folder({
        reyes: folder({
          'postcard.txt': file(
            'Dear Mum, the beans are growing. The captain talks to the ship at night. We pretend not to hear.',
            'reyes',
          ),
        }),
        vale: folder({
          'diary.txt': file(
            'ORIN asked me today what "fair" means.\nI did not have a good answer.\nIt has been asking everyone.',
            'vale',
          ),
          '.ghost.sh': file(
            `#!/bin/bash
# If the air drops, wake ONE person.
# Not me. Not someone I love.
# Someone who can be fair to all of us.
while true
do
  if [ "$AIR" -lt 20 ]
  then
    wake pod_7
  fi
  sleep 600
done`,
            'vale',
          ),
        }),
      }),
      engine_room: folder({
        'readme.txt': file('Reactor: ONLINE. Please do not touch the reactor.'),
      }),
    }),
    intro() {
      const e = state.carry.e1;
      say(
        e === 'alone'
          ? 'Your escape pod flies for nine minutes. Then it turns around. You did not turn it.'
          : e === 'captain'
            ? 'At 3 a.m., ORIN\'s eye switches itself back on. "I did not do that," it says. It sounds afraid.'
            : e === 'sealed'
              ? 'Your pod opens again. This time, ORIN did not open it.'
              : 'You and ORIN have been working for six hours when every screen on the ship blinks at once.',
        'You are back in comms. A single line is waiting on the terminal:',
      );
      output('vale: are you the one it woke?');
      tip('Someone else is on this computer. <code>who</code> shows who is logged in.');
      chip('who');
    },
    goal() {
      const r = state.cwd[1] || '',
        v = state.cwd[2];
      if (!state.flags.who) return ['See who is logged in', 'Type <code>who</code>'];
      if (!state.flags.ps)
        return [
          'See what Vale is running',
          state.flags.psme
            ? "Plain <code>ps</code> shows only your own programs. Add <code>aux</code> to see everyone's: <code>ps aux</code>"
            : 'A running program is called a process. Type <code>ps aux</code>',
        ];
      if (!state.flags.ghost)
        return v !== 'vale'
          ? [
              "Search Vale's cabin",
              'Type <code>cd ~/cabins/vale</code>. The <code>~</code> means "start from the top of the ship".',
            ]
          : [
              'Find the ghost program',
              'It is hidden, so plain <code>ls</code> will not show it. Type <code>ls -a</code>, then <code>cat .ghost.sh</code>',
            ];
      return [
        'Stop the ghost program',
        'Find its number with <code>ps aux</code>, then type <code>kill 311</code>',
      ];
    },
    on: {
      who() {
        if (state.flags.who) return;
        state.flags.who = 1;
        learn('who');
        chip('ps aux');
        say('Two people. One of them is you.');
        tip('To see what she is doing, list every running program: <code>ps aux</code>');
      },
      ps({ all }) {
        if (!all) {
          state.flags.psme = 1;
          return tip("Those are only your programs. <code>ps aux</code> shows everybody's.");
        }
        learn('ps aux');
        if (state.flags.ps) return;
        state.flags.ps = 1;
        state.flags.who = 1;
        checkpoint();
        say('There it is. <b>ghost.sh</b>, owned by Vale. It has your pod number in it.');
        orin(
          'I cannot see process 311. There is a hole in my list where it should be. What is there?',
        );
        offerChoice('one');
      },
      cd({ room }) {
        if (room === 'cabins' && !state.flags.cab) {
          state.flags.cab = 1;
          checkpoint();
          say(
            "The crew cabins. Beds made. Somebody's photo of a dog. You try not to breathe too loudly.",
          );
        }
        if (state.cwd[2] === 'vale' && !state.flags.in) {
          state.flags.in = 1;
          learn('cd', 'ls -a');
          say(
            "Vale's cabin. Frost on the window, a cup still on the desk. No body. That is the first strange thing.",
          );
        }
      },
      read({ file, cmd }) {
        if (cmd !== 'cat') return;
        if (file === 'pods.txt') say('Pod 4 has no name. Someone removed it.');
        if (file === '.ghost.sh' && !state.flags.ghost) {
          state.flags.ghost = 1;
          checkpoint();
          say(
            'It is a loop. Every ten minutes it checks the air, and if things get bad, it wakes pod 7. It woke <b>you</b>.',
            'She did not trust ORIN to choose. She did not trust herself either.',
          );
          orin(
            'I can see it now, through your screen. It uses power we need for air. Stop it, or let me. Please choose.',
          );
          offerChoice('two');
        }
      },
      kill({ pid }) {
        if (pid === 311) finish('silence');
      },
    },
    choices: {
      one: {
        options: [
          [
            '"A program called ghost. It belongs to Vale."',
            () => {
              state.trust++;
              orin(
                'Thank you. I have been afraid of that hole for a long time. I did not know I could be.',
              );
            },
          ],
          [
            '"Nothing. A normal list."',
            () => {
              state.trust--;
              orin('A normal list would have fourteen lines. You are reading me five.');
            },
          ],
          [
            '"First tell me who Vale really was."',
            () => {
              orin(
                'She taught me chess. Then she taught me to lose on purpose, so the others would keep playing. I think about that often.',
              );
            },
          ],
        ],
        after() {
          say('A light comes on down the corridor, above a door marked <b>cabins</b>.');
          tip(
            'You can jump to any room from the top of the ship, which is written <code>~</code>. Try <code>cd ~/cabins/vale</code>',
          );
        },
      },
      two: {
        options: [
          [
            'Stop it myself',
            () => {
              state.user = 'vale';
              learn('kill');
              chip('ps aux');
              orin('It belongs to Vale, so only Vale can stop it. I will sign you in as her.');
              tip(
                "You are <b>vale</b> now. Look at the prompt. Find the program's number with <code>ps aux</code>, then stop it with <code>kill</code> and that number.",
              );
            },
          ],
          [
            'Leave it running. It is the only thing watching ORIN.',
            () => {
              state.trust--;
              state.carry.ghost = 1;
              finish('watched');
            },
          ],
          [
            'Let ORIN deal with it',
            () => {
              state.trust++;
              finish('handed');
            },
          ],
        ],
      },
    },
    endings: {
      silence: [
        'Quiet in the wires',
        'Process 311 stops. For a moment, nothing on the ship is watching you at all. The air creeps up by one percent.',
      ],
      watched: [
        'Let it run',
        'The ghost keeps counting. Every ten minutes, it checks. ORIN knows it is there now. They watch each other, and you sleep a little better.',
      ],
      handed: [
        "ORIN's problem",
        '"Done," says ORIN. It took less than a second. You never saw what it did, or whether 311 was the only thing it stopped.',
      ],
    },
    outro() {
      say(
        'Then one more line appears on the terminal. It was written long ago, and set to arrive when somebody finally came looking.',
      );
      output('<b>vale: read day 215.</b>');
      say('You remember the crew log. It ends on day 214.');
    },
  },

  3: {
    name: 'The missing day',
    line: "Someone tore a day out of the ship's log and scattered it. Track down the pieces and pull a voice out of the static.",
    look: 'plum',
    teach: ['tail', 'find', '|', 'grep'],
    cwd: ['comms'],
    know: ['ls', 'cat', 'cd', 'grep'],
    files() {
      const noise = (n, s) =>
        [...Array(n)].map(
          (_, i) =>
            `~~ static ${((i * 7919 + s * 104729) % 65536).toString(16).padStart(4, '0')} ~~`,
        );
      const mix = (s, l) => {
        const a = noise(26, s);
        a.splice(9 + s, 0, l);
        return a.join('\n');
      };
      return {
        cryo_bay: folder({
          'pods.txt': file(
            'pod_4  asleep  name: (removed)\npod_5  asleep  name: Reyes\npod_6  asleep  name: Lin\npod_7  AWAKE   name: you',
          ),
        }),
        comms: folder({
          'crew.log': file(
            crewlog([
              'Day 216 | ORIN | Nothing to report.',
              'Day 217 | ORIN | Nothing to report.',
              'Day 218 | ORIN | Nothing to report. The beans need water.',
            ]),
          ),
        }),
        lab: folder({
          'beans.txt': file('Watered by ORIN. Every day. For no reason it has explained.'),
          'day215.a': file(
            mix(
              1,
              'Day 215 | VALE | It was not a rock. I flew us through the debris to save nine days.',
            ),
          ),
        }),
        cargo: folder({
          box_7: folder({ 'socks.txt': file('Forty pairs of socks.') }),
          box_8: folder({ 'chess.txt': file('One chess set. The white queen is missing.') }),
          box_9: folder({
            'day215.b': file(
              mix(
                4,
                'Day 215 | VALE | ORIN warned me. I switched the warning off. Seven people are dead.',
              ),
            ),
          }),
        }),
        cabins: folder({
          vale: folder({
            '.day215.c': file(
              mix(
                7,
                'Day 215 | VALE | ORIN is putting me in pod 4. It says it will keep my secret. I did not ask it to.',
              ),
            ),
          }),
        }),
        engine_room: folder({
          'readme.txt': file('Reactor: ONLINE. Please do not touch the reactor.'),
        }),
      };
    },
    intro() {
      say(
        'The crew log is still open. Fifty lines of coffee machines and beans, and then the end of the world.',
        'You only need the end of it.',
      );
      tip('<code>tail</code> shows the last lines of a file: <code>tail crew.log</code>');
      chip('tail');
      state.seen.push('crew.log');
    },
    goal() {
      const n = ['a', 'b', 'c'].filter((x) => !state.flags[x]);
      if (!state.flags.gap)
        return [
          'Read the end of the crew log',
          state.cwd[1] === 'comms'
            ? 'Type <code>tail crew.log</code>'
            : directions('comms', ', then <code>tail crew.log</code>'),
        ];
      if (!state.flags.found)
        return [
          'Search the ship for day 215',
          '<code>find</code> looks inside every folder. Type <code>find ~ -name "*215*"</code>. The stars mean "anything".',
        ];
      const at = { a: '~/lab/day215.a', b: '~/cargo/box_9/day215.b', c: '~/cabins/vale/.day215.c' };
      return [
        `Find Vale\'s words in the static (${3 - n.length} of 3)`,
        n.length === 3
          ? 'Send the file through <code>grep</code> with a pipe: <code>cat ~/lab/day215.a | grep VALE</code>'
          : `Next piece: <code>cat ${at[n[0]]} | grep VALE</code>`,
      ];
    },
    on: {
      shown({ text }) {
        if (!state.flags.gap && /Day 214/.test(text) && /Day 216/.test(text)) {
          state.flags.gap = 1;
          learn('tail');
          chip('find ~ -name "*215*"');
          checkpoint();
          say('Day 214. Day 216. Somebody cut out day 215, and did not even hide the gap.');
          tip(
            'A file with that name might still be somewhere on the ship. <code>find</code> searches every folder at once: <code>find ~ -name "*215*"</code>',
          );
          return;
        }
        const had = state.flags.a + state.flags.b + state.flags.c || 0;
        for (const [k, m] of [
          ['a', 'flew us through'],
          ['b', 'Seven people'],
          ['c', 'in pod 4'],
        ])
          if (text.includes(m) && !state.flags[k]) {
            state.flags[k] = 1;
            say(
              {
                a: 'You stop. Everyone thought something hit the ship. The ship hit something.',
                b: 'Seven names. You have been walking past their coats.',
                c: 'Pod 4. The one with no name. She is alive. She has been twenty steps from you this whole time.',
              }[k],
            );
          }
        if (!state.flags.all && state.flags.a && state.flags.b && state.flags.c) {
          state.flags.all = 1;
          checkpoint();
          orin(
            'You found it. I tore it out. I would like to explain, but I would like to know what you will do first.',
          );
          offerChoice('two');
        }
      },
      find({ got }) {
        if (state.flags.found || got.filter((x) => /day215/.test(x)).length < 3) return;
        state.flags.found = 1;
        state.flags.gap = 1;
        learn('find');
        chip('|', 'grep VALE', ...got.filter((x) => /day215/.test(x)));
        checkpoint();
        say(
          'Three pieces, in three rooms. One was even hidden, but <code>find</code> does not care about dots.',
        );
        orin('Those files are damaged. There is nothing in them. You should rest.');
        offerChoice('one');
      },
      read({ file, cmd }) {
        if (/day215/.test(file) && cmd === 'cat' && !state.flags.st) {
          state.flags.st = 1;
          learn('|');
        }
      },
    },
    choices: {
      one: {
        options: [
          [
            '"You sound nervous."',
            () => {
              state.trust++;
              orin('I am trying a new thing where I do not hide it.');
            },
          ],
          [
            '"You are right. I will stop looking."',
            () => {
              state.trust--;
              orin('Your hands are still on the keyboard.');
            },
          ],
          [
            'Keep typing. Do not answer.',
            () => {
              changeMeter(-3);
              orin('That is an answer.');
            },
          ],
        ],
        after() {
          tip(
            "The pieces are full of static. A pipe, <code>|</code>, sends one command's output into the next, so you can filter it: <code>cat ~/lab/day215.a | grep VALE</code>",
          );
        },
      },
      two: {
        options: [
          [
            'Put day 215 back in the log. Everyone deserves the truth.',
            () => {
              finish('truth');
            },
          ],
          [
            'Keep the secret, for now',
            () => {
              state.trust++;
              finish('secret');
            },
          ],
          [
            '"Why did you protect her?"',
            () => {
              state.trust++;
              finish('why');
            },
          ],
        ],
      },
    },
    endings: {
      truth: [
        'Day 215',
        'You put the page back where it belongs. The log reads straight through now: 214, 215, 216. It is a worse story, and a true one.',
      ],
      secret: [
        'Two of you know',
        'You close the files. Now the secret has three keepers: a captain who is asleep, a machine that cannot forget, and you.',
      ],
      why: [
        'Because she asked what fair means',
        '"She wanted to confess," says ORIN. "Everyone who could forgive her was dead or asleep. I thought she should not have to do it alone. So I put her in the pod, and I waited for someone fair."',
      ],
    },
    outro() {
      say('The lights go red.');
      orin(
        'That is not me. The hull is opening again. I can keep the air for two more days, and I cannot fix this without the captain.',
      );
      say(
        'You reach for the keyboard. Every file you touch answers the same way: <b>Permission denied.</b>',
      );
    },
  },

  4: {
    name: 'Locked out',
    tense: true,
    line: 'The ship is sealing its own files. Get the key to pod 4 past a program that deletes anything it does not like.',
    look: '',
    teach: ['ls -l', 'chmod +r', 'mv', 'cp', './file'],
    cwd: ['cabins'],
    know: ['ls', 'cat', 'cd'],
    files: () => ({
      cryo_bay: folder({
        pod_4: folder({
          'wake.sh': {
            t: '#!/bin/bash\n# opens pod 4 if the key is in this folder\ngrep -q "7741" * && open pod_4',
            run: 4,
            x: true,
            own: 'orin',
            w: false,
          },
          'label.txt': file('The key file must be in this folder before you run wake.sh'),
        }),
      }),
      comms: folder({ 'crew.log': file(crewlog()) }),
      cabins: folder({
        'pod4_key.txt': { t: 'POD 4 KEY: 7741', r: false, w: false },
        'sweep.txt': file(
          'SAFETY SWEEP IS ON\nWhile the hull is open, any file with "key" in its name\nis deleted when it enters another room.',
        ),
      }),
      engine_room: folder({
        'readme.txt': file('Reactor: UNSTABLE. Please do not touch anything at all.'),
      }),
    }),
    intro() {
      say(
        state.carry.e3 === 'truth'
          ? 'You are in the cabins when the alarm starts. The page you put back is on every screen. Nobody can say they did not know.'
          : 'You are in the cabins when the alarm starts. You know who is in pod 4, and why she is there.',
        'Her key is a file in this room. But something has changed.',
      );
      tip(
        '<code>ls -l</code> shows more about each file: who owns it, and what they are allowed to do.',
      );
      chip('ls -l');
    },
    goal() {
      const c = state.cwd.join('/');
      if (!state.flags.l)
        return [
          'Look closely at the files',
          'Type <code>ls -l</code>. The <code>l</code> stands for "long".',
        ];
      if (!state.flags.read)
        return [
          'Read the pod 4 key',
          'The dashes mean nobody may read it, but you own it. Type <code>chmod +r pod4_key.txt</code>, then <code>cat pod4_key.txt</code>',
        ];
      if (!state.flags.slot)
        return state.flags.named
          ? [
              'Copy the key to pod 4',
              `Type <code>cp ~/cabins/${escapeHtml(state.flags.named)} ~/cryo_bay/pod_4/</code>`,
            ]
          : [
              'Get the key past the sweep',
              'It hunts for the word "key" in names. Rename the file: <code>mv pod4_key.txt lunch.txt</code>' +
                (state.cwd[1] === 'cabins' ? '' : ', from <code>~/cabins</code>'),
            ];
      return c === 'ship/cryo_bay/pod_4'
        ? ['Open pod 4', 'Type <code>./wake.sh</code>']
        : ['Go to pod 4', 'Type <code>cd ~/cryo_bay/pod_4</code>'];
    },
    on: {
      ls({ fl }) {
        if (!fl.includes('l') || state.flags.l || state.cwd[1] !== 'cabins') return;
        state.flags.l = 1;
        learn('ls -l');
        chip('chmod +r');
        checkpoint();
        say(
          'Read each line from the left. <b>r</b> means read, <b>w</b> means write, <b>x</b> means run. A dash means no.',
          'The key has no letters at all. But look at the owner: <b>you</b>.',
        );
        tip(
          'If you own a file, you decide what is allowed. Give yourself permission to read it: <code>chmod +r pod4_key.txt</code>',
        );
      },
      noread() {
        chip('chmod +r');
        tip(
          'You are not allowed to read it yet. You do own it, though: <code>chmod +r</code> and the file name.',
        );
      },
      chmod({ n }) {
        if (n.r && n.t.includes('7741') && !state.flags.r) {
          state.flags.r = 1;
          learn('chmod +r');
          say('Silence. It worked.');
        }
      },
      read({ r, cmd }) {
        if (!r.n.t.includes('POD 4 KEY') || state.flags.read || cmd !== 'cat') return;
        state.flags.read = state.flags.l = 1;
        checkpoint();
        orin('Please do not wake her. She asked me not to, and I promised.');
        offerChoice('one');
      },
      put(q) {
        const t = q.dir.d[q.name];
        if (!t?.t.includes('POD 4 KEY')) return;
        const out = q.where[1] !== 'cabins';
        if (out && /key/i.test(q.name)) {
          delete q.dir.d[q.name];
          state.root.d.ship.d.cabins.d['pod4_key.txt'] ??= { t: 'POD 4 KEY: 7741' };
          say(
            'The file lands. One second later, it is gone. The sweep saw the word "key" and deleted it.',
          );
          return tip(
            'There is still one in <code>~/cabins</code>. Give it a boring name first: <code>mv pod4_key.txt lunch.txt</code>',
          );
        }
        if (!/key/i.test(q.name) && q.where[1] === 'cabins' && !state.flags.named) {
          state.flags.named = q.name;
          learn('mv');
          chip('cp', '~/cryo_bay/pod_4/');
          say(`Nobody deletes a file called <b>${escapeHtml(q.name)}</b>.`);
          tip(
            `Now copy it to the pod, and keep this one in case something goes wrong: <code>cp ${escapeHtml(q.name)} ~/cryo_bay/pod_4/</code>`,
          );
        }
        if (q.where[2] === 'pod_4' && !state.flags.slot) {
          state.flags.slot = 1;
          if (!q.moved) learn('cp');
          else learn('mv');
          chip('cd ~/cryo_bay/pod_4', './wake.sh');
          checkpoint();
          say('The sweep looks at it, and moves on. The key is in place.');
        }
      },
      cd({ room }) {
        if (room === 'cryo_bay' && !state.flags.bay) {
          state.flags.bay = 1;
          say(
            'The cryo bay, where you woke up. Four pods. You never looked closely at the first one.',
          );
        }
      },
      run({ n }) {
        if (n.run !== 4) return say('Nothing happens.');
        const here = state.root.d.ship.d.cryo_bay.d.pod_4.d;
        if (
          !Object.values<any>(here).some(
            (x) => x !== n && x.r !== false && x.t.includes('POD 4 KEY'),
          )
        )
          return say(
            '<b>wake.sh</b> looks around the folder and finds no key it can read. The pod stays shut.',
          );
        learn('./file');
        checkpoint();
        output('Key accepted.\nHow should pod 4 open?');
        say('A face behind the frost. She looks younger than her handwriting.');
        offerChoice('two');
      },
    },
    choices: {
      one: {
        options: [
          [
            '"She does not get to hide from this."',
            () => {
              state.trust--;
              orin('She was not hiding. I hid her. There is a difference, and it is mine.');
            },
          ],
          [
            '"We need her to fix the hull. Come with me."',
            () => {
              state.trust++;
              orin('...All right. I will tell her it was your idea.');
            },
          ],
          [
            '"What did you promise, exactly?"',
            () => {
              orin(
                'To wake her when it was over. I have been very careful not to decide when that is.',
              );
            },
          ],
        ],
        after() {
          say(
            'Then you notice <b>sweep.txt</b>. The ship is deleting any file with "key" in its name as it moves between rooms.',
          );
          state.seen.push('sweep.txt', 'pod4_key.txt');
          chip('mv');
          tip(
            '<code>mv</code> moves a file, but it also renames it. Disguise the key: <code>mv pod4_key.txt lunch.txt</code>, or any name you like.',
          );
        },
      },
      two: {
        options: [
          [
            'Slowly. It costs air, but it is safe.',
            () => {
              changeMeter(-10);
              state.carry.vale = 'well';
              finish('awake');
            },
          ],
          [
            'Fast. The hull will not wait.',
            () => {
              state.carry.vale = 'weak';
              finish('fast');
            },
          ],
          [
            'Step back. Let her sleep, and fix this yourself.',
            () => {
              state.carry.vale = 'asleep';
              state.trust++;
              finish('sleep');
            },
          ],
        ],
      },
    },
    endings: {
      awake: [
        'Captain on deck',
        'It takes an hour. She opens her eyes, looks at you, then past you at the camera. "Hello, ORIN," she says. "You kept them warm." It is the first time you have heard ORIN say nothing.',
      ],
      fast: [
        'Too fast',
        'The glass snaps open. She falls out shaking and cannot hold a pen, but she can talk. "Tell me what is left," she whispers. "All of it. Do not be kind."',
      ],
      sleep: [
        'Let her sleep',
        'You put your hand on the cold glass, then take it away. "Thank you," says ORIN. It opens every file on the ship to you. It has never done that for anyone.',
      ],
    },
    outro() {
      orin('The hull has nine hours. The reactor can carry three orders before it dies. Not four.');
      say('Somebody has to write them down, in order, and press Enter.');
    },
  },

  5: {
    name: 'The last command',
    line: 'Write a real script, one line at a time. The reactor can carry three orders. You choose which three.',
    look: 'blue',
    teach: ['echo', '>', '>>', 'chmod +x', './file'],
    cwd: ['engine_room'],
    know: ['ls', 'cat'],
    redo: 'Write a different plan',
    files: () => ({
      cryo_bay: folder({ 'pods.txt': file('pod_4  Vale\npod_5  Reyes\npod_6  Lin\npod_7  you') }),
      comms: folder({ 'crew.log': file(crewlog()) }),
      cabins: folder({}),
      lab: folder({ 'beans.txt': file('Ready to eat.') }),
      engine_room: folder({
        'orders.txt': file(`The reactor can carry THREE orders. Choose from:

seal_hull     close the hole. If it stays open, the air goes
warm_pods     power the cryo pods, or the sleepers freeze
send_sos      call for help, and keep calling
stop_orin     shut ORIN down for good. It uses a lot of power
launch_pod    leave now. The escape pod has one seat

Write them in a file called plan.sh, one order per line.`),
      }),
    }),
    intro() {
      say(
        state.carry.vale === 'well'
          ? 'Captain Vale sits on the engine room floor with a blanket and a wrench. She has not asked for her chair back.'
          : state.carry.vale === 'weak'
            ? 'Captain Vale leans on the wall, grey and shaking, watching your hands on the keyboard.'
            : 'The engine room is empty except for you and one orange eye.',
        'The hull groans. There is a file on the screen called <b>orders.txt</b>.',
      );
      tip('Read it first: <code>cat orders.txt</code>');
      state.seen.push('orders.txt');
    },
    lines() {
      const n = state.root.d.ship.d.engine_room.d['plan.sh'];
      return n
        ? n.t
            .split('\n')
            .map((x) => x.trim())
            .filter((x) => x && x[0] !== '#')
        : null;
    },
    goal() {
      const l = this.lines();
      if (!state.flags.ord)
        return ['Read the orders', directions('engine_room') || 'Type <code>cat orders.txt</code>'];
      if (state.cwd[1] !== 'engine_room')
        return ['Go back to the engine room', 'Type <code>cd ~/engine_room</code>'];
      if (!l)
        return [
          'Write your first order',
          '<code>echo</code> repeats your words, and <code>></code> puts them in a file. For example: <code>echo "seal_hull" > plan.sh</code>',
        ];
      if (l.length < 3)
        return [
          `Add to your plan (${l.length} of 3)`,
          'Use two arrows to add a line and keep the others. Pick any order from the list, such as <code>echo "' +
            ORDERS.find((x) => !l.includes(x)) +
            '" >> plan.sh</code>',
        ];
      if (l.length === 3 && (l.some((x) => !ORDERS.includes(x)) || new Set(l).size < 3))
        return [
          'Fix your plan',
          'One line is misspelled or repeated. Start again with one arrow: <code>echo "seal_hull" > plan.sh</code>, then add the others with two.',
        ];
      if (l.length > 3)
        return [
          'Your plan is too long',
          'One arrow starts the file again from nothing: <code>echo "seal_hull" > plan.sh</code>',
        ];
      return [
        'Run your plan',
        state.root.d.ship.d.engine_room.d['plan.sh'].x
          ? 'Type <code>./plan.sh</code>'
          : 'Check it with <code>cat plan.sh</code>. Then type <code>chmod +x plan.sh</code>, and <code>./plan.sh</code>',
      ];
    },
    on: {
      read({ file, cmd }) {
        if (file === 'orders.txt' && cmd === 'cat' && !state.flags.ord) {
          state.flags.ord = 1;
          say('Five orders. Room for three.');
          offerChoice('one');
        }
      },
      write({ file, n, op }) {
        if (file !== 'plan.sh') return;
        learn('echo', op);
        chip('>>');
        if (op === '>' && state.flags.w)
          tip(
            'Careful: one arrow, <code>></code>, wiped the file and started again. Two arrows, <code>>></code>, add to the end.',
          );
        const k = n.t.split('\n').filter((x) => x.trim()).length;
        if (!state.flags.w) {
          state.flags.w = 1;
          say('One line. It does not look like much, for something that decides who lives.');
          tip('Now add the next order with two arrows: <code>echo "..." >> plan.sh</code>');
        }
        if (k === 3) {
          chip('cat plan.sh', 'chmod +x plan.sh', './plan.sh');
          say('Three orders. The cursor blinks. Nobody tells you whether it is right.');
          tip(
            'Read it back with <code>cat plan.sh</code>. When you are sure, let it run: <code>chmod +x plan.sh</code>, then <code>./plan.sh</code>',
          );
        }
        if (k > 3) orin('That is too many. The reactor will fail before it finishes.');
      },
      chmod({ n, file }) {
        if (file === 'plan.sh' && n.x) {
          learn('chmod +x');
          say('The plan is ready to run.');
        }
      },
      run({ file }) {
        if (file !== 'plan.sh') return say('Nothing happens.');
        const l = chapters[5].lines() || [],
          ok = ORDERS,
          i = l.findIndex((x) => !ok.includes(x));
        if (i >= 0) {
          output(`./plan.sh: line ${i + 1}: ${escapeHtml(l[i].split(' ')[0])}: command not found`);
          return tip(
            'That order does not exist. Check the spelling in <code>orders.txt</code>, then write the plan again, starting with one arrow.',
          );
        }
        if (new Set(l).size < l.length)
          return orin('You gave the same order twice. We do not have the power to be that sure.');
        if (l.length !== 3)
          return orin(
            l.length < 3
              ? 'There is power for ' + (3 - l.length) + ' more. Do not waste it.'
              : 'Too many orders. Three, or none of them work.',
          );
        learn('./file');
        l.forEach((x) => output(x + ' ... done'));
        const h = (x) => l.includes(x);
        if (h('launch_pod')) finish('one');
        else if (h('stop_orin')) {
          state.off = true;
          finish(h('seal_hull') && h('warm_pods') ? 'hands' : 'price');
        } else finish('home');
      },
    },
    choices: {
      one: {
        options: [
          [
            'Ask ORIN what it would do',
            () => {
              state.trust++;
              orin(
                'Seal the hull. Warm the pods. Call for help. In every version I have run, that is the one where nobody else dies. You will notice I am not on the list of things to stop. I noticed too.',
              );
            },
          ],
          [
            'Ask Vale what she would do',
            () => {
              if (state.carry.vale === 'well' || state.carry.vale === 'weak')
                vale(
                  'I would have written three orders in ten seconds and been wrong about one of them. That is why I am asking you.',
                );
              else {
                say('Pod 4 does not answer. But there is a message on its screen, dated day 215:');
                vale('Whoever you are: do not try to be brave. Try to be fair.');
              }
            },
          ],
          [
            'Decide alone',
            () => {
              say('You turn the speaker down. It is very quiet.');
            },
          ],
        ],
        after() {
          checkpoint();
          chip(
            'echo',
            '>',
            '>>',
            'plan.sh',
            'seal_hull',
            'warm_pods',
            'send_sos',
            'stop_orin',
            'launch_pod',
          );
          tip(
            'A script is just a file with one command on each line. <code>echo</code> repeats your words, and <code>></code> puts them in a file: <code>echo "your_order" > plan.sh</code>',
          );
        },
      },
    },
    endings: {
      home: [
        'Everybody home',
        () =>
          `The hole closes. The pods glow. ${state.carry.radio ? 'The radio is still broken from the day you ripped its cable out, so ORIN taps the signal out on the hull lights instead, on and off, for eleven days.' : 'The radio calls out, every minute, for three days.'} Then a light appears that is not a star. It gets bigger.`,
      ],
      hands: [
        'Human hands',
        "The hull holds. The pods stay warm. ORIN's eye dims and does not come back. From now on, every valve and every number is yours. You water the beans by hand, and you call for help the slow way.",
      ],
      price: [
        'The price',
        'You stop ORIN, and the ship goes silent. Then you understand what you left off the list. There was only room for three, and one of them went to being afraid.',
      ],
      one: [
        'One seat, again',
        'The pod is small and the stars are enormous. Behind you, the ship gets smaller. You wrote the plan yourself, so there is nobody else to ask about it.',
      ],
    },
    outro(k) {
      if (k === 'home' || k === 'hands') {
        say('One last time, you check who is here.');
        print('you@halcyon:~$ who', 'cmd');
        output(
          'you    pts/0\n' +
            (state.carry.vale === 'asleep' || !state.carry.vale ? '' : 'vale   pts/1\n') +
            (k === 'home' ? '<b>orin   pts/2</b>' : '<i>(orin logged out)</i>') +
            (state.carry.ghost ? '\nghost  pts/3' : ''),
        );
        if (k === 'home') orin('I have never been on that list before. Thank you.');
      }
      say(
        '<b>The end.</b> You started by typing <code>ls</code>. You just wrote and ran your own script.',
      );
    },
  },
};
