/** The hotel's ledger: the database every chapter starts with. Room 313 is missing on purpose. */

const KINDS = ['single', 'double', 'double', 'suite'];
const PEOPLE = [
  ['Pola Winter', 'Ghent'],
  ['Karel Voss', 'Lisse'],
  ['Rosa Quill', 'Porto'],
  ['Edmund Hale', 'York'],
  ['Ingrid Falk', 'Bergen'],
  ['Tomas Reyes', 'Cadiz'],
  ['Lucille Arno', 'Lyon'],
  ['Hugo Brandt', 'Bremen'],
  ['Nell Archer', 'York'],
  ['Sami Haddad', 'Tunis'],
  ['Vera Lund', 'Malmo'],
  ['Piet Osman', 'Ghent'],
];
/** One woman, six visits, ten years apart. Each time she spells her name a little differently. */
export const VISITS = [
  [101, 'Elise Maron', 1924],
  [102, 'Elise Marron', 1934],
  [103, 'Elise Maren', 1944],
  [104, 'Elise Marin', 1954],
  [105, 'Elise Moran', 1964],
  [106, 'Elise Maran', 1974],
] as const;
const STAFF = [
  ['Agnes Adler', 'owner', 1931, null],
  ['Anton Maron', 'bellboy', 1924, null],
  ['Bram Kok', 'cook', 1958, null],
  ['Dora Finch', 'cleaner', 1969, null],
  ['Otto Adler', 'owner', 1902, 1931],
  ['Jan Peters', 'porter', 1919, 1947],
  ['Mina Sorel', 'cleaner', 1922, 1938],
  ['Paul Weiss', 'cook', 1926, 1957],
  ['Lena Hoek', 'night clerk', 1950, 1983],
  ['You', 'night clerk', 1984, null],
] as const;

const text = (value: unknown) =>
  value === null ? 'NULL' : typeof value === 'number' ? value : `'${value}'`;
const insert = (table: string, rows: unknown[][]) =>
  `INSERT INTO ${table} VALUES ${rows.map((row) => `(${row.map(text).join(', ')})`).join(', ')};`;

export function hotel(): string {
  const rooms: unknown[][] = [];
  for (let floor = 1; floor <= 4; floor++)
    for (let door = 11; door <= 16; door++)
      if (floor !== 3 || door !== 13)
        rooms.push([floor * 100 + door, floor, KINDS[(floor + door) % 4]]);
  const guests = [
    ...PEOPLE.map(([name, city], i) => [i + 1, name, city]),
    ...VISITS.map(([id, name]) => [id, name, 'Lisse']),
  ];
  const stays: unknown[][] = [];
  let id = 1;
  for (let i = 0; i < 40; i++) {
    const room = rooms[(i * 7 + 3) % rooms.length][0];
    stays.push([id++, (i % PEOPLE.length) + 1, room, 1922 + ((i * 11) % 62), 1 + ((i * 3) % 5)]);
  }
  for (const [guest, , year] of VISITS) stays.push([id++, guest, 313, year, 1]);
  return `
    CREATE TABLE rooms (number INTEGER, floor INTEGER, kind TEXT);
    CREATE TABLE guests (id INTEGER, name TEXT, city TEXT);
    CREATE TABLE stays (id INTEGER, guest_id INTEGER, room INTEGER, year INTEGER, nights INTEGER);
    CREATE TABLE staff (name TEXT, job TEXT, since INTEGER, left_year INTEGER);
    ${insert('rooms', rooms)} ${insert('guests', guests)} ${insert('stays', stays)}
    ${insert('staff', STAFF as unknown as unknown[][])}`;
}
