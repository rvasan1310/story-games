/** Small pieces that the drawings of every game are made of. See show.ts for how they are used. */
import type { Draw } from '../types';
import { arrow, b, fileIcon, lines, lock } from './show';
import { escapeHtml } from './text';

type Look = '' | 'here' | 'stopped' | 'arrives' | 'here arrives' | 'shake';
export const node = (text: string, look: Look = '', i = 0) =>
  `<span class="node ${look}" style="--i:${i}">${escapeHtml(text)}</span>`;
export const row = (...parts: string[]) => `<div class="row wraps">${parts.join('')}</div>`;
/** From left to right, with arrows in between. The last one arrives. */
export const flow = (...stops: string[]) =>
  row(stops.map((stop, i) => node(stop, i === stops.length - 1 ? 'here arrives' : '')).join(arrow));
/** Something under a picture. */
export const named = (picture: string, name: string, look = '') =>
  `<span class="named ${look}">${picture}<small>${escapeHtml(name)}</small></span>`;
export const paper = (name: string, look = '') => named(fileIcon(lines), name, look);
export const locked = (name: string, open = false) => named(fileIcon(lock(open)), name);
export const cards = (names: string[], most = 6) =>
  `<div class="cards">${names
    .slice(0, most)
    .map((name, i) => `<span class="card" style="--i:${i}">${escapeHtml(name)}</span>`)
    .join(
      '',
    )}${names.length > most ? `<span class="card" style="--i:${most}">+${names.length - most}</span>` : ''}</div>`;
/** Lines of text. The ones that `hit` returns true for light up, and the others fade. */
export const page = (text: string[], hit?: (line: string, i: number) => boolean, most = 5) =>
  `<div class="page wide">${text
    .slice(0, most)
    .map((line, i) =>
      hit
        ? `<i class="${hit(line, i) ? 'hit' : 'miss'}">${escapeHtml(line) || ' '}</i>`
        : `<i style="--i:${i}">${escapeHtml(line) || ' '}</i>`,
    )
    .join('')}</div>`;
/** Bars, with the longest one on top. */
export const bars = (rows: [string, number][], most = 4) => {
  const top = Math.max(1, ...rows.map(([, n]) => n));
  return `<div class="bars">${rows
    .slice(0, most)
    .map(
      ([name, n], i) =>
        `<small>${escapeHtml(name)}</small><span style="--i:${i};--w:${Math.max(3, (n / top) * 100)}%"></span><b>${n}</b>`,
    )
    .join('')}</div>`;
};
export const wall = '<span class="wall"></span>';
export const shut = '<span class="wall shake"></span>';
/** The first word that is not an option. */
export const word = (args: string[], n = 0) => args.filter((arg) => arg[0] !== '-')[n] || '';
export const after = (args: string[], name: string) => args[args.indexOf(name) + 1] || '';
export const rowsOf = (text = '') => text.split('\n').filter((line) => line.trim());

/** Tools that more than one game uses. */
export const common: Record<string, Draw> = {
  $wc: ({ args, text = '' }) => [
    `Counts the lines of ${b(word(args))}, so that you do not have to.`,
    row(paper(word(args)), arrow, node(`${text.trim()} lines`, 'here arrives')),
  ],
  $sort({ args, text }) {
    const rows = rowsOf(text);
    const column = args.join(' ').match(/-k ?(\d+)/)?.[1];
    return [
      `Puts the lines in order${column ? `, by column ${b(column)}` : ''}${/n/.test(args.join('')) ? ', from the <b>smallest</b> number to the biggest' : ''}. Nothing is lost.`,
      page(rows.length > 5 ? [...rows.slice(0, 2), '...', ...rows.slice(-2)] : rows),
    ];
  },
  $cut({ args, text }) {
    const column = args.join(' ').match(/-f ?(\d+)/)?.[1] || '1';
    return [
      `Cuts every line into pieces, and keeps only piece ${b(column)}.`,
      row(
        ...['1', '2', '3', '4'].map((n) => node(n, n === column ? 'here' : 'stopped')),
        arrow,
        node(rowsOf(text)[0] || '', 'arrives'),
      ),
    ];
  },
  $sha256sum({ args, text }) {
    const files = rowsOf(text).map((line) => line.split(/ +/));
    return [
      'Makes a <b>fingerprint</b> of every letter in the file. If one letter changes, all of it changes.',
      files
        .slice(0, 2)
        .map(([hash, name]) =>
          row(paper(name || word(args)), arrow, node(hash.slice(0, 12) + '…', 'here arrives')),
        )
        .join(''),
    ];
  },
  $diff({ args, text }) {
    return [
      `Puts ${b(word(args))} and ${b(word(args, 1))} next to each other, and shows only the lines that are <b>different</b>.`,
      page(
        rowsOf(text).filter((line) => /^[<>]/.test(line)),
        (line) => line[0] === '>',
      ),
    ];
  },
  $usermod({ args }) {
    const user = args.at(-1) || '';
    if (args.includes('-L'))
      return [
        `Locks the account ${b(user)}. The password is still right, and it does not help any more.`,
        row(locked(user), shut, node('sign in', 'stopped')),
      ];
    const group = args.at(-2) || '';
    return [
      `Puts ${b(user)} into the group ${b(group)}, and ${/a/.test(args[0]) ? '<b>keeps</b>' : '<b>removes</b>'} all the other groups.`,
      flow(user, group),
    ];
  },
};
