/**
 * Runs hundreds of lines in our small bash, and compares every answer with the real one.
 * bash-answers.json comes from tests/unit/real/bash.py, which runs the same lines in bash 5.2 with
 * the GNU tools. Run it again after you change bash-lines.json.
 */
import { expect, it } from 'vitest';
import { parse, SyntaxProblem } from '../../src/engine/bash/parse';
import { Exit, freshSteps, runList, type Io } from '../../src/engine/bash/run';
import { setState, state } from '../../src/engine/state';
import answers from './real/bash-answers.json';
import groups from './real/bash-lines.json';
import { computer } from './helpers/computer';

/** Runs one line. The output goes to a pipe, so ls prints one name on each line. */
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
  try {
    state.code = runList(parse(line), io);
  } catch (signal) {
    if (signal instanceof SyntaxProblem) return [`bash: ${signal.message}\n`, 2];
    if (signal instanceof Exit) return [out, signal.code];
    throw signal;
  }
  return [out, state.code];
}

/** Things that are different on purpose, or that depend on the version of the tool. */
const tidy = (answer: string) =>
  answer
    .replace(/bash: line \d+: /g, 'bash: ')
    .replace(/^(\S+\.sh): line \d+: /gm, '$1: ')
    .replace(/^m?awk: .*(\n.*)?$/s, 'awk complains\n');

/** A real disk has its own order, so for these only the lines have to be the same. */
const anyOrder = (line: string, answer: string) =>
  /\bfind\b|grep -r|\btar\b/.test(line) ? answer.split('\n').sort().join('\n') : answer;

groups.forEach((lines, n) => {
  it(`group ${n + 1} does what the real bash does`, () => {
    setState(computer());
    const wrong: unknown[] = [];
    lines.forEach((line, i) => {
      const [text, code] = type(line);
      const [realText, realCode] = answers[n][i] as [string, number];
      const same = anyOrder(line, tidy(text)) === anyOrder(line, tidy(realText));
      if (!same || code !== realCode)
        wrong.push({ line, ours: [text, code], real: [realText, realCode] });
    });
    expect(wrong.map((one) => JSON.stringify(one))).toEqual([]);
  });
});
