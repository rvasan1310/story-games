/** The Missing Hour: part 3 of the Git story, and the end of it. */
import { addTo, checkOut, parentsOf, type Commit, type Place } from '../../engine/git';
import { find, head, isIn, messages, ran, repo, theHub } from '../../engine/git/game';
import { inside, lines, names, task, tryScript } from '../../engine/bash/task';
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import {
  fifth,
  first,
  fourth,
  gears,
  GIVE,
  HOUR,
  LAMP,
  MOON,
  second,
  SPRING,
  third,
  WIP,
} from './story';

const ida = speaker('IDA', 320);
const wren = speaker('WREN', 240);
const recorder = speaker('RECORDER', 140);

export const glossary: Record<string, string> = {
  'git commit --amend': 'makes the last commit again: a better message, or a file that you forgot',
  'git restore --staged': 'takes a file out of the next commit, and leaves the file alone',
  'git restore': 'puts a file back to how it was saved. What you changed is gone',
  'HEAD~2': 'two commits before this one. HEAD is where you are',
  'git reset --soft': 'takes commits back, and keeps everything in them ready to save',
  'git restore --source': 'brings one file back from an older commit',
  'git reset --hard': 'moves the branch and all files to another commit',
  'git reflog': 'shows every place where you have been, also what no branch knows any more',
  'git switch --detach': 'goes to an old commit, to look around',
  'detached HEAD': 'you are on a commit, and not on a branch. New commits get lost if you leave',
  'git branch name code': 'puts a branch on any commit. That is how you rescue one',
  'git clean': 'deletes files that Git does not know. -n only shows them, -f does it',
  'git rebase': 'puts your commits on top of another branch, so that the history is one line',
  'git push --force-with-lease': 'replaces your branch on the hub, if nobody else was there',
  'git rebase --abort': 'stops, and everything is as it was before',
  'git rebase --continue': 'goes on, after you solved a conflict',
  'git rebase -i': 'opens a list of your commits: keep, join, rename or drop them',
  'git log --author': 'shows only the commits of one person',
  'git log --grep': 'looks for a word in the messages',
  'git log -S': 'finds the commits where a word came into the files, or left them',
  'git log -- file': 'shows only the commits that changed this file',
  'git blame': 'shows for every line who wrote it, and in which commit',
  'git bisect': 'finds the commit that broke something, by always trying the one in the middle',
  'git bisect run': 'does the same all by itself, with a script that tests',
  'git cherry-pick': 'copies one commit to your branch',
  'git revert': 'makes a commit that does the opposite of an old one',
  'git tag -a': 'puts a name on a commit that never moves, such as v2.0',
  'git push origin v2.0': 'sends a tag. A normal push does not do that',
};
export const concepts = ['HEAD~2', 'detached HEAD'];

const TOP = '/home/you/tower';
const file = (name: string) => inside(`${TOP}/${name}`);
const saved = (name: string) => head()?.files[name] || '';
const now = () => names(TOP);
const place = (): Place => ({
  repo: repo(),
  node: state.root.d.home.d.you.d.tower,
  path: ['home', 'you', 'tower'],
});
/** How many commits a branch has. */
const long = (branch = repo().head) => messages(repo(), branch).length;
/** The commits that a branch has, and main does not. */
const own = (branch: string): Commit[] => {
  const main = parentsOf(repo(), [repo().branches.main]);
  return [...parentsOf(repo(), [repo().branches[branch]])]
    .filter((id) => !main.has(id))
    .map((id) => repo().commits[id]);
};
const onTop = (branch: string) =>
  parentsOf(repo(), [repo().branches[branch]]).has(repo().branches.main);
/** Somebody else types something while you are not looking. */
function moveTo(id: string, what: string) {
  const here = place();
  here.repo.head = 'main';
  here.repo.orig = here.repo.branches.main;
  checkOut(here, here.repo.commits[id].files);
  here.repo.branches[here.repo.head] = id;
  here.repo.been.unshift({ id, what });
}
const id = (message: string) => find(message).id;
const marks = /^(<{7}|={7}|>{7})/m;

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Cold fingers',
    line: 'It is freezing at the top of the tower, and you make one small mistake after the other. All of them can be repaired.',
    look: 'belfry',
    room: 'wheels',
    teach: [
      'git commit --amend',
      'git restore --staged',
      'git restore',
      'git reset --soft',
      'HEAD~2',
      'git restore --source',
    ],
    know: ['git status', 'git add', 'git commit -m', 'git log --oneline'],
    computer: first,
    intro() {
      say(
        'The shortest day of the year. Ida winds the clock now, and tonight you help her. It is so cold that the oil does not want to run.',
        'You write down everything that you do. The Recorder is still here, and it still likes to know.',
      );
      ida('What did you write? "<b>Oli</b> the big wheel"? Who is Oli?');
      tip(
        'Nobody has this commit yet, so you can still make it better. <code>git commit --amend</code> makes the last commit <b>again</b>: <code>git commit --amend -m "Oil the big wheel"</code>',
      );
      chip('git log --oneline', 'git commit --amend -m "');
    },
    steps: [
      task(
        'Repair the message of the last commit: Oil, and not Oli',
        'git commit --amend -m "Oil the big wheel"',
        'git commit --amend',
        (a) =>
          /oil/i.test(head()!.message) && !/oli/i.test(head()!.message)
            ? long() === 4 ||
              'Now there are two commits about it. <code>git reset --soft HEAD~1</code> takes the new one back, and then try <code>--amend</code>.'
            : ran(a, 'commit') && 'That still does not say Oil.',
        () => {
          recorder('OLI WAS NICE.');
          say(
            'The code in front of it is a different one now. It is a new commit, and it took the place of the old one.',
          );
          ida(
            'You forgot the bolts. There are thirty-two. You changed the file, but it is not in there.',
          );
          tip('Add it to the same commit. <code>--no-edit</code> keeps the message.');
          chip('git add bolts.txt', 'git commit --amend --no-edit');
        },
      ),
      task(
        'Put bolts.txt into that same commit',
        '',
        'git commit --amend',
        (a) =>
          /32/.test(saved('bolts.txt'))
            ? long() === 4 ||
              'It is saved, but in a commit of its own. <code>git reset --soft HEAD~1</code>, and then <code>git commit --amend --no-edit</code>.'
            : ran(a, 'add')
              ? 'It is ready. Now <code>git commit --amend --no-edit</code>.'
              : false,
        () => {
          say('One clean commit. Nobody will ever know. Except Ida, and she tells everybody.');
        },
        lines('git add bolts.txt', 'git commit --amend --no-edit'),
      ),
      { choice: 'cold' },
      () => {
        const folder = state.root.d.home.d.you.d.tower.d;
        folder['ropes.txt'] = { ...folder['oil.txt'], t: 'rope 1  good\nrope 2  old\n' };
        folder['cake.txt'] = {
          ...folder['oil.txt'],
          t: 'A cake for Ida. Her birthday is on Tuesday. SECRET\n',
        };
        Object.assign(repo().staged, {
          'ropes.txt': folder['ropes.txt'].t,
          'cake.txt': folder['cake.txt'].t,
        });
        say(
          'You look at the ropes, and write that down too. Then you type <code>git add .</code>, a little too fast.',
        );
        output('$ git add .');
        say('Oh no. <b>cake.txt</b>. That is a surprise for Ida, and she reads every commit.');
        tip(
          'It is only chosen, and not saved. <code>git status</code> even tells you what to do: <code>git restore --staged cake.txt</code>',
        );
        chip('git status', 'git restore --staged cake.txt');
      },
      task(
        'Take cake.txt out of the next commit, and keep the file',
        'git restore --staged cake.txt',
        'git restore --staged',
        () =>
          !('cake.txt' in repo().staged) &&
          (now().includes('cake.txt') ||
            'Now the file is gone too. Write it again: <code>echo cake &gt; cake.txt</code>'),
        () => {
          tip('Now save the rest: only ropes.txt.');
          chip('git commit -m "Check the ropes"');
        },
      ),
      task(
        'Save ropes.txt, without the cake',
        'git commit -m "Check the ropes"',
        [],
        () =>
          'ropes.txt' in head()!.files &&
          (!('cake.txt' in head()!.files) ||
            'The cake is in it! <code>git reset --soft HEAD~1</code>, take it out, and try again.'),
        () => {
          say('Something warm walks over your hands, and then over the keyboard. It is the cat.');
          state.root.d.home.d.you.d.tower.d['gears.txt'].t =
            'big wheel    96\nsmall wheeeeeeeeeeeeeeel  4ööö8\nmoon wheel   12\n';
          tip('Look what it did: <code>git diff</code>');
          chip('git diff');
        },
      ),
      task(
        'See what the cat has changed',
        'git diff',
        [],
        (a) => ran(a, 'diff') && /eeee/.test(a.out),
        () => {
          ida('I do not think that is a wheel.');
          tip(
            'Throw it away: <code>git restore gears.txt</code>. Be careful with this one. What was never saved does not come back.',
          );
          chip('git restore gears.txt');
        },
      ),
      task(
        'Put gears.txt back to how it was saved',
        'git restore gears.txt',
        'git restore',
        () => file('gears.txt') === gears(),
        () => {
          addTo(repo(), state.now, WIP, 1);
          const last = find('now it really works');
          state.root.d.home.d.you.d.tower.d['stairs.txt'] = {
            ...state.root.d.home.d.you.d.tower.d['oil.txt'],
            t: last.files['stairs.txt'],
          };
          repo().staged = { ...last.files };
          say('An hour later you have repaired a step on the stairs. It took you three commits.');
          output(
            ['now it really works', 'wip again', 'wip'].map((m) => `${id(m)} ${m}`).join('\n'),
          );
          ida('Nobody wants to read that.');
          tip(
            '<b>HEAD</b> is where you are, and <b>HEAD~3</b> is three commits before that. <code>git reset --soft HEAD~3</code> takes three commits back, but keeps your work.',
          );
          chip('git reset --soft HEAD~3');
        },
      ),
      task(
        'Take the last three commits back, but keep the work in them',
        'git reset --soft HEAD~3',
        ['git reset --soft', 'HEAD~2'],
        () => {
          if (!/ropes/i.test(head()!.message) && !(long() === 5))
            return long() < 5
              ? 'That was too far. <code>git reflog</code> is not for today, so press Restart, or go on: <code>git reset --soft ORIG_HEAD</code> takes you back.'
              : false;
          return (
            repo().staged['stairs.txt'] !== undefined ||
            !!file('stairs.txt') ||
            'The commits are gone, and the work too. <code>git reset --hard ORIG_HEAD</code> brings it back. Then use <code>--soft</code>.'
          );
        },
        () => {
          say(
            'The three commits are gone. The repaired step is still there, and ready to be saved.',
          );
          chip('git add stairs.txt', 'git commit -m "Repair step 14"');
          tip('Save it once, with a message that helps.');
        },
      ),
      task(
        'Save the stairs in one commit',
        'git commit -m "Repair step 14"',
        [],
        (a) =>
          'stairs.txt' in head()!.files
            ? long() === 6 || 'Nearly: it should be one commit.'
            : a.name === 'git' && a.args[0] === 'commit'
              ? 'The stairs are not in it. <code>git add stairs.txt</code> first.'
              : false,
        () => {
          ida(
            'One more thing. I once made the text about the moon wheel shorter. That was stupid. Osric wrote something nice there.',
          );
          tip(
            'You do not have to go back for that. Look who changed it with <code>git log --oneline -- moon.txt</code>. Then take one file out of an old commit: <code>git restore --source=</code>, the code, and the name.',
          );
          chip('git log --oneline -- moon.txt', 'git restore --source=');
        },
      ),
      task(
        "Bring Osric's moon.txt back from the first commit",
        '',
        'git restore --source',
        () =>
          file('moon.txt') === MOON ||
          (/^Moon wheel/.test(file('moon.txt')) ? false : 'That is not it yet.'),
        () => {
          say('"It is silver, and it squeaks." You listen. It does.');
        },
        {
          hintText: () =>
            `<code>git log --oneline -- moon.txt</code>, then <code>git restore --source=${id('Describe the clock')} moon.txt</code>`,
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      cold: {
        options: [
          [
            'Put your hands under the cat',
            () => {
              state.trust++;
              say('The cat allows it, for one minute exactly.');
            },
          ],
          [
            'Work faster, to get warm',
            () => {
              changeMeter(-5);
              say(
                'You are not warmer. You are only faster, and that is how the next thing happens.',
              );
            },
          ],
          [
            'Ask Ida why she likes it up here',
            () => {
              state.trust++;
              ida(
                'You can see everybody, and nobody looks up. And I like the noise. It is like a big slow heart.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Listen to the clock for a while', () => finish('listen')],
          ['Count how long an hour takes', () => finish('count')],
          ['Go down and get hot soup', () => finish('soup')],
        ],
      },
    },
    endings: {
      listen: [
        'A big slow heart',
        'Ida puts out the lamp. You sit in the dark and listen. After a while you can hear the wheels one by one, and between two of them there is something that you cannot name. It sounds as if the clock holds its breath.',
      ],
      count: [
        'Sixty minutes',
        'You put your phone next to the clock, and wait. Every hour is exactly as long as it should be. But when you add them up, you get a number that you do not like, and you decide that you are tired.',
      ],
      soup: [
        'Hot soup',
        'Wren is in the kitchen downstairs. "My gran always said that the nights are short up there," she says. "I thought that she meant it as a joke. She never made jokes."',
      ],
    },
    outro: () =>
      say('Behind the big wheel, Ida finds a second project in the Recorder. It is a diary.'),
  },

  2: {
    name: 'Gone',
    line: 'Ida types one wrong number, and four pages of a diary disappear. Git still knows where they are, if you ask the right way.',
    look: 'belfry',
    room: 'diary',
    teach: [
      'git reset --hard',
      'git reflog',
      'git switch --detach',
      'detached HEAD',
      'git branch name code',
      'git clean',
    ],
    know: ['git log --oneline', 'git commit -am', 'git switch'],
    computer: second,
    intro() {
      say(
        'It is the diary of Osric Thane. He was the keeper before Ida, and Wren’s grandmother <b>Agnes</b> was the keeper before him.',
      );
      ida(
        'Five pages, and then one from me. I tested the pen. Can we take that out? Completely, please.',
      );
      tip(
        '<code>git reset --hard HEAD~1</code> goes back one commit, and your files go too. Compare it with <code>--soft</code>: that one kept the work. This one throws it away.',
      );
      chip('git log --oneline', 'git reset --hard HEAD~1');
    },
    steps: [
      task(
        'Throw the last commit away, with everything in it',
        'git reset --hard HEAD~1',
        'git reset --hard',
        () => {
          const { message } = head()!;
          if (message !== 'Page 5')
            return /^Page/.test(message)
              ? 'That was more than one. <code>git reset --hard ORIG_HEAD</code> takes you back.'
              : false;
          return (
            !/asdf/.test(file('diary.txt')) ||
            'The commit is gone, but the pen is still in the file. <code>git restore --staged --worktree diary.txt</code> cleans it.'
          );
        },
        () => {
          say('Five pages. No pen.');
          ida('Oh, that is easy! Let me try.');
        },
      ),
      () => {
        moveTo(id('Page 1'), 'reset: moving to HEAD~4');
        output(`$ git reset --hard HEAD~4\nHEAD is now at ${id('Page 1')} Page 1`);
        say('It is very quiet in the tower.');
        ida('I wanted to press 1. I think that I pressed 4.');
        chip('git log --oneline', 'cat diary.txt');
      },
      task(
        'See what is left',
        'git log --oneline',
        [],
        (a) =>
          (ran(a, 'log') && !/Page 2/.test(a.out)) || a.read.some((name) => /diary/.test(name)),
        () => {
          say('One page. Four are gone, and there is no other copy in the world.');
          tip(
            'Breathe. A commit that is in no branch any more is still there, for weeks. You only need its code. Git writes down <b>everywhere you have been</b>: <code>git reflog</code>',
          );
          chip('git reflog');
        },
      ),
      task(
        'Show every place where you have been',
        'git reflog',
        'git reflog',
        (a) => (ran(a, 'reflog') || ran(a, 'log', '-g')) && /Page 5/.test(a.out),
        () => {
          say(
            'Read it from the top. <b>HEAD@{0}</b> is now. <b>HEAD@{1}</b> is where you were one step before: page 5.',
          );
          tip(
            'Go back there. The same command that lost them brings them back: <code>git reset --hard HEAD@{1}</code>. The code works too.',
          );
          chip('git reset --hard HEAD@{1}');
        },
      ),
      task(
        'Get all five pages back',
        'git reset --hard HEAD@{1}',
        'git reset --hard',
        () =>
          /Page 5/.test(file('diary.txt')) && head()!.message === 'Page 5'
            ? true
            : head()!.message === 'Test the pen'
              ? 'That is with the pen in it. One less: <code>git reset --hard HEAD~1</code>'
              : false,
        () => {
          ida('I am never touching this keyboard again.');
          say('Two minutes later she is touching the keyboard again.');
        },
      ),
      { choice: 'ida' },
      () => {
        tip(
          'You want to read the diary as it was on the first day. You can <b>visit</b> an old commit: <code>git switch --detach</code>, and its code. Nothing happens to your branch.',
        );
        chip('git log --oneline', 'git switch --detach ');
      },
      task(
        'Go to the commit "Page 1", only to look, and read diary.txt there',
        '',
        ['git switch --detach', 'detached HEAD'],
        (a) =>
          repo().at === id('Page 1')
            ? a.read.some((name) => /diary/.test(name)) ||
              (ran(a, 'switch') || ran(a, 'checkout')
                ? 'You are there. Now <code>cat diary.txt</code>.'
                : false)
            : repo().at
              ? 'You are at another page. Look for the code of Page 1.'
              : false,
        () => {
          say('"I am the new keeper. The stairs have two hundred steps. I counted twice."');
          say(
            'You are nowhere now. Git calls that a <b>detached HEAD</b>: you are on a commit, and not on a branch.',
          );
          say('You cannot stop yourself. You write an answer under it.');
          tip('Add a line, and commit it. Yes, here.');
          chip('echo "I counted them too." >> diary.txt', 'git commit -am "Answer Osric"');
        },
        {
          hintText: () =>
            `<code>git switch --detach ${id('Page 1')}</code>, then <code>cat diary.txt</code>`,
        },
      ),
      task(
        'Write a line under page 1, and commit it here',
        '',
        [],
        () => !!repo().at && head()!.message !== 'Page 1' && head()!.files['diary.txt'].length > 90,
        () => {
          state.answer = repo().at;
          tip('And now go back to main. Read what Git says.');
          chip('git switch main');
        },
        lines('echo "I counted them too." >> diary.txt', 'git commit -am "Answer Osric"'),
      ),
      task(
        'Go back to main',
        'git switch main',
        'detached HEAD',
        () => repo().head === 'main' && !repo().at,
        () => {
          say(
            '<b>"Warning: you are leaving 1 commit behind."</b> Your answer is in no branch. You cannot see it any more.',
          );
          tip(
            'Git even wrote down how to keep it: put a branch on it. <code>git branch answer</code>, and the code from the warning.',
          );
          chip('git branch answer ', 'git reflog');
        },
      ),
      task(
        'Rescue your answer: put a branch called answer on it',
        '',
        'git branch name code',
        () =>
          Object.keys(repo().branches).some((name) => isIn(repo(), state.answer, name)) ||
          (repo().branches.answer
            ? 'That branch is on another commit. <code>git branch -D answer</code>, and try again with the code from the warning.'
            : false),
        () => {
          say('There it is. It has a name now, and it will not get lost.');
          const here = repo();
          const snow = here.branches.snow;
          delete here.branches.snow;
          state.snow = snow;
          ida('I tidied up the branches!');
          output(`$ git branch -D snow\nDeleted branch snow (was ${snow}).`);
          ida('Wait. "Write down when it snows". I needed that one.');
          tip('You know what to do. The code is right there.');
          chip('git branch snow ');
        },
        { hintText: () => `<code>git branch answer ${state.answer}</code>` },
      ),
      task(
        "Bring Ida's branch snow back",
        '',
        'git branch name code',
        () =>
          repo().branches.snow === state.snow ||
          (repo().branches.snow
            ? 'There is a snow again, but on the wrong commit. <code>git branch -D snow</code>, and take the code that Ida’s screen shows.'
            : false),
        () => {
          say(
            '"It snows at three. Always at three." Ida has written it down every night for a month.',
          );
          tip(
            'Last thing. There are metal shavings all over this folder, files that end with .tmp. Look what Git would clean, without doing it: <code>git clean -n</code>',
          );
          chip('git clean -n');
        },
        { hintText: () => `<code>git branch snow ${state.snow}</code>` },
      ),
      task(
        'See which files Git would clean away, without deleting anything',
        'git clean -n',
        'git clean',
        (a) => ran(a, 'clean') && /Would remove/.test(a.out),
        () => {
          tip(
            'All three are rubbish. <code>-f</code> does it for real. Always look with <code>-n</code> first, because here even the reflog cannot help you.',
          );
          chip('git clean -f');
        },
      ),
      task(
        'Clean them away',
        'git clean -f',
        'git clean',
        () => !now().some((name) => /\.tmp$/.test(name)),
        () => say('A clean folder, five pages, one answer, and snow.'),
      ),
      { choice: 'end' },
    ],
    choices: {
      ida: {
        options: [
          [
            '"Everybody does that once."',
            () => {
              state.trust++;
              ida('Did you?');
              say(
                'You tell her about it. It is a long story, and she laughs until she has to sit down.',
              );
            },
          ],
          [
            '"Next time, make a copy first."',
            () => {
              changeMeter(-3);
              ida('Of what? You just showed me that it already <i>is</i> a copy.');
            },
          ],
          [
            '"Four pages in one second. That is a record."',
            () => {
              state.trust++;
              ida('I would like to have that in writing.');
              recorder('NOTED.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Ask Wren about her grandmother', () => finish('wren')],
          ['Read page 4 once more', () => finish('page')],
          ['Wait until three, and look at the snow', () => finish('snow')],
        ],
      },
    },
    endings: {
      wren: [
        'Agnes',
        '"She had a husband," says Wren. "Tom. He was on a boat. I never met him, and I was not allowed to ask." She turns her cup around. "She was always up there at night. Always. My mother used to say that Gran was married to a clock."',
      ],
      page: [
        'Page 4',
        '<i>She showed me her commits. One of them has no reason in it.</i> You know what that means. Somebody who always writes down why, and who one time could not.',
      ],
      snow: [
        'Always at three',
        'Two fifty-nine. Then it is four o’clock. You look at your phone, and at the tower clock, and at Ida. "Did you see it?" she says, very quietly. "It does not snow <i>at</i> three. It has snowed, and then it is four."',
      ],
    },
    outro: () =>
      say('The clock does not skip. It is worse. It never had that hour in the first place.'),
  },

  3: {
    name: 'One straight line',
    line: 'Three branches, all old, and one of them is a mess. Put them on top of main, one after the other, until it reads like a story.',
    look: 'belfry',
    room: 'wheels',
    teach: [
      'git rebase',
      'git push --force-with-lease',
      'git rebase --abort',
      'git rebase --continue',
      'git rebase -i',
    ],
    know: ['git log --oneline --graph --all', 'git switch', 'git status'],
    computer: third,
    intro() {
      wren(
        'Before you go looking for hours: half of your work is on old branches. If you want me to read it, make it readable.',
      );
      say(
        'She is right. While you worked on <b>chime</b>, <b>lamp</b> and <b>ropes</b>, Ida went on with main.',
      );
      tip('First look at all of it: <code>git log --oneline --graph --all</code>');
      chip('git log --oneline --graph --all');
    },
    steps: [
      task(
        'Draw all branches',
        'git log --oneline --graph --all',
        [],
        (a) =>
          ran(a, 'log') &&
          (/\|/.test(a.out) ||
            'Add <code>--graph --all</code>, and you see the other branches too.'),
        () => {
          say('Like a bush. You are on <b>chime</b>, and it began before Ida’s two commits.');
          tip(
            'You could merge, and that is fine. But there is another way: take your commits off, and put them down again <b>on top</b> of main. As if you had begun today. <code>git rebase main</code>',
          );
          chip('git rebase main');
        },
      ),
      task(
        'Put your branch chime on top of main',
        'git rebase main',
        'git rebase',
        (a) =>
          repo().head === 'chime' &&
          onTop('chime') &&
          (own('chime').length === 2 ||
            (ran(a, 'merge') &&
              'That is a merge, and it works. But here we want one line. <code>git reset --hard ORIG_HEAD</code>, and then <code>git rebase main</code>.')),
        () => {
          say('Look at the picture: one line. The bush is gone.');
          say(
            'And look at the codes. <b>They are new.</b> They are copies of your commits, with other parents.',
          );
          tip('You pushed this branch yesterday. Try to push it again.');
          chip('git push');
        },
      ),
      task(
        'Try to push chime',
        'git push',
        [],
        () => !!state.refused || !!state.forced,
        () => {
          say(
            'Rejected. The hub still has the old copies, and it thinks that you want to throw something away.',
          );
          say(
            'You do. But <b>only your own</b>. Do not pull now, or you will have everything twice.',
          );
          tip(
            'Tell the hub to take the new ones. <code>git push --force-with-lease</code> replaces the branch, but only if nobody else has put something there since you last looked.',
          );
          chip('git push --force-with-lease');
        },
      ),
      task(
        'Replace your branch on the hub, in the careful way',
        'git push --force-with-lease',
        'git push --force-with-lease',
        (a) =>
          theHub().branches.chime === repo().branches.chime &&
          (!/(--force(\s|$)|\s-f\b)/.test(a.raw) || true),
        () => {
          say(
            'Done. There is also <code>--force</code>. It does not look if somebody else was there. Take the long one, always.',
          );
        },
      ),
      { choice: 'rule' },
      () => {
        tip('Next branch. Put <b>lamp</b> on top of main as well.');
        chip('git switch lamp', 'git rebase main');
      },
      task(
        'Go to the branch lamp, and rebase it on main',
        '',
        'git rebase',
        () =>
          repo().doing?.kind === 'rebase' || (repo().branches.lamp !== undefined && onTop('lamp')),
        () => {
          say('<b>CONFLICT.</b> You wanted a red lamp at the top. Ida switched that lamp off.');
          say(
            'In the same moment your real lamp goes out, and you drop your glove down the stairs. It takes a while until you hear it land.',
          );
          tip('Not now. Stop, and everything is as it was before: <code>git rebase --abort</code>');
          chip('git status', 'git rebase --abort');
        },
        lines('git switch lamp', 'git rebase main'),
      ),
      task(
        'Stop the rebase, and put everything back',
        'git rebase --abort',
        'git rebase --abort',
        () => !repo().doing && !onTop('lamp'),
        () => {
          say('As if nothing had happened. It is good to know that this door is always open.');
          say('Two hundred steps down, two hundred steps up. You have your glove again.');
          tip(
            'Once more. This time you solve it: rebase, repair <b>lamp.txt</b>, <code>git add</code>, and then <code>git rebase --continue</code>.',
          );
          chip('git rebase main', 'nano lamp.txt', 'git add lamp.txt', 'git rebase --continue');
        },
      ),
      task(
        'Rebase lamp again. The lamp at the top should be red. Then go on until it is finished',
        '',
        'git rebase --continue',
        (a) => {
          const text = file('lamp.txt');
          if (!repo().doing)
            return onTop('lamp') && repo().head === 'lamp'
              ? marks.test(saved('lamp.txt'))
                ? 'It is finished, but the marks are still in the file. Repair it, and <code>git commit --amend</code>.'
                : /top +red/.test(saved('lamp.txt')) ||
                  'It is finished, but the lamp is not red. Change it, and <code>git commit --amend</code>.'
              : false;
          if (Object.keys(repo().conflicts).length)
            return marks.test(text)
              ? a.saved
                ? 'The marks are still in it.'
                : 'Here it is again. Open <code>lamp.txt</code>, keep the red one, and take the marks out.'
              : 'Good. Tell Git: <code>git add lamp.txt</code>';
          return 'Solved. And on: <code>git rebase --continue</code>';
        },
        () => {
          ida('Red is fine. But you pay for the power.');
          tip(
            'The last one is <b>ropes</b>. It has four commits: "rope", "typo", "forgot one" and "argh". Make one out of them. <code>git rebase -i main</code> opens a list, and you say what happens to each one.',
          );
          chip('git switch ropes', 'git rebase -i main');
        },
        {
          ...lines('git rebase main', 'nano lamp.txt', 'git add lamp.txt', 'git rebase --continue'),
          fill: () => (state.editor?.name === 'lamp.txt' ? LAMP : 'Make the top lamp red\n'),
        },
      ),
      task(
        'Make one commit out of the four on ropes. In the list, leave pick in the first line, and write fixup in the others',
        '',
        'git rebase -i',
        (a) => {
          if (repo().head !== 'ropes')
            return repo().at
              ? false
              : ran(a, 'rebase')
                ? 'You are not on ropes yet: <code>git switch ropes</code>'
                : false;
          const mine = own('ropes');
          if (!/rope 3/.test(repo().commits[repo().branches.ropes].files['ropes.txt'] || ''))
            return 'Something got lost: rope 3 is gone. <code>git reset --hard ORIG_HEAD</code>, and try again. Do not delete a line, change the word.';
          if (
            mine.length === 1 &&
            onTop('ropes') &&
            !repo().commits[repo().branches.ropes].files['shopping.txt']
          )
            return 'One commit, but look at it with <code>git show --stat</code>: it also takes away what Ida did on main. <code>git reset --hard ORIG_HEAD</code>, and let the list do it: <code>git rebase -i main</code>';
          return (
            (mine.length === 1 && onTop('ropes')) ||
            (ran(a, 'rebase') &&
              `There are ${mine.length} commits now. It should be one: <b>pick</b> in the first line, <b>fixup</b> in all others.`)
          );
        },
        () => {
          say('Four messy commits went in. One came out, with everything in it.');
          say(
            '<b>squash</b> does the same, but asks you for a new message. <b>reword</b> only changes a message, and <b>drop</b> throws a commit away.',
          );
          tip('And if the message should be better than "rope"? You know that one already.');
          chip('git commit --amend -m "Change all three ropes"');
        },
        {
          ...lines('git switch ropes', 'git rebase -i main'),
          fill: () =>
            ['rope', 'typo', 'forgot one', 'argh']
              .map((message, i) => {
                const commit = Object.values(repo().commits).find(
                  (one) => one.message === message,
                )!;
                return `${i ? 'fixup' : 'pick'} ${commit.id} ${message}`;
              })
              .join('\n'),
        },
      ),
      task(
        'Give that commit a message that says what it does',
        'git commit --amend -m "Change all three ropes"',
        'git commit --amend',
        () =>
          repo().head === 'ropes' &&
          head()!.message !== 'rope' &&
          head()!.message.length > 7 &&
          (own('ropes').length === 1 || 'Now there are two. Use <code>--amend</code>.'),
        () => {
          wren('Now I can read it. Ropes, lamp, chime. Thank you. You may look for your hour.');
        },
      ),
      { choice: 'end' },
    ],
    choices: {
      rule: {
        options: [
          [
            '"May I do that with main too?"',
            () => {
              state.trust++;
              state.carry.rule = 1;
              wren(
                'Never. Main belongs to all of us. If you give it new codes, everybody’s work hangs in the air.',
              );
              tip(
                'This is the golden rule: <b>only rebase what nobody else uses</b>. Your own branch: yes. main: no.',
              );
            },
          ],
          [
            '"When do I merge, and when do I rebase?"',
            () => {
              state.trust++;
              state.carry.rule = 1;
              ida('I merge when it is finished, and rebase while I still work on it.');
              tip(
                'Teams do this differently. But the golden rule is the same everywhere: <b>only rebase what nobody else uses</b>. Never main.',
              );
            },
          ],
          [
            '"I will do this with everything from now on!"',
            () => {
              changeMeter(-6);
              wren('No, you will not.');
              tip(
                'The golden rule: <b>only rebase what nobody else uses</b>. If you rebase main, the others still have the old copies, and then everything is there twice.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          ['Let the chime ring once, to test it', () => finish('ring')],
          ['Switch the red lamp on', () => finish('red')],
          ['Tidy the real ropes as well', () => finish('ropes')],
        ],
      },
    },
    endings: {
      ring: [
        'Ding, dong',
        'All over the town, dogs begin to bark. Then a window opens, and somebody shouts: "It is TWENTY PAST FOUR." Ida looks at the clock. "Yes," she says. "But which one?"',
      ],
      red: [
        'A red lamp',
        'You switch it on. Far out on the water, somebody answers: three short, one long. You did not know that there was anybody out there tonight.',
      ],
      ropes: [
        'Three good knots',
        'The third rope has a knot in it that none of you can tie. It is a sailor’s knot. It was made with a lot of care, by somebody who had very small hands.',
      ],
    },
    outro: () => say('Then Ida reads the oldest log in the tower, and it goes back sixty years.'),
  },

  4: {
    name: 'Who took it?',
    line: 'Somewhere in the history is one commit that made the clock lose an hour. Ask the right questions, and it cannot hide.',
    look: 'belfry',
    room: 'search',
    teach: [
      'git log --author',
      'git log --grep',
      'git log -- file',
      'git log -S',
      'git blame',
      'git bisect',
      'git bisect run',
    ],
    know: ['git log --oneline', 'git show', 'cat'],
    computer: fourth,
    intro() {
      ida('There is a script for it. Agnes wrote it. It tells you how many hours the clock has.');
      tip('Run it: <code>./hours.sh</code>');
      chip('./hours.sh', 'git log --oneline');
    },
    steps: [
      task(
        'Ask the clock how many hours it has',
        './hours.sh',
        [],
        (a) => /23 hours/.test(a.out),
        () => {
          say('<b>Twenty-three.</b>');
          say(
            'Nobody says anything. The wheels turn. Somewhere below you, the whole town sleeps one hour less than it thinks.',
          );
          tip(
            'Sixteen commits, from three keepers. Who did what? <code>git log --oneline --author=Agnes</code>',
          );
          chip('git log --oneline --author=Agnes', '--author=');
        },
      ),
      task(
        'Show only the commits of Agnes',
        'git log --oneline --author=Agnes',
        'git log --author',
        (a) =>
          ran(a, 'log') &&
          /author/.test(a.raw) &&
          /storm/.test(a.out) &&
          !/Feed the cat/.test(a.out),
        () => {
          say(
            '"Write down the storm." You have heard about a storm before, in front of a painting.',
          );
          tip(
            'Is there more about it? <code>--grep</code> looks for a word in the messages: <code>git log --oneline --grep=storm</code>',
          );
          chip('git log --oneline --grep=storm');
        },
      ),
      task(
        'Look for the word storm in all messages',
        'git log --oneline --grep=storm',
        'git log --grep',
        (a) =>
          ran(a, 'log') &&
          /--grep/.test(a.raw) &&
          (/storm/i.test(a.out.replace(/--grep.*/, '')) || 'Nothing. Look for <b>storm</b>.'),
        () => {
          say('Only one. But there is no storm in the notes today. You looked.');
          tip(
            'So somebody took it out. <code>-S</code> does not look at messages. It finds the commits where a word <b>came into the files, or left them</b>: <code>git log --oneline -S storm</code>',
          );
          chip('git log --oneline -S storm');
        },
      ),
      task(
        'Find the commits where the word storm came into the files, and where it left',
        'git log --oneline -S storm',
        'git log -S',
        (a) => ran(a, 'log') && /-S/.test(a.raw) && /Keep the notes short/.test(a.out),
        () => {
          say(
            '"Keep the notes short." It was Agnes who wrote it down, and Agnes who took it out again.',
          );
          chip(`git show ${id('Keep the notes short')}`);
          tip('Read what it said: <code>git show</code>, and the code of that commit.');
        },
      ),
      task(
        'Read the line that she took out',
        '',
        [],
        (a) => /came at three/.test(a.out),
        () => {
          say('<i>"The storm came at three. It took until four."</i>');
          say('And your clock has no hour between three and four.');
        },
        { hintText: () => `<code>git show ${id('Keep the notes short')}</code>` },
      ),
      { choice: 'agnes' },
      () => {
        tip(
          'Hours come from wheels. Which commits changed <b>gears.txt</b>? Everything behind two dashes is a file: <code>git log --oneline -- gears.txt</code>',
        );
        chip('git log --oneline -- gears.txt', 'git blame gears.txt');
      },
      task(
        'Show only the commits that changed gears.txt',
        'git log --oneline -- gears.txt',
        'git log -- file',
        (a) => ran(a, 'log') && /gears/.test(a.raw) && !/storm/.test(a.out),
        () => {
          tip(
            'And line by line: <code>git blame gears.txt</code>. It is an unfriendly name for a useful thing.',
          );
          chip('git blame gears.txt');
        },
      ),
      task(
        'See who wrote every line of gears.txt',
        'git blame gears.txt',
        'git blame',
        (a) => ran(a, 'blame') && /wheel/.test(a.out),
        () => {
          say(
            'All Agnes, in three different commits. The wheels changed a few times, and most of the time the clock was fine.',
          );
          say(
            'You could try all sixteen commits, one after the other. Or you do it like a detective.',
          );
          tip(
            '<b>Bisect.</b> You say: here it is bad, and there it was good. Git takes you to the one in the middle. You test, and half of them are gone. Start: <code>git bisect start</code>, <code>git bisect bad</code>, <code>git bisect good v1.0</code>',
          );
          chip('git bisect start', 'git bisect bad', 'git bisect good v1.0');
        },
      ),
      task(
        'Start the hunt: it is bad now, and it was good at v1.0',
        '',
        'git bisect',
        () => {
          const hunt = repo().bisect;
          if (!hunt) return false;
          if (hunt.bad && hunt.good.length) return true;
          return hunt.bad
            ? 'And where was it still good? <code>git bisect good v1.0</code>'
            : 'Now say that it is bad here: <code>git bisect bad</code>';
        },
        () => {
          say('Git has taken you to a commit in the middle. The files around you are older now.');
          tip(
            'Test it with <code>./hours.sh</code>. If it says 24, type <code>git bisect good</code>. If it says 23, type <code>git bisect bad</code>. Again and again, until Git gives you a name.',
          );
          chip('./hours.sh', 'git bisect good', 'git bisect bad');
        },
        lines('git bisect start', 'git bisect bad', 'git bisect good v1.0'),
      ),
      task(
        'Test with ./hours.sh, and say good or bad, until Git has found the commit',
        '',
        'git bisect',
        (a) => {
          if (state.culprit)
            return (
              state.culprit === id(HOUR) ||
              'That one is not it. Somewhere you said good and it was bad, or the other way round. <code>git bisect reset</code>, and start again.'
            );
          if (/hours\.sh/.test(a.raw))
            return a.ok ? '24. This one is <b>good</b>.' : '23. This one is <b>bad</b>.';
          return ran(a, 'bisect') ? 'Next one. Test it: <code>./hours.sh</code>' : false;
        },
        () => {
          say(
            `<b>"${HOUR}."</b> Agnes. No reason in it, only those four words. Two more teeth on the small wheel.`,
          );
          recorder('SHE ASKED ME NOT TO SAY. YOU DID NOT ASK ME. YOU ASKED GIT.');
          tip('You are still in the past. Come back: <code>git bisect reset</code>');
          chip('git bisect reset');
        },
        {
          hintText: () => {
            // Agnes used 50 teeth where 48 belong.
            const step = /small wheel +50/.test(saved('gears.txt')) ? 'bad' : 'good';
            return `<code>./hours.sh</code>, then <code>git bisect ${step}</code>`;
          },
        },
      ),
      task(
        'Come back to today',
        'git bisect reset',
        'git bisect',
        () => !repo().bisect && !repo().at,
        () => {
          ida(
            'While you are at it. The bell strikes thirteen times at noon. People have written <i>letters</i>.',
          );
          say('She has a script for that too. <b>noon.sh</b> is content if it is twelve.');
          tip(
            'If there is a script that can test, you do not have to do anything. Start again with the bad one first, and the good one behind it: <code>git bisect start HEAD v1.0</code>. Then: <code>git bisect run ./noon.sh</code>',
          );
          chip('git bisect start HEAD v1.0', 'git bisect run ./noon.sh');
        },
      ),
      task(
        'Let Git find the commit that broke the bell, all by itself',
        '',
        'git bisect run',
        (a) =>
          (!!state.culprit && state.culprit === id(SPRING)) ||
          (ran(a, 'bisect', 'run')
            ? 'It found something, but not what broke the bell. The script for the bell is <code>./noon.sh</code>'
            : false),
        () => {
          say('Four tests in one second. <b>"Tighten the spring."</b> Author: Ida.');
          ida('Oh.');
          chip('git bisect reset');
        },
        lines('git bisect start HEAD v1.0', 'git bisect run ./noon.sh'),
      ),
      task(
        'Come back to today',
        'git bisect reset',
        [],
        () => !repo().bisect && !repo().at,
        () => say('Two mistakes, two commits, two names. One of them was not a mistake.'),
      ),
      { choice: 'end' },
    ],
    choices: {
      agnes: {
        options: [
          [
            'Call Wren',
            () => {
              state.trust++;
              state.carry.agnes = 1;
              wren('At three. Yes. That is when his boat... I will come up.');
            },
          ],
          [
            'Look out over the harbour',
            () => {
              state.trust++;
              say('It is quiet out there. You try to imagine it, and then you try to stop.');
            },
          ],
          [
            'Go on searching. You need to be sure',
            () => {
              changeMeter(-3);
              say('A feeling is not a proof. You blow on your hands.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Tell Wren what her grandmother did', () => finish('tell')],
          ['Tell Ida that it was a very good spring', () => finish('spring')],
          ['Sit down where Agnes used to sit', () => finish('sit')],
        ],
      },
    },
    endings: {
      tell: [
        'Two teeth',
        'Wren looks at the small wheel for a long time. "She was not a person who broke things," she says at last. "She repaired things. All her life." She touches the two teeth that do not belong there. "I think that this was the only way she could."',
      ],
      spring: [
        'A very good spring',
        '"It is," says Ida. "It is the best spring in the whole tower. It is just one too many." She laughs, and then she stops. "Nobody will write a letter about the other thing. Nobody knows that there was one."',
      ],
      sit: [
        'Her chair',
        'It stands exactly where you can see the clock and the harbour at the same time. On the arm of the chair there are small lines, scratched with a nail. You count them. You stop at four hundred.',
      ],
    },
    outro: () =>
      say(
        'On the hub there is a branch that nobody has opened for a very long time. It is called <b>agnes</b>.',
      ),
  },

  5: {
    name: 'Give it back',
    line: 'Agnes had the repair ready, and never merged it. It is the last night of the year. Finish what she began.',
    look: 'belfry',
    room: 'night',
    teach: ['git cherry-pick', 'git revert', 'git tag -a', 'git push origin v2.0', 'git reflog'],
    redo: 'Decide something else about the hour',
    know: ['git log --oneline', 'git rebase -i', 'git merge', 'git push'],
    computer: fifth,
    intro() {
      say(
        'The thirty-first of December, eleven at night. All four of you are up here, with Bram, who brought coffee, and Nora, who brought an orange.',
      );
      wren('My grandmother had a branch? Show me.');
      tip(
        '<b>The last chapter has few hints.</b> The branch is on the hub, as <code>origin/agnes</code>. You can read a log without going there.',
      );
      chip('git log --oneline origin/agnes', 'git log --oneline -3 origin/agnes');
    },
    steps: [
      task(
        "Show what is on Agnes's branch",
        'git log --oneline origin/agnes',
        [],
        (a) => a.out.includes(GIVE),
        () => {
          say(
            'Three commits that main has never seen. "Stop the bell for one night." "<b>Give the hour back.</b>" And: "A letter".',
          );
          tip(
            'Read the letter. It is a file on that branch: <code>git show origin/agnes:letter.txt</code>',
          );
          chip('git show origin/agnes:letter.txt');
        },
      ),
      task(
        'Read letter.txt from her branch',
        'git show origin/agnes:letter.txt',
        [],
        (a) => /took my Tom/.test(a.out),
        () => {
          say('Nobody speaks. Then Nora puts her orange down.');
          say(
            '"Tom Wren," she says. "He was on the <b>Heron</b>. I painted it in October. It came in, dear. In the north, four years late. He looked for her, and somebody told him that she had gone away."',
          );
          wren('She was up here. The whole time, she was up here.');
        },
      ),
      { choice: 'wren' },
      () => {
        tip(
          'You want <b>one</b> of her commits, and not the one that stops the bell. So no merge. <code>git cherry-pick</code> copies a single commit to where you are.',
        );
        chip('git cherry-pick ', 'git log --oneline origin/agnes', './hours.sh');
      },
      task(
        'Bring only the commit "Give the hour back" into main',
        '',
        'git cherry-pick',
        (a) => {
          if (/hammer +0/.test(file('bell.txt')))
            return 'Now the bell is silent too. That was more than one commit. <code>git reset --hard ORIG_HEAD</code>, and take only the one.';
          if (repo().head === 'main' && saved('gears.txt') === gears()) return true;
          return ran(a, 'cherry-pick')
            ? 'That was another one. <code>git reset --hard HEAD~1</code>, and look for the code of "Give the hour back".'
            : false;
        },
        () => {
          say('It fits. After all those years it goes in without a sound.');
          chip('./hours.sh', './noon.sh');
          tip('Ask the clock.');
        },
        { hintText: () => `<code>git cherry-pick ${find(GIVE).id}</code>` },
      ),
      task(
        'Ask the clock how many hours it has',
        './hours.sh',
        [],
        (a) => /24 hours/.test(a.out),
        () => {
          say('<b>24 hours.</b>');
          ida('And at midnight it strikes thirteen. In front of everybody. Because of me.');
          tip(
            'Her commit "Tighten the spring" is on the hub, and everybody has it. So do not take it out of the history. Add its <b>opposite</b>. Find it first.',
          );
          chip('git log --oneline', 'git revert ');
        },
      ),
      task(
        'Undo "Tighten the spring" with a new commit',
        '',
        'git revert',
        (a) => {
          const good = /spring +0/.test(saved('bell.txt')) && /hammer +6/.test(saved('bell.txt'));
          if (good)
            return (
              messages(repo()).includes(SPRING) ||
              'It works, but now the old commit is gone from the history, and the others still have it. <code>git reset --hard ORIG_HEAD</code>, and use <code>git revert</code>.'
            );
          return ran(a, 'revert')
            ? 'That undid something else. <code>git reset --hard HEAD~1</code>, and look for the code of "Tighten the spring".'
            : false;
        },
        () => {
          say('Twelve strokes. You try it with a finger, very quietly.');
          ida(
            'My own branch is not finished! <b>stairs</b>. It has the rail for all two hundred steps. Three commits. Two of them are called "rail".',
          );
          tip('Make <b>one</b> commit out of the three, on top of main. Then bring it into main.');
          chip('git switch stairs', 'git rebase -i main', 'git switch main', 'git merge stairs');
        },
        { hintText: () => `<code>git revert --no-edit ${find(SPRING).id}</code>` },
      ),
      task(
        'Make the branch stairs one commit, on top of main, and merge it into main',
        '',
        ['git rebase -i', 'git rebase'],
        (a) => {
          const here = repo();
          if (
            here.head !== 'main' &&
            here.branches.stairs &&
            onTop('stairs') &&
            own('stairs').length === 1
          )
            return 'One commit, on top. Now <code>git switch main</code>, and <code>git merge stairs</code>.';
          if (!/done, all 200/.test(here.commits[here.branches.main].files['rail.txt'] || ''))
            return false;
          const rails = messages(here).filter((message) => /rail/i.test(message)).length;
          if (rails > 1)
            return `It is in main, but with ${rails} commits. <code>git reset --hard ORIG_HEAD</code> takes the merge back. Then do the list first.`;
          return here.head === 'main' || ran(a, 'merge');
        },
        () => {
          say('It is ten to twelve.');
          wren(
            'Give it a name. So that somebody who comes after us knows: here it was whole again.',
          );
          tip(
            'A <b>tag</b> is a name that never moves. With <code>-a</code> it has a message too: <code>git tag -a v2.0 -m "All 24 hours"</code>',
          );
          chip('git tag -a v2.0 -m "All 24 hours"');
        },
        {
          ...lines(
            'git switch stairs',
            'git rebase -i main',
            'git switch main',
            'git merge stairs',
          ),
          fill: () =>
            ['rail', 'rail again', 'Finish the rail on the stairs']
              .map(
                (message, i) =>
                  `${i ? 'fixup' : 'pick'} ${Object.values(repo().commits).find((one) => one.message === message)!.id} ${message}`,
              )
              .join('\n'),
        },
      ),
      task(
        'Put the tag v2.0 on this commit, with a message',
        'git tag -a v2.0 -m "All 24 hours"',
        'git tag -a',
        () => {
          const tag = repo().tags['v2.0'];
          if (!tag) return false;
          if (tag.id !== repo().branches.main)
            return 'It is on another commit. <code>git tag -d v2.0</code>, go to main, and try again.';
          return (
            !!tag.message ||
            'It is there, but without a message. <code>git tag -d v2.0</code>, and once more with <code>-a</code> and <code>-m</code>.'
          );
        },
        () => {
          tip(
            'Now everything has to go to the hub. A push does not take tags along, so send that too: <code>git push origin v2.0</code>',
          );
          chip('git push', 'git push origin v2.0');
        },
      ),
      task(
        'Send main and the tag to the hub',
        '',
        'git push origin v2.0',
        (a) => {
          const main = theHub().branches.main === repo().branches.main;
          const tag = !!theHub().tags['v2.0'];
          if (main && tag) return true;
          return (
            ran(a, 'push') &&
            (main
              ? 'main is there. The tag is not: <code>git push origin v2.0</code>'
              : tag
                ? 'The tag is there. main is not: <code>git push</code>'
                : false)
          );
        },
        () => {
          say('Eight minutes to twelve. Everything is ready.');
          ida('I will just quickly look if everything is <i>really</i>...');
          const back = repo().commits[repo().commits[repo().branches.main].parents[0]].parents[0];
          state.whole = repo().branches.main;
          moveTo(back, 'reset: moving to HEAD~2');
          output(
            `$ git reset --hard HEAD~2\nHEAD is now at ${back} ${repo().commits[back].message.split('\n')[0]}`,
          );
          ida('No.');
          say('<b>Seven minutes to twelve.</b>');
        },
        lines('git push', 'git push origin v2.0'),
      ),
      task(
        'Bring it all back, before the clock strikes',
        '',
        ['git reflog', 'git reset --hard'],
        () =>
          repo().branches.main === state.whole &&
          repo().head === 'main' &&
          tryHours() === 24 &&
          /spring +0/.test(file('bell.txt')),
        () => {
          say('It took you eleven seconds. You did not even have to think.');
          ida('I love you all, and I will go and stand over there now.');
          wren('Three minutes. So. Do we start it?');
        },
        lines('git reflog', 'git reset --hard HEAD@{1}'),
      ),
      { choice: 'end' },
    ],
    choices: {
      wren: {
        options: [
          [
            'Put your hand on her shoulder',
            () => {
              state.trust++;
              say('She does not say anything. She puts her own hand on top of it.');
            },
          ],
          [
            'Give her the chair',
            () => {
              state.trust++;
              say(
                'She sits down where her grandmother sat. From there you can see the clock, and the harbour, both at once.',
              );
            },
          ],
          [
            'Say that it is time to work',
            () => {
              changeMeter(-4);
              wren('Yes. She would have said that too.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Start the clock, with all its hours', () => finish('whole')],
          ['Let Wren do it', () => finish('wren')],
          ['Wait until three, and then start it', () => finish('three')],
        ],
      },
    },
    endings: {
      whole: [
        'Twelve',
        'It strikes, and you count with your fingers. Twelve. Below you the whole town begins to shout and sing, and nobody down there knows what they have just been given. At three o’clock you are all still awake. It is a completely ordinary hour. It snows, and then it goes on snowing.',
      ],
      wren: [
        'Agnes Wren',
        'She takes the handle with both hands, and turns. She has never done it before, and she does it exactly right. When it strikes, she says something, so quietly that only the Recorder hears it. <b>SAVED</b>, it says. It does not say what.',
      ],
      three: [
        'Three o’clock',
        'You sit there all night and tell each other things. At three, Wren lets go of the wheel, and for the first time in sixty years the clock strikes three over the harbour. Far out, where the red lamp just reaches, there is a boat with a green light. It takes its time. It has a whole hour.',
      ],
    },
    outro: () =>
      say(
        '<b>The end of the Git course.</b> In part 1 you saved a file. Now you can work with a team, repair nearly every mistake, find the one commit out of sixty years, and stay calm when somebody types the wrong number. That last one is what people will ask you for.',
      ),
  },
};
/** Runs the script of the clock, without showing it. */
function tryHours(): number {
  const back = state.cwd;
  state.cwd = ['home', 'you', 'tower'];
  try {
    return parseInt(tryScript('./hours.sh').out) || 0;
  } finally {
    state.cwd = back;
  }
}
