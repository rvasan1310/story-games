/**
 * The Inspector: part 3 of the zoo.
 *
 * Its five chapters follow the five areas of the Security+ exam (SY0-701):
 *   1. General security concepts   2. Threats and weak spots   3. Security architecture
 *   4. Security operations         5. Running a security program
 * The first one is in this file. The others have a file each, named after their day.
 */
import { changeMeter, say, tip, word } from '../../engine/print';
import { folder } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { certificate, signature } from './commands';
import { FENWICK, FORGED, PORTAL, REPLY, ROUTE, VAULT } from './evidence';
import { friday } from './friday';
import { buttons, crane, from, priya, text } from './people';
import { thursday } from './thursday';
import { tuesday } from './tuesday';
import { wednesday } from './wednesday';

export const glossary: Record<string, string> = {
  'CIA triad': 'confidentiality, integrity, availability: secret, unchanged, and there when needed',
  encryption: 'turns something into nonsense that only a key can turn back',
  'gpg -c': 'locks a file with a passphrase, and makes a copy that ends in .gpg',
  'shred -u': 'overwrites a file with nonsense, and then removes it',
  'symmetric, asymmetric': 'one key for both ways, or a pair: one locks and the other opens',
  'public key': 'the half that you give to everybody. It locks things for you',
  'private key': 'the half that you never share. It opens what the public key locked',
  'gpg --list-keys': 'shows whose public keys you have',
  'gpg -e -r': 'locks a file so that only one person can open it',
  'digital signature': 'proves who wrote something, and that nobody changed it',
  'gpg --verify': 'checks a signature',
  certificate: 'says who a website belongs to, and who vouches for that',
  'openssl x509': 'reads a certificate',
  'nmap -sn': 'asks a whole network who is there',
  nmap: 'shows which ports of a computer are open',
  'nmap -sV': 'also asks which version is behind each port',
  'CVE, CVSS': 'the number of a known hole, and how bad it could be, from 0 to 10',
  'apt install --only-upgrade': 'puts in the new version of one program',
  'nc -zv': 'knocks on one port of one computer, and says if it opens',
  segmentation: 'many small networks with doors between them, instead of a big one',
  'ufw default deny routed': 'closes everything between the networks',
  'ufw route allow': 'opens one door: from whom, to whom, on which port',
  'least privilege': 'everybody gets what they need for their work, and nothing more',
  'ufw show added': 'lists every rule that you have made',
  SIEM: 'keeps the logs of every computer in one place, so that you can search them',
  'splunk search': 'asks the SIEM a question',
  'stats count by': 'counts the events for each user, address or source',
  'stats dc': 'counts how many different values there are',
  '| where': 'keeps only the lines with a big enough number',
  'incident response': 'prepare, detect, analyze, contain, eradicate, recover, learn',
  'risk register': 'a list of what could go wrong, how bad, how often, and who takes care of it',
  'SLE, ARO, ALE': 'the loss from one time, times per year, and the loss per year',
  bc: 'a calculator. Hand it a sum with a pipe',
  'security policy': 'a rule that says who must do what, so that it can be checked',
  'sha256sum -c': 'checks files against a list of fingerprints',
  'gpg --detach-sign': 'signs a file with your private key',
};

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'The lock and the key',
    line: 'An inspector has one week to decide if the zoo is safe. She begins with your secrets.',
    look: 'ledger',
    room: 'desk',
    teach: ['CIA triad', 'encryption', 'public key', 'digital signature', 'certificate'],
    cwd: ['office'],
    know: ['ls', 'cat'],
    files: () =>
      folder({
        'vault.txt': text(VAULT),
        'route.txt': text(ROUTE),
      }),
    intro() {
      say(
        'Monday, nine in the morning. After two break-ins, the insurance company has sent somebody. She has a grey coat, a grey suitcase and a very small pencil.',
      );
      crane(
        'Odette Crane. I have inspected eleven zoos. We still insure two of them. You have until Friday.',
      );
      say(
        'Friday is also the day that Biscuit moves to a new home. Biscuit is a red panda. He is asleep on your printer.',
      );
      crane('Show me where you keep the codes for the gates.');
      tip('They are in a file on your desk: <code>cat vault.txt</code>');
      state.seen.push('vault.txt');
    },
    steps: [
      {
        goal: 'Open the file with the gate codes',
        hint: 'cat vault.txt',
        learn: 'CIA triad',
        check: (a) => a.ok && a.text.includes('GATE CODES'),
        onPass() {
          crane('"Keep secret." With two exclamation marks. And anybody at this desk can read it.');
          say('She writes three letters in her notebook: C, I, A.');
          crane('Not the spies.');
          tip(
            '<b>Confidentiality</b>: only the right people can read it. <b>Integrity</b>: nobody has changed it. <b>Availability</b>: it is there when you need it. Almost everything in security protects one of these three.',
          );
          crane('We begin with C. How will you keep this one secret?');
        },
      },
      { choice: 'hide' },
      {
        goal: 'Lock the gate codes with a passphrase',
        hint: 'gpg -c vault.txt',
        learn: ['encryption', 'gpg -c'],
        onStart() {
          tip(
            '<b>Encryption</b> turns a file into nonsense, and only a key can turn it back. Here the key is a passphrase: <code>gpg -c vault.txt</code>',
          );
          buttons('gpg -c');
        },
        check: (a) =>
          a.ok &&
          (state.here('vault.txt.gpg')
            ? true
            : a.name === 'gpg' && 'That works. Now do it with <code>vault.txt</code>.'),
        onPass() {
          say(
            'It asks for a passphrase, twice. You choose four words that have nothing to do with each other: gravel, tuba, otter, Tuesday.',
          );
          tip('Now there is a second file. Look inside it: <code>cat vault.txt.gpg</code>');
          state.seen.push('vault.txt.gpg');
        },
      },
      {
        goal: 'Look at what a thief would see',
        hint: 'cat vault.txt.gpg',
        onStart: () => buttons('gpg -c'),
        check: (a) =>
          (a.ok && a.name !== 'gpg' && a.read.includes('vault.txt.gpg')) ||
          (a.ok &&
            a.name === 'gpg' &&
            a.text.includes('GATE CODES') &&
            'That opens it again, because you know the passphrase. Look at it without opening it: <code>cat vault.txt.gpg</code>'),
        onPass() {
          word('ciphertext');
          crane('Very nice. I cannot read a word of it.');
          say('She turns your screen a little, and points with the very small pencil.');
          crane('I can read this one, though.');
          tip(
            '<code>gpg</code> makes a locked <b>copy</b>. The first file, <code>vault.txt</code>, is still there. Destroy it: <code>shred -u vault.txt</code>',
          );
        },
      },
      {
        goal: 'Destroy the file that anybody can read',
        hint: 'shred -u vault.txt',
        onStart: () => buttons('shred -u'),
        learn: 'shred -u',
        check: () => !state.here('vault.txt'),
        onPass() {
          crane('And if you forget the four words?');
          say(
            "Then the codes are gone for everybody. You write the words on a card, and Priya locks it in the director's safe.",
          );
          tip(
            'That was the A, <b>availability</b>. A secret that nobody can open is not safe. It is lost.',
          );
          say('Your phone buzzes. Fenwick, the zoo that Biscuit is moving to, needs his route.');
          priya('Do not just email it. A red panda is worth more than my house.');
          crane('Your locked file needs a passphrase. How will Fenwick get it?');
          state.seen.push('route.txt');
        },
      },
      { choice: 'send' },
      {
        goal: 'See whose keys you have',
        hint: 'gpg --list-keys',
        learn: ['symmetric, asymmetric', 'public key', 'gpg --list-keys'],
        onStart() {
          tip(
            'One key that locks and opens is called <b>symmetric</b>. The other way is <b>asymmetric</b>, and it uses a pair. The <b>public key</b> only locks, so you can give it to everybody. The <b>private key</b> opens, and it never leaves home.',
          );
          tip('Fenwick sent you their public key last year. Check: <code>gpg --list-keys</code>');
          buttons('gpg --list-keys');
        },
        check: (a) => a.ok && a.text.includes('pubring'),
        onPass() {
          say('Two names: your own zoo, and Fenwick Wildlife Park.');
          tip(
            'Lock the route with <b>their</b> public key. <code>-e</code> means encrypt, and <code>-r</code> says who may open it: <code>gpg -e -r fenwick route.txt</code>',
          );
        },
      },
      {
        goal: 'Lock the route so that only Fenwick can open it',
        hint: 'gpg -e -r fenwick route.txt',
        onStart: () => buttons('gpg -e -r', 'fenwick'),
        learn: 'gpg -e -r',
        check(a) {
          const opens = state.here('route.txt.gpg')?.secret.opens;
          if (opens === 'fenwick') return true;
          if (!a.ok || !opens) return false;
          return opens === 'passphrase'
            ? 'That locks it with a passphrase, and Fenwick does not have one. Use their key: <code>-e -r fenwick</code>'
            : 'That locks it for your own zoo. Fenwick has to open it: <code>-r fenwick</code>';
        },
        onPass() {
          say('No passphrase this time. It did not even ask.');
          crane('Now open it again.');
          tip(
            '<code>-d</code> means decrypt, which opens a locked file: <code>gpg -d route.txt.gpg</code>',
          );
          state.seen.push('route.txt.gpg');
        },
      },
      {
        goal: 'Try to open it yourself',
        hint: 'gpg -d route.txt.gpg',
        onStart: () => buttons('gpg -d'),
        learn: 'private key',
        check: () => !!state.flags.locked_out,
        onPass() {
          say('It will not open. You locked it one minute ago, and you cannot get in.');
          tip(
            '<b>No secret key.</b> Only the <b>private key</b> opens it, and that is on a computer at Fenwick. Even if a thief steals this file from you, it is useless.',
          );
          say(
            'Ms Crane does not smile. But she puts down the pencil. You send the file.',
            'After lunch there are two answers from Fenwick, and they do not agree.',
          );
          const here = state.root.d.office.d;
          here['reply-1.txt'] = from(REPLY);
          here['reply-1.txt.sig'] = signature(REPLY);
          here['reply-2.txt'] = from(FORGED);
          here['reply-2.txt.sig'] = signature(REPLY);
          state.replies = true;
          state.seen.push('reply-1.txt', 'reply-2.txt');
          tip('Read both: <code>cat reply-1.txt</code> and <code>cat reply-2.txt</code>');
        },
      },
      {
        goal: 'Read both answers',
        hint: '',
        onStart: () => buttons(),
        hintText: () =>
          `Read the next one: <code>cat reply-${state.flags.first ? 2 : 1}.txt</code>`,
        check(a) {
          if (a.read.includes('reply-1.txt')) state.flags.first = true;
          if (a.read.includes('reply-2.txt')) state.flags.second = true;
          return !!(state.flags.first && state.flags.second);
        },
        onPass() {
          priya('Ines on Friday, or Neil on Thursday? They cannot both be right.');
          crane('That is the I. Integrity. Has somebody changed one of them?');
          tip(
            'Both came with a <b>digital signature</b>, in a file that ends in <code>.sig</code>. Fenwick makes it with their private key, and it fits one exact text. Anybody can check it with the public key: <code>gpg --verify reply-1.txt.sig reply-1.txt</code>',
          );
          state.seen.push('reply-1.txt.sig', 'reply-2.txt.sig');
        },
      },
      {
        goal: 'Check both signatures',
        hint: '',
        onStart: () => buttons('gpg --verify'),
        hintText() {
          const n = state.checked?.['reply-1.txt'] ? 2 : 1;
          return `First the signature, then the message: <code>gpg --verify reply-${n}.txt.sig reply-${n}.txt</code>`;
        },
        learn: ['digital signature', 'gpg --verify'],
        check(a) {
          const { 'reply-1.txt': one, 'reply-2.txt': two } = state.checked || {};
          if (one && two) return true;
          if (!a.ok || a.name !== 'gpg' || !(one || two)) return false;
          return one
            ? '<b>Good signature.</b> Fenwick wrote it, and nobody has changed a letter. Now the other one.'
            : '<b>BAD signature.</b> This text is not the one that Fenwick signed. Now the other one.';
        },
        onPass() {
          say(
            'The first one is good. The second one is <b>BAD</b>. Somebody took a real message from Fenwick, changed a few words, and hoped that nobody would check.',
          );
          priya('Neil. Who steals a panda and calls himself Neil?');
          word('non-repudiation');
          say('The false message also has a web address, for uploading the route.');
          crane('It has a little padlock in the browser. So it must be safe. Yes?');
          const here = state.root.d.office.d;
          here['portal.crt'] = certificate(PORTAL);
          here['fenwick.crt'] = certificate(FENWICK);
          state.seen.push('portal.crt', 'fenwick.crt');
        },
      },
      {
        goal: 'Find out who vouches for that website',
        hint: 'openssl x509 -in portal.crt -noout -subject -issuer',
        learn: ['certificate', 'openssl x509'],
        onStart() {
          tip(
            'The padlock comes from a <b>certificate</b>. The <b>subject</b> is who it belongs to, and the <b>issuer</b> is who vouches for them: <code>openssl x509 -in portal.crt -noout -subject -issuer</code>',
          );
          buttons('openssl x509 -in', '-noout', '-subject', '-issuer');
        },
        check(a) {
          if (!a.ok || a.name !== 'openssl') return false;
          if (!a.text.includes('issuer='))
            return 'That is only half of it. Add <code>-issuer</code> to see who vouches for them.';
          return a.args.includes('portal.crt')
            ? true
            : 'That is the real Fenwick site. A company called Harbour Trust checked them, and vouches for them. Now look at the other one: <code>portal.crt</code>';
        },
        onPass() {
          say('Subject: fenwick-transfers. Issuer: fenwick-transfers.');
          crane('And who says that they are who they say they are?');
          say('"They do," you say.');
          tip(
            'That is a <b>self-signed</b> certificate. The padlock means that nobody can listen in. It does not mean that you are talking to an honest person. For that, somebody you trust has to be the issuer.',
          );
          word('certificate authority');
          priya(
            'So a man called Neil wants to be at our back gate on Thursday, at five in the morning.',
          );
          crane('What will you do?');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      hide: {
        options: [
          [
            'Give it a boring name',
            () => {
              changeMeter(-3);
              crane('"holiday-photos-2009.txt". I always open that one first.');
            },
          ],
          [
            'Make it unreadable without a key',
            () => {
              state.trust++;
              say(
                'She does not say "good". She turns to a new page, which feels like the same thing.',
              );
            },
          ],
          [
            'Put it in a hidden folder',
            () => {
              changeMeter(-3);
              crane('Hidden is not locked. It takes me one command to see it.');
            },
          ],
        ],
      },
      send: {
        options: [
          [
            'Write it in the same email',
            () => {
              changeMeter(-3);
              crane('A locked box, with the key taped to the lid.');
            },
          ],
          [
            'Call them, and read it out',
            () => {
              crane('That works, for one zoo. You work with forty. Is there no better way?');
            },
          ],
          [
            'Do not send a passphrase at all',
            () => {
              state.trust++;
              say('For the first time, she looks interested.');
              crane('Go on.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Call Fenwick on the number we already have',
            () => {
              state.trust++;
              state.carry.called = 1;
              finish('call');
            },
          ],
          [
            'Answer Neil, and ask the police to come on Thursday',
            () => {
              state.carry.trap = 1;
              finish('trap');
            },
          ],
          [
            'Ignore it. We did not fall for it',
            () => {
              state.trust--;
              changeMeter(-3);
              finish('quiet');
            },
          ],
        ],
      },
    },
    endings: {
      call: [
        'The number on the wall',
        "You do not use the number in the message. You use the one that has been on the wall since 2019. Fenwick has had three strange calls this week, and thought that they were the only ones. By four o'clock, six zoos know about Neil.",
      ],
      trap: [
        'Thursday, five a.m.',
        "On Thursday, a grey van stops at the back gate with its lights off. There is no panda. There are two police officers, and Priya, with a flask of tea. Neil's real name is also Neil.",
      ],
      quiet: [
        'Not our problem',
        'Nothing happens at Larkspur. On Wednesday, a small zoo in the north gets the same message, with the same grey van. They do not know what a signature is. "You knew on Monday," says Ms Crane. She writes that down.',
      ],
    },
    outro() {
      say(
        'Ms Crane closes her notebook. On your printer, Biscuit turns over, and prints nine empty pages.',
      );
      crane('Secrets: acceptable. Tomorrow I will look for the holes.');
    },
  },
  2: tuesday,
  3: wednesday,
  4: thursday,
  5: friday,
};
