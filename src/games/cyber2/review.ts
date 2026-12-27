/** The review quiz for The Night Shift. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

export const review: Review = {
  intro:
    'The aquarium down the road has heard about you. They have logs too, and nobody has ever read them. No hints this time.',
  reference: `door.log    time  name  door
visits.log  day   time  name  address
sent.log    time  device  address  megabytes`,
  check: commandCheck(
    'cat grep cut sort uniq head tail wc ufw ls less echo restore close raise sudo awk'.split(' '),
  ),
  questions: [
    // Chapter 1
    {
      id: 'loud',
      chapter: 1,
      idea: 'severity',
      ask: 'One alert is marked HIGH, and one is marked LOW. What does that tell you?',
      options: [
        'The LOW one is safe to ignore',
        'The HIGH one is certainly an attack',
        'How worried the computer is, not how dangerous it is',
        'Which one happened first',
      ],
      answer: 'How worried the computer is, not how dangerous it is',
      why: 'The computer follows rules. It does not know who is on holiday.',
    },
    {
      id: 'close',
      chapter: 1,
      idea: 'false alarm',
      ask: 'When is it right to close an alert?',
      options: [
        'When you know the innocent reason for it',
        'When there are too many alerts',
        'When it has been quiet for an hour',
        'When it is marked LOW',
      ],
      answer: 'When you know the innocent reason for it',
      why: 'Write the reason down as well, so that the next person does not have to find it again.',
    },
    {
      id: 'escalate',
      chapter: 1,
      idea: 'escalate',
      ask: 'You cannot explain an alert, and it is 2 a.m. What do you do?',
      options: [
        'Close it, and look again tomorrow',
        'Pass it to somebody who can act on it',
        'Turn the alarm system off and on',
        'Write to the suspect to ask',
      ],
      answer: 'Pass it to somebody who can act on it',
      why: 'And never ask through the account that might be stolen. The thief will answer.',
    },
    {
      id: 'alert',
      chapter: 1,
      idea: 'alert',
      ask: 'What is the best first step when an alert comes in?',
      options: [
        'Wipe the computer it came from',
        'Block everything it mentions',
        'Tell everybody they are being hacked',
        'Check what changed recently',
      ],
      answer: 'Check what changed recently',
      why: 'Most alerts have a boring reason. Clear those away, and the real one is easier to see.',
    },
    // Chapter 2
    {
      id: 'count',
      chapter: 2,
      idea: 'uniq -c',
      ask: 'names.txt has one name on each line, in any order. Count how often each name appears.',
      answer: 'sort names.txt | uniq -c',
      accept: /^(sort names\.txt|cat names\.txt \| sort) \| uniq -c( \| sort( -\w+)*)?$/,
    },
    {
      id: 'column',
      chapter: 2,
      idea: 'cut',
      ask: 'Show only the names from visits.log. The name is the 3rd word, with a space between the words.',
      answer: 'cut -d " " -f 3 visits.log',
      accept:
        /^(cut (-d ?" " -f ?3|-f ?3 -d ?" ") visits\.log|cat visits\.log \| cut (-d ?" " -f ?3|-f ?3 -d ?" ")|awk "\{ ?print \$3 ?\}" visits\.log)$/,
    },
    {
      id: 'baseline',
      chapter: 2,
      idea: 'baseline',
      ask: 'Why do you look at two ordinary weeks before you look at last night?',
      options: [
        'Because old logs are more accurate',
        'Because you need to know what normal looks like',
        'Because attackers only work slowly',
        'Because the police ask for it',
      ],
      answer: 'Because you need to know what normal looks like',
      why: 'Three sign-ins from Peru are strange, unless they happen every week.',
    },
    {
      id: 'rare',
      chapter: 2,
      idea: 'sort',
      ask: 'counts.txt has a number at the start of each line. Put the smallest number first.',
      answer: 'sort -n counts.txt',
      accept: /^(sort (-n|-n -k ?1) counts\.txt|cat counts\.txt \| sort -n)$/,
    },
    // Chapter 3
    {
      id: 'join',
      chapter: 3,
      idea: 'cat a b',
      ask: 'Every line of door.log and sent.log starts with a time. Show both files together, in order of time.',
      answer: 'cat door.log sent.log | sort',
      accept:
        /^(cat (door\.log sent\.log|sent\.log door\.log) \| sort|sort (door\.log sent\.log|sent\.log door\.log))$/,
    },
    {
      id: 'timeline',
      chapter: 3,
      idea: 'timeline',
      ask: 'Why put several logs into one timeline?',
      options: [
        'It makes the files smaller',
        'It hides the ordinary lines',
        'It stops the attacker',
        'Each log only saw part of what happened',
      ],
      answer: 'Each log only saw part of what happened',
      why: 'The door log does not know about the sign-in. Side by side, they tell one story.',
    },
    {
      id: 'only',
      chapter: 3,
      idea: 'sort',
      ask: 'Save the lines about ruth from door.log, in order, in a file called ruth.txt.',
      answer: 'grep ruth door.log | sort > ruth.txt',
      accept:
        /^(grep "?ruth"? door\.log \| sort|cat door\.log \| grep "?ruth"? \| sort|sort door\.log \| grep "?ruth"?) > ruth\.txt$/,
    },
    // Chapter 4
    {
      id: 'size',
      chapter: 4,
      idea: 'sort -n -k',
      ask: 'Sort sent.log by size. The size is the number in the 4th column.',
      answer: 'sort -n -k 4 sent.log',
      accept:
        /^sort (-n -k ?4|-k ?4 -n|-nk ?4|-k ?4n|-rnk ?4|-nr -k ?4|-rn -k ?4|-k ?4 -(nr|rn)) sent\.log$/,
    },
    {
      id: 'out',
      chapter: 4,
      idea: 'ufw deny out to',
      ask: 'A fish scale keeps sending data to 203.0.113.60. Stop anything from going there.',
      answer: 'ufw deny out to 203.0.113.60',
      accept: /^(sudo )?ufw (deny|reject) out (from any )?to 203\.0\.113\.60$/,
    },
    {
      id: 'without',
      chapter: 4,
      idea: 'grep -v',
      ask: 'Show sent.log without the lines that mention backup.',
      answer: 'grep -v backup sent.log',
      accept: /^(grep (-v|-iv|-vi) "?backup"? sent\.log|cat sent\.log \| grep -v "?backup"?)$/,
    },
    {
      id: 'leaving',
      chapter: 4,
      idea: 'outgoing traffic',
      ask: 'Which of these is the most worrying?',
      options: [
        'The backup sends 9 GB, as it does every night',
        'A till sends 2 MB to the bank',
        'A camera sends 700 MB to an address nobody knows',
        'A printer sends nothing at all',
      ],
      answer: 'A camera sends 700 MB to an address nobody knows',
      why: 'It is not about the size. It is about whether it fits what that device normally does.',
    },
    // Chapter 5
    {
      id: 'which',
      chapter: 5,
      idea: 'clean backup',
      ask: 'An attacker got in on 3 May. You have backups from 1 May, 5 May and 9 May. Which one do you use?',
      options: [
        '9 May, because it is the newest',
        '1 May',
        '5 May',
        'All three, one after another',
      ],
      answer: '1 May',
      why: 'The other two were made while the attacker was already inside, so they bring the attacker back.',
    },
    {
      id: 'first',
      chapter: 5,
      idea: 'head -n 1',
      ask: 'visits.log is in order of time. Show only the first line that mentions 203.0.113.60.',
      answer: 'grep 203.0.113.60 visits.log | head -n 1',
      accept:
        /^((grep "?203\.0\.113\.60"? visits\.log|cat visits\.log \| grep "?203\.0\.113\.60"?) \| head (-n ?1|-1)|grep -m ?1 "?203\.0\.113\.60"? visits\.log)$/,
    },
    {
      id: 'default',
      chapter: 5,
      idea: 'default password',
      ask: 'You buy a new camera for the front door. What do you do before you connect it?',
      options: [
        'Change the password it came with',
        'Give it a friendly name',
        'Write its password on the box',
        'Point it at the door',
      ],
      answer: 'Change the password it came with',
      why: 'The one it came with is on the internet, in the manual.',
    },
    {
      id: 'report',
      chapter: 5,
      idea: 'report',
      ask: 'Which of these belongs at the top of an incident report?',
      options: [
        'Whose fault it was',
        'A list of every command you typed',
        'How tired everybody is',
        'When it began, how they got in, and what you did',
      ],
      answer: 'When it began, how they got in, and what you did',
      why: 'Somebody has to be able to act on it after reading one paragraph.',
    },
  ],
};
