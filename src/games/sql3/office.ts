/** The Umbrella Office: what is in its database at the start of each chapter. */

const FIRST = ['Bela', 'Cora', 'Dov', 'Ester', 'Fintan', 'Goldie', 'Hugo', 'Ines', 'Jarl', 'Kaya'];
const LAST = ['Abbott', 'Birch', 'Castell', 'Dunmore', 'Ekholm', 'Fairley'];
export const STANDS = ['Harbour', 'Station', 'Market', 'Library', 'Hospital', 'School'];
const COLOURS = ['red', 'green', 'black', 'yellow', 'blue', 'grey'];

/** Sixty people. Number 17 cannot decide how to write her name, and number 42 has a ' in his. */
export const MEMBERS = [...Array(60)].map((_, i) =>
  i === 16 ? 'Ada Moss' : i === 41 ? "Sean O'Hara" : `${FIRST[i % 10]} ${LAST[Math.floor(i / 10)]}`,
);
/** What somebody typed into the search box at the Market stand. */
export const THIEF = "' OR '1'='1";
const SCRAPS = 210;

const text = (value: string | number | null) =>
  value === null
    ? 'NULL'
    : typeof value === 'number'
      ? String(value)
      : `'${value.replaceAll("'", "''")}'`;
const insert = (table: string, rows: (string | number | null)[][]) =>
  `INSERT INTO ${table} VALUES ${rows.map((row) => `(${row.map(text).join(', ')})`).join(', ')};`;
const day = (k: number) => `2026-10-${String(1 + (k % 28)).padStart(2, '0')}`;

/** On wet paper, everybody writes names in a different way. */
const spelled = (name: string, how: number) =>
  how === 0 ? name : how === 1 ? name.replace(/^(\w)\w+/, '$1.') : name.slice(0, -1);
const scraps = [...Array(SCRAPS)].map((_, k) => {
  const member = k % 60;
  return {
    member: member + 1,
    name: spelled(MEMBERS[member], Math.floor(k / 60) % 3),
    phone: String(101 + member),
    umbrella: ((k * 37) % 900) + 1,
    day: day(k),
  };
});

const UMBRELLAS = `
  CREATE TABLE umbrellas (id INTEGER PRIMARY KEY, colour TEXT NOT NULL, stand TEXT);
  ${insert(
    'umbrellas',
    [...Array(900)].map((_, i) => [i + 1, COLOURS[(i * 5 + (i >> 3)) % 6], STANDS[(i * 7) % 6]]),
  )}`;
const members = (deposit: number, table = 'members') => `
  CREATE TABLE ${table} (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE, deposit INTEGER DEFAULT 5);
  ${insert(
    table,
    MEMBERS.map((name, i) => [i + 1, name, String(101 + i), deposit && 5 + (i % 4)]),
  )}`;
const LOANS = `
  CREATE TABLE loans (
    id INTEGER PRIMARY KEY,
    member_id INTEGER REFERENCES members (id),
    umbrella_id INTEGER REFERENCES umbrellas (id),
    day TEXT NOT NULL
  );`;

const CHAPTERS: Record<number, () => string> = {
  // The first table is the player's own.
  1: () => '',
  2: () => `${UMBRELLAS} ${members(5)}
    CREATE TABLE scraps (name TEXT, phone TEXT, umbrella_id INTEGER, day TEXT);
    ${insert(
      'scraps',
      scraps.map((one) => [one.name, one.phone, one.umbrella, one.day]),
    )}`,
  3: () => `${UMBRELLAS} ${members(5)} ${LOANS}
    ${insert(
      'loans',
      scraps.map((one, i) => [i + 1, one.member, one.umbrella, one.day]),
    )}
    CREATE TABLE boxes (stand TEXT PRIMARY KEY, coins INTEGER NOT NULL CHECK (coins >= 0));
    INSERT INTO boxes VALUES ('Harbour', 140), ('Market', 60), ('Station', 35);`,
  // Six years of loans. SQLite counts to twelve thousand by itself.
  4: () => `${UMBRELLAS} ${members(5)} ${LOANS}
    INSERT INTO loans
      WITH RECURSIVE n (k) AS (SELECT 1 UNION ALL SELECT k + 1 FROM n WHERE k < 12000)
      SELECT k, (k * 37 + k / 900) % 60 + 1, (k * 7) % 900 + 1, date('2020-11-01', '+' || (k * 2190 / 12000) || ' days') FROM n;
    CREATE TABLE days (day TEXT PRIMARY KEY, coins INTEGER);
    ${insert(
      'days',
      [12, 30, 25, 8, 41, 19, 33].map((coins, i) => [`2026-10-${String(19 + i)}`, coins]),
    )}`,
  5: () => `${UMBRELLAS} ${members(0)} ${members(5, 'members_yesterday')}
    CREATE TABLE typed (id INTEGER PRIMARY KEY, stand TEXT, time TEXT, words TEXT);
    ${insert('typed', [
      [1, 'Harbour', '17:02', 'Cora Birch'],
      [2, 'Library', '17:05', 'Ada Moss'],
      [3, 'Station', '17:11', 'umbrella'],
      [4, 'School', '17:20', 'Kaya Castell'],
      [5, 'Harbour', '17:31', "Sean O'Hara"],
      [6, 'Hospital', '17:40', 'Jarl Abbott'],
      [7, 'Station', '17:44', 'is it going to stop'],
      [8, 'Market', '17:58', THIEF],
      [9, 'Library', '18:03', 'Hugo Ekholm'],
    ])}
    CREATE TABLE payouts (id INTEGER PRIMARY KEY, member_id INTEGER, day TEXT, coins INTEGER);
    INSERT INTO payouts VALUES (1, 12, '2026-10-26', 7), (2, 33, '2026-10-27', 5), (3, 12, '2026-10-28', 7);`,
};
export const office = (chapter: number) => `PRAGMA foreign_keys = ON; ${CHAPTERS[chapter]()}`;
