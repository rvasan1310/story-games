/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  account: [
    'Your contract with the cloud company. Everything that you rent is in it, and on its bill.',
    'Before you do anything, check that you are in the right one.',
    'Account 111122223333\nuser/you',
    '',
  ],
  'virtual machine': [
    'A computer that only exists as a program, inside a much bigger one. AWS says instance.',
    'You can have a new one in a minute, and give it back in the evening.',
    'One big building, and you rent a room in it.',
    '',
  ],
  AWS: [
    'Amazon Web Services, the biggest cloud company. Azure and Google Cloud work in a similar way.',
    'The names are different, and the ideas are the same. If you know one, you learn the next one quickly.',
    'AWS    EC2, S3\nAzure  Virtual Machines, Blob Storage',
    '',
  ],
  // Chapter 2
  'object storage': [
    'A place for files of any size, with a name for each one. S3 is the one from AWS.',
    'It is cheap, it never gets full, and a web page can show the files from there.',
    'photos, videos, backups, old bills',
    '',
  ],
  URI: [
    'An address that also says what kind of place it is.',
    'The same command can copy to your disk or to the cloud. This tells it which.',
    's3://odile-cake-photos/cake.jpg\nin S3, this bucket, this file',
    '',
  ],
  'data leak': [
    'Private information that strangers can see.',
    'Very often nobody broke in. Somebody left a bucket open by mistake.',
    'A list of customers in a public bucket. The first one to find it is not your friend.',
    '',
  ],
  'shared responsibility': [
    'The cloud company takes care of the building and the machines. You take care of what you put in, and who may see it.',
    '"It is in the cloud" does not mean that it is safe.',
    'They: walls, power, disks\nYou:  passwords, rules, data',
    '',
  ],
  // Chapter 3
  secret: [
    'A password or a key that a program uses.',
    'Programs search GitHub for them all day. A key that was online for a minute is burned.',
    'Not in the code. In a file that Git ignores, or in a password store.',
    '',
  ],
  'key rotation': [
    'Changing a key for a new one, from time to time or when it was seen by somebody.',
    'You can switch the old one off first and delete it later, in case something still needs it.',
    '1  make a new key\n2  use it everywhere\n3  switch the old one off',
    '',
  ],
  'read-only': [
    'You may look, and you may not change or delete.',
    'Most people and programs need no more than that. Then a mistake cannot do much.',
    'AmazonS3ReadOnlyAccess\nBo can see the cakes.',
    '',
  ],
  // Chapter 4
  'cost monitoring': [
    'Looking at what you spend, before the bill comes. Clouds can send you an alert.',
    'Nobody tells you that a machine is still running. It just gets more expensive.',
    '"Tell me when it is more than 50 dollars."',
    '',
  ],
  cryptojacking: [
    "Using somebody else's computers in secret to make digital money.",
    'It is one of the first things that thieves do with a stolen key. You pay, and they earn.',
    'Three big machines in Sydney. You have never been to Sydney.',
    '',
  ],
  'clean up': [
    'Deleting what you do not need any more.',
    'Off is not always free. A stopped machine still pays for its disk.',
    'stop        off, and still there\nterminate   gone',
    '',
  ],
  // Chapter 5
  capacity: [
    'How much you can handle at the same time.',
    'Too little, and people see an error. Too much, and you pay for nothing.',
    'One shop assistant, and sixty people in the queue.',
    '',
  ],
  'high availability': [
    'It keeps working, even when a part of it breaks.',
    'Things break every day, somewhere. The trick is that nobody notices.',
    'Two shops in two streets. If one has no power, the other one sells the bread.',
    '',
  ],
  elasticity: [
    'Growing when it is busy, and shrinking when it is quiet, by itself.',
    'You pay for the busy hour, and not for the busy hour all year.',
    '20:00   2 copies\n21:00   6 copies\n23:00   2 copies',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'Ask the cloud who you are': ['account'],
    'List the computers you rent': ['virtual machine'],
    'Make us-east-1 your normal region': ['AWS'],
  },
  2: {
    'See which buckets there are': ['object storage'],
    'Copy cake.jpg and bread.jpg into your bucket': ['URI'],
    'Find out if odile-recipes is public': ['data leak'],
    'Take away the rule that lets strangers in': ['shared responsibility'],
  },
  3: {
    'Read the warning': ['secret'],
    'Switch off the key from the email, and only that one': ['key rotation'],
    'Let Bo look at files (AmazonS3ReadOnlyAccess), and take away AdministratorAccess': [
      'read-only',
    ],
  },
  4: {
    'Put the bill in order of cost': ['cost monitoring'],
    'See what is running in ap-southeast-2': ['cryptojacking'],
    'Delete all three machines in ap-southeast-2': ['clean up'],
  },
  5: {
    'See how many copies of the shop there may be': ['capacity'],
    'Spread the shop over two buildings, us-east-1a and us-east-1b': ['high availability'],
    'Allow between 2 and 8 copies': ['elasticity'],
  },
};
