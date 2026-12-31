/**
 * Plays Linux part 3 and 4, Git part 2 and 3, and Networking part 3 and 4, without a browser: every task must accept its own hint, and must not
 * accept a line that does nothing. The play tests do the same with a real screen, only slower.
 */
import { describe, expect, it } from 'vitest';
import { setGame, setState, startLog, state } from '../../src/engine/state';
import { tools } from '../../src/engine/bash/run';
import { games } from '../../src/games';
import { said } from './helpers/page';
import groups from './real/bash-lines.json';
import { computer } from './helpers/computer';

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
export const hints = (task: any): string[] =>
  task.hintText
    ? [...task.hintText().matchAll(/<code>(.*?)<\/code>/gs)].map((m: any) => plain(m[1]))
    : [task.hint];

/** What the player would write in the editor. */
const filled = ({ fill }: any): string => (typeof fill === 'function' ? fill() : fill);

const wrongLines = ['ls', 'pwd', 'echo hello', 'cat nothing', 'true'];
for (const id of ['linux3', 'linux4', 'git2', 'git3', 'net3', 'net4'].filter((id) => games[id]))
  describe(id, () => {
    for (const [n, chapter] of Object.entries(games[id].chapters))
      it(`chapter ${n}: every hint works, and nothing passes by accident`, () => {
        const game = games[id];
        setGame(game);
        startLog({});
        setState({
          chapter: +n,
          step: 0,
          meter: 62,
          trust: 0,
          carry: {},
          chips: [],
          task: null,
          choice: null,
          over: false,
          ...game.newState(chapter),
        });
        chapter.intro();
        for (const step of chapter.steps!) {
          if (typeof step === 'function') {
            step();
            continue;
          }
          if ('choice' in step) {
            const choice = chapter.choices[step.choice];
            if (step !== chapter.steps!.at(-1)) choice.options.forEach(([, does]) => does());
            continue;
          }
          let passed = false;
          state.task = {
            ...step,
            onPass: (a: any) => {
              passed = true;
              step.onPass?.(a);
            },
            learn: [],
            goal: step.goal,
          };
          state.step = 99;
          step.onStart?.();
          for (const line of wrongLines) if (line !== step.hint) game.run(line);
          expect(passed, `"${step.goal}" accepts anything`).toBe(false);
          said.length = 0;
          const typed = hints(step);
          // Some tasks take a few rounds, such as git bisect. The hint changes with every one.
          for (let round = 0; round < 6 && !passed; round++)
            for (const line of round ? hints(step) : typed) {
              if (passed) break;
              game.run(line);
              while (state.editor) game.run(`^OX\n${filled(step)}`);
            }
          expect(
            passed,
            `${step.goal}\n${typed.join('\n')}\n${said.map(plain).slice(-8).join('\n')}`,
          ).toBe(true);
          if (state.running) game.run('^C');
          expect(said.join(' '), step.goal).not.toMatch(/undefined|NaN|\[object/);
        }
      });
  });

it('no command can break the game, whatever people type', () => {
  setGame(games.linux3);
  startLog({});
  const odd = Object.keys(tools).flatMap((name) => [
    name,
    `${name} --help`,
    `${name} -x`,
    `${name} zzz`,
    `${name} . /`,
    `${name} -r`,
    `echo hi | ${name}`,
    `${name} 1 2 3`,
    `sudo ${name} x`,
  ]);
  const start = () =>
    setState({
      chapter: 1,
      step: 0,
      meter: 9999,
      chips: [],
      task: null,
      choice: null,
      over: false,
      ...computer(),
    });
  const broken: string[] = [];
  for (const lines of [...groups, odd]) {
    start();
    for (const line of lines) {
      said.length = 0;
      let crash = '';
      try {
        games.linux3.run(line);
        if (state.running) games.linux3.run('^C');
        if (state.editor) games.linux3.run('^X');
      } catch (error: any) {
        crash = error.stack.split('\n').slice(0, 3).join(' ');
        setState({ ...state, running: null, editor: null });
      }
      if (crash || /undefined|NaN|\[object/.test(said.join(' ')))
        broken.push(`${line}: ${crash || plain(said.join(' ')).slice(0, 200)}`);
    }
  }
  expect(broken).toEqual([]);
});

/** Other good ways, and mistakes that people make. true means that it passes. */
const WAYS: [string, number, string, (string | { save: string })[], true | RegExp][] = [
  ['linux3', 1, 'Copy all four', ['cp photo-01.jpg photo-02.jpg ~/rescue/photos'], /2 of 4/],
  ['linux3', 1, 'Copy all four', ['cp /station/photo* /home/you/rescue/photos/'], true],
  ['linux3', 1, 'Move all four', ['cp log* ~/rescue/logs'], /mv/],
  ['linux3', 1, 'Move all four', ['cd ~/rescue/logs', 'mv /station/log-0?.txt .'], true],
  ['linux3', 1, 'Delete the folder', ['rm junk'], /-r/],
  ['linux3', 1, 'Copy the whole folder', ['cp crew ~/rescue'], /-r/],
  ['linux3', 2, 'pump.conf in nano', ["sed -i 's/ice/thaw/' pump.conf"], true],
  ['linux3', 2, 'pump.conf in nano', ['nano pump.conf', { save: 'mode=thaw\n' }], /speed=2/],
  ['linux3', 2, 'newest file first', ['ls -l logs'], /sort by time/],
  ['linux3', 2, 'newest file first', ['cd logs', 'ls -l -t'], true],
  ['linux3', 3, 'biggest number', ['cut -d, -f4 doors.csv | uniq -c'], /next to each other/],
  [
    'linux3',
    3,
    'biggest number',
    ["awk -F, '{n[$4]++} END {for (k in n) print n[k], k}' doors.csv | sort -rn"],
    true,
  ],
  ['linux3', 3, 'last person', ['grep -i lake doors.csv | tail -1'], true],
  ['linux3', 3, 'error" or "beacon', ['grep "error|beacon" system.log'], /-E/],
  ['linux3', 3, 'error" or "beacon', ['egrep "beacon|error" system.log'], true],
  ['linux3', 4, 'crew.txt is one', ["sed 's/,/\\n/g' crew.txt"], true],
  ['linux3', 4, 'crew.txt is one', ["tr ',' '\\n' crew.txt"], /pipe/],
  ['linux3', 4, 'thinner than', ['awk $2 < 100 ice.txt'], /quotes/],
  ['linux3', 4, 'lake.conf', ["sed 's/ice/water/' lake.conf"], /-i/],
  ['linux3', 4, 'all four notes', ["find . -name '*.note' -exec cat {} \\;"], true],
  ['linux3', 4, 'all four notes', ["cat $(find . -name '*.note')"], true],
  ['linux3', 5, 'heron in a variable', ['code = heron'], /spaces/],
  ['linux3', 5, 'heron in a variable', ['code=heron', 'echo code'], /\$/],
  ['linux3', 5, 'heron in a variable', ['code=heron; echo $code'], true],
  ['linux3', 5, 'tune 7', ['code=heron /station/tools/tune 7'], true],
  ['linux3', 5, 'your PATH', ['PATH=/station/tools'], /old PATH/],
  ['linux3', 5, 'Hide the errors', ['tune all > /dev/null'], /2>/],
  ['linux3', 5, 'night.txt', ['tune all 2>&1 > night.txt'], /order/],
  ['linux3', 5, 'night.txt', ['tune all &> night.txt'], true],
  ['linux3', 5, 'only if that went well', ['tune 7; echo awake'], /&&/],
  ['linux4', 1, 'PID) of snake', ['pgrep snake'], true],
  ['linux4', 1, 'does not listen', ['kill 1877'], /kill -9/],
  ['linux4', 1, 'does not listen', ['pkill -9 atlas'], true],
  ['linux4', 1, 'Which folder', ['cd /station; du -h -d 1 | sort -h'], /Those are|order/],
  ['linux4', 1, 'biggest? Put it last', ['cd /station', 'du -sh * | sort -h'], true],
  ['linux4', 1, 'survey.sh behind', ['./survey.sh', '^C'], /&/],
  ['linux4', 1, 'listen.sh', ['./listen.sh &'], /nohup/],
  ['linux4', 2, 'answer.tar.gz', ['tar czf answer.tar.gz letters'], /Both folders/],
  ['linux4', 2, 'answer.tar.gz', ['tar -zcvf answer.tar.gz photos letters'], true],
  ['linux4', 2, 'Make a link', ['cp reports/april/today.txt today'], /copy/],
  ['linux4', 2, 'Make a link', ['ln -s today reports/april/today.txt'], /./],
  ['linux4', 2, 'songs.zip', ['zip songs.zip songs'], /-r/],
  ['linux4', 3, 'photo-01', ['scp photo-01.jpg guest@heron'], /:/],
  ['linux4', 3, 'photo-01', ['rsync photo-01.jpg guest@10.4.0.9:/home/guest/photos/'], true],
  ['linux4', 3, 'folder photos', ['scp -r photos guest@heron:'], true],
  [
    'linux4',
    4,
    'alarm.sh: if',
    ['nano alarm.sh', { save: 'if [-f /station/alarm]; then\necho ALARM\nelse\necho quiet\nfi' }],
    /air/,
  ],
  [
    'linux4',
    4,
    'alarm.sh: if',
    ['nano alarm.sh', { save: 'if [ -f alarm ]\nthen echo ALARM\nelse echo quiet' }],
    /cannot read|fi/,
  ],
  [
    'linux4',
    4,
    'alarm.sh: if',
    ['nano alarm.sh', { save: '[[ -e /station/alarm ]] && echo ALARM || echo quiet' }],
    true,
  ],
  [
    'linux4',
    4,
    'water.sh',
    [
      'nano water.sh',
      {
        save: 'level=$(cat /station/level.txt)\nif [ $level > 80 ]; then echo HIGH; else echo fine; fi',
      },
    ],
    /./,
  ],
  [
    'linux4',
    4,
    'water.sh',
    [
      'vim water.sh',
      { save: 'read n < level.txt\nif (( n > 80 )); then echo HIGH; else echo fine; fi' },
    ],
    true,
  ],
  [
    'linux4',
    4,
    'water.sh',
    [
      'vim water.sh',
      { save: 'if [ "$(cat level.txt)" -ge 80 ]; then echo HIGH; else echo fine; fi' },
    ],
    /exactly 80/,
  ],
  [
    'linux4',
    4,
    'call.sh',
    ['nano call.sh', { save: 'if [ -z "$1" ]; then echo "who?"; fi\necho "calling $1"' }],
    /exit 1/,
  ],
  [
    'linux4',
    4,
    'call.sh',
    [
      'nano call.sh',
      { save: 'if [ $# -eq 0 ]; then\n echo who?\n exit 1\nelse\n echo calling $1\nfi' },
    ],
    true,
  ],
  ['linux4', 4, 'place: number', ['awk \'{print $1 ": " $2}\' levels.txt'], true],
  ['linux4', 5, 'Find the file', ['find / -size +1G 2>/dev/null'], true],
  ['linux4', 5, 'Find the file', ['du -sh /station/*'], /var/],
  [
    'linux4',
    5,
    'watch.sh: say',
    [
      'nano ~/watch.sh',
      {
        save: 'p=$(df / | awk \'NR==2 {print $5}\')\nif [ "$p" -gt 90 ]; then echo FULL; else echo OK; fi',
      },
    ],
    /%/,
  ],
  [
    'linux4',
    5,
    'watch.sh: say',
    [
      'nano ~/watch.sh',
      {
        save: "p=$(df / | awk 'NR==2 {print $5}')\nif [ ${p%\\%} -gt 90 ]; then echo FULL; else echo OK; fi",
      },
    ],
    true,
  ],
  ['linux4', 5, 'folder crew', ['tar czf crew.tar.gz crew', 'scp crew.tar.gz guest@heron:'], true],
  ['git2', 1, 'Tell Git your email', ['git config --global user.email sam'], /@/],
  ['git2', 1, 'Copy the shared case', ['git clone git@hub:tower/museum.git case'], true],
  ['git2', 1, 'Add a line to boats', ['echo "Wednesday 6" > boats.txt'], /two arrows/],
  ['git2', 1, 'Save it, with a message', ['git add .', 'git commit -m "Wednesday"'], true],
  ['git2', 1, 'Save it, with a message', ['git commit -a', { save: 'Six boats\n' }], true],
  [
    'git2',
    1,
    'Save it, with a message',
    ['git commit -a', { save: '# nothing\n' }],
    /empty commit message/,
  ],
  ['git2', 1, 'Send your commit', ['git push origin main'], true],
  ['git2', 2, 'without changing your own', ['git pull --no-edit'], true],
  ['git2', 2, 'Read which commits', ['git log origin/main..main'], /other way round/],
  ['git2', 2, 'Read which commits', ['git log ..origin/main -p'], true],
  ['git2', 2, "Bring Wren's", ['git pull', { save: 'Merge the door\n' }], true],
  ['git2', 2, "Bring Wren's", ['git pull --rebase'], true],
  ['git2', 2, "Bring Wren's", ['git merge origin/main -m "Together"'], true],
  [
    'git2',
    2,
    'Repair boats.txt',
    ['nano boats.txt', { save: 'Sunday\n<<<<<<< HEAD\nThursday 7 boats' }],
    /mark/,
  ],
  [
    'git2',
    2,
    'Repair boats.txt',
    ["sed -i '/^[<=>]/d; /Thursday.*6/d' boats.txt", 'cat boats.txt'],
    true,
  ],
  ['git2', 3, 'Start a branch', ['git checkout -b camera'], true],
  ['git2', 3, 'Send the new branch', ['git push origin camera'], /-u/],
  ['git2', 3, 'Send the new branch', ['git push'], /push -u origin camera/],
  ['git2', 3, 'Open a pull request', ['gh pr create --fill'], true],
  ['git2', 3, 'Merge your own', ['gh pr merge 1 --squash --delete-branch'], true],
  [
    'git2',
    3,
    'Take the branch camera away',
    ['git switch camera', 'git branch -d camera'],
    /standing on it/,
  ],
  ['git2', 4, 'Write .gitignore', ['echo "*" > .gitignore'], /notes are hidden/],
  ['git2', 4, 'Write .gitignore', ['echo "camera.log" > .gitignore'], /frames/],
  ['git2', 4, 'Write .gitignore', ["printf '*.log\\nframes\\n.env\\n' > .gitignore"], true],
  ['git2', 4, 'Make Git forget', ['git rm codes.txt'], /--cached/],
  ['git2', 4, 'Rename night.txt', ['mv night.txt nights.txt'], /git add -A/],
  ['git2', 4, 'Rename night.txt', ['mv night.txt nights.txt', 'git add -A'], true],
  ['git2', 5, 'list all branches', ['git branch -a'], /git fetch/],
  ['git2', 5, 'list all branches', ['git fetch', 'git branch'], /-a/],
  ['git2', 5, 'Read letter.txt', ['git show origin/nora:letter.txt'], true],
  [
    'git2',
    5,
    'Start a branch called report',
    ['git switch main', 'git switch -c report'],
    /old main/,
  ],
  ['git3', 1, 'Repair the message', ['git commit --amend', { save: 'Oil the big wheel\n' }], true],
  ['git3', 1, 'Repair the message', ['git commit --allow-empty -m "Oil"'], /two commits/],
  ['git3', 1, 'Put bolts.txt', ['git commit -am "bolts"'], /commit of its own/],
  ['git3', 1, 'Put bolts.txt', ['git commit -a --amend --no-edit'], true],
  ['git3', 1, 'Take cake.txt', ['git reset cake.txt'], true],
  ['git3', 1, 'last three commits', ['git reset HEAD~3'], true],
  ['git3', 1, 'last three commits', ['git reset --hard HEAD~3'], /--soft/],
  [
    'git3',
    1,
    'last three commits',
    ['git reset --hard HEAD~3', 'git reset --hard ORIG_HEAD', 'git reset --soft HEAD~3'],
    true,
  ],
  ['git3', 2, 'Get all five', ['git reset --hard ORIG_HEAD'], true],
  ['git3', 2, 'Get all five', ['git reset --hard HEAD@{2}'], /pen/],
  ['git3', 2, 'Go to the commit', ['git switch HEAD~4'], /--detach/],
  ['git3', 2, 'Go to the commit', ['git checkout HEAD~4', 'cat diary.txt'], true],
  ['git3', 3, 'chime on top', ['git merge main -m "merge"'], /one line/],
  ['git3', 3, 'careful way', ['git push --force origin chime'], true],
  [
    'git3',
    3,
    'one commit out of the four',
    ['git switch ropes', 'git reset --soft main', 'git commit -m "All ropes"'],
    /what Ida did on main/,
  ],
  ['git3', 4, 'Test with ./hours.sh', ['git bisect run ./hours.sh'], true],
  [
    'git3',
    4,
    'Test with ./hours.sh',
    ['git bisect bad', 'git bisect bad', 'git bisect bad', 'git bisect bad', 'git bisect bad'],
    /start again/,
  ],
  ['git3', 5, 'Bring only', ['git merge origin/agnes -m "all"'], /silent/],
  ['git3', 5, 'Undo "Tighten', ['git revert HEAD --no-edit'], /something else/],
  ['git3', 5, 'Put the tag', ['git tag v2.0'], /without a message/],
  ['git3', 5, 'Send main and the tag', ['git push'], /tag is not/],
  [
    'net4',
    1,
    'straight to Tern',
    ['ssh sorrel', 'conf t', 'ip route 10.3.0.0/16 10.0.13.2'],
    /old line/,
  ],
  [
    'net4',
    1,
    'straight to Tern',
    [
      'ssh sorrel',
      'conf t',
      'no ip ro 10.3.0.0/16 10.0.12.2',
      'ip ro 10.3.0.0 255.255.0.0 10.0.13.2',
    ],
    true,
  ],
  [
    'net4',
    1,
    'way back to you',
    ['exit', 'ssh tern', 'conf t', 'ip route 10.1.0.0/16 10.0.12.1'],
    /not that one/,
  ],
  [
    'net4',
    1,
    'all three',
    [
      'end',
      'exit',
      'ssh sorrel',
      'conf t',
      'router ospf',
      'network 10.0.0.0/8 area 0',
      'do wr',
      'end',
      'exit',
      'ssh brae',
      'conf t',
      'router ospf',
      'network 10.0.0.0/8 area 1',
      'end',
      'exit',
      'ssh tern',
      'conf t',
      'router ospf',
      'network 10.0.0.0/8 area 0',
    ],
    /area has to be/,
  ],
  [
    'net4',
    2,
    'it is 64510',
    [
      'ssh sorrel',
      'conf t',
      'router bgp 64500',
      'no neighbor 192.0.2.1',
      'neighbor 192.0.2.1 remote-as 64510',
    ],
    true,
  ],
  [
    'net4',
    2,
    'two halves',
    [
      'exit',
      'ssh sorrel',
      'conf t',
      'router bgp 64500',
      'address-family ipv4 unicast',
      'network 203.0.113.0/25',
      'network 203.0.113.128/25',
    ],
    /does not have it/,
  ],
  [
    'net4',
    3,
    'as short as you can',
    ['sudo ip -6 addr add 2001:db8:13:1:0:0:0:9/64 dev eth0'],
    true,
  ],
  [
    'net4',
    3,
    'as short as you can',
    ['sudo ip -6 addr add 2001:db8:13::9/64 dev eth0'],
    /block by block/,
  ],
  ['net4', 3, 'the school over IPv6', ['curl -6 school.islands.example'], true],
  [
    'net4',
    4,
    'read its certificates again',
    ['ssh records', 'sudo systemctl restart nginx', 'exit', 'curl https://records.islands.example'],
    true,
  ],
  [
    'net4',
    4,
    'wg0.conf, with',
    ['nano wg0.conf', { save: '[Interface]\nAddress = 10.66.0.9/24\n' }],
    /PrivateKey/,
  ],
  [
    'net4',
    5,
    'upstream list',
    ['nano /etc/nginx/nginx.conf', { save: 'events { }\n' }],
    /three servers/,
  ],
  ['net4', 5, 'until you have heard', ['curl http://radio.islands.example'], /old list/],
];
it.each(WAYS)('%s, chapter %i, %s: %j', (id, n, goal, lines, want) => {
  const game = games[id];
  setGame(game);
  startLog({});
  const chapter = game.chapters[n];
  setState({
    chapter: n,
    step: 0,
    meter: 9999,
    trust: 0,
    carry: {},
    chips: [],
    choice: null,
    over: false,
    ...game.newState(chapter),
    task: null,
  });
  chapter.intro();
  let passed = false;
  for (const step of chapter.steps!) {
    if (typeof step === 'function') step();
    if (typeof step === 'function' || 'choice' in step) continue;
    const mine = step.goal.includes(goal);
    passed = false;
    state.step = 99;
    state.task = {
      ...step,
      learn: [],
      onPass: (a: any) => {
        if (!mine || id.startsWith('git')) step.onPass?.(a);
        passed = true;
      },
    };
    said.length = 0;
    if (!mine) {
      if (typeof step.onStart === 'function') step.onStart();
      for (const line of hints(step)) {
        game.run(line);
        while (state.editor) game.run(`^OX\n${filled(step)}`);
      }
      if (state.running) game.run('^C');
      continue;
    }
    for (const line of lines)
      if (!passed) game.run(typeof line === 'string' ? line : `^OX\n${line.save}`);
    const text = plain(said.join('\n'));
    expect(passed, text).toBe(want === true);
    if (want !== true) expect(text.split('\n').slice(1).join('\n')).toMatch(want);
    return;
  }
  throw new Error('no such goal');
});
