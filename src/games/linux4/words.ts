/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  process: [
    'A program that is running right now. Every process has a number, the PID.',
    'One program can run ten times, and the number says exactly which one you mean.',
    'PID   COMMAND\n2210  snake --auto',
    '',
  ],
  memory: [
    'The place for things that programs need right now. It is fast, and it is empty after a restart. People also say RAM.',
    'If it is full, everything gets slow, even if the processor has nothing to do.',
    'memory  the table you work on\ndisk    the cupboard behind you',
    '',
  ],
  cache: [
    'Copies that a program keeps, so that it does not have to fetch or make them again.',
    'It is there for speed. You can delete it, and it only takes a little longer next time.',
    'Your browser keeps the logo of a site, and does not load it on every page.',
    '',
  ],
  background: [
    'Where a program runs without using your terminal.',
    'You start a long job, and go on working in the same window.',
    './survey.sh &\n[1] 3101',
    '',
  ],
  // Chapter 2
  package: [
    'A program with everything it needs, in one file that the computer can install and remove.',
    'Nobody has to look for downloads on strange web pages. All of it comes from one place that is checked.',
    'sudo apt install skywatch',
    '',
  ],
  archive: [
    'One file with many files in it, like a box. tar makes the box, and gzip makes it smaller.',
    'One file is easier to send, to check and to keep than four hundred.',
    'answer.tar.gz\n  letters/osk.txt\n  photos/hatch.jpg',
    '',
  ],
  // Chapter 3
  'key pair': [
    'Two files that belong together. What one of them locks, only the other one can open.',
    'You can give the public half to the whole world, and still only you can sign in.',
    'id_ed25519      secret, stays here\nid_ed25519.pub  public, give it away',
    '',
  ],
  remote: [
    'Somewhere else, on another computer. The opposite is local.',
    'Most servers have no screen. Everybody who works with them does it from far away.',
    'local:   photo-01.jpg\nremote:  guest@heron:photo-01.jpg',
    '',
  ],
  // Chapter 4
  condition: [
    'A question that is either true or false. A script uses it to choose what to do.',
    'Without one, a script can only do the same thing every time.',
    '[ "$level" -gt 80 ]',
    '',
  ],
  debugging: [
    'Finding out why a program does something else than you want.',
    'All programmers do this for a large part of their day. The trick is to look, and not to guess.',
    'bash -x boots.sh',
    '',
  ],
  // Chapter 5
  incident: [
    'Something important has stopped working, and people notice it.',
    'Teams do it in the same order every time: get it running again, find out why, and make sure that it does not come back.',
    '1. restart the line\n2. read the log\n3. write watch.sh',
    '',
  ],
  monitoring: [
    'A program that checks other things all the time, and says something when they go wrong.',
    'The computer should tell you before your users do.',
    '*/10 * * * * ~/watch.sh',
    '',
  ],
};

export const wordsAt: WordsAt = {
  1: {
    'Find the number (PID) of snake, without reading the whole list': ['process'],
    'It is cooler, but still slow. See how much memory is left': ['memory'],
    'Delete the cache folder': ['cache'],
    'Start ./survey.sh behind the terminal, and check that it is running': ['background'],
  },
  2: {
    'Install skywatch': ['package'],
    'Look what is inside gift.tar.gz, without unpacking it': ['archive'],
  },
  3: {
    'Make a pair of keys for yourself': ['key pair'],
    'Go to heron as guest, and read welcome.txt there': ['remote'],
  },
  4: {
    'Write alarm.sh: if there is a file /station/alarm, say ALARM. If not, say quiet': [
      'condition',
    ],
    'Repair boots.sh. One word in it is spelled wrong': ['debugging'],
  },
  5: {
    'Bring the line back': ['incident'],
    'Let the computer run ~/watch.sh every ten minutes, all by itself': ['monitoring'],
  },
};
