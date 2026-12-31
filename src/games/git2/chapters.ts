/** A New Boat Every Morning: part 2 of the Git story. */
import { ignores, theyPush } from '../../engine/git';
import { head, isIn, messages, ran, repo, theHub } from '../../engine/git/game';
import { inside, lines, names, task } from '../../engine/bash/task';
import { changeMeter, chip, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import {
  CAMERA,
  DOOR,
  fifth,
  first,
  fourth,
  PLAN,
  REPORT,
  second,
  third,
  THIRD_BOATS,
  URL,
  WEDNESDAY,
} from './story';

const wren = speaker('WREN', 240);
const ida = speaker('IDA', 320);
const bram = speaker('BRAM', 170);
const nora = speaker('NORA', 380);

export const glossary: Record<string, string> = {
  'git config': 'tells Git who you are, and how you like things',
  'git clone': 'copies a whole project, with its history, to your computer',
  'git log': 'shows who saved what, and when',
  'git remote -v': 'shows where the shared copy of this project is',
  origin: 'the short name of the place that you cloned from',
  'git commit -am': 'saves every changed file that Git knows, in one go',
  'git push': 'sends your commits to the hub',
  'git fetch': 'looks what is new on the hub, and changes nothing of yours',
  'main..origin/main': 'the commits that the hub has, and you do not',
  'git pull': 'fetches, and brings the new commits into your branch',
  'git log --graph': 'draws how the history splits and joins',
  '<<<<<<<': 'marks a conflict: your lines, then =======, then theirs, then >>>>>>>',
  'git push -u': 'sends a new branch, and remembers where it belongs',
  'gh pr create': 'opens a pull request: please look at this before it goes into main',
  'gh pr view': 'shows a pull request, and what people said about it',
  'gh pr diff': 'shows what a pull request would change',
  'gh pr review': 'says yes to a pull request, or what should be different',
  'gh pr merge': 'brings the pull request into main, on the hub',
  'git branch -d': 'takes away a branch that is finished',
  '.gitignore': 'a list of files that Git should leave alone',
  'git rm --cached': 'makes Git forget a file, and keeps it on your computer',
  'git mv': 'gives a file a new name',
  'git stash': 'puts unsaved changes away for a moment. git stash pop brings them back',
  'git branch -a': 'lists all branches, also the ones on the hub',
};
export const concepts = ['origin', 'main..origin/main', '<<<<<<<', '.gitignore'];

const file = (name: string) => inside(`/home/you/museum/${name}`);
/** What is saved in the last commit, and not only on the disk. */
const saved = (name: string) => head()?.files[name] || '';
const pushed = () => isIn(theHub(), head()?.id || '');
const marks = /^(<{7}|={7}|>{7})/m;
const now = () => names('/home/you/museum');

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'The shared case',
    line: 'There is one boat more in the painting every morning. Three people already keep notes. Now you do too.',
    look: 'gallery',
    room: 'painting',
    teach: ['git config', 'git clone', 'git log', 'git remote -v', 'git commit -am', 'git push'],
    computer: first,
    intro() {
      say(
        'October. The tower clock runs again, and you thought that you had seen every strange thing in this town.',
        'Then the museum calls. In room 4 there is a painting, <b>The Harbour at Night</b>. It has been there for seventy years. On Sunday there were three boats in it.',
      );
      bram(
        'Six. This morning there are six. I guard this room. I would have seen a person with a brush.',
      );
      wren(
        'We write everything down in one place. It is on the hub, and we all have a copy. Get yours.',
      );
      tip(
        'In part 1 you used Git alone. Most people use it <b>together</b>. Every commit has a name on it, so first tell Git yours: <code>git config --global user.name "Sam"</code>',
      );
      chip('git config --global user.name "', '"');
    },
    steps: [
      task(
        'Tell Git your name',
        'git config --global user.name "Sam"',
        'git config',
        () => !!state.gitconfig['user.name']?.trim(),
        () => {
          say(`Good evening, <b>${state.gitconfig['user.name'].replace(/[<>&]/g, '')}</b>.`);
          tip(
            'It wants an email address too. It does not send you anything. It only writes it down: <code>git config --global user.email "sam@tower.example"</code>',
          );
        },
      ),
      task(
        'Tell Git your email address',
        'git config --global user.email "sam@tower.example"',
        'git config',
        (a) =>
          state.gitconfig['user.email']?.includes('@') ||
          (/user\.email/.test(a.raw) && 'An email address has an @ in it.'),
        () => {
          say('You only have to do this once on every computer.');
          tip(
            `Now get the case. <code>git clone</code> copies a whole project, with everything that ever happened in it: <code>git clone ${URL}</code>`,
          );
          chip(`git clone ${URL}`);
        },
      ),
      task(
        'Copy the shared case to your computer',
        `git clone ${URL}`,
        ['git clone', 'origin'],
        () => !!state.root.d.home.d.you.d.museum || !!state.cloned,
        () => {
          say('A new folder, called museum. It is not only the newest version. It is all of it.');
          chip('cd museum', 'cat boats.txt');
        },
      ),
      task(
        'Go into the folder, and read boats.txt',
        '',
        [],
        (a) => a.read.some((name) => name.endsWith('boats.txt')),
        () => {
          say('Three, four, five. One every night. Nobody has written down today yet.');
          tip('Who wrote this? <code>git log</code> shows every commit, with a name and a time.');
          chip('git log');
        },
        lines('cd museum', 'cat boats.txt'),
      ),
      task(
        'See who saved what, and when',
        'git log',
        'git log',
        (a) =>
          ran(a, 'log') &&
          (/Author: Bram/.test(a.out) ||
            'The short version leaves the names out. Try it without --oneline.'),
        () => {
          say(
            'Bram counts. Wren writes down names. You notice something else: Bram counts at four in the morning, too.',
          );
          bram('I do not sleep well. Is that a crime?');
        },
      ),
      { choice: 'bram' },
      () => {
        tip(
          'Where did this copy come from, and where will your commits go? Ask it: <code>git remote -v</code>',
        );
        chip('git remote -v');
      },
      task(
        'Find out where the shared copy is',
        'git remote -v',
        ['git remote -v', 'origin'],
        (a) =>
          ran(a, 'remote') &&
          (/@hub/.test(a.out) || 'Add <code>-v</code>, and it shows the address too.'),
        () => {
          say(
            'Git gives that address a short name: <b>origin</b>. It only means "where I got this from".',
          );
          wren('Go and count. Then write it down like the others did.');
          tip(
            'Add a line at the end of the file with <code>&gt;&gt;</code>: <code>echo "Wednesday   6 boats" &gt;&gt; boats.txt</code>',
          );
          chip('echo "Wednesday   6 boats" >> boats.txt');
        },
      ),
      task(
        'Add a line to boats.txt: Wednesday, 6 boats',
        'echo "Wednesday   6 boats" >> boats.txt',
        [],
        () =>
          !/Tuesday/.test(file('boats.txt'))
            ? 'The other days are gone! One arrow replaces a file, and two arrows add to it. Get it back with <code>git restore boats.txt</code>'
            : /Wednesday.*6/i.test(file('boats.txt')),
        () => {
          say(
            'Six. The newest boat is small and green, close to the lighthouse. The paint shines a little.',
          );
          tip(
            'You know <code>git add</code> and <code>git commit</code>. For files that Git knows already there is a short way: <code>git commit -am "..."</code>',
          );
          chip('git commit -am "Count the boats on Wednesday"');
        },
      ),
      task(
        'Save it, with a message',
        'git commit -am "Count the boats on Wednesday"',
        'git commit -am',
        () => /Wednesday/i.test(saved('boats.txt')),
        () => {
          wren('I do not see anything yet.');
          tip(
            'Of course not. A commit is only on <b>your</b> computer. <code>git status</code> says how far you are ahead.',
          );
          chip('git status', 'git push');
        },
      ),
      task(
        'See how far you are ahead of the others',
        'git status',
        [],
        (a) => ran(a, 'status') && /ahead/.test(a.out),
        () => {
          say(
            '"Ahead of origin/main by 1 commit." You have something that the others do not have.',
          );
          tip('Send it: <code>git push</code>');
        },
      ),
      task(
        'Send your commit to the others',
        'git push',
        'git push',
        () => pushed(),
        () => {
          wren('There you are. Six boats, and your name next to it.');
          say('Far away, in room 4, something goes <i>tick</i>. It could be the heating.');
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      bram: {
        options: [
          [
            '"No. But it is interesting."',
            () => {
              changeMeter(-3);
              bram('It is the most boring job in this town. It was, until Sunday.');
            },
          ],
          [
            '"What do you do when you cannot sleep?"',
            () => {
              state.trust++;
              bram(
                'I look at the painting. I like the lighthouse. Then I count, and I do not like it so much.',
              );
            },
          ],
          [
            '"I do not sleep well either."',
            () => {
              state.trust++;
              bram('Then bring coffee. The machine here makes brown water.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Go to room 4 and look', () => finish('room')],
          ['Go to bed. It is only paint', () => finish('bed')],
          ['Bring Bram some real coffee', () => finish('coffee')],
        ],
      },
    },
    endings: {
      room: [
        'Room 4',
        'The museum is dark and smells of wax. You stand in front of the harbour for a long time. Nothing moves. When you turn around to leave, you smell something else, very faint: oranges.',
      ],
      bed: [
        'Only paint',
        'You sleep badly. In your dream you are standing on a quay, and somebody next to you is counting. She does not count the boats that are there. She counts the ones that are not.',
      ],
      coffee: [
        'Real coffee',
        'Bram holds the cup with both hands. "My grandfather had a boat," he says after a while. "Not in there. A real one." He looks at the painting. "It was green."',
      ],
    },
    outro: () => say('In the morning there are seven boats in the harbour.'),
  },

  2: {
    name: 'Somebody was faster',
    line: 'You are not the only one who writes in this case. The hub says no to your push, and it is right.',
    look: 'gallery',
    room: 'painting',
    teach: ['git fetch', 'main..origin/main', 'git pull', 'git log --graph', '<<<<<<<'],
    know: ['git push', 'git log', 'git commit -am'],
    computer: second,
    intro() {
      say(
        'You sat in room 4 with a lamp and a notebook. At ten past two you must have looked away, because then the boat was there.',
        'Your notes are in <b>night.txt</b>. Nobody else has them yet.',
      );
      tip('A new file needs <code>git add</code> first. Then save it.');
      theyPush(URL, 'Wren', 'Watch the door of room 4', (files) => ({
        ...files,
        'door.txt': DOOR,
      }));
      chip('git add night.txt', 'git commit -m "Describe the wet paint"', 'git push');
    },
    steps: [
      task(
        'Save night.txt with a message',
        '',
        [],
        () => 'night.txt' in (head()?.files || {}),
        () => {
          say('Now the others.');
          tip('<code>git push</code>');
        },
        lines('git add night.txt', 'git commit -m "Describe the wet paint"'),
      ),
      task(
        'Send it to the others',
        'git push',
        'git push',
        () => !!state.refused || pushed(),
        () => {
          say('<b>Rejected.</b> It looks bad, but read the hint: somebody else was faster.');
          wren('That was me. I sat in front of the door all night. I pushed it an hour ago.');
          tip(
            'The hub never throws away the work of one person for another. First you have to have what Wren did. <code>git fetch</code> gets it, and does <b>not</b> touch your files.',
          );
          chip('git fetch');
        },
      ),
      task(
        'Look what is new on the hub, without changing your own files',
        'git fetch',
        'git fetch',
        () => repo().tracking['origin/main'] === theHub().branches.main,
        () => {
          say(
            '<b>origin/main</b> is what you know about the hub. It has moved. Your own <b>main</b> has not.',
          );
          tip(
            'Two dots between two branches mean: what does the second one have, that the first one does not? <code>git log main..origin/main</code>',
          );
          chip('git log main..origin/main');
        },
      ),
      task(
        'Read which commits the hub has, and you do not',
        'git log main..origin/main',
        'main..origin/main',
        (a) =>
          (ran(a, 'log') || ran(a, 'show') || ran(a, 'diff')) &&
          (/Watch the door|sat in front of it/.test(a.out) ||
            (/origin\/main\.\./.test(a.raw)
              ? 'The other way round: that is what <b>you</b> have and the hub does not.'
              : 'Those are your own. Put <code>main..origin/main</code> behind it.')),
        () => {
          say('One commit, from Wren. She sat in front of the only door. Nobody passed her.');
          say('And still there was wet paint.');
        },
      ),
      { choice: 'door' },
      () => {
        tip(
          'Bring it in: <code>git pull</code>. It fetches, and then merges. Git makes a small commit that joins the two, and it asks for a message. <code>--no-edit</code> takes the one that it suggests.',
        );
        chip('git pull --no-edit');
      },
      task(
        "Bring Wren's work into yours",
        'git pull --no-edit',
        'git pull',
        () => 'door.txt' in (head()?.files || {}) && 'night.txt' in (head()?.files || {}),
        () => {
          say('Now you have both files. Nothing of yours is gone, and nothing of hers.');
          tip('See what that looks like: <code>git log --oneline --graph</code>');
          chip('git log --oneline --graph');
        },
      ),
      task(
        'Draw the history',
        'git log --oneline --graph',
        'git log --graph',
        (a) =>
          ran(a, 'log') && (/\|\\/.test(a.out) || 'Add <code>--graph</code> to see the lines.'),
        () => {
          say(
            'It splits, and it comes together again. That is what it looks like when two people work at the same time.',
          );
          tip('Now the hub will say yes.');
        },
      ),
      task(
        'Send it again',
        'git push',
        'git push',
        () => pushed(),
        () => {
          say('It goes through. Then you go and count, because it is Thursday.');
          say('You count <b>6</b>. You write it down.');
        },
      ),
      () => {
        const folder = state.root.d.home.d.you.d.museum.d;
        folder['boats.txt'].t = WEDNESDAY + 'Thursday    6 boats\n';
        chip('git commit -am "Count the boats on Thursday"');
      },
      task(
        'boats.txt has a new line. Save it',
        'git commit -am "Count the boats on Thursday"',
        'git commit -am',
        () => /Thursday/.test(saved('boats.txt')),
        () => {
          theyPush(URL, 'Bram', 'Count the boats on Thursday', (files) => ({
            ...files,
            'boats.txt': THIRD_BOATS,
          }));
          bram('I have counted already. It is in the case.');
          tip('Get it first, and then push: <code>git pull --no-edit</code>');
        },
      ),
      task(
        'Get what Bram did',
        'git pull --no-edit',
        ['git pull', '<<<<<<<'],
        () => Object.keys(repo().conflicts).length > 0 || /Thursday +7/.test(saved('boats.txt')),
        () => {
          say(
            '<b>CONFLICT.</b> You both wrote a line for Thursday. You say 6, and Bram says 7. Git does not know who can count.',
          );
          tip(
            'Open the file. Everything between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> is the place where you do not agree: <code>nano boats.txt</code>',
          );
          chip('nano boats.txt', 'cat boats.txt');
        },
      ),
      { choice: 'count' },
      task(
        'Repair boats.txt: keep the right line for Thursday, and take the three marks out',
        'nano boats.txt',
        '<<<<<<<',
        (a) => {
          const text = file('boats.txt');
          if (marks.test(text))
            return a.saved
              ? 'There is still a mark in it. All lines with &lt;&lt;&lt;, === and &gt;&gt;&gt; have to go.'
              : false;
          const days = text.match(/Thursday/g)?.length || 0;
          if (days > 1) return 'Thursday is in it twice. Keep one.';
          if (!/Wednesday/.test(text) || !days)
            return 'Something is missing now. It needs every day from Sunday to Thursday.';
          return (
            /Thursday +7/.test(text) ||
            'Look again behind the lighthouse. There is a very small one. Seven.'
          );
        },
        () => {
          say(
            'One line for Thursday. You have <b>decided</b>, and that is the part that Git cannot do.',
          );
          tip(
            'Tell Git that it is solved: <code>git add boats.txt</code>. Then finish it: <code>git commit --no-edit</code>',
          );
          chip('git add boats.txt', 'git commit --no-edit');
        },
        { fill: THIRD_BOATS },
      ),
      task(
        'Tell Git that it is solved, finish the merge, and send it',
        '',
        ['git push'],
        (a) =>
          (pushed() && !repo().doing && /Thursday +7/.test(saved('boats.txt'))) ||
          (ran(a, 'add') && !Object.keys(repo().conflicts).length
            ? 'Solved. Now <code>git commit --no-edit</code>, and then <code>git push</code>.'
            : ran(a, 'commit')
              ? 'Good. Now <code>git push</code>.'
              : false),
        () => {
          bram('Seven. Thank you.');
          say('He looks tired. "Seven," he says again, to the painting.');
        },
        lines('git add boats.txt', 'git commit --no-edit', 'git push'),
      ),
      { choice: 'end' },
    ],
    choices: {
      door: {
        options: [
          [
            '"Did you sleep, Wren?"',
            () => {
              changeMeter(-4);
              wren('I will pretend that I did not hear that.');
            },
          ],
          [
            '"Then there is another door."',
            () => {
              state.trust++;
              wren('I have the plans here. One door. But the plans are from 1950.');
            },
          ],
          [
            '"Did you smell oranges?"',
            () => {
              state.trust++;
              wren('Now that you say it.');
            },
          ],
        ],
      },
      count: {
        options: [
          [
            'Go and count again',
            () => {
              state.carry.count = 1;
              say(
                'You go very close. Behind the lighthouse there is a boat as small as a fingernail. <b>Seven.</b> Bram was right.',
              );
            },
          ],
          [
            'Ask Bram how he got to 7',
            () => {
              state.trust++;
              state.carry.count = 1;
              bram(
                'There is one behind the lighthouse. It is as small as a fingernail. I know that painting better than my own kitchen.',
              );
            },
          ],
          [
            'Ask Ida to look',
            () => {
              state.trust++;
              ida(
                'I count seven! There is a tiny one behind the lighthouse. Whoever paints this is good.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Ask who would paint a boat that small', () => finish('small')],
          ['Look for a second door', () => finish('door')],
          [
            'Say sorry to Bram for not counting well',
            () => {
              state.trust++;
              finish('sorry');
            },
          ],
        ],
      },
    },
    endings: {
      small: [
        'As small as a fingernail',
        'Ida holds a magnifying glass in front of it. "It has a name," she says. "On the side. You cannot read it with your eyes alone." She writes it down for you: <b>Patience, 1951</b>.',
      ],
      door: [
        'Knocking on walls',
        'You knock on every wall of room 4. One sounds different. Behind it there was a place for coal once, says Bram, a long time ago, before the heating. You push. It does not move. You did not try to pull.',
      ],
      sorry: [
        'Two people who count',
        '"You were not wrong," says Bram. "You counted the boats that you could see. That is what everybody does." He gives you half of his sandwich. It is the best sandwich in this town.',
      ],
    },
    outro: () => say('That evening Ida has an idea, and it has a lens.'),
  },

  3: {
    name: 'Please look at this',
    line: 'Nobody writes in main any more without asking. You make a plan on a branch, and the others say what they think.',
    look: 'gallery',
    room: 'plan',
    teach: [
      'git push -u',
      'gh pr create',
      'gh pr view',
      'gh pr diff',
      'gh pr review',
      'gh pr merge',
      'git branch -d',
    ],
    know: ['git switch -c', 'git pull', 'git push'],
    computer: third,
    intro() {
      ida('A camera! We put a camera in room 4, and we find out who it is.');
      wren(
        'Good. But from today nobody pushes to main directly. We look at it first, all of us. I have told the hub.',
      );
      say(
        'You have the plan in your head. Work on a <b>branch</b>, so that main stays clean until the others say yes.',
      );
      tip(
        'A branch for one piece of work, with a name that says what it is: <code>git switch -c camera</code>',
      );
      chip('git switch -c camera');
    },
    steps: [
      task(
        'Start a branch called camera',
        'git switch -c camera',
        [],
        () => repo().head === 'camera',
        () => {
          tip(
            'Write the plan: <code>nano plan.txt</code>. Say where the camera goes, and if the light is on or off.',
          );
          chip('nano plan.txt');
        },
      ),
      task(
        'Write plan.txt, with a line that begins with Camera: and one with Light:',
        'nano plan.txt',
        [],
        (a) =>
          (/^camera:\s*\S/im.test(file('plan.txt')) && /^light:\s*\S/im.test(file('plan.txt'))) ||
          (a.saved &&
            'It needs one line that begins with <b>Camera:</b> and one that begins with <b>Light:</b>'),
        () => {
          say('It is not a long plan. But it is a plan.');
          chip('git add plan.txt', 'git commit -m "Plan the camera"');
        },
        { fill: PLAN },
      ),
      task(
        'Save the plan on your branch',
        '',
        [],
        () => repo().head === 'camera' && 'plan.txt' in head()!.files,
        () => {
          tip(
            'The hub has never heard of this branch. The first time you say where it goes, and <code>-u</code> remembers it: <code>git push -u origin camera</code>',
          );
          chip('git push -u origin camera');
        },
        lines('git add plan.txt', 'git commit -m "Plan the camera"'),
      ),
      task(
        'Send the new branch to the hub',
        'git push -u origin camera',
        'git push -u',
        () =>
          theHub().branches.camera === repo().branches.camera &&
          (!!repo().upstream.camera ||
            'It is there! But Git did not remember where it belongs. Do it once more, with <code>-u</code>.'),
        () => {
          say('It is on the hub now, next to main. Nobody has to use it yet.');
          tip(
            'Ask the others to look at it. That is called a <b>pull request</b>. On GitHub you can press a button for it, or type: <code>gh pr create --title "Plan the camera" --body "Where it goes"</code>',
          );
          chip('gh pr create --title "', '" --body "');
        },
      ),
      task(
        'Open a pull request, with a title and a few words',
        'gh pr create --title "Plan the camera" --body "Where the camera goes, and the light"',
        'gh pr create',
        () => theHub().pulls?.some((p) => p.branch === 'camera'),
        () => {
          const pull = theHub().pulls!.find((p) => p.branch === 'camera')!;
          pull.comments.push(
            ['ida', 'Not in the ceiling lamp! It gets hot there. Put it on the bookshelf.'],
            ['bram', 'The rest is good. I will leave the light off.'],
          );
          say('A few minutes later your phone buzzes twice.');
          tip('Read what they said: <code>gh pr view</code>');
          chip('gh pr view');
        },
      ),
      task(
        'Read what the others said about it',
        'gh pr view',
        'gh pr view',
        (a) => ran(a, 'pr', 'view') && /bookshelf/.test(a.out),
        () => {
          say('Ida is right. A lamp is a bad place for a camera.');
          tip(
            'You do not need a new request. Change the file, commit, push, and the request <b>changes with it</b>.',
          );
          chip('nano plan.txt', 'git commit -am "Move the camera to the bookshelf"', 'git push');
        },
      ),
      { choice: 'ida' },
      task(
        'Change the plan: Camera: on the bookshelf',
        'nano plan.txt',
        [],
        (a) =>
          /^camera:.*(shelf|book)/im.test(file('plan.txt')) ||
          (a.saved && 'Ida wants it on the <b>bookshelf</b>.'),
        () => tip('Save it, and push again.'),
        { fill: CAMERA },
      ),
      task(
        'Save the change, and send it to the same branch',
        '',
        'git push',
        () =>
          /shelf|book/i.test(theHub().commits[theHub().branches.camera].files['plan.txt'] || ''),
        () => {
          const pull = theHub().pulls!.find((p) => p.branch === 'camera')!;
          pull.comments.push(['ida', 'Yes! Approved.']);
          pull.approved = true;
          ida('Yes! Approved.');
          say(
            'While you wait, there is another request. It is from Wren, and she wants <b>you</b> to look at it.',
          );
          const hub = theHub();
          theyPush(
            URL,
            'Wren',
            'Lock the coal door',
            (files) => ({
              ...files,
              'orders.txt':
                'Tonight\n\nLock the coal door behind room 4.\nTell nobody. Also not Bram.\n',
            }),
            'orders',
          );
          hub.pulls!.push({
            n: 2,
            title: 'Lock the coal door',
            body: 'Please look at this quickly.',
            branch: 'orders',
            author: 'Wren',
            state: 'OPEN',
            comments: [],
          });
          tip('See exactly what it would change: <code>gh pr diff 2</code>');
          chip('gh pr diff 2');
        },
        lines('git commit -am "Move the camera to the bookshelf"', 'git push'),
      ),
      task(
        "See what Wren's request (number 2) would change",
        'gh pr diff 2',
        'gh pr diff',
        (a) =>
          /coal door/.test(a.out) &&
          (/\+/.test(a.out) ||
            'That is the description. <code>gh pr diff 2</code> shows the change itself.'),
        () => {
          say(
            'A coal door. So there <b>is</b> a second door. And Wren wants to lock it, and not tell Bram.',
          );
          say('If the door is locked, nobody will come. You will never know who it was.');
          tip(
            'A review is not only yes or no. Say what should be different: <code>gh pr review 2 --request-changes --body "..."</code>. Or say yes: <code>--approve</code>',
          );
          chip('gh pr review 2 --request-changes --body "', 'gh pr review 2 --approve');
        },
      ),
      task(
        'Say what you think of it: approve it, or ask for changes',
        'gh pr review 2 --request-changes --body "Leave the door open, and tell Bram"',
        'gh pr review',
        (a) =>
          ran(a, 'pr', 'review')
            ? /\b2\b/.test(a.raw) || 'That was another one. Wren has number 2.'
            : false,
        () => {
          const asked = !theHub().pulls!.find((p) => p.n === 2)!.approved;
          if (asked) {
            state.trust++;
            wren('Hm. You are right. I leave it open, and I tell him myself.');
          } else
            wren(
              'Thank you. Ida says no, though. She says that you did not read it. We leave the door open.',
            );
          theHub().pulls!.find((p) => p.n === 2)!.state = 'CLOSED';
          tip('And your own? Ida said yes. Bring it into main: <code>gh pr merge 1 --merge</code>');
          chip('gh pr merge 1 --merge');
        },
      ),
      task(
        'Merge your own pull request (number 1)',
        'gh pr merge 1 --merge',
        'gh pr merge',
        () => theHub().pulls![0].state === 'MERGED',
        () => {
          say('It is in main now. On the <b>hub</b>. Your own main does not know it yet.');
          tip('Go back to main and get it.');
          chip('git switch main', 'git pull');
        },
      ),
      task(
        'Go back to main, and get the newest version',
        '',
        'git pull',
        () => repo().head === 'main' && 'plan.txt' in head()!.files,
        () => {
          tip(
            'The branch has done its work. Tidy up: <code>git branch -d camera</code>. The small d is careful: it only works if nothing gets lost.',
          );
          chip('git branch -d camera');
        },
        lines('git switch main', 'git pull'),
      ),
      task(
        'Take the branch camera away',
        'git branch -d camera',
        'git branch -d',
        () => !repo().branches.camera,
        () =>
          say(
            'Branch, commit, push, ask, change, merge, tidy up. People do this many times a day, all over the world.',
          ),
      ),
      { choice: 'end' },
    ],
    choices: {
      ida: {
        options: [
          [
            '"It was a stupid idea. Sorry."',
            () => {
              changeMeter(-2);
              ida('It was a <i>first</i> idea. That is what the request is for.');
            },
          ],
          [
            '"Good that you looked."',
            () => {
              state.trust++;
              ida('Next time you look at mine.');
            },
          ],
          [
            '"How do you know that it gets hot?"',
            () => {
              state.trust++;
              ida('I put a sandwich up there once. To warm it. Please do not write that down.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Wait in the dark, with the others', () => finish('wait')],
          ['Go home, and trust the camera', () => finish('home')],
          ['Leave an orange next to the painting', () => finish('orange')],
        ],
      },
    },
    endings: {
      wait: [
        'Four in the dark',
        'You sit in room 3, all four of you, behind a stone lion. Nobody speaks. At ten past two you hear something that is not the heating. It is somebody who hums.',
      ],
      home: [
        'Trust the camera',
        'At ten past two you wake up, and you know that something is happening. You do not know how you know it. On your phone there is one new picture. It is dark, and in the corner there is the end of a sleeve.',
      ],
      orange: [
        'A kind of invitation',
        'In the morning the orange is gone. In its place there is a small piece of paper, folded twice. It says, in very old handwriting: <b>thank you, it was sweet.</b>',
      ],
    },
    outro: () =>
      say('In the morning there are eight boats. And the camera has made two thousand files.'),
  },

  4: {
    name: 'Not for everyone',
    line: 'Pictures, logs, and a secret code that should never have been in the case. Some things do not belong in Git.',
    look: 'gallery',
    room: 'frames',
    teach: ['.gitignore', 'git rm --cached', 'git mv', 'git stash'],
    know: ['git status', 'git commit -am', 'git push'],
    computer: fourth,
    intro() {
      say(
        'The camera has worked all night. Its files are in your folder now, right between your notes.',
      );
      wren('Main is open today. We only tidy up. But look before you push.');
      tip('Look at the mess: <code>git status</code>');
      chip('git status');
    },
    steps: [
      task(
        'See what is new in your folder',
        'git status',
        [],
        (a) => ran(a, 'status') && /camera\.log/.test(a.out),
        () => {
          say(
            '<b>frames/</b> is full of pictures. <b>camera.log</b> changes every minute. And <b>.env</b> has the key of the camera in it.',
          );
          wren('Please do not send me two thousand dark pictures.');
          tip(
            'Make a list of what Git should leave alone. The file is called <code>.gitignore</code>. One name on every line, <code>*</code> means anything, and a folder ends with <code>/</code>.',
          );
          chip('nano .gitignore');
        },
      ),
      task(
        'Write .gitignore, so that Git leaves these alone: all .log files, the folder frames, and .env',
        'nano .gitignore',
        '.gitignore',
        (a) => {
          const hidden = ignores(state.root.d.home.d.you.d.museum);
          if (!now().includes('.gitignore')) return false;
          if (hidden('boats.txt') || hidden('night.txt'))
            return 'Now your notes are hidden too. Be more exact.';
          const still = (
            [
              ['camera.log', '*.log'],
              ['frames/0210.jpg', 'frames/'],
              ['.env', '.env'],
            ] as const
          ).find(([name]) => !hidden(name));
          if (still)
            return a.saved || a.ok
              ? `Git still sees ${still[0]}. A line for it: <code>${still[1]}</code>`
              : false;
          return (
            hidden('other.log') ||
            'That works for camera.log. With <code>*.log</code> it works for every log.'
          );
        },
        () => {
          say('You type <code>git status</code> in your head. Only one new file: the list itself.');
          tip('The list goes <b>into</b> the case, so that it works for everybody.');
          chip('git add .gitignore', 'git commit -m "Ignore what the camera makes"');
        },
        { fill: '*.log\nframes/\n.env' },
      ),
      task(
        'Save the list',
        '',
        '.gitignore',
        () => '.gitignore' in head()!.files,
        () => {
          say('Then you see another file, and your coffee goes cold.');
          say(
            '<b>codes.txt</b>. "Alarm of the museum: 4471." It is in the case, where anybody with a copy can read it.',
          );
          wren('I wanted to have it in one place.');
          tip(
            'It is on no list, and a list would not help: Git already <b>knows</b> this file. Make Git forget it, but keep it on your own computer: <code>git rm --cached codes.txt</code>',
          );
          chip('git rm --cached codes.txt');
        },
        lines('git add .gitignore', 'git commit -m "Ignore what the camera makes"'),
      ),
      task(
        'Make Git forget codes.txt, and keep the file itself',
        'git rm --cached codes.txt',
        'git rm --cached',
        () =>
          !('codes.txt' in repo().staged) &&
          (now().includes('codes.txt') ||
            'Git forgot it, but the file is gone too. Bring it back with <code>git restore --staged --worktree codes.txt</code>, and add <code>--cached</code> this time.'),
        () => {
          tip(
            'Put it on the list too, or it comes back with the next <code>git add .</code>. Then save.',
          );
          chip('echo codes.txt >> .gitignore', 'git commit -am "Take the codes out of the case"');
        },
      ),
      task(
        'Put codes.txt on the list, and save everything',
        '',
        '.gitignore',
        (a) =>
          (!('codes.txt' in head()!.files) && /codes\.txt|^\*\.txt/m.test(saved('.gitignore'))) ||
          (ran(a, 'commit') && !/codes/.test(saved('.gitignore'))
            ? 'Saved, but codes.txt is not on the list yet: <code>echo codes.txt &gt;&gt; .gitignore</code>, and commit again.'
            : false),
        () => {
          wren('Good. So now it is safe.');
          say('Is it? Git never forgets a commit. That is the whole idea of Git.');
          tip(
            'Look one commit back: <code>git show HEAD~1:codes.txt</code>. The part after the <code>:</code> is a file, as it was then.',
          );
          chip('git show HEAD~1:codes.txt');
        },
        lines('echo codes.txt >> .gitignore', 'git commit -am "Take the codes out of the case"'),
      ),
      task(
        'Try to read codes.txt in an older commit',
        'git show HEAD~1:codes.txt',
        [],
        (a) => a.name === 'git' && a.args[0] !== 'commit' && /4471/.test(a.out),
        () => {
          say('<b>4471.</b> There it is. Everybody with a copy can do what you just did.');
          tip(
            'A secret that was in Git once is <b>not a secret any more</b>. Do not try to hide it. <b>Change it.</b> In real life this is the first thing to do, and you do it at once.',
          );
        },
      ),
      { choice: 'code' },
      () => {
        const files = state.root.d.home.d.you.d.museum.d;
        files['plan.txt'].t += 'Second camera: in the co';
        say(
          'You make a new plan for tonight. You are in the middle of a word when the phone rings.',
        );
        ida(
          'The sign on the door! It says "closd". There is a school class in front of it, and they are <i>laughing</i>.',
        );
        tip(
          'Your half plan is not ready to be saved, and it is in the way. Put it in a drawer for a moment: <code>git stash</code>',
        );
        chip('git stash');
      },
      task(
        'Put your half plan away, without committing it',
        'git stash',
        'git stash',
        () => repo().stash.length > 0,
        () => {
          say('The folder is clean. It looks as if you had never begun.');
          chip('nano sign.txt', "sed -i 's/closd/closed/' sign.txt");
          tip('Now the sign: <code>nano sign.txt</code>');
        },
      ),
      task(
        'Repair the word closd in sign.txt, and save it',
        '',
        [],
        (a) =>
          /\bclosed\b/.test(saved('sign.txt')) ||
          (/\bclosed\b/.test(file('sign.txt')) && a.ok
            ? 'Repaired. Now <code>git commit -am "Repair the sign"</code>.'
            : false),
        () => {
          ida('Thank you. Now they are laughing about <i>me</i>.');
          tip('Get your plan out of the drawer: <code>git stash pop</code>');
          chip('git stash pop');
        },
        {
          ...lines("sed -i 's/closd/closed/' sign.txt", 'git commit -am "Repair the sign"'),
          fill: 'Room 4 is closed today.\nWe are sorry.',
        },
      ),
      task(
        'Get your half plan back',
        'git stash pop',
        'git stash',
        () => !repo().stash.length && /in the co/.test(file('plan.txt')),
        () => {
          say('"Second camera: in the co". You finish the word: <b>coal cellar</b>.');
          state.root.d.home.d.you.d.museum.d['plan.txt'].t += 'al cellar\n';
          tip(
            'One more thing. <b>night.txt</b> is about more than one night now. Give it a better name: <code>git mv night.txt nights.txt</code>',
          );
          chip('git mv night.txt nights.txt');
        },
      ),
      task(
        'Rename night.txt to nights.txt',
        'git mv night.txt nights.txt',
        'git mv',
        () =>
          'nights.txt' in repo().staged && !('night.txt' in repo().staged)
            ? true
            : now().includes('nights.txt')
              ? 'It has the new name, but Git sees a file that is gone and a file that is new. <code>git add -A</code> tells it.'
              : false,
        () => {
          tip('Save all of it, and push.');
          chip('git commit -am "Rename the notes, and plan the coal cellar"', 'git push');
        },
      ),
      task(
        'Save everything, and send it',
        '',
        'git push',
        () => pushed() && 'nights.txt' in head()!.files && !!/cellar/.test(saved('plan.txt')),
        () => say('No pictures, no logs, no keys. Only what the others need.'),
        lines('git commit -am "Rename the notes, and plan the coal cellar"', 'git push'),
      ),
      { choice: 'end' },
    ],
    choices: {
      code: {
        options: [
          [
            'Tell Wren kindly, and change the code together',
            () => {
              state.trust++;
              state.carry.kind = 1;
              wren(
                'Everybody does this once, you say? Hm. Then I have had mine. New code. I will not write it down.',
              );
            },
          ],
          [
            'Change the code yourself, and tell everybody afterwards',
            () => {
              changeMeter(-3);
              bram('The alarm just went off. In my ear. Was that you?');
            },
          ],
          [
            'Hope that nobody has seen it',
            () => {
              changeMeter(-12);
              say(
                'It takes four minutes. The alarm rings, stops, and a voice on the phone says: "Somebody just switched off our alarm. With the right code." You change the code, very fast.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Look at the pictures of last night', () => finish('hand')],
          ['Ask Ida about orange peel', () => finish('peel')],
          ['Go into the coal cellar', () => finish('cellar')],
        ],
      },
    },
    endings: {
      hand: [
        'Frame 0212',
        'One picture is not dark. There is a hand in it, close to the painting. It is a very old hand, with paint under the nails, and it holds the brush as if it had never held anything else.',
      ],
      peel: [
        'Orange peel',
        '"I found some," says Ida. "In the coal cellar. Every day in the same place, very tidy, in one long piece." She looks at you. "My teacher in school did that. She had to be the oldest person in the world. That was <i>twenty years</i> ago."',
      ],
      cellar: [
        'Behind the wall',
        'It is a small room with a chair, a lamp, and a table with eleven tins of paint. On the wall there is a list of names, in ink. Three have a line under them, from long ago. Five others are quite fresh.',
      ],
    },
    outro: () => say('That night, Ida goes into the cellar alone, with two oranges.'),
  },

  5: {
    name: 'The painter',
    line: 'Ida knows who it is, and why. Get everybody’s work together, write the report, and decide what happens to the boats.',
    look: 'gallery',
    room: 'nora',
    teach: ['git branch -a', 'git pull', 'gh pr create', 'gh pr merge'],
    redo: 'Decide something else about the boats',
    know: ['git switch', 'git merge', 'git push -u'],
    computer: fifth,
    intro() {
      say('Saturday. Nine boats. Ida has been up all night, and she looks happy.');
      ida(
        'I have written it all down. It is on a branch, on the hub. Read it. Read it before you do anything.',
      );
      tip(
        '<b>The last chapter has few hints.</b> You know all of this. Every way that works is a good way.',
      );
      chip('git fetch', 'git branch -a', 'git status');
    },
    steps: [
      task(
        'Get everything that is new from the hub, and list all branches',
        '',
        ['git branch -a', 'git fetch'],
        (a) =>
          ran(a, 'branch') &&
          (/origin\/nora/.test(a.out) ||
            (repo().tracking['origin/nora']
              ? 'It is here, but on the hub. <code>-a</code> shows those too.'
              : 'Nothing new. Ask the hub first: <code>git fetch</code>')),
        () => {
          say('<b>remotes/origin/nora</b>. That is new.');
          tip(
            'To read it, go there. If only the hub has the branch, <code>git switch</code> makes one for you.',
          );
          chip('git switch nora', 'cat letter.txt');
        },
        lines('git fetch', 'git branch -a'),
      ),
      task(
        "Read letter.txt on Ida's branch",
        '',
        [],
        (a) => /ninety-one/.test(a.out),
        () => {
          say('You read it twice. Then you go to room 4, and look at the harbour for a long time.');
          say(
            'It was never a painting with too many boats. For seventy years it was a painting with <b>too few</b>.',
          );
        },
        lines('git switch nora', 'cat letter.txt'),
      ),
      { choice: 'letter' },
      () => {
        wren(
          'I need a report. The director comes at ten. Main is still mine, so make your own branch.',
        );
        tip('Go to main, get the newest version, and start a branch called <b>report</b>.');
        chip('git switch main', 'git pull', 'git switch -c report');
      },
      task(
        'Start a branch called report, from the newest main',
        '',
        [],
        () => {
          const here = repo();
          if (here.head !== 'report') return false;
          return (
            'report.txt' in head()!.files ||
            'This branch began at an old main. Go back to main, <code>git pull</code>, and then: <code>git branch -d report</code>, and start it again.'
          );
        },
        () => {
          say('Wren has begun the report. "Who:" and "Why:", and nothing behind it.');
          chip('nano report.txt');
          tip('Write who it was, in your own words.');
        },
        lines('git switch main', 'git pull', 'git switch -c report'),
      ),
      task(
        'In report.txt, write behind Who: who it was. Save it in a commit',
        '',
        [],
        (a) =>
          (/^who:.*(nora|quill)/im.test(saved('report.txt')) && repo().head === 'report') ||
          (/^who:.*(nora|quill)/im.test(file('report.txt'))
            ? 'Good. Now commit it.'
            : a.saved
              ? 'Behind <b>Who:</b> there should be her name: Nora Quill.'
              : false),
        () => {
          ida('Wait, I wrote that too! And the letter. Take my branch into yours.');
          tip('Merge <b>nora</b> into your branch. There may be something to solve.');
          chip('git merge nora');
        },
        {
          ...lines('nano report.txt', 'git commit -am "Say who it was"'),
          fill: REPORT.replace('Who:', 'Who:  Nora Quill'),
        },
      ),
      task(
        "Bring Ida's branch into yours, and solve what does not fit. The report needs Who: and Why:",
        '',
        ['<<<<<<<'],
        (a) => {
          const text = file('report.txt');
          const all = !repo().doing && 'letter.txt' in head()!.files;
          if (all)
            return marks.test(text)
              ? 'It is saved, but the marks are still in it. Take them out, and commit again.'
              : (/^who:.*(nora|quill)/im.test(text) && /^why:\s*\S/im.test(text)) ||
                  'Something is missing. The report needs a line with <b>Who:</b> and one with <b>Why:</b>';
          if (!Object.keys(repo().conflicts).length)
            return repo().doing
              ? 'Solved. Finish it with <code>git commit --no-edit</code>.'
              : false;
          return marks.test(text)
            ? 'A conflict, as you thought. Open <code>report.txt</code>, choose, and take the marks out.'
            : 'Good. Now <code>git add report.txt</code>, and <code>git commit --no-edit</code>.';
        },
        () => {
          say('One report, from two people. It is short, and it is true.');
          chip(
            'git push -u origin report',
            'gh pr create --title "The report" --body "Who, and why"',
          );
          tip('Send it, and ask the others to look.');
        },
        {
          ...lines(
            'git merge nora --no-edit',
            'nano report.txt',
            'git add report.txt',
            'git commit --no-edit',
          ),
          fill: REPORT.replace('Who:', 'Who:  Nora Quill, 91, painter').replace(
            'Why:',
            'Why:  Each boat is one that came home after all.',
          ),
        },
      ),
      task(
        'Send your branch, and open a pull request for it',
        '',
        ['gh pr create', 'git push -u'],
        () => theHub().pulls?.some((p) => p.branch === 'report'),
        () => {
          const pull = theHub().pulls!.find((p) => p.branch === 'report')!;
          pull.comments.push(['bram', 'Patience, 1951. That was my grandfather. Approved.']);
          pull.approved = true;
          say('Nobody answers for a while. Then there is one comment. It is from Bram.');
          tip('Read it. Then merge the request, and bring your own main up to date.');
          chip('gh pr view', 'gh pr merge --merge');
        },
        lines(
          'git push -u origin report',
          'gh pr create --title "The report" --body "Who, and why"',
        ),
      ),
      task(
        'Read what Bram said',
        'gh pr view',
        'gh pr view',
        (a) => /grandfather/.test(a.out),
        () => {
          bram('A green one. She painted it green. How did she know?');
          nora('I asked, dear. People will tell you nearly everything, if you bring an orange.');
          say(
            'She is standing in the door of room 4. She is very small, and there is paint on her sleeve.',
          );
        },
      ),
      task(
        'Merge the request, and get the newest main on your own computer',
        '',
        ['gh pr merge', 'git pull'],
        (a) =>
          (repo().head === 'main' &&
            'letter.txt' in head()!.files &&
            messages(theHub()).length > 0 &&
            theHub().pulls![0].state === 'MERGED') ||
          (theHub().pulls![0].state === 'MERGED' && ran(a, 'pr', 'merge')
            ? 'It is in main, on the hub. Now go to your own main, and get it.'
            : false),
        () => {
          say(
            'It is done. Everything that four people found out is in one place, and every line has a name.',
          );
          chip('git branch');
          tip('Clean up behind you: the branches <b>report</b> and <b>nora</b> are finished.');
        },
        lines('gh pr merge --merge', 'git switch main', 'git pull'),
      ),
      task(
        'Take away the branches that you do not need any more. Only main should be left',
        '',
        'git branch -d',
        () => Object.keys(repo().branches).join() === 'main',
        () => {
          say(
            'Ten in the morning. The director of the museum stands in front of the painting with a clean cloth in her hand.',
          );
          nora('I should have asked. I know. At my age you think that there is no time to ask.');
          wren('She looks at you. They all look at you.');
        },
        lines('git branch -d report', 'git branch -d nora'),
      ),
      { choice: 'end' },
    ],
    choices: {
      letter: {
        options: [
          [
            'Go and get Bram',
            () => {
              state.trust++;
              bram('Six others are fresh, you say. Six that came home. I need to sit down.');
            },
          ],
          [
            'Peel an orange, and think',
            () => {
              say('You try to do it in one long piece. It is much harder than it looks.');
            },
          ],
          [
            'Look in the old lists yourself',
            () => {
              changeMeter(-5);
              say(
                'You find a name that she has not found yet. <b>Heron, 1951.</b> It came into a harbour in the north, four years late, with everybody on it.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            '"The boats stay. She paints by day now, and we look at it together."',
            () => finish('stay'),
          ],
          [
            '"Hang the old picture next to it. Three boats, and all of them."',
            () => finish('both'),
          ],
          ['"It is her painting. She decides."', () => finish('hers')],
        ],
      },
    },
    endings: {
      stay: [
        'By day',
        'The director puts the cloth away. From now on there is a chair in room 4, and a good lamp, and every Friday Nora Quill says: "I would like to add a boat." Four people look at the old lists, and say what they think. Then she paints. Nobody has ever said no.',
      ],
      both: [
        'Before, and after',
        'You print a photo of the painting from the year 1950, and hang it on the left. Three boats. On the right the harbour gets fuller every week. People stand in the middle, look from one to the other, and get very quiet.',
      ],
      hers: [
        'The last boat',
        'She thinks about it. Then she takes the smallest brush, and paints one more, far out, almost at the edge. "That one has not come home yet," she says. "But I leave some room for it."',
      ],
    },
    outro: () =>
      say(
        '<b>The end.</b> You cloned, pushed, pulled, solved conflicts, asked, answered and merged. This is how nearly every program in the world is made: by people who are not in the same room.',
      ),
  },
};
