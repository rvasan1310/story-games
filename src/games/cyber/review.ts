/** The cybersecurity review quiz. Like the game, it is only about defending. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

export const review: Review = {
  intro:
    'Kevin has been promoted. You have been lent to the theatre next door for the day. No hints this time.',
  reference: `Files     signin.log
          tickets.sh
          tickets-original.sh
Accounts  marta  ravi  you`,
  check: commandCheck(
    'grep cat ls wc ufw sha256sum usermod passwd diff chmod cp mv sudo tail less cmp'.split(' '),
  ),
  questions: [
    // Chapter 1
    {
      id: 'sender',
      chapter: 1,
      idea: "sender's address",
      ask: 'Your bank is at yourbank.com. Which of these senders is fake?',
      options: [
        'help@yourbank.com',
        'alerts@mail.yourbank.com',
        'help@yourbank.com.login-check.net',
        'cards@yourbank.com',
      ],
      answer: 'help@yourbank.com.login-check.net',
      why: 'Read it from the end. This one belongs to login-check.net, whatever comes before it.',
    },
    {
      id: 'phishing',
      chapter: 1,
      idea: 'phishing',
      ask: 'An email says your account closes in one hour unless you click its link. What do you do?',
      options: [
        'Click quickly, before the hour is over',
        'Reply and ask if it is real',
        'Forward it to everybody as a warning',
        'Go to the website yourself, without the link',
      ],
      answer: 'Go to the website yourself, without the link',
      why: 'Hurry is the trick. If something is really wrong, you will see it when you sign in the normal way.',
    },
    {
      id: 'grep',
      chapter: 1,
      idea: 'grep',
      ask: 'Show the lines in signin.log that contain the name marta.',
      answer: 'grep marta signin.log',
      accept:
        /^(grep( -[inw]+)? "?marta"? signin\.log|cat signin\.log \| grep( -[inw]+)? "?marta"?)$/,
    },
    // Chapter 2
    {
      id: 'count',
      chapter: 2,
      idea: '| wc -l',
      ask: 'Count the lines in signin.log that contain the word Failed.',
      answer: 'grep Failed signin.log | wc -l',
      accept:
        /^(grep( -i)? "?Failed"? signin\.log \| wc -l|grep -(c|ic|ci) "?Failed"? signin\.log|cat signin\.log \| grep( -i)? "?Failed"? \| wc -l)$/,
    },
    {
      id: 'block',
      chapter: 2,
      idea: 'ufw deny from',
      ask: 'All of the attempts come from 203.0.113.9. Block that address.',
      answer: 'ufw deny from 203.0.113.9',
      accept: /^(sudo )?ufw (deny|reject)( in)? from 203\.0\.113\.9( to any)?$/,
    },
    {
      id: 'brute',
      chapter: 2,
      idea: 'brute force',
      ask: 'Which of these looks like brute force?',
      options: [
        'One wrong password, then the right one',
        '900 wrong passwords in ten minutes',
        'A strange file attached to an email',
        'Somebody signing in from home',
      ],
      answer: '900 wrong passwords in ten minutes',
      why: 'No person types that fast. A program is guessing.',
    },
    // Chapter 3
    {
      id: 'fingerprint',
      chapter: 3,
      idea: 'sha256sum',
      ask: 'Make the fingerprint of tickets.sh.',
      answer: 'sha256sum tickets.sh',
      accept: /^sha256sum (\.\/)?tickets\.sh$/,
    },
    {
      id: 'lock',
      chapter: 3,
      idea: 'usermod -L',
      ask: "Somebody else is using Marta's account. Lock it.",
      answer: 'usermod -L marta',
      accept: /^(sudo )?(usermod (-L|--lock)|passwd -l) marta$/,
    },
    {
      id: 'passphrase',
      chapter: 3,
      idea: 'passphrase',
      ask: 'Which of these is the hardest to guess?',
      options: ['P@ssw0rd!', 'copper-tram-violet-onion', 'Marta1990!', 'theatre2026'],
      answer: 'copper-tram-violet-onion',
      why: 'It is long, and the words have nothing to do with each other or with you.',
    },
    {
      id: 'twostep',
      chapter: 3,
      idea: 'two-step sign-in',
      ask: 'Somebody steals your password. How does two-step sign-in help?',
      options: [
        'It changes your password by itself',
        'It tells the police',
        'It hides your password from them',
        'They still need the code from your phone',
      ],
      answer: 'They still need the code from your phone',
      why: 'So never read that code to anybody, even if they say they are from support.',
    },
    {
      id: 'hash',
      chapter: 3,
      idea: 'hash',
      ask: 'Two files have the same SHA-256 hash. What does that tell you?',
      options: [
        'Their contents are the same',
        'They have the same name',
        'They were made on the same day',
        'They are both safe to open',
      ],
      answer: 'Their contents are the same',
      why: 'It says nothing about whether they are safe. Two copies of a virus have the same hash too.',
    },
    // Chapter 4
    {
      id: 'diff',
      chapter: 4,
      idea: 'diff',
      ask: 'Show what is different between tickets.sh and tickets-original.sh.',
      answer: 'diff tickets-original.sh tickets.sh',
      accept: /^diff( -\w+)? (tickets-original\.sh tickets\.sh|tickets\.sh tickets-original\.sh)$/,
    },
    {
      id: 'others',
      chapter: 4,
      idea: 'chmod o-w',
      ask: 'Anybody can change tickets.sh. Take that right away from everybody else.',
      answer: 'chmod o-w tickets.sh',
      accept: /^chmod (g?o-w|7[0-7][0145]) tickets\.sh$/,
    },
    {
      id: 'where',
      chapter: 4,
      idea: 'backup',
      ask: 'Where is the best place to keep a backup?',
      options: [
        'In the same folder, with a different name',
        'On a drive that is not always connected',
        'On the desktop, where you can see it',
        'In the bin, where nobody looks',
      ],
      answer: 'On a drive that is not always connected',
      why: 'If an attacker can reach your files, they can reach a backup that sits next to them.',
    },
    // Chapter 5
    {
      id: 'contain',
      chapter: 5,
      idea: 'contain',
      ask: 'An attacker is inside the ticket system right now. What do you do first?',
      options: [
        'Cut that system off from the network',
        'Delete everything on it',
        'Write a report',
        'Wait to see what they want',
      ],
      answer: 'Cut that system off from the network',
      why: 'Stop it getting worse. Everything else can wait a few minutes.',
    },
    {
      id: 'evidence',
      chapter: 5,
      idea: 'evidence',
      ask: 'The attacker is cut off. What do you save before you clean the system?',
      options: ['The wallpaper', 'The logs', 'The ticket prices', 'Nothing, speed matters most'],
      answer: 'The logs',
      why: 'They are the only way to find out how the attacker got in. Without them, it can happen again.',
    },
    {
      id: 'recover',
      chapter: 5,
      idea: 'backup',
      ask: 'An attacker locks all your files and wants money. What gets you working again without paying?',
      options: [
        'A faster computer',
        'A new password',
        'A clean backup',
        'Turning everything off and on again',
      ],
      answer: 'A clean backup',
      why: 'Paying does not guarantee anything. Check that the backup is from before the attack.',
    },
  ],
};
