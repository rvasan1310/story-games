/** The review quiz for The Inspector. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

export const review: Review = {
  intro:
    'Ms Crane is having lunch. She has left a page of questions on your keyboard. No hints this time.',
  reference: `tickets.txt        the plan for the summer concert
tickets.txt.sig    its signature
ferry.crt          the certificate of a ferry company
You have the public keys of: harbour, museum`,
  check: commandCheck('gpg shred openssl cat ls grep rm cp mv less diff sha256sum'.split(' ')),
  questions: [
    // Chapter 1
    {
      id: 'lock',
      chapter: 1,
      idea: 'gpg -c',
      ask: 'Lock tickets.txt with a passphrase.',
      answer: 'gpg -c tickets.txt',
      accept: /^gpg (-c|--symmetric) tickets\.txt$/,
    },
    {
      id: 'triad',
      chapter: 1,
      idea: 'CIA triad',
      ask: 'Somebody secretly changed the price list on your website. Which of the three was broken?',
      options: ['Confidentiality', 'Integrity', 'Availability', 'None, because nothing was stolen'],
      answer: 'Integrity',
      why: 'Integrity means that nobody has changed it. Secret is confidentiality, and "there when you need it" is availability.',
    },
    {
      id: 'recipient',
      chapter: 1,
      idea: 'gpg -e -r',
      ask: 'Lock tickets.txt so that only the museum can open it.',
      answer: 'gpg -e -r museum tickets.txt',
      accept:
        /^gpg (((-e|--encrypt) (-r|--recipient)|-er) museum tickets\.txt|(-r|--recipient) museum (-e|--encrypt) tickets\.txt|(-e|--encrypt) tickets\.txt (-r|--recipient) museum)$/,
    },
    {
      id: 'which-key',
      chapter: 1,
      idea: 'public key',
      ask: 'You want to send a secret to the museum. Which key do you lock it with?',
      options: [
        "The museum's public key",
        "The museum's private key",
        'Your own public key',
        'Your own private key',
      ],
      answer: "The museum's public key",
      why: 'Anybody can lock with it. Only their private key opens it again, and they never give that away.',
    },
    {
      id: 'verify',
      chapter: 1,
      idea: 'gpg --verify',
      ask: 'Check that nobody has changed tickets.txt since it was signed.',
      answer: 'gpg --verify tickets.txt.sig tickets.txt',
      accept: /^gpg --verify tickets\.txt\.sig( tickets\.txt)?$/,
    },
    {
      id: 'signature',
      chapter: 1,
      idea: 'digital signature',
      ask: 'What does a good signature prove?',
      options: [
        'That nobody else has read the message',
        'Who wrote it, and that it was not changed',
        'That what it says is true',
        'That it was sent today',
      ],
      answer: 'Who wrote it, and that it was not changed',
      why: 'A signature does not hide anything, and an honest person can still be wrong.',
    },
    {
      id: 'private',
      chapter: 1,
      idea: 'private key',
      ask: 'The museum asks for your private key, "to make things easier". What do you do?',
      options: [
        'Send it, but encrypted',
        'Send it by post',
        'Never send it. They only need the public one',
        'Send half of it',
      ],
      answer: 'Never send it. They only need the public one',
      why: 'Whoever has your private key can open your secrets, and sign as you.',
    },
    {
      id: 'issuer',
      chapter: 1,
      idea: 'openssl x509',
      ask: 'Show who vouches for ferry.crt, and nothing else.',
      answer: 'openssl x509 -in ferry.crt -noout -issuer',
      accept:
        /^openssl x509 (?=.*-in ferry\.crt)(?=.*-noout)(?=.*-issuer)(-in ferry\.crt ?|-noout ?|-issuer ?){3}$/,
    },
    {
      id: 'padlock',
      chapter: 1,
      idea: 'certificate',
      ask: 'A website has a padlock, and its certificate is self-signed. What do you know?',
      options: [
        'The site is safe to use',
        'The site has a virus',
        'Nobody can listen in, but nobody vouches for them either',
        'The site belongs to the government',
      ],
      answer: 'Nobody can listen in, but nobody vouches for them either',
      why: 'The padlock is about the line, and not about the person at the other end.',
    },
    {
      id: 'shred',
      chapter: 1,
      idea: 'shred -u',
      ask: 'You have a locked copy. Destroy tickets.txt itself.',
      answer: 'shred -u tickets.txt',
      accept: /^shred (-u|--remove|-[vzn0-9]*u[vz]*) tickets\.txt$/,
    },
    {
      id: 'pair',
      chapter: 1,
      idea: 'symmetric, asymmetric',
      ask: 'What is the big problem with one shared key?',
      options: [
        'It is too slow for big files',
        'You have to get the key to the other person safely',
        'It stops working after a year',
        'It can only be used for text',
      ],
      answer: 'You have to get the key to the other person safely',
      why: 'That is what a pair of keys solves. The half that travels is not a secret.',
    },
    {
      id: 'keys',
      chapter: 1,
      idea: 'gpg --list-keys',
      ask: 'Show whose public keys you have.',
      answer: 'gpg --list-keys',
      accept: /^gpg (--list-keys|-k|--list-public-keys)$/,
    },
    {
      id: 'nonsense',
      chapter: 1,
      idea: 'encryption',
      ask: 'A thief copies your encrypted file, but not the key. What do they have?',
      options: ['Everything', 'The first few lines', 'Nonsense', 'Your passphrase'],
      answer: 'Nonsense',
      why: 'That is the point of it. It does not matter who has the file. It matters who has the key.',
    },
  ],
};
