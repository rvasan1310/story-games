/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  'social engineering': [
    'Tricking a person, instead of breaking a computer.',
    'The best lock does not help if somebody opens the door. Most attacks begin like this.',
    '"Hello, this is IT. Your account closes today. What is your password?"',
    '',
  ],
  domain: [
    'The name of a website or of an email address. The real one comes right before the end.',
    'Anybody can write "IT Support" as their name. The domain is much harder to fake.',
    'larkspurzoo.example   real\nlarkspurz00.example   a trap',
    '',
  ],
  credentials: [
    'What you use to prove who you are: a name and a password, a key, or a code.',
    'With yours, a thief does not have to break in. They just sign in.',
    'Your front door key works for everybody who holds it.',
    '',
  ],
  // Chapter 2
  authentication: [
    'Proving who you are, for example with a password.',
    'It is not the same as authorization, which is about what you may do after that.',
    'Your passport proves who you are.\nYour ticket says what you may do.',
    '',
  ],
  'IP address': [
    'The number of a computer in a network, like a house number.',
    'Logs often do not know a name. They know an address, and that is where you start.',
    '10.0.8.9       inside the zoo\n203.0.113.77   somewhere outside',
    '',
  ],
  firewall: [
    'A guard between a network and the rest of the world. It has a list of who may pass.',
    'It stops a lot of attacks before anybody has to think about them.',
    'ufw deny from 203.0.113.77\nNobody from there gets in.',
    '',
  ],
  // Chapter 3
  'one-way function': [
    'Easy to do, and almost impossible to undo. A hash is one.',
    'A website can check your password without knowing it. If it is robbed, the thief only has hashes.',
    'You can turn an apple into juice. Try it the other way around.',
    '',
  ],
  'dictionary attack': [
    'Trying every word on a long list of common passwords.',
    'Computers try millions in a second. If yours is on the list, it is gone at once.',
    '123456\npassword\npenguin1',
    '',
  ],
  MFA: [
    'Two or more different proofs: something you know, something you have, or something you are.',
    'A stolen password alone is then not enough. It stops most stolen accounts.',
    'know:  a password\nhave:  your phone\nare:   your fingerprint',
    '',
  ],
  // Chapter 4
  integrity: [
    'Being sure that nothing has been changed, by mistake or on purpose.',
    'A file can look perfectly normal and still be wrong in one line.',
    'Same fingerprint: the same file.\nOther fingerprint: somebody was here.',
    '',
  ],
  'malicious code': [
    'Code that does something bad on purpose. One line is enough.',
    'It often hides inside a program that you trust.',
    'close_all --at 17:45   was there\nopen_all  --at 18:00   is there now',
    '',
  ],
  'least privilege': [
    'Everybody gets what they need for their work, and nothing more.',
    'If one account is stolen, the thief cannot do much with it.',
    'The person at the ticket window can sell tickets, and cannot open the gates.',
    '',
  ],
  // Chapter 5
  incident: [
    'Something that hurts your computers or your data, or is about to.',
    'At that moment nobody thinks clearly. That is why you write the plan before.',
    'A stolen laptop, a virus, or a gate that opens by itself.',
    '',
  ],
  ransom: [
    'Money that an attacker wants for stopping, or for giving your files back.',
    'Paying does not promise anything, and it pays for the next attack. Backups are the better answer.',
    '"All your files are locked. Pay within three days."',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'Read all three emails': ['social engineering', 'domain'],
    'Find out who opened the fake page': ['credentials'],
  },
  2: {
    'Count the failed sign-ins': ['authentication'],
    'Find the sign-ins that worked': ['IP address'],
    'Block the real attacker': ['firewall'],
  },
  3: {
    'Compare the fingerprints of a.txt and b.txt': ['one-way function'],
    "Check the vet's hash against the leaked list": ['dictionary attack'],
    "Lock the vet's account until she has a new password": ['MFA'],
  },
  4: {
    'Get both fingerprints, now and before': ['integrity'],
    'Find the line that changed': ['malicious code'],
    'Stop everybody else from changing it': ['least privilege'],
  },
  5: {
    'Read the plan': ['incident'],
    'Run three scripts, in the order you think is right': ['ransom'],
  },
};
