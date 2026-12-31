/**
 * Runs hundreds of lines in our own Git, and compares every answer with the real one.
 * git-answers.json comes from tests/unit/real/git.py, which runs the same lines in Git 2.43.
 */
import { expect, it } from 'vitest';
import { parse } from '../../src/engine/bash/parse';
import { freshSteps, runList, type Io } from '../../src/engine/bash/run';
import { at } from '../../src/engine/bash/files';
import { emptyRepo, past } from '../../src/engine/git';
import { setState, state } from '../../src/engine/state';
import '../../src/engine/bash/text';
import answers from './real/git-answers.json';
import groups from './real/git-lines.json';
import { computer } from './helpers/computer';

const start = () => {
  setState({
    ...computer(),
    now: at(4, 12),
    gitconfig: { 'user.name': 'you', 'user.email': 'you@tower.example' },
  });
  state.now -= 1;
  state.hub = {
    '/srv/hub/empty.git': emptyRepo(),
    '/srv/hub/case.git': past(at(4, 10), [
      ['you', 'Open the case', { 'notes.txt': 'first\nsecond\nthird\n', 'README.md': 'hello\n' }],
      ['you', 'Add a clue', { 'README.md': 'hello\nclue\n' }],
    ]),
  };
};
function type(line: string): [string, number] {
  let out = '';
  const io: Io = {
    in: { text: '', at: 0 },
    screen: false,
    out: (more) => (out += more),
    err: (more) => (out += more),
  };
  freshSteps();
  state.read = [];
  state.tips = [];
  state.now += 1;
  state.code = runList(parse(line), io);
  return [out, state.code];
}

/** Every commit has another name in the real Git. So the first one that we see is called 1. */
function tidy(names: Map<string, string>) {
  return (answer: string) =>
    answer
      .replace(/Rebasing \(\d+\/\d+\)\r?\n?/g, '')
      .replace(/^[ \r]*\n?\s*(?=Successfully rebased)/gm, '')
      .replace(/\r/g, '')
      .replace(/^( ?Date: +).*$/gm, '$1...')
      .replace(/\d{4}-\d\d-\d\d \d\d:\d\d:\d\d \+0000/g, 'then')
      .replace(/^index .*$/gm, 'index')
      .replace(/^(@@@ .* @@@).*$/gm, '$1')
      // On a screen these two lines come in this order. In a pipe they do not.
      .replace(/^(Switched to a new branch .*)\n(branch .* set up .*)$/m, '$2\n$1')
      .replace(/(?<![\w])(\^?|(?<=-)g)([0-9a-f]{7,40})(?![\w])/g, (whole, sign, id) => {
        if (/^\d+$/.test(id) && id.length < 7) return whole;
        const short = id.slice(0, 7);
        if (!names.has(short)) names.set(short, String(names.size + 1));
        return `${sign}<${names.get(short)}>`;
      })
      // Ours keeps one list of settings. The real one has a list for you, and one for the project.
      .replace(/^user\.name=you\n(?=user\.name)/m, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n+$/, '');
}

groups.forEach((lines, n) => {
  it(`group ${n + 1} does what the real Git does`, () => {
    start();
    const [ours, real] = [tidy(new Map()), tidy(new Map())];
    const wrong: unknown[] = [];
    lines.forEach((line, i) => {
      const [text, code] = type(line);
      const [realText, realCode] = answers[n][i] as [string, number];
      const [a, b] = [ours(text), real(realText)];
      if (a !== b || code !== realCode) wrong.push({ line, ours: [a, code], real: [b, realCode] });
    });
    if (process.env.SHOW && wrong.length)
      console.log(JSON.stringify([n + 1, wrong], null, 1).replace(/\\n/g, '\n     '));
    expect(wrong.map((one) => JSON.stringify(one))).toEqual([]);
  });
});
