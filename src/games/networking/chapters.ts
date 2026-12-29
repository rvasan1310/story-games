/** The City Goes Dark: the story. `world` describes the network at the start of each chapter. */
import { finish } from '../../engine/story';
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

const noor = speaker('NOOR'),
  dez = speaker('DEZ'),
  kes = speaker('KES');
const up = (...a) => a.forEach((x) => (state.nodes[x] = 'ok'));
const down = (...a) => a.forEach((x) => (state.nodes[x] = 'bad'));

export const glossary: Record<string, string> = {
  'IP address': "a device's number on the network, like a street address",
  'ip addr': "shows this device's own address",
  ping: 'asks another device "are you there?"',
  gateway: 'the door out of your local network',
  traceroute: 'shows every stop on the way',
  ssh: 'signs in to another device from yours',
  'ip route': 'shows which way traffic goes',
  '/24': 'the first three numbers are the street, the last is the house',
  'ip addr add': 'gives a device an address',
  DNS: 'the phone book that turns names into numbers',
  nslookup: 'looks a name up in DNS',
  '/etc/resolv.conf': 'says which DNS server to trust',
  port: 'a numbered door on a device, one per service',
  'ss -tln': 'lists the doors that are open',
  ufw: 'the firewall: allow or deny a port',
};

/** Chapter 3 has two addresses that look alike. Says which one the player just tried. */
const notTheGateway = () => {
  const ip = state.command === 'ping' && state.reply?.ip;
  if (ip === '10.0.5.10')
    return 'Close! <code>10.0.5.10</code> is the server itself: house 10. The gateway is the router, house 1: <code>10.0.5.1</code>';
  if (ip === '10.0.55.10')
    return 'That is the server talking to itself, so of course it answers. The gateway is the router: <code>10.0.5.1</code>';
  return ip ? 'The gateway is the router next to the server: <code>10.0.5.1</code>' : '';
};
const pinged = (ip, ok) => () =>
  state.reply?.ip === ip && state.command === 'ping' && (ok == null || state.reply.ok === ok);
export const chapters: Record<number, Chapter> = {
  1: {
    name: 'No signal',
    line: 'Half the city is offline and a hospital is on battery. Find out what still answers.',
    look: 'blue',
    teach: ['IP address', 'ip addr', 'ping', 'gateway'],
    world: () => ({
      dns: '10.0.0.53',
      reach: ['10.0.0.1', '10.0.3.1', '10.0.5.1', '10.0.0.10', '10.0.0.53'],
    }),
    intro() {
      say(
        '2:07 a.m. You are the only person on the night desk when half of the map goes dark.',
        'The phone rings before you can sit down.',
      );
      noor(
        'This is Noor, at City Hospital. Our network just died. The pumps, the charts, the door locks. We are on battery. Is it you or is it us?',
      );
      say('Good question. Start with yourself.');
      tip(
        'Every device on a network has a number, called an <b>IP address</b>. See your own with <code>ip addr</code>.',
      );
      chip('ip addr');
    },
    steps: [
      {
        goal: 'Find your own address',
        hint: 'ip addr',
        learn: ['IP address', 'ip addr'],
        check: () => state.command === 'ip' && /eth0/.test(state.text),
        onPass() {
          state.nodes.you = 'ok';
          say(
            "<b>10.0.0.25</b>. That is you. (127.0.0.1 is every computer's name for itself.)",
            'So your own machine is awake. The next stop is the box on the wall that connects this office to everything else.',
          );
          tip(
            'That box is your <b>gateway</b>, and here it is <code>10.0.0.1</code>. <code>ping</code> asks a device: are you there?',
          );
        },
      },
      {
        goal: 'Ping your gateway',
        hint: 'ping 10.0.0.1',
        learn: ['ping', 'gateway'],
        check: pinged('10.0.0.1', true),
        onPass() {
          up('gw');
          say('Three questions, three answers. The way out of the building works.');
          noor('I can hear you typing. Is typing good?');
        },
      },
      { choice: 'one' },
      () =>
        noor(
          'Our main pump server is 10.0.5.10. It is written on a sticker. The sticker has a smiley face on it. I do not feel like the sticker.',
        ),
      {
        goal: 'Ping the pump server at the hospital',
        hint: 'ping 10.0.5.10',
        check: pinged('10.0.5.10', false),
        onPass() {
          down('pump');
          say(
            'Nothing. Three questions into the dark, and no answer.',
            'But there are two more boxes between you and that server. If one of them is dead, you will know where to send the van.',
          );
        },
      },
      {
        goal: 'Ping the north router, 10.0.3.1',
        hint: 'ping 10.0.3.1',
        check: pinged('10.0.3.1', true),
        onPass() {
          up('north');
          say('Alive. So the cable under the river is fine.');
        },
      },
      {
        goal: "Ping the hospital's own router, 10.0.5.1",
        hint: 'ping 10.0.5.1',
        check: pinged('10.0.5.1', true),
        onPass() {
          up('hosp');
          say(
            'It answers. You sit up.',
            'The road to the hospital is open, all the way to its front door. It is only the server inside that has gone quiet.',
          );
          dez(
            'It is Dez. I am twenty minutes out. The power station just dropped off too. Tell me it is one problem and not two.',
          );
        },
      },
      { choice: 'two' },
    ],
    choices: {
      one: {
        options: [
          [
            '"Typing is good. Stay on the line."',
            () => {
              state.trust++;
              noor('Staying.');
            },
          ],
          [
            '"I do not know yet, and I will tell you when I do."',
            () => {
              state.trust++;
              noor('Thank you. Everyone here keeps telling me it is fine.');
            },
          ],
          [
            '"Please call the help line."',
            () => {
              state.trust--;
              noor('This <i>is</i> the help line.');
            },
          ],
        ],
      },
      two: {
        options: [
          [
            'Tell Noor to switch the pumps to manual now',
            () => {
              state.trust++;
              changeMeter(8);
              state.carry.manual = 1;
              finish('manual');
            },
          ],
          [
            'Tell Noor to restart the server',
            () => {
              changeMeter(-10);
              finish('restart');
            },
          ],
          [
            'Tell Dez it is two problems',
            () => {
              state.trust++;
              finish('two');
            },
          ],
        ],
      },
    },
    endings: {
      manual: [
        'By hand',
        'Six nurses, six pumps, one stopwatch. "We have done this before," says Noor. "In training. In daylight." The battery will last longer now.',
      ],
      restart: [
        'Off and on again',
        'It takes four minutes, and it comes back exactly as silent as before. "So it is not that," says Noor. It was a fair guess. It cost four minutes.',
      ],
      two: [
        'Two problems',
        'Silence on the line. "Two things do not break at 2:07 by accident," says Dez. You had been trying not to think that.',
      ],
    },
  },
  2: {
    name: 'The long way round',
    line: 'The power station has vanished. Follow the traffic hop by hop, and send it another way.',
    look: 'blue',
    teach: ['traceroute', 'ssh', 'ip route', 'ping'],
    world: () => {
      const w: any = {
        dns: '10.0.0.53',
        reach: [
          '10.0.0.1',
          '10.0.3.1',
          '10.0.5.1',
          '10.0.4.1',
          '10.0.6.1',
          '10.0.0.10',
          '10.0.0.53',
        ],
        ssh: { '10.0.4.1': 'harbour-router' },
        routes: {
          'harbour-router': [
            'default via 10.0.0.1 dev eth0',
            '10.0.4.0/24 dev eth0',
            '10.0.6.0/24 dev eth1',
            '10.0.7.0/24 via 10.0.4.9 dev eth0',
          ],
        },
      };
      w.trace = () => ({
        '10.0.7.10': [
          '10.0.0.1',
          '10.0.4.1',
          ...(w.fixed ? ['10.0.6.1', '10.0.7.10'] : ['*', '*', '*']),
        ],
        '10.0.5.1': ['10.0.0.1', '10.0.3.1', '10.0.5.1'],
      });
      return w;
    },
    intro() {
      state.nodes = { you: 'ok', gw: 'ok', north: 'ok', hosp: 'ok', pump: 'bad' };
      say('The lights over your desk flicker. On the map, the power station is a black square.');
      dez(
        'If the power station cannot hear us, it shuts itself down to be safe. We have maybe half an hour. Its address is 10.0.7.10.',
      );
      tip(
        '<code>ping</code> only says yes or no. <code>traceroute</code> shows every stop on the way, so you can see where the road ends.',
      );
      chip('ping', 'traceroute');
    },
    steps: [
      {
        goal: 'Trace the road to the power station',
        hint: 'traceroute 10.0.7.10',
        learn: 'traceroute',
        check: () => state.command === 'traceroute' && state.reply?.ip === '10.0.7.10',
        onPass() {
          up('harbour');
          down('power');
          say(
            'Stop 1, your gateway. Stop 2, the harbour router, <b>10.0.4.1</b>. Then stars. Stars mean nobody answered.',
            'So the harbour router is alive, and it is sending everything somewhere dead.',
          );
          tip('You can sign in to that router from here. <code>ssh</code> gives you its keyboard.');
        },
      },
      {
        goal: 'Sign in to the harbour router',
        hint: 'ssh 10.0.4.1',
        learn: 'ssh',
        check: () => state.command === 'ssh' && state.host === 'harbour-router',
        onPass() {
          say(
            'The prompt changes. You are typing on a metal box at the end of a pier, in the rain, three miles away.',
          );
          tip('A router keeps a list of directions. Look at it with <code>ip route</code>.');
          chip('ip route');
        },
      },
      {
        goal: "Read the router's directions",
        hint: 'ip route',
        learn: 'ip route',
        check: () =>
          state.command === 'ip' && state.host === 'harbour-router' && /via/.test(state.text),
        onPass() {
          say(
            'Read the last line like a sentence: "To reach the 10.0.7 street, go by way of <b>10.0.4.9</b>."',
          );
          dez(
            '10.0.4.9 is the old radio tower. It fell over in March. Nobody should be sending anything there. That line was not in there yesterday.',
          );
        },
      },
      { choice: 'one' },
      () => {
        say(
          'There is another way: the backup link across the bridge, at <b>10.0.6.1</b>. It is slow. It is standing up.',
        );
        chip('ip route replace 10.0.7.0/24 via');
      },
      {
        goal: 'Send power station traffic via 10.0.6.1',
        hint: 'ip route replace 10.0.7.0/24 via 10.0.6.1',
        check: () =>
          state.world.routes['harbour-router'].some((x) =>
            x.startsWith('10.0.7.0/24 via 10.0.6.1'),
          ),
        miss: () =>
          state.world.routes['harbour-router'].some((x) => x.startsWith('10.0.7.0/24 via 10.0.4.9'))
            ? ''
            : 'That sends it somewhere, but not across the bridge. The backup link is <code>10.0.6.1</code>.',
        onPass() {
          state.world.fixed = 1;
          state.world.reach.push('10.0.7.10');
          up('bridge');
          say('No message. Routers do not say thank you.');
          tip('Check your work. Is the power station there now?');
        },
      },
      {
        goal: 'Ping the power station',
        hint: 'ping 10.0.7.10',
        learn: 'ping',
        check: pinged('10.0.7.10', true),
        onPass() {
          up('power');
          changeMeter(10);
          say(
            'Three replies. Outside your window, a whole street of lamps comes back on, one after another, like somebody walking down it.',
          );
          dez('Beautiful. Slow, but beautiful. Now, who wrote that line?');
          say('You scroll up. The change was made at 2:01 a.m. by a user called <b>kes</b>.');
        },
      },
      { choice: 'two' },
    ],
    choices: {
      one: {
        options: [
          [
            '"Could it be a mistake?"',
            () => dez('One wrong digit is a mistake. A route to a dead tower is a decision.'),
          ],
          [
            '"Somebody did this on purpose."',
            () => {
              state.trust++;
              dez('Do not say that out loud yet. But yes.');
            },
          ],
          [
            'Say nothing. Fix it first.',
            () => {
              changeMeter(3);
              dez('Good. Blame is a daytime job.');
            },
          ],
        ],
      },
      two: {
        options: [
          [
            'Ask Dez who Kes is',
            () => {
              state.trust++;
              state.carry.kes = 1;
              finish('ask');
            },
          ],
          [
            'Lock the kes account',
            () => {
              state.carry.locked = 1;
              finish('lock');
            },
          ],
          ['Keep quiet and keep watching', () => finish('watch')],
        ],
      },
    },
    endings: {
      ask: [
        'Someone you used to know',
        '"Kes built half of this network," says Dez, after too long. "I let them go in the spring. They kept saying it would fall over. I said it had not fallen over yet."',
      ],
      lock: [
        'Locked',
        'The account closes. Ten seconds later, a new line appears in the log: <i>kes2 signed in</i>. Then it signs out again. It feels a lot like a wave.',
      ],
      watch: [
        'Watching',
        'You leave the account open and turn on every log you can find. If Kes comes back, you will see it. You are fairly sure that Kes can see you too.',
      ],
    },
  },
  3: {
    name: 'The wrong street',
    line: 'The hospital server is awake but cannot hear anyone. One number is wrong, and lives depend on it.',
    look: 'blue',
    teach: ['/24', 'ip addr', 'ip addr add', 'ping'],
    world: () => {
      const w: any = {
        dns: '10.0.0.53',
        reach: ['10.0.0.1', '10.0.3.1', '10.0.5.1', '10.0.4.1', '10.0.6.1', '10.0.7.10'],
        ssh: {},
        ip: { 'pump-server': '10.0.55.10/24' },
      };
      return w;
    },
    intro() {
      state.nodes = {
        you: 'ok',
        gw: 'ok',
        north: 'ok',
        hosp: 'ok',
        pump: 'bad',
        harbour: 'ok',
        bridge: 'ok',
        power: 'ok',
      };
      noor(
        state.carry.manual
          ? 'Still pumping by hand. My arms are asking when this ends.'
          : 'The battery is under half. Some of these patients do not have half.',
      );
      say(
        'You cannot sign in to a server you cannot reach. But Noor is standing right in front of it.',
      );
      noor('Fine. I will be your hands. Tell me what to type, and I will read you the screen.');
      state.host = 'pump-server';
      state.world.stay = 1;
      state.world.reach = [];
      tip(
        'From now on, what you type is what Noor types. Start by asking the server who it thinks it is.',
      );
      chip('ip addr', 'ping');
    },
    steps: [
      {
        goal: 'Ask the server for its address',
        hint: 'ip addr',
        check: () => state.command === 'ip' && /eth0/.test(state.text),
        onPass() {
          noor(
            'It says... 10.0.<b>55</b>.10, slash 24. The sticker says 10.0.<b>5</b>.10. Is that bad? That feels like it might be bad.',
          );
          tip(
            '<code>/24</code> means the first three numbers are the street, and the last one is the house. Devices can only talk directly to others on the same street.',
          );
        },
      },
      { choice: 'street' },
      {
        goal: 'See if it can reach its own gateway, 10.0.5.1',
        hint: 'ping 10.0.5.1',
        check: pinged('10.0.5.1', false),
        miss: notTheGateway,
        onPass() {
          noor('No answer. The router is <i>right there</i>. I can see it. I could kick it.');
          say(
            'It does not matter how close it is. The server believes it lives on a different street, so it is knocking on doors that do not exist.',
          );
          tip(
            'Give it the right address. The network card is called <code>eth0</code>: <code>ip addr add ADDRESS/24 dev eth0</code>',
          );
          chip('ip addr add');
        },
      },
      {
        goal: 'Give the server its real address, from the sticker',
        hint: 'ip addr add 10.0.5.10/24 dev eth0',
        learn: 'ip addr add',
        check: () => state.world.ip['pump-server'] === '10.0.5.10/24',
        miss: () => {
          const x = state.world.ip['pump-server'];
          return x === '10.0.55.10/24'
            ? ''
            : /^10\.0\.5\.1\/24/.test(x)
              ? "That is the router's address. Two houses cannot have the same number. The sticker says <code>10.0.5.10</code>."
              : /^10\.0\.5\.\d+\/24$/.test(x)
                ? 'Right street, wrong house. The sticker says <code>10.0.5.10</code>.'
                : /\/24$/.test(x)
                  ? 'That is still not the street the router is on. It needs to start with <code>10.0.5</code>.'
                  : 'The address may be right, but the street size is not. Use <code>/24</code>.';
        },
        onPass() {
          state.world.reach = ['10.0.5.1', '10.0.0.1', '10.0.3.1', '10.0.0.25'];
          noor('It took it. Nothing exploded. Is that the whole thing?');
          say(
            'Almost. Never trust a fix that you have not tested. Can the server reach the router now?',
          );
        },
      },
      {
        goal: 'Ping the gateway again: the router, 10.0.5.1',
        hint: 'ping 10.0.5.1',
        learn: 'ping',
        check: pinged('10.0.5.1', true),
        miss: notTheGateway,
        onPass() {
          up('pump');
          changeMeter(15);
          say(
            'For a second there is nothing on the line but breathing. Then, behind her, a sound like a small orchestra warming up. Forty machines, all starting to beep.',
          );
          noor('Oh. Oh, that is the best noise I have ever hated.');
          say(
            'She reads you one more line from the bottom of the screen: <i>address changed 2:03 a.m. by kes</i>.',
          );
        },
      },
      { choice: 'two' },
    ],
    choices: {
      street: {
        options: [
          [
            'The router is 10.0.5.1/24. Its neighbour would be 10.0.55.10',
            () => {
              changeMeter(-3);
              state.flags.no = 1;
              say(
                'Look at the third number: 5 and 55. Different streets. That is exactly the problem.',
              );
            },
          ],
          [
            'Its neighbour would be 10.0.5.10',
            () => {
              state.trust++;
              say(
                'Yes. <b>10.0.5</b> is the street. The router is house 1, and the server should be house 10.',
              );
            },
          ],
          [
            'Its neighbour would be 10.5.0.10',
            () => {
              changeMeter(-3);
              say(
                'Same digits, different order, different street. The first three numbers have to match exactly: 10.0.5.',
              );
            },
          ],
        ],
        after() {
          learn('/24');
          tip(
            'So there are two addresses here. <code>10.0.5.1</code> is the router, which is the <b>gateway</b>. <code>10.0.5.10</code> is what the server should be.',
          );
        },
      },
      two: {
        options: [
          [
            'Tell Noor it was done on purpose',
            () => {
              state.trust++;
              state.carry.noor = 1;
              finish('told');
            },
          ],
          [
            'Tell Noor it was a typing mistake',
            () => {
              state.trust--;
              finish('typo');
            },
          ],
          [
            'Ask Noor if anyone was hurt',
            () => {
              state.trust++;
              finish('hurt');
            },
          ],
        ],
      },
    },
    endings: {
      told: [
        'On purpose',
        'The line is quiet for a while. "When you find them," says Noor, "do not shout. Ask them to come and stand in this room for one night. That is all."',
      ],
      typo: [
        'One extra five',
        '"One number," says Noor. "All this for one number." You say yes. You notice that you have started to sweat.',
      ],
      hurt: [
        'Room twelve',
        '"No," says Noor. "Room twelve was close. Room twelve is seven years old, and wants to know if the internet is back so she can watch her show."',
      ],
    },
  },
  4: {
    name: 'Names and numbers',
    line: "The hospital's website now leads somewhere else. Somebody has been editing the phone book.",
    look: 'blue',
    teach: ['DNS', 'nslookup', '/etc/resolv.conf', 'ping'],
    world: () => ({
      dns: '10.0.9.66',
      rogue: '10.0.9.66',
      reach: [
        '10.0.0.1',
        '10.0.3.1',
        '10.0.5.1',
        '10.0.4.1',
        '10.0.6.1',
        '10.0.7.10',
        '10.0.5.10',
        '10.0.0.10',
        '10.0.0.53',
        '10.0.9.66',
      ],
      ssh: { '10.0.4.1': 'harbour-router' },
    }),
    intro() {
      state.nodes = {
        you: 'ok',
        gw: 'ok',
        north: 'ok',
        hosp: 'ok',
        pump: 'ok',
        harbour: 'ok',
        bridge: 'ok',
        power: 'ok',
      };
      say('3:15 a.m. Everything on the map is lit. You are about to make tea.');
      noor(
        'The machines are fine. But the ambulances open hospital.city on their tablets, and all they get is a black page with one sentence on it.',
      );
      output('YOU SAID IT WAS SAFE.');
      tip(
        'People use names. Networks use numbers. Ping the name and look closely at the number it turns into.',
      );
      chip('ping', 'hospital.city');
    },
    steps: [
      {
        goal: 'Ping hospital.city by name',
        hint: 'ping hospital.city',
        check: () => state.command === 'ping' && state.reply?.t === 'hospital.city',
        onPass() {
          state.nodes.rogue = 'bad';
          say(
            'It answers, but look at the number: <b>10.0.9.66</b>. The hospital is 10.0.5.10. You typed it yourself an hour ago.',
            'Somebody has changed the phone book.',
          );
          tip(
            'That phone book is called <b>DNS</b>. <code>nslookup</code> shows what it says, and which server said it.',
          );
        },
      },
      {
        goal: 'Look up hospital.city',
        hint: 'nslookup hospital.city',
        learn: ['DNS', 'nslookup'],
        check: () =>
          state.command === 'nslookup' &&
          state.reply?.n === 'hospital.city' &&
          state.reply.srv === '10.0.9.66',
        onPass() {
          say(
            'The answer is wrong, and so is the one giving it. The server is also <b>10.0.9.66</b>. Your computer is asking the liar for directions.',
          );
          dez(
            "The city's real DNS server is 10.0.0.53. You can ask it directly: put its address at the end.",
          );
          chip('10.0.0.53');
        },
      },
      {
        goal: 'Ask the real DNS server, 10.0.0.53',
        hint: 'nslookup hospital.city 10.0.0.53',
        check: () =>
          state.command === 'nslookup' &&
          state.reply?.srv === '10.0.0.53' &&
          state.reply.n === 'hospital.city',
        onPass() {
          say('<b>10.0.5.10</b>. The real book is fine. You have just been reading a fake one.');
          tip(
            'On Linux, one small file says which DNS server to trust. Read it: <code>cat /etc/resolv.conf</code>',
          );
          chip('cat /etc/resolv.conf');
        },
      },
      {
        goal: 'See which DNS server your computer trusts',
        hint: 'cat /etc/resolv.conf',
        learn: '/etc/resolv.conf',
        check: () => state.command === 'cat' && state.reply?.f === '/etc/resolv.conf',
        onPass() {
          say(
            'One line. One lie. You could fix it in five seconds. But then the page would be gone, and so would whoever is behind it.',
          );
        },
      },
      { choice: 'one' },
      {
        goal: 'Point your computer back at 10.0.0.53',
        hint: 'echo "nameserver 10.0.0.53" > /etc/resolv.conf',
        check: () => state.world.dns === '10.0.0.53',
        onStart() {
          chip('echo "nameserver 10.0.0.53" > /etc/resolv.conf');
          tip(
            '<code>echo</code> with an arrow writes a line into a file: <code>echo "nameserver 10.0.0.53" > /etc/resolv.conf</code>',
          );
        },
        onPass() {
          say('You push the same line out to every tablet in the city.');
        },
      },
      {
        goal: 'Ping hospital.city one more time',
        hint: 'ping hospital.city',
        learn: 'ping',
        check: () =>
          state.command === 'ping' &&
          state.reply?.t === 'hospital.city' &&
          state.reply.ip === '10.0.5.10',
        onPass() {
          say('10.0.5.10. Right name, right number.');
          noor('The page is back. The ambulances are moving. Go and make your tea.');
          say('You do not make your tea. There is a message on your screen.');
          kes('That was quick. Dez would have taken two hours.');
        },
      },
      { choice: 'two' },
    ],
    choices: {
      one: {
        options: [
          [
            'Fix it now. The ambulances cannot wait.',
            () => {
              state.trust++;
              changeMeter(4);
            },
          ],
          [
            'Write down everything first, then fix it',
            () => {
              state.carry.notes = 1;
              changeMeter(-4);
              say(
                'You copy the address, the time and the page. If this ever gets to a courtroom, somebody will want it.',
              );
            },
          ],
          [
            'Send a message to 10.0.9.66: "Why?"',
            () => {
              state.carry.asked = 1;
              changeMeter(-3);
              say(
                'No reply. But the cursor on the black page stops blinking for a moment, as if somebody has leaned back in a chair.',
              );
            },
          ],
        ],
      },
      two: {
        options: [
          [
            '"A seven-year-old was on one of those pumps."',
            () => {
              state.trust++;
              state.carry.reached = 1;
              finish('reached');
            },
          ],
          [
            '"You were right. It was not safe."',
            () => {
              state.trust++;
              state.carry.reached = 1;
              finish('right');
            },
          ],
          [
            '"We are coming for you."',
            () => {
              state.trust--;
              finish('threat');
            },
          ],
        ],
      },
    },
    endings: {
      reached: [
        'The typing dots',
        'Kes starts to type. Stops. Starts. Stops. "The pumps have batteries," they write at last. "They were supposed to have twelve hours." Then: "They had two?"',
      ],
      right: [
        'Four reports',
        '"I wrote four reports," says Kes. "I have the dates. Nobody reads a report about something that has not happened yet." It is hard to argue with, which is not the same as being right.',
      ],
      threat: [
        'Wrong thing to say',
        'The dots vanish. The line closes. A second later, a new door opens somewhere in your network, and this time nobody waves.',
      ],
    },
    outro() {
      dez(
        'I am finally here. I am parking. Listen: there is still something open on the core server. I can see traffic. Whatever Kes used to get in, it is still there.',
      );
    },
  },
  5: {
    name: 'The open door',
    line: 'One server still has a door open. Decide which ones to close before you switch the firewall on.',
    look: 'blue',
    teach: ['port', 'ss -tln', 'ufw', 'ssh'],
    redo: 'Set different rules',
    world: () => ({
      dns: '10.0.0.53',
      reach: [
        '10.0.0.1',
        '10.0.3.1',
        '10.0.5.1',
        '10.0.4.1',
        '10.0.6.1',
        '10.0.7.10',
        '10.0.5.10',
        '10.0.0.10',
        '10.0.0.53',
      ],
      ssh: { '10.0.0.10': 'core-server' },
      ports: null,
      rules: null,
    }),
    intro() {
      state.nodes = {
        you: 'ok',
        gw: 'ok',
        north: 'ok',
        hosp: 'ok',
        pump: 'ok',
        harbour: 'ok',
        bridge: 'ok',
        power: 'ok',
        core: 'bad',
      };
      say(
        '4:40 a.m. The sky over the harbour is going grey. Dez is standing behind your chair with wet shoes.',
      );
      dez(
        'The core server is 10.0.0.10. Everything in the city passes through it. Get in, and see what is open.',
      );
      chip('ssh', 'ping');
    },
    steps: [
      {
        goal: 'Sign in to the core server',
        hint: 'ssh 10.0.0.10',
        learn: 'ssh',
        check: () => state.command === 'ssh' && state.host === 'core-server',
        onPass() {
          state.world.ports = [22, 23, 443];
          state.world.rules = {};
          tip(
            'A device has thousands of numbered doors, called <b>ports</b>. Each service listens behind its own. <code>ss -tln</code> lists the ones that are open.',
          );
          chip('ss -tln');
        },
      },
      {
        goal: 'List the open ports',
        hint: 'ss -tln',
        learn: ['port', 'ss -tln'],
        check: () => state.command === 'ss' && state.host === 'core-server',
        onPass() {
          say('Three doors.');
          output(
            '22   ssh      how you signed in just now\n23   telnet   an old way to sign in. It sends passwords with no protection\n443  https    the secure web. Hospital charts, traffic lights, everything',
          );
          dez('Telnet? We turned that off nine years ago.');
          say('Somebody turned it back on.');
        },
      },
      { choice: 'one' },
      () => {
        tip(
          'A firewall decides who may knock on which door. Write a rule for each port with <code>ufw allow</code> or <code>ufw deny</code>, for example <code>ufw deny 23</code>. Check them with <code>ufw status</code>.',
        );
        chip('ufw allow', 'ufw deny', 'ufw status');
      },
      {
        goal: 'Write a rule for each port: 22, 23 and 443',
        hint: 'ufw deny 23',
        learn: 'ufw',
        hintText() {
          const m = [22, 23, 443].filter((x) => !state.world.rules[x]);
          return m.length
            ? `Decide on port ${m[0]}. ${m[0] === 23 ? 'It is old and unprotected: <code>ufw deny 23</code>' : m[0] === 22 ? 'It is how you got in, and how you will get back in: <code>ufw allow 22</code>' : 'The hospital needs it: <code>ufw allow 443</code>'}`
            : 'Type <code>ufw status</code>';
        },
        check: () => [22, 23, 443].every((x) => state.world.rules[x]),
        onPass() {
          say(
            'Three rules. None of them do anything yet. A firewall only counts when it is switched on.',
          );
          dez('Read them back first. Everybody forgets one.');
        },
      },
      {
        goal: 'Check your rules, then switch the firewall on',
        hint: 'ufw enable',
        onStart() {
          chip('ufw enable');
          tip(
            '<code>ufw status</code> shows your rules, and you can still change them. <code>ufw enable</code> makes them real.',
          );
        },
        check: () => state.world.fw,
        onPass() {
          const r = state.world.rules,
            a = (x) => r[x] === 'ALLOW';
          finish(!a(443) ? 'dark' : a(23) ? 'open' : !a(22) ? 'out' : 'dawn');
        },
      },
    ],
    choices: {
      one: {
        options: [
          [
            '"Kes left it open to get back in."',
            () => {
              state.trust++;
              dez('Or to show us that nobody was checking. Nobody was checking.');
            },
          ],
          [
            '"Whose job was it to look?"',
            () => {
              dez('Mine. It was mine.');
              say('Nobody says anything for a moment. It is oddly helpful.');
            },
          ],
          [
            'Close it and talk later',
            () => {
              changeMeter(3);
              dez('I like you.');
            },
          ],
        ],
      },
    },
    endings: {
      dawn: [
        'Morning',
        () =>
          `The strange door shuts. The two you need stay open. One last connection drops off the list, and the network is only yours again. ${state.carry.reached ? 'Your screen lights up once more. "I am downstairs," writes Kes. "I brought all four reports. And I would like to see that room." Dez reads it twice, then goes to open the front door.' : 'Kes never writes again. But at 6 a.m., somebody slides four printed reports under the front door. Dez sits on the floor and reads every page.'}`,
      ],
      dark: [
        'Too safe',
        () =>
          'The firewall comes on, and the phone rings straight away. "The charts are gone," says Noor. "Everything is gone." You closed the door the hospital was using. You open it again within a minute. It is a very long minute.',
      ],
      open: [
        'Still open',
        () =>
          'The firewall comes on. The map stays green. You go home, and you sleep. On Thursday, at 2:07 a.m., somebody walks in through port 23.',
      ],
      out: [
        'Locked outside',
        () =>
          'The strange door shuts, and so does yours. The screen freezes. You have locked everybody out, including yourself. Dez laughs for the first time all night, picks up the car keys, and drives across town to plug in a keyboard.',
      ],
    },
    outro() {
      noor(
        'Night shift is ending. There is a girl in room twelve who wants to know who fixed the internet. What do I tell her?',
      );
      say(
        '<b>The end.</b> You started by asking one device if it was there. You just secured a city.',
      );
    },
  },
};
