import { describe, expect, it } from 'vitest';
import { runPython } from '../../src/engine/python';
import answers from './python-answers.json';

/** python-answers.json holds small programs and what real Python 3 did with them. */
describe('our Python gives the same answers as real Python', () => {
  for (const { code, out, error } of answers)
    it(code.split('\n')[0].slice(0, 60) || 'blank first line', () => {
      const result = runPython(code);
      expect(result.out).toBe(out);
      expect(result.err ? `${result.err.t}: ${result.err.m}` : '').toBe(error);
    });
});

it('stops a loop that never ends', () => {
  expect(runPython('while True:\n    pass').err.t).toBe('Stopped');
});
