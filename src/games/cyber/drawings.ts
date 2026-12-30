/** What the commands of Something Is Loose do. See engine/draw.ts. */
import { after, common, flow, node, row, shut } from '../../engine/draw';
import { arrow, b } from '../../engine/show';
import type { Draw } from '../../types';

const PLAN: Record<string, string> = {
  isolate: 'nobody outside can reach the gates',
  'save-evidence': 'the logs are copied to a safe place',
  restore: 'the gates are built again from the backup',
  'tell-everyone': 'staff and visitors know',
  pay: 'the money is gone',
};

export const drawings: Record<string, Draw> = {
  ...common,
  run: (_, { file }) => [
    `Runs ${b(file)}. This is what it did:`,
    flow(file, PLAN[file.replace('.sh', '')] || 'done'),
  ],
  $ufw({ args }) {
    if (args.includes('to')) {
      const address = after(args, 'to');
      return [
        `Stops everything that wants to go <b>out</b> to ${b(address)}.`,
        row(node('the zoo'), arrow, shut, node(address, 'stopped')),
      ];
    }
    const address = after(args, 'from');
    return [
      `Stops everything that comes <b>in</b> from ${b(address)}. All others may still pass.`,
      row(node(address, 'stopped'), arrow, shut, node('the zoo')),
    ];
  },
  chmod: (_, { file, was, now }) => [
    `Changes who may do what with ${b(file)}. The last three letters are for <b>everybody else</b>.`,
    flow(was, now),
  ],
};
