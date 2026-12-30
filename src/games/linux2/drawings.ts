/** What the commands of The First Winter do. See engine/draw.ts. */
import { after, cards, common, flow, node, page, row, rowsOf, word } from '../../engine/draw';
import { arrow, b, openLetters } from '../../engine/show';
import type { Draw } from '../../types';

const NAMES: Record<string, string> = {
  0: 'nothing',
  1: 'run',
  2: 'write',
  3: 'write, run',
  4: 'read',
  5: 'read, run',
  6: 'read, write',
  7: 'everything',
};

export const drawings: Record<string, Draw> = {
  ...common,

  $ls({ text }) {
    const rows = rowsOf(text);
    const first = rows[0]?.match(/^-(...)(...)(...) (\S+)\s+(\S+)\s+(\S+)/);
    if (!first) return [`Shows what is in this folder.`, page(rows)];
    const [, you, group, others, owner, team, file] = first;
    return [
      `Shows who may do what. For ${b(file)}: the owner, then the group, then everybody else.`,
      openLetters([
        [owner, you, 'owner'],
        [team, group, 'group'],
        ['others', others, 'the rest'],
      ]),
    ];
  },

  $chmod({ args }) {
    const [mode, file] = args;
    if (!/^\d{3}$/.test(mode))
      return [`Changes what somebody may do with ${b(file)}: ${b(mode)}.`, flow(mode, file)];
    return [
      `Three numbers for ${b(file)}: one for <b>you</b>, one for the <b>group</b>, one for all <b>others</b>. Read is 4, write is 2, run is 1.`,
      openLetters(['you', 'group', 'others'].map((who, i) => [who, mode[i], NAMES[mode[i]]])),
    ];
  },

  $groups({ args, text = '' }) {
    const user = word(args) || 'you';
    return [
      `Shows which groups ${b(user)} is in. What a group may do, ${b(user)} may do.`,
      cards(text.replace(/^.*: ?/, '').split(' ')),
    ];
  },

  $sudo(shown) {
    const [name, ...args] = shown.args;
    const inner = drawings[`$${name}`]?.({ ...shown, name, args }, {});
    return inner && [`${b('sudo')}: as root, just this once. ${inner[0]}`, inner[1]];
  },

  $chown({ args }) {
    const [owner, file] = args;
    return [`Gives ${b(file)} a new owner: ${b(owner)}.`, flow(file, owner)];
  },

  $systemctl({ args, text = '' }) {
    const [what, service] = args;
    const active = text.match(/Active: (.*)/)?.[1] || '';
    const says: Record<string, [string, string]> = {
      status: [
        `Asks how ${b(service)} is doing: ${b(active)}.`,
        page(rowsOf(text), (line) => /Active/.test(line)),
      ],
      restart: [
        `Stops ${b(service)} and starts it again. It reads its settings <b>now</b>.`,
        row(node('stop', 'stopped'), arrow, node('start', 'here arrives')),
      ],
      enable: [
        `Tells the computer: always start ${b(service)} when you start.`,
        flow('power comes back', service),
      ],
    };
    return says[what];
  },

  $journalctl: ({ args, text }) => [
    `Shows what ${b(after(args, '-u'))} wrote down, the oldest first. Look for the first thing that went wrong.`,
    page(rowsOf(text).slice(-4), (line) => /cannot|denied|error/i.test(line)),
  ],

  $crontab({ args, text }) {
    if (!args.includes('-l')) return;
    return [
      'Shows your <b>list of jobs</b>. The five signs at the start say when.',
      row(
        ...(rowsOf(text)[0] || '')
          .split(/\s+/)
          .slice(0, 5)
          .map(
            (sign, i) =>
              `<span class="named">${node(sign, 'arrives', i)}<small>${['minute', 'hour', 'day', 'month', 'weekday'][i]}</small></span>`,
          ),
      ),
    ];
  },

  $for({ args }) {
    const line = args.join(' ');
    const [, name, list] =
      line.match(/^(\w+) in ([^;]+?);? ?do\b/) || line.match(/^(\w+) in ([^;]+);?/) || [];
    if (!list) return;
    return [
      `Does the same thing once for each word. Every time, ${b('$' + name)} is the next one.`,
      row(
        ...list
          .trim()
          .split(/\s+/)
          .slice(0, 4)
          .map((item, i) => node(`${i + 1}. ${item}`, 'arrives', i)),
      ),
    ];
  },
};
