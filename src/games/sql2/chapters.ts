/**
 * Eleven Minutes: part 2 of the SQL story.
 *
 * Each task has a `want`: a query with the right answer. Any SQL that finds the same rows is accepted.
 */
import { changeMeter, output, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';

const pell = speaker('PELL', 210);
const yara = speaker('YARA', 300);
const wim = speaker('WIM', 160);
const jonas = speaker('JONAS', 260);
const margo = speaker('MARGO', 340);

export const glossary: Record<string, string> = {
  AS: 'gives a column or a table another name, just for this query',
  'AVG( )': 'the average of a column',
  'ROUND( , 1)': 'rounds a number to one place after the point',
  HAVING: 'keeps only some of the groups. WHERE is for rows, HAVING is for groups',
  'MIN( ), MAX( )': 'the smallest and the biggest value',
  'COUNT(DISTINCT ...)': 'counts how many different values there are',
  'JOIN ... JOIN': 'puts three tables side by side, or more',
  'CASE WHEN': 'writes one thing or another, depending on the row',
  strftime: 'takes a part out of a date, such as the weekday (in SQLite)',
  "'a' || 'b'": 'glues texts together',
  COALESCE: 'takes the first value that is not NULL',
  '(SELECT ...)': 'a question inside a question. The inner one is answered first',
  'IN (SELECT ...)': 'is it somewhere in this list? And the list comes from another query',
  'FROM (SELECT ...)': 'uses an answer as if it were a table',
  'NOT EXISTS': 'keeps a row if the inner question finds nothing at all',
  'JOIN with itself': 'one table under two names, to compare its rows with each other',
  UNION: 'puts two lists under each other, and drops what is there twice',
  'UNION ALL': 'puts two lists under each other, and keeps everything',
  EXCEPT: 'what is in the first list, and not in the second',
  INTERSECT: 'only what is in both lists',
  'SUM( )': 'adds up a column',
  WITH: 'gives a small query a name first, and then uses it like a table',
  'add up, then join': 'two long lists joined together count things twice. Add up each one first',
};
export const concepts = ['add up, then join'];

const VESPER_AT =
  'SELECT s.name, p.planned, p.late\nFROM stops p\nJOIN stations s ON s.id = p.station_id\n';

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Always late',
    line: 'A night train is eleven minutes late. Every night. And nobody has ever complained.',
    look: 'timetable',
    room: 'office',
    teach: ['AS', 'AVG( )', 'ROUND( , 1)', 'HAVING', 'MIN( ), MAX( )', 'COUNT(DISTINCT ...)'],
    intro() {
      say(
        'The Northern Coast Railway has four trains, one long line along the sea, and since this morning, you. Your desk is in the attic. Your window looks down on platform 1.',
        'Director Pell comes up all the stairs herself. She puts a piece of paper in front of you.',
      );
      pell(
        'One of my trains is late every night. On Friday the board decides which train we close. I would like to give them a reason. Find me one.',
      );
      tip(
        'Everything that the railway knows about February is in the tables. <code>runs</code> has one row for every trip. Look at the first five.',
      );
    },
    steps: [
      {
        goal: 'Show the first five rows of runs',
        code: 'SELECT * FROM runs\n',
        hint: ['Add <code>LIMIT</code> and a number.', 'SELECT * FROM runs\nLIMIT 5'],
        want: 'SELECT * FROM runs LIMIT 5',
        onPass() {
          say(
            'A number for the train, the day, who drove it, and how many minutes late it was at the end of the line. February has twenty-eight nights, and there are four trains.',
          );
          tip(
            '<code>AVG(late)</code> is the average. With <code>GROUP BY</code>, you get one average for every train.',
          );
        },
      },
      {
        goal: 'Show each train_id and its average late',
        code: 'SELECT train_id, \nFROM runs\nGROUP BY train_id',
        hint: [
          'Write <code>AVG(late)</code> after the comma.',
          'SELECT train_id, AVG(late)\nFROM runs\nGROUP BY train_id',
        ],
        want: 'SELECT train_id, AVG(late) FROM runs GROUP BY train_id',
        learn: 'AVG( )',
        slips: [
          [
            /^(?![\s\S]*group\s+by)/i,
            'That is one average for all trains together. You want one for each: <code>GROUP BY train_id</code>.',
          ],
        ],
        onPass() {
          say('10.214285714285714. You imagine Director Pell reading that out loud.');
          tip(
            'Make it nicer. <code>ROUND(AVG(late), 1)</code> leaves one number after the point. And <code>AS average</code> gives the column a name that people understand.',
          );
        },
      },
      {
        goal: 'The same again, rounded to one place, in a column called average',
        code: 'SELECT train_id, AVG(late)\nFROM runs\nGROUP BY train_id',
        hint: [
          'Put <code>ROUND( , 1)</code> around <code>AVG(late)</code>, and then write <code>AS average</code>.',
          'SELECT train_id, ROUND(AVG(late), 1) AS average\nFROM runs\nGROUP BY train_id',
        ],
        want: 'SELECT train_id, ROUND(AVG(late), 1) AS average FROM runs GROUP BY train_id',
        needs: /\baverage\b/i,
        learn: ['ROUND( , 1)', 'AS'],
        onPass() {
          state.bars = 1;
          say('Four numbers. Two trains are nearly on time, and two are not. But who are they?');
          tip(
            'The names are in <code>trains</code>. You know <code>JOIN</code> from the hotel. A table can have a short name as well: after <code>FROM runs r</code>, you can write <code>r.late</code>. It saves a lot of typing.',
          );
        },
      },
      {
        goal: 'Show the name of each train, instead of its number, and the same average',
        code: 'SELECT t.name, \nFROM runs r\nJOIN trains t ON \nGROUP BY t.name',
        hint: [
          'The two tables share a number: <code>t.id = r.train_id</code>. The average is the same as before, with <code>r.late</code>.',
          'SELECT t.name, ROUND(AVG(r.late), 1) AS average\nFROM runs r\nJOIN trains t ON t.id = r.train_id\nGROUP BY t.name',
        ],
        want: 'SELECT t.name, ROUND(AVG(r.late), 1) FROM runs r JOIN trains t ON t.id = r.train_id GROUP BY t.name',
        learn: 'AS',
        onPass() {
          say(
            'The <b>Coaster</b>, the <b>Harbour Line</b>, the <b>Morning Star</b>. And the <b>Vesper</b>, which leaves at five to midnight and arrives at five in the morning.',
          );
          tip(
            'For the paper you only need the ones that are really late. <code>WHERE</code> cannot help here, because it looks at rows <b>before</b> they are put into groups. For groups there is <code>HAVING</code>, right after <code>GROUP BY</code>.',
          );
        },
      },
      {
        goal: 'Keep only the trains with an average of more than 5 minutes',
        code: 'SELECT t.name, ROUND(AVG(r.late), 1) AS average\nFROM runs r\nJOIN trains t ON t.id = r.train_id\nGROUP BY t.name\n',
        hint: [
          'Add a last line: <code>HAVING AVG(r.late) &gt; 5</code>.',
          'SELECT t.name, ROUND(AVG(r.late), 1) AS average\nFROM runs r\nJOIN trains t ON t.id = r.train_id\nGROUP BY t.name\nHAVING AVG(r.late) > 5',
        ],
        want: 'SELECT t.name, ROUND(AVG(r.late), 1) FROM runs r JOIN trains t ON t.id = r.train_id GROUP BY t.name HAVING AVG(r.late) > 5',
        needs: /having|from\s*\(|\bwith\b/i,
        learn: 'HAVING',
        slips: [
          [
            /where[\s\S]*r?\.?late\s*>/i,
            '<code>WHERE</code> throws away single trips, before the average is made. You want to throw away whole trains: <code>HAVING</code>, after <code>GROUP BY</code>.',
          ],
        ],
        onPass: () =>
          say('Two. The Harbour Line, and the Vesper. Director Pell taps on the second one.'),
      },
      { choice: 'why' },
      () => {
        say(
          'An average hides a lot. It does not tell you if a train is a little late every time, or very late once a week.',
        );
        tip(
          '<code>MIN(late)</code> and <code>MAX(late)</code> are the smallest and the biggest. <code>COUNT(DISTINCT late)</code> tells you how many <b>different</b> values there are.',
        );
      },
      {
        goal: 'For every train: the name, the smallest late, the biggest, and how many different values',
        code: 'SELECT t.name, MIN(r.late), \nFROM runs r\nJOIN trains t ON t.id = r.train_id\nGROUP BY t.name',
        hint: [
          'After <code>MIN(r.late)</code> come <code>MAX(r.late)</code> and <code>COUNT(DISTINCT r.late)</code>.',
          'SELECT t.name, MIN(r.late), MAX(r.late), COUNT(DISTINCT r.late)\nFROM runs r\nJOIN trains t ON t.id = r.train_id\nGROUP BY t.name',
        ],
        want: 'SELECT t.name, MIN(r.late), MAX(r.late), COUNT(DISTINCT r.late) FROM runs r JOIN trains t ON t.id = r.train_id GROUP BY t.name',
        learn: ['MIN( ), MAX( )', 'COUNT(DISTINCT ...)'],
        onPass() {
          state.bars = 2;
          say(
            'The Harbour Line has <b>sixteen</b> different delays. Cows, fog, a school class. That is what real life looks like.',
            'The Vesper has <b>two</b>. Zero, and eleven. Never ten. Never twelve.',
          );
          say(
            'A train that is late by accident is late by a different number every time. This one is not late by accident.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      why: {
        options: [
          [
            '"Which one do you want to close?"',
            () => {
              state.trust++;
              pell('The Vesper. Who takes a train at midnight? Nobody that I know.');
            },
          ],
          [
            '"What does the driver say?"',
            () => {
              state.trust++;
              pell(
                'She says "eleven minutes". I asked her why, and she said "eleven minutes" again.',
              );
            },
          ],
          [
            '"Maybe the clock is wrong."',
            () => {
              changeMeter(-4);
              pell('I had the clock changed. Twice.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Tell Director Pell what you see',
            () => {
              state.trust++;
              state.carry.told = 1;
              finish('told');
            },
          ],
          ['Say nothing yet, and keep looking', () => finish('quiet')],
          [
            'Go down, and look at the train',
            () => {
              changeMeter(-4);
              finish('train');
            },
          ],
        ],
      },
    },
    endings: {
      told: [
        'Never twelve',
        '"So it is on purpose," says Director Pell. She looks nearly happy. "Somebody makes my train late on purpose." At the door she turns around. "Find out where."',
      ],
      quiet: [
        'A good clerk',
        'You fold the paper and put it under your cup. At five to midnight, you hear the Vesper leave below your window. It is exactly on time.',
      ],
      train: [
        'Platform 1',
        'It is dark blue, and very clean. A woman in a driver’s jacket sits on the step, and eats an apple. "You are the new one," she says. "Do you count things?" You say yes. She sighs. "Then you will come and see me again."',
      ],
    },
    outro: () =>
      say(
        'Eleven minutes. Somewhere between here and the end of the line, they get lost. And always in the same place, you think.',
      ),
  },

  2: {
    name: 'Kilometre 163',
    line: 'The minutes get lost somewhere along the line. Follow the train, station by station, and look for what the timetable does not say.',
    look: 'timetable',
    room: 'office',
    teach: ['JOIN ... JOIN', 'CASE WHEN', 'strftime', "'a' || 'b'", 'COALESCE'],
    intro() {
      state.bars = 2;
      say(
        'Tuesday. It has rained all night, and there is a small lake on your windowsill. Somebody has put a flowerpot under it. It was not you.',
      );
      say(
        'There is a table called <code>stops</code>. It knows, for every trip and every station, when the train should have been there, how late it was, and how many people were on board after that.',
      );
      tip(
        'Take one night: trip <b>12</b> is the Vesper on the third of February. The names of the stations are in <code>stations</code>, and so is <code>km</code>, how far away they are.',
      );
    },
    steps: [
      {
        goal: 'Follow trip 12: the name of the station, planned, and late, in the order of km',
        code: VESPER_AT,
        hint: [
          'Two lines are missing: <code>WHERE p.run_id = 12</code>, and then <code>ORDER BY s.km</code>.',
          `${VESPER_AT}WHERE p.run_id = 12\nORDER BY s.km`,
        ],
        want: `${VESPER_AT}WHERE p.run_id = 12 ORDER BY s.km`,
        ordered: true,
        learn: 'JOIN ... JOIN',
        onPass() {
          state.bars = 3;
          say(
            'Marl, Tessen, Dray, Halm: on time, on the minute. Then <b>Oster</b>: eleven minutes late. And it stays like that until the sea.',
            'So it happens between Halm and Oster. At about a quarter to three in the morning.',
          );
          tip(
            'That was one night. Is it always there? For that you need <b>three</b> tables: stops, stations, and <code>runs</code>, because only runs knows which train it was. You just write one <code>JOIN</code> after the other.',
          );
        },
      },
      {
        goal: 'For the Vesper (train 4): every station, and its average late, rounded to one place, in the order of km',
        code: 'SELECT s.name, ROUND(AVG(p.late), 1) AS average\nFROM stops p\nJOIN stations s ON s.id = p.station_id\n\nWHERE r.train_id = 4\nGROUP BY s.name, s.km\nORDER BY s.km',
        hint: [
          'The empty line is for the third table: <code>JOIN runs r ON r.id = p.run_id</code>.',
          'SELECT s.name, ROUND(AVG(p.late), 1) AS average\nFROM stops p\nJOIN stations s ON s.id = p.station_id\nJOIN runs r ON r.id = p.run_id\nWHERE r.train_id = 4\nGROUP BY s.name, s.km\nORDER BY s.km',
        ],
        want: 'SELECT s.name, ROUND(AVG(p.late), 1) FROM stops p JOIN stations s ON s.id = p.station_id JOIN runs r ON r.id = p.run_id WHERE r.train_id = 4 GROUP BY s.name, s.km ORDER BY s.km',
        ordered: true,
        learn: 'JOIN ... JOIN',
        onPass() {
          say(
            'Nothing, nothing, nothing, nothing. Then ten point two. Every night, in the same place.',
          );
          tip(
            'Did you see <code>GROUP BY s.name, s.km</code>? Whatever you show or sort by has to be in the group, or in something like <code>AVG</code>. SQLite is relaxed about it. Most other databases are not, and stop with an error.',
          );
          pell(
            'I do not want numbers. I want something that the board can read. They are old, and they do not have their glasses with them.',
          );
          tip(
            "Give them words. <code>CASE WHEN p.late &gt; 5 THEN 'late' ELSE 'on time' END</code> writes one or the other. It stands where a column would stand.",
          );
        },
      },
      {
        goal: "For trip 12: the station, and the word 'late' if it was more than 5 minutes, or 'on time', in the order of km",
        code: 'SELECT s.name,\n  CASE WHEN  THEN  ELSE  END AS word\nFROM stops p\nJOIN stations s ON s.id = p.station_id\nWHERE p.run_id = 12\nORDER BY s.km',
        hint: [
          'After <code>WHEN</code> comes <code>p.late &gt; 5</code>. The two words are texts, so they need quotes.',
          "SELECT s.name,\n  CASE WHEN p.late > 5 THEN 'late' ELSE 'on time' END AS word\nFROM stops p\nJOIN stations s ON s.id = p.station_id\nWHERE p.run_id = 12\nORDER BY s.km",
        ],
        want: "SELECT s.name, CASE WHEN p.late > 5 THEN 'late' ELSE 'on time' END FROM stops p JOIN stations s ON s.id = p.station_id WHERE p.run_id = 12 ORDER BY s.km",
        ordered: true,
        learn: 'CASE WHEN',
        onPass: () => say('Four times "on time", and three times "late". Even without glasses.'),
      },
      { choice: 'guess' },
      () => {
        tip(
          "Perhaps it is only on some days, like the market in Oster. A date is a text here, such as <code>2026-02-03</code>, and <code>strftime('%w', day)</code> takes the weekday out of it: 0 is Sunday, and 6 is Saturday.",
        );
        tip(
          'Other databases have other names for this. In PostgreSQL it is <code>EXTRACT(DOW FROM day)</code>. The idea is always the same.',
        );
      },
      {
        goal: 'For the Vesper (train 4): each weekday, and the biggest late on that weekday',
        code: "SELECT strftime('%w', day) AS weekday, \nFROM runs\nWHERE train_id = 4\nGROUP BY ",
        hint: [
          'The biggest is <code>MAX(late)</code>. You can group by the new name, <code>weekday</code>.',
          "SELECT strftime('%w', day) AS weekday, MAX(late)\nFROM runs\nWHERE train_id = 4\nGROUP BY weekday",
        ],
        want: "SELECT strftime('%w', day) AS weekday, MAX(late) FROM runs WHERE train_id = 4 GROUP BY weekday",
        learn: 'strftime',
        onPass() {
          say('Eleven on a Sunday, eleven on a Wednesday. It does not care about the market.');
          say(
            'You go down to the map in the hall, the big one, with the line painted in red. You want to know what is there, between Halm and Oster. The map is old. Somebody has painted over one place in white.',
          );
          tip(
            "Print your own. <code>||</code> glues texts together: <code>name || ', km ' || km</code> becomes <i>Marl, km 0</i>.",
          );
        },
      },
      {
        goal: "List all stations like this: 'Marl, km 0', in the order of km",
        code: 'SELECT \nFROM stations\nORDER BY km',
        hint: [
          "Three pieces with <code>||</code> between them: the name, then <code>', km '</code>, then km.",
          "SELECT name || ', km ' || km\nFROM stations\nORDER BY km",
        ],
        want: "SELECT name || ', km ' || km FROM stations ORDER BY km",
        ordered: true,
        needs: /\|\||concat|printf|format/i,
        learn: "'a' || 'b'",
        slips: [
          [
            /\+/,
            'In SQL, <code>+</code> only adds numbers. Texts are glued together with <code>||</code>.',
          ],
        ],
        onPass() {
          state.quill = 1;
          say('Marl, Tessen, Dray, Halm. <b>Quill, km 163.</b> Oster, Venn, Sund.');
          say('Eight. You count again. Until now, you have only ever seen seven.');
          tip(
            "The table has one more column: <code>closed</code>. For most stations it is <code>NULL</code>. With <code>COALESCE(closed, 'open')</code> you get the date if there is one, and the word if there is not.",
          );
        },
      },
      {
        goal: "Show the name of every station, and when it was closed, or 'open' if it was not",
        code: 'SELECT name, \nFROM stations',
        hint: [
          "Write <code>COALESCE(closed, 'open')</code> after the comma.",
          "SELECT name, COALESCE(closed, 'open')\nFROM stations",
        ],
        want: "SELECT name, COALESCE(closed, 'open') FROM stations",
        learn: 'COALESCE',
        onPass: () =>
          say(
            'Quill was closed on the <b>31st of March 2017</b>. That is nine years ago. There is no platform any more, and no light. No train has stopped there since then.',
            'On paper.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      guess: {
        options: [
          [
            '"There must be a red signal."',
            () => {
              state.trust++;
              say(
                'You ring the signal box in Oster. "At three in the morning?" says the man. "There is nothing here to stop for. It is always green."',
              );
            },
          ],
          [
            '"Perhaps she drives slowly there. It is steep."',
            () => {
              state.trust++;
              say(
                'You look at the other trains. The Harbour Line takes the same hill in the same time, uphill and in the fog.',
              );
            },
          ],
          [
            '"Perhaps she stops to sleep."',
            () => {
              changeMeter(-3);
              say(
                'For exactly eleven minutes, for nine years, and always in the same place? You would like to sleep that well.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Ask Margo Dahl, who is head of trains',
            () => {
              state.trust++;
              finish('margo');
            },
          ],
          [
            'Scratch the white paint off the map',
            () => {
              state.carry.map = 1;
              finish('map');
            },
          ],
          [
            'Look for Quill in the newspaper of 2017',
            () => {
              state.trust++;
              finish('paper');
            },
          ],
        ],
      },
    },
    endings: {
      margo: [
        'Head of trains',
        'Margo Dahl has an office with a very large plant in it. "Quill?" she says. She waters the plant. It does not need any water. "That is closed," she says. "It is on the list." And she goes on watering, until it runs over the table.',
      ],
      map: [
        'Under the paint',
        'It comes off easily, as if somebody had wanted that. There is a small red dot, and next to it, in pencil, a time: 02:46. And under that, in another handwriting: thank you.',
      ],
      paper: [
        'Page nine',
        'It is only four lines. "After the storm in January, the road over the dam to Quill will not be built again. It is too expensive. Now the railway is closing the station as well. There are too few passengers. In Quill live forty-one people."',
      ],
    },
    outro: () =>
      say(
        'There is no road to Quill any more, and there is no train. So how do you get out of there? You look at the clock. In nine hours, the Vesper leaves.',
      ),
  },

  3: {
    name: 'The new one',
    line: 'On two nights in February, the train was on time. Ask a question inside a question, and find out what was different.',
    look: 'timetable',
    room: 'platform',
    teach: ['(SELECT ...)', 'IN (SELECT ...)', 'FROM (SELECT ...)', 'NOT EXISTS'],
    intro() {
      state.bars = 3;
      state.quill = 1;
      say(
        'Wednesday. You have thought about it all night. You have been looking at the nights when the train was late. That is twenty-six nights, and they all look the same.',
      );
      say('Look at the <b>others</b>.');
      tip(
        'Which nights were better than the average? You do not know the average by heart, and you do not have to. Put the question for it in <code>( )</code>: <code>late &lt; (SELECT AVG(late) FROM ...)</code>. The inner question is answered first.',
      );
    },
    steps: [
      {
        goal: 'Show the day and late of every trip of train 4 that was less late than its own average',
        code: 'SELECT day, late\nFROM runs\nWHERE train_id = 4\n  AND late < (\n    \n  )',
        hint: [
          'Between the brackets goes a complete question: the average of <code>late</code>, for train 4.',
          'SELECT day, late\nFROM runs\nWHERE train_id = 4\n  AND late < (\n    SELECT AVG(late) FROM runs WHERE train_id = 4\n  )',
        ],
        want: 'SELECT day, late FROM runs WHERE train_id = 4 AND late < (SELECT AVG(late) FROM runs WHERE train_id = 4)',
        needs: /\(\s*select|\bwith\b/i,
        learn: '(SELECT ...)',
        onPass() {
          say(
            'Two nights. The <b>11th</b> and the <b>12th</b> of February. On these two nights, the Vesper was exactly on time.',
          );
          tip(
            'Who was driving? The number is in <code>runs</code>, and the name is in <code>staff</code>. This time, the inner question gives you a <b>list</b>, so you ask with <code>IN</code>: <code>WHERE id IN (SELECT ...)</code>.',
          );
        },
      },
      {
        goal: 'Show the name of everybody in staff who drove train 4 on a night when late was 0',
        code: 'SELECT name\nFROM staff\nWHERE id IN (\n  \n)',
        hint: [
          'The inner question is for the <code>driver_id</code> in runs, where the train is 4 and late is 0.',
          'SELECT name\nFROM staff\nWHERE id IN (\n  SELECT driver_id FROM runs WHERE train_id = 4 AND late = 0\n)',
        ],
        want: 'SELECT name FROM staff WHERE id IN (SELECT driver_id FROM runs WHERE train_id = 4 AND late = 0)',
        needs: /\bin\s*\(\s*select|exists|join|\bwith\b/i,
        learn: 'IN (SELECT ...)',
        onPass() {
          state.jonas = 1;
          say(
            '<b>Jonas Reef.</b> He is twenty-four, and he has been here since January. You find him in the canteen, behind a very large soup.',
          );
          jonas(
            'The Vesper? Yes. Yara was ill. I was so proud. Two nights, and not one minute late!',
          );
          say('He stops eating.');
          jonas('And then nobody talked to me for a week.');
        },
      },
      { choice: 'jonas' },
      () => {
        say('In the hall you meet Director Pell. She walks very fast.');
        pell(
          'Nobody takes that train. I have looked. How many people are there on one of our trains? Three? Four?',
        );
        tip(
          'First count the tickets for every trip, and then take the average of these counts. Those are two questions, one after the other. You can use the answer of the first one like a table: <code>SELECT AVG(n) FROM ( SELECT COUNT(*) AS n ... )</code>.',
        );
      },
      {
        goal: 'How many tickets are sold for a trip, on average? Show one number, rounded to one place',
        code: 'SELECT ROUND(AVG(n), 1)\nFROM (\n  SELECT run_id, COUNT(*) AS n\n  \n)',
        hint: [
          'The inner question needs <code>FROM tickets</code> and <code>GROUP BY run_id</code>.',
          'SELECT ROUND(AVG(n), 1)\nFROM (\n  SELECT run_id, COUNT(*) AS n\n  FROM tickets\n  GROUP BY run_id\n)',
        ],
        want: 'SELECT ROUND(AVG(n), 1) FROM (SELECT COUNT(*) AS n FROM tickets GROUP BY run_id)',
        learn: 'FROM (SELECT ...)',
        onPass() {
          say(
            '10.4. And that is all four trains. For the Vesper alone it is more than thirteen. The most, of all of them.',
          );
          pell('Hm.');
          say('It is a very short word, but you have worked for it.');
          tip(
            'One last thing, for the paper. You want to be able to say it with certainty: at Quill, no train has stopped. <code>NOT EXISTS ( ... )</code> keeps a station if the inner question finds <b>nothing</b>. The inner question may look at the row outside: <code>WHERE p.station_id = s.id</code>.',
          );
        },
      },
      {
        goal: 'Show the name of every station where no stop exists, with NOT EXISTS',
        code: 'SELECT s.name\nFROM stations s\nWHERE NOT EXISTS (\n  SELECT * FROM stops p\n  \n)',
        hint: [
          'The empty line says which stops belong to this station: <code>WHERE p.station_id = s.id</code>.',
          'SELECT s.name\nFROM stations s\nWHERE NOT EXISTS (\n  SELECT * FROM stops p\n  WHERE p.station_id = s.id\n)',
        ],
        want: 'SELECT s.name FROM stations s WHERE NOT EXISTS (SELECT 1 FROM stops p WHERE p.station_id = s.id)',
        needs: /not\s+exists/i,
        learn: 'NOT EXISTS',
        slips: [
          [
            /exists\s*\(\s*select\s+\*\s+from\s+stops\s+p?\s*\)/i,
            'There are stops somewhere, so something always exists. Say that they have to belong to <b>this</b> station.',
          ],
        ],
        onPass() {
          say(
            '<b>Quill.</b> The tables are very sure. In all of February, no train stopped at Quill.',
          );
          say('You close the machine. You take your coat. It is ten to twelve.');
        },
      },
      { choice: 'ride' },
      () => {
        state.night = 1;
        say(
          'Marl. Tessen. Dray. You drink tea from a paper cup. At Halm, the conductor comes, an old man with a small torch, and he does not ask for your ticket. He looks at you as if you were bad weather that was announced.',
        );
        say(
          'Then the train gets slower. There is no station. There is only a field, and the sea behind it, and eight or nine <b>lanterns</b>, in a row.',
        );
        yara('Well. You said that you count things. Count.');
      },
      { choice: 'end' },
    ],
    choices: {
      jonas: {
        options: [
          [
            '"Did anybody tell you to stop somewhere?"',
            () => {
              state.trust++;
              jonas(
                'Stop? No. There were some people with lamps, next to the line. I thought it was a birthday. I waved.',
              );
              say('He puts down his spoon. You can see how he understands it.');
            },
          ],
          [
            '"You did nothing wrong."',
            () => {
              state.trust++;
              jonas('That is what they all say. And then they look out of the window.');
            },
          ],
          [
            '"Two nights on time! Well done."',
            () => {
              changeMeter(-3);
              jonas('Please do not say that so loudly.');
            },
          ],
        ],
      },
      ride: {
        options: [
          [
            'Buy a ticket to Sund',
            () => {
              state.trust++;
              state.carry.ticket = 1;
              say(
                'Twenty-nine. "All the way?" says the man behind the window. "Nobody goes all the way for fun." You say that it is not for fun.',
              );
            },
          ],
          [
            'Get on without a ticket',
            () => {
              changeMeter(-3);
              say('You work here, you think. It does not feel like a good reason.');
            },
          ],
          [
            'Take an apple for the driver',
            () => {
              state.trust++;
              say(
                'You put it on the step, and get in further back. When you look again, it is gone.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Get out, and help with the bags',
            () => {
              state.trust++;
              state.carry.helped = 1;
              finish('help');
            },
          ],
          ['Stay at the window, and count', () => finish('count')],
          [
            'Ask Yara why she never said anything',
            () => {
              state.trust++;
              finish('yara');
            },
          ],
        ],
      },
    },
    endings: {
      help: [
        '02:46',
        'There is a nurse, and a baker with four boxes. There are two children with a violin each, who are nearly asleep. An old man gives you his lantern, so that he has a hand free, and then he forgets to take it back. It takes eleven minutes, if everybody helps. You had wondered about that.',
      ],
      count: [
        'Nine',
        'Nine people. You write it down. Then you see that a girl on the grass is also counting: the windows, the ones with light in them. She comes to yours, and stops. She waves. You wave back, and you have to begin again.',
      ],
      yara: [
        'Nobody asked',
        '"Nobody ever asked me why," says Yara. "They only asked how <i>much</i>." She looks at her watch. "The road is gone. The hospital is in Sund, and the school, and the bread oven that works. Should I drive past?" She pulls a handle. "I tried that. Once. I could see them in the mirror for a very long time."',
      ],
    },
    outro: () =>
      say(
        'Before Oster, the old conductor sits down opposite you. He has a biscuit tin on his knees. It is heavy, and it makes a sound.',
      ),
  },

  4: {
    name: 'The biscuit tin',
    line: 'There is a second list of passengers, in pencil, in the lid of a tin. Lay the two lists on top of each other.',
    look: 'timetable',
    room: 'train',
    teach: ['JOIN with itself', 'UNION', 'EXCEPT', 'INTERSECT', 'SUM( )', 'UNION ALL'],
    intro() {
      state.bars = 3;
      state.quill = state.night = state.tin = 1;
      wim('They pay. I want you to know that. Every one of them, every night.');
      say(
        'Wim Kool has been a conductor for thirty-one years. But he cannot sell a ticket from a station that is closed. The machine says no. So they put the money in the tin, and he writes it down. The day, the name, and how much.',
      );
      wim('I never knew who I should give it to.');
      say(
        'On Thursday you type it all in. It is a new table: <code>tin</code>, with <b>id, day, name</b> and <b>paid</b>.',
      );
      tip(
        'But first: who else knows about this? In <code>staff</code>, everybody has a <code>boss_id</code>, and that is a number <b>from the same table</b>. So join the table with itself, under two names: <code>staff s</code> for the person, and <code>staff b</code> for the boss.',
      );
    },
    steps: [
      {
        goal: 'Show the name of everybody who has a boss, and the name of that boss',
        code: 'SELECT s.name, b.name\nFROM staff s\nJOIN staff b ON ',
        hint: [
          'The boss is the row whose id is the <code>boss_id</code> of the person: <code>b.id = s.boss_id</code>.',
          'SELECT s.name, b.name\nFROM staff s\nJOIN staff b ON b.id = s.boss_id',
        ],
        want: 'SELECT s.name, b.name FROM staff s JOIN staff b ON b.id = s.boss_id',
        learn: 'JOIN with itself',
        slips: [
          [
            /s\.id\s*=\s*b\.boss_id|b\.boss_id\s*=\s*s\.id/i,
            'Now it is the wrong way round, and everybody is the boss of their boss. A nice idea, but no.',
          ],
        ],
        onPass() {
          say('Yara, Wim, Jonas: they all work for <b>Margo Dahl</b>. The one with the plant.');
          tip(
            'You can compare two stations in the same way. <code>on_board</code> says how many people were on the train when it left. Take <code>stops</code> twice: <code>a</code> for Halm (station 4), and <code>b</code> for Oster (station 6), on the same trip.',
          );
        },
      },
      {
        goal: 'For train 4: the day, and how many more people were on board after Oster (6) than after Halm (4)',
        code: 'SELECT r.day, b.on_board - a.on_board AS more\nFROM stops a\nJOIN stops b ON b.run_id = a.run_id\nJOIN runs r ON r.id = a.run_id\nWHERE r.train_id = 4\n',
        hint: [
          'Say which station is which: <code>AND a.station_id = 4 AND b.station_id = 6</code>.',
          'SELECT r.day, b.on_board - a.on_board AS more\nFROM stops a\nJOIN stops b ON b.run_id = a.run_id\nJOIN runs r ON r.id = a.run_id\nWHERE r.train_id = 4\n  AND a.station_id = 4\n  AND b.station_id = 6',
        ],
        want: 'SELECT r.day, b.on_board - a.on_board FROM stops a JOIN stops b ON b.run_id = a.run_id JOIN runs r ON r.id = a.run_id WHERE r.train_id = 4 AND a.station_id = 4 AND b.station_id = 6',
        learn: 'JOIN with itself',
        onPass() {
          say(
            'Ten, nine, eight, eight, nine. People appear out of nothing, between two stations, at a quarter to three. It was in the tables all the time. Nobody had ever compared two rows.',
          );
          say('And on the 11th and the 12th: zero.');
        },
      },
      { choice: 'zero' },
      () => {
        say(
          'So there are two lists of people. The one of the railway, in <code>tickets</code>, and the one from the tin.',
        );
        tip(
          '<code>EXCEPT</code> takes one list away from the other: <code>SELECT name FROM tin EXCEPT SELECT name FROM tickets</code>. That is everybody who travels with you, and whom the railway does not know.',
        );
      },
      {
        goal: 'Show every name that is in tin, but not in tickets',
        code: 'SELECT name FROM tin\n',
        hint: [
          'Two more lines: <code>EXCEPT</code>, and then the same question for <code>tickets</code>.',
          'SELECT name FROM tin\nEXCEPT\nSELECT name FROM tickets',
        ],
        want: 'SELECT name FROM tin EXCEPT SELECT name FROM tickets',
        learn: 'EXCEPT',
        onPass() {
          say(
            'Eleven names. Hedda Broek, the nurse. Luuk Tarn, who bakes. Sofie and Emil, with the violins. For the railway, not one of them exists.',
          );
          say('Eleven. But there are <b>twelve</b> different names in the tin. You have counted.');
          tip(
            'Then one of them must be in <b>both</b> lists. That is <code>INTERSECT</code>. It is written in the same place.',
          );
        },
      },
      {
        goal: 'Show every name that is in both tin and tickets',
        code: 'SELECT name FROM tin\n\nSELECT name FROM tickets',
        hint: [
          'Write <code>INTERSECT</code> between the two questions.',
          'SELECT name FROM tin\nINTERSECT\nSELECT name FROM tickets',
        ],
        want: 'SELECT name FROM tin INTERSECT SELECT name FROM tickets',
        needs: /intersect|\bin\s*\(|exists|join/i,
        learn: 'INTERSECT',
        onPass() {
          state.margo = 1;
          say('One row. <b>Margo Dahl.</b>');
          margo('My mother lives there.');
          say(
            'She stands in your door, and she has the plant in her arms, as if somebody might take it away from her.',
          );
          margo(
            'On Sundays I go to see her. I signed the paper that closed the station. They said that it was only a paper. And then I went to Yara, and I said: how long would you need?',
          );
        },
      },
      { choice: 'margo' },
      () => {
        tip(
          'How many people is that, all together? <code>UNION</code> puts both lists under each other, and says every name only once.',
        );
      },
      {
        goal: 'Show every name from tin and from tickets, each one once',
        code: 'SELECT name FROM tin\n\nSELECT name FROM tickets',
        hint: [
          'This time, write <code>UNION</code> between them.',
          'SELECT name FROM tin\nUNION\nSELECT name FROM tickets',
        ],
        want: 'SELECT name FROM tin UNION SELECT name FROM tickets',
        learn: 'UNION',
        slips: [
          [
            /union\s+all/i,
            '<code>UNION ALL</code> keeps everything, so some names are there twenty times. Leave out the <code>ALL</code>.',
          ],
        ],
        onPass() {
          say('Eighty-two people. And nobody has ever seen them on one list.');
          tip(
            "With money it is different. There you must <b>not</b> lose what is there twice: two people can pay the same. So use <code>UNION ALL</code>, which keeps everything. <code>SUM(paid)</code> adds up a column, and a text such as <code>'tin'</code> can be a column too.",
          );
        },
      },
      {
        goal: "Two rows: 'tickets' and the sum of all prices, 'tin' and the sum of everything paid",
        code: "SELECT 'tickets', SUM(price) FROM tickets\nUNION ALL\n",
        hint: [
          "The second question looks like the first one, with <code>'tin'</code>, <code>SUM(paid)</code> and the table tin.",
          "SELECT 'tickets', SUM(price) FROM tickets\nUNION ALL\nSELECT 'tin', SUM(paid) FROM tin",
        ],
        want: "SELECT 'tickets', SUM(price) FROM tickets UNION ALL SELECT 'tin', SUM(paid) FROM tin",
        learn: ['SUM( )', 'UNION ALL'],
        onPass: () =>
          say(
            'Eight hundred and sixty, in one month. In coins of one and two. And there are nine years of it. Wim has a cupboard, he says. He would like to have it back, for his coats.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      zero: {
        options: [
          [
            '"Where did they go, on these two nights?"',
            () => {
              state.trust++;
              wim(
                'They walked. Over the dam, when the water was low. It takes four hours. The nurse was not late, by the way.',
              );
            },
          ],
          [
            '"Did Jonas ever hear that?"',
            () => {
              state.trust++;
              wim(
                'He asked me on Monday. Since then, he has a lantern in his bag. He says it is for the bicycle.',
              );
            },
          ],
          [
            'Say nothing, and look at the two zeros',
            () => {
              changeMeter(3);
              say('A zero can be a very loud number.');
            },
          ],
        ],
      },
      margo: {
        options: [
          [
            '"How long did she say?"',
            () => {
              state.trust++;
              margo('She said: eleven minutes. If they all help.');
            },
          ],
          [
            '"You could have told Director Pell."',
            () => {
              state.trust++;
              margo(
                'Every Friday, for nine years, I have gone up her stairs. I know every one of them. I have never gone further than the last one.',
              );
            },
          ],
          [
            '"I have to write this down."',
            () => {
              changeMeter(-3);
              margo('I know. That is what you are here for.');
              say('She puts the plant on your windowsill, exactly where it drips.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Count the coins, all of them',
            () => {
              state.trust++;
              state.carry.counted = 1;
              finish('coins');
            },
          ],
          ['Take the plant, and give it some light', () => finish('plant')],
          [
            'Write the names on the train, on a small sign',
            () => {
              changeMeter(-3);
              finish('sign');
            },
          ],
        ],
      },
    },
    endings: {
      coins: [
        'A very heavy cupboard',
        'It takes the four of you until morning. There are coins, and buttons, and a tooth, "for later", from Emil Tarn. At the bottom of the very first tin there is a note from 2017. "We do not know if you will come. But if you do, this is for four adults and one dog."',
      ],
      plant: [
        'It only wanted a window',
        'By the evening it has a new leaf, very small and very green. "Nine years," says Margo. "I thought it was the water."',
      ],
      sign: [
        'Next to the door',
        'It is only a small piece of paper, behind glass, next to the door of the last carriage. Twelve names. "It is against the rules," says Wim. He takes out his handkerchief, and he cleans the glass.',
      ],
    },
    outro: () =>
      say(
        'Tomorrow is Friday. The board sits at ten. And on your desk, there is a sheet of paper from Director Pell’s nephew, with a number on it that cannot be right.',
      ),
  },

  5: {
    name: 'Page one',
    line: 'The board wants to know which train to close. There is one page, and you write it. Be very careful what you add up.',
    look: 'timetable',
    room: 'board',
    teach: ['WITH', 'add up, then join', 'SUM( )', 'CASE WHEN', 'UNION ALL'],
    redo: 'Write another page',
    intro() {
      state.bars = 3;
      state.quill = state.tin = 1;
      say(
        'Friday, eight in the morning. The nephew is called Valentin. He is very friendly, and very quick.',
      );
      say(
        '"I have put the tickets and the tin together," he says. "The Vesper earned <b>74,715</b> in February! That is wonderful, isn’t it?"',
      );
      output(
        'SELECT SUM(k.price)\nFROM tickets k\nJOIN runs r ON r.id = k.run_id\nJOIN tin t ON t.day = r.day\nWHERE r.train_id = 4',
      );
      say('It is wonderful. It is also eight times too much.');
      tip(
        '<b>The last chapter has few hints.</b> First find out what is true. Without the tin: what did train 4 earn with its tickets?',
      );
    },
    steps: [
      {
        goal: 'What did train 4 earn with tickets, all together? One number',
        code: 'SELECT SUM(k.price)\nFROM tickets k\n',
        hint: [
          'Only <code>runs</code> knows which train it was. Join it, and keep train 4.',
          'SELECT SUM(k.price)\nFROM tickets k\nJOIN runs r ON r.id = k.run_id\nWHERE r.train_id = 4',
        ],
        want: 'SELECT SUM(k.price) FROM tickets k JOIN runs r ON r.id = k.run_id WHERE r.train_id = 4',
        learn: 'SUM( )',
        onPass() {
          say('<b>9,055.</b> So where do the other sixty-five thousand come from?');
          say(
            'Every ticket was put next to <b>every</b> coin of the same night. If nine people pay into the tin, then every ticket is there nine times. No error, no warning. Only a beautiful wrong number. People have built whole companies on one of those.',
          );
          tip(
            'So: <b>add up first, then join.</b> Make a small table for each list, with one row per day, and give it a name. That is what <code>WITH</code> is for: <code>WITH a AS ( ... ), b AS ( ... ) SELECT ... FROM a JOIN b ...</code>',
          );
        },
      },
      {
        goal: 'For each day: the tickets of train 4, and the tin, side by side. Nothing twice',
        code: 'WITH sold AS (\n  SELECT r.day, SUM(k.price) AS total\n  FROM tickets k\n  JOIN runs r ON r.id = k.run_id\n  WHERE r.train_id = 4\n  GROUP BY r.day\n),\ncoins AS (\n  \n)\nSELECT sold.day, sold.total, coins.total\nFROM sold\nJOIN coins ON coins.day = sold.day',
        hint: [
          'The second small table needs a day and a total too: <code>SELECT day, SUM(paid) AS total FROM tin GROUP BY day</code>.',
          'WITH sold AS (\n  SELECT r.day, SUM(k.price) AS total\n  FROM tickets k\n  JOIN runs r ON r.id = k.run_id\n  WHERE r.train_id = 4\n  GROUP BY r.day\n),\ncoins AS (\n  SELECT day, SUM(paid) AS total\n  FROM tin\n  GROUP BY day\n)\nSELECT sold.day, sold.total, coins.total\nFROM sold\nJOIN coins ON coins.day = sold.day',
        ],
        want: 'WITH sold AS (SELECT r.day, SUM(k.price) AS total FROM tickets k JOIN runs r ON r.id = k.run_id WHERE r.train_id = 4 GROUP BY r.day), coins AS (SELECT day, SUM(paid) AS total FROM tin GROUP BY day) SELECT sold.day, sold.total, coins.total FROM sold JOIN coins ON coins.day = sold.day',
        learn: ['WITH', 'add up, then join'],
        onPass() {
          say(
            'Twenty-six rows. Twenty-six days, every one of them once. "Oh," says Valentin. He goes a little red. "I have done that before. With other things." He takes his paper, and he folds it very small.',
          );
          say(
            'Twenty-six, and not twenty-eight. The two nights without a tin have no partner, so <code>JOIN</code> leaves them out. For a sum of everything, that would be wrong again. A <code>LEFT JOIN</code> would keep them.',
          );
        },
      },
      { choice: 'nephew' },
      () => {
        tip(
          'Now for all trains. <code>trains</code> has a column <code>cost</code>: what <b>one trip</b> costs. In February there were 28 trips.',
        );
      },
      {
        goal: 'For every train: the name, and what is left. That is all its tickets, minus 28 times its cost',
        code: 'WITH sold AS (\n  SELECT r.train_id, SUM(k.price) AS total\n  FROM tickets k\n  JOIN runs r ON r.id = k.run_id\n  GROUP BY r.train_id\n)\nSELECT ',
        hint: [
          'Join <code>trains t</code> with <code>sold</code>, on <code>sold.train_id = t.id</code>. What is left is <code>sold.total - 28 * t.cost</code>.',
          'WITH sold AS (\n  SELECT r.train_id, SUM(k.price) AS total\n  FROM tickets k\n  JOIN runs r ON r.id = k.run_id\n  GROUP BY r.train_id\n)\nSELECT t.name, sold.total - 28 * t.cost AS left_over\nFROM trains t\nJOIN sold ON sold.train_id = t.id',
        ],
        want: 'WITH sold AS (SELECT r.train_id, SUM(k.price) AS total FROM tickets k JOIN runs r ON r.id = k.run_id GROUP BY r.train_id) SELECT t.name, sold.total - 28 * t.cost FROM trains t JOIN sold ON sold.train_id = t.id',
        learn: 'WITH',
        onPass() {
          say('Two trains earn a little. The Vesper is at <b>-185</b>. And one is much worse.');
          pell('The Coaster? But I <i>take</i> the Coaster. Everybody takes the Coaster!');
          say(
            'Everybody on the board does. It leaves at half past eleven, and there is a carriage with tablecloths.',
          );
        },
      },
      {
        goal: "The page for the board. For every train: the name, what is left with the tin counted for train 4, and 'earns' or 'loses'",
        code: 'WITH money AS (\n  SELECT r.train_id, k.price AS amount\n  FROM tickets k\n  JOIN runs r ON r.id = k.run_id\n  UNION ALL\n  SELECT 4, paid FROM tin\n)\nSELECT t.name,\n  \nFROM trains t\nJOIN money m ON m.train_id = t.id\nGROUP BY t.name, t.cost',
        hint: [
          "What is left is <code>SUM(m.amount) - 28 * t.cost</code>. Write it twice: once as a column, and once in <code>CASE WHEN ... &gt; 0 THEN 'earns' ELSE 'loses' END</code>.",
          "WITH money AS (\n  SELECT r.train_id, k.price AS amount\n  FROM tickets k\n  JOIN runs r ON r.id = k.run_id\n  UNION ALL\n  SELECT 4, paid FROM tin\n)\nSELECT t.name,\n  SUM(m.amount) - 28 * t.cost AS left_over,\n  CASE WHEN SUM(m.amount) - 28 * t.cost > 0 THEN 'earns' ELSE 'loses' END AS word\nFROM trains t\nJOIN money m ON m.train_id = t.id\nGROUP BY t.name, t.cost",
        ],
        want: "WITH money AS (SELECT r.train_id, k.price AS amount FROM tickets k JOIN runs r ON r.id = k.run_id UNION ALL SELECT 4, paid FROM tin) SELECT t.name, SUM(m.amount) - 28 * t.cost, CASE WHEN SUM(m.amount) - 28 * t.cost > 0 THEN 'earns' ELSE 'loses' END FROM trains t JOIN money m ON m.train_id = t.id GROUP BY t.name, t.cost",
        learn: ['UNION ALL', 'CASE WHEN'],
        onPass() {
          state.page = 1;
          say(
            'Four rows. Three times "earns", and once "loses". With its tin, the Vesper earns <b>675</b>. More than any other train.',
          );
          say(
            'It is a quarter to ten. You have one page, and every number on it is true. But you know now that this is not enough. A true number can still tell a wrong story. You have to decide what stands at the <b>top</b>.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      nephew: {
        options: [
          [
            '"Everybody does that once."',
            () => {
              state.trust++;
              say(
                '"How do you notice it?" he asks. You think about it. "I always count the rows," you say. "Before, and after."',
              );
            },
          ],
          [
            '"Always ask if a number is <i>possible</i>."',
            () => {
              state.trust++;
              say(
                'He looks at 74,715 again. "That would be a hundred people every night," he says slowly. "On a train with forty beds."',
              );
            },
          ],
          [
            '"Did you show this to anybody?"',
            () => {
              changeMeter(-4);
              say(
                '"Only to my aunt," says Valentin. Somewhere above you, somebody runs down the stairs.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'The forty-one people of Quill at the top',
            () => {
              state.trust++;
              finish('quill');
            },
          ],
          ['The four numbers at the top, and nothing else', () => finish('numbers')],
          [
            'An empty page, and an invitation for tonight, 23:55',
            () => {
              state.trust++;
              finish('invite');
            },
          ],
        ],
      },
    },
    endings: {
      quill: [
        'Kilometre 163',
        'Director Pell reads it standing. Then she reads it again, sitting down. "Quill is closed," she says. "I signed that." "So did I," says Margo Dahl, in the doorway. She has come up the last stair. In April, the timetable has a new line, in very small letters. <b>Quill, 02:46. Stops for eleven minutes.</b> The Vesper is never late again.',
      ],
      numbers: [
        'Four rows',
        'The board likes your page. It is short. They close the Coaster, with a heavy heart and a long lunch. Nobody asks how a train can earn money in a biscuit tin, and you do not say it. At a quarter to three that night, somewhere, a row of lanterns comes on. It is not in any table. You think that you will have to live with that, and that you should not have to.',
      ],
      invite: [
        'A carriage with tablecloths',
        'All seven of them come, in good coats. At 02:46 the train stops. "Why are we stopping?" says Director Pell, and then she sees the lanterns. Nobody says anything for a while. Then the oldest man on the board gets out, in his good shoes, and takes a box of bread from somebody. "Eleven minutes?" he says. "I am sure we can do it in ten."',
      ],
    },
    outro: () =>
      say(
        '<b>The end of part 2.</b> You asked questions inside of questions, compared a table with itself, laid two lists on top of each other, and caught a number that was eight times too big. That last one is what people get paid for.',
      ),
  },
};
