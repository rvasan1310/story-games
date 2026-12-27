import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { sha256 } from '../../src/engine/sha256';

it('matches the real SHA-256', () => {
  for (const text of [
    '',
    'penguin1',
    'a'.repeat(55),
    'a'.repeat(64),
    'zürich 🐧',
    'line one\nline two\n',
  ])
    expect(sha256(text)).toBe(createHash('sha256').update(text).digest('hex'));
});
