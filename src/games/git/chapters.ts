/**
 * One Night, Twice: the story.
 *
 * `past` builds the history a chapter starts with. Files on the desk are plain text.
 */
import type { Snapshot } from '../../engine/git/compare';
import { addCommit, findCommit, newRepo, type Repo } from '../../engine/git/small';
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';

const wren = speaker('WREN');
const recorder = speaker('RECORDER', 140);

export const glossary: Record<string, string> = {
  'git init': 'starts recording this folder',
  'git status': 'shows what changed and what is ready to save',
  'git add': 'chooses what goes into the next save',
  'git commit': 'saves a moment, with a note about it',
  'git diff': 'shows exactly which lines changed',
  'git log --oneline': 'lists every saved moment, newest first',
  'git show': 'opens one saved moment',
  'git restore': 'brings a file back to how it was saved',
  'git branch': 'lists the timelines',
  'git switch -c': 'starts a new timeline and moves to it',
  'git switch': 'moves to another timeline',
  'git merge': 'brings another timeline into this one',
  conflict: 'when two timelines changed the same line, and you must choose',
  'git revert': 'undoes one saved moment by adding its opposite',
};

/** Changes files as if the night itself did it. */
const edit = (files: Snapshot) => state.desk.write({ ...state.desk.read(), ...files });
const lastCommit = (repo: Repo = state.repo) =>
  repo?.branches[repo.head] ? findCommit(repo) : null;
/** True when the player's last command saved something new. */
const justSaved = (attempt: any) =>
  attempt.ok && attempt.name === 'git' && attempt.args[0] === 'commit';
const ran = (attempt: any, ...words: string[]) =>
  attempt.ok && attempt.name === 'git' && words.every((word, i) => attempt.args[i] === word);

/** Builds a history from a list of [message, changed files]. */
function past(steps: [string, Snapshot][]) {
  const repo = newRepo();
  let files: Snapshot = {};
  for (const [message, changes] of steps) {
    files = { ...files, ...changes };
    addCommit(repo, message, files, repo.branches[repo.head] ? [repo.branches[repo.head]] : []);
  }
  repo.staged = { ...files };
  return repo;
}

const ARRIVED = `11:52 p.m. The tower clock has stopped.
Osric Thane, the keeper, is missing.
A cup of tea on the desk. Still warm.`;
const LETTER = `Dear Ida,
Wind the clock on Sundays. Feed the cat.
I will be gone by midnight. Do not look for me.
Osric`;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Save the moment',
    line: 'A clock has stopped and its keeper is gone. Learn to save a moment before the night changes it.',
    look: 'noir',
    teach: ['git init', 'git status', 'git add', 'git commit', 'git diff'],
    know: ['ls', 'cat'],
    files: { 'notes.txt': ARRIVED },
    intro() {
      say(
        'You climb two hundred steps to the top of the clock tower. The clock stopped at 11:52. The keeper is not here.',
        'You are a detective, so you write down what you see, in a file called <b>notes.txt</b>.',
      );
      wren(
        'Detective? Constable Wren, down in the street. There is a machine up there. The keeper called it the Recorder. He said it could keep a night from getting away.',
      );
      say('It is a brass box with a keyboard. You blow off the dust.');
      tip(
        'The Recorder uses <b>Git</b>. Git saves moments of a folder so you can always go back to them. Wake it up with <code>git init</code>.',
      );
      chip('git init');
      state.seen.push('notes.txt');
    },
    steps: [
      {
        goal: 'Wake the Recorder',
        hint: 'git init',
        learn: 'git init',
        check: (a) => ran(a, 'init'),
        onPass() {
          recorder('RECORDING THIS FOLDER. NOTHING SAVED YET.');
          tip(
            'It is watching, but it saves nothing until you ask. See what it sees: <code>git status</code>',
          );
          chip('git status');
        },
      },
      {
        goal: 'See what the Recorder can see',
        hint: 'git status',
        learn: 'git status',
        check: (a) => ran(a, 'status'),
        onPass() {
          say('<b>Untracked</b> means "I can see this file, but nobody has told me to keep it."');
          tip(
            'Saving takes two steps. First choose what goes in the picture: <code>git add notes.txt</code>',
          );
          chip('git add');
        },
      },
      {
        goal: 'Choose notes.txt for the next save',
        hint: 'git add notes.txt',
        learn: 'git add',
        check: () => 'notes.txt' in state.repo.staged,
        onPass() {
          say(
            'Nothing seems to happen, but look at the picture: the file has moved to "ready to save".',
          );
          tip(
            'Now take the picture and write a note on the back: <code>git commit -m "Arrive at the tower"</code>. Use any note you like.',
          );
          chip('git commit -m "');
        },
      },
      {
        goal: 'Save this moment with a short note',
        hint: 'git commit -m "Arrive at the tower"',
        learn: 'git commit',
        check: justSaved,
        onPass() {
          recorder(`SAVED. I WILL REMEMBER THIS AS ${lastCommit()!.id.toUpperCase()}.`);
          say(
            'Every saved moment gets a short code like that. You look at the tea again. A thread of steam is still coming off it.',
          );
        },
      },
      { choice: 'tea' },
      () => {
        edit({
          'notes.txt': ARRIVED.replace(
            'A cup of tea on the desk. Still warm.',
            'There is nothing on the desk.',
          ),
        });
        say(
          'The lamp flickers. When it steadies, the desk is empty.',
          'You look down at your notes, in your own handwriting. They do not mention a cup.',
        );
        tip(
          'Something changed after you saved. <code>git diff</code> shows exactly what: lines with <code>-</code> are gone, lines with <code>+</code> are new.',
        );
        chip('git diff');
      },
      {
        goal: 'Find out what changed in your notes',
        hint: 'git diff',
        learn: 'git diff',
        check: (a) => ran(a, 'diff') && /nothing on the desk/.test(a.text),
        onPass() {
          say(
            'There it is, in red and black. The line about the tea was there. The Recorder remembers it, even if the paper does not.',
          );
          wren('You sound strange. Is everything all right?');
          tip(
            'Save this moment too, so you have proof of both. It is the same two steps: <code>git add notes.txt</code>, then <code>git commit</code> with a note.',
          );
        },
      },
      {
        goal: 'Save this second moment as well',
        hint: 'git commit -m "The cup is gone"',
        hintText: () =>
          state.repo.staged['notes.txt'] === state.desk.read()['notes.txt']
            ? 'Now save it: <code>git commit -m "The cup is gone"</code>'
            : 'Choose the file first: <code>git add notes.txt</code>',
        learn: 'git commit',
        check: (a) => justSaved(a) && /nothing on the desk/.test(lastCommit()!.files['notes.txt']),
        onPass: () =>
          say(
            'Two moments, minutes apart, and they disagree. You have worked with witnesses like that.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      tea: {
        options: [
          [
            'Taste it',
            () => {
              changeMeter(-4);
              say('Two sugars and far too much milk. It is exactly how you take it.');
            },
          ],
          [
            'Leave it. It is evidence.',
            () => {
              state.trust++;
              say('You put a saucer over it to keep it warm. You are not sure why.');
            },
          ],
          [
            'Ask Wren who was here',
            () => {
              state.trust++;
              wren('Nobody has gone up since the clock stopped. Only you.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Tell Wren that the night is changing',
            () => {
              state.trust++;
              state.carry.told = 1;
              finish('told');
            },
          ],
          ['Say nothing, and keep recording', () => finish('quiet')],
          [
            'Blame the light, and look again',
            () => {
              changeMeter(-5);
              finish('doubt');
            },
          ],
        ],
      },
    },
    endings: {
      told: [
        'Constable Wren',
        'A long breath on the line. "My gran wound that clock for thirty years," says Wren. "She used to say it did not keep time. It kept nights." She does not sound as if she is joking.',
      ],
      quiet: [
        'Your own business',
        'You say everything is fine. Behind you, the Recorder ticks once, by itself, as if it is making a note of that too.',
      ],
      doubt: [
        'Trick of the light',
        'You check the lamp, the desk and the window. When you come back to the Recorder, there is a ring on the wood beside it. It is wet, and the size of a teacup.',
      ],
    },
    outro() {
      say(
        'You are about to close the Recorder when you see its counter. It says <b>4 moments saved</b>.',
      );
      say('You have saved two.');
    },
  },

  2: {
    name: 'Look back',
    line: 'The Recorder holds moments you never saved. Read them, and bring back what the night has rewritten.',
    look: 'noir',
    teach: ['git log --oneline', 'git show', 'git diff', 'git restore'],
    know: ['ls', 'cat', 'git status'],
    past: () =>
      past([
        [
          'Do not drink the tea',
          { 'warning.txt': 'If you are reading this, it is happening again.' },
        ],
        [
          'Ida did not do it',
          {
            'ida.txt':
              "Ida Marsh, the apprentice, was at her sister's all evening.\nI checked. I will want to check again. Do not waste the time.",
          },
        ],
        ['Arrive at the tower', { 'notes.txt': ARRIVED, 'letter.txt': LETTER }],
        [
          'The cup is gone',
          {
            'notes.txt': ARRIVED.replace(
              'A cup of tea on the desk. Still warm.',
              'There is nothing on the desk.',
            ),
          },
        ],
      ]),
    intro() {
      if (state.carry.told)
        wren('I looked it up. My gran kept a diary. She wrote the same Tuesday four times.');
      else say('You sit down in front of the Recorder and stretch your fingers.');
      say('Four moments. Two of them are yours. You want to see the others.');
      tip('<code>git log --oneline</code> lists every saved moment, with the newest at the top.');
      chip('git log --oneline');
    },
    steps: [
      {
        goal: 'List every saved moment',
        hint: 'git log --oneline',
        learn: 'git log --oneline',
        check: (a) => ran(a, 'log'),
        onPass() {
          say(
            'Read it from the bottom up. "Do not drink the tea." "Ida did not do it." Both were saved before you climbed the stairs.',
          );
          tip(
            'Open one with <code>git show</code> and its short code. The first few letters are enough.',
          );
          chip('git show');
        },
      },
      {
        goal: 'Open the moment called "Ida did not do it"',
        hint: '',
        hintText: () =>
          `Each line starts with its code. Type <code>git show ${findCommit(state.repo, 'HEAD~2').id}</code>`,
        learn: 'git show',
        check: (a) =>
          ran(a, 'show')
            ? /Ida Marsh/.test(a.text) ||
              'That is a different moment. Find the code next to "Ida did not do it".'
            : false,
        onPass() {
          say(
            'You read the last line twice. Then you read the line above the message. It says who saved it.',
          );
          output('Author: you');
        },
      },
      { choice: 'author' },
      () => {
        edit({
          'letter.txt': LETTER.replace(
            'I will be gone by midnight. Do not look for me.',
            'I am at the bridge. Please hurry.',
          ),
        });
        say(
          'There is a letter on the desk from Osric to his apprentice. You saved a copy when you arrived.',
          'You pick it up, and it feels wrong. Paper should not feel warm.',
        );
        tip('Has the letter changed since you saved it? <code>git diff</code> will tell you.');
      },
      {
        goal: 'Check whether the letter has changed',
        hint: 'git diff',
        learn: 'git diff',
        check: (a) => ran(a, 'diff') && /bridge/.test(a.text),
        onPass() {
          say(
            'It used to say "Do not look for me." Now it says "Please hurry."',
            'One of these is what Osric wrote. The other is what somebody wants you to read.',
          );
          tip(
            '<code>git restore</code> puts a file back the way you saved it: <code>git restore letter.txt</code>',
          );
          chip('git restore');
        },
      },
      {
        goal: 'Bring back the letter as you saved it',
        hint: 'git restore letter.txt',
        learn: 'git restore',
        check: () => state.desk.read()['letter.txt'] === LETTER,
        onPass() {
          say('The ink runs, and settles. <i>Do not look for me.</i>');
          say('So somebody is trying to get you to the bridge. And Osric did not want you to go.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      author: {
        options: [
          [
            '"I have never been here before."',
            () => {
              say('The Recorder ticks. It has a very patient tick.');
            },
          ],
          [
            '"How many times have I done this?"',
            () => {
              state.trust++;
              recorder('I ONLY KEEP WHAT YOU SAVE. YOU DO NOT ALWAYS SAVE.');
            },
          ],
          [
            'Look in your own coat pockets',
            () => {
              state.trust++;
              changeMeter(3);
              say('A tram ticket, a pencil, and a sugar cube wrapped in paper from this desk.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Go to the bridge anyway',
            () => {
              changeMeter(-6);
              finish('bridge');
            },
          ],
          [
            'Trust Osric and stay in the tower',
            () => {
              state.trust++;
              finish('stay');
            },
          ],
          [
            'Ask Wren to check on Ida',
            () => {
              state.trust++;
              state.carry.ida = 1;
              finish('ida');
            },
          ],
        ],
      },
    },
    endings: {
      bridge: [
        'The bridge',
        'There is nobody there. Only a lamp, a railing and two sets of wet footprints that begin in the middle of the road. You climb all two hundred steps again.',
      ],
      stay: [
        'The warm chair',
        "You sit in the keeper's chair and watch the street. At 11:52 by your own watch, two people leave the tower by two different doors. The clock above you does not move.",
      ],
      ida: [
        "At her sister's",
        '"Ida is home," says Wren. "She has been there all evening, just like your note said." A pause. "She asked me to say hello to you. She said she liked talking to you last time."',
      ],
    },
    outro() {
      say(
        'From the window you see them both: <b>Ida Marsh</b>, the apprentice, going left. <b>Mr. Calloway</b>, the banker, going right.',
      );
      say('You can only follow one of them. Unless the Recorder can split the night in two.');
    },
  },

  3: {
    name: 'Two timelines',
    line: 'Two suspects leave by two doors at the same moment. Follow them both.',
    look: 'noir',
    teach: ['git branch', 'git switch -c', 'git switch', 'git commit'],
    know: ['ls', 'cat', 'git status', 'git add .', 'git commit -m "'],
    past: () =>
      past([
        ['Arrive at the tower', { 'notes.txt': ARRIVED }],
        ['Two people leave the tower', { 'midnight.txt': 'Midnight: nobody was on the bridge.' }],
      ]),
    intro() {
      say('Two doors, two suspects and one detective. The Recorder hums.');
      recorder('A MOMENT CAN HAVE MORE THAN ONE FUTURE. EACH FUTURE HAS A NAME.');
      tip(
        'Git calls a timeline a <b>branch</b>. See which ones exist: <code>git branch</code>. The star shows where you are.',
      );
      chip('git branch');
    },
    steps: [
      {
        goal: 'See which timelines exist',
        hint: 'git branch',
        learn: 'git branch',
        check: (a) => ran(a, 'branch') && a.args.length === 1,
        onPass() {
          say('Only one so far, called <b>main</b>. That is the ordinary night.');
          tip(
            'Make a new timeline and step into it: <code>git switch -c follow-ida</code>. The <code>-c</code> means "create".',
          );
          chip('git switch -c');
        },
      },
      {
        goal: 'Start a timeline called follow-ida',
        hint: 'git switch -c follow-ida',
        learn: 'git switch -c',
        check: () => state.repo.head === 'follow-ida',
        onPass() {
          edit({ 'midnight.txt': 'Midnight: Ida saw Calloway on the bridge with the keeper.' });
          say(
            'You take the left-hand door. Ida walks fast, with her collar up. She stops where she can see the bridge, and so do you.',
            'She turns round. She is not surprised to see you. "Calloway is with him," she says. "Calloway has been following him for weeks."',
          );
          tip(
            'Your notes have changed. Save them on this timeline: <code>git add .</code>, then <code>git commit</code> with a note. The dot means "everything here".',
          );
        },
      },
      {
        goal: 'Save what Ida told you',
        hint: 'git commit -m "Ida blames Calloway"',
        hintText: () =>
          state.repo.staged['midnight.txt'].includes('Ida saw')
            ? 'Now save it: <code>git commit -m "Ida blames Calloway"</code>'
            : 'Choose everything first: <code>git add .</code>',
        learn: 'git add',
        check: (a) => justSaved(a) && lastCommit()!.files['midnight.txt'].includes('Ida saw'),
        onPass() {
          say('Saved. Now go back to the moment when both of them left the tower.');
          tip('<code>git switch main</code> takes you back to the ordinary night.');
          chip('git switch');
        },
      },
      {
        goal: 'Go back to main',
        hint: 'git switch main',
        learn: 'git switch',
        check: () => state.repo.head === 'main',
        onPass() {
          say(
            'The street folds up like a map. You are at the window again, and your shoes are dry. Below you, two people are leaving by two doors.',
          );
          tip(
            'Look at <code>midnight.txt</code> if you like. On this timeline, Ida never told you anything.',
          );
        },
      },
      { choice: 'window' },
      {
        goal: 'Start a timeline called follow-calloway',
        hint: 'git switch -c follow-calloway',
        learn: 'git switch -c',
        check: () => state.repo.head === 'follow-calloway',
        onPass() {
          edit({ 'midnight.txt': 'Midnight: Calloway saw Ida on the bridge with the keeper.' });
          say(
            'You take the right-hand door. Mr. Calloway has polished shoes and is not used to running in them.',
            '"The girl!" he says, when you catch him. "Ida! She was on the bridge with the old man, plain as day. She had hold of his arm!"',
          );
          tip('Save this one as well: <code>git add .</code>, then <code>git commit</code>.');
        },
      },
      {
        goal: 'Save what Calloway told you',
        hint: 'git commit -m "Calloway blames Ida"',
        hintText: () =>
          state.repo.staged['midnight.txt'].includes('Calloway saw')
            ? 'Now save it: <code>git commit -m "Calloway blames Ida"</code>'
            : 'Choose everything first: <code>git add .</code>',
        check: (a) => justSaved(a) && lastCommit()!.files['midnight.txt'].includes('Calloway saw'),
        onPass: () =>
          say(
            'Look at the picture beside you. The night splits in two, and in each half, somebody else was on the bridge.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      window: {
        options: [
          [
            'Wave at Ida from the window',
            () => {
              state.trust++;
              say('She waves back before she looks up.');
            },
          ],
          [
            'Write your name in the dust on the sill',
            () => {
              say('You bend down to write it. It is already there. Twice.');
            },
          ],
          [
            'Hurry. Calloway is getting away.',
            () => {
              changeMeter(3);
              say('You are already on the stairs.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Believe Ida',
            () => {
              state.carry.believe = 'ida';
              finish('ida');
            },
          ],
          [
            'Believe Calloway',
            () => {
              state.carry.believe = 'calloway';
              finish('calloway');
            },
          ],
          [
            'Believe neither of them',
            () => {
              state.trust++;
              state.carry.believe = 'neither';
              finish('neither');
            },
          ],
        ],
      },
    },
    endings: {
      ida: [
        'The apprentice',
        'Ida has oil under her nails and she cried when she said his name. That is not evidence. You know that. You write it down anyway.',
      ],
      calloway: [
        'The banker',
        'Calloway has a card, a watch and an answer for everything. The watch says 11:52. He does not seem to have noticed.',
      ],
      neither: [
        'Two liars',
        'They each saw the other one, so they were both close enough to see. That puts two people at the bridge, and two people who left themselves out of the story.',
      ],
    },
    outro() {
      wren(
        'Detective, you cannot take two nights to a judge. You will have to make them into one.',
      );
    },
  },

  4: {
    name: 'When they disagree',
    line: 'Bring both timelines together. They tell different stories about the same minute, and you have to decide what to write.',
    look: 'noir',
    teach: ['git merge', 'conflict', 'git add', 'git commit'],
    know: ['ls', 'cat', 'git status', 'git branch', 'git add', 'git commit -m "'],
    past() {
      const repo = past([
        ['Arrive at the tower', { 'notes.txt': ARRIVED }],
        ['Two people leave the tower', { 'midnight.txt': 'Midnight: nobody was on the bridge.' }],
      ]);
      const main = findCommit(repo);
      const fork = (name: string, message: string, text: string) => {
        repo.branches[name] = main.id;
        repo.head = name;
        addCommit(repo, message, { ...main.files, 'midnight.txt': text }, [main.id]);
        repo.head = 'main';
      };
      fork(
        'follow-ida',
        'Ida blames Calloway',
        'Midnight: Ida saw Calloway on the bridge with the keeper.',
      );
      fork(
        'follow-calloway',
        'Calloway blames Ida',
        'Midnight: Calloway saw Ida on the bridge with the keeper.',
      );
      return repo;
    },
    intro() {
      say('You are back on <b>main</b>, the ordinary night, where nobody has told you anything.');
      recorder('TWO FUTURES ARE WAITING. BRING THEM HOME ONE AT A TIME.');
      tip(
        '<code>git merge</code> brings another timeline into the one you are on. Start with <code>git merge follow-ida</code>.',
      );
      chip('git merge', 'follow-ida', 'follow-calloway');
    },
    steps: [
      {
        goal: 'Bring follow-ida into main',
        hint: 'git merge follow-ida',
        learn: 'git merge',
        check: (a) =>
          ran(a, 'merge', 'follow-ida') ||
          (ran(a, 'merge', 'follow-calloway')
            ? 'That works too, but this story goes one step at a time. Bring in follow-ida as well.'
            : false),
        onPass() {
          say(
            'Easy. Nothing had happened on main since the night split, so Git simply moved it forward. Now it knows what Ida said.',
          );
          tip('Now the other one: <code>git merge follow-calloway</code>');
        },
      },
      {
        goal: 'Bring in follow-calloway as well',
        hint: 'git merge follow-calloway',
        learn: 'conflict',
        check: () => !!state.repo.merging,
        onPass() {
          recorder('CONFLICT. THE SAME LINE CANNOT SAY TWO THINGS.');
          say('Every clock in the tower starts to tick at once, and none of them together.');
          tip(
            'Do not worry. A conflict is only a question: both timelines changed the same line, and Git will not guess. Look at it: <code>cat midnight.txt</code>',
          );
          state.seen.push('midnight.txt');
        },
      },
      {
        goal: 'Look at the line they disagree about',
        hint: 'cat midnight.txt',
        check: (a) => a.ok && a.text.includes('<<<<<<<'),
        onPass() {
          say(
            "Between <b>&lt;&lt;&lt;&lt;</b> and <b>====</b> is what main says now: Ida's story. Between <b>====</b> and <b>&gt;&gt;&gt;&gt;</b> is Calloway's.",
          );
          wren('So who is lying?');
        },
      },
      { choice: 'who' },
      () => {
        tip(
          'You decide what the line should say. Write over the whole file with your own version: <code>echo "Midnight: they were both on the bridge." > midnight.txt</code>',
        );
        chip('echo "Midnight: ');
      },
      {
        goal: 'Write what really happened in midnight.txt',
        hint: 'echo "Midnight: they were both on the bridge." > midnight.txt',
        check: () => {
          const text = state.desk.read()['midnight.txt'] || '';
          return !/<<<<<<<|=======|>>>>>>>/.test(text) && text.trim().length > 0;
        },
        onPass() {
          say(
            'The arrows and equals signs are gone. In their place is one line, in your own words.',
          );
          tip('Tell Git that you have sorted it out: <code>git add midnight.txt</code>');
        },
      },
      {
        goal: 'Tell Git the conflict is settled',
        hint: 'git add midnight.txt',
        learn: 'git add',
        check: () => state.repo.merging && !state.repo.merging.conflicts.length,
        onPass: () =>
          tip('Now save it, like any other moment: <code>git commit -m "One night again"</code>'),
      },
      {
        goal: 'Save the finished merge',
        hint: 'git commit -m "One night again"',
        learn: 'git commit',
        check: (a) => justSaved(a) && !state.repo.merging,
        onPass() {
          state.carry.midnight = state.desk.read()['midnight.txt'].slice(0, 80);
          say(
            'The two lines in the picture run together again. All at once, the clocks agree. It is still 11:52.',
          );
        },
      },
      { choice: 'end' },
    ],
    choices: {
      who: {
        options: [
          [
            '"Calloway. He has something to hide."',
            () => wren('Everyone has something to hide. Can you prove what it is?'),
          ],
          [
            '"Ida. She knew me."',
            () => {
              changeMeter(-3);
              wren('Knowing you is not a crime. I hope.');
            },
          ],
          [
            '"Both. They were both there."',
            () => {
              state.trust++;
              wren(
                'Then they saw each other, and each of them left out half of it. I like that. That sounds like people.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Bring Ida and Calloway into the same room',
            () => {
              state.trust++;
              finish('room');
            },
          ],
          [
            'Go to the bridge, now that you know where to stand',
            () => {
              state.carry.stood = 1;
              finish('stand');
            },
          ],
          [
            'Ask the Recorder what it is not telling you',
            () => {
              state.trust++;
              finish('ask');
            },
          ],
        ],
      },
    },
    endings: {
      room: [
        'The same room',
        'They sit at opposite ends of a bench and will not look at each other. "I was holding his arm," says Ida finally, "because he was cold." "I was following him," says Calloway, "because he owed me money." Then they both look at you. "You were there too," says Ida.',
      ],
      stand: [
        'Where they stood',
        'You stand where Ida stood, and then where Calloway stood. From both places you can see the middle of the bridge. And there, in the wet, is a third set of prints. You put your foot in one. It fits.',
      ],
      ask: [
        'A straight answer',
        '"THERE WERE THREE PEOPLE ON THE BRIDGE," says the Recorder. "I HAVE TWO OF THEIR NAMES." It ticks for a while. "THE THIRD ONE ASKED ME TO FORGET."',
      ],
    },
    outro: () =>
      say(
        'You open the log one more time, and look for a moment that somebody wanted you to miss.',
      ),
  },

  5: {
    name: 'Undo',
    line: 'Someone tidied up the evidence. Find the moment it happened, take it back, and choose which night becomes real.',
    look: 'noir',
    teach: ['git log --oneline', 'git show', 'git revert', 'git switch'],
    redo: 'Choose a different night',
    know: ['ls', 'cat', 'git status', 'git log --oneline', 'git show'],
    past() {
      const repo = past([
        ['Arrive at the tower', { 'notes.txt': ARRIVED }],
        [
          'Measure the footprints',
          {
            'evidence.txt':
              'Three sets of footprints on the bridge.\nIda: size 5. Calloway: size 9.\nThe third set matches my own shoes.\nOsric left on the 11:58 tram. He was smiling.',
          },
        ],
        [
          'Tidy up the notes',
          {
            'evidence.txt':
              'Three sets of footprints on the bridge.\nIda: size 5. Calloway: size 9.',
          },
        ],
        [
          'One night again',
          { 'midnight.txt': state.carry.midnight || 'Midnight: they were both on the bridge.' },
        ],
      ]);
      return repo;
    },
    intro() {
      say('It has been 11:52 for a very long time.');
      wren('My gran had a rule. If the night will not end, somebody up there does not want it to.');
      tip(
        'Start with the log: <code>git log --oneline</code>. One of these moments is not like the others.',
      );
    },
    steps: [
      {
        goal: 'Look through the saved moments',
        hint: 'git log --oneline',
        learn: 'git log --oneline',
        check: (a) => ran(a, 'log'),
        onPass: () =>
          say(
            '"Tidy up the notes." You have been a detective for eleven years. You have never tidied up anything.',
          ),
      },
      {
        goal: 'Open the moment called "Tidy up the notes"',
        hint: '',
        hintText: () => `Type <code>git show ${findCommit(state.repo, 'HEAD~1').id}</code>`,
        learn: 'git show',
        check: (a) =>
          ran(a, 'show')
            ? (/smiling/.test(a.text) && a.text.includes('\n-')) ||
              'Not that one. Look for the code next to "Tidy up the notes".'
            : false,
        onPass: () =>
          say(
            'Two lines with a minus in front. Two lines that somebody took out. It says who did it, at the top. You already know what it says.',
          ),
      },
      { choice: 'why' },
      () => {
        tip(
          'You cannot rub out a saved moment, but you can add its opposite. <code>git revert</code> and the short code will undo exactly what "Tidy up the notes" did, and nothing else.',
        );
        chip('git revert');
      },
      {
        goal: 'Undo "Tidy up the notes"',
        hint: '',
        hintText: () =>
          `Type <code>git revert ${Object.values((state.repo as Repo).commits).find((c) => c.message === 'Tidy up the notes')!.id}</code>`,
        learn: 'git revert',
        check: (a) =>
          state.desk.read()['evidence.txt'].includes('smiling')
            ? true
            : ran(a, 'revert')
              ? 'That undid something else. Undo that one too with <code>git revert HEAD</code>, then try the code next to "Tidy up the notes".'
              : false,
        onPass() {
          const repo: Repo = state.repo;
          for (const name of ['truth', 'silence', 'again'])
            repo.branches[name] = repo.branches[repo.head];
          say(
            'The missing lines come back, and you remember.',
            'Osric at the bridge with one suitcase. Ida holding his arm. Calloway shouting about money. And you, putting an old man on the last tram, because he had asked you to, and because he was so happy to be going.',
            'You stopped the clock yourself, so that nobody could say when he left.',
          );
          recorder('YOU ASKED ME TO FORGET. I FORGOT. YOU CAME BACK UP THE STAIRS.');
          say('Three new timelines have appeared.');
          output(
            'truth     write it all down and let the clock run\nsilence   let the case go cold and keep his secret\nagain     climb the stairs once more',
          );
          tip(
            'Choose the night that becomes real: <code>git switch truth</code>, <code>git switch silence</code> or <code>git switch again</code>',
          );
          chip('git switch', 'truth', 'silence', 'again');
        },
      },
      {
        goal: 'Switch to the night you choose',
        hint: 'git switch truth',
        learn: 'git switch',
        check: () => state.repo.head !== 'main',
        onPass: () =>
          finish(['truth', 'silence', 'again'].includes(state.repo.head) ? state.repo.head : 'own'),
      },
    ],
    choices: {
      why: {
        options: [
          ['"I would never do that."', () => recorder('YOU HAVE SAID THAT FOUR TIMES.')],
          [
            '"I must have had a reason."',
            () => {
              state.trust++;
              recorder('YOU DID. IT WAS A KIND ONE.');
            },
          ],
          [
            'Tell Wren everything',
            () => {
              state.trust++;
              wren('Right. I am coming up. Do not touch anything. Do not <i>save</i> anything.');
            },
          ],
        ],
      },
    },
    endings: {
      truth: [
        'The clock runs',
        'You write down all of it: the bridge, the tram, the smile. Above you, something heavy lets go. The clock strikes twelve, and it is the loudest sound you have ever heard. Wren reads your notes twice. "Nobody is hurt," she says. "Nothing is stolen. I do not think there is a crime here." She closes the book. "But I am glad you wrote it down."',
      ],
      silence: [
        'A cold case',
        "You close the folder. The clock starts, a little slow. In the spring a postcard comes, with no name on it and a picture of the sea. You put it in the Recorder's drawer, and you do not save it.",
      ],
      again: [
        'One night, twice',
        'You go down two hundred steps. At the bottom you turn up your collar, forget, and look up. The clock has stopped at 11:52. On the desk, somebody has made you a cup of tea.',
      ],
      own: [
        'A night of your own',
        'You make a timeline that nobody offered you. The Recorder ticks, thinks, and ticks again. "NEW," it says. You have never heard it sound pleased before. The clock starts to run.',
      ],
    },
    outro: () =>
      say(
        '<b>The end.</b> You started by saving one file. You just split a night in two, put it back together, and undid the one thing that was wrong with it.',
      ),
  },
};
