/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

/** Keeps backslashes as they are, for regex. */
const r = String.raw;

export const examples: Examples = {
  'plain text': [
    'cat',
    'Finds "cat" in "a cat", and also in "category".',
    'You know exactly what you are looking for.',
  ],
  '.': ['c.t', 'Finds cat, cot and c-t.', 'One letter could be anything, or is hard to read.'],
  [r`\d`]: [
    r`\d`,
    'In "Room 42", it finds the 4 and the 2.',
    'You are looking for numbers, and it does not matter which.',
  ],
  '+': [
    r`\d+`,
    'In "Room 42", it finds 42 as one piece.',
    'You do not know how long it is, but there is at least one.',
  ],
  [r`\.`]: [
    r`\d+\.\d+`,
    'Finds 3.14, and not 3x14.',
    'You mean a real dot, like in a price or a file name.',
  ],
  '[abc]': ['gr[ae]y', 'Finds gray and grey.', 'There are two or three ways to write something.'],
  '[A-Z]': [
    '[A-Z][a-z]+',
    'Finds words like Rome and Ada, with a capital at the start.',
    'You are looking for names.',
  ],
  '{3}': [
    r`\d{3}-\d{4}`,
    'Finds 555-0142.',
    'You know how long it has to be, like a phone number.',
  ],
  [r`\b`]: [
    r`\bcat\b`,
    'Finds cat, and not category.',
    'You want the whole word, and not a piece of another one.',
  ],
  '[^abc]': [r`[^0-9]`, 'In "12a4", it finds the a.', 'You want to find what does not belong.'],
  '^': [
    '^Error',
    'Finds Error, but only at the start of a line.',
    'In a log, the first word says what kind of line it is.',
  ],
  $: [
    r`\.jpg$`,
    'Finds .jpg, but only at the end of a line.',
    'You have a list of files, and want one kind.',
  ],
  '?': ['colou?r', 'Finds color and colour.', 'Something may be there, or not.'],
  '|': ['cat|dog', 'Finds cat, and finds dog.', 'You are looking for one of a few words.'],
  '.*': [
    'Total.*',
    'Finds "Total: 45 dollars": the word, and the rest of the line.',
    'You know how it begins, and want everything after it.',
  ],
  greedy: [
    '<.*>',
    'In "<b>hi</b>", it takes all of it, and not only <b>.',
    'Your pattern finds much more than you wanted.',
  ],
  '.*?': [
    '<.*?>',
    'In "<b>hi</b>", it finds <b>, and then </b>.',
    'You want to stop at the first end, and not at the last one.',
  ],
  '()': [
    r`(\d+):(\d+)`,
    'In "17:45", it finds the time, and remembers 17 and 45.',
    'You need the pieces, and not only the whole thing.',
  ],
  $1: [
    '$2 $1',
    'After (\\w+) (\\w+) has found "Ada Quill", this turns it into "Quill Ada".',
    'You want to change the order of things in a thousand lines at once.',
  ],
  [r`\w`]: [
    r`\w+`,
    'In "red-hot tea", it finds red, hot and tea.',
    'You are looking for words, and do not care which.',
  ],
  [r`\s`]: [
    r`bus\s+stop`,
    'Finds "bus stop", even with five spaces in between.',
    'People, and scanners, are not careful with spaces.',
  ],
  '{2,4}': [
    r`\b\d{2,4}\b`,
    'Finds 42 and 2026, and not 7.',
    'The length can change a little, and not too much.',
  ],
  'piece by piece': [
    r`^\d+ \w+ \w+$`,
    'First \\d+, then a space and \\w+, then one more. At the end, it finds "14 Harbor Rise".',
    'The pattern is long. Test each piece before you add the next one.',
  ],
};
