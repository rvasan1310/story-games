/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  alert: [
    '',
    '"Sam signed in from Brazil." Maybe Sam is on vacation. Maybe it is not Sam.',
    'A tool shows you something odd, and a person has to look at it.',
  ],
  'false alarm': [
    '',
    'Sam really is in Brazil. Close the alert, and write that down.',
    'The same alert will ring again tomorrow, and your note saves somebody ten minutes.',
  ],
  severity: [
    '',
    "A loud alarm about a printer can wait. A quiet one about the boss's account cannot.",
    'Ten alerts are waiting, and you can only begin with one.',
  ],
  escalate: [
    '',
    '"This looks real. Here is what I saw, and when." Then it goes to somebody with more rights.',
    'You are sure that it is serious, or you are not sure and it could be.',
  ],
  baseline: [
    '',
    'Sam signs in at 9, Monday to Friday. So Sunday at 3 a.m. is strange.',
    'You want to notice what is unusual. For that, you need to know what is usual.',
  ],
  cut: [
    "cut -d ' ' -f 2 signins.txt",
    'Shows only the second word of every line.',
    'The lines are long, and you only care about the names.',
  ],
  'uniq -c': [
    'sort names.txt | uniq -c',
    'Shows each name once, with how often it was there.',
    'You want to know who appears the most.',
  ],
  sort: [
    'sort names.txt',
    'Puts the lines in order, from A to Z.',
    'You want to see things that belong together next to each other.',
  ],
  timeline: [
    '',
    '09:02 email opened. 09:03 password typed. 09:10 files copied. Now it is a story.',
    'You have to explain what happened, and in which order.',
  ],
  'cat a b': [
    'cat doors.log signins.log | sort',
    'Joins both logs, and puts the lines in order. It works when every line begins with the time.',
    'Two logs each know a part of the story.',
  ],
  'outgoing traffic': [
    '',
    'A camera that sends 40 GB at night is sending it to somebody.',
    'You are looking for stolen data, or for a device that works for somebody else.',
  ],
  'grep -v': [
    'grep -v office signins.txt',
    'Hides every line with "office" in it, and shows the rest.',
    'Most lines are normal, and you want them out of the way.',
  ],
  'sort -n -k': [
    'sort -n -k 3 traffic.txt',
    'Sorts by the number in the third column. The biggest is at the bottom.',
    'You want to know who sent the most.',
  ],
  'ufw deny out to': [
    'sudo ufw deny out to 203.0.113.9',
    'Nothing on this computer can send to that address any more.',
    'Something inside is talking to a stranger.',
  ],
  'head -n 1': [
    'sort signins.txt | head -n 1',
    'Shows only the first line, which is the earliest one.',
    'You want to know when it all began.',
  ],
  'default password': [
    '',
    'The camera came with admin and admin. So did every other camera of that kind.',
    'You plug in something new: a router, a camera, a printer. Change it first.',
  ],
  report: [
    '',
    '"On Tuesday at 03:12, somebody signed in as Sam. We locked the account at 03:20."',
    'It is over, and your boss, or the next shift, has to understand it in two minutes.',
  ],
  'clean backup': [
    '',
    "They got in on Tuesday. So Monday's backup is good, and Wednesday's has the thief in it.",
    'You are bringing files back after an attack.',
  ],
};
