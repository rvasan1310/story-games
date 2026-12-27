/** The Room of Lost Letters: the story, and every tray of letters. */
import { changeMeter, chip, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';

const pell = speaker('MR. PELL', 170);
const juno = speaker('JUNO', 330);

/** Keeps backslashes as they are: r`\d` is a backslash and a d. */
const r = String.raw;
const code = (text: string) => `<code>${text}</code>`;

export const glossary: Record<string, string> = {
  'plain text': 'letters and numbers find themselves',
  '.': 'any one character',
  [r`\d`]: 'one digit',
  '+': 'one or more of the thing before it',
  [r`\.`]: 'a real dot. The backslash takes away its special meaning',
  '[abc]': 'one of these characters',
  '[A-Z]': 'one character from A to Z. Small letters are different',
  '{3}': 'exactly three of the thing before it',
  [r`\b`]: 'the edge of a word or number',
  '[^abc]': 'one character that is not one of these',
  '^': 'the start of the line',
  $: 'the end of the line',
  '?': 'the thing before it is optional',
  '|': 'or: this, or that',
  '.*': 'anything, as much as possible. Even nothing',
  greedy: 'normally, + and * take as much as they can get',
  '.*?': 'anything, but as little as possible',
  '()': 'a group. Remembers what it found',
  $1: 'what the first group found, when you replace',
  [r`\w`]: 'one letter, digit or _',
  [r`\s`]: 'one space, tab or line break',
  '{2,4}': 'between two and four of the thing before it',
  'piece by piece': 'build a long pattern one part at a time, and test each part',
};

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'The night shift',
    line: 'Four million letters that nobody could deliver, one old machine, and a name that keeps coming back.',
    look: 'post',
    room: 'shelf',
    teach: ['plain text', '.', r`\d`, '+', r`\.`],
    intro() {
      say(
        'When the post office cannot deliver a letter, it does not throw it away. It sends it to a room under the station in Kettle Bay. There are four million of them down here. It smells of paper and rain.',
        'You have the night shift. Mr. Pell has had it for thirty-eight years, and he retires on Friday.',
      );
      pell(
        'This is the sorter. You tell it what to look for, and it finds it. All of it. At once.',
      );
      pell(
        'What you type is called a <b>pattern</b>. Some people say <i>regex</i>. I say pattern.',
      );
      tip(
        `The simplest pattern is just a word. It finds itself. Somebody has been writing to a street called Lantern. Type ${code('Lantern')} and watch the letters light up.`,
      );
    },
    steps: [
      {
        goal: 'Find every "Lantern"',
        hint: 'Lantern',
        learn: 'plain text',
        tray: [
          '14 «Lantern» Street, Ada Quill',
          '3 Mill Lane, R. Osei',
          '14 «Lantern» Street, Miss A. Quill',
          '20 Lamp Street, The Baker',
          '14 «Lantern» Street, Ada',
        ],
        onPass() {
          say(
            'Three of them light up. The same house, and the same person. The handwriting is the same too.',
          );
        },
      },
      { choice: 'street' },
      {
        goal: 'Find her last name, even where one letter is smudged',
        hint: 'Qu.ll',
        learn: '.',
        tray: [
          'Ada «Quill»',
          'Ada «Qu#ll»',
          'Ada Quinn',
          'Ada «Qu*ll»',
          'Ada «Quell»',
          'Ida Quigley',
        ],
        slips: [
          [
            /\*/,
            `In a pattern, a star does not mean "any letter". A <b>dot</b> does: ${code('Qu.ll')}`,
          ],
          [
            /^Quill$/,
            `That finds the clean one. For one letter that could be anything, use a dot: ${code('Qu.ll')}`,
          ],
        ],
        onStart: () =>
          tip(
            `The roof leaks, and rain has been at some of these. A <b>dot</b> stands for any one character. So ${code('c.t')} finds cat, cut and c#t. Find <b>Quill</b>, whatever has happened to the i.`,
          ),
        onPass: () => say('Four more. Somebody writes to Ada Quill a lot.'),
      },
      {
        goal: 'Find each digit, one by one',
        hint: r`\d`,
        learn: r`\d`,
        tray: ['«1»«4» Lantern Street', 'Mill Lane «7»', '«1»«2»«0» Bell Road', 'The Old Mill'],
        slips: [
          [/^d$/, `Without the backslash, that is just the letter d. It is ${code(r`\d`)}`],
          [
            /\\d\+/,
            'That takes whole numbers. It is better, really! But first, one digit at a time.',
          ],
        ],
        onStart: () =>
          tip(
            `Next, the house numbers. ${code(r`\d`)} is any <b>digit</b>, from 0 to 9. The backslash says: this d is special.`,
          ),
        onPass: () =>
          say('It works, but it lights them up one at a time. A 1, and then a 4. Not a 14.'),
      },
      {
        goal: 'Find each whole house number',
        hint: r`\d+`,
        learn: '+',
        tray: [
          '«14» Lantern Street',
          'Mill Lane «7»',
          '«120» Bell Road',
          'Flat «3», «62» Harbor Rise',
        ],
        more: ['«2048» Long Road', 'Box «55501»'],
        slips: [
          [
            /^\\d(\\d)*$/,
            `A house number can have one digit, or two, or five. ${code('+')} means "one or more of the thing before it".`,
          ],
        ],
        onStart: () =>
          tip(
            `${code('+')} means <b>one or more</b> of the thing in front of it. Put it behind ${code(r`\d`)}`,
          ),
        onPass() {
          pell('There. That took me a week, when I started. We did it by hand.');
        },
      },
      {
        goal: 'Find "St." with a real dot, and not Stone or Stella',
        hint: r`St\.`,
        learn: r`\.`,
        tray: [
          'Lantern «St.» 14',
          '9 Stone Lane',
          'Stella Marsh',
          'Mill «St.» 3',
          'Staple Road 40',
        ],
        slips: [
          [
            /^St\.$/,
            `The dot means "any character", so it also takes Sto and Ste. Put a backslash in front, to make it an ordinary dot: ${code(r`St\.`)}`,
          ],
          [
            /^St$/,
            `That finds the first two letters of everything. You need the dot as well, a <b>real</b> one: ${code(r`St\.`)}`,
          ],
        ],
        onStart: () =>
          tip(
            `Some people write <b>Lantern St.</b> with a dot. But a dot in a pattern means "anything". To find a real one, put a backslash in front: ${code(r`\.`)}`,
          ),
        onPass() {
          say(
            'You put them all on the table, in one pile. Then you go to the big map on the wall, to see where Lantern Street is.',
            'You look for a long time.',
          );
          pell('You will not find it. There is no Lantern Street in Kettle Bay.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      street: {
        options: [
          [
            '"Who is Ada Quill?"',
            () => {
              state.trust++;
              pell(
                'I was wondering when you would ask. I have been wondering for thirty-eight years.',
              );
            },
          ],
          [
            '"It is only three letters."',
            () => {
              changeMeter(-2);
              pell('That is one shelf.');
              say('You look up. There are a great many shelves.');
            },
          ],
          [
            'Hold one up to the lamp',
            () => {
              state.trust++;
              say(
                'You cannot read it. But there is something flat and round inside, like a coin, or a button.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Ask Mr. Pell what he knows',
            () => {
              state.trust++;
              finish('ask');
            },
          ],
          ['Take one letter home', () => finish('home')],
          [
            'Search the next shelf',
            () => {
              state.trust++;
              finish('next');
            },
          ],
        ],
      },
    },
    endings: {
      ask: [
        'Thirty-eight years',
        '"One every winter," he says. "Sometimes two. I opened the first one. You are allowed to open one, to look for an address." He puts his cup down very exactly. "I have not opened any since," he says. "It was not that sort of letter."',
      ],
      home: [
        'On the kitchen table',
        'You are not allowed to do this. You put it on the kitchen table and look at it while you eat. You do not open it. At two in the morning, you get up and move it away from the window, because of the rain.',
      ],
      next: [
        'Shelf two',
        'There are four on the next shelf, and five on the one after that. At six, the first train goes by overhead, and dust comes down from the pipes like very fine snow. You have found nineteen. You have looked at a tenth of the room.',
      ],
    },
    outro: () =>
      say(
        'Upstairs, in the daylight, Juno is waiting with her bicycle. "Pell says that you have a mystery," she says.',
      ),
  },

  2: {
    name: 'Codes',
    line: 'Every letter has a code that says where it was sent. Most people write it wrong.',
    look: 'post',
    room: 'sorter',
    teach: ['[abc]', '[A-Z]', '{3}', r`\b`, '[^abc]'],
    know: ['.', '+', r`\d`],
    intro() {
      say(
        'Juno has carried the mail in Kettle Bay for eleven years. She knows every door in it. She knows which dogs mean it.',
      );
      juno('There is no Lantern Street. I would know. But there might be a postcode.');
      say('She remembers something else. The envelopes were always the same color.');
      tip(
        `Square brackets mean <b>one of these</b>. So ${code('b[ia]g')} finds big and bag, but not bug. People write <b>gray</b> and <b>grey</b>. Find both.`,
      );
      chip('[]');
    },
    steps: [
      {
        goal: 'Find gray and grey, with one pattern',
        hint: 'gr[ae]y',
        learn: '[abc]',
        tray: [
          'one «gray» envelope, blue stamp',
          'one green envelope',
          'one «grey» envelope, red stamp',
          'one groovy envelope, glitter',
          'one «grey» envelope, no stamp',
          'one gr?y envelope, very wet',
        ],
        slips: [
          [
            /^gr\.y$/,
            `Close! But a dot takes anything, so it also took the wet one. Say exactly which letters: ${code('gr[ae]y')}`,
          ],
        ],
        onPass: () => {
          juno('That is the pile. Now, the codes on them.');
        },
      },
      {
        goal: 'Find each postcode: two capital letters, a dash, three digits',
        hint: r`[A-Z][A-Z]-\d\d\d`,
        learn: '[A-Z]',
        tray: [
          'Kettle Bay «KB-204»',
          'Marrow «MR-118»',
          'Kettle Bay kb-204',
          'Box 204, K-9',
          '«KB-207», top floor',
        ],
        more: ['«ZT-990» Zettel', 'zt-990 Zettel'],
        slips: [
          [/^\[A-Z\]-/, 'That is only one letter in front of the dash. A postcode has two.'],
          [
            /^\.\.-/,
            `Dots take anything, so they also take small letters. Use ${code('[A-Z]')} for a capital.`,
          ],
        ],
        onStart: () =>
          tip(
            `Inside the brackets, a dash makes a <b>range</b>. ${code('[A-Z]')} is any capital letter, and ${code('[a-z]')} is any small one. A postcode here looks like <b>KB-204</b>. Write one sign for each character.`,
          ),
        onPass: () => juno('<b>KB-204</b>. That is by the water! I am there every day!'),
      },
      {
        goal: 'Find each parcel number: four capital letters, a dash, six digits',
        hint: r`[A-Z]{4}-\d{6}`,
        learn: '{3}',
        tray: [
          '«KBPR-120455» heavy',
          'KB-204 not a parcel',
          '«KBPR-120991» ticking',
          '«MRPR-000312» smells of cheese',
          'KBPR-12 torn',
        ],
        must: [
          /\{\d/,
          `That is right! But your fingers must hurt. Do it again, the short way, with ${code('{4}')} and ${code('{6}')}.`,
        ],
        onStart: () =>
          tip(
            `Parcels have longer numbers. You could write ${code(r`\d\d\d\d\d\d`)}, or you could write ${code(r`\d{6}`)}. The number in the braces says <b>how many</b>.`,
          ),
        onPass: () => {
          pell(
            'Put the ticking one down, please. Slowly. It will be a clock. It is always a clock.',
          );
        },
      },
      {
        goal: 'Find the postcodes, but not the pieces inside parcel numbers',
        hint: r`\b[A-Z]{2}-\d{3}\b`,
        learn: r`\b`,
        tray: [
          '«KB-204» letter',
          'KBPR-120455 parcel',
          '«MR-118» letter',
          'KBPR-204881 parcel',
          '«KB-204» card',
        ],
        more: ['«MR-007» card', 'KB-2041 mistake', 'XKB-204 mistake'],
        slips: [
          [
            /^\[A-Z\]\{2\}-\\d\{3\}$/,
            `Look at the parcels. It found a postcode in the <b>middle</b> of a longer number. Put ${code(r`\b`)} at both ends, so that nothing may be stuck to it.`,
          ],
          [/^\\b(?!.*\\b$)/, `Good at the start. The end needs a ${code(r`\b`)} too.`],
        ],
        onStart: () =>
          tip(
            `Try your short postcode pattern on this mixed tray: ${code(r`[A-Z]{2}-\d{3}`)}. Something will go wrong. ${code(r`\b`)} is the cure. It means the <b>edge</b> of a word, and it takes up no space.`,
          ),
        onPass: () => say('Now it only takes whole ones. The parcels stay dark.'),
      },
      {
        goal: 'Find the wrong characters: anything that is not a capital, a digit or a dash',
        hint: r`[^A-Z\d-]`,
        learn: '[^abc]',
        tray: ['KB-2«o»4', 'KB-204', 'M«r»-118', 'KB«_»207', 'KB-2«?»7', 'MR-118'],
        more: ['KB-204', 'KB«.»204', 'KB-2«z»4'],
        slips: [
          [/^\^/, 'Almost. The roof has to be <b>inside</b> the brackets, right at the start.'],
        ],
        onStart: () =>
          tip(
            `Many codes are written wrong, and then a letter goes nowhere. With a ${code('^')} at the start, the brackets turn around: ${code('[^abc]')} means <b>anything but</b> a, b or c. List what is allowed, and find the rest.`,
          ),
        onPass: () =>
          say(
            'Four mistakes, in one second. You correct them by hand. Four letters go back up the stairs, some of them twenty years late.',
          ),
      },
      { choice: 'code' },
      { choice: 'end' },
    ],
    choices: {
      code: {
        options: [
          [
            '"The code is right. The street is wrong."',
            () => {
              state.trust++;
              juno(
                'So the sorter believes the street, and throws the whole letter away. Every time.',
              );
            },
          ],
          [
            '"Somebody made it all up."',
            () => {
              changeMeter(-2);
              juno('For thirty-eight years? With stamps?');
            },
          ],
          [
            '"You must have missed a street."',
            () => {
              changeMeter(-3);
              say(
                'Juno looks at you. You have never been looked at like that by a person holding a bicycle pump.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Ride down to the water with Juno',
            () => {
              state.trust++;
              state.carry.rode = 1;
              finish('ride');
            },
          ],
          ['Ask her about the dogs', () => finish('dogs')],
          ['Stay, and correct more codes', () => finish('stay')],
        ],
      },
    },
    endings: {
      ride: [
        'KB-204',
        'Down by the water there are thirty houses and a wall. Harbor Rise, Mill Lane, Bell Road. No Lantern Street. "See?" says Juno. An old woman in a window waves at her. Juno waves back. It is so ordinary that neither of you thinks about it until Friday.',
      ],
      dogs: [
        'Which ones mean it',
        'It takes an hour and a half. There is a small white one on Bell Road who has never been wrong about anybody. There is a very large one who only wants to carry a letter himself. She lets him, on Tuesdays.',
      ],
      stay: [
        'Sixty-one',
        'You correct sixty-one by the end of the night. You read only the outsides. "To Grandpa, the blue house." "To whoever lives here now." You had thought that this was a room for things that went wrong. It is really a room for people who tried.',
      ],
    },
    outro: () =>
      say(
        'On Wednesday, Mr. Pell unlocks a drawer. "You may open one," he says. "To look for an address. I think it is your turn."',
      ),
  },

  3: {
    name: 'Forty winters',
    line: 'You open one letter, to look for an address. Then you see that they are all one long letter.',
    look: 'post',
    room: 'ship',
    teach: ['^', '$', '?', '|', '.*'],
    know: ['.', r`\d`, r`\.`, r`\b`],
    intro() {
      say(
        'It is written in blue ink, on thin paper. There is no address in it anywhere. It begins in the middle, as if somebody had only just stopped talking.',
        '"Ada, it snowed today."',
      );
      pell(
        'The letters are on the machine now. All of them. I typed them in, over the years. I told myself that it was for the address.',
      );
      tip(
        `Each line starts at an invisible place, and ${code('^')} is the name of that place. ${code('^Ada')} finds Ada only at the <b>start</b> of a line, where he is speaking to her.`,
      );
    },
    steps: [
      {
        goal: 'Find "Ada", but only at the start of a line',
        hint: '^Ada',
        learn: '^',
        tray: [
          '«Ada», it snowed today.',
          'I told the cook about you, Ada.',
          '«Ada», are you still there?',
          'Nobody on board is called Ada.',
          '«Ada», I have bought a hat.',
        ],
        slips: [
          [
            /^Ada$/,
            `That finds every Ada. Put ${code('^')} in front of it, for the start of the line.`,
          ],
        ],
        onPass: () => say('On board. So he is on a ship.'),
      },
      {
        goal: 'Find where he signs "T." at the end of a line',
        hint: r`T\.$`,
        learn: '$',
        tray: [
          'Good night, «T.»',
          'T. is what they call me here.',
          'As always, «T.»',
          'I said no to T. Barrow, twice.',
          'Warm socks, please. «T.»',
          'We had soup and then TV',
        ],
        slips: [
          [
            /^T\.\$$/,
            `So close. But that dot means "anything", so it also takes TV. A real dot is ${code(r`\.`)}`,
          ],
          [
            /^T\\\.$/,
            `That is a real T and a real dot. Now only at the <b>end</b> of the line: put ${code('$')} behind it.`,
          ],
          [/^\$/, `${code('$')} is the end of the line, so it goes at the end of the pattern.`],
        ],
        onStart: () =>
          tip(
            `He never writes his whole name. ${code('$')} is the <b>end</b> of a line, the way ${code('^')} is the start. Find the real <b>T.</b> that stands at the end.`,
          ),
        onPass: () => say('Every single one of them. T., and T., and T.'),
      },
      {
        goal: 'Find harbor and harbour, with one pattern',
        hint: 'harbou?r',
        learn: '?',
        tray: [
          'The «harbour» is frozen.',
          'I dream about our «harbor».',
          'A hard wind all night.',
          'We left the «harbour» at five.',
          'The barber cut my ear.',
        ],
        slips: [
          [/\[/, 'Brackets stand for exactly one character. Here, the u is there or it is not.'],
        ],
        onStart: () =>
          tip(
            `He learned to spell in two countries. ${code('?')} means that the thing before it is <b>optional</b>. So ${code('dogs?')} finds dog and dogs.`,
          ),
        onPass: () => say('<b>Our</b> harbor, he wrote. In the letter from the first winter.'),
      },
      {
        goal: 'Find the two ports that he names: Bergen or Lisbon',
        hint: 'Bergen|Lisbon',
        learn: '|',
        tray: [
          'We are in «Bergen» until Friday.',
          '«Lisbon» again. It smells of oranges.',
          'I met a man from Berlin.',
          'Back in «Bergen». Fish.',
          'I was nearly home, and then «Lisbon».',
          'My berth is by the engine.',
        ],
        slips: [
          [
            /\s\|\s|\s\||\|\s/,
            'Inside a pattern, a space is a real character. Leave out the spaces around the line.',
          ],
          [
            /\[/,
            `Brackets choose one <b>character</b>. For whole words, use the line between them: ${code('Bergen|Lisbon')}`,
          ],
        ],
        onStart: () =>
          tip(
            `An upright line means <b>or</b>. ${code('cat|dog')} finds either one. Where does the ship go?`,
          ),
        onPass: () =>
          say(
            'North in the summer, and south in the winter. Up and down, past this town, twice a year. For forty years.',
          ),
      },
      {
        goal: 'Find "I remember", and everything after it on the line',
        hint: 'I remember.*',
        learn: '.*',
        tray: [
          'Ada, «I remember the green door.»',
          'Cold today. Nothing to say.',
          '«I remember your mother at the piano.»',
          'It is late. «I remember 14 steps down to the sea.»',
          'Do you remember me?',
        ],
        slips: [
          [
            /^I remember$/,
            `Now the rest of the line as well. ${code('.')} is anything, and ${code('*')} means as many as there are: ${code('I remember.*')}`,
          ],
          [
            /^I remember\.$/,
            `That takes one more character. ${code('*')} after the dot means as many as there are.`,
          ],
        ],
        onStart: () =>
          tip(
            `You are supposed to be looking for an address. ${code('*')} is like ${code('+')}, but it also allows <b>none</b>. Together, ${code('.*')} means "anything, however long". Find what he remembers.`,
          ),
        onPass: () =>
          say(
            'A green door. A piano. Fourteen steps down to the sea. It is not an address, but it is a place.',
          ),
      },
      { choice: 'place' },
      { choice: 'end' },
    ],
    choices: {
      place: {
        options: [
          [
            '"Fourteen steps. And number 14."',
            () => {
              state.trust++;
              say('You write it on your hand. <b>14, green door, piano, steps.</b>');
            },
          ],
          [
            '"Why did he never come back?"',
            () => {
              state.trust++;
              pell('He thinks that she never answered.');
              say(
                'It is quiet for a while. Somewhere behind the shelves, water is dripping into a bucket.',
              );
            },
          ],
          [
            '"We should not be reading this."',
            () => {
              changeMeter(1);
              pell('No. We should not. But if nobody reads it, nobody will ever get it.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Close the letter, and say good night',
            () => {
              state.trust++;
              finish('close');
            },
          ],
          [
            'Look for letters that went the other way',
            () => {
              state.trust++;
              state.carry.other = 1;
              finish('other');
            },
          ],
          ['Read one more', () => finish('more')],
        ],
      },
    },
    endings: {
      close: [
        'As it was',
        'You fold it along the old lines. It wants to be folded that way. What you had taken for a coin is a button, a blue one, from a coat. You put it back exactly where it was, and you say good night, although you are not sure to whom.',
      ],
      other: [
        'The other shelf',
        'It is the last shelf, behind the boiler. RETURN TO SENDER, ADDRESS UNKNOWN. A different hand, round and quick. "To T., on the ship." There is one for every winter. Mr. Pell has to sit down. In thirty-eight years, he had only ever looked for letters <i>to</i> her.',
      ],
      more: [
        'The hat',
        '"Ada, I have bought a hat," it says. "You would hate it. I wear it every day, so that you can tell me." That is the whole letter. You read it four times. At the end of your shift, you find that you have missed the last bus, and that you do not mind.',
      ],
    },
    outro: () =>
      say(
        "Thursday. There are forty letters on the table. Tomorrow is Mr. Pell's last day, and they are all in the wrong order.",
      ),
  },

  4: {
    name: 'In order',
    line: 'Forty years of letters, all mixed up. Put them in order, and somebody else appears.',
    look: 'post',
    room: 'table',
    teach: ['greedy', '.*?', '()', '$1', r`\w`],
    know: ['.', '+', '?', r`\d`, r`\.`, '^', '$'],
    intro() {
      say(
        'You want to know what they said to each other. He quotes her sometimes, in the early letters, with little marks around her words. As if he was afraid of losing them.',
      );
      tip(
        `Find everything between quotes. You know enough to try it: ${code('".*"')}. See what happens on the lines with more than one.`,
      );
      chip('"');
    },
    steps: [
      {
        goal: 'Find each quote by itself, with its marks',
        hint: '".*?"',
        learn: ['greedy', '.*?'],
        tray: [
          'I said «"wait"» and you said «"maybe"» and I went to sea.',
          '«"Do not write"», you said, and then «"write"».',
          'Nobody said anything.',
          'You said «"it is only a winter"».',
        ],
        slips: [
          [
            /^"\.\*"$/,
            `Look how far it ran! It began at the first mark, and it only stopped at the very <b>last</b> one. ${code('*')} is <b>greedy</b>. A ${code('?')} behind it makes it take as little as it can: ${code('".*?"')}`,
          ],
          [
            /^"\.\+"$/,
            `${code('+')} is just as greedy as ${code('*')}. Put a ${code('?')} behind it.`,
          ],
        ],
        onPass: () =>
          say('"Wait." "Maybe." "Do not write." "Write." Forty years, because of five words.'),
      },
      {
        goal: 'Find the dates, with a group ( ) around each of the three numbers',
        hint: r`(\d+)\.(\d+)\.(\d+)`,
        learn: '()',
        groups: 3,
        tray: [
          '«03.11.1984» Bergen',
          '«17.01.1991» Lisbon',
          'Cabin 3.11, by the engine',
          '«24.12.2003» at sea',
          '«09.02.2024» Bergen',
        ],
        onStart: () =>
          tip(
            `Now the order. He writes the day first, so a computer cannot sort his dates. Round brackets make a <b>group</b>, and the sorter <b>remembers</b> what each group found. Find a date like 03.11.1984, with ${code('( )')} around the day, around the month and around the year.`,
          ),
        onPass: () =>
          say(
            'Each date falls apart into three little pieces. The machine holds them, one, two, three, and waits.',
          ),
      },
      {
        goal: 'Write the new date: the year, then the month, then the day, with dashes',
        hint: '$3-$2-$1',
        learn: '$1',
        swap: r`(\d+)\.(\d+)\.(\d+)`,
        tray: ['03.11.1984 Bergen', '17.01.1991 Lisbon', '24.12.2003 at sea', '09.02.2024 Bergen'],
        result: [
          '1984-11-03 Bergen',
          '1991-01-17 Lisbon',
          '2003-12-24 at sea',
          '2024-02-09 Bergen',
        ],
        slips: [
          [
            /^\d/,
            `Those are the numbers of the groups, but they need a dollar sign: ${code('$3')} is what the third group found.`,
          ],
        ],
        onStart: () =>
          tip(
            `This is the good part. You can <b>replace</b> what you found, and use the pieces again. ${code('$1')} is the first group, ${code('$2')} the second. The groups are the day, the month and the year. Turn <b>03.11.1984</b> into <b>1984-11-03</b>.`,
          ),
        onPass: () =>
          say(
            'Forty letters turn themselves around, and slide into a row. From the first winter to the last. The last one is from last winter.',
            'He is still alive. He is still writing.',
          ),
      },
      { choice: 'alive' },
      {
        goal: 'Find "last name, first name", with a group around each name',
        hint: r`(\w+), (\w+)`,
        learn: r`\w`,
        groups: 2,
        tray: [
          '«Osei, Ruth» 3 Mill Lane',
          '«Quill, Ada» 14 Harbor Rise',
          '«Marsh, Stella» 9 Bell Road',
          'page 88',
        ],
        slips: [
          [
            /\(\.[*+]\)/,
            `A dot takes everything, also the address behind it. ${code(r`\w`)} takes only letters and digits, so it stops at the space.`,
          ],
        ],
        onStart: () => {
          say(
            'Juno comes down the stairs, two at a time. She has the town register under her arm. It is a list of everybody who lives in Kettle Bay.',
          );
          tip(
            `${code(r`\w`)} is any <b>letter or digit</b>, so ${code(r`\w+`)} is one whole word. In the register, the last name comes first: <b>Osei, Ruth</b>. Put a group around each of the two names.`,
          );
        },
        onPass() {
          say('The second line lights up, and all three of you stop breathing.');
          juno('Fourteen <i>Harbor Rise</i>. I know that door. It is <i>green</i>.');
        },
      },
      {
        goal: 'Turn the names around: "Ruth Osei"',
        hint: '$2 $1',
        swap: r`(\w+), (\w+)`,
        tray: ['Osei, Ruth', 'Quill, Ada', 'Marsh, Stella'],
        result: ['Ruth Osei', 'Ada Quill', 'Stella Marsh'],
        slips: [[/^\$2,? ?\$1$/, 'Nearly. Just a space between them, and no comma.']],
        onStart: () =>
          tip(
            'Write it the way you would on an envelope. The first name, a space, and the last name.',
          ),
        onPass: () => pell('Ada Quill. Well. There you are.'),
      },
      { choice: 'end' },
    ],
    choices: {
      alive: {
        options: [
          [
            '"We have to find her. Now."',
            () => {
              state.trust++;
              pell('Tonight, we have to sort. Finding her comes after sorting. It always does.');
            },
          ],
          [
            'Count the letters again',
            () => {
              say('Forty. You count them a third time, because it is nice to touch each one.');
            },
          ],
          [
            '"What if she does not want them?"',
            () => {
              state.trust++;
              pell('Then she can tell us that. It is her mail. It is not ours to decide.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Tie the letters together with string',
            () => {
              state.trust++;
              finish('string');
            },
          ],
          [
            'Ask Mr. Pell to come along tomorrow',
            () => {
              state.trust++;
              state.carry.pell = 1;
              finish('pell');
            },
          ],
          ['Run there now, in the dark', () => finish('run')],
        ],
      },
    },
    endings: {
      string: [
        'Forty',
        'Tied together, they are as thick as a loaf of bread. They weigh almost nothing. You had expected them to be heavy. You carry them up the stairs with both hands anyway.',
      ],
      pell: [
        'His good coat',
        '"I do not go out much," says Mr. Pell. He looks at the ceiling, where the trains are. "I suppose I should see where it all goes." On Friday he comes to work in a coat that nobody has ever seen, with a flower in it.',
      ],
      run: [
        'Eleven at night',
        'You are halfway there when it starts to rain. You stand under the station roof, with forty letters inside your jacket, and you think: they have waited for forty years. They should not get wet on the last night. You go back.',
      ],
    },
    outro: () =>
      say(
        'There is one thing that still does not fit. If Ada lives on Harbor Rise, where was Lantern Street?',
      ),
  },

  5: {
    name: 'Harbor Rise',
    line: 'The last night of Mr. Pell. One question left, and then forty letters to deliver.',
    look: 'post',
    room: 'door',
    redo: 'Do something else at the green door',
    teach: [r`\s`, '{2,4}', 'piece by piece'],
    know: ['+', r`\d`, r`\w`, '[A-Z]', '^', '$', r`\b`],
    intro() {
      say(
        'Juno has borrowed the old notices of the town hall. They were scanned by a machine that was not very good at it. There are holes in the lines, and the spaces are all over the place.',
      );
      tip(
        `${code(r`\s`)} is any <b>space</b>, and ${code(r`\s+`)} is one or more of them, however wide the gap is. Find <b>Lantern Street</b> in here.`,
      );
    },
    steps: [
      {
        goal: 'Find "Lantern Street", however many spaces are in between',
        hint: r`Lantern\s+Street`,
        learn: r`\s`,
        tray: [
          'After the flood of 1986,',
          '«Lantern   Street» will be called',
          'Harbor Rise. All of «Lantern Street»',
          'keeps its house numbers.',
          'Lantern fish, fresh daily.',
        ],
        slips: [
          [
            /^Lantern Street$/,
            `That finds it with one space. ${code(r`\s+`)} finds any number of them.`,
          ],
          [
            /^Lantern\.\*Street$/,
            `That works, but it would also take "Lantern fish on Mill Street". Say what you mean: ${code(r`\s+`)}`,
          ],
        ],
        onPass() {
          say(
            'You read it three times. After the flood of 1986, Lantern Street will be called Harbor Rise. All of Lantern Street keeps its house numbers.',
          );
          juno('They only changed the <i>sign</i>.');
          say(
            'He was on a ship, so nobody told him. She never moved. It is the same house, with the same number. And for almost forty years, a machine looked for a street that was not on its list.',
          );
        },
      },
      { choice: 'sign' },
      {
        goal: 'Find the phone numbers: three digits, a dash, and then three or four digits',
        hint: r`\d{3}-\d{3,4}`,
        learn: '{2,4}',
        tray: [
          'Quill, A. «204-5511»',
          'Mill Bakery «204-881»',
          'Shelf 12-3',
          'Juno «207-3120»',
          'Page 204-55',
        ],
        slips: [
          [
            /^\\d\{3\}-\\d\{3\}$/,
            `That cuts the long ones short. ${code('{3,4}')} means three <b>or</b> four.`,
          ],
          [
            /^\\d\{3\}-\\d\{4\}$/,
            `That misses the bakery. ${code('{3,4}')} means three <b>or</b> four.`,
          ],
          [
            /\\d\+/,
            `${code('+')} is not strict enough. It also takes numbers that are too short or too long. Say how many.`,
          ],
        ],
        onStart: () =>
          tip(
            `You should call before you ring somebody's bell after forty years. With two numbers, the braces give a <b>range</b>: ${code('{2,4}')} is two, three or four. No space after the comma!`,
          ),
        onPass: () =>
          say(
            'Quill, A. You write the number down. You look at the phone. The phone looks at you.',
          ),
      },
      {
        goal: 'Find every complete address: number, two words, a comma, and a postcode. Nothing else on the line',
        hint: r`^\d+ \w+ \w+, [A-Z]{2}-\d{3}$`,
        learn: 'piece by piece',
        tray: [
          '«14 Harbor Rise, KB-204»',
          'Harbor Rise, KB-204',
          '«7 Mill Lane, KB-118»',
          '14 Harbor Rise',
          'fourteen Harbor Rise, KB-204',
          '«120 Bell Road, MR-007»',
        ],
        more: ['«3 Long Road, ZT-990»', '3 Long Road, ZT-990 (try the back door)'],
        slips: [
          [/^\^?\\d\+$/, 'That is the first piece, and it works. Now a space, and a word.'],
          [/^\^?\\d\+ \\w\+$/, 'Good. Another space, and another word.'],
          [
            /^\^?\\d\+ \\w\+ \\w\+,?$/,
            'Nearly there. A comma, a space, and then the postcode that you already know.',
          ],
          [
            /^(?!\^)|[^$]$/,
            `Very good. Now make sure that there is nothing else on the line: ${code('^')} at the start and ${code('$')} at the end.`,
          ],
        ],
        onStart: () => {
          say('Mr. Pell clears his throat.');
          pell(
            'Before I go, I would like the sorter to learn what an address <i>is</i>. So that it stops looking at a list. Would you?',
          );
          tip(
            `This is the longest one. Nobody writes it in one go. Do it <b>piece by piece</b>, and run it after each piece: ${code(r`\d+`)} for the number, then a space, then ${code(r`\w+`)} for a word. You know all of the parts. Mistakes here cost nothing.`,
          );
        },
        free: true,
        onPass() {
          say(
            'Three addresses light up. Behind you, deep in the room, something starts to hum. The sorter has begun to go through the shelves by itself. All of them.',
          );
          pell('Listen to that. Four million.');
        },
      },
      () => {
        say(
          'Friday, half past four in the afternoon. The rain has stopped. Fourteen steps go down to the sea, and at the top of them is a green door.',
          state.carry.pell
            ? 'Mr. Pell straightens the flower in his coat.'
            : 'Juno leans her bicycle against the wall, very quietly.',
          'Somebody inside is playing the piano. You ring the bell. The piano stops.',
        );
      },
      { choice: 'end' },
    ],
    choices: {
      sign: {
        options: [
          [
            '"All that, because of one word."',
            () => {
              state.trust++;
              pell(
                'The machine did what it was told. It was told the wrong thing. That was my job.',
              );
              say(
                'You tell him that it was not. He nods, the way people do when they do not believe you yet.',
              );
            },
          ],
          [
            '"Did she write to him too?"',
            () => {
              state.trust++;
              say(
                state.carry.other
                  ? 'You already know the answer. It is on the shelf behind the boiler, forty envelopes thick.'
                  : 'You look at each other. Then all three of you walk to the last shelf, behind the boiler, where nobody ever goes. RETURN TO SENDER. Round, quick handwriting. One for every winter.',
              );
            },
          ],
          [
            '"Somebody should have noticed."',
            () => {
              changeMeter(-1);
              juno('Somebody did. You.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Give her the letters',
            () => {
              state.trust++;
              finish('give');
            },
          ],
          [
            'Tell her about the ship',
            () => {
              state.trust++;
              finish('ship');
            },
          ],
          ['Let Mr. Pell speak', () => finish('speak')],
        ],
      },
    },
    endings: {
      give: [
        'The green door',
        'She looks at the string, and then at the handwriting. She does not say anything for a long time. "He bought a <i>hat</i>?" she says at last, and she laughs, and she has to hold on to the door. She reads you the one about the hat. She reads you all of them. It is dark when you leave, and the piano has started again.',
      ],
      ship: [
        'North in the summer',
        '"He goes past here twice a year," you say. "Next time is in April." She looks over your shoulder, at the water. In April there is a lamp in the window of number 14, a big one, an old ship\'s lantern. On the evening of the ninth, out in the dark, somebody answers it. Three times long, and once short.',
      ],
      speak: [
        'Thirty-eight years late',
        '"Miss Quill," says Mr. Pell. "I am from the post office. I believe that we owe you an apology." He holds out the letters. Then he holds out the second pile, the ones that she wrote. "And these," he says, "I will take to him myself. I have just retired. I find that I have the time."',
      ],
    },
    outro: () =>
      say(
        '<b>The end.</b> You found a name in the rain, read codes, dates and forty winters, and taught an old machine what an address is. By spring, the room under the station is half empty. They are thinking of putting in a window.',
      ),
  },
};
