/** The files in The Inspector. */

export const VAULT = `GATE CODES. KEEP SECRET!!

Main gate       4417
Reptile house   9020
Night house     3186
Vet             7752
Staff kitchen   0000`;

export const ROUTE = `BISCUIT (red panda) TO FENWICK WILDLIFE PARK

Friday 15 January
06:30  leaves by the back gate
07:15  stop at the river road for ten minutes
09:00  arrives at Fenwick
One keeper in the van. No guard.`;

/** What Fenwick really wrote. */
export const REPLY = `To: Larkspur Zoo
We are ready for Biscuit.
Our driver is called Ines. She comes on FRIDAY at 06:00.
She has a green van.
Fenwick Wildlife Park`;

/** The same message, after somebody changed a few words. The signature was not made for this one. */
export const FORGED = `To: Larkspur Zoo
We are ready for Biscuit.
Our driver is called Neil. He comes on THURSDAY at 05:00.
He has a grey van.
Upload the route here first: fenwick-transfers.example
Fenwick Wildlife Park`;

export interface Certificate {
  subject: string;
  issuer: string;
  from: string;
  to: string;
}

export const PORTAL: Certificate = {
  subject: 'CN = fenwick-transfers.example',
  issuer: 'CN = fenwick-transfers.example',
  from: 'Jan 10 23:52:10 2027 GMT',
  to: 'Feb  9 23:52:10 2027 GMT',
};

export const FENWICK: Certificate = {
  subject: 'CN = fenwick.example',
  issuer: 'C = GB, O = Harbour Trust, CN = Harbour Trust CA 3',
  from: 'Nov  2 00:00:00 2026 GMT',
  to: 'Jan 31 23:59:59 2027 GMT',
};

/* ---------- Tuesday ---------- */

export const INVENTORY = `COMPUTERS AT THE ZOO (all of them!)

10.0.8.1    router
10.0.8.9    gates
10.0.8.14   office
10.0.8.21   vet, medical records
10.0.8.30   tickets, our website`;

/** Both CVE numbers and scores are real, from nvd.nist.gov. */
export const SCAN = `1. OFFICE, 10.0.8.14
   CVE-2023-38408   score 9.8
   OpenSSH before 9.3p2
   Only if you forward your keys to
   a computer that a thief controls.

2. TICKETS, 10.0.8.30
   CVE-2021-42013   score 9.8
   Apache 2.4.49 and 2.4.50
   Works from anywhere.
   Attackers are using it right now.

3. UNKNOWN, 10.0.8.52
   no CVE number
   Telnet without a password.
   Only from inside the building.`;

/* ---------- Wednesday ---------- */

export const ROOMS = `10.0.10.0/24   VISITORS   free Wi-Fi
10.0.20.0/24   KEEPERS    phones and tablets
10.0.30.0/24   GADGETS
  10.0.30.52   thermometer
  10.0.30.60   karaoke
10.0.40.0/24   SERVERS
  10.0.40.10   gates, port 443
  10.0.40.20   alarm, port 1883
  10.0.40.30   medical records
10.0.50.0/24   (still empty)`;

/* ---------- Friday ---------- */

export const RISKS = `WHAT COULD GO WRONG

1. Somebody breaks into the ticket website
   Costs        20000
   How often    once in four years
   Owner        nobody

2. The river floods the server room
   Costs        900000
   How often    once in fifty years
   Owner        nobody

3. A visitor sees the karaoke password
   Costs        0
   How often    daily
   Owner        nobody`;

export const DRAFT = `SECURITY POLICY (draft 1)

People should try to be careful with
their accounts if possible.`;

export const REPORT = `LARKSPUR ZOO, WEEK OF 11 JANUARY

Mon  Secrets are locked. One forged message.
Tue  One old website, fixed and checked.
     One thermometer that cannot be fixed.
Wed  Five networks, and three open doors.
Thu  One stolen password. Contained.
Fri  Rules, risks and evidence: this file.`;

/** The firewall's log from Thursday, and what somebody did to it afterwards. */
export const WALL = `05:09 blocked director to gates
05:09 blocked director to records
05:10 blocked director to gates`;
export const WALL_CHANGED = WALL.replaceAll('director', 'Director');
export const SIGNINS = `04:28 failed  finch
04:29 failed  tess
04:35 success director
05:58 locked  director`;
