/** The logs of the night shift. All names are made up, and the addresses are reserved for examples. */
export const STRANGER = '198.51.100.23';

export const QUEUE = `NO  LEVEL   TIME   WHAT HAPPENED
1   HIGH    21:30  unknown device on the network: 10.0.9.41
2   LOW     21:58  finch signed in from a new place: ${STRANGER}
3   HIGH    22:04  61 failed sign-ins for bat-camera from 10.0.9.7
4   MEDIUM  22:10  9 GB sent out of the building to 192.0.2.10`;

export const CHANGES = `WHAT CHANGED TODAY
14:00  new password on the bat camera (10.0.9.7). It keeps trying the old one
16:30  new egg incubator connected: 10.0.9.41
Every night at 22:00 the backup goes to 192.0.2.10. It is big.`;

export const STAFF = `WHO IS WHERE
priya   at home, phone on
marlo   at home, asleep, do not call before six
finch   on holiday in Peru until 5 January. Watching birds. No phone, no laptop
tess    night keeper, in the building
you     night shift`;

/** Twelve days of sign-ins: "date time name address". The same few addresses, again and again. */
export function signInLog(): string {
  const lines: string[] = [];
  const homes: [string, string, number][] = [
    ['priya', '10.0.8.2', 1],
    ['marlo', '10.0.8.14', 4],
    ['oko', '10.0.8.9', 11],
    ['finch', '10.0.8.21', 17],
  ];
  for (let day = 8; day <= 19; day++) {
    const date = `12-${String(day).padStart(2, '0')}`;
    for (const [name, address, minute] of homes) {
      if (name === 'finch' && day > 14) continue;
      if ((day * 7 + minute) % 5 === 0) continue;
      const time = `0${7 + (minute % 2)}:${String((minute * 3 + day * 5) % 60).padStart(2, '0')}`;
      lines.push(`${date} ${time} ${name} ${address}`);
    }
  }
  lines.push(
    `12-11 02:14 kiosk ${STRANGER}`,
    '12-13 19:20 tess 192.0.2.50',
    `12-16 01:40 kiosk ${STRANGER}`,
    `12-19 21:58 finch ${STRANGER}`,
  );
  return lines.sort().join('\n');
}

/** Tonight, seen by three different systems. None of them has the whole story. */
export const TONIGHT = {
  'signin.log': `21:12 tess signed in from 10.0.8.30
21:58 finch signed in from ${STRANGER}
22:14 you signed in from 10.0.8.31`,
  'files.log': `21:20 tess opened feeding-times.txt
22:03 finch opened aviary-map.pdf
22:09 finch opened parrot-chip-numbers.csv
22:12 finch printed a new badge`,
  'doors.log': `21:15 tess opened front-gate
22:48 finch opened staff-gate
23:01 finch opened aviary-east
23:10 tess opened reptile-house`,
};

/** "time device address megabytes" */
export const OUTGOING = `18:00 ticket-office 192.0.2.80 4
19:10 vet-scanner 192.0.2.44 85
20:15 aviary-camera ${STRANGER} 640
20:30 shop-till 192.0.2.80 2
21:15 aviary-camera ${STRANGER} 710
22:00 backup-server 192.0.2.10 9400
22:15 aviary-camera ${STRANGER} 690
22:20 ticket-office 192.0.2.80 3
23:00 backup-server 192.0.2.10 1200
23:05 penguin-scale 192.0.2.44 1`;

export const EVERYTHING = `12-08 07:44 priya signed in from 10.0.8.2
12-10 16:20 marlo set up the new ticket kiosk
12-11 02:14 kiosk signed in from ${STRANGER}
12-11 02:31 kiosk looked at the staff list from ${STRANGER}
12-13 19:20 tess signed in from 192.0.2.50
12-14 17:05 finch went on holiday
12-16 01:40 kiosk signed in from ${STRANGER}
12-16 01:52 kiosk copied the password list to ${STRANGER}
12-19 21:58 finch signed in from ${STRANGER}
12-19 23:01 finch opened aviary-east`;

export const KIOSK = `TICKET KIOSK: QUICK START
Name:      kiosk
Password:  kiosk
Change the password before you connect it to the internet!`;
