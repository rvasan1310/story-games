/**
 * The Guest in 313: the story.
 *
 * Each task has a `want`: a query with the right answer. The player's result is compared with it,
 * so any SQL that finds the right rows is accepted.
 */
import { changeMeter, output, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';

const adler = speaker('MRS. ADLER', 220);
const elise = speaker('ELISE', 330);

export const glossary: Record<string, string> = {
  'SELECT ... FROM': 'shows columns from a table',
  '*': 'means every column',
  WHERE: 'keeps only the rows that match',
  'ORDER BY': 'sorts the rows',
  LIKE: 'matches part of a text: \'El%\' means "starts with El"',
  DISTINCT: 'shows each different value once',
  'AND / OR': 'combines conditions',
  'COUNT(*)': 'counts rows',
  'GROUP BY': 'makes one row for each group',
  LIMIT: 'stops after a number of rows',
  JOIN: 'puts rows from two tables side by side',
  'IS NULL': 'finds empty values',
  'LEFT JOIN': 'keeps rows even when the other table has no match',
  INSERT: 'adds a row',
  UPDATE: 'changes rows. Always with a WHERE',
  DELETE: 'removes rows. Always with a WHERE',
};

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Signing in',
    line: 'Your first night at the front desk. A bell is ringing for a room that is not in the book.',
    look: 'plum',
    room: 'desk',
    teach: ['SELECT ... FROM', '*', 'WHERE'],
    intro() {
      say(
        'October 1984. It is your first night as the night clerk at the Hotel Aurelia. Twenty-three rooms, one lift, and a carpet that swallows every sound.',
        "The owner's nephew has typed the old guest books into a computer. The owner does not approve.",
      );
      adler(
        'The machine only answers if you ask it properly. My nephew calls it SQL. I call it rude. Start with the rooms, so you know what you are looking after.',
      );
      tip(
        'A database keeps its information in <b>tables</b>. <code>SELECT</code> says what you want to see and <code>FROM</code> says which table. A star means "everything".',
      );
    },
    steps: [
      {
        goal: 'Show everything in the rooms table',
        code: 'SELECT * FROM ',
        hint: ['Finish the line with the name of the table: rooms.', 'SELECT * FROM rooms'],
        want: 'SELECT * FROM rooms',
        learn: ['SELECT ... FROM', '*'],
        onPass() {
          state.swing = true;
          say('Four floors, and a key on a hook for every room.');
          adler(
            'Good. Now the guests. Their names and where they come from. I do not need the numbers.',
          );
        },
      },
      {
        goal: 'Show only the name and city of every guest',
        code: 'SELECT * FROM guests',
        hint: [
          'Instead of the star, list the columns you want, with a comma between them.',
          'SELECT name, city FROM guests',
        ],
        want: 'SELECT name, city FROM guests',
        learn: 'SELECT ... FROM',
        onPass() {
          state.bell = 'ring';
          say(
            'A bell rings on the wall behind you. It is one of those old ones on a spring, with a brass number underneath: <b>313</b>.',
            'You turn to the key rack. 312. 314. There is a gap between them.',
          );
        },
      },
      { choice: 'bell' },
      {
        goal: 'Look up room 313 in the rooms table',
        code: 'SELECT * FROM rooms\nWHERE number = ',
        hint: [
          '<code>WHERE</code> keeps only the rows that match. Put the room number after the equals sign.',
          'SELECT * FROM rooms\nWHERE number = 313',
        ],
        want: 'SELECT * FROM rooms WHERE number = 313',
        needs: /rooms[\s\S]*where[\s\S]*313/i,
        learn: 'WHERE',
        onPass() {
          say(
            '<b>No rows.</b> According to the hotel, there is no such room.',
            'The bell rings again, a little longer this time.',
          );
          state.bell = 'ring';
          tip(
            'The <code>stays</code> table lists every night anybody has slept here. Its column for the room is called <code>room</code>.',
          );
        },
      },
      {
        goal: 'Find every stay in room 313',
        code: 'SELECT * FROM stays\n',
        hint: [
          'It works just like the last one, but in this table the column is called <code>room</code>.',
          'SELECT * FROM stays\nWHERE room = 313',
        ],
        want: 'SELECT * FROM stays WHERE room = 313',
        learn: 'WHERE',
        onPass: () =>
          say(
            '<b>Six rows.</b> Six people have slept in a room that does not exist. One night each. You read the years, and you feel the back of your neck go cold.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      bell: {
        options: [
          [
            'Ring Mrs. Adler',
            () => {
              state.trust++;
              adler('313? There is no 313. Do not go up. And do not answer it.');
              say('She hangs up before you can ask how she knew you would want to.');
            },
          ],
          [
            'Hold the bell still with your finger',
            () => {
              changeMeter(-3);
              state.bell = 'still';
              say('It is warm. It hums under your finger, like something breathing. You let go.');
            },
          ],
          [
            'Look in the lost property box',
            () => {
              say(
                'Three umbrellas, a glove, and a brass key with a worn number on it. You can make out a 3 and another 3.',
              );
              state.carry.key = state.looseKey = 1;
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Go up to the third floor',
            () => {
              changeMeter(-5);
              finish('up');
            },
          ],
          [
            'Stay at the desk and keep reading',
            () => {
              state.trust++;
              finish('read');
            },
          ],
          [
            'Ring back',
            () => {
              state.carry.rang = 1;
              finish('ring');
            },
          ],
        ],
      },
    },
    endings: {
      up: [
        'The third floor',
        'The corridor goes 311, 312, 314. Between 312 and 314 there is a stretch of wallpaper. You put your ear to it. On the other side, someone is humming.',
      ],
      read: [
        'A careful clerk',
        'You pull your chair closer to the green screen. Whoever typed all this in must have seen those six rows too. In the margin of the old book, in pencil, somebody has written: "Again?"',
      ],
      ring: [
        'Good evening',
        'You press the button under 313. Upstairs, very faintly, a bell rings back. Then a voice comes down the old speaking tube, polite and tired. "Is he here yet?"',
      ],
    },
    outro: () =>
      say(
        'You look at the six years again. 1924. 1934. 1944. They go on like that. And it is 1984.',
      ),
  },

  2: {
    name: 'The same face',
    line: 'Six guests, six names, sixty years. Ask the ledger what they have in common.',
    look: 'plum',
    room: 'desk',
    teach: ['ORDER BY', 'LIKE', 'DISTINCT', 'AND / OR'],
    intro() {
      state.coffee = true;
      say(
        'Ten past one. You have made coffee. You have also moved your chair, so that your back is against the wall.',
      );
      adler('You are still on that machine. I can hear it through the floor.');
      say('You want to see those six nights in order, from the first to the last.');
      tip('<code>ORDER BY</code> sorts the rows. It goes at the end.');
    },
    steps: [
      {
        goal: 'Show the stays in room 313, sorted by year',
        code: 'SELECT * FROM stays\nWHERE room = 313\n',
        hint: [
          'Add one more line that says which column to sort by.',
          'SELECT * FROM stays\nWHERE room = 313\nORDER BY year',
        ],
        want: 'SELECT * FROM stays WHERE room = 313 ORDER BY year',
        ordered: true,
        needs: /order\s+by/i,
        learn: 'ORDER BY',
        onPass() {
          say(
            'Every ten years. Always one night. The first guest has number 101. You look her up in the old paper book: <b>Elise Maron</b>.',
          );
          tip(
            'To search for part of a name, use <code>LIKE</code> with a percent sign, which means "anything can go here". <code>\'Elise%\'</code> means "starts with Elise". Text goes in single quotes.',
          );
        },
      },
      {
        goal: 'Find every guest whose name starts with Elise',
        code: "SELECT * FROM guests\nWHERE name = 'Elise'",
        hint: [
          'An equals sign wants the whole name. Change it to <code>LIKE</code>, and put a % after Elise.',
          "SELECT * FROM guests\nWHERE name LIKE 'Elise%'",
        ],
        want: "SELECT * FROM guests WHERE name LIKE 'Elise%'",
        needs: /like|substr|glob/i,
        learn: 'LIKE',
        onPass: () =>
          say(
            'Maron. Marron. Maren. Marin. Moran. Maran.',
            'Somebody has changed one letter at a time, the way you would if you did not want to be noticed, but could not quite bear to give up your name.',
          ),
      },
      { choice: 'photo' },
      {
        goal: 'Show each city those guests come from, once',
        code: "SELECT city FROM guests\nWHERE name LIKE 'Elise%'",
        hint: [
          'Put <code>DISTINCT</code> straight after <code>SELECT</code>, and repeats disappear.',
          "SELECT DISTINCT city FROM guests\nWHERE name LIKE 'Elise%'",
        ],
        want: "SELECT DISTINCT city FROM guests WHERE name LIKE 'Elise%'",
        learn: 'DISTINCT',
        onPass() {
          state.tulips = true;
          say(
            'One city. <b>Lisse.</b> Six women with almost the same name, all from the same small town full of tulips.',
          );
          adler('Stop asking about her.');
          say('You had not said anything out loud.');
          tip(
            'Mrs. Adler has owned the hotel since 1931. Which of those nights happened while she was in charge? Join two conditions with <code>AND</code>.',
          );
        },
      },
      {
        goal: 'Find stays in room 313 after the year 1931',
        code: 'SELECT * FROM stays\nWHERE room = 313',
        hint: [
          'Add <code>AND year &gt; 1931</code> to the end.',
          'SELECT * FROM stays\nWHERE room = 313 AND year > 1931',
        ],
        want: 'SELECT * FROM stays WHERE room = 313 AND year > 1931',
        learn: 'AND / OR',
        onPass: () =>
          say(
            'Five of the six. Mrs. Adler has opened the front door to this woman five times. She must have noticed.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      photo: {
        options: [
          [
            'Look at the photographs on the stairs',
            () => {
              state.trust++;
              say(
                "Staff parties, 1924 to now. In the oldest one, a boy in a bellboy's cap is laughing at somebody just outside the frame.",
              );
            },
          ],
          [
            'Say her name out loud',
            () => {
              changeMeter(-3);
              say(
                'The lift starts moving. It comes down, opens, waits politely, and goes back up to the third floor.',
              );
            },
          ],
          [
            'Write all six names on your hand',
            () => {
              say('By the time you reach the last one, the first has faded.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Ask Mrs. Adler straight out',
            () => {
              state.trust++;
              state.carry.asked = 1;
              finish('ask');
            },
          ],
          [
            'Put fresh towels outside the wall by 312',
            () => {
              state.trust++;
              finish('towels');
            },
          ],
          [
            'Lock the front door',
            () => {
              changeMeter(-4);
              finish('lock');
            },
          ],
        ],
      },
    },
    endings: {
      ask: [
        'Five times',
        '"The first time, I thought she was a guest," says Mrs. Adler. "The second time, I thought she was the first one\'s daughter. After that I stopped thinking, and I just gave her the key." She breathes out. "She always asks the same thing. She asks if her brother has finished his shift."',
      ],
      towels: [
        'Good service',
        'You feel silly, leaving towels against a wall. When you come back with a bar of soap, the towels are gone. There is a coin on the carpet, a small silver one from 1924.',
      ],
      lock: [
        'Closed',
        "You turn the key and slide the bolt. When you get back to the desk, the guest book is open at today's page. Somebody has already written the date.",
      ],
    },
    outro: () =>
      say('On the third floor, someone puts a suitcase down. You hear it through two ceilings.'),
  },

  3: {
    name: 'Counting doors',
    line: 'Every floor has the same number of doors. The ledger says otherwise.',
    look: 'plum',
    room: 'corridor',
    teach: ['COUNT(*)', 'GROUP BY', 'ORDER BY', 'LIMIT'],
    intro() {
      say(
        "Two o'clock. You take a torch and the notebook and walk every corridor, touching each door as you go. Then you come back down, because something is bothering you.",
      );
      say('A hotel is a very regular thing. Every floor should be the same.');
      tip('<code>COUNT(*)</code> counts rows instead of showing them.');
    },
    steps: [
      {
        goal: 'Count all the rooms',
        code: 'SELECT * FROM rooms',
        hint: ['Swap the star for <code>COUNT(*)</code>.', 'SELECT COUNT(*) FROM rooms'],
        want: 'SELECT COUNT(*) FROM rooms',
        learn: 'COUNT(*)',
        onPass() {
          say('Twenty-three. Four floors. Twenty-three does not divide by four.');
          tip(
            '<code>GROUP BY</code> makes a separate count for each group: <code>SELECT floor, COUNT(*) FROM rooms GROUP BY floor</code>. The column you group by goes in both places.',
          );
        },
      },
      {
        goal: 'Count the rooms on each floor',
        code: 'SELECT floor, COUNT(*)\nFROM rooms\n',
        hint: [
          'Add a line at the end that groups the rows by floor.',
          'SELECT floor, COUNT(*)\nFROM rooms\nGROUP BY floor',
        ],
        want: 'SELECT floor, COUNT(*) FROM rooms GROUP BY floor',
        needs: /group\s+by/i,
        learn: 'GROUP BY',
        onPass() {
          state.warm = true;
          say(
            'Six, six, <b>five</b>, six.',
            'You counted six doors on the third floor. You touched each one. You try to remember whether one of them was warm.',
          );
        },
      },
      { choice: 'warm' },
      {
        goal: 'Count how many stays each room has had',
        code: 'SELECT room, COUNT(*)\nFROM ',
        hint: [
          'This time the table is <code>stays</code>, and you group by <code>room</code>.',
          'SELECT room, COUNT(*)\nFROM stays\nGROUP BY room',
        ],
        want: 'SELECT room, COUNT(*) FROM stays GROUP BY room',
        learn: 'GROUP BY',
        onPass() {
          say('A long list. You want the busiest room at the top.');
          tip(
            'Sort by the count, biggest first, with <code>ORDER BY COUNT(*) DESC</code>. <code>DESC</code> means going down. Then <code>LIMIT 1</code> keeps only the first row.',
          );
        },
      },
      {
        goal: 'Show only the busiest room and its count',
        code: 'SELECT room, COUNT(*)\nFROM stays\nGROUP BY room\n',
        hint: [
          'You need two more parts, in this order: <code>ORDER BY</code>, then <code>LIMIT</code>.',
          'SELECT room, COUNT(*)\nFROM stays\nGROUP BY room\nORDER BY COUNT(*) DESC\nLIMIT 1',
        ],
        want: 'SELECT room, COUNT(*) FROM stays GROUP BY room ORDER BY COUNT(*) DESC LIMIT 1',
        learn: ['ORDER BY', 'LIMIT'],
        onPass() {
          say('Room <b>313</b>. The most popular room in the hotel is the one that is not there.');
          say(
            'You go up again, and this time you count out loud. 311. 312. The next door has light under it.',
          );
          state.opened = true;
        },
      },
      { choice: 'end' },
    ],
    choices: {
      warm: {
        options: [
          [
            '"The third one along."',
            () => {
              state.trust++;
              say(
                'Yes. And the brass was polished, as if a lot of people had held it. Or one person, a lot of times.',
              );
            },
          ],
          [
            '"I counted wrong."',
            () => {
              changeMeter(-3);
              say(
                'You count again in your head. You do not count wrong. That is the only thing on your CV.',
              );
            },
          ],
          [
            'Ask the cook, who has been here since 1958',
            () => {
              state.trust++;
              say(
                '"Six doors," says Bram, without looking up from the bread. "Do not go in the sixth. She is waiting for someone, and it is not you."',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Knock',
            () => {
              state.trust++;
              state.carry.met = 1;
              finish('knock');
            },
          ],
          [
            'Look through the keyhole',
            () => {
              state.carry.met = 1;
              finish('keyhole');
            },
          ],
          [
            'Slide a note under the door',
            () => {
              state.trust++;
              state.carry.met = 1;
              finish('note');
            },
          ],
        ],
      },
    },
    endings: {
      knock: [
        'Room 313',
        'The door opens before you have finished knocking. She is about twenty, in a coat sixty years out of fashion, with rain on the shoulders. "Oh," says Elise, looking past you down the corridor. "I thought you were Anton."',
      ],
      keyhole: [
        'The keyhole',
        'You see a bed that has not been slept in, a suitcase that has not been opened, and a woman on a chair, facing the door with her hands in her lap. "It is rude to look," she says kindly. "But everybody does."',
      ],
      note: [
        'Under the door',
        'You write: "Can I help?" The paper is pulled out of your fingers, quite gently. A minute later it comes back. "My brother works here. He said he would come up when his shift was over. Could you please ask how much longer?"',
      ],
    },
    outro: () =>
      say(
        'Her brother. A bellboy, she says. He started in 1924. You look at the staff table, and you do not want to open it.',
      ),
  },

  4: {
    name: 'Two books',
    line: 'The guest book knows half of the story and the staff book knows the rest. Read them side by side.',
    look: 'plum',
    room: 'corridor',
    teach: ['JOIN', 'IS NULL', 'LEFT JOIN'],
    intro() {
      state.opened = true;
      say(
        'Half past three. Elise sits on the edge of the bed. You have brought the terminal up on a very long cable, because she wanted to see.',
      );
      elise('It is like a window. Am I in there?');
      say(
        'She is, but in two places. Her name is in <b>guests</b>. Her nights are in <b>stays</b>. The two tables share a number: <code>guests.id</code> is the same as <code>stays.guest_id</code>.',
      );
      tip(
        '<code>JOIN</code> puts matching rows from two tables side by side. After <code>ON</code> you say what has to match.',
      );
    },
    steps: [
      {
        goal: 'Show the guest name and year for each stay in 313',
        code: 'SELECT guests.name, stays.year\nFROM stays\nJOIN guests ON guests.id = stays.guest_id\n',
        hint: [
          'The join is already there. You only need to keep the rows for room 313, with <code>WHERE</code>.',
          'SELECT guests.name, stays.year\nFROM stays\nJOIN guests ON guests.id = stays.guest_id\nWHERE stays.room = 313',
        ],
        want: 'SELECT guests.name, stays.year FROM stays JOIN guests ON guests.id = stays.guest_id WHERE stays.room = 313',
        learn: 'JOIN',
        onPass() {
          elise(
            'That is me. And that is me. I never could remember how I spelled it the last time.',
          );
          say('She touches the screen, very lightly.');
          elise('And Anton? He carries the bags. He has a cap that is too big for him.');
          tip(
            'The <code>staff</code> table has a column called <code>left_year</code>. If somebody still works here it is empty, and SQL calls that <code>NULL</code>. You cannot use an equals sign with it. You write <code>IS NULL</code>.',
          );
        },
      },
      {
        goal: 'Find everybody in staff who has never left',
        code: 'SELECT * FROM staff\n',
        hint: [
          'Use <code>WHERE</code> with the column, then the words <code>IS NULL</code>.',
          'SELECT * FROM staff\nWHERE left_year IS NULL',
        ],
        want: 'SELECT * FROM staff WHERE left_year IS NULL',
        learn: 'IS NULL',
        onPass: () =>
          say(
            'Mrs. Adler. The cook. The cleaner. You.',
            'And <b>Anton Maron, bellboy, since 1924</b>. According to the hotel, he is still on shift.',
          ),
      },
      { choice: 'anton' },
      () => {
        say(
          'One more thing does not add up. You want the hotel to admit, in writing, that it has been hiding something.',
        );
        tip(
          '<code>LEFT JOIN</code> keeps every row from the first table, even when the second one has no match. The gaps are filled with <code>NULL</code>, so you can search for them.',
        );
      },
      {
        goal: 'Find the room in stays that is missing from rooms, once',
        code: 'SELECT DISTINCT stays.room\nFROM stays\nLEFT JOIN rooms ON rooms.number = stays.room\n',
        hint: [
          'The missing room has no match, so <code>rooms.number</code> will be <code>NULL</code> for it.',
          'SELECT DISTINCT stays.room\nFROM stays\nLEFT JOIN rooms ON rooms.number = stays.room\nWHERE rooms.number IS NULL',
        ],
        want: 'SELECT DISTINCT stays.room FROM stays LEFT JOIN rooms ON rooms.number = stays.room WHERE rooms.number IS NULL',
        learn: 'LEFT JOIN',
        onPass: () =>
          say(
            'One row. <b>313.</b> Somebody took this room out of the book on purpose. In the corridor, a floorboard creaks.',
          ),
      },
      () => {
        state.adler = true;
        adler('My father did it. In 1924.');
        say(
          'Mrs. Adler is standing in the doorway in her dressing gown. She is looking at Elise, and her eyes are wet.',
        );
        adler(
          'The boy had a fever. They put him in 313 so that the guests would not see. He asked for his sister, and my father told him that nobody had come.',
          'She was downstairs. She was sitting in the lobby with her suitcase the whole time.',
        );
      },
      { choice: 'end' },
    ],
    choices: {
      anton: {
        options: [
          [
            'Tell Elise he never left',
            () => {
              state.trust++;
              elise('No. He would not. He is very reliable.');
              say('She says it proudly, and then she looks at the year again.');
            },
          ],
          [
            'Turn the screen away',
            () => {
              changeMeter(-3);
              elise('You do not have to do that. I have had a long time to guess.');
            },
          ],
          [
            'Ask what he was like',
            () => {
              state.trust++;
              elise('Loud. He whistled on the stairs. They were always telling him off for it.');
              say('You have heard that whistle. You thought it was the pipes.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Let Elise answer her',
            () => {
              state.trust++;
              finish('answer');
            },
          ],
          ['Ask Mrs. Adler why she kept the secret', () => finish('why')],
          [
            'Leave them alone and go down to the desk',
            () => {
              state.trust++;
              finish('alone');
            },
          ],
        ],
      },
    },
    endings: {
      answer: [
        'Sixty years',
        'Elise thinks about it for a long time. "You were not born," she says at last. "It is not yours." Then she moves her suitcase, so that there is room on the bed for an old woman to sit down.',
      ],
      why: [
        'An old habit',
        '"Because the first year I was ashamed," says Mrs. Adler, "and the second year I was ashamed of having said nothing the first year. It adds up. After fifty years, it is the biggest thing you own."',
      ],
      alone: [
        'The front desk',
        'You sit in the lobby and listen to the hotel. After a while you hear two voices upstairs, talking quietly. A little after that, for the first time in sixty years, somebody up there laughs.',
      ],
    },
    outro() {
      elise('If it is only a book, could somebody not write in it?');
      say('It is ten to five. The night ends at six. You pull the keyboard towards you.');
    },
  },

  5: {
    name: 'Ink',
    line: 'Until now you have only read the ledger. Tonight you write in it.',
    look: 'plum',
    room: 'corridor',
    teach: ['INSERT', 'UPDATE', 'DELETE', 'WHERE'],
    redo: 'Write a different last line',
    intro() {
      state.opened = state.adler = true;
      adler('My nephew says you can change it. He says that is what it is for.');
      say(
        'Reading a database is safe. Writing in one is not. There is no undo, and the hotel seems to believe whatever the ledger says.',
      );
      tip(
        '<code>INSERT INTO</code> adds a row. The values go in the same order as the columns: <b>number, floor, kind</b>.',
      );
    },
    steps: [
      {
        goal: 'Put room 313 back: floor 3, a double',
        code: "INSERT INTO rooms (number, floor, kind)\nVALUES (0, 0, '')",
        hint: [
          'Fill in the three values. Numbers have no quotes. Text does.',
          "INSERT INTO rooms (number, floor, kind)\nVALUES (313, 3, 'double')",
        ],
        after: 'SELECT * FROM rooms WHERE number = 313',
        want: "SELECT 313 AS number, 3 AS floor, 'double' AS kind",
        learn: 'INSERT',
        onPass() {
          state.number = true;
          say(
            'Downstairs, on the key rack, something small and brass falls onto a hook.',
            'The light in the room gets warmer. You can see the wallpaper now. It has birds on it.',
          );
          say('In the corridor, someone starts to whistle.');
          tip(
            '<code>UPDATE</code> changes rows that are already there. Always say <b>which</b> rows with <code>WHERE</code>. Without it, you change every row in the table.',
          );
        },
      },
      {
        goal: "End Anton's shift: set his left_year to 1984",
        code: 'UPDATE staff\nSET left_year = 1984\n',
        hint: [
          "Stop! This would end everybody's shift. Add <code>WHERE name = 'Anton Maron'</code>.",
          "UPDATE staff\nSET left_year = 1984\nWHERE name = 'Anton Maron'",
        ],
        after: 'SELECT name FROM staff WHERE left_year = 1984',
        want: "SELECT 'Anton Maron' AS name",
        wrong: (rows: number) =>
          rows > 1
            ? `You just ended the shift of ${rows} people. In the kitchen, the cook puts down his spoon and reaches for his coat. You put the old values back before he gets to the door. Say <b>who</b> you mean, with <code>WHERE</code>.`
            : '',
        learn: 'UPDATE',
        onPass() {
          state.anton = true;
          say(
            'The whistling stops outside the door. There is a knock, the cheerful kind: one, two, and-three.',
            'He is seventeen. His cap is too big for him.',
          );
          say('"Sorry I am late," says Anton. "They kept me on."');
          say('Nobody speaks for a while, and that is all right.');
        },
      },
      { choice: 'watch' },
      () => {
        say(
          'The window is turning grey. There is one line left to write tonight, and Mrs. Adler hands you the keyboard.',
        );
        adler('You decide. I have decided enough.');
        output(
          'INSERT  a stay in 313 for tonight, so they have a room to rest in\nDELETE  the old stays in 313, so she never has to come back\nDELETE  room 313 itself, and let the wall close',
        );
        tip(
          'A stay needs five values: <b>id, guest_id, room, year, nights</b>. Elise is guest 101. To remove rows, use <code>DELETE FROM table WHERE ...</code>, and never forget the <code>WHERE</code>.',
        );
      },
      {
        goal: 'Write the last line of the night',
        code: '',
        hint: [
          'To give them a room for tonight, add a stay for guest 101 in room 313, in 1984. To let her go, delete the stays where the room is 313.',
          'INSERT INTO stays (id, guest_id, room, year, nights)\nVALUES (47, 101, 313, 1984, 1)',
        ],
        final: true,
        learn: 'DELETE',
      },
    ],
    choices: {
      watch: {
        options: [
          [
            'Look at your shoes',
            () => {
              state.trust++;
              say('They are good shoes. You study them carefully. Mrs. Adler blows her nose.');
            },
          ],
          [
            'Offer to carry the suitcase',
            () => {
              state.trust++;
              say(
                '"That is my job," says Anton, and he picks it up. It does not weigh anything any more.',
              );
            },
          ],
          [
            'Check the time',
            () => {
              changeMeter(4);
              say('Nineteen minutes past five. There is still time for one more line.');
            },
          ],
        ],
      },
    },
    endings: {
      stay: [
        'One more night',
        "You write them in: room 313, 1984, one night. They talk until it gets light. At six you take up two coffees, and the room is empty. The bed is made. On the pillow there is a bellboy's cap, and a tip that is much too big.",
      ],
      free: [
        'Checked out',
        'You remove the six old nights, one by one, and Elise looks lighter each time. "I do not have to remember to come back," she says, surprised. They take the stairs, two at a time. Mrs. Adler goes ahead of them and holds the front door open, and she stands there until the street is empty.',
      ],
      sealed: [
        'The wall',
        'You take the room out of the book again. The birds fade from the wallpaper, and the light goes with them. You are standing in a corridor between 312 and 314. It is very quiet. You did it so that they could rest. You hope that is what you did.',
      ],
    },
    outro() {
      say('At six the morning clerk comes in, shaking his umbrella. "Quiet night?" he says.');
      say(
        '<b>The end.</b> You started by asking to see a list of rooms. You just gave a hotel its missing room back, and sent a bellboy home.',
      );
    },
  },
};
