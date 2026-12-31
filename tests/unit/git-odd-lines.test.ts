/** Git in the stories: it never breaks, whatever people type, and a saved game plays the same again. */
import { expect, it } from 'vitest';
import { games } from '../../src/games';
import { commands } from '../../src/engine/git/commands';
import { repo } from '../../src/engine/git/game';
import { setGame, setState, startLog, state } from '../../src/engine/state';
import { said } from './helpers/page';
import groups from './real/git-lines.json';

function begin(id: string, n: number) {
  const game = games[id];
  setGame(game);
  startLog({});
  setState({
    chapter: n,
    step: 0,
    meter: 9999,
    trust: 0,
    carry: {},
    chips: [],
    task: null,
    choice: null,
    over: false,
    ...game.newState(game.chapters[n]),
  });
}

const odd = [...Object.keys(commands), 'nothing', 'pr'].flatMap((name) =>
  [
    '',
    'nothing',
    'main',
    'HEAD~1',
    'HEAD~99',
    'origin/main',
    '--abort',
    '--continue',
    '--skip',
    '-x',
    '-m',
    '-- nothing',
    '-i main',
    '.',
    'pop',
    'main..nothing',
    '-d main',
    '@{9}',
  ].map((rest) => `git ${name} ${rest}`),
);
const pulls = [
  'create',
  'view',
  'view 9',
  'merge',
  'merge 1 --merge',
  'diff',
  'review 1',
  'list',
  'x',
  '',
].map((rest) => `gh pr ${rest}`);

it.each([
  ['git2', 1],
  ['git2', 3],
  ['git2', 5],
  ['git3', 2],
  ['git3', 3],
  ['git3', 5],
])('nothing breaks %s, chapter %i', (id, n) => {
  const broken: string[] = [];
  for (const lines of [...groups, odd, pulls]) {
    begin(id, n);
    for (const line of lines) {
      said.length = 0;
      let crash = '';
      try {
        games[id].run(line);
        for (let i = 0; state.editor && i < 5; i++) games[id].run('^X');
        games[id].scene();
        games[id].extraChips!();
      } catch (error: any) {
        crash = error.stack.split('\n').slice(0, 3).join(' ');
      }
      if (crash || /undefined|NaN|\[object/.test(said.join(' ')))
        broken.push(`${line}: ${crash || said.join(' ').slice(0, 200)}`);
      if (crash) begin(id, n);
    }
  }
  expect(broken).toEqual([]);
});

it('the codes of the commits are the same when a saved game is played again', () => {
  const play = () => {
    begin('git2', 2);
    games.git2.chapters[2].intro();
    [
      'git add night.txt',
      'git commit -m "Wet"',
      'git push',
      'git pull --no-edit',
      'echo x >> boats.txt',
      'git commit -am "More"',
      'git push',
    ].forEach((line) => games.git2.run(line));
    return repo().order;
  };
  const first = play();
  begin('linux4', 2);
  games.linux4.run('ls');
  expect(first.length).toBeGreaterThan(8);
  expect(play()).toEqual(first);
});
