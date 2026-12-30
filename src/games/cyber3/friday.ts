/** Chapter 5: running a security program. */
import { changeMeter, learn, say, tip, word } from '../../engine/print';
import { folder } from '../../engine/shell';
import { sha256 } from '../../engine/sha256';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { WALL, WALL_CHANGED, DRAFT, REPORT, RISKS, SIGNINS } from './evidence';
import { buttons, crane, from, priya, text } from './people';

export const friday: Chapter = {
  name: 'Prove it',
  line: 'You have locked it, fixed it, split it and watched it. Now show it on paper, before six.',
  look: 'ledger',
  room: 'gate',
  teach: ['SLE, ARO, ALE', 'risk register', 'security policy', 'sha256sum -c'],
  cwd: ['office'],
  know: ['ls', 'cat'],
  files: () =>
    folder({
      'risks.txt': text(RISKS),
      'policy-draft.txt': from(DRAFT),
      'report.txt': text(REPORT),
      'firewall.log': text(WALL_CHANGED),
      'signin.log': from(SIGNINS),
      'evidence.sha256': text(`${sha256(WALL)}  firewall.log\n${sha256(SIGNINS)}  signin.log`),
      backup: folder({ 'firewall.log': from(WALL) }),
    }),
  intro() {
    say(
      'Friday, four in the morning. Ines comes at six, with the green van. Biscuit is sitting in his travel box. He has packed your stapler.',
    );
    crane(
      'I have seen what you can do. But I am not here every week. Other people have to believe it, too. So today, everything is on paper.',
    );
    crane('First: what are you afraid of?');
    tip('You made a list last night: <code>cat risks.txt</code>');
    state.seen.push('risks.txt');
  },
  steps: [
    {
      goal: 'Read the list of what could go wrong',
      hint: 'cat risks.txt',
      learn: 'risk register',
      onStart: () => buttons(),
      check: (a) => a.read.includes('risks.txt'),
      onPass() {
        crane(
          'Good. A <b>risk register</b>. What can happen, what it costs, how often. And who takes care of it?',
        );
        say('"Nobody," you read. It is written there three times.');
        word('risk', 'risk owner');
        crane('Which one is the biggest? Do not feel it. Calculate it.');
        tip(
          'A break-in at the website costs 20000. That is the <b>SLE</b>, the loss from one time. It happens once in four years, so 0.25 times a year. That is the <b>ARO</b>. Multiply them, and you get the <b>ALE</b>: what it costs you per year. <code>bc</code> is a calculator: <code>echo "20000 * 0.25" | bc</code>',
        );
      },
    },
    {
      goal: 'Work out what a break-in costs per year',
      hint: 'echo "20000 * 0.25" | bc',
      learn: ['SLE, ARO, ALE', 'bc'],
      onStart: () => buttons('echo', '"20000 * 0.25"', '| bc'),
      check: (a) =>
        a.ok &&
        a.name === 'bc' &&
        (+a.text === 5000
          ? true
          : `That gives ${a.text}. Take what one break-in costs, 20000, times how often it happens per year, 0.25.`),
      onPass() {
        state.sums = 1;
        say('<b>5000</b> a year. It is the 20000, spread over four years.');
        crane('A company will guard the website for 12000 a year. Do you want it?');
      },
    },
    { choice: 'guard' },
    {
      goal: 'Work out what the river costs per year',
      hint: 'echo "900000 * 0.02" | bc',
      onStart() {
        tip('A flood costs 900000. Once in fifty years is 1 divided by 50, so 0.02 times a year.');
        buttons('echo', '"900000 * 0.02"', '| bc');
      },
      check: (a) =>
        a.ok &&
        a.name === 'bc' &&
        (+a.text === 18000
          ? true
          : 'One flood costs 900000, and it happens 0.02 times a year: <code>echo "900000 * 0.02" | bc</code>'),
      onPass() {
        state.sums = 2;
        say('<b>18000</b> a year. The quiet river is worse than the thief.');
        crane('You cannot patch a river. So?');
      },
    },
    { choice: 'river' },
    {
      goal: "Read Priya's draft of the rules",
      hint: 'cat policy-draft.txt',
      onStart() {
        crane('Now the rules. Who may do what?');
        tip('Priya wrote something at midnight: <code>cat policy-draft.txt</code>');
        state.seen.push('policy-draft.txt');
        buttons();
      },
      check: (a) => a.read.includes('policy-draft.txt'),
      onPass() {
        crane('"Should try." "Careful." "If possible." How do I check if you did that?');
        priya("You can't.");
        crane('Then it is not a rule. It is a wish.');
        tip(
          'A <b>policy</b> says <b>who</b> must do <b>what</b>, and from <b>when</b>, so that anybody can check it. Write one line into a new file: <code>echo "All staff must use two-step sign-in from 1 February." > policy.txt</code>',
        );
      },
    },
    {
      goal: 'Write a rule about two-step sign-in that somebody can check, in policy.txt',
      hint: 'echo "All staff must use two-step sign-in from 1 February." > policy.txt',
      learn: 'security policy',
      onStart: () =>
        buttons('echo', '"All staff must use two-step sign-in from 1 February."', '> policy.txt'),
      check(a) {
        const rule: string = state.here('policy.txt')?.t || '';
        if (a.target !== 'policy.txt' || !rule) return false;
        if (/\b(should|try|maybe|possible|careful|please)\b/i.test(rule))
          return 'Ms Crane underlines a word. "Should" and "try" cannot be checked. Use <b>must</b>.';
        if (!/two.?(step|factor)|\b(mfa|2fa)\b/i.test(rule))
          return 'What do they have to do? This rule is about <b>two-step sign-in</b>.';
        if (!/\b(all|every\w*|everybody|staff|nobody)\b/i.test(rule))
          return 'Who? Say it: <b>all staff</b>, or everybody.';
        if (!/\bmust\b|\bhas to\b|\bhave to\b|\buses?\b/i.test(rule))
          return 'Say it so that nobody can misunderstand it: they <b>must</b>.';
        return /\d|today|now|monday|february/i.test(rule) || 'And from when? Give it a date.';
      },
      onPass() {
        state.ruled = true;
        say('Ms Crane reads it, and looks for something to underline. There is nothing.');
        crane('And how do I know that these logs are real? You could have changed them.');
        say(
          'On Thursday, you made a <b>fingerprint</b> of every log, with sha256sum, and saved them all in one file.',
        );
        state.seen.push('evidence.sha256', 'firewall.log', 'signin.log');
        tip(
          'With <code>-c</code>, it makes the fingerprints again, and compares: <code>sha256sum -c evidence.sha256</code>',
        );
      },
    },
    {
      goal: 'Prove that nobody has touched the logs',
      hint: 'sha256sum -c evidence.sha256',
      learn: 'sha256sum -c',
      onStart: () => buttons('sha256sum -c', 'evidence.sha256'),
      check: (a) =>
        a.ok && a.name === 'sha256sum' && a.args.includes('-c') && a.text.includes('FAILED'),
      onPass() {
        state.proof = 'bad';
        say(
          '<b>firewall.log: FAILED.</b>',
          'You did not expect that. Ms Crane has not seen it yet. She is looking for her pencil.',
        );
      },
    },
    { choice: 'failed' },
    {
      goal: 'Put the real firewall.log back, and check again',
      hint: 'cp backup/firewall.log firewall.log',
      hintText: () =>
        state.here('firewall.log')?.t === WALL
          ? 'The real one is back. Check again: <code>sha256sum -c evidence.sha256</code>'
          : 'First <code>cp backup/firewall.log firewall.log</code>, and then <code>sha256sum -c evidence.sha256</code>',
      onStart() {
        tip(
          'There is a copy from Thursday in the folder <code>backup</code>: <code>cp backup/firewall.log firewall.log</code>. Then check again.',
        );
        buttons('cp', 'backup/firewall.log', 'firewall.log', 'sha256sum -c', 'evidence.sha256');
      },
      check(a) {
        if (!a.ok) return false;
        const real = state.here('firewall.log')?.t === WALL;
        if (a.name === 'cp')
          return real
            ? 'The real one is back. Now prove it: <code>sha256sum -c evidence.sha256</code>'
            : 'That is not the one. Copy it from the backup: <code>cp backup/firewall.log firewall.log</code>';
        if (a.name !== 'sha256sum' || !a.args.includes('-c')) return false;
        if (a.text.includes('FAILED'))
          return 'Still not the same file. <code>cp backup/firewall.log firewall.log</code>';
        return (
          real || 'It says OK, but only because you changed the fingerprints. That proves nothing.'
        );
      },
      onPass() {
        state.proof = 'good';
        say('<b>firewall.log: OK. signin.log: OK.</b> Two short lines. You could frame them.');
        word('chain of custody');
        crane(
          'One last thing. Your report. How will the insurance company know that it is from you?',
        );
        say('"Monday," you say.');
        tip(
          'Sign it with your own <b>private key</b>. <code>--detach-sign</code> puts the signature in a file next to it: <code>gpg --detach-sign report.txt</code>',
        );
        state.seen.push('report.txt');
      },
    },
    {
      goal: 'Sign your report',
      hint: 'gpg --detach-sign report.txt',
      learn: 'gpg --detach-sign',
      onStart: () => buttons('gpg --detach-sign', 'report.txt'),
      check: (a) =>
        a.ok &&
        (state.here('report.txt.sig')
          ? true
          : a.name === 'gpg' && 'It is the report that needs a signature: <code>report.txt</code>'),
      onPass() {
        state.signed = true;
        say(
          'Two lights come through the fog. A <b>green</b> van stops at the back gate. A woman gets out, and holds up a paper that Fenwick signed. You check the signature. You check it twice.',
          'It is good. It is Ines.',
          'Biscuit looks at you, and at Ms Crane. Then he gives her the stapler.',
        );
        word('residual risk');
        crane('So. One question, and I want a short answer. Is this zoo safe?');
      },
    },
    { choice: 'end' },
  ],
  choices: {
    guard: {
      options: [
        [
          'Yes. You can never be too safe',
          () => {
            changeMeter(-3);
            crane(
              'You would pay 12000 so that you do not lose 5000. I will sell you an umbrella for a million.',
            );
          },
        ],
        [
          'No. It costs more than the problem',
          () => {
            state.trust++;
            crane('Now you sound like an insurance company. It is meant as a compliment.');
          },
        ],
        [
          'Then close the website',
          () => {
            changeMeter(-3);
            crane(
              'That works. It also sells all of your tickets. You would lose far more than 5000.',
            );
          },
        ],
      ],
      after() {
        say(
          'You update it every month instead, and keep it in its own room. That costs one hour, and makes a break-in much less likely.',
        );
        crane('And now the river.');
      },
    },
    river: {
      options: [
        [
          'Accept it. It will probably not happen this year',
          () => {
            changeMeter(-3);
            crane('For the karaoke password, yes. For 900000, no. Can you pay that?');
          },
        ],
        [
          'Transfer it. Let an insurance company pay',
          () => {
            state.trust++;
            say('Ms Crane looks at you. You look at Ms Crane.');
            crane('That would be us.');
          },
        ],
        [
          'Move the river',
          () => {
            changeMeter(-3);
            crane('I have it in writing that somebody tried. In 1911.');
          },
        ],
      ],
      after() {
        learn('risk register');
        tip(
          'There are four answers to every risk. <b>Avoid</b>: stop doing it. <b>Mitigate</b>: make it smaller. <b>Transfer</b>: let somebody else pay, such as an insurance company. <b>Accept</b>: live with it, in writing.',
        );
      },
    },
    failed: {
      options: [
        [
          'Make a new fingerprint, so that it says OK',
          () => {
            state.trust--;
            changeMeter(-3);
            say('Your hands are on the keyboard. Then you hear her voice, right behind you.');
            crane(
              'That would work. I would never know. And after that, nothing you say is worth anything.',
            );
          },
        ],
        [
          'Show it to her, now',
          () => {
            state.trust++;
            crane('Thank you. In nineteen years, you are the third one.');
          },
        ],
        [
          'Delete firewall.log. Nobody will miss it',
          () => {
            state.trust--;
            changeMeter(-3);
            crane('I already counted them. There are two.');
          },
        ],
      ],
      after() {
        say('Behind you, somebody coughs.');
        priya(
          'That was me. There was a small d in "director". I made it a big one. It looked rude.',
        );
        crane('One letter. And now nobody can prove that you did not change more.');
      },
    },
    end: {
      options: [
        [
          'Yes. Completely',
          () => {
            finish('sure');
          },
        ],
        [
          'No. But we know where, and what we do about it',
          () => {
            state.trust++;
            finish('honest');
          },
        ],
        [
          'Ask me again next year',
          () => {
            finish('again');
          },
        ],
      ],
    },
  },
  endings: {
    sure: [
      'Completely',
      '"Completely," says Ms Crane. She turns back three pages. "Thermometer. Telnet. No password. Completely." She closes the notebook. You get your insurance, for one year, at a price that makes the director sit down. Next January she will come back. She will bring the chair.',
    ],
    honest: [
      'The third zoo',
      '"No," says Ms Crane slowly, as if she wants to hear how it sounds. She takes out the very small pencil, and writes one word. Then she gives you the pencil. "Twelve zoos," she says. "We insure three of them."',
    ],
    again: [
      'Every year',
      '"That is the right idea," says Ms Crane, "and not an answer." But she smiles. It is quick, and Priya will say later that it was the light. You get your insurance, and an appointment: every January, for ever. Security is not something that you finish.',
    ],
  },
  outro() {
    say(
      'The green van goes up the hill, with one red tail against the back window. In the office, it is very quiet. Then the printer starts by itself.',
      'It prints one page. In the middle of it, there is a paw.',
    );
  },
};
