/** Chapter 4: security operations. */
import { changeMeter, learn, say, tip, word } from '../../engine/print';
import { folder } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { buttons, crane, director, priya } from './people';
import { STRANGER } from './siem';

const START = 'splunk search "index=zoo';
const has = (...values: string[]) =>
  values.every((value) => JSON.stringify(state.searched?.rows || []).includes(value));
/** Did the player ask with this? Spaces and capital letters do not matter. */
const asked = (pattern: RegExp) => pattern.test(state.searched?.query || '');

export const thursday: Chapter = {
  name: 'Eyes everywhere',
  line: 'Something happened between midnight and six. It is in the logs, together with everything else.',
  look: 'ledger',
  room: 'watch',
  teach: ['SIEM', 'stats count by', 'stats dc', 'incident response'],
  cwd: ['office'],
  know: ['ls', 'cat'],
  files: () => folder({}),
  intro() {
    say('Thursday, six in the morning. Priya called, and she used your whole name.');
    if (state.carry.trap)
      say(
        'At five, the police opened a grey van at the back gate. Neil was in it, with a cage. There was also a laptop, and it was still warm.',
      );
    else
      say(
        'At five, a grey van drove past the back gate, very slowly. It did not stop. Somebody in it had a laptop on his knees.',
      );
    crane('Good morning. Somebody was here last night. I would like you to tell me who.');
    priya('Every computer in the zoo writes a log. Since Monday, they all send it to one place.');
    tip(
      'That place is called a <b>SIEM</b>. It keeps every log together, and you can ask it questions. The zoo is <code>index=zoo</code>. Keep the quotes: <code>splunk search "index=zoo"</code>',
    );
  },
  steps: [
    {
      goal: 'Ask for everything that happened last night',
      hint: 'splunk search "index=zoo"',
      learn: ['SIEM', 'splunk search'],
      onStart: () => buttons(START, '"'),
      check: (a) => a.ok && a.name === 'splunk' && !!state.searched?.rows.length,
      onPass() {
        crane('Almost nine hundred lines. Will you read them to me?');
        say('Most of them are the thermometer, telling the alarm that it is still 24.1 degrees.');
        tip(
          'So do not read. <b>Count.</b> The <code>|</code> hands the events on, and <code>stats count by</code> makes one line for each value. First, by where they came from: <code>splunk search "index=zoo | stats count by source"</code>',
        );
      },
    },
    {
      goal: 'Count the events of every source',
      hint: 'splunk search "index=zoo | stats count by source"',
      learn: 'stats count by',
      onStart: () => buttons(START, '| stats count by', 'source', '"'),
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        (state.searched.table && has('"source":"signin"')
          ? true
          : 'Good question. But first, one line for every source: <code>| stats count by source</code>'),
      onPass() {
        state.counted = true;
        say('Five kinds of log. Five short lines, instead of nine hundred long ones.');
        crane('Somebody was here. How do people come in?');
        say('"They sign in," you say. "Or they try to."');
        tip(
          'Put more words before the <code>|</code>, and it only looks at those events. Which <b>addresses</b> failed to sign in? The field for an address is <code>src</code>: <code>splunk search "index=zoo source=signin action=failure | stats count by src"</code>',
        );
      },
    },
    {
      goal: 'Count the failed sign-ins of every address',
      hint: 'splunk search "index=zoo source=signin action=failure | stats count by src"',
      onStart: () =>
        buttons(START, 'source=signin', 'action=failure', '| stats count by', 'src', '"'),
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        (state.searched.table && has('"src":"' + STRANGER, '"count":"13"')
          ? true
          : 'You need three things: <code>source=signin</code>, <code>action=failure</code>, and then <code>| stats count by src</code>'),
      onPass() {
        state.stranger = true;
        say(
          'Two of the addresses are from the zoo, with one or two mistakes each. That is just people, at night, with cold fingers.',
          `The third one is <b>${STRANGER}</b>. Thirteen times. It is not from here.`,
        );
        tip(
          'Whose accounts did it try? Look at that address only, and count by <code>user</code>.',
        );
      },
    },
    {
      goal: `Find out which users ${STRANGER} tried`,
      hint: `splunk search "index=zoo src=${STRANGER} | stats count by user"`,
      onStart: () => buttons(START, `src=${STRANGER}`, '| stats count by', 'user', '"'),
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        (state.searched.table &&
        has('"user":"intern"', '"user":"tess"') &&
        !has('"user":"mina","count":"2"')
          ? true
          : `Look at that address, and count by user: <code>src=${STRANGER} | stats count by user</code>`),
      onPass() {
        state.sprayed = true;
        say('Fourteen people. <b>Once each.</b> Everybody who works at the zoo, from A to V.');
        crane('What is that?');
      },
    },
    { choice: 'what' },
    {
      goal: 'Find out if that address ever got in',
      hint: `splunk search "index=zoo src=${STRANGER} action=success"`,
      onStart: () => buttons(START, `src=${STRANGER}`, 'action=success', '"'),
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        (asked(/140/) && asked(/success/) && has('director')
          ? true
          : `Same address, but this time what <b>worked</b>: <code>src=${STRANGER} action=success</code>`),
      onPass() {
        say('One line. 04:35. <b>user=director</b>.');
        priya('His password was Larkspur2027. I asked him to change it. I asked him with cake.');
        crane('He has two-step sign-in. So the thief also needs his phone. Did he get further?');
        tip(
          'Now follow one <b>person</b> through every log at once: <code>splunk search "index=zoo user=director"</code>. The newest line is on top, so read it from the bottom.',
        );
      },
    },
    {
      goal: 'Follow the director through every log',
      hint: 'splunk search "index=zoo user=director"',
      onStart: () => buttons(START, 'user=director', '"'),
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        !state.searched.table &&
        has('new_rule', 'approved', 'blocked'),
      onPass() {
        state.followed = true;
        say(
          'From the bottom: the password works. Then his phone asks "Is this you?" six times, and he says no. At 05:02, he says yes.',
        );
        director('It would not stop! I was asleep! I pressed the green one so that it would stop!');
        word('MFA fatigue');
        say(
          'At 05:06, somebody makes a new rule in his mailbox. At 05:09, they reach for the gates, and for the medical records. <b>Blocked, blocked, blocked.</b>',
        );
        priya('Wednesday. That is the grey box. The walls held.');
        word('correlation');
        crane('He is still signed in. What do you do first?');
      },
    },
    { choice: 'contain' },
    {
      goal: 'Find what he left behind in the mailbox',
      hint: 'splunk search "index=zoo action=new_rule"',
      onStart() {
        tip(
          'He made a rule in the mailbox at 05:06. Look at it alone: <code>splunk search "index=zoo action=new_rule"</code>',
        );
        buttons(START, 'action=new_rule', '"');
      },
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        (state.searched.rows.length === 1 && has('forward_to')
          ? true
          : 'Only the event with the new rule: <code>action=new_rule</code>'),
      onPass() {
        state.rooted = true;
        say(
          '<b>forward_to=neil@fenwick-transfers.example.</b> Every email to the director also goes to Neil. A new password would not have changed that.',
        );
        crane('Fenwick-transfers. Where have I read that name before?');
        say('"Monday," you say. "The website that vouched for itself."');
        word('indicator of compromise', 'root cause');
        say(
          'Priya deletes the rule. The director chooses a new password, and this time he shows nobody.',
        );
        crane('You found him because I woke you up. Who wakes you up next time?');
        tip(
          'A search can run by itself every five minutes, and send you an alert. What gives him away is not many mistakes. It is <b>many different people</b> from one address. <code>dc</code> counts different values: <code>splunk search "index=zoo action=failure | stats dc(user) by src"</code>',
        );
      },
    },
    {
      goal: 'For every address, count how many different users failed',
      hint: 'splunk search "index=zoo action=failure | stats dc(user) by src"',
      learn: 'stats dc',
      onStart: () => buttons(START, 'action=failure', '| stats dc(user)', 'by src', '"'),
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        (state.searched.table && asked(/dc\(user\)/) && has('"src":"' + STRANGER)
          ? true
          : 'Different users for each address: <code>| stats dc(user) by src</code>'),
      onPass() {
        say('One, one, and <b>thirteen</b>. Now it is easy to see.');
        tip(
          'An alert must only wake you when something is wrong. Give the column a short name with <code>as</code>, and keep the big ones with <code>where</code>: <code>splunk search "index=zoo action=failure | stats dc(user) as users by src | where users > 5"</code>',
        );
      },
    },
    {
      goal: 'Keep only the addresses that tried more than 5 people',
      hint: 'splunk search "index=zoo action=failure | stats dc(user) as users by src | where users > 5"',
      learn: '| where',
      onStart: () =>
        buttons(
          START,
          'action=failure',
          '| stats dc(user) as users',
          'by src',
          '| where users > 5',
          '"',
        ),
      check: (a) =>
        a.ok &&
        a.name === 'splunk' &&
        (state.searched.rows.length === 1 && asked(/where/) && has(STRANGER)
          ? true
          : 'Only one address should be left. Add <code>| where users > 5</code> at the end, inside the quotes.'),
      onPass() {
        state.alarm = true;
        say(
          'One line. Priya saves the search as an alert, and gives it a sound. It is the sound of a goose.',
        );
        crane('In two hours, you will write down what happened. Who will read it?');
      },
    },
    { choice: 'end' },
  ],
  choices: {
    what: {
      options: [
        [
          'Everybody forgot their password at once',
          () => {
            changeMeter(-3);
            crane('At half past four. From the same chair.');
          },
        ],
        [
          'One password, tried on everybody',
          () => {
            state.trust++;
            crane('Why not many passwords on one person?');
            say(
              '"After five mistakes, the account locks, and we get an alert. This way, nobody notices."',
            );
          },
        ],
        [
          'Somebody guessing one password, again and again',
          () => {
            changeMeter(-3);
            crane('Then one user would have thirteen lines. Every user has one.');
          },
        ],
      ],
      after() {
        word('password spraying');
        tip(
          'He only needs one person with a bad password. So the question is: did it work, even once?',
        );
      },
    },
    contain: {
      options: [
        [
          'Lock the account, and end every session',
          () => {
            state.trust++;
            say('At 05:58, the director is the first person who cannot sign in as the director.');
          },
        ],
        [
          'Send the director an email, and wait for an answer',
          () => {
            changeMeter(-3);
            crane('Who reads his email at the moment?');
            say('You lock the account.');
          },
        ],
        [
          'Watch what the thief does next',
          () => {
            changeMeter(-3);
            crane('With real tigers? Watch him from the other side of a locked door.');
            say('You lock the account.');
          },
        ],
      ],
      after() {
        state.locked = true;
        learn('incident response');
        tip(
          'There is an order, and it is on the exam: <b>preparation, detection, analysis, containment, eradication, recovery, lessons learned</b>. You have found him, understood him, and locked him out. Now remove what he left behind.',
        );
      },
    },
    end: {
      options: [
        [
          'Everybody. What happened, how, and what we change',
          () => {
            state.trust++;
            finish('lesson');
          },
        ],
        [
          'The director. It was his password, and his thumb',
          () => {
            finish('blame');
          },
        ],
        [
          'Nobody. Nothing was stolen',
          () => {
            state.trust--;
            changeMeter(-3);
            finish('hush');
          },
        ],
      ],
    },
  },
  endings: {
    lesson: [
      'What we learned',
      "You write one page, without anybody's name on it. At lunch, the director stands up and says that it was him. Then Finch says that his phone asked him on Tuesday, and he pressed no, and told nobody. By two o'clock, everybody knows what to press, and who to call.",
    ],
    blame: [
      'The green button',
      'The director is very sorry. Everybody hears about it by noon, and everybody learns the same thing: if you press the wrong button, do not tell. In the afternoon, two people walk past your desk, look at you, and walk on. You never find out what they wanted.',
    ],
    hush: [
      'A quiet Thursday',
      "You delete the draft. At four, a journalist calls the zoo and asks about last night. Neil has sent her the director's emails. All of them, since 05:06. Ms Crane listens to you on the phone, and sharpens her very small pencil.",
    ],
  },
  outro() {
    say(
      'In the evening, the goose honks once. It is Mina, with cold fingers and the wrong password. You check anyway, and sleep very well.',
    );
    crane('Eyes: open. Tomorrow is Friday. Then you have to prove all of it.');
  },
};
