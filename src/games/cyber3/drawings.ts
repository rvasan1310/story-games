/** What the commands of The Inspector do, for the panel over the picture. See engine/show.ts. */
import { arrow, b, fileIcon, lines, lock } from '../../engine/show';
import { escapeHtml } from '../../engine/text';
import type { Draw } from '../../types';

const nonsense =
  '<path d="M9 17l4 4 4-4 4 4 4-4 4 4M9 25l4 4 4-4 4 4 4-4 4 4" fill="none" stroke="var(--mid)" stroke-width="2.5"/>';
const key = (extra = '') =>
  `<svg class="key-icon ${extra}" viewBox="0 0 52 28"><circle cx="13" cy="14" r="9" fill="none" stroke="var(--glow)" stroke-width="6"/><path d="M22 14h27M41 14v9M33 14v7" stroke="var(--glow)" stroke-width="6"/></svg>`;
const named = (icon: string, name: string, how = '') =>
  `<span class="named ${how}">${icon}<small>${escapeHtml(name)}</small></span>`;

export const drawings: Record<string, Draw> = {
  locks: (_, { file, owner }) => [
    owner
      ? `Locks a copy of ${b(file)} with the public key of ${b(owner)}. Only <b>their private key</b> opens it.`
      : `Locks a copy of ${b(file)} with your <b>passphrase</b>. The first file is still there.`,
    `<div class="row">${named(fileIcon(lines), file)}${named(key(), owner ? 'their public key' : 'passphrase')}${arrow}${named(fileIcon(lock(false)), `${file}.gpg`, 'arrives')}</div>`,
  ],

  unlock: (_, { file, text }) => [
    `Opens ${b(file)} with your passphrase and shows what is inside.`,
    `<div class="row">${fileIcon(lock(true))}<div class="page">${text
      .split('\n')
      .filter((line: string) => line.trim())
      .slice(0, 4)
      .map((line: string, i: number) => `<i style="--i:${i}">${escapeHtml(line)}</i>`)
      .join('')}</div></div>`,
  ],

  nokey: (_, { file }) => [
    `${b(file)} needs the private key of <b>Fenwick</b>. Yours does not fit.`,
    `<div class="row">${named(key('shake'), 'your private key')}${arrow}${named(fileIcon(lock(false)), file)}</div>`,
  ],

  keys: (_, { names }) => [
    'Shows whose <b>public keys</b> you have. You can lock a file for each of them.',
    `<div class="cards">${names
      .map(
        (name: string, i: number) =>
          `<span class="card" style="--i:${i}">${key()}${escapeHtml(name.replace(/ <.*/, ''))}</span>`,
      )
      .join('')}</div>`,
  ],

  verify(_, { file, now, signed }) {
    const same = now === signed;
    const print = (label: string, hash: string) =>
      `<span class="named"><small>${label}</small><span class="node">${[...hash.slice(0, 8)].map((sign, i) => (sign === (same ? sign : signed[i]) ? sign : `<b>${sign}</b>`)).join('')}</span></span>`;
    return [
      `Makes a <b>fingerprint</b> of ${b(file)}, and compares it to the one that Fenwick signed.`,
      `<div class="row">${print('this text', now)}<strong class="${same ? '' : 'shake'}">${same ? '=' : '≠'}</strong>${print('what they signed', signed)}</div>`,
    ];
  },

  shred: (_, { file }) => [
    `Writes nonsense over ${b(file)}, and then removes it. A normal delete leaves the text on the disk.`,
    `<div class="row">${named(`<span class="strips">${[0, 1, 2, 3, 4].map((i) => `<svg viewBox="${4 + i * 6.4} 0 6.4 48" style="--i:${i}"><path d="M4 2h32v44H4z" fill="var(--ink)"/>${nonsense}</svg>`).join('')}</span>`, file)}</div>`,
  ],

  certificate(_, { file, lines: read }) {
    const says: Record<string, string> = {
      subject: 'Who is it for?',
      issuer: 'Who vouches for it?',
      notBefore: 'Good from',
      notAfter: 'Good until',
    };
    if (!read.length) return;
    return [
      `Reads the certificate in ${b(file)}.`,
      `<div class="page wide">${read
        .map((line: string, i: number) => {
          const [what, ...value] = line.split('=');
          return `<i style="--i:${i}"><small>${says[what]}</small> <b>${escapeHtml(value.join('=').replace(/^.*CN = /, ''))}</b></i>`;
        })
        .join('')}</div>`,
    ];
  },

  /* ---------- the network ---------- */

  scan: (_, { hosts }) => [
    `Calls every address, and writes down who answers: <b>${hosts.length}</b>.`,
    `<div class="cards">${hosts
      .map(
        ({ ip, name }: { ip: string; name: string }, i: number) =>
          `<span class="card ${name ? '' : 'secret'}" style="--i:${i}">${escapeHtml(name || '?')} <small>${ip.replace(/^.*\./, '.')}</small></span>`,
      )
      .join('')}</div>`,
  ],

  ports: (_, { host, versions }) => [
    `Knocks on 1000 doors of ${b(host.ip)}. ${host.ports.length === 1 ? '<b>One</b> opens' : `<b>${host.ports.length}</b> open`}${versions ? ', and it asks which <b>version</b> is behind it' : ''}.`,
    `<div class="row"><div class="doors">${[...Array(8)]
      .map((_, i) => `<span class="door ${i < host.ports.length ? 'open' : ''}"></span>`)
      .join('')}</div><div class="page">${host.ports
      .map(
        ([port, service, version]: [number, string, string], i: number) =>
          `<i style="--i:${i}"><b>${port}</b> ${escapeHtml(versions ? version : service)}</i>`,
      )
      .join('')}</div></div>`,
  ],

  upgrade: (_, { name, was, now }) => [
    `Takes the old ${b(name)} out, and puts the new one in. The hole is gone with it.`,
    `<div class="row"><span class="node stopped">${was}</span>${arrow}<span class="node here arrives">${now}</span></div>`,
  ],

  knock(_, { name, port, result }) {
    const says: Record<string, string> = {
      open: `Knocks on port ${b(port)} of ${b(name)}. <b>It opens.</b>`,
      closed: `Knocks on port ${b(port)} of ${b(name)}. It is there, but <b>nothing listens</b> on that port.`,
      blocked: `Knocks on port ${b(port)} of ${b(name)}. <b>No answer.</b> The wall in between throws the knock away.`,
    };
    return [
      says[result],
      `<div class="row"><span class="node">you</span>${arrow}${result === 'blocked' ? '<span class="wall shake"></span>' : ''}<span class="node ${result === 'open' ? 'here' : 'stopped'}">${escapeHtml(name)} :${escapeHtml(port)}</span></div>`,
    ];
  },

  walls: () => [
    'Closes <b>everything</b> between the rooms. From now on, only what you allow may pass.',
    `<div class="row spread">${['visitors', 'keepers', 'gadgets', 'servers']
      .map(
        (room, i) =>
          `${i ? `<span class="wall grows" style="--i:${i}"></span>` : ''}<small>${room}</small>`,
      )
      .join('')}</div>`,
  ],

  rule: (_, { rule }) => [
    `Opens <b>one door</b> in the wall${rule.port ? `: port ${b(String(rule.port))}, and nothing else` : ', for <b>every</b> port'}.`,
    `<div class="row"><span class="node">${escapeHtml(rule.from)}</span>${arrow}<span class="node here arrives">${escapeHtml(rule.to)}${rule.port ? ` :${rule.port}` : ''}</span></div>`,
  ],

  rules: (_, { rules }) => [
    `Lists every door that you opened: <b>${rules.length}</b>. Everything else stays closed.`,
    `<div class="page wide">${rules
      .map(
        (rule: any, i: number) =>
          `<i style="--i:${i}">${escapeHtml(rule.from)} → <b>${escapeHtml(rule.to)}</b> :${rule.port || 'all'}</i>`,
      )
      .join('')}</div>`,
  ],

  /* ---------- the logs ---------- */

  search(_, { rows, table, steps, first }) {
    const parts = [first, ...steps];
    const says = table
      ? 'Takes the events from the first part, and hands them on. Each <b>|</b> makes the answer smaller.'
      : `Looks through every log at once, and finds <b>${rows.length}</b> event${rows.length === 1 ? '' : 's'}.`;
    const flow = `<div class="pipe">${parts
      .map(
        (part: string, i: number) =>
          `<span class="node arrives" style="--i:${i}">${escapeHtml(part)}</span>`,
      )
      .join(arrow)}</div>`;
    if (!table || !rows.length) return [says, flow];
    const names = Object.keys(rows[0]);
    const amount = (row: any) => +row[names[names.length - 1]] || 0;
    const most = Math.max(1, ...rows.map(amount));
    return [
      says,
      `${flow}<div class="bars">${[...rows]
        .sort((x: any, y: any) => amount(y) - amount(x))
        .slice(0, 4)
        .map(
          (row: any, i: number) =>
            `<small>${escapeHtml(names.length > 1 ? row[names[0]] : 'all')}</small><span style="--i:${i};--w:${Math.max(3, (amount(row) / most) * 100)}%"></span><b>${amount(row)}</b>`,
        )
        .join('')}</div>`,
    ];
  },

  /* ---------- the last day ---------- */

  check: (_, { files }) => [
    'Makes a new <b>fingerprint</b> of every file, and compares it to the one on the list.',
    `<div class="cards">${files
      .map(
        ({ name, good }: { name: string; good: boolean }, i: number) =>
          `<span class="card ${good ? '' : 'secret'}" style="--i:${i}">${fileIcon(lines)}${escapeHtml(name)} <b>${good ? '=' : '≠'}</b></span>`,
      )
      .join('')}</div>`,
  ],

  sign: (_, { file }) => [
    `Signs ${b(file)} with <b>your private key</b>. The text stays readable, and the signature is a file next to it.`,
    `<div class="row">${named(fileIcon(lines), file)}${named(key(), 'your private key')}${arrow}${named(fileIcon(lock(false)), `${file}.sig`, 'arrives')}</div>`,
  ],
};
