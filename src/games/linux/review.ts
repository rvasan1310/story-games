/** The Linux review quiz. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

export const review: Review = {
  intro:
    'Back on Earth, your first job is an old library with one very old computer. No hints this time.',
  reference: `Files here:
books.txt    visits.log    open.sh
notes.txt    draft.txt     letters/`,
  check: commandCheck(
    'ls cat less more cd grep chmod who w users ps kill pkill tail head find mv cp echo printf sh bash pwd rm mkdir touch sudo wc sort'.split(
      ' ',
    ),
  ),
  questions: [
    // Chapter 1
    {
      id: 'hidden',
      chapter: 1,
      idea: 'ls -a',
      ask: 'Show everything in this folder, including hidden files.',
      answer: 'ls -a',
      accept: /^ls (-[lh]*a[lh]*|-A|-l -a|-a -l|--all)( \.)?$/,
    },
    {
      id: 'grep',
      chapter: 1,
      idea: 'grep',
      ask: 'Show only the lines in books.txt that contain the word dragon.',
      answer: 'grep dragon books.txt',
      accept:
        /^(grep( -[inw]+)? "?dragon"? books\.txt|cat books\.txt \| grep( -[inw]+)? "?dragon"?)$/,
    },
    {
      id: 'execute',
      chapter: 1,
      idea: 'chmod +x',
      ask: 'Let open.sh run as a program.',
      answer: 'chmod +x open.sh',
      accept: /^chmod ([ugoa]*\+r?x|7[0-7][0-7]) open\.sh$/,
    },
    {
      id: 'run',
      chapter: 1,
      idea: './file',
      ask: 'open.sh is allowed to run now. Run it.',
      answer: './open.sh',
      accept: /^(ba)?sh (\.\/)?open\.sh$/,
    },
    {
      id: 'cat',
      chapter: 1,
      idea: 'cat',
      ask: 'Read the file books.txt.',
      answer: 'cat books.txt',
      accept: /^(cat|less|more) (\.\/)?books\.txt$/,
    },
    {
      id: 'cd',
      chapter: 1,
      idea: 'cd',
      ask: 'Go into the letters folder.',
      answer: 'cd letters',
      accept: /^cd (\.\/)?letters\/?$/,
    },
    {
      id: 'ls',
      chapter: 1,
      idea: 'ls',
      ask: 'See what is in this folder.',
      answer: 'ls',
      accept: /^ls( -\w+)?( \.)?$/,
    },
    // Chapter 2
    {
      id: 'ps',
      chapter: 2,
      idea: 'ps aux',
      ask: 'List every program that is running.',
      answer: 'ps aux',
      accept: /^ps (-?aux|-ef|-e|-A)$/,
    },
    {
      id: 'kill',
      chapter: 2,
      idea: 'kill',
      ask: 'A program with the number 412 is stuck. Stop it.',
      answer: 'kill 412',
      accept: /^kill( -\w+)? 412$/,
    },
    {
      id: 'who',
      chapter: 2,
      idea: 'who',
      ask: 'See who is logged in right now.',
      answer: 'who',
      accept: /^(who( -\w+)?|w|users)$/,
    },
    // Chapter 3
    {
      id: 'pipe',
      chapter: 3,
      idea: '|',
      ask: 'List every running program, but show only the lines that contain the word backup.',
      answer: 'ps aux | grep backup',
      accept: /^ps (-?aux|-ef|-e|-A) \| grep( -[inw]+)? "?backup"?$/,
    },
    {
      id: 'find',
      chapter: 3,
      idea: 'find',
      ask: 'Find a file called map.txt, in this folder or any folder inside it.',
      answer: 'find . -name map.txt',
      accept: /^find( \.\/?)?( -type f)? -i?name "?map\.txt"?$/,
    },
    {
      id: 'tail',
      chapter: 3,
      idea: 'tail',
      ask: 'Show only the last lines of visits.log.',
      answer: 'tail visits.log',
      accept: /^tail( -n ?\d+| -\d+)? visits\.log$/,
    },
    // Chapter 4
    {
      id: 'owners',
      chapter: 4,
      idea: 'ls -l',
      ask: 'See who owns the files here, and what each person is allowed to do with them.',
      answer: 'ls -l',
      accept: /^ls -[ah]*l[ah]*( \.)?$/,
    },
    {
      id: 'mv',
      chapter: 4,
      idea: 'mv',
      ask: 'Rename draft.txt to final.txt.',
      answer: 'mv draft.txt final.txt',
      accept: /^mv( -\w+)? (\.\/)?draft\.txt (\.\/)?final\.txt$/,
    },
    {
      id: 'cp',
      chapter: 4,
      idea: 'cp',
      ask: 'Make a copy of books.txt, called spare.txt.',
      answer: 'cp books.txt spare.txt',
      accept: /^(cp( -\w+)? (\.\/)?books\.txt (\.\/)?spare\.txt|cat books\.txt > spare\.txt)$/,
    },
    {
      id: 'read',
      chapter: 4,
      idea: 'chmod +r',
      ask: 'You own notes.txt, but it says "Permission denied" when you open it. Let it be read.',
      answer: 'chmod +r notes.txt',
      accept: /^chmod ([ugoa]*\+rw?|[4-7][0-7][0-7]) notes\.txt$/,
    },
    // Chapter 5
    {
      id: 'append',
      chapter: 5,
      idea: '>>',
      ask: 'Add the word overdue to the end of visits.log, and keep what is already there.',
      answer: 'echo "overdue" >> visits.log',
      accept: /^echo "?overdue"? >> visits\.log$/,
    },
    {
      id: 'overwrite',
      chapter: 5,
      idea: '>',
      ask: 'notes.txt has 100 lines. You run: echo "hi" > notes.txt. What is in it now?',
      options: [
        '101 lines, with hi at the end',
        '101 lines, with hi at the start',
        'Only the word hi',
        'The same 100 lines',
      ],
      answer: 'Only the word hi',
      why: 'One arrow replaces everything in the file. Two arrows add to the end.',
    },
    {
      id: 'write',
      chapter: 5,
      idea: '>',
      ask: 'Put the word closed in a file called sign.txt, replacing anything that was there.',
      answer: 'echo "closed" > sign.txt',
      accept: /^echo "?closed"? > sign\.txt$/,
    },
    {
      id: 'echo',
      chapter: 5,
      idea: 'echo',
      ask: 'Print the word welcome on the screen.',
      answer: 'echo "welcome"',
      accept: /^echo "?welcome"?$/i,
    },
  ],
};
