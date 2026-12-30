/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  dependency: [
    'Something that a program needs to work, such as a language or another program.',
    'It is the most common reason why it runs on your computer, and not on mine.',
    'elephant.py needs:\n  Python 3.13\n  the motor library',
    '',
  ],
  isolation: [
    'A container has its own files and programs. It does not see yours.',
    'Two programs that need different versions can run next to each other.',
    'A lunch box with walls. The soup stays out of the cake.',
    '',
  ],
  'port mapping': [
    'A door from outside to a door inside. The number on the left is outside.',
    'Without it, the program runs, and nobody can reach it.',
    '-p 8080:80\noutside 8080 -> inside 80',
    '',
  ],
  // Chapter 2
  'base image': [
    'The box that you start from. Somebody else has already packed it.',
    'You do not begin with nothing. The hard part is done.',
    'FROM python:3.13-slim\nFROM ubuntu:24.04',
    '',
  ],
  build: [
    'Making an image from a Dockerfile, step by step.',
    'Everybody who builds it gets the same thing. No more notes about what to install first.',
    'recipe     Dockerfile\nbake it    docker build\nthe cake   an image',
    '',
  ],
  cache: [
    'Something that was kept from last time, so that it does not have to be done again.',
    'If only the last step changed, a build takes seconds instead of minutes.',
    'CACHED [2/5] WORKDIR /app\nNothing new here, so skip it.',
    '',
  ],
  // Chapter 3
  'stack trace': [
    'What a program prints when it crashes: where it was, and what went wrong.',
    'It looks like a wall of text. Read the last line first.',
    'line 2, in <module>\n  town = os.environ["TOWN"]\nKeyError: \'TOWN\'',
    '',
  ],
  'environment variable': [
    'A setting that a program gets from outside, when it starts.',
    'The same image works in every town. Only the setting is different.',
    'TOWN=Harrow\nTOWN=Saltmouth',
    '',
  ],
  debugging: [
    'Finding out why something does not do what you want.',
    'Look at what is really there, and not at what you think is there.',
    'songs.txt on your disk: a polka\nsongs.txt in the container: no polka',
    '',
  ],
  immutable: [
    'It is never changed after it was made. If you want something else, you make a new one.',
    'You always know what is inside. Nobody has secretly fixed something by hand.',
    'A printed book. For a new version, you print it again.',
    '',
  ],
  // Chapter 4
  stateful: [
    'It remembers something that must not get lost, such as names or orders.',
    'These need a volume and a backup. All others you can throw away and start again.',
    'ticket window   can be replaced\nguest book      cannot',
    '',
  ],
  'persistent storage': [
    'A place that stays when the container is gone.',
    'Containers come and go all the time. Your data should not.',
    'container   a hotel room\nvolume      your own house',
    '',
  ],
  'test your backup': [
    'Trying it before you need it.',
    'A backup that nobody has ever restored is only a hope.',
    'Throw it away on purpose, on a quiet day. Is everything still there?',
    '',
  ],
  // Chapter 5
  tag: [
    'A name for one version of an image, after the colon.',
    '"latest" can be something else tomorrow. 1.0 tells you what you get.',
    'elephant:1.0\nelephant:1.1\nelephant:latest',
    '',
  ],
  deploy: [
    'Bringing a program to the place where people use it.',
    'Only then is it real. With images, it is the same few commands every time.',
    'docker push   from your laptop\ndocker pull   on the server',
    '',
  ],
  YAML: [
    'A way to write settings, with names, colons and spaces at the start of the line.',
    'Docker, GitHub and many cloud tools use it. One space too many can break it.',
    'tickets:\n  image: circuspomme/tickets\n  ports:\n    - "8080:80"',
    '',
  ],
  'infrastructure as code': [
    'Writing down what should run in a file, instead of starting it by hand.',
    'The laptop fell into the sea, and the circus is back in one command.',
    'compose.yaml, saved in Git.\nThen: docker compose up -d',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'See which images you have': ['dependency'],
    'Start the ticket window, and call it "tickets"': ['isolation'],
    'Start "tickets" again, with port 8080 outside leading to port 80 inside': ['port mapping'],
  },
  2: {
    'Read the file called Dockerfile': ['base image'],
    'Build an image called "elephant"': ['build'],
    'Build the image again': ['cache'],
  },
  3: {
    'Read what Pudding said before he stopped': ['stack trace'],
    'Start a new "pudding", and tell him that TOWN is Harrow': ['environment variable'],
    'Read the songs.txt that is inside the container': ['debugging'],
    'Build the image again, and replace Pudding with a new one': ['immutable'],
  },
  4: {
    'Read /data/names.txt inside the container "book"': ['stateful'],
    'Make a volume called "guestbook"': ['persistent storage'],
    'Remove "book", start it again with the volume, and read the names': ['test your backup'],
  },
  5: {
    'Give the elephant the name circuspomme/elephant:1.0': ['tag'],
    'Push it to the registry': ['deploy'],
    'Read compose.yaml': ['YAML'],
    'Start the whole circus': ['infrastructure as code'],
  },
};
