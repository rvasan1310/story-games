/** The shared case, and what is in it when each chapter begins. */
import { dir, type Node } from '../../engine/bash/files';
import { NOW } from '../../engine/git/game';
import { addTo, cloned, folder, past, type Past, type Repo } from '../../engine/git';

export const URL = 'git@hub:tower/museum.git';

export const BOATS = `The painting: The Harbour at Night, room 4

Sunday      3 boats
Monday      4 boats
Tuesday     5 boats
`;
export const PEOPLE = `Bram Oduya      guards the museum at night
Ida Marsh       winds the tower clock
Constable Wren  has the keys to everything
`;
const README = `# The museum case

Every morning there is one boat more in the painting.
Nobody goes in. Nobody comes out. The doors stay locked.
`;
export const WEDNESDAY = BOATS + 'Wednesday   6 boats\n';
export const DOOR =
  'Room 4 has one door. I sat in front of it all night.\nNobody passed me. - Wren\n';
export const NIGHT = '02:10  The paint of the new boat is wet.\n02:15  A smell of oranges.\n';

const START: Past[] = [
  ['Bram', 'Open the case', { 'README.md': README }],
  ['Bram', 'Count the boats on Monday', { 'boats.txt': BOATS.split('Tuesday')[0] }],
  ['Wren', 'Write down who has a key', { 'people.txt': PEOPLE }],
  ['Bram', 'Count the boats on Tuesday', { 'boats.txt': BOATS }],
];
const SECOND: Past[] = [
  ...START,
  ['you', 'Count the boats on Wednesday', { 'boats.txt': WEDNESDAY }],
];

export const PLAN = `Where to put the camera

Camera: in the ceiling lamp
Light: off
`;
export const THIRD_BOATS = WEDNESDAY + 'Thursday    7 boats\n';
const THIRD: Past[] = [
  ...SECOND,
  ['Wren', 'Watch the door of room 4', { 'door.txt': DOOR }],
  ['you', 'Describe the wet paint', { 'night.txt': NIGHT }],
  ['Bram', 'Count the boats on Thursday', { 'boats.txt': THIRD_BOATS }],
];
export const CAMERA = PLAN.replace('in the ceiling lamp', 'on the bookshelf');
const FOURTH: Past[] = [
  ...THIRD,
  ['you', 'Plan the camera', { 'plan.txt': CAMERA }],
  ['Wren', 'Keep the codes in one place', { 'codes.txt': 'Alarm of the museum: 4471\n' }],
  ['Bram', 'Put up a sign', { 'sign.txt': 'Room 4 is closd today.\nWe are sorry.\n' }],
];
export const LETTER = `Dear Ida,

You found the orange peel, so you may as well know.
I am ninety-one. I painted that harbour the winter I was twenty,
the night after the storm. Three boats had come home. Fourteen had not.

I painted what I saw. Three boats.

Now I read the old lists. They did come home, some of them. To other
harbours, years later, with other names. Each time I find one, I go and
paint it in. The coal door behind room 4 never had a lock.

Nora Quill
`;
export const REPORT = `Report: The Harbour at Night

Who:
Why:
`;
const FIFTH: Past[] = [
  ...FOURTH,
  ['you', 'Ignore what the camera makes', { '.gitignore': '*.log\nframes/\n.env\ncodes.txt\n' }],
  ['you', 'Take the codes out of the case', { 'codes.txt': null }],
  ['Wren', 'Start the report', { 'report.txt': REPORT }],
  ['Ida', 'Add the letter from Nora Quill', { 'letter.txt': LETTER }, { branch: 'nora' }],
  [
    'Ida',
    'Say who it was, and why',
    {
      'report.txt': REPORT.replace('Who:', 'Who:  Nora Quill, 91, painter').replace(
        'Why:',
        'Why:  Each boat is one that came home after all.',
      ),
    },
    { branch: 'nora' },
  ],
];

const desk = (d: Record<string, Node> = {}) => dir({ home: dir({ you: dir(d) }) });
/** A computer with the project on it, just like on the hub. */
function withClone(hub: Repo, mine: Past[] = [], files: Record<string, string> = {}, keep = NOW) {
  const repo = addTo(cloned(hub, URL), keep, mine);
  return {
    root: desk({ museum: folder(repo, files) }),
    hub: { [URL]: hub },
    cwd: ['home', 'you', 'museum'],
    project: repo,
  };
}

export const first = () => ({
  root: desk(),
  hub: { [URL]: past(NOW, START) },
  name: '',
  boats: 6,
});
export const second = () => ({
  ...withClone(past(NOW, SECOND), [], { 'night.txt': NIGHT }),
  boats: 7,
  // The seventh one is hard to find, so the picture does not point at it.
  secret: true,
});
export function third() {
  const hub = past(NOW, THIRD);
  hub.guarded = ['main'];
  return { ...withClone(hub), boats: 7 };
}
export const fourth = () => ({
  ...withClone(past(NOW, FOURTH), [], {
    '.env': 'CAMERA_KEY=nq-1951-harbour\n',
    'camera.log': '01:58 started\n02:10 something moved\n02:31 stopped\n',
    'frames/0210.jpg': 'a dark picture\n',
    'frames/0211.jpg': 'a dark picture with a hand in it\n',
    'frames/0212.jpg': 'an old hand, and a small brush\n',
  }),
  boats: 8,
});
export function fifth() {
  const hub = past(NOW, FIFTH);
  hub.guarded = ['main'];
  // Your copy is from yesterday. It does not know about the report, and about Ida's branch.
  const old = past(NOW, FIFTH);
  const repo = cloned(old, URL);
  const late = ['Start the report', 'Add the letter from Nora Quill', 'Say who it was, and why'];
  for (const id of [...repo.order])
    if (late.includes(repo.commits[id].message)) {
      delete repo.commits[id];
      repo.order = repo.order.filter((one) => one !== id);
    }
  const last = repo.order.at(-1)!;
  repo.branches.main = last;
  repo.tracking = { 'origin/main': last };
  repo.been = [{ id: last, what: 'commit: Take the codes out of the case' }];
  return {
    root: desk({ museum: folder(repo) }),
    hub: { [URL]: hub },
    cwd: ['home', 'you', 'museum'],
    project: repo,
    boats: 9,
  };
}
