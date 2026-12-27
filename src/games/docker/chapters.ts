/** The Elephant in the Box: the story. */
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { file } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { box, docker, type Docker } from './engine';
import {
  COMPOSE,
  ELEPHANT,
  elephant,
  HUB,
  NAMES,
  NEW_SONG,
  OLD_SONG,
  online,
  RECIPE,
  SINGING_ELEPHANT,
  START,
} from './story-data';

const tilda = speaker('TILDA', 300);
const otto = speaker('OTTO', 190);

export const glossary: Record<string, string> = {
  image: 'a packed box: a program, and everything that it needs',
  container: 'a box that has been opened and is running',
  'docker images': 'lists the images on this computer',
  'docker run -d': 'makes a container from an image, and starts it in the background',
  'docker ps': 'lists the containers that are running',
  '-p 8080:80': 'cuts a window. Port 8080 outside leads to port 80 inside',
  'docker stop': 'stops a container. It still exists',
  'docker rm': 'throws a container away. With -f, even if it is running',
  Dockerfile: 'the recipe for an image',
  FROM: 'which image you start from',
  'docker build -t': 'makes an image from the recipe, and names it',
  'docker ps -a': 'lists all containers, also the stopped ones',
  CMD: 'what to run when the container starts',
  layer: 'one step of the recipe. If nothing changed, Docker uses the old one',
  'exit code': '0 means that all went well. Anything else is a problem',
  'docker logs': 'shows what a container has printed',
  '-e NAME=value': 'gives the program inside a setting',
  'docker exec': 'runs a command inside a running container',
  rebuild: 'an image never changes by itself. New files need a new build',
  'docker cp': 'copies a file into or out of a container',
  'docker volume create': 'makes a volume',
  volume: 'a place for data that must live longer than its container',
  '-v guestbook:/data': 'plugs a volume into a folder inside',
  'docker tag': 'gives an image another name',
  registry: 'a library of images online, like Docker Hub',
  'docker push': 'sends an image to the registry',
  'compose.yaml': 'describes several containers in one file',
  'docker compose up -d': 'starts everything in that file',
  'docker compose down': 'stops and removes it all. Volumes stay',
};

const mine = (text: string) => file(text, 'you');
const world = (): Docker => state.docker;
const image = (name: string) => world().images[name];
const isDocker = (a: any, word: string) => a.ok && a.name === 'docker' && a.args[0] === word;
const code = (text: string) => `<code>${text}</code>`;

const start = (changes: Partial<Docker> = {}): Docker => ({
  images: { ...online() },
  containers: [],
  volumes: {},
  online: online(),
  cache: [],
  made: 0,
  ...changes,
});

const SCRIPT = (text: string, song: string) => ({
  Dockerfile: `${RECIPE}\n${START}`,
  'requirements.txt': 'tinfoil-trunk==2.1',
  'elephant.py': text,
  'songs.txt': song,
});
const files = (list: Record<string, string>) =>
  Object.fromEntries(Object.entries(list).map(([name, text]) => [name, mine(text)]));
/** Starts chapters 3 to 5 with containers that are already there. */
const setUp = (list: string[]) => {
  for (const line of list) docker(line.split(' ').slice(1));
};

const WINDOW = `docker run -d --name tickets -p 8080:80 ${HUB}/tickets`;
const HARROW = 'docker run -d --name pudding -e TOWN=Harrow elephant';
const BOOK = `docker run -d --name book -v guestbook:/data ${HUB}/book`;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'A box with no window',
    line: 'A new town, a borrowed computer, and a circus whose programs only ever worked on one laptop.',
    look: 'tent',
    room: 'booth',
    teach: [
      'image',
      'container',
      'docker run -d',
      'docker ps',
      '-p 8080:80',
      'docker stop',
      'docker rm',
    ],
    cwd: ['circus'],
    know: ['docker images'],
    files: () => ({}),
    setup: () => ({ docker: start() }),
    intro() {
      say(
        'Circus Pomme has nine people, two trucks, and one elephant. The elephant is made of tin. His name is Pudding.',
        'For thirty years, a woman called Marguerite made everything work. The lights, the tickets, the elephant. It all ran on her laptop. In the spring she retired, to live by the sea, and the laptop went with her.',
      );
      tilda(
        'Every town lends us a computer. Every town, it is a different one. And every town, nothing works.',
      );
      otto('It works on <i>her</i> machine.');
      say(
        'This town is called Brill, and you are the new Marguerite. You have been here for two hours. She left you a note, on the back of a poster: <b>"Do not carry the computer. Carry the box."</b>',
      );
      tip(
        `The box is called an <b>image</b>. It holds a program, and everything that the program needs. The tool is called Docker. See which images she left you: ${code('docker images')}`,
      );
    },
    steps: [
      {
        goal: 'See which images you have',
        hint: 'docker images',
        learn: ['image', 'docker images'],
        check: (a) => a.ok && a.text.includes(`${HUB}/tickets`),
        onPass() {
          say('Two. One for the ticket window, and one for the guest book. No elephant.');
          tilda("The elephant is tomorrow's problem. I need to sell tickets by six.");
          tip(
            `When you open an image, you get a running copy of it, called a <b>container</b>. ${code('-d')} keeps it in the background, and ${code('--name')} is what you will call it: ${code(`docker run -d --name tickets ${HUB}/tickets`)}`,
          );
          chip('docker run -d', '--name tickets', `${HUB}/tickets`);
        },
      },
      {
        goal: 'Start the ticket window, and call it "tickets"',
        hint: `docker run -d --name tickets ${HUB}/tickets`,
        learn: ['container', 'docker run -d'],
        check(a) {
          const running = world().containers.find((c) => c.running && c.image.includes('tickets'));
          if (box('tickets')?.running) return true;
          return running && a.ok
            ? `It runs, but Docker gave it a name of its own: <b>${running.name}</b>. Remove it with ${code(`docker rm -f ${running.name}`)}, and use ${code('--name tickets')}.`
            : false;
        },
        onPass() {
          say(
            'It answers with one long number, and that is all. You installed nothing. It took one second.',
          );
          tip(`Is it really running? ${code('docker ps')}`);
          chip('docker ps');
        },
      },
      {
        goal: 'See what is running',
        hint: 'docker ps',
        learn: 'docker ps',
        check: (a) => isDocker(a, 'ps') && a.text.includes('tickets'),
        onPass() {
          if (box('tickets')!.port.includes('->')) {
            say('<b>Up</b>. And you have already given it a window, on port 8080.');
            return;
          }
          say(
            '<b>Up</b>. It is running. You wave to Otto, who opens the ticket page on his phone.',
          );
          otto('Nothing. It says there is nobody there.');
        },
      },
      { choice: 'window' },
      {
        goal: 'Stop the container, and remove it',
        hint: '',
        hintText: () =>
          box('tickets')?.running
            ? `First stop it: ${code('docker stop tickets')}`
            : `It has stopped. Now remove it: ${code('docker rm tickets')}`,
        learn: ['docker stop', 'docker rm'],
        onStart() {
          tip(
            `A container is closed on every side. You have to ask for a window when you <b>make</b> it. So throw this one away. That is normal, and the image stays: ${code('docker stop tickets')} and then ${code('docker rm tickets')}`,
          );
          chip('docker stop', 'docker rm', 'tickets');
        },
        check(a) {
          if (!box('tickets')) return true;
          return isDocker(a, 'stop')
            ? `It has stopped, but it still exists, and it still has the name. Remove it: ${code('docker rm tickets')}`
            : false;
        },
        onPass() {
          say('Gone. In the old days, a thing like this would have taken Marguerite an afternoon.');
          tip(
            `Now with a window. ${code('-p 8080:80')} means: whoever knocks on 8080 outside gets to 80 inside. ${code(WINDOW)}`,
          );
          chip('-p 8080:80');
        },
      },
      {
        goal: 'Start "tickets" again, with port 8080 outside leading to port 80 inside',
        hint: WINDOW,
        learn: '-p 8080:80',
        check(a) {
          const c = box('tickets');
          if (c?.running && c.port.includes(':8080->80/')) return true;
          return isDocker(a, 'run') && c
            ? `The window is not in the right place. It should be ${code('-p 8080:80')}, and before the name of the image. Remove this one with ${code('docker rm -f tickets')} and try again.`
            : false;
        },
        onPass() {
          otto('Oh! There we are! Two adults, please.');
          tilda('You work here, Otto.');
          say('By ten to six, there is a line in front of the tent.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      window: {
        options: [
          [
            '"It must have crashed."',
            () => {
              changeMeter(-3);
              say('You look again. <b>Up</b>. Whatever is wrong, it is not that.');
            },
          ],
          [
            '"It is running, but nobody can get in."',
            () => {
              state.trust++;
              say(
                'You look at the PORTS column. It says <b>80/tcp</b>, and nothing about the outside. It is a ticket booth with no window.',
              );
            },
          ],
          [
            '"Try it on another phone."',
            () => {
              changeMeter(-2);
              say('Otto collects four phones. All four of them say that there is nobody there.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Watch the show from behind the curtain',
            () => {
              state.trust++;
              finish('curtain');
            },
          ],
          ['Write to Marguerite that it works', () => finish('letter')],
          ['Go and look at the elephant', () => finish('tin')],
        ],
      },
    },
    endings: {
      curtain: [
        'From behind',
        'From here you can see everything that the audience cannot. The rope that is really tied to a chair. Tilda, counting under her breath. It is a whole circus that looks easy, because somebody packed it well.',
      ],
      letter: [
        'A postcard',
        '"The tickets work," you write. "I am not sure why." Four days later there is a postcard with a lighthouse on it. "Good," she writes. "Next, be sure why."',
      ],
      tin: [
        'Number ten',
        'He stands in the second truck, under a blanket. Somebody has painted flowers around the dents. His eyes are two old headlights, and they are dark. "Hello, Pudding," you say. You feel silly. You also feel that he should have answered.',
      ],
    },
    outro: () =>
      say('The show has no elephant in it. A boy in the front row asks for his money back.'),
  },

  2: {
    name: 'The recipe',
    line: 'There is no box for the elephant. There is only a recipe, and the last line is missing.',
    look: 'tent',
    room: 'recipe',
    teach: ['Dockerfile', 'FROM', 'docker build -t', 'docker ps -a', 'CMD', 'layer'],
    cwd: ['elephant'],
    know: ['ls', 'cat'],
    files: () => files({ ...SCRIPT(ELEPHANT, OLD_SONG), Dockerfile: RECIPE }),
    setup: () => ({ docker: start() }),
    intro() {
      say(
        'In the pocket of the elephant blanket, you find a memory stick. On it is one folder. She did not leave you a box, but she did leave you what goes into it.',
      );
      tip(`See what she left you: ${code('ls')}. Then read the recipe: ${code('cat Dockerfile')}`);
      state.seen.push('Dockerfile');
    },
    steps: [
      {
        goal: 'Read the file called Dockerfile',
        hint: 'cat Dockerfile',
        learn: ['Dockerfile', 'FROM'],
        check: (a) => a.ok && a.read.includes('Dockerfile'),
        onPass() {
          say(
            'It is a recipe, and you can read it from top to bottom. Start <b>FROM</b> a box that already has Python in it. Make a folder. Copy the list of parts. <b>RUN</b> the command that fetches them. Copy everything else.',
          );
          tip(
            `Bake it. ${code('-t')} gives the image a name, and the dot at the end means "the files are in this folder": ${code('docker build -t elephant .')}`,
          );
          chip('docker build -t elephant .');
        },
      },
      {
        goal: 'Build an image called "elephant"',
        hint: 'docker build -t elephant .',
        learn: 'docker build -t',
        check: () => !!image('elephant:latest'),
        onPass() {
          say('Five steps, one after another. And there it is, an elephant in a box.');
          tip(`Wake him up: ${code('docker run -d --name pudding elephant')}`);
          chip('docker run -d', '--name pudding', 'elephant');
        },
      },
      {
        goal: 'Start a container called "pudding" from it',
        hint: 'docker run -d --name pudding elephant',
        check: () => !!box('pudding'),
        onPass() {
          say('A long number. You run to the truck. The headlights are dark.');
          tip(
            `${code('docker ps')} shows only what is running. Add ${code('-a')} for <b>all</b>, and you also see what has stopped: ${code('docker ps -a')}`,
          );
          chip('docker ps', 'docker ps -a');
        },
      },
      {
        goal: 'List all containers, also the ones that have stopped',
        hint: 'docker ps -a',
        learn: 'docker ps -a',
        check: (a) => isDocker(a, 'ps') && /pudding\s+Exited/.test(a.text),
        onPass: () =>
          say(
            '<b>Exited (0)</b>. He started, he was finished, and he stopped. Zero means that nothing went wrong. He just had nothing to do.',
          ),
      },
      { choice: 'why' },
      {
        goal: `Add the missing last line to the Dockerfile: CMD ["python", "elephant.py"]`,
        hint: `echo '${START}' >> Dockerfile`,
        learn: 'CMD',
        onStart() {
          tip(
            `<b>CMD</b> says what to run when the box is opened. Add it at the end. Two arrows add a line, and one arrow would replace the whole file: ${code(`echo '${START}' >> Dockerfile`)}`,
          );
          chip(`echo '${START}'`, '>> Dockerfile');
        },
        check(a) {
          const recipe = state.root.d.elephant.d.Dockerfile;
          const lines = recipe.t.trim().split('\n');
          const good = /^CMD (\["python3?", ?"elephant\.py"\]|python3? elephant\.py)$/i;
          if (recipe.t.startsWith(RECIPE) && good.test(lines.at(-1)) && lines.length === 6)
            return true;
          if (recipe.t === RECIPE) return false;
          recipe.t = RECIPE;
          return a.raw.includes('>>')
            ? `That line is not quite right, so you take it out again. Mind the <b>single</b> quotes around all of it, and the double quotes inside: ${code(`echo '${START}' >> Dockerfile`)}`
            : 'One arrow replaced the whole recipe with that line. You put it back as it was. Use two arrows: <code>>></code>';
        },
        onPass() {
          say(
            'Six lines. You read them once more, slowly, as if she were looking over your shoulder.',
          );
          tip(
            `Changing the recipe does not change the cake that you already baked. Build it again, and look at what it says: ${code('docker build -t elephant .')}`,
          );
        },
      },
      {
        goal: 'Build the image again',
        hint: 'docker build -t elephant .',
        learn: 'layer',
        check: () => image('elephant:latest').command.length > 1,
        onPass() {
          say('It is much faster this time. Most of the lines say <b>CACHED</b>.');
          tip(
            'Every step makes a <b>layer</b>. If a step and its files are the same as last time, Docker takes the old layer from the shelf. That is why the recipe fetches the parts first, and copies the rest later. The slow step is almost never done twice.',
          );
          tip(
            `The old container is still in the way. Remove it, and start a new one: ${code('docker rm pudding')} and ${code('docker run -d --name pudding elephant')}`,
          );
          chip('docker rm pudding');
        },
      },
      {
        goal: 'Replace the old "pudding" with a new one',
        hint: '',
        hintText: () =>
          box('pudding')
            ? `Remove the old one: ${code('docker rm pudding')}`
            : `Now start the new one: ${code('docker run -d --name pudding elephant')}`,
        check(a) {
          if (box('pudding')?.running) return true;
          return isDocker(a, 'start')
            ? `That started the <b>old</b> container again, and it was made from the old image. Remove it: ${code('docker rm pudding')}`
            : false;
        },
        onPass() {
          say(
            'There is a sound from the second truck. It is like a kettle, and a trumpet, and a door. Two headlights come on in the dark.',
          );
          tilda('Oh, <i>there</i> you are.');
          say('She is not talking to you.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      why: {
        options: [
          [
            '"The elephant is broken."',
            () => {
              changeMeter(-3);
              otto('Shh. He can hear you.');
            },
          ],
          [
            '"Nobody told him what to do."',
            () => {
              state.trust++;
              say(
                'The box has Python in it, and it has his program in it. But nowhere does it say: when you open this, run that.',
              );
            },
          ],
          [
            '"Start him again, faster."',
            () => {
              changeMeter(-3);
              say('You start him again. He stops again. It is very fast.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Let him walk around the field',
            () => {
              state.trust++;
              finish('field');
            },
          ],
          ['Explain the recipe to Otto', () => finish('otto')],
          [
            'Look for the boy from the front row',
            () => {
              state.trust++;
              finish('boy');
            },
          ],
        ],
      },
    },
    endings: {
      field: [
        'Tracks',
        'He goes around the field once, very slowly, and squeaks on every fourth step. In the morning there is a circle in the wet grass, too round for anything that is alive. Nobody in the town ever finds out what made it.',
      ],
      otto: [
        'Soup',
        '"So it is like soup in a can," says Otto. It is quite like soup in a can. "And you do not need to know how to cook." No. "But somebody did." Yes, you say. Somebody did.',
      ],
      boy: [
        'Front row',
        'He lives behind the bakery. You ask his mother if he can come out for five minutes. He looks at the elephant, and the elephant looks at him. "He is not real," says the boy. Then, after some time, "Can I hold his ear?"',
      ],
    },
    outro: () =>
      say('The next town is called Harrow. It lends you a computer that is older than you are.'),
  },

  3: {
    name: 'What Pudding said',
    line: 'The elephant stops as soon as he starts. For once, he tells you why.',
    look: 'tent',
    room: 'ring',
    teach: ['exit code', 'docker logs', '-e NAME=value', 'docker exec', 'rebuild'],
    cwd: ['elephant'],
    know: ['ls', 'cat', 'docker ps -a'],
    files: () => files(SCRIPT(SINGING_ELEPHANT, `${NEW_SONG}\n${OLD_SONG}`)),
    setup: () => ({ docker: start({ made: 20 }) }),
    intro() {
      const old = SCRIPT(SINGING_ELEPHANT, `${OLD_SONG}\nThe Sleepy Trombone`);
      world().images['elephant:latest'] = elephant(old);
      setUp(['docker run -d --name pudding elephant']);
      say(
        'Marguerite has mailed you a new version of the elephant. He can greet the town now, by name, and then he plays a song. Otto built the box himself, and he is very proud of it.',
      );
      otto('I did everything the way you did it! And now he does nothing!');
      tip(
        `It is an old computer, but Docker does not mind. Look at all the containers: ${code('docker ps -a')}`,
      );
    },
    steps: [
      {
        goal: 'See if Pudding is running',
        hint: 'docker ps -a',
        learn: 'exit code',
        check(a) {
          if (!isDocker(a, 'ps')) return false;
          return /pudding/.test(a.text)
            ? true
            : `Nothing is running, so the list is empty. Add ${code('-a')} to see what has stopped.`;
        },
        onPass() {
          say(
            '<b>Exited (1)</b>. Last time it was a zero, and zero is fine. Any other number means that something went wrong.',
          );
          tip(
            `He is in a closed box, so you did not hear what he said. But Docker writes it all down: ${code('docker logs pudding')}`,
          );
          chip('docker logs', 'pudding');
        },
      },
      {
        goal: 'Read what Pudding said before he stopped',
        hint: 'docker logs pudding',
        learn: 'docker logs',
        check: (a) => a.ok && /KeyError/.test(a.text),
        onPass: () =>
          say(
            "Read it from the bottom. <b>KeyError: 'TOWN'</b>. One line above that is the place where it happened. He was looking for something called TOWN, and it was not there.",
          ),
      },
      { choice: 'town' },
      {
        goal: 'Start a new "pudding", and tell him that TOWN is Harrow',
        hint: '',
        hintText: () =>
          box('pudding')
            ? `Remove the old one first: ${code('docker rm -f pudding')}`
            : `Then give him the setting with ${code('-e')}: ${code(HARROW)}`,
        learn: '-e NAME=value',
        onStart() {
          tip(
            `Settings that change from town to town do not go into the box. You hand them over when you open it, with ${code('-e')}: ${code('docker rm pudding')} and ${code(HARROW)}`,
          );
          chip(
            'docker rm pudding',
            'docker run -d',
            '--name pudding',
            '-e TOWN=Harrow',
            'elephant',
          );
        },
        check(a) {
          const c = box('pudding');
          if (c?.running && c.env.TOWN === 'Harrow') return true;
          if (c?.running) {
            changeMeter(-2);
            return `"Good evening, ${c.env.TOWN}!" says Pudding. Forty people from Harrow look at each other. Remove him with ${code('docker rm -f pudding')}, and try it with <b>Harrow</b>.`;
          }
          return isDocker(a, 'run') || isDocker(a, 'start')
            ? `He stopped again. Check with ${code('docker logs pudding')}. The setting is called TOWN, in capital letters, and it goes before the name of the image.`
            : false;
        },
        onPass() {
          say(
            '"Good evening, HARROW," says the elephant, and forty people cheer. Then he begins to play.',
            `It is the <b>${OLD_SONG}</b>. All nine minutes of it.`,
          );
          tilda('I asked for the <i>polka</i>.');
          otto('I changed it! I put the polka at the top of <b>songs.txt</b>! Look!');
          chip('songs.txt');
        },
      },
      {
        goal: 'Read the songs.txt that is inside the container',
        hint: 'docker exec pudding cat songs.txt',
        learn: 'docker exec',
        onStart() {
          tip(
            `Otto is right. The file on this computer has the polka on top. But which file does <b>Pudding</b> have? ${code('docker exec')} runs a command inside the box: ${code('docker exec pudding cat songs.txt')}`,
          );
          chip('docker exec', 'cat songs.txt');
        },
        check(a) {
          if (isDocker(a, 'exec') && a.text.startsWith(OLD_SONG)) return true;
          return a.ok && a.read.includes('songs.txt')
            ? `That is the file out here, and it is fine. Now the one in the box: ${code('docker exec pudding cat songs.txt')}`
            : false;
        },
        onPass: () => say('There are two files with the same name. And they are not the same.'),
      },
      { choice: 'two' },
      {
        goal: 'Build the image again, and replace Pudding with a new one',
        hint: '',
        hintText() {
          if (!image('elephant:latest').files['/app/songs.txt'].startsWith(NEW_SONG))
            return `First the image: ${code('docker build -t elephant .')}`;
          return box('pudding')
            ? `Now remove the old container: ${code('docker rm -f pudding')}`
            : `And start a new one, with the town: ${code(HARROW)}`;
        },
        learn: 'rebuild',
        onStart() {
          tip(
            `An image is like a photograph. It shows how the files were at the moment that you built it. New files need a new build, and then a new container: ${code('docker build -t elephant .')}, ${code('docker rm -f pudding')}, and then start him the way you did before.`,
          );
          chip('docker build -t elephant .', 'docker rm -f pudding');
        },
        check(a) {
          const c = box('pudding');
          const isNew = c?.files['/app/songs.txt']?.startsWith(NEW_SONG);
          if (isNew && c!.running && c!.env.TOWN === 'Harrow') return true;
          if (isNew)
            return `The song is right, but he needs his town again: ${code('-e TOWN=Harrow')}. Remove this one first.`;
          if (isDocker(a, 'build'))
            return 'The new image has the polka in it. But the elephant in the ring was made from the old one. Replace him.';
          if (isDocker(a, 'run') && c)
            return `He still has the old songs, because the image is still the old one. Build it first: ${code('docker build -t elephant .')}`;
          return false;
        },
        onPass() {
          say(
            `"Good evening, HARROW," he says, once more, as if nothing had happened. And then the <b>${NEW_SONG}</b>. It is loud, it is not very good, and somebody's grandfather gets up and dances.`,
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      town: {
        options: [
          [
            'Write "Harrow" into elephant.py',
            () => {
              changeMeter(-2);
              tilda('And in the next town? And the one after that?');
              say('She has a point. The same box should work in every town.');
            },
          ],
          [
            '"He needs to be told where he is."',
            () => {
              state.trust++;
              otto('Do we not all.');
            },
          ],
          [
            'Ask Marguerite',
            () => {
              changeMeter(-2);
              say('She answers in four words. "What does it say?" You read it again. Ah.');
            },
          ],
        ],
      },
      two: {
        options: [
          [
            '"Otto changed it after he built the box."',
            () => {
              state.trust++;
              otto('Is that not allowed?');
              say('It is allowed. It just does not do anything.');
            },
          ],
          [
            'Change the file inside the box',
            () => {
              changeMeter(-2);
              say(
                'You could. It would work until tomorrow, when somebody opens a new box, and it plays the funeral march again.',
              );
            },
          ],
          [
            '"The computer is too old."',
            () => {
              changeMeter(-3);
              say(
                'It is not the computer. That is the whole point of the box. It is never the computer.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Dance',
            () => {
              state.trust++;
              finish('dance');
            },
          ],
          ['Keep the funeral march for closing time', () => finish('march')],
          [
            'Write down "logs first"',
            () => {
              state.trust++;
              finish('note');
            },
          ],
        ],
      },
    },
    endings: {
      dance: [
        'The Harrow Polka',
        'You are not good at it, and neither is anybody else. At some point you are dancing with the elephant. He weighs four hundred kilos, and he is very light on his feet, and he never once looks at them.',
      ],
      march: [
        'Closing time',
        'From then on, he plays it every night at eleven, when it is time to go home. People stand up at the first notes, and take off their hats, and leave. It is the most polite thing that has ever happened at a circus.',
      ],
      note: [
        'Two words',
        'You write it on your hand. In the morning it has printed itself onto your cheek, the wrong way around. For the rest of the day, everybody who talks to you reads "tsrif sgol", and nods.',
      ],
    },
    outro: () =>
      say('Before you leave Harrow, Otto wants to do some cleaning. You find him just in time.'),
  },

  4: {
    name: 'The guest book',
    line: 'Every name since the spring is inside one container. And Otto would like to tidy up.',
    look: 'tent',
    room: 'book',
    teach: ['docker cp', 'docker volume create', 'volume', '-v guestbook:/data'],
    cwd: ['circus'],
    know: ['ls', 'cat', 'docker ps', 'docker exec'],
    files: () => ({}),
    setup: () => ({ docker: start({ made: 40 }), saved: '' }),
    intro() {
      setUp([`docker run -d --name book ${HUB}/book`]);
      const book = box('book')!;
      book.files['/data/names.txt'] = NAMES;
      state.first = book.id;
      otto(
        'There is a new version of the guest book. So I will just throw away the old one, and...',
      );
      say(
        'He has already typed it. <b>docker rm -f book</b>. His finger is above the Enter key. You have never crossed a tent so fast.',
      );
      tip(
        `The guest book runs on a small laptop by the exit, the only computer that the circus owns. Read it, before anybody presses anything: ${code('docker exec book cat /data/names.txt')}`,
      );
      chip('docker exec book cat /data/names.txt');
    },
    steps: [
      {
        goal: 'Read /data/names.txt inside the container "book"',
        hint: 'docker exec book cat /data/names.txt',
        check: (a) => a.ok && a.text.includes('Marguerite'),
        onPass: () =>
          say(
            'Two hundred and twelve people, and these are the first five. The very first one is from the day that she left.',
          ),
      },
      { choice: 'where' },
      {
        goal: 'Copy names.txt out of the container, into this folder',
        hint: 'docker cp book:/data/names.txt .',
        learn: 'docker cp',
        onStart() {
          tip(
            `Everything that a container writes stays <b>inside</b> it. When it is removed, all of that is gone. So first, a copy. The container and the path, and then a dot for "here": ${code('docker cp book:/data/names.txt .')}`,
          );
          chip('docker cp', 'book:/data/names.txt', '.');
        },
        check: () => !!state.saved,
        onPass() {
          say('Now there are two of them. Otto takes his finger off the key.');
          tip(
            `Next, give the names a home of their own. A <b>volume</b> is a drawer that belongs to Docker, not to any box: ${code('docker volume create guestbook')}`,
          );
          chip('docker volume create guestbook');
        },
      },
      {
        goal: 'Make a volume called "guestbook"',
        hint: 'docker volume create guestbook',
        learn: ['docker volume create', 'volume'],
        check: () => !!world().volumes.guestbook,
        onPass() {
          tip(
            `Now the old container may go. The new one gets the drawer, with ${code('-v')}. The volume first, and then the folder where the program will find it: ${code('docker rm -f book')} and ${code(BOOK)}`,
          );
          chip(
            'docker rm -f book',
            'docker run -d --name book',
            '-v guestbook:/data',
            `${HUB}/book`,
          );
        },
      },
      {
        goal: 'Replace "book" with a new one that has the volume at /data',
        hint: '',
        hintText: () =>
          box('book')
            ? `Remove the old one: ${code('docker rm -f book')}`
            : `And start the new one, with the volume: ${code(BOOK)}`,
        learn: '-v guestbook:/data',
        check(a) {
          const c = box('book');
          if (c?.running && c.mounts['/data'] === 'guestbook') return true;
          return isDocker(a, 'run') && c
            ? `This one does not have the volume at <b>/data</b>. Remove it, and add ${code('-v guestbook:/data')} before the name of the image.`
            : false;
        },
        onPass() {
          say('The new guest book is very pretty. It is also very empty.');
          tip(
            `Put the names back, with ${code('docker cp')} the other way around: ${code(`docker cp ${state.saved} book:/data/names.txt`)}`,
          );
          chip(state.saved, 'book:/data/names.txt');
        },
      },
      {
        goal: 'Copy names.txt back into the container, to /data/names.txt',
        hint: '',
        hintText: () =>
          `From here, to there: ${code(`docker cp ${state.saved} book:/data/names.txt`)}`,
        check: () => /Marguerite/.test(world().volumes.guestbook['names.txt'] || ''),
        onPass() {
          state.second = box('book')?.id;
          say('Two hundred and twelve people walk back in.');
          otto('And if I had pressed Enter <i>now</i>?');
        },
      },
      { choice: 'try' },
      {
        goal: 'Remove "book", start it again with the volume, and read the names',
        hint: '',
        hintText() {
          const c = box('book');
          if (c?.id === state.second) return `Go on. Remove it: ${code('docker rm -f book')}`;
          return c
            ? `And now look: ${code('docker exec book cat /data/names.txt')}`
            : `Start a new one: ${code(BOOK)}`;
        },
        check(a) {
          const c = box('book');
          if (
            c &&
            c.id !== state.second &&
            a.ok &&
            isDocker(a, 'exec') &&
            a.text.includes('Marguerite')
          )
            return true;
          if (isDocker(a, 'run') && c && !c.mounts['/data'])
            return `You forgot the volume, so this one is empty. The names are safe in their drawer. Remove it, and add ${code('-v guestbook:/data')}.`;
          return false;
        },
        onPass() {
          say(
            'A different container, with a different number. And the same names, in the same order. Nobody had to save anybody.',
          );
          otto('So I <i>can</i> tidy up.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      where: {
        options: [
          [
            '"Is that written down anywhere else?"',
            () => {
              state.trust++;
              otto('Where else? It is <i>in</i> the guest book.');
            },
          ],
          [
            '"It will still be in the image."',
            () => {
              changeMeter(-3);
              say(
                'You think about it. The image is what was packed in the spring, before anybody came. It has never met these people.',
              );
            },
          ],
          [
            '"Let us just never update it."',
            () => {
              changeMeter(-2);
              tilda('That is what the last circus said about the ropes.');
            },
          ],
        ],
      },
      try: {
        options: [
          [
            '"Let us find out."',
            () => {
              state.trust++;
              otto('I do not like this. I do not like this at all.');
            },
          ],
          [
            '"Trust me."',
            () => {
              changeMeter(-1);
              tilda('No. Show me.');
            },
          ],
          [
            'Let Otto press the key',
            () => {
              state.trust++;
              say(
                'He closes his eyes to do it. So you type it for him, slowly, and read it out loud.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Mail a copy of the names to Marguerite',
            () => {
              state.trust++;
              state.carry.mailed = 1;
              finish('mail');
            },
          ],
          [
            'Write your own name in it',
            () => {
              state.trust++;
              finish('name');
            },
          ],
          ['Help Otto tidy up', () => finish('tidy')],
        ],
      },
    },
    endings: {
      mail: [
        'Two hundred and twelve',
        'You send it to her as one long letter, with every name on its own line. She does not answer for a week. Then a card comes. "I remember the one with the hat," it says. That is all it says. Nobody has mentioned a hat.',
      ],
      name: [
        'Two hundred and thirteen',
        'You write your name, and then you do not know what to put after it. Everybody else has something. "My first circus." "I liked the elephant." In the end you write "I work here", and you look at it for quite a long time.',
      ],
      tidy: [
        'A very tidy tent',
        'You find eleven stopped containers, all of them called something like "test". Behind the last one is Otto\'s other shoe. He has been looking for it since Brill. It has nothing to do with Docker, but he gives Docker all of the credit.',
      ],
    },
    outro: () =>
      say(
        'The last town of the year is Saltmouth. It is by the sea. To get there, both trucks have to go on a very small ferry.',
      ),
  },

  5: {
    name: 'The small ferry',
    line: 'The computer goes into the water. The show is in four hours.',
    look: 'tent',
    room: 'ferry',
    redo: 'Do something else with the last night',
    teach: [
      'docker tag',
      'registry',
      'docker push',
      'compose.yaml',
      'docker compose up -d',
      'docker compose down',
    ],
    cwd: ['circus'],
    know: ['docker images', 'cat', 'ls'],
    files: () => ({ 'compose.yaml': file(COMPOSE, 'marguerite') }),
    setup: () => ({ docker: start({ made: 60 }), sunk: false }),
    intro() {
      world().images['elephant:latest'] = elephant(
        SCRIPT(SINGING_ELEPHANT, `${NEW_SONG}\n${OLD_SONG}`),
      );
      say(
        'By now, everything runs on the little laptop from the exit. You are waiting for the ferry, and it is raining a little. There is exactly one good bar of signal, if you hold the laptop above your head.',
      );
      tilda('So where <i>is</i> the elephant? If you had to point.');
      say(
        "You point at the laptop. The image is there, and only there. The other two came from the circus's page on Docker Hub, but nobody ever put the elephant on it.",
      );
      tip(
        `A place like that is called a <b>registry</b>. To send an image there, its name has to begin with the name of your page. Give it a second name, with a version at the end: ${code(`docker tag elephant ${HUB}/elephant:1.0`)}`,
      );
      chip('docker tag elephant', `${HUB}/elephant:1.0`);
    },
    steps: [
      {
        goal: `Give the elephant the name ${HUB}/elephant:1.0`,
        hint: `docker tag elephant ${HUB}/elephant:1.0`,
        learn: ['docker tag', 'registry'],
        check(a) {
          if (image(`${HUB}/elephant:1.0`)) return true;
          return isDocker(a, 'tag')
            ? `Nearly. The whole name is ${code(`${HUB}/elephant:1.0`)}`
            : false;
        },
        onPass() {
          tip(`Now send it: ${code(`docker push ${HUB}/elephant:1.0`)}`);
          chip('docker push');
        },
      },
      {
        goal: 'Push it to the registry',
        hint: `docker push ${HUB}/elephant:1.0`,
        learn: 'docker push',
        check: () => !!world().online[`${HUB}/elephant:1.0`],
        onPass() {
          say(
            'It takes a long time. You stand on a box, in the rain, with a laptop over your head, holding an elephant up to the sky. And then it says that it is done.',
            'You put the laptop on the front seat of the first truck. The ferry comes. The first truck rolls on.',
          );
          otto('Is the brake...');
          say(
            'It is not. It is quite slow, really. The truck rolls on at one end of the ferry, and off at the other. Nobody is in it. There is a sound like a very large plate.',
          );
          state.sunk = true;
          world().images = {};
          world().cache = [];
        },
      },
      { choice: 'water' },
      {
        goal: 'See which images the new computer has',
        hint: 'docker images',
        onStart() {
          say(
            'The library in Saltmouth lends you a computer. It has a sticker of a dolphin on it. You have never seen it before. It has Docker, and it has the one file that you keep in Git.',
          );
          tip(`Is there anything on it? ${code('docker images')}`);
        },
        check: (a) => a.ok && a.name === 'docker' && /REPOSITORY/.test(a.text),
        onPass() {
          say('An empty list. No tickets, no guest book, no elephant. Three hours left.');
          tip(
            `Read the file: ${code('cat compose.yaml')}. Marguerite wrote it before she left, for the day that something like this would happen.`,
          );
          chip('compose.yaml');
        },
      },
      {
        goal: 'Read compose.yaml',
        hint: 'cat compose.yaml',
        learn: 'compose.yaml',
        check: (a) => a.ok && a.read.includes('compose.yaml'),
        onPass() {
          say(
            'You know all of it. The ticket window with its <b>port</b>. The elephant and his <b>town</b>. The guest book and its <b>volume</b>. Everything that you have typed by hand all summer is in here, in fifteen lines.',
          );
          tip(
            `<b>Compose</b> reads that file and does it all, in one go. If an image is missing, it fetches it: ${code('docker compose up -d')}`,
          );
          chip('docker compose up -d');
        },
      },
      {
        goal: 'Start the whole circus',
        hint: 'docker compose up -d',
        learn: 'docker compose up -d',
        check: () => world().containers.filter((c) => c.project && c.running).length === 3,
        onPass() {
          say(
            "Three pulled. Three started. It took less time than it takes to put on a clown's shoe, and you know that, because Otto was putting on a shoe.",
            'From the second truck comes a sound like a kettle, and a trumpet, and a door.',
          );
          tilda("It is <i>four o'clock</i>. What do we do with the other three hours?");
        },
      },
      { choice: 'names' },
      () => {
        output('Good evening, Saltmouth!\nNow playing: ' + NEW_SONG);
        say(
          'The tent is full. In the second row there is a woman in a green coat, who does not look at the acrobats at all. She looks at the elephant. She looks at the way he lifts his left foot. When he squeaks, on the fourth step, she laughs out loud, and nobody around her knows why.',
        );
        tilda('That is her.');
        tip(
          `It is late, and it was the last show of the year. Put everything away: ${code('docker compose down')}`,
        );
        chip('docker compose down');
      },
      {
        goal: 'Stop the circus, and put it all away',
        hint: 'docker compose down',
        learn: 'docker compose down',
        check: () => !world().containers.some((c) => c.project),
        onPass: () =>
          say(
            'Three containers, stopped and removed. The names stay, in their volume. The headlights go out, one after the other. You are not worried. You know exactly where he is.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      water: {
        options: [
          [
            '"The elephant!"',
            () => {
              state.trust++;
              say(
                'The elephant is behind you, in the second truck, under his blanket. What is in the water is the laptop. For one second, you had forgotten that he was in two places.',
              );
            },
          ],
          [
            'Jump in after it',
            () => {
              changeMeter(-5);
              say(
                'It is October. You are in the water for four seconds. You learn nothing about Docker.',
              );
            },
          ],
          [
            '"Is everybody all right?"',
            () => {
              state.trust++;
              changeMeter(2);
              tilda('Nine people. I have counted twice. Good. Now, what have we lost?');
            },
          ],
        ],
      },
      names: {
        options: [
          [
            'Look at the guest book',
            () => {
              state.trust++;
              say(
                'It is running, and it is empty. The volume was on the laptop. A volume lives longer than a container. It does not live longer than the <b>computer</b>.',
                state.carry.mailed
                  ? "But you mailed the names to Marguerite. There is a copy, two streets from here, on somebody's kitchen table."
                  : 'Otto takes out his phone. He has photographed every page since the spring. "I like to see who wrote about me," he says.',
              );
            },
          ],
          [
            'Eat something',
            () => {
              changeMeter(6);
              say(
                'You sit on the harbor wall with a bag of chips. You had not noticed that you were shaking.',
              );
            },
          ],
          [
            'Check everything again',
            () => {
              changeMeter(1);
              say('Everything is up. You check it three more times. It is still up.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Introduce yourself',
            () => {
              state.trust++;
              finish('meet');
            },
          ],
          ['Give her the box', () => finish('box')],
          ['Ask her for the next recipe', () => finish('next')],
        ],
      },
    },
    endings: {
      meet: [
        'The new Marguerite',
        '"I am the new..." you begin. "No," she says. "You are the first one of you." She has brought soup, in cans. You sit on the steps of the truck until the rain stops. She asks you why the tickets work. You tell her. It takes twenty minutes, and she does not correct you once.',
      ],
      box: [
        'One line',
        'You write it on the back of a ticket: <b>docker run -e TOWN=home circuspomme/elephant:1.0</b>. She has a speaker in her kitchen, and an old computer. Sometimes, in the winter, the people on her street hear a polka. "Good evening, HOME," it says first.',
      ],
      next: [
        'A drawing on a napkin',
        'She looks at you for a long time. Then she takes a napkin, and draws something with eight legs. "Every leg in its own box," she says. "They have to talk to each other." You look at it. "How long do we have?" She looks at the sea. "Until the spring," she says.',
      ],
    },
    outro: () =>
      say(
        "<b>The end.</b> You opened boxes, baked one of your own, listened to what was going on inside, gave the names a drawer, and unpacked a whole circus on a computer that you had never seen. It works on your machine. It works on everybody's.",
      ),
  },
};
