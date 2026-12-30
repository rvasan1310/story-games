/** What the commands of The Night Shift do. See engine/draw.ts. */
import { bars, flow, node, row, rowsOf, shut } from '../../engine/draw';
import { arrow, b } from '../../engine/show';
import type { Draw } from '../../types';
import { drawings as part1 } from '../cyber/drawings';

export const drawings: Record<string, Draw> = {
  ...part1,
  /** Counting is easier to see than to read, so the end of a long pipe becomes a chart. */
  pipe(shown, data) {
    const names = data.stages.map(({ words }: { words: string[] }) => words[0]);
    if (!names.includes('uniq')) return;
    const rows = rowsOf(data.stages.at(-1).text).map((line) => {
      const [, n, name] = line.match(/^\s*(\d+)\s+(.*)$/) || [];
      return [name, +n] as [string, number];
    });
    return [
      `Four small tools in a row: ${names.map(b).join(' → ')}. Now you see how often each one was there.`,
      bars(rows, 6),
    ];
  },
  $close: ({ args, text = '' }) => [
    `Closes alert ${b(args[0])}, and writes down <b>why</b>.`,
    row(
      node(`alert ${args[0]}`, 'stopped'),
      arrow,
      node(text.replace(/^.*Reason: /, ''), 'arrives'),
    ),
  ],
  $raise: ({ args }) => [
    `Passes alert ${b(args[0])} on to somebody who can act.`,
    flow(`alert ${args[0]}`, 'you', 'Priya'),
  ],
  $restore: ({ args }) => [
    `Deletes the system, and puts back how it was in ${b(args[0])}.`,
    row(node('now', 'stopped'), shut, node(args[0], 'here arrives')),
  ],
};
