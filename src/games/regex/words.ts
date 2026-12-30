/** The words that people use for this, in the order that the story needs them. */
import type { Words, WordsAt } from '../../types';

export const words: Words = {
  // Chapter 1
  pattern: [
    'A description of the text that you are looking for.',
    'You do not have to know the exact text. It is enough to know what it looks like.',
    'Lantern   exactly this word\n\\d+       any number',
    '',
  ],
  metacharacter: [
    'A sign that does not mean itself, but something special.',
    'The dot, the star and the plus are the ones that you will need most.',
    'a    the letter a\n.    any one character',
    '',
  ],
  quantifier: [
    'It says how many times, and it belongs to what is right in front of it.',
    'Real text is not always the same length. A house number can be 7, or 120.',
    '\\d     one digit\n\\d+    one or more\n\\d{3}  exactly three',
    '',
  ],
  escape: [
    'A \\ in front of a sign takes its special meaning away.',
    'If you search for a price or a file name, you need a real dot.',
    '.     any character\n\\.    a real dot',
    '',
  ],
  // Chapter 2
  'character class': [
    'A list of characters in brackets. Exactly one of them has to be there.',
    'You decide what is allowed at this place, and nothing else fits.',
    '[ae]    a or e\n[0-9]   any digit\n[A-Z]   any capital letter',
    '',
  ],
  boundary: [
    'The place between a word and what is not a word. It is not a character.',
    'Without it, you find cat in the middle of education.',
    '\\bcat\\b\nfinds:  the cat sat\nnot:    education',
    '',
  ],
  validation: [
    'Checking if what somebody typed has the right form.',
    'Every form on a website does this, for phone numbers, dates and email addresses.',
    'KB-204   right\nKB-2o4   wrong, that is a letter o',
    '',
  ],
  // Chapter 3
  anchor: [
    'It says where, and not what: at the start, or at the end.',
    '"Error" at the start of a line is a problem. In the middle, it may be just a word.',
    '^Ada   the line starts with Ada\nT\\.$   the line ends with T.',
    '',
  ],
  optional: [
    'It may be there, and it does not have to be.',
    'People spell things in more than one way, and you want to find all of them.',
    'harbou?r   harbor, harbour\nhttps?     http, https',
    '',
  ],
  alternation: [
    'This or that. The computer tries them from left to right.',
    'One search instead of two, or of twenty.',
    'Bergen|Lisbon\ncat|dog|bird',
    '',
  ],
  // Chapter 4
  'lazy matching': [
    'Taking as little as possible. Normally, a pattern takes as much as it can.',
    'If one match swallows half of the page, this is usually what is missing.',
    '"a" and "b"\n".*"    "a" and "b"\n".*?"   "a"  "b"',
    '',
  ],
  'capture group': [
    'A part in round brackets. The computer remembers what was in it.',
    'You find a whole date, and still get the day, the month and the year by themselves.',
    '(\\d+)\\.(\\d+)\n03.11  ->  03 and 11',
    '',
  ],
  'search and replace': [
    'Finding something, and putting something else in its place.',
    'Every code editor can do this with patterns. A day of work becomes a minute.',
    'find:     (\\w+), (\\w+)\nreplace:  $2 $1\nQuill, Ada  ->  Ada Quill',
    '',
  ],
  // Chapter 5
  whitespace: [
    'Spaces, tabs and new lines: everything that you cannot see.',
    'Two texts look the same, and the computer says no. Very often, it is this.',
    '\\s     one of them\n\\s+    one or more',
    '',
  ],
  'false positive': [
    'Something that was found, and is not what you wanted.',
    'A pattern is only good if it finds the right ones and leaves the others alone. Test both.',
    '\\d+-\\d+\nfinds:      204-5511\nand also:   Shelf 12-3',
    '',
  ],
  'full match': [
    'The pattern has to fit the whole line, from ^ to $.',
    'For checking, a part is not enough. "abc 14 Harbor Rise" is not an address.',
    '^\\d+$\n14     yes\n14a    no',
    '',
  ],
};

/** Which words appear after which goal, chapter by chapter. */
export const wordsAt: WordsAt = {
  1: {
    'Find every "Lantern"': ['pattern'],
    'Find her last name, even where one letter is smudged': ['metacharacter'],
    'Find each whole house number': ['quantifier'],
    'Find "St." with a real dot, and not Stone or Stella': ['escape'],
  },
  2: {
    'Find gray and grey, with one pattern': ['character class'],
    'Find the postcodes, but not the pieces inside parcel numbers': ['boundary'],
    'Find the wrong characters: anything that is not a capital, a digit or a dash': ['validation'],
  },
  3: {
    'Find "Ada", but only at the start of a line': ['anchor'],
    'Find harbor and harbour, with one pattern': ['optional'],
    'Find the two ports that he names: Bergen or Lisbon': ['alternation'],
  },
  4: {
    'Find each quote by itself, with its marks': ['lazy matching'],
    'Find the dates, with a group ( ) around each of the three numbers': ['capture group'],
    'Write the new date: the year, then the month, then the day, with dashes': [
      'search and replace',
    ],
  },
  5: {
    'Find "Lantern Street", however many spaces are in between': ['whitespace'],
    'Find the phone numbers: three digits, a dash, and then three or four digits': [
      'false positive',
    ],
    'Find every complete address: number, two words, a comma, and a postcode. Nothing else on the line':
      ['full match'],
  },
};
