/**
 * Nine Hundred Umbrellas: part 3 of the SQL story.
 *
 * Here the player builds. A rule cannot be seen in any table, so many tasks have a `check` that tries to break it.
 */
import { compare, query } from '../../engine/sql';
import { begin, powerCut, probe } from '../../engine/sql/game';
import { changeMeter, output, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { escapeHtml } from '../../engine/text';
import { THIEF } from './office';

const odile = speaker('ODILE', 210);
const juno = speaker('JUNO', 340);
const tomas = speaker('TOMAS', 150);
const harald = speaker('HARALD', 120);

export const glossary: Record<string, string> = {
  'CREATE TABLE': 'makes a new table, and says which columns it has',
  'INTEGER, TEXT': 'what goes into a column: whole numbers, or words',
  'PRIMARY KEY': 'the column that every row is found by. It can never be there twice',
  'NOT NULL': 'this column may not be empty',
  UNIQUE: 'the same value may not be there twice',
  DEFAULT: 'what is written if you say nothing',
  'say it once': 'every fact is written down in one place only, and everything else points to it',
  REFERENCES: 'the number has to be a real row in the other table. It is called a foreign key',
  'INSERT ... SELECT': 'fills one table with the answer of a question',
  'ALTER TABLE': 'changes a table that exists already, and keeps its rows',
  CHECK: 'a rule of your own, such as: not less than zero',
  BEGIN: 'starts a transaction. From here on, nothing is final',
  COMMIT: 'everything since BEGIN counts now, all at once',
  ROLLBACK: 'everything since BEGIN never happened',
  'all or nothing': 'steps that belong together either all happen, or none of them does',
  'EXPLAIN QUERY PLAN': 'shows how the database looks for something (in SQLite)',
  'CREATE INDEX': 'a sorted list, so that the database does not have to read every row',
  'ROW_NUMBER( ) OVER': 'numbers the rows, and keeps all of them',
  'PARTITION BY': 'starts counting again for every group',
  'SUM( ) OVER': 'adds up row by row, so that you see the total grow',
  'CREATE VIEW': 'saves a question under a name. You can use it like a table',
  "''": "how you write one ' inside of a text",
  'SQL injection': 'somebody types SQL into a box, and the program runs it',
  '?': 'a place for a value. What goes in there is always text, and never a command',
  'only what they need':
    'everybody can see and change only what their work needs, and nothing else',
  'CREATE UNIQUE INDEX': 'an index that is also a rule: no two rows with the same values',
};
export const concepts = ['say it once', 'all or nothing', 'SQL injection', 'only what they need'];

const rows = (sql: string) => query(state.db, sql).rows;
const one = (sql: string) => rows(sql)[0]?.[0];
/** Does this table have these columns? Returns nothing if it does, or what is missing. */
function missing(table: string, columns: string[]): string | undefined {
  const has = rows(`SELECT lower(name) FROM pragma_table_info('${table}')`).flat();
  if (!has.length) return `There is no table called <b>${table}</b> yet.`;
  const gone = columns.filter((column) => !has.includes(column));
  if (gone.length) return `The table has no column called <b>${gone[0]}</b>.`;
  if (has.length > columns.length)
    return `It should have only these columns: <b>${columns.join(', ')}</b>.`;
}
/** Is the rule there? It tries to break it. */
const stops = (sql: string, error: RegExp) => error.test(String(probe(sql)));
const boxes = () => rows('SELECT coins FROM boxes ORDER BY stand').flat().join(' ');
const LAST = `WITH ranked AS (
  SELECT umbrella_id, member_id,
    ROW_NUMBER() OVER (PARTITION BY umbrella_id ORDER BY id DESC) AS nr
  FROM loans
)
SELECT umbrella_id, member_id FROM ranked WHERE nr = 1`;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'A table for the rain',
    line: 'The list of all umbrellas has been washed away. Build a new one, and this time with rules.',
    look: 'drizzle',
    room: 'office',
    teach: ['CREATE TABLE', 'INTEGER, TEXT', 'PRIMARY KEY', 'NOT NULL', 'UNIQUE', 'DEFAULT'],
    intro() {
      say(
        'In Mizzle it rains on three hundred and ten days of the year. Nobody there owns an umbrella. The town has <b>nine hundred</b> of them, in stands on every corner. You take one, you walk, you put it back.',
        'Until last night, there was a big book that said who had which. Then the roof of the Umbrella Office gave up.',
      );
      odile('It is still a very beautiful book. It is only that all the pages are blue now.');
      say(
        'Odile Brack has run the office for forty years. She puts a laptop in front of you, and she puts it down very carefully, as if it could bite.',
      );
      tip(
        'There is <b>nothing</b> in this database. Not one table. You make the first one. <code>CREATE TABLE</code>, then the name, and in brackets the columns. Every column says what goes into it: <code>INTEGER</code> for whole numbers, <code>TEXT</code> for words.',
      );
    },
    steps: [
      {
        goal: 'Make a table called umbrellas, with id (a number), colour (a text) and stand (a text)',
        code: 'CREATE TABLE umbrellas (\n  id INTEGER,\n  \n)',
        hint: [
          'Two columns are missing: <code>colour TEXT</code> and <code>stand TEXT</code>, with a comma between them.',
          'CREATE TABLE umbrellas (\n  id INTEGER,\n  colour TEXT,\n  stand TEXT\n)',
        ],
        check: () => missing('umbrellas', ['id', 'colour', 'stand']) || true,
        learn: ['CREATE TABLE', 'INTEGER, TEXT'],
        onPass() {
          state.table = 1;
          say(
            '"Done", it says. There is a table now, where there was nothing before. It is empty, and very tidy.',
          );
          odile('Begin with these three. They were in my own hand when the roof came in.');
          tip(
            'You know <code>INSERT</code> from the hotel. You can put in several rows at once, with a comma between them.',
          );
        },
      },
      {
        goal: "Put in three umbrellas: 1, 'red', 'Harbour', then 2, 'green', 'Station', then 3, 'black', 'Harbour'",
        code: "INSERT INTO umbrellas VALUES\n  (1, 'red', 'Harbour'),\n",
        hint: [
          'Two more brackets like the first one. After the last one there is no comma.',
          "INSERT INTO umbrellas VALUES\n  (1, 'red', 'Harbour'),\n  (2, 'green', 'Station'),\n  (3, 'black', 'Harbour')",
        ],
        after: 'SELECT id, colour, stand FROM umbrellas',
        want: "SELECT 1, 'red', 'Harbour' UNION ALL SELECT 2, 'green', 'Station' UNION ALL SELECT 3, 'black', 'Harbour'",
        onPass() {
          state.table = 2;
          say(
            'The door flies open, and a girl comes in with a wet dog. She is about twelve. The dog may be older.',
          );
          juno('Is that the new book? Can I do one?');
          say(
            'Juno runs messages between the stands. Before anybody can say anything, she has typed something. <b>2, yellow, Market.</b>',
          );
          state.db.run("INSERT INTO umbrellas VALUES (2, 'yellow', 'Market')");
          output(
            'id  colour  stand\n--  ------  -------\n1   red     Harbour\n2   green   Station\n3   black   Harbour\n2   yellow  Market',
          );
          odile('Now there are two umbrellas with the number two.');
          juno('It didn’t say anything!');
          say('No. It did not. Nobody had told it that this is wrong.');
        },
      },
      { choice: 'two' },
      () => {
        state.db.run('DROP TABLE umbrellas');
        state.table = 0;
        say('You throw the table away. With four rows, you can still do that.');
        tip(
          'Build it again, with rules. <code>id INTEGER PRIMARY KEY</code>: every number only once. <code>colour TEXT NOT NULL</code>: it may not be empty. You write the rule behind the column, and from then on the database looks after it. Always, and at night too.',
        );
      },
      {
        goal: 'Make the table umbrellas again. id is the PRIMARY KEY, colour may not be empty, and stand is a text',
        code: 'CREATE TABLE umbrellas (\n  id INTEGER,\n  colour TEXT,\n  stand TEXT\n)',
        hint: [
          'Write <code>PRIMARY KEY</code> behind <code>id INTEGER</code>, and <code>NOT NULL</code> behind <code>colour TEXT</code>.',
          'CREATE TABLE umbrellas (\n  id INTEGER PRIMARY KEY,\n  colour TEXT NOT NULL,\n  stand TEXT\n)',
        ],
        check() {
          const wrong = missing('umbrellas', ['id', 'colour', 'stand']);
          if (wrong) return wrong;
          const put = (id: number, colour = "'red'") =>
            `INSERT INTO umbrellas (id, colour, stand) VALUES (${id}, ${colour}, 'Harbour');`;
          if (!stops(put(7) + put(7), /UNIQUE/))
            return 'There could still be two umbrellas with the same number. Which column has to be the <code>PRIMARY KEY</code>?';
          if (!stops(put(7, 'NULL'), /NOT NULL/))
            return 'There could still be an umbrella without a colour. <code>NOT NULL</code> goes behind <code>colour TEXT</code>.';
          return (
            probe("INSERT INTO umbrellas (id, colour) VALUES (7, 'red')") === true ||
            'An umbrella does not have to be in a stand. Somebody may be holding it. So <b>stand</b> can be empty.'
          );
        },
        learn: ['PRIMARY KEY', 'NOT NULL'],
        onPass() {
          state.table = 3;
          state.db.run(
            "INSERT INTO umbrellas VALUES (1, 'red', 'Harbour'), (2, 'green', 'Station'), (3, 'black', 'Harbour')",
          );
          say('You put the three umbrellas back in.');
          juno('And if I do it again? With the yellow one?');
          tip(
            'Good question. A rule that nobody has ever tried is only a hope. <b>Try to break it.</b>',
          );
        },
      },
      {
        goal: 'Try to put in another umbrella with the number 2, and see what happens',
        code: "INSERT INTO umbrellas VALUES\n  ( , 'yellow', 'Market')",
        hint: [
          'Write the <code>2</code> in front of the first comma. This time, an error is what you want.',
          "INSERT INTO umbrellas VALUES\n  (2, 'yellow', 'Market')",
        ],
        fails: /UNIQUE constraint failed: umbrellas\.id/,
        check: () =>
          'That number was still free, so it worked. Take one that is there already: 1, 2 or 3.',
        learn: 'PRIMARY KEY',
        onPass() {
          say('<b>UNIQUE constraint failed: umbrellas.id.</b> And nothing was written.');
          juno('It said no! To me!');
          odile('I like it.');
          say(
            'Now the people. Everybody pays a <b>deposit</b> once, five coins, and gets it back when they move away. The office rings you up if an umbrella is missing, so it needs your phone number.',
          );
          tip(
            'Two more rules. <code>UNIQUE</code>: no two people have the same phone number. <code>DEFAULT 5</code>: if you do not say how much, it is 5.',
          );
        },
      },
      {
        goal: 'Make a table members: id (PRIMARY KEY), name (a text, never empty), phone (a text, UNIQUE), deposit (a number, DEFAULT 5)',
        code: 'CREATE TABLE members (\n  id INTEGER PRIMARY KEY,\n  \n)',
        hint: [
          'Three more columns: <code>name TEXT NOT NULL</code>, <code>phone TEXT UNIQUE</code>, <code>deposit INTEGER DEFAULT 5</code>.',
          'CREATE TABLE members (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  phone TEXT UNIQUE,\n  deposit INTEGER DEFAULT 5\n)',
        ],
        check() {
          const wrong = missing('members', ['id', 'name', 'phone', 'deposit']);
          if (wrong) return wrong;
          const put = (id: number, name: string, phone: number) =>
            `INSERT INTO members (id, name, phone) VALUES (${id}, ${name}, '${phone}');`;
          if (!stops(put(1, "'a'", 1) + put(1, "'b'", 2), /UNIQUE/))
            return '<b>id</b> is not the <code>PRIMARY KEY</code> yet.';
          if (
            !/^integer$/i.test(
              String(one("SELECT type FROM pragma_table_info('members') WHERE name = 'id'")),
            )
          )
            return 'Write <code>INTEGER</code> in full for the id. Only then does SQLite find the next free number by itself.';
          if (!stops(put(1, 'NULL', 1), /NOT NULL/))
            return 'There could be a member without a name. What goes behind <code>name TEXT</code>?';
          if (!stops(put(1, "'a'", 1) + put(2, "'b'", 1), /UNIQUE/))
            return 'Two members could have the same phone number.';
          return (
            Number(
              one("SELECT dflt_value FROM pragma_table_info('members') WHERE name = 'deposit'"),
            ) === 5 ||
            'If nobody says how much the deposit is, it should be 5: <code>DEFAULT 5</code>.'
          );
        },
        learn: ['UNIQUE', 'DEFAULT'],
        onPass() {
          odile('Put me in first. I have paid as well, in 1986.');
          tip(
            'Say which columns you fill, and leave out the rest: <code>INSERT INTO members (name, phone) VALUES (...)</code>. The number and the deposit come by themselves.',
          );
        },
      },
      {
        goal: "Add Odile Brack with the phone number '100'. Say only the name and the phone",
        code: 'INSERT INTO members (name, phone)\n',
        hint: [
          "The second line is <code>VALUES ('Odile Brack', '100')</code>. A phone number is a text: nobody wants to add them up.",
          "INSERT INTO members (name, phone)\nVALUES ('Odile Brack', '100')",
        ],
        after: 'SELECT id, name, phone, deposit FROM members',
        want: "SELECT 1, 'Odile Brack', '100', 5",
        learn: 'DEFAULT',
        onPass() {
          output(
            'id  name         phone  deposit\n--  -----------  -----  -------\n1   Odile Brack  100    5',
          );
          say('You wrote two things, and there are four. Odile looks at her row for a long time.');
          odile('Number one. Well.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      two: {
        options: [
          [
            '"The mistake was mine, not yours."',
            () => {
              state.trust++;
              state.carry.kind = 1;
              juno('Really?');
              say(
                'Really. A table that lets you do something wrong is a table that somebody has not finished.',
              );
            },
          ],
          [
            '"Everybody has to be careful, that is all."',
            () => {
              changeMeter(-4);
              odile(
                'We were careful for forty years. I have found nine umbrellas with the number seven.',
              );
            },
          ],
          [
            '"How would the old book have noticed?"',
            () => {
              state.trust++;
              odile('I would have noticed. On a Sunday, when I read it.');
              say('She thinks about that. "I would quite like to have my Sundays back," she says.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Hang the wet book up to dry',
            () => {
              state.trust++;
              finish('book');
            },
          ],
          ['Give the dog a towel', () => finish('dog')],
          [
            'Look for the hole in the roof',
            () => {
              changeMeter(-3);
              finish('roof');
            },
          ],
        ],
      },
    },
    endings: {
      book: [
        'Nine hundred blue pages',
        'You hang the pages on a string, all across the room, like washing. There is not one word on them any more. In the evening the light comes through, and the whole office is under water. "It was always going to be a nice book," says Odile.',
      ],
      dog: [
        'Member number two',
        'He is called Mackintosh. He lies on the towel as if he had paid for it. In the evening you see that Juno has added him. Name: Mackintosh. Phone: 100, and she got an error, and then she wrote 100b.',
      ],
      roof: [
        'A very small hole',
        'It is as big as a coin. You look through it, and a drop falls into your eye. "Forty years," says Odile below you, "and I always thought that it would be the wind."',
      ],
    },
    outro: () =>
      say(
        'Outside, somebody is already waiting with a shoebox. It is full of wet pieces of paper, and on every one there is a name.',
      ),
  },

  2: {
    name: 'The shoebox',
    line: 'Two hundred and ten scraps of paper, and Ada Moss is written in three different ways. Say every fact once, and let the rest point to it.',
    look: 'drizzle',
    room: 'office',
    teach: ['say it once', 'REFERENCES', 'INSERT ... SELECT', 'ALTER TABLE', 'CHECK'],
    intro() {
      state.table = 3;
      state.paper = 1;
      say(
        'The man with the shoebox is called Tomas. He mends the umbrellas. When the book got wet, he asked everybody at every stand to write down, on anything they had, who they are and which umbrella they have.',
      );
      tomas('There is one on a slice of toast. I have copied that one.');
      say(
        'Juno has typed them all in, exactly as they are. The table is called <code>scraps</code>: name, phone, umbrella_id and day.',
      );
      tip(
        'Have a look at one person. The phone number <b>117</b> belongs to Ada Moss. Which names are there with this number? <code>DISTINCT</code> shows every name only once.',
      );
    },
    steps: [
      {
        goal: "Show every different name in scraps that has the phone number '117'",
        code: 'SELECT DISTINCT \nFROM scraps\n',
        hint: [
          "After <code>DISTINCT</code> comes <code>name</code>, and the last line is <code>WHERE phone = '117'</code>.",
          "SELECT DISTINCT name\nFROM scraps\nWHERE phone = '117'",
        ],
        want: "SELECT DISTINCT name FROM scraps WHERE phone = '117'",
        learn: 'say it once',
        onPass() {
          say(
            'Ada Moss. A. Moss. Ada Mos. For you that is one person. For a database, it is three.',
          );
          odile('And if she gets married, I have to change it on every piece of paper.');
          tip(
            'So <b>say it once</b>. The name is in <code>members</code>, in one row, and nowhere else. A loan only says "member 17 has umbrella 593". Two numbers, and a day. If the name changes, you change it in one place.',
          );
          tip(
            'But a number can also be nonsense. <code>REFERENCES members (id)</code> behind a column says: this has to be a real member.',
          );
        },
      },
      {
        goal: 'Make a table loans: id (PRIMARY KEY), member_id (a real member), umbrella_id (a real umbrella), day (a text, never empty)',
        code: 'CREATE TABLE loans (\n  id INTEGER PRIMARY KEY,\n  member_id INTEGER REFERENCES members (id),\n  \n)',
        hint: [
          'The next column looks like the one for the member: <code>umbrella_id INTEGER REFERENCES umbrellas (id)</code>. Then <code>day TEXT NOT NULL</code>.',
          'CREATE TABLE loans (\n  id INTEGER PRIMARY KEY,\n  member_id INTEGER REFERENCES members (id),\n  umbrella_id INTEGER REFERENCES umbrellas (id),\n  day TEXT NOT NULL\n)',
        ],
        check() {
          const wrong = missing('loans', ['id', 'member_id', 'umbrella_id', 'day']);
          if (wrong) return wrong;
          const put = (member: number, umbrella: number, day = "'2026-10-01'") =>
            `INSERT INTO loans (member_id, umbrella_id, day) VALUES (${member}, ${umbrella}, ${day});`;
          if (!stops(put(999, 1), /FOREIGN KEY/))
            return 'A loan could still belong to member 999, and there is no such person.';
          if (!stops(put(1, 1200), /FOREIGN KEY/))
            return 'Somebody could still borrow umbrella 1200, and there is no such umbrella.';
          if (!stops(put(1, 1, 'NULL'), /NOT NULL/)) return 'The day could still be empty.';
          return (
            probe(put(1, 1)) === true ||
            'A good loan does not fit into this table. Compare the columns with the goal.'
          );
        },
        learn: 'REFERENCES',
        onPass() {
          say(
            'A column that points at another table is called a <b>foreign key</b>. It is the string between the pieces.',
          );
          juno('Can I try to break it? I am good at that.');
          tip('Lend member 1 the umbrella number <b>1200</b>. There are only 900.');
        },
      },
      {
        goal: "Try to lend umbrella 1200 to member 1, on '2026-10-29'",
        code: 'INSERT INTO loans (member_id, umbrella_id, day)\nVALUES ',
        hint: [
          "The three values, in the same order as the columns: <code>(1, 1200, '2026-10-29')</code>.",
          "INSERT INTO loans (member_id, umbrella_id, day)\nVALUES (1, 1200, '2026-10-29')",
        ],
        fails: /FOREIGN KEY constraint failed/,
        check: () => 'That is a real umbrella, so it worked. Take one that does not exist: 1200.',
        learn: 'REFERENCES',
        onPass() {
          say(
            '<b>FOREIGN KEY constraint failed.</b> Juno makes a small line on the wall. It is already her second one.',
          );
          tip(
            'Now the shoebox. You do not have to type 210 rows. An <code>INSERT</code> can take its rows from a <code>SELECT</code>. The phone number tells you which member it is.',
          );
        },
      },
      { choice: 'names' },
      {
        goal: 'Fill loans with all the scraps: the id of the member (find it with the phone), the umbrella_id and the day',
        code: 'INSERT INTO loans (member_id, umbrella_id, day)\nSELECT \nFROM scraps s\nJOIN members m ON ',
        hint: [
          'They belong together where <code>m.phone = s.phone</code>. Then take <code>m.id, s.umbrella_id, s.day</code>.',
          'INSERT INTO loans (member_id, umbrella_id, day)\nSELECT m.id, s.umbrella_id, s.day\nFROM scraps s\nJOIN members m ON m.phone = s.phone',
        ],
        after: 'SELECT member_id, umbrella_id, day FROM loans',
        want: 'SELECT m.id, s.umbrella_id, s.day FROM scraps s JOIN members m ON m.phone = s.phone',
        learn: 'INSERT ... SELECT',
        wrong: (n) =>
          n > 0 && n < 210
            ? `Only ${n} of the 210 scraps found their member. The names are written in many ways, but the phone numbers are always right.`
            : '',
        onPass() {
          state.paper = 2;
          say(
            '210 rows, in no time at all. Every one of them points at a real person and at a real umbrella. Ada Moss is there four times, and she is always number 17.',
          );
          tomas('And where do I write that one is broken?');
          say('He holds up number 88. It looks like a very sad spider.');
          tip(
            "You do not have to start again for that. <code>ALTER TABLE</code> adds a column to a table that is full already. And <code>CHECK</code> is a rule that you make up yourself: <code>CHECK (state IN ('good', 'broken', 'lost'))</code>.",
          );
        },
      },
      {
        goal: "Add a column state to umbrellas: a text, 'good' if you say nothing, and only 'good', 'broken' or 'lost'",
        code: "ALTER TABLE umbrellas\nADD COLUMN state TEXT\n  DEFAULT 'good'\n  ",
        hint: [
          "One line is missing: <code>CHECK (state IN ('good', 'broken', 'lost'))</code>.",
          "ALTER TABLE umbrellas\nADD COLUMN state TEXT\n  DEFAULT 'good'\n  CHECK (state IN ('good', 'broken', 'lost'))",
        ],
        check() {
          const wrong = missing('umbrellas', ['id', 'colour', 'stand', 'state']);
          if (wrong) return wrong;
          if (one("SELECT COUNT(*) FROM umbrellas WHERE state = 'good'") !== 900)
            return "All 900 umbrellas should be 'good' now. That is what <code>DEFAULT 'good'</code> is for.";
          for (const word of ['broken', 'lost'])
            if (probe(`UPDATE umbrellas SET state = '${word}' WHERE id = 88`) !== true)
              return `The rule does not allow the word <b>${word}</b>.`;
          return (
            stops("UPDATE umbrellas SET state = 'spider' WHERE id = 88", /CHECK/) ||
            'Somebody could still write "spider". Add the rule: <code>CHECK (state IN (...))</code>.'
          );
        },
        learn: ['ALTER TABLE', 'CHECK'],
        onPass() {
          state.table = 4;
          say('Nine hundred umbrellas have a new column, and nobody had to touch them.');
          tip(
            'Now write down that number 88 is broken. And please think of the <code>WHERE</code>.',
          );
        },
      },
      {
        goal: "Set the state of umbrella 88 to 'broken'",
        code: 'UPDATE umbrellas\n',
        hint: [
          "Two more lines: <code>SET state = 'broken'</code> and <code>WHERE id = 88</code>.",
          "UPDATE umbrellas\nSET state = 'broken'\nWHERE id = 88",
        ],
        after: "SELECT id, state FROM umbrellas WHERE state <> 'good'",
        want: "SELECT 88, 'broken'",
        learn: 'CHECK',
        wrong: (n) =>
          n === 900
            ? 'Now all nine hundred are broken. Tomas has to sit down. It is undone. Where is the <code>WHERE</code>?'
            : '',
        onPass: () => tomas('Thank you. She was a good umbrella. She will be again.'),
      },
      { choice: 'end' },
    ],
    choices: {
      names: {
        options: [
          [
            '"Why do we take the phone, and not the name?"',
            () => {
              state.trust++;
              odile('Because nobody makes up a new way to write 117.');
            },
          ],
          [
            '"Could we not just clean up the names?"',
            () => {
              state.trust++;
              say(
                'You could. And next week there would be a new one. "Ada M.," says Juno. "Aunt Ada. ADA!" She could go on for some time.',
              );
            },
          ],
          [
            '"I would have typed it all in by hand."',
            () => {
              changeMeter(-3);
              juno('I <i>did</i>.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Learn from Tomas how to mend number 88',
            () => {
              state.trust++;
              finish('mend');
            },
          ],
          ['Ring Ada Moss, and ask how she writes her name', () => finish('ada')],
          ['Read all the scraps of paper once more', () => finish('scraps')],
        ],
      },
    },
    endings: {
      mend: [
        'Number 88',
        'You hold the wire, and he sews. It takes an hour, and it takes nine stitches. At the end he opens it, over both of you, inside. "That brings bad luck," says Odile. "Not here," says Tomas. "Here it brings customers."',
      ],
      ada: [
        'Three ways',
        '"It depends on how much space there is," says Ada Moss. You ask her what she would like to have in the book. For a moment you only hear the rain, at both ends. "Nobody has ever asked me that," she says. "Write Adelheid."',
      ],
      scraps: [
        'On a slice of toast',
        '"I have number 340. It is blue. I took it on the day that my father died, and I did not bring it back, and nobody ever said a word. Thank you." There is no name on it. You put it back on top of the others.',
      ],
    },
    outro: () =>
      say(
        'That night there is thunder over the harbour. In Mizzle, nobody even looks up. But you have the laptop on your knees, and it has a cable.',
      ),
  },

  3: {
    name: 'Lights out',
    line: 'You carry forty coins from one box to another, and in the middle of it the lights go out. Learn how to do two things at once, or neither of them.',
    look: 'drizzle',
    room: 'storm',
    teach: ['BEGIN', 'COMMIT', 'ROLLBACK', 'all or nothing'],
    intro() {
      state.table = 4;
      state.paper = 2;
      say(
        'There is a box for the deposits at every big stand. The table is called <code>boxes</code>: stand and coins. At the Harbour there are 140, at the Market 60, and at the Station 35.',
      );
      odile('The Station needs more. Take forty from the Harbour, and give them to the Station.');
      say('That is two steps. Out of one box, and into the other.');
      tip(
        'Begin with the first one: <code>UPDATE boxes SET coins = coins - 40</code>, and only for the Harbour.',
      );
    },
    steps: [
      {
        goal: "Take 40 coins out of the box 'Harbour'",
        code: 'UPDATE boxes\nSET coins = coins - 40\n',
        hint: [
          "Only one box: <code>WHERE stand = 'Harbour'</code>.",
          "UPDATE boxes\nSET coins = coins - 40\nWHERE stand = 'Harbour'",
        ],
        after: 'SELECT stand, coins FROM boxes',
        want: "SELECT 'Harbour', 100 UNION ALL SELECT 'Market', 60 UNION ALL SELECT 'Station', 35",
        never: [/station/i, 'Slowly. The first step first: only the Harbour.'],
        onPass() {
          state.dark = 1;
          say(
            'You begin to type the second line. There is a very white light, and then there is <b>no</b> light.',
          );
          say(
            'It takes eleven minutes. Then the lamp comes back, and the laptop, and everything looks as it did before.',
          );
          tip('Does it? Add up all the coins. Before the storm, there were 235.');
        },
      },
      {
        goal: 'How many coins are there in all the boxes together? One number',
        code: 'SELECT \nFROM boxes',
        hint: ['You know this one: <code>SUM(coins)</code>.', 'SELECT SUM(coins)\nFROM boxes'],
        want: 'SELECT SUM(coins) FROM boxes',
        learn: 'all or nothing',
        onPass() {
          state.dark = 0;
          say(
            '<b>195.</b> Forty coins are gone. They are not at the Harbour, and they are not at the Station. They are nowhere. They were in the air when the lights went out.',
          );
          odile('In forty years, I have never lost one.');
          say('Every bank in the world has this problem. And every bank has the same answer.');
          state.db.run("UPDATE boxes SET coins = 140 WHERE stand = 'Harbour'");
          tip(
            'You put the forty back. Now do it properly. <code>BEGIN;</code> tells the database: what comes now belongs together, and it does not count until I say so. Several commands need a <code>;</code> between them.',
          );
        },
      },
      {
        goal: 'Say BEGIN, and take the 40 coins out of the Harbour again',
        code: 'BEGIN;\n\nUPDATE boxes\n',
        hint: [
          'It is the same update as before, after <code>BEGIN;</code>.',
          "BEGIN;\n\nUPDATE boxes\nSET coins = coins - 40\nWHERE stand = 'Harbour';",
        ],
        never: [
          /commit|rollback|station/i,
          'Not yet. Only <code>BEGIN;</code>, and the first step.',
        ],
        check() {
          const right = boxes() === '100 60 35';
          if (!state.open)
            return right
              ? 'The coins are out, but nothing has begun. Put <code>BEGIN;</code> in front of it.'
              : 'Put <code>BEGIN;</code> first, and then the update.';
          return right || 'Good, it has begun. Now take 40 out of the Harbour, and only there.';
        },
        learn: 'BEGIN',
        onPass() {
          say(
            'You have your finger on the next key. Outside, the sky over the harbour goes <b>white</b>.',
          );
          powerCut();
          state.dark = 1;
          say('Dark. The rain. Somewhere below you, Mackintosh sighs.');
          say('Eleven minutes.');
          tip('Look into the boxes. You are nearly afraid to.');
        },
      },
      {
        goal: 'Show all the boxes',
        code: 'SELECT ',
        hint: ['Everything: <code>SELECT * FROM boxes</code>.', 'SELECT * FROM boxes'],
        want: 'SELECT * FROM boxes',
        learn: 'BEGIN',
        onPass() {
          state.dark = 0;
          say(
            '<b>140.</b> As if you had never begun. You did not say that it was finished, so for the database it never was.',
          );
          odile('So it waits for the end of the sentence.');
          tip(
            'That is exactly it. And the end of the sentence is <code>COMMIT;</code>. Now all of it: <code>BEGIN;</code>, 40 out of the Harbour, 40 into the Station, <code>COMMIT;</code>',
          );
        },
      },
      {
        goal: 'In one transaction: 40 coins out of the Harbour, 40 into the Station, and COMMIT',
        code: "BEGIN;\n\nUPDATE boxes SET coins = coins - 40\nWHERE stand = 'Harbour';\n\n",
        hint: [
          "The second update has a <code>+</code>, and it is for the 'Station'. And at the very end: <code>COMMIT;</code>",
          "BEGIN;\n\nUPDATE boxes SET coins = coins - 40\nWHERE stand = 'Harbour';\n\nUPDATE boxes SET coins = coins + 40\nWHERE stand = 'Station';\n\nCOMMIT;",
        ],
        check(sql) {
          const now = boxes();
          if (state.open)
            return now === '100 60 75'
              ? 'Both steps are done, and still nothing is final. Finish the sentence: <code>COMMIT;</code>'
              : now === '100 60 35'
                ? 'It has begun, and the first step is done. Now the Station, and then <code>COMMIT;</code>'
                : 'It has begun. If the numbers are wrong, <code>ROLLBACK;</code> takes you back to the start.';
          if (now === '100 60 75')
            return (
              /commit|end/i.test(sql) ||
              'It worked. But there was no <code>BEGIN;</code>, and between the two steps there could have been a flash. Do it in one transaction.'
            );
          return now === '140 60 35'
            ? 'Everything is as it was before.'
            : 'That is not right yet, so the boxes are as they were before. 40 out of the Harbour, 40 into the Station, and all of it between <code>BEGIN;</code> and <code>COMMIT;</code>.';
        },
        learn: ['COMMIT', 'all or nothing'],
        onPass() {
          say('100, 60, 75. Together, 235. There is thunder, and this time you even wave at it.');
          say('Then you hear a very small voice behind you.');
          juno('I have done something.');
        },
      },
      { choice: 'juno' },
      () => {
        begin();
        state.db.run('DELETE FROM loans');
        state.lost = 1;
        output('BEGIN;\nDELETE FROM loans;\n210 row(s) changed');
        juno(
          'I wanted to delete <i>one</i>. I forgot the WHERE. I did write BEGIN, because you did.',
        );
        tip('How many loans are left? Look.');
      },
      {
        goal: 'How many rows are there in loans? One number',
        code: 'SELECT ',
        hint: [
          'Count them: <code>SELECT COUNT(*) FROM loans</code>.',
          'SELECT COUNT(*) FROM loans',
        ],
        want: 'SELECT COUNT(*) FROM loans',
        never: [/commit|\bend\b|rollback/i, 'Wait. First look how bad it is.'],
        onPass() {
          say('<b>0.</b> The whole shoebox. Tomas, the toast, all of it.');
          say('But she has not said <code>COMMIT</code>.');
          tip(
            'There is a word for that. It is one of the most beautiful words that you will ever type.',
          );
        },
      },
      {
        goal: 'Take back everything since BEGIN',
        code: '',
        hint: ['It is one word: <code>ROLLBACK</code>.', 'ROLLBACK'],
        never: [
          /commit|\bend\b/i,
          '<b>Stop!</b> That would make it final. You want the other one.',
        ],
        check: () =>
          (!state.open && one('SELECT COUNT(*) FROM loans') === 210) ||
          'The loans are still gone. Which word takes everything back?',
        learn: 'ROLLBACK',
        onPass() {
          state.lost = 0;
          say('You count again. <b>210.</b>');
          say(
            'Juno does not say anything. She puts both her arms around the laptop, and the dog, who was in the way.',
          );
          tip(
            'Many people do it like this at work, every day: <code>BEGIN</code>, then the dangerous line, then <b>look</b>. And only then <code>COMMIT</code>.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      juno: {
        options: [
          [
            '"Show me. It is all right."',
            () => {
              state.trust++;
              state.carry.calm = 1;
              say(
                'She turns the screen around. She has bitten one of her nails, all the way down.',
              );
            },
          ],
          [
            '"Did you write BEGIN?"',
            () => {
              state.trust++;
              say(
                'She thinks about it for so long that you hear nine drops fall into the bucket. Then she nods.',
              );
            },
          ],
          [
            '"What have you <i>done</i>?"',
            () => {
              changeMeter(-5);
              say('She takes a step back, and she steps on the dog.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Tell Juno about your own worst mistake',
            () => {
              state.trust++;
              finish('mistake');
            },
          ],
          ['Write a big BEGIN on a card, and hang it up', () => finish('card')],
          ['Listen to the storm for a while', () => finish('storm')],
        ],
      },
    },
    endings: {
      mistake: [
        'Without a WHERE',
        'You tell her. All of it, also the part with the telephone. She laughs until she has to sit down on the floor. "And they still let you type things?" "Yes," you say. "<i>Because</i> of that."',
      ],
      card: [
        'On the wall',
        'It hangs over the desk now. In the morning somebody has written something under it, in very tidy old handwriting. "BEGIN. Look. Look again. COMMIT. O. B."',
      ],
      storm: [
        'Eleven minutes',
        'The lights go out once more, around midnight. Nobody gets up. In the dark, Odile says: "Has it all been said?" "Yes," you say. "It has all been said." And the four of you listen to the rain, with nothing at all in the air.',
      ],
    },
    outro: () =>
      say(
        'In the morning, people are standing in front of the office. The line goes down the stairs, and then around the corner. Every one of them wants to know something, and the laptop thinks about it for a long time.',
      ),
  },

  4: {
    name: 'Twelve thousand and one',
    line: 'Six years of loans are in the database now, and it has got slow. Teach it to look things up, instead of reading everything.',
    look: 'drizzle',
    room: 'queue',
    teach: [
      'EXPLAIN QUERY PLAN',
      'CREATE INDEX',
      'ROW_NUMBER( ) OVER',
      'PARTITION BY',
      'SUM( ) OVER',
      'CREATE VIEW',
    ],
    intro() {
      state.table = 4;
      state.queue = 1;
      say(
        'In the cellar there were six more books, and they were dry. A whole class from the school has typed them in. Now <code>loans</code> has <b>twelve thousand</b> rows.',
      );
      say(
        '"Who had number 313 last?" says the first woman in the line. "There was a letter in it."',
      );
      say(
        'You ask. It takes a moment. With twelve thousand rows, it is a very short one. But there are eighty people on the stairs, and next year there will be a million rows.',
      );
      tip(
        'Do not guess why something is slow. <b>Ask.</b> Put <code>EXPLAIN QUERY PLAN</code> in front of a question, and SQLite tells you how it would look for the answer. In PostgreSQL and MySQL you write only <code>EXPLAIN</code>.',
      );
    },
    steps: [
      {
        goal: 'Ask how the database would find all loans of umbrella 313',
        code: 'SELECT * FROM loans\nWHERE umbrella_id = 313',
        hint: [
          'Write <code>EXPLAIN QUERY PLAN</code> in front of it.',
          'EXPLAIN QUERY PLAN\nSELECT * FROM loans\nWHERE umbrella_id = 313',
        ],
        check: (sql, table) =>
          !/^\s*explain\s+query\s+plan/i.test(sql)
            ? 'That is the answer itself. Now ask <b>how</b> it was found: <code>EXPLAIN QUERY PLAN</code> goes in front.'
            : /^SCAN/.test(String(table.rows[0]?.at(-1))) ||
              'Ask about loans, where the umbrella_id is 313.',
        learn: 'EXPLAIN QUERY PLAN',
        onPass() {
          say(
            '<b>SCAN loans.</b> It reads all twelve thousand rows, from the first to the last, to find thirteen of them. Like somebody who looks for one word in a book, and begins on page one.',
          );
          tip(
            'At the end of a good book there is an <b>index</b>: all the words, sorted, with the page. You can make one for a column: <code>CREATE INDEX name ON table (column)</code>.',
          );
        },
      },
      {
        goal: 'Make an index called loans_by_umbrella, for the column umbrella_id in loans',
        code: 'CREATE INDEX loans_by_umbrella\n',
        hint: [
          'The second line says where: <code>ON loans (umbrella_id)</code>.',
          'CREATE INDEX loans_by_umbrella\nON loans (umbrella_id)',
        ],
        check: () =>
          /USING (COVERING )?INDEX/.test(
            String(
              rows('EXPLAIN QUERY PLAN SELECT * FROM loans WHERE umbrella_id = 313')[0].at(-1),
            ),
          ) ||
          'That index does not help with this question. It has to be for <code>umbrella_id</code>, in the table loans.',
        learn: 'CREATE INDEX',
        onPass: () => tip('Ask the same question about the way once more. Has anything changed?'),
      },
      {
        goal: 'Ask again how it would find all loans of umbrella 313',
        code: '',
        hint: [
          'It is the same as before: <code>EXPLAIN QUERY PLAN</code>, and the question.',
          'EXPLAIN QUERY PLAN\nSELECT * FROM loans\nWHERE umbrella_id = 313',
        ],
        check: (sql, table) =>
          (/^\s*explain\s+query\s+plan/i.test(sql) &&
            /^SEARCH/.test(String(table.rows[0]?.at(-1)))) ||
          'Put <code>EXPLAIN QUERY PLAN</code> in front of the question about loans and umbrella 313.',
        learn: 'EXPLAIN QUERY PLAN',
        onPass() {
          state.fast = 1;
          say(
            '<b>SEARCH</b>, and not SCAN. It opens the list in the right place, takes its thirteen rows, and closes it again. With a million rows, that is the difference between a sigh and a cup of coffee.',
          );
          say(
            'It is not free. The index takes space, and with every new loan it has to be written too. So you do not make one for everything. You make one for what people really ask.',
          );
        },
      },
      { choice: 'line' },
      () => {
        tip(
          'Everybody in the line asks the same thing: who had it <b>last</b>? With <code>GROUP BY</code> you would lose the rows, and you need the row. A <b>window</b> keeps them all. <code>ROW_NUMBER() OVER (PARTITION BY umbrella_id ORDER BY id DESC)</code>: for each umbrella, number its loans, the newest first.',
        );
      },
      {
        goal: 'For every loan: umbrella_id, member_id, and its number within the same umbrella, the newest (highest id) first',
        code: 'SELECT umbrella_id, member_id,\n  ROW_NUMBER() OVER (\n    \n  ) AS nr\nFROM loans',
        hint: [
          'In the brackets go two things: <code>PARTITION BY umbrella_id</code>, and then <code>ORDER BY id DESC</code>.',
          'SELECT umbrella_id, member_id,\n  ROW_NUMBER() OVER (\n    PARTITION BY umbrella_id ORDER BY id DESC\n  ) AS nr\nFROM loans',
        ],
        want: 'SELECT umbrella_id, member_id, ROW_NUMBER() OVER (PARTITION BY umbrella_id ORDER BY id DESC) FROM loans',
        learn: ['ROW_NUMBER( ) OVER', 'PARTITION BY'],
        slips: [
          [
            /^(?![\s\S]*partition)/i,
            'Now all twelve thousand are numbered in one long line. Start again for every umbrella: <code>PARTITION BY umbrella_id</code>.',
          ],
          [
            /^(?![\s\S]*desc)/i,
            'Now the <b>oldest</b> loan is number 1. You want the newest: <code>DESC</code>.',
          ],
        ],
        onPass() {
          say(
            'Still twelve thousand rows, but each of them has a number now. 1, 2, 3, and at the next umbrella it begins again.',
          );
          tip(
            'The newest one always has the number <b>1</b>. You cannot use <code>nr</code> in the same <code>WHERE</code>, because it does not exist yet at that moment. So make a small table with <code>WITH</code>, and ask that.',
          );
        },
      },
      {
        goal: 'Show umbrella_id and member_id of the newest loan of every umbrella',
        code: 'WITH ranked AS (\n  SELECT umbrella_id, member_id,\n    ROW_NUMBER() OVER (PARTITION BY umbrella_id ORDER BY id DESC) AS nr\n  FROM loans\n)\n',
        hint: [
          'Ask the small table: <code>SELECT umbrella_id, member_id FROM ranked WHERE nr = 1</code>.',
          LAST,
        ],
        want: LAST,
        learn: 'ROW_NUMBER( ) OVER',
        onPass() {
          say(
            'Nine hundred rows. One for every umbrella, with the last person who had it. That was the question of eighty people, all at once.',
          );
          odile('I shall not learn that by heart.');
          tip(
            'Nobody has to. Give the question a name: <code>CREATE VIEW last_loans AS</code>, and then the whole query. After that, everybody can write <code>SELECT * FROM last_loans</code>. It has no rows of its own. It asks again every time, so it is never out of date.',
          );
        },
      },
      {
        goal: 'Save this question as a view called last_loans',
        code: LAST,
        hint: [
          'Only one line is new, at the very top: <code>CREATE VIEW last_loans AS</code>.',
          `CREATE VIEW last_loans AS\n${LAST}`,
        ],
        check() {
          const there = probe('SELECT umbrella_id, member_id FROM last_loans LIMIT 0');
          if (there !== true)
            return 'There is no <b>last_loans</b> with an umbrella_id and a member_id yet. Put <code>CREATE VIEW last_loans AS</code> above the question.';
          if (one("SELECT type FROM sqlite_master WHERE name = 'last_loans'") !== 'view')
            return 'That is a table. It is a copy, and tomorrow it will be old. Make a <code>VIEW</code>.';
          return compare(
            query(state.db, 'SELECT umbrella_id, member_id FROM last_loans'),
            query(state.db, LAST),
          );
        },
        learn: 'CREATE VIEW',
        onPass() {
          state.view = 1;
          state.queue = 0;
          output(
            'SELECT member_id FROM last_loans WHERE umbrella_id = 313\n' +
              String(one('SELECT member_id FROM last_loans WHERE umbrella_id = 313')),
          );
          say(
            'The woman gets a name, and a street. She holds the piece of paper with both hands. "It was from my sister," she says. "I had not read it yet."',
          );
          odile(
            'And now please something for me. On every page of the old book, I had written the coins of the day, and next to it how much it was <i>until then</i>.',
          );
          tip(
            'That is a window too: <code>SUM(coins) OVER (ORDER BY day)</code>. Every row gets the sum of everything up to this row. The table is called <code>days</code>.',
          );
        },
      },
      {
        goal: 'Show day, coins, and the sum of all coins up to that day, from days',
        code: 'SELECT day, coins,\n  \nFROM days',
        hint: [
          'The third column is <code>SUM(coins) OVER (ORDER BY day)</code>.',
          'SELECT day, coins,\n  SUM(coins) OVER (ORDER BY day)\nFROM days',
        ],
        want: 'SELECT day, coins, SUM(coins) OVER (ORDER BY day) FROM days',
        learn: 'SUM( ) OVER',
        slips: [
          [
            /over\s*\(\s*\)/i,
            'With empty brackets, every row gets the sum of <b>all</b> days. Say in which order it should grow: <code>ORDER BY day</code>.',
          ],
          [
            /^(?![\s\S]*over)/i,
            'Without <code>OVER</code>, the sum squeezes everything into one row.',
          ],
        ],
        onPass() {
          say(
            '12, 42, 67, 75, 116, 135, 168. Odile reads it from top to bottom, with her finger, and she moves her lips.',
          );
          odile('There it is. That is my book.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      line: {
        options: [
          [
            '"Thirteen people had her letter in their hands."',
            () => {
              state.trust++;
              say(
                '"And no one said anything," says the woman. "In this town, that is a good sign. If it is gone, somebody tells you. If it is safe, nobody thinks of it."',
              );
            },
          ],
          [
            'Bring the people on the stairs some tea',
            () => {
              state.trust++;
              changeMeter(3);
              say(
                'Tomas carries the tray, and Mackintosh carries the biscuits. Not all of them arrive.',
              );
            },
          ],
          [
            '"Next, please!"',
            () => {
              changeMeter(-3);
              say('Seventy-nine.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Print the days for Odile, on good paper',
            () => {
              state.trust++;
              state.carry.print = 1;
              finish('print');
            },
          ],
          [
            'Go with the woman, and look for the letter',
            () => {
              state.trust++;
              finish('letter');
            },
          ],
          ['Ask who the man in the raincoat is', () => finish('raincoat')],
        ],
      },
    },
    endings: {
      print: [
        'Page one',
        'She has a new book by the evening. It is very thin, and it has one page. "Every Friday," she says. "You print it, and I put it in." She has already written a title on it. <i>So far.</i>',
      ],
      letter: [
        'Number 313',
        'It is in the stand in front of the library, between two black ones. The letter is where it was, under the wire, and it is dry. She does not open it. She puts up the umbrella, although it has just stopped raining. "I would like to walk with it for a while," she says.',
      ],
      raincoat: [
        'Somebody who does not get wet',
        'He has been in the line for an hour, and he has asked nothing. His coat is very yellow and very new. On the back it says GABARDINE & SONS. "Interesting," he says, when it is his turn. "And all of this is in <i>one</i> computer?" Then he goes, without an umbrella.',
      ],
    },
    outro: () =>
      say(
        'On Friday, Juno puts a small screen on every stand. You type your name, and it tells you your deposit. When you move away, you press a button, and the coins come out. At two minutes to six, at the Market, somebody types something that is not a name.',
      ),
  },

  5: {
    name: 'The man without a name',
    line: 'Somebody has typed eleven strange characters into a search box, and the whole town has lost its money. Find out how, repair it, and close the door.',
    look: 'drizzle',
    room: 'market',
    teach: [
      "''",
      'SQL injection',
      '?',
      'all or nothing',
      'only what they need',
      'CREATE UNIQUE INDEX',
    ],
    redo: 'Decide again',
    intro() {
      state.table = 4;
      state.stolen = 1;
      say('Friday, ten past six. The telephone rings, and then it does not stop.');
      odile(
        'Everybody has a deposit of <b>zero</b>. All sixty. The machine at the Market has given out every single coin that it had.',
      );
      juno('I wrote that program. I tried it a hundred times!');
      say('With names. She had tried it with names.');
      tip(
        "<b>The last chapter has few hints.</b> Everything that people type into the screens is in the table <code>typed</code>: stand, time and words. Is there anything with a <code>'</code> in it? Inside of quotes, you write one <code>'</code> as two: <code>''</code>. So you look for <code>LIKE '%''%'</code>.",
      );
    },
    steps: [
      {
        goal: "Show every row in typed where words has a ' in it",
        code: 'SELECT * FROM typed\nWHERE words LIKE ',
        hint: [
          "The pattern is <code>'%''%'</code>: anything, then one ', and then anything.",
          "SELECT * FROM typed\nWHERE words LIKE '%''%'",
        ],
        want: "SELECT * FROM typed WHERE words LIKE '%''%'",
        learn: "''",
        onPass() {
          say(
            "Two rows. <b>Sean O'Hara</b>, at the Harbour. He cannot help it, he is called that. And at the Market, at 17:58:",
          );
          output(escapeHtml(THIEF));
          say('That is not a name. And it is not a mistake.');
          tip(
            "The program takes what you type, and puts it between two quotes: <code>WHERE name = '</code> + your words + <code>'</code>. Do it by hand, exactly like that, with his words. Then you see what the database saw.",
          );
        },
      },
      {
        goal: 'Put his words between the two quotes, and show name and deposit of everybody whom the program found',
        code: "SELECT name, deposit FROM members\nWHERE name = ''",
        hint: [
          "Between the two quotes at the end, you write exactly <code>' OR '1'='1</code>. It looks wrong, and it is right.",
          "SELECT name, deposit FROM members\nWHERE name = '' OR '1'='1'",
        ],
        want: 'SELECT name, deposit FROM members',
        needs: /name\s*=\s*''\s*or\s*'1'\s*=\s*'1'/i,
        learn: 'SQL injection',
        onPass() {
          state.seen = 1;
          say('Sixty rows. <b>Everybody.</b>');
          say(
            "His first quote <i>closes</i> the name. After that, he is not inside of the text any more. He is in the <b>command</b>. Is the name empty, <b>or</b> is '1' the same as '1'? It always is. So it is true for all sixty, and the machine paid all of them out. To him.",
          );
          say(
            'It is called <b>SQL injection</b>. It is nearly thirty years old, everybody knows it, and it still happens, every week, to companies with a thousand programmers.',
          );
        },
      },
      { choice: 'juno' },
      () => {
        tip(
          "You could forbid the <code>'</code>. Then Sean O'Hara never gets his umbrella. The real answer is never to glue the words into the command at all. Write a <b><code>?</code></b> where the value goes, without any quotes. The program sends the command first, and the words <b>separately</b>. Then they can only ever be words.",
        );
      },
      {
        goal: 'Write the question with a ? instead of the words. The program will put his words in there',
        code: "SELECT name, deposit FROM members\nWHERE name = ''",
        hint: [
          'No quotes. Only <code>WHERE name = ?</code>.',
          'SELECT name, deposit FROM members\nWHERE name = ?',
        ],
        bind: [THIEF],
        check(sql) {
          if (/'\s*\?\s*'/.test(sql))
            return 'Between quotes, the <code>?</code> is only a question mark. Leave the quotes out.';
          if (!/name\s*=\s*\?/i.test(sql))
            return 'There is no <code>?</code> in it yet. It goes where the name was, after the <code>=</code>.';
          return compare(
            query(state.db, sql, ["Sean O'Hara"]),
            query(state.db, "SELECT name, deposit FROM members WHERE name = 'Sean O''Hara'"),
          );
        },
        learn: '?',
        onPass() {
          state.safe = 1;
          output(`? = ${escapeHtml(THIEF)}\n(no rows)`);
          say(
            'Nobody. It has looked for a person who is really called that, and there is no such person in Mizzle.',
          );
          output("? = Sean O'Hara\nSean O'Hara  0");
          juno('And he works too! I am going to change it. In all the screens. <i>Now.</i>');
          say(
            'She has gone before you can say anything. You hear her on the stairs, and the dog, and then the rain.',
          );
          tip(
            'Now the money. Tomas makes a copy of the members every night, and it is called <code>members_yesterday</code>. For every member, take the deposit from there. An <code>UPDATE</code> can ask a question for every row: <code>SET deposit = (SELECT ... WHERE y.id = members.id)</code>. It is everybody’s money. You know how one does that.',
          );
        },
      },
      {
        goal: 'In one transaction: give every member the deposit back that they have in members_yesterday',
        code: '',
        hint: [
          '<code>BEGIN;</code>, one update for all members, <code>COMMIT;</code>. The question inside is <code>SELECT y.deposit FROM members_yesterday y WHERE y.id = members.id</code>.',
          'BEGIN;\n\nUPDATE members\nSET deposit = (\n  SELECT y.deposit FROM members_yesterday y\n  WHERE y.id = members.id\n);\n\nCOMMIT;',
        ],
        check(sql) {
          const right = one(
            'SELECT COUNT(*) FROM members m JOIN members_yesterday y ON y.id = m.id AND y.deposit = m.deposit',
          );
          if (state.open)
            return right === 60
              ? 'All sixty are right. You have looked. Now <code>COMMIT;</code>'
              : `It has begun. ${right} of 60 deposits are right. <code>ROLLBACK;</code> takes you back.`;
          if (right === 60)
            return (
              /commit|end/i.test(sql) ||
              'The numbers are right. But it is everybody’s money, and there was no <code>BEGIN;</code>. Do it in one transaction.'
            );
          return right
            ? `Only ${right} of 60 deposits were right, so it is undone. Does the question inside look for the <b>same</b> member?`
            : 'Nobody has their money back yet.';
        },
        learn: 'all or nothing',
        onPass() {
          state.stolen = 0;
          say(
            'Sixty people have their money again, all in the same moment. On the stairs, somebody begins to clap, and then stops, because nobody else does, and then everybody does.',
          );
          tip(
            'Two more doors. The screens at the stands need the names, and nothing else. No phone numbers, no money. So give them a view that has only that.',
          );
        },
      },
      {
        goal: 'Make a view called for_stands, with only the id and the name of the members',
        code: 'CREATE VIEW for_stands AS\n',
        hint: [
          'The question is short: <code>SELECT id, name FROM members</code>.',
          'CREATE VIEW for_stands AS\nSELECT id, name FROM members',
        ],
        check() {
          if (probe('SELECT * FROM for_stands') !== true)
            return 'There is no view called <b>for_stands</b> yet.';
          const seen = query(state.db, 'SELECT * FROM for_stands');
          if (seen.columns.length > 2)
            return `The stands can still see <b>${escapeHtml(seen.columns.join(', '))}</b>. They need only two of these.`;
          return compare(seen, query(state.db, 'SELECT id, name FROM members'));
        },
        learn: 'only what they need',
        onPass() {
          say(
            'Next time, somebody may still find a hole. There is always a next time. But then he finds a list of names, and no money, and nobody’s telephone number.',
          );
          tip(
            'In a big database every program has its own user, with its own rights: <code>GRANT SELECT ON for_stands TO stands</code>. SQLite has no users, so here the view has to do. The idea is called <b>least privilege</b>.',
          );
          tip(
            'And the last door. The machine paid out many times in one minute. Nobody moves away twice on the same day. You can make an index that is a rule at the same time: <code>CREATE UNIQUE INDEX</code>, on the table <code>payouts</code>, for <b>member_id and day together</b>.',
          );
        },
      },
      {
        goal: 'Make a rule for payouts: the same member_id only once on the same day. Call it once_a_day',
        code: 'CREATE UNIQUE INDEX once_a_day\n',
        hint: [
          'Two columns in one pair of brackets: <code>ON payouts (member_id, day)</code>.',
          'CREATE UNIQUE INDEX once_a_day\nON payouts (member_id, day)',
        ],
        check() {
          const pay = (member: number, day: number) =>
            `INSERT INTO payouts (member_id, day, coins) VALUES (${member}, '2026-10-${day}', 5);`;
          if (!stops(pay(5, 30) + pay(5, 30), /UNIQUE/))
            return 'The machine could still pay the same person twice on one day.';
          return (
            (probe(pay(5, 30) + pay(6, 30)) === true && probe(pay(5, 30) + pay(5, 31)) === true) ||
            'Now it is too strict. The rule is about both columns <b>together</b>: <code>(member_id, day)</code>.'
          );
        },
        learn: 'CREATE UNIQUE INDEX',
        onPass() {
          say(
            'Tomas comes in. He has somebody with him, in a very yellow coat. He holds him by the collar, nearly tenderly, like something that one has to mend.',
          );
          tomas(
            'He was still at the Market. He could not get the coins into his pockets. It is a very good coat, but the pockets are not real.',
          );
          harald(
            'Harald Gabardine. <i>Raincoats.</i> Do you know how many raincoats one sells in a town with nine hundred free umbrellas? In a year? <b>Two.</b> And one of them came back.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      juno: {
        options: [
          [
            '"You could not have known that."',
            () => {
              state.trust++;
              juno('But now I know it.');
              say('She writes something on her hand. You see only the first word. <i>NEVER.</i>');
            },
          ],
          [
            '"What would you type, if you were a thief?"',
            () => {
              state.trust++;
              say(
                'She stares at you. Then a smile begins, very slowly, on one side. It is a question that some people get paid for.',
              );
            },
          ],
          [
            '"We take the screens away again."',
            () => {
              changeMeter(-4);
              odile('We do not. I have not climbed a stair for a whole week.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Call the police, and write everything down for them',
            () => {
              state.trust++;
              finish('police');
            },
          ],
          [
            'Ask him to help Tomas for a year',
            () => {
              state.trust++;
              finish('repair');
            },
          ],
          ['Let Juno decide', () => finish('juno')],
        ],
      },
    },
    endings: {
      police: [
        '17:58',
        'You give them one page: the stand, the time, and eleven characters. The policewoman reads it twice. "And that is all it takes?" "That was all it took," you say. At the door she turns around. "Our own system," she says slowly, "also has a box for the name." You give her your number.',
      ],
      repair: [
        'Waterproof',
        'He is terrible at sewing. But he knows everything about cloth. In spring there are nine hundred umbrellas that really keep the rain out, and on every one there is a very small yellow label. That year he sells eleven raincoats. "To people who have only two hands," he says.',
      ],
      juno: [
        'Eleven characters',
        'She walks around him once. The dog does too. "You have to try to break <i>everything</i> that I build," she says. "Every Friday. And if you find something, you tell me first." He looks at her for a long time. "And what do I get?" "An umbrella," says Juno.',
      ],
    },
    outro: () =>
      say(
        '<b>The end of the SQL course.</b> It began with one row in a hotel. Now you can ask nearly anything of a database, build one from nothing, give it rules, move money through a storm, make it fast, and lock its doors. It has stopped raining. Nobody in Mizzle knows what to do.',
      ),
  },
};
