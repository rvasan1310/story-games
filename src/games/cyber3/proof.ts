/** bc and sha256sum, for the last day. */
import { sha256 } from '../../engine/sha256';
import { emit, fail, find } from '../../engine/shell';

/** Adds, takes away, multiplies and divides, with brackets. Like bc, it cuts divisions to whole numbers. */
export function calculate(sum: string): string {
  const parts = sum.match(/\d*\.\d+|\d+\.?|[-+*/()]|\S/g) || [];
  const places = (text: string) => (text.split('.')[1] || '').length;
  let at = 0;
  const wrong = () =>
    fail(
      '(standard_in) 1: syntax error',
      'Only numbers and signs. Times is a star, and there are no commas: <code>echo "20000 * 0.25" | bc</code>',
    );
  const value = (): [number, number] => {
    const part = parts[at++];
    if (part === '-') {
      const [n, scale] = value();
      return [-n, scale];
    }
    if (part === '(') {
      const inside = add();
      if (parts[at++] !== ')') wrong();
      return inside;
    }
    if (!part || !/^[\d.]+$/.test(part)) wrong();
    return [+part, places(part)];
  };
  const times = (): [number, number] => {
    let [n, scale] = value();
    while (parts[at] === '*' || parts[at] === '/') {
      const sign = parts[at++];
      const [m, other] = value();
      if (sign === '/') {
        if (!m) fail('Runtime error (func=(main), adr=5): Divide by zero');
        [n, scale] = [Math.trunc(n / m), 0];
      } else {
        const digits = Math.min(scale + other, Math.max(scale, other));
        [n, scale] = [Math.trunc(+(n * m * 10 ** digits).toFixed(4)) / 10 ** digits, digits];
      }
    }
    return [n, scale];
  };
  const add = (): [number, number] => {
    let [n, scale] = times();
    while (parts[at] === '+' || parts[at] === '-') {
      const sign = parts[at++];
      const [m, other] = times();
      [n, scale] = [sign === '+' ? n + m : n - m, Math.max(scale, other)];
    }
    return [n, scale];
  };
  const [result, scale] = add();
  if (at < parts.length) wrong();
  return result.toFixed(scale).replace(/^(-?)0\./, '$1.');
}

export const proofTools: Record<string, (args: string[], piped?: string) => string> = {
  bc(_, piped) {
    if (piped === undefined)
      fail(
        'bc waits for you to type a sum.',
        'Hand it one with a pipe: <code>echo "20000 * 0.25" | bc</code>',
      );
    return calculate(piped!);
  },

  sha256sum(args) {
    const names = args.filter((arg) => arg[0] !== '-');
    if (!names.length)
      fail('sha256sum: missing file', 'Which list? <code>sha256sum -c evidence.sha256</code>');
    const read = (name: string) => {
      const found = find(name);
      if (found.err)
        fail(`sha256sum: ${name}: ${found.err}`, 'Check the name with <code>ls</code>.');
      if (found.n.d) fail(`sha256sum: ${name}: Is a directory`);
      return found.n.t as string;
    };
    if (!args.some((arg) => arg === '-c' || arg === '--check'))
      return names.map((name) => `${sha256(read(name))}  ${name}`).join('\n');
    const rows = read(names[0])
      .split('\n')
      .map((row) => row.match(/^([0-9a-f]{64}) [ *](.+)$/))
      .filter(Boolean) as RegExpMatchArray[];
    if (!rows.length)
      fail(
        `sha256sum: ${names[0]}: no properly formatted SHA256 checksum lines found`,
        'The fingerprints are in <code>evidence.sha256</code>.',
      );
    const files = rows.map(([, hash, name]) => ({ name, good: sha256(read(name)) === hash }));
    const bad = files.filter((file) => !file.good).length;
    emit('check', { files });
    return (
      files.map(({ name, good }) => `${name}: ${good ? 'OK' : 'FAILED'}`).join('\n') +
      (bad
        ? `\nsha256sum: WARNING: ${bad} computed checksum${bad > 1 ? 's' : ''} did NOT match`
        : '')
    );
  },
};
