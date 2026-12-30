/** What the commands of The Elephant in the Box do. See engine/draw.ts. */
import { after, cards, flow, node, page, paper, row, rowsOf, shut } from '../../engine/draw';
import { arrow, b } from '../../engine/show';
import { escapeHtml } from '../../engine/text';
import type { Draw } from '../../types';

/** The options that have something after them. */
const WITH_VALUE = ['--name', '-p', '-e', '-v', '-t', '-f'];
const plain = (args: string[]) =>
  args.filter((arg, i) => arg[0] !== '-' && !WITH_VALUE.includes(args[i - 1]));
const box = (name: string, inside: string, look = '') =>
  `<span class="named ${look}"><span class="crate">${inside}</span><small>${escapeHtml(name)}</small></span>`;

const steps: Record<string, Draw> = {
  images: ({ text }) => {
    const names = rowsOf(text)
      .slice(1)
      .map((line) => line.split(/\s+/)[0]);
    return [
      `Shows the <b>images</b> on this computer: ${b(String(names.length))}. An image is packed, and does nothing yet.`,
      names.length ? cards(names) : row(node('none', 'stopped')),
    ];
  },
  run: ({ args }) => {
    const [image] = plain(args.slice(1));
    const name = args.includes('--name') ? after(args, '--name') : 'a container';
    const extra = [
      args.includes('-p') &&
        `Door ${b(after(args, '-p').split(':')[0])} outside leads to door ${b(after(args, '-p').split(':')[1] || '')} inside.`,
      args.includes('-e') && `It is told that ${b(after(args, '-e'))}.`,
      args.includes('-v') &&
        `The volume ${b(after(args, '-v').split(':')[0])} is plugged in at ${b(after(args, '-v').split(':')[1] || '')}.`,
    ].filter(Boolean);
    return [
      `Makes a container called ${b(name)} from the image ${b(image)}, and starts it. ${extra.join(' ')}`,
      row(node(image), arrow, box(name, 'started', 'arrives')),
    ];
  },
  ps: ({ args, text }) => [
    args.includes('-a')
      ? 'Shows <b>all</b> containers, also the ones that have stopped.'
      : 'Shows only the containers that are <b>running</b>.',
    page(rowsOf(text)),
  ],
  stop: ({ args }) => [
    `Stops ${b(args[1])}. It is still there, with everything in it.`,
    row(box(args[1], 'stopped')),
  ],
  rm: ({ args }) => [
    `<b>Deletes</b> the container ${b(plain(args.slice(1).filter((arg) => arg !== '-f'))[0] || '')}, with everything that was only in there. The image stays.`,
    row(node(args.at(-1) || '', 'stopped'), node('the image', 'here')),
  ],
  build: ({ args, text = '' }) => {
    const cached = (text.match(/CACHED/g) || []).length;
    const all = rowsOf(text).filter((line) => /\[\d+\/\d+\]/.test(line));
    return [
      `Does every line of the <b>Dockerfile</b>, and packs the result as ${b(after(args, '-t'))}.${cached ? ` ${b(String(cached))} steps are the same as last time, so it skips them.` : ''}`,
      page(
        all.map((line) => line.replace('=> ', '').trim()),
        (line) => !/CACHED/.test(line),
      ),
    ];
  },
  logs: ({ args, text }) => [
    `Shows what the program in ${b(args.at(-1) || '')} has printed. This also works after a crash.`,
    page(rowsOf(text).slice(-3), (_, i) => i === rowsOf(text).slice(-3).length - 1),
  ],
  exec: ({ args }) => {
    const [name, ...command] = plain(args.slice(1));
    return [
      `Goes into the running container ${b(name)}, and does ${b(command.join(' '))} <b>in there</b>.`,
      row(node('you'), arrow, box(name, escapeHtml(command.join(' ')), 'arrives')),
    ];
  },
  cp: ({ args }) => {
    const [from, to] = plain(args.slice(1));
    return [
      from.includes(':')
        ? 'Copies a file <b>out of</b> the container, to you.'
        : 'Copies a file from you <b>into</b> the container.',
      row(paper(from), arrow, paper(to === '.' ? 'this folder' : to, 'arrives')),
    ];
  },
  volume: ({ args }) => [
    `Makes a volume called ${b(args.at(-1) || '')}: a place for files that stays when containers go.`,
    flow('volume', args.at(-1) || ''),
  ],
  tag: ({ args }) => [
    `Gives ${b(args[1])} a second name: ${b(args[2])}. It is the same image.`,
    flow(args[1], args[2]),
  ],
  push: ({ args }) => [
    `Uploads ${b(args[1])} to the registry, so that other computers can get it.`,
    flow('this laptop', 'the registry'),
  ],
  pull: ({ args }) => [
    `Downloads ${b(args[1])} from the registry.`,
    flow('the registry', 'this computer'),
  ],
  compose: ({ args, text }) => {
    const names = [...(text || '').matchAll(/Container (\S+)/g)].map((m) => m[1]);
    return args.includes('up')
      ? [
          'Reads <b>compose.yaml</b>, gets every image that is missing, and starts all of it.',
          row(...names.map((name) => box(name, 'started', 'arrives'))),
        ]
      : [
          'Stops and deletes all the containers. The <b>volumes stay</b>.',
          row(...names.map((name) => node(name, 'stopped')), shut),
        ];
  },
};

export const drawings: Record<string, Draw> = {
  $docker: (shown, data) => steps[shown.args[0]]?.(shown, data),
};
