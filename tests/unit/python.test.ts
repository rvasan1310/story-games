import { describe, expect, it } from 'vitest';
import { runPython } from '../../src/engine/python';
import answers from './real/python-answers.json';

interface Answer {
  code: string;
  out: string;
  error: string;
  input?: string[];
  files?: Record<string, string>;
  after?: Record<string, string>;
}

/** python-answers.json holds small programs and what real Python 3 did with them: see real/python.py. */
describe('our Python gives the same answers as real Python', () => {
  for (const { code, out, error, input, files, after } of answers as Answer[])
    it(code.split('\n')[0].slice(0, 60) || 'blank first line', () => {
      const result = runPython(code, {}, { input, files });
      expect(result.out).toBe(out);
      expect(result.err ? `${result.err.t}: ${result.err.m}`.replace(/: $/, '') : '').toBe(error);
      if (after) expect(result.files).toEqual(after);
    });
});

it('stops a loop that never ends', () => {
  expect(runPython('while True:\n    pass').err.t).toBe('Stopped');
});
