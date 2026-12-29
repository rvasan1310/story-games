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
