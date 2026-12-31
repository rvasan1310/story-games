/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  phishing: [
    '',
    '"Your package is waiting. Pay $1 now." It wants your card, and there is no package.',
    'A message is in a hurry, and wants a password, money or a click.',
  ],
  "sender's address": [
    '',
    'help@mybank.com.account-check.example is not from mybank.com. Read the end of the address first.',
    'A message says that it comes from your bank, your school or your boss.',
  ],
  grep: [
    'grep "Failed password" auth.log',
    'Shows only the sign-ins that went wrong.',
    'You want to know if somebody is trying to get in.',
  ],
  '| wc -l': [
    'grep "Failed password" auth.log | wc -l',
    'Answers with a number: how many times it went wrong.',
    'Three wrong passwords are a tired person. Three thousand are a robot.',
  ],
  'brute force': [
    '',
    '1234, password, summer... A program can try thousands of them while you read this.',
    'You see many failed sign-ins from one address, and then one that works.',
  ],
  'ufw deny from': [
    'sudo ufw deny from 203.0.113.9',
    'Blocks everything that comes from that address.',
    'One address is attacking you, and you want it to stop now.',
  ],
  hash: [
    '',
    'A good website does not keep your password. It keeps the fingerprint, and compares.',
    'You want to check something without keeping the secret itself.',
  ],
  sha256sum: [
    'sha256sum photo.jpg',
    'Prints 64 letters and numbers. Change one dot in the photo, and all of them are different.',
    'You want to know if a file is still exactly the same, or if a download is the real one.',
  ],
  passphrase: [
    '',
    '"correct" is weak. Four random words, like "lamp river tuba snow", are strong, and easy to remember.',
    'You need a password that you have to type by yourself.',
  ],
  'usermod -L': [
    'sudo usermod -L sam',
    'Locks the password of sam. With -U, it is open again.',
    "Somebody stole Sam's password, and you need time to think.",
  ],
  'two-step sign-in': [
    '',
    'The thief has your password, but not your phone. So they cannot get in.',
    'Turn it on for your email first. Every other password can be reset from there.',
  ],
  diff: [
    'diff old.conf new.conf',
    'Shows only the lines that are different.',
    'Something changed in a long file, and nobody says what.',
  ],
  'chmod o-w': [
    'chmod o-w gates.conf',
    'Other people can no longer change gates.conf.',
    'You find an important file that anybody can write to.',
  ],
  contain: [
    '',
    'Take the infected laptop off the wifi first. Then find out what happened.',
    'Something bad is happening right now.',
  ],
  evidence: [
    'cp auth.log auth-copy.log',
    'Keeps a copy of the log, before anybody cleans up.',
    'You want to know later how they got in.',
  ],
  backup: [
    'cp -r photos /media/usb/photos',
    'Copies the whole folder to a USB drive.',
    'Before anything goes wrong. Afterwards, it is too late.',
  ],
};
