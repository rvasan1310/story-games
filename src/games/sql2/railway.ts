/** One February of a small railway: every train, every stop, every ticket, and an old biscuit tin. */

/** Quill has been closed since 2017, so no list of stops ever mentions it. */
const STATIONS = [
  [1, 'Marl', 0, null],
  [2, 'Tessen', 48, null],
  [3, 'Dray', 97, null],
  [4, 'Halm', 140, null],
  [5, 'Quill', 163, '2017-03-31'],
  [6, 'Oster', 187, null],
  [7, 'Venn', 236, null],
  [8, 'Sund', 290, null],
] as const;
/** The last number is what one trip costs. */
const TRAINS = [
  [1, 'Morning Star', '06:10', 165],
  [2, 'Coaster', '11:30', 140],
  [3, 'Harbour Line', '17:45', 180],
  [4, 'Vesper', '23:55', 330],
] as const;
export const VESPER = 4;
const STAFF = [
  [1, 'Ottilie Pell', 'director', null],
  [2, 'Margo Dahl', 'head of trains', 1],
  [3, 'Yara Stam', 'driver', 2],
  [4, 'Wim Kool', 'conductor', 2],
  [5, 'Jonas Reef', 'driver', 2],
  [6, 'Petra Lind', 'driver', 2],
  [7, 'Abel Moor', 'driver', 2],
  [8, 'You', 'clerk', 1],
] as const;
/** On these two nights Yara was ill, and somebody new drove the Vesper. */
export const NEW_DRIVER = [11, 12];
const FIRST = ['Ada', 'Boris', 'Celia', 'Dirk', 'Edda', 'Farid', 'Greta', 'Hamid', 'Iris', 'Jules'];
const LAST = ['Amsel', 'Brandt', 'Corr', 'Duval', 'Eskola', 'Fonteyn', 'Grau'];
/** Everybody who gets on where no train stops, and what they put into the tin. */
export const VILLAGE: [string, number][] = [
  ['Hedda Broek', 5],
  ['Luuk Tarn', 5],
  ['Sofie Tarn', 2],
  ['Emil Tarn', 2],
  ['Rika Holt', 5],
  ['Old Matthis', 3],
  ['Nadia Orlo', 5],
  ['Pim Orlo', 2],
  ['Gerda Wick', 5],
  ['Joost Wick', 5],
  ['Tilde Marsh', 2],
];
const NIGHTS = 28;
/** Looks like chance, and is always the same. */
const some = (n: number, most: number) => ((n * 7919 + 104729) % 1009) % most;
const two = (n: number) => String(n).padStart(2, '0');
const clock = (start: string, minutes: number) => {
  const [h, m] = start.split(':').map(Number);
  const at = (h * 60 + m + minutes) % 1440;
  return `${two(Math.floor(at / 60))}:${two(at % 60)}`;
};

const text = (value: unknown) =>
  value === null ? 'NULL' : typeof value === 'number' ? value : `'${value}'`;
const insert = (table: string, rows: readonly (readonly unknown[])[]) =>
  `INSERT INTO ${table} VALUES ${rows.map((row) => `(${row.map(text).join(', ')})`).join(', ')};`;

export function railway(): string {
  const runs: unknown[][] = [];
  const stops: unknown[][] = [];
  const tickets: unknown[][] = [];
  const tin: unknown[][] = [];
  const open = STATIONS.filter(([, , , closed]) => !closed);
  for (let night = 1; night <= NIGHTS; night++) {
    const day = `2026-02-${two(night)}`;
    const strange = NEW_DRIVER.includes(night);
    for (const [train, , departs] of TRAINS) {
      const id = (night - 1) * TRAINS.length + train;
      const vesper = train === VESPER;
      const late = vesper
        ? strange
          ? 0
          : 11
        : train === 3
          ? some(id, 16)
          : some(id, train === 2 ? 5 : 3);
      const driver = vesper ? (strange ? 5 : 3) : [5, 6, 7][(night + train) % 3];
      runs.push([id, train, day, driver, late]);

      /* Who bought a ticket. On the Vesper nobody gets on or off at Oster: it is three in the morning. */
      const riders: [number, number][] = [];
      const many = [9, 5, 10, 12][train - 1] + some(id * 3, 4);
      for (let i = 0; i < many; i++) {
        const n = id * 31 + i * 17;
        const from = vesper ? [1, 1, 2, 3][some(n, 4)] : [1, 2, 3, 4][some(n, 4)];
        const to = vesper ? [7, 8, 8, 8][some(n + 5, 4)] : [6, 7, 8][some(n + 5, 3)];
        const price = Math.round((STATIONS[to - 1][2] - STATIONS[from - 1][2]) / 10);
        riders.push([from, to]);
        const name = `${FIRST[some(n + 1, 10)]} ${LAST[some(n + 2, 7)]}`;
        tickets.push([tickets.length + 1, id, name, from, to, price]);
      }

      /* Who got on without one. */
      let extra = 0;
      if (vesper && !strange) {
        for (const [i, [name, paid]] of VILLAGE.entries()) {
          if (some(night * 13 + i * 7, 10) > 7) continue;
          tin.push([tin.length + 1, day, name, paid]);
          extra++;
        }
        // Sunday nights, somebody from the office goes back to work.
        if (night % 7 === 1) {
          tin.push([tin.length + 1, day, 'Margo Dahl', 5]);
          extra++;
        }
      }
      for (const [station, , km] of open) {
        const now = vesper
          ? station > 5
            ? late
            : 0
          : Math.round((late * km) / STATIONS[STATIONS.length - 1][2]);
        const aboard =
          riders.filter(([from, to]) => from <= station && station < to).length +
          (station > 5 && station < 8 ? extra : 0);
        stops.push([id, station, clock(departs, Math.round(km * 1.05)), now, aboard]);
      }
    }
    // Once in a while, she goes the whole way with a ticket, like everybody else.
    if (night === 15)
      tickets.push([tickets.length + 1, (night - 1) * 4 + 1, 'Margo Dahl', 1, 8, 29]);
  }
  return `
    CREATE TABLE stations (id INTEGER, name TEXT, km INTEGER, closed TEXT);
    CREATE TABLE trains (id INTEGER, name TEXT, departs TEXT, cost INTEGER);
    CREATE TABLE staff (id INTEGER, name TEXT, job TEXT, boss_id INTEGER);
    CREATE TABLE runs (id INTEGER, train_id INTEGER, day TEXT, driver_id INTEGER, late INTEGER);
    CREATE TABLE stops (run_id INTEGER, station_id INTEGER, planned TEXT, late INTEGER, on_board INTEGER);
    CREATE TABLE tickets (id INTEGER, run_id INTEGER, name TEXT, from_id INTEGER, to_id INTEGER, price INTEGER);
    CREATE TABLE tin (id INTEGER, day TEXT, name TEXT, paid INTEGER);
    ${insert('stations', STATIONS)} ${insert('trains', TRAINS)} ${insert('staff', STAFF)}
    ${insert('runs', runs)} ${insert('stops', stops)} ${insert('tickets', tickets)} ${insert('tin', tin)}`;
}
