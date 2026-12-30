/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  SOC: [
    'A team that watches the alarms of a company, day and night. Short for security operations center.',
    'Reading alerts is often the first job that people get in security.',
    'Like the people in an airport tower, but for computers.',
    '',
  ],
  triage: [
    'Sorting problems quickly: what is urgent, what can wait, and what is nothing.',
    'There are always more alerts than people. Good sorting saves the night.',
    'A nurse at the hospital door decides who is seen first.',
    '',
  ],
  'alert fatigue': [
    'So many false alarms that nobody looks any more.',
    'In some famous break-ins, the alarm rang, and people ignored it.',
    'A car alarm in your street. When did you last go and look?',
    '',
  ],
  // Chapter 2
  pattern: [
    'What somebody normally does: when, from where, and how often.',
    'A thief can steal a name and a password. Nobody can steal your habits so easily.',
    'Finch: 08:30, desk 21, every day\nTonight: 21:58, another country',
    '',
  ],
  'frequency analysis': [
    'Counting how often each thing appears, and then looking at the rare ones.',
    'In thousands of lines, what is strange is usually also what is rare.',
    '10  the office\n9   the front desk\n1   ???',
    '',
  ],
  pivot: [
    'Taking one thing that you found, and searching for it everywhere else.',
    'One address leads to an account, and the account leads to a computer. That is how a case grows.',
    'finch -> 198.51.100.23 -> kiosk',
    '',
  ],
  // Chapter 3
  'physical security': [
    'Protecting real things: doors, badges, rooms and people.',
    'A thief who stands next to a computer needs no password for the plug.',
    'Somebody carries two big boxes, and you hold the door open. Who was that?',
    '',
  ],
  event: [
    'One thing that happened, written down as one line with a time.',
    'Events from different places only make sense together if all the clocks agree.',
    '21:58 finch signed in\n22:12 finch printed a new badge',
    '',
  ],
  forensics: [
    'Finding out what happened on a computer afterwards, step by step, like a detective.',
    'Police, insurance and bosses all ask the same thing: how do you know?',
    'First copy it. Then look only at the copy, so that you change nothing.',
    '',
  ],
  // Chapter 4
  'data exfiltration': [
    'Taking data out of a network in secret.',
    'Many break-ins are only noticed because of this: something big goes to a strange place.',
    'aviary-camera -> 198.51.100.23\n700 MB, every hour',
    '',
  ],
  noise: [
    'Everything normal that hides the thing you are looking for.',
    'Half of the work is taking away what you already understand.',
    'Looking for one voice on a loud street.',
    '',
  ],
  IoT: [
    'Everyday things with a computer in them: cameras, scales, doorbells. Short for Internet of Things.',
    'They are cheap and rarely updated, and they stand inside your network.',
    'A camera, a fridge, a fish tank.',
    '',
  ],
  // Chapter 5
  'initial access': [
    'The very first way in.',
    'If you clean everything and leave this one open, they come back tomorrow.',
    '12-11 02:14 kiosk\nEight days before anybody noticed.',
    '',
  ],
  'dwell time': [
    'How long somebody was inside before you noticed.',
    'The longer it is, the more they have seen. Good teams measure it, and try to make it shorter.',
    'in:       12-11\nnoticed:  12-19\ndwell:    8 days',
    '',
  ],
  recovery: [
    'Getting back to normal, safely.',
    'Too fast, and you bring the attacker back with your own backup.',
    'The newest backup is not always the best one. It has to be from before.',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'Read the queue of alerts': ['SOC'],
    'Close the three false alarms': ['triage'],
    'Raise the alert you cannot explain': ['alert fatigue'],
  },
  2: {
    "See all of Finch's sign-ins": ['pattern'],
    'Count how often each address appears': ['frequency analysis'],
    'See who used 198.51.100.23': ['pivot'],
  },
  3: {
    'See which doors were opened tonight': ['physical security'],
    'Put all three logs together, in order of time': ['event'],
    'Save a timeline of everything "Finch" did, in timeline.txt': ['forensics'],
  },
  4: {
    'See what the zoo has been sending out': ['data exfiltration'],
    'Hide the backup, and sort what is left by size': ['noise'],
    'Stop the camera from sending anything else': ['IoT'],
  },
  5: {
    'Find the very first time the stranger got in': ['initial access'],
    'Write report.txt: when it began, from which address, and through what': ['dwell time'],
    'Choose a backup, and restore it': ['recovery'],
  },
};
