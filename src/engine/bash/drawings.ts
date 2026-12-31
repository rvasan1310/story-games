/** What every command of the bash games does, in one sentence and one picture. */
import type { Draw } from '../../types';
import {
  after,
  bars,
  cards,
  common,
  flow,
  locked,
  node,
  page,
  paper,
  row,
  rowsOf,
  shut,
  word,
} from '../draw';
import { arrow, b, openLetters } from '../show';
import { state } from '../state';

const base = (path: string) => path.replace(/\/+$/, '').split('/').pop() || '/';
const has = (args: string[], letter: string) =>
  args.some((arg) => /^-[a-zA-Z]+$/.test(arg) && arg.includes(letter));
const rest = (args: string[]) => args.filter((arg) => arg[0] !== '-');
const count = (n: number, thing: string) => `${b(String(n))} ${thing}${n === 1 ? '' : 's'}`;
/** The first and the last lines, if there are too many. */
const some = (rows: string[], most = 5) =>
  rows.length > most ? [...rows.slice(0, most - 2), '...', rows.at(-1)!] : rows;
/** Before and after, one under the other. */
const change = (was: string, now: string) =>
  row(node(was, 'stopped'), arrow, node(now, 'here arrives'));
/** One line of ps aux. */
const program = (line: string) => {
  const cells = line.trim().split(/\s+/);
  return { pid: cells[1], cpu: +cells[2], name: base(cells[4] || '') };
};

export const bashDrawings: Record<string, Draw> = {
  ...common,

  /* ---------- files ---------- */
  $pwd: ({ text = '' }) => [
    `Says where you are. You read it from left to right: every ${b('/')} is one folder deeper.`,
    flow('/', ...text.trim().split('/').filter(Boolean)),
  ],
  $cd: () => [
    `Takes you to ${b('/' + state.cwd.join('/'))}. Everything you type now happens there.`,
    flow('/', ...state.cwd.slice(-4)),
  ],
  $ls({ args, text }) {
    const rows = rowsOf(text).filter((line) => !/^total /.test(line));
    const names = has(args, 'l') ? rows : rows.flatMap((line) => line.split(/ {2,}/));
    const says = [
      has(args, 'a') || has(args, 'A') ? '<b>even the hidden ones</b>' : '',
      has(args, 't') ? '<b>the newest first</b>' : has(args, 'S') ? '<b>the biggest first</b>' : '',
    ].filter(Boolean);
    return [
      `Shows ${rest(args).length ? `what fits ${b(rest(args).slice(0, 2).join(' '))}` : 'what is in this folder'}${says.length ? ', ' + says.join(', ') : ''}.`,
      has(args, 'l') ? page(names) : cards(names),
    ];
  },
  $mkdir: ({ args }) => [
    `Makes ${rest(args).length === 1 ? 'a new folder' : 'new folders'}${has(args, 'p') ? ', <b>and the folders above</b> if they are missing' : ''}.`,
    row(
      ...rest(args)
        .slice(0, 3)
        .map((path) => flow(...path.split('/').filter(Boolean).slice(-3))),
    ),
  ],
  $touch: ({ args }) => [
    `Makes an empty file, or gives an old one the time of now.`,
    row(paper(base(word(args)), 'arrives')),
  ],
  $rmdir: ({ args }) => [
    `Removes ${b(word(args))}, because it is empty.`,
    row(node(word(args), 'stopped')),
  ],
  $rm() {
    const gone: { path: string; folder: boolean }[] = state.removed || [];
    return [
      `Deletes ${gone.length === 1 ? b(base(gone[0].path)) : count(gone.length, 'thing')}${gone.some((one) => one.folder) ? ', <b>with everything in it</b>' : ''}. There is no trash can here.`,
      row(...gone.slice(0, 5).map((one) => node(base(one.path), 'stopped'))),
    ];
  },
  $cp({ args }) {
    const to = args.at(-1)!;
    const all = state.carried || [];
    return [
      `Copies ${all.length > 1 ? count(all.length, 'thing') : b(word(args))} to ${b(to)}${has(args, 'r') || has(args, 'a') ? ', with everything inside' : ''}. The first one stays.`,
      row(
        ...all.slice(0, 3).map((one: any) => node(base(one.from))),
        arrow,
        node(to, 'here arrives'),
      ),
    ];
  },
  $mv({ args }) {
    const to = args.at(-1)!;
    const all = state.carried || [];
    const renamed = all.length === 1 && base(all[0].to) !== base(all[0].from);
    return [
      renamed
        ? `Gives ${b(base(all[0].from))} a new name: ${b(base(all[0].to))}.`
        : `Moves ${all.length > 1 ? count(all.length, 'file') : b(word(args))} to ${b(to)}. They are not here any more.`,
      row(
        ...all.slice(0, 3).map((one: any) => node(base(one.from), 'stopped')),
        arrow,
        node(renamed ? base(all[0].to) : to, 'here arrives'),
      ),
    ];
  },
  $ln: ({ args }) => [
    `Makes ${b(rest(args).at(-1)!)}, a sign that points to ${b(rest(args)[0])}. It is not a copy.`,
    flow(base(rest(args).at(-1)!), rest(args)[0]),
  ],
  $file: ({ text }) => [`Looks inside, and says what kind of file it is.`, page(rowsOf(text))],
  $stat: ({ text }) => [`Shows everything the computer knows about a file.`, page(rowsOf(text))],
  $tree: ({ text }) => [`Draws the folders as a tree.`, page(rowsOf(text))],
  $chmod({ args }) {
    const [mode, file] = args;
    if (/^\d{3}$/.test(mode))
      return [
        `Three numbers for ${b(base(file))}. Read is 4, write is 2, run is 1.`,
        openLetters(
          ['you', 'group', 'others'].map((who, i) => [
            who,
            mode[i],
            [
              'nothing',
              'run',
              'write',
              'write, run',
              'read',
              'read, run',
              'read, write',
              'everything',
            ][+mode[i]],
          ]),
        ),
      ];
    return [
      /\+x/.test(mode)
        ? `${b(base(file))} is allowed to run now.`
        : `Changes what somebody may do with ${b(base(file))}.`,
      row(locked(base(file), true), arrow, node((state.mode && mode) || mode, 'here arrives')),
    ];
  },
  $chown: ({ args }) => [
    `Gives ${b(args.at(-1)!)} a new owner.`,
    flow(base(args.at(-1)!), rest(args)[0]),
  ],

  /* ---------- help ---------- */
  $man: ({ args }) => [
    `Opens the manual of ${b(word(args))}. The parts are always the same: what it is, how you write it, and all its options.`,
    row(
      node('NAME', 'arrives', 0),
      node('SYNOPSIS', 'arrives', 1),
      node('OPTIONS', 'here arrives', 2),
    ),
  ],
  '$--help': () => [
    `Shows the short help of ${b(state.helped)}: how you write it, and its options.`,
    row(node(state.helped), arrow, node('--help', 'here arrives')),
  ],
  $which: ({ args, text = '' }) => [
    `Looks through your PATH, and says where ${b(word(args))} lives.`,
    flow(word(args), text.trim() || 'nowhere'),
  ],
  $type: ({ text }) => [
    `Says what kind of command this is: part of bash, a file, an alias or a function.`,
    page(rowsOf(text)),
  ],
  $history: ({ text }) => [
    `Shows what was typed in this account, the oldest first.`,
    page(some(rowsOf(text))),
  ],
  $nano: ({ args }) => [
    `Closes ${b('nano')}. The file is on the disk now.`,
    row(paper(base(word(args)), 'here')),
  ],
  $vim: ({ args }) => [
    `Closes ${b('vim')}. The file is on the disk now.`,
    row(paper(base(word(args)), 'here')),
  ],

  /* ---------- text ---------- */
  $cat: ({ args, text }) => [
    `Shows every line of ${b(rest(args).map(base).join(', '))}.`,
    page(rowsOf(text)),
  ],
  $less: ({ args, text }) => [
    `Opens ${b(base(word(args)))} one screen at a time, so that a long file does not fly past.`,
    page(rowsOf(text)),
  ],
  $head: ({ args, text }) => [
    `Shows only the <b>first</b> lines of ${b(base(word(args, args.includes('-n') ? 1 : 0)))}.`,
    page(rowsOf(text), () => true),
  ],
  $tail: ({ args, text }) => [
    `Shows only the <b>last</b> lines of ${b(base(word(args, args.includes('-n') ? 1 : 0)))}.`,
    page(rowsOf(text).slice(-5), () => true),
  ],
  $grep({ args, text }) {
    const rows = rowsOf(text);
    const what = args.includes('-e') ? after(args, '-e') : word(args);
    const total = state.grep?.all.length || 0;
    if (has(args, 'c'))
      return [
        `Counts the lines with ${b(what)}, and shows only the number.`,
        flow(`${total} lines`, rows.at(-1) || '0'),
      ];
    return [
      `Reads ${count(total, 'line')}, and keeps ${has(args, 'v') ? `the ones <b>without</b> ${b(what)}` : `the ones with ${b(what)}`}${has(args, 'i') ? ', in big or small letters' : ''}${has(args, 'n') ? ', with the <b>line number</b>' : ''}.`,
      rows.length ? page(some(rows), () => true) : row(node('nothing found', 'stopped')),
    ];
  },
  $sort({ args, text }) {
    return [
      `Puts the lines in order${has(args, 'n') ? ', by <b>number</b>' : ''}${has(args, 'h') ? ', by <b>size</b>' : ''}${has(args, 'r') ? ', the <b>biggest first</b>' : ''}. Nothing is lost.`,
      page(some(rowsOf(text))),
    ];
  },
  $wc: ({ args, text = '' }) => [
    `Counts ${has(args, 'l') ? '<b>lines</b>' : has(args, 'w') ? '<b>words</b>' : '<b>lines, words and letters</b>'}.`,
    row(
      ...(word(args) ? [paper(base(word(args))), arrow] : []),
      node(text.trim().split('\n').at(-1)!, 'here arrives'),
    ),
  ],
  $uniq: ({ args, text }) => [
    `Lines that are the same <b>and next to each other</b> become one${has(args, 'c') ? ', with how many there were' : ''}.`,
    page(some(rowsOf(text))),
  ],
  $cut: ({ args, text }) => [
    `Cuts every line into pieces${/-d/.test(args.join(' ')) ? '' : ', at the tabs'}, and keeps the ones you ask for.`,
    page(some(rowsOf(text)), () => true),
  ],
  $tr: ({ args, text }) => [
    has(args, 'd')
      ? `Throws away every ${b(rest(args)[0])}.`
      : has(args, 's')
        ? `Many ${b(rest(args)[0])} in a row become one.`
        : `Changes letters, one by one: every ${b(rest(args)[0].slice(0, 12))} becomes ${b(rest(args)[1]?.slice(0, 12) || '')}.`,
    page(some(rowsOf(text)), () => true),
  ],
  $sed({ args, text }) {
    const script = rest(args).find((arg) => /^[\ds/$'{]/.test(arg)) || rest(args)[0];
    const swap = script.match(/^(?:\d+|\/.*?\/)?s(.)(.*?)\1(.*?)\1(\w*)$/);
    if (state.changed && has(args, 'i')) {
      const [was, now] = [state.changed.was, state.changed.now].map((one: string) =>
        one.split('\n'),
      );
      const at = was.findIndex((line: string, i: number) => line !== now[i]);
      return [
        `Changes the text <b>inside the file</b> ${b(base(state.changed.path))}. Without ${b('-i')} it only shows you.`,
        change(was[Math.max(0, at)].slice(0, 30), (now[Math.max(0, at)] || '').slice(0, 30)),
      ];
    }
    if (swap)
      return [
        `Finds ${b(swap[2])} and puts ${b(swap[3] || 'nothing')} there${swap[4].includes('g') ? ', <b>everywhere</b> in the line' : ', once in every line'}. The file itself stays as it is.`,
        page(some(rowsOf(text)), (line) => !!swap[3] && line.includes(swap[3])),
      ];
    return [
      /p$/.test(script)
        ? `Shows only the lines ${b(script.replace(/p$/, ''))}, and nothing else.`
        : `Goes through every line, and does ${b(script)}.`,
      page(some(rowsOf(text)), () => true),
    ];
  },
  $awk({ args, text }) {
    const script = rest(args).find((arg) => /[{$/=<>]/.test(arg)) || '';
    const says = /END/.test(script)
      ? 'Goes through every line, and does one last thing at the <b>end</b>.'
      : /^\s*\{/.test(script)
        ? `Cuts every line into columns. ${b('$1')} is the first, ${b('$2')} is the second.`
        : `Keeps only the lines where this is true: ${b(script.replace(/\{.*/, '').trim())}.`;
    return [says, page(some(rowsOf(text)), () => true)];
  },
  $find({ args, text }) {
    const got: string[] = state.found?.paths || rowsOf(text);
    if (args.includes('-delete')) return [`Finds them, and deletes them.`, cards(got.map(base))];
    if (args.includes('-exec'))
      return [
        `Finds ${count(got.length, 'file')}, and runs ${b(after(args, '-exec'))} on each one. ${b('{}')} is the place for the name.`,
        cards(got.map(base)),
      ];
    return [
      `Walks through ${b(rest(args)[0] || '.')} and every folder inside it. It found ${b(String(got.length))}.`,
      cards(got.map(base)),
    ];
  },
  $xargs: ({ args }) => [
    `Takes the lines it gets, and puts them behind ${b(rest(args).join(' '))}.`,
    flow('names', rest(args).join(' ')),
  ],
  $diff: ({ args, text }) => [
    `Puts ${b(base(rest(args)[0]))} and ${b(base(rest(args)[1] || ''))} next to each other, and shows only what is <b>different</b>.`,
    page(
      rowsOf(text).filter((line) => /^[<>]/.test(line)),
      (line) => line[0] === '>',
    ),
  ],
  $tee: ({ args }) => [
    `Shows the text <b>and</b> saves it in ${b(word(args))}.`,
    row(node('text'), arrow, node('screen', 'arrives'), node(word(args), 'here arrives')),
  ],
  $echo: ({ text = '' }) => [
    `Prints a line. Bash fills in the variables first.`,
    page(rowsOf(text), () => true),
  ],
  $printf: ({ text }) => [
    `Prints text in exactly the shape you ask for.`,
    page(rowsOf(text), () => true),
  ],
  $seq: ({ text }) => [`Counts for you.`, cards(rowsOf(text))],
  $date: ({ text = '' }) => [
    `Says what time it is on this computer.`,
    row(node(text.trim(), 'here')),
  ],

  /* ---------- the shell ---------- */
  $() {
    const sets = [
      ...String(state.typedLines.at(-1)).matchAll(/(\w+)=("[^"]*"|'[^']*'|\$\([^)]*\)|\S*)/g),
    ];
    if (!sets.length) return;
    return [
      `Puts a value in a box with a name on it. ${b('$' + sets[0][1])} gets it out again.`,
      row(
        ...sets
          .slice(0, 2)
          .map(([, name]) => flow(String(state.vars[name]).slice(-26), '$' + name)),
      ),
    ];
  },
  $export: ({ args: [first = 'your variables'] }) => [
    `Now the programs that you start can see ${b(first.split('=')[0])} too.`,
    flow(first.split('=')[0], 'every program'),
  ],
  $env: ({ text }) => [`Shows everything that your programs can see.`, page(rowsOf(text))],
  $alias: ({ args }) => [
    `Makes a short name for a longer command.`,
    flow(...(args[0] || 'll=ls -l').split(/=(.*)/).filter(Boolean)),
  ],
  $source: ({ args }) => [
    `Runs ${b(base(word(args)))} <b>right here</b>. What it sets, you keep.`,
    flow(base(word(args)), 'your shell'),
  ],
  $for: ({ text }) => [
    `Does the same thing once for every item in the list.`,
    page(some(rowsOf(text)), () => true),
  ],
  $while: ({ text }) => [
    `Does it again and again, as long as it is true.`,
    page(some(rowsOf(text)), () => true),
  ],
  $if: ({ text }) => [
    `Asks a question first, and then does one thing or the other.`,
    page(rowsOf(text), () => true),
  ],
  $function: () => [`Teaches the shell a new command.`, flow('a name', 'many commands')],
  $bash({ args, text }) {
    if (has(args, 'x'))
      return [
        `Runs the script, and shows <b>every line before it does it</b>. The ones with ${b('+')} are the script itself.`,
        page(some(rowsOf(text)), () => true),
      ];
    return [
      `Runs every line of ${b(base(word(args)))}, from top to bottom.`,
      page(some(rowsOf(text)), () => true),
    ];
  },

  /* ---------- programs ---------- */
  $top: () => [
    `Shows the programs that work the hardest, and looks again every few seconds.`,
    cards(
      state.procs.map((p: any) => `${p.command.split(' ')[0].split('/').pop()} ${p.cpu}%`),
      4,
    ),
  ],
  $ps({ text }) {
    const rows = rowsOf(text)
      .slice(1)
      .map(program)
      .sort((x, y) => y.cpu - x.cpu);
    if (!rows[0]?.name) return [`Shows only your own programs, here.`, page(rowsOf(text))];
    return [
      `Shows every program, with its number (PID) and how hard it works.`,
      bars(rows.slice(0, 4).map((p) => [`${p.pid} ${p.name}`, p.cpu])),
    ];
  },
  $kill({ args }) {
    const gone = state.ended?.[0];
    const hard = args.some((arg) => /^-(9|KILL|SIGKILL)$/.test(arg));
    if (state.deaf)
      return [
        `Asks the program to stop. This one does <b>not listen</b>.`,
        row(node('kill'), shut, node(String(state.deaf), 'here')),
      ];
    return [
      hard
        ? `Stops it <b>right now</b>. The program gets no time to save anything.`
        : `Asks the program politely to stop.`,
      row(node('kill'), arrow, node(gone ? gone.command.split(' ')[0] : args.at(-1)!, 'stopped')),
    ];
  },
  $pkill: ({ args }) => [
    `Stops every program with ${b(args.at(-1)!)} in its name. You do not need the number.`,
    row(...(state.ended || []).slice(0, 4).map((p: any) => node(`${p.pid}`, 'stopped'))),
  ],
  $pgrep: ({ args, text }) => [
    `Finds the numbers of the programs called ${b(args.at(-1)!)}.`,
    cards(rowsOf(text)),
  ],
  '$&': () => [
    `Starts it <b>behind</b> your terminal. You can go on typing right away.`,
    row(node(state.jobs.at(-1)?.command || 'it', 'here'), arrow, node('your prompt', 'arrives')),
  ],
  '$your own': ({ args, text }) => [
    `Runs your own command. ${b('$1')} is ${b(args[0] || 'empty')} now.`,
    page(rowsOf(text), () => true),
  ],
  $jobs: ({ text }) => [
    `Shows what you started here, and what it is doing now.`,
    page(rowsOf(text)),
  ],
  $bg: () => [
    `Lets the stopped program go on, <b>behind</b> your terminal.`,
    flow('stopped', 'running &'),
  ],
  $fg: () => [`Brings the program to the front again.`, flow('behind', 'in front')],
  $wait: () => [`Waits until the programs behind the terminal are done.`, flow('jobs', 'done')],
  $nohup: () => [
    `Starts a program that goes on, even when you <b>close the terminal</b>.`,
    flow('you leave', 'it goes on'),
  ],
  '$^C': ({ args }) => [
    `Ctrl+C stops ${b(args[0])}. The terminal is yours again.`,
    row(node('Ctrl+C'), arrow, node(args[0], 'stopped')),
  ],
  '$^Z': ({ args }) => [
    `Ctrl+Z puts ${b(args[0])} on pause. It is not gone.`,
    row(node('Ctrl+Z'), arrow, node(`${args[0]} (pause)`, 'here')),
  ],
  $free: ({ text }) => [
    `Shows the memory: how much there is, and how much is still <b>available</b>.`,
    page(rowsOf(text)),
  ],
  $uptime: ({ text }) => [
    `How long the computer has been on, and how busy it is.`,
    page(rowsOf(text)),
  ],
  $df({ text = '' }) {
    const disk = rowsOf(text)
      .slice(1)
      .map((line) => line.split(/\s+/))
      .filter((cells) => cells[4]);
    return [
      `Shows how full each disk is, in percent.`,
      bars(disk.slice(0, 3).map((cells) => [cells[5], parseInt(cells[4])])),
    ];
  },
  $du({ args, text }) {
    const rows = rowsOf(text).map((line) => line.split('\t'));
    return [
      `Adds up how much space ${rows.length > 1 ? 'each folder' : b(base(rows[0]?.[1] || ''))} takes${has(args, 'h') ? ', in sizes that people can read' : ''}.`,
      page(rows.map((cells) => cells.join('   '))),
    ];
  },

  /* ---------- the computer ---------- */
  $sudo(shown) {
    const [name, ...args] = shown.args.filter((arg, i) => i || arg[0] !== '-');
    const inner = bashDrawings[`$${name}`]?.({ ...shown, name, args }, {});
    return [
      `${b('sudo')}: as root, just this once. ${inner?.[0] || ''}`,
      inner?.[1] || flow('you', 'root'),
    ];
  },
  $apt({ args }) {
    const what = rest(args);
    const name = what[1] || '';
    const known: Record<string, [string, string]> = {
      update: [
        `Fetches the newest <b>list</b> of programs. It does not install anything yet.`,
        flow('the internet', 'the list'),
      ],
      search: [`Looks in the list for ${b(name)}.`, flow(name, 'the list')],
      show: [`Shows what ${b(name)} is, and how big.`, row(paper(name))],
      install: [
        `Fetches ${b(name)} and everything it needs, and puts it in the right place.`,
        flow('the list', name),
      ],
      upgrade: [`Every program that has a newer version gets it.`, flow('old', 'new')],
      remove: [`Takes ${b(name)} off this computer.`, row(node(name, 'stopped'))],
      list: [`Shows the programs that could be newer.`, flow('old', 'new')],
    };
    return known[what[0]];
  },
  $systemctl({ args, text }) {
    const [what, service = ''] = rest(args);
    const says: Record<string, [string, string]> = {
      status: [
        `Asks how ${b(service)} is doing.`,
        page(rowsOf(text), (line) => /Active/.test(line)),
      ],
      restart: [
        `Stops ${b(service)} and starts it again. It reads its settings <b>now</b>.`,
        row(node('stop', 'stopped'), arrow, node('start', 'here arrives')),
      ],
      reload: [
        `Lets ${b(service)} read its settings again, <b>without</b> a stop.`,
        flow('settings', service),
      ],
      start: [`Starts ${b(service)}.`, flow(service, 'running')],
      stop: [`Stops ${b(service)}.`, row(node(service, 'stopped'))],
      enable: [
        `Tells the computer: always start ${b(service)} when you start.`,
        flow('power on', service),
      ],
    };
    return says[what] || [`Shows the services.`, page(rowsOf(text))];
  },
  $journalctl: ({ args, text }) => [
    `Shows what ${b(after(args, '-u') || 'the computer')} wrote down, the oldest first.`,
    page(rowsOf(text).slice(-4), (line) => /cannot|no space|denied|error|fail/i.test(line)),
  ],
  $crontab: ({ args }) => [
    has(args, 'l')
      ? `Shows what the computer does by itself, and when.`
      : `The computer remembers this, and does it by itself.`,
    page(
      state.cron.length ? state.cron.map((one: any) => String(one)) : ['nothing yet'],
      () => true,
    ),
  ],
  $tar({ args }) {
    const { name, files, way } = state.packed || {};
    if (!name) return;
    const inside = cards(files.map(base), 4);
    if (way === 'look')
      return [
        `Shows what is in ${b(base(name))}, without opening it.`,
        row(paper(base(name)), arrow, inside),
      ];
    return way === 'in'
      ? [
          `Puts them all into one file${args[0].includes('z') ? ', and makes it <b>smaller</b>' : ''}. The old ones stay.`,
          row(inside, arrow, paper(base(name), 'here arrives')),
        ]
      : [
          `Takes everything out of ${b(base(name))}. The archive stays.`,
          row(paper(base(name)), arrow, inside),
        ];
  },
  $gzip: ({ args }) => [
    `Makes one file smaller. The big one is gone, and the ${b('.gz')} takes its place.`,
    change(base(word(args)), base(word(args)) + '.gz'),
  ],
  $gunzip: ({ args }) => [
    `Makes it big again.`,
    change(base(word(args)), base(word(args)).replace(/\.gz$/, '')),
  ],
  $zcat: ({ text }) => [`Shows what is in a small file, without unpacking it.`, page(rowsOf(text))],
  $zip: ({ args }) => [
    `Packs them into ${b(rest(args)[0])}. Windows and Mac can open that too.`,
    flow(rest(args).slice(1, 3).map(base).join(', '), rest(args)[0]),
  ],
  $unzip: ({ args }) => [
    `Takes everything out of ${b(word(args))}.`,
    flow(word(args), ...(state.packed?.files || []).slice(0, 1).map(base)),
  ],
  $whoami: ({ text = '' }) => [
    `Says who you are for this computer.`,
    row(node(text.trim(), 'here')),
  ],
  $uname: ({ text }) => [`Says what kind of system this is.`, page(rowsOf(text))],
  $hostname: ({ text = '' }) => [`Says the name of this computer.`, row(node(text.trim(), 'here'))],

  /* ---------- the network ---------- */
  $ip: ({ text }) => [
    `Shows the addresses of this computer. ${b('lo')} is the computer talking to itself.`,
    page(rowsOf(text), (line) => /inet (?!127)/.test(line)),
  ],
  $ping: ({ args }) => [
    state.pinged?.ok ? `${b(args.at(-1)!)} answers.` : `${b(args.at(-1)!)} does not answer.`,
    row(
      node('you'),
      state.pinged?.ok ? arrow : shut,
      node(args.at(-1)!, state.pinged?.ok ? 'here arrives' : 'stopped'),
    ),
  ],
  $curl({ args, text }) {
    const url = args.find((arg) => /[./]/.test(arg) && arg[0] !== '-') || '';
    const file = args.includes('-o') ? after(args, '-o') : has(args, 'O') ? base(url) : '';
    return [
      file
        ? `Fetches it, and saves it as ${b(file)}.`
        : has(args, 'I')
          ? `Asks only for the head of the page: does it work?`
          : `Asks for a page, and shows the answer here.`,
      file ? flow(url.replace(/^https?:\/\//, '').split('/')[0], file) : page(rowsOf(text)),
    ];
  },
  $wget: ({ args }) => [
    `Fetches a file, and saves it here.`,
    flow('the internet', state.saved || word(args)),
  ],
  $ss: ({ text }) => [
    `Shows which doors (ports) of this computer are open, and who listens there.`,
    page(rowsOf(text).slice(1), () => true),
  ],
  $ssh({ args }) {
    const command = rest(args).slice(1).join(' ');
    const where = state.visited?.name || word(args);
    return command
      ? [
          `Goes to ${b(where)}, does <b>one</b> thing there, and comes back.`,
          row(node('you'), arrow, node(where, 'here arrives'), arrow, node('you')),
        ]
      : [
          `Opens a terminal on ${b(where)}. From now on, everything you type happens <b>there</b>.`,
          flow('you', where),
        ];
  },
  $exit: () => [
    `Closes the connection. You are back on ${b(state.machine)}.`,
    flow('there', state.machine),
  ],
  '$ssh-keygen': () => [
    `Makes two files that belong together. The <b>private</b> one never leaves this computer. The <b>public</b> one is for others.`,
    row(locked('id_ed25519'), paper('id_ed25519.pub', 'arrives')),
  ],
  '$ssh-copy-id': ({ args }) => [
    `Gives the <b>public</b> half to ${b(args.at(-1)!)}. From now on your key opens that door.`,
    flow('id_ed25519.pub', args.at(-1)!),
  ],
  $scp: ({ args }) => [
    `Copies files to another computer, through ssh. The part before the ${b(':')} is the computer.`,
    flow(base(rest(args)[0]), args.at(-1)!),
  ],
  $rsync({ args }) {
    const files: string[] = state.sent?.files || [];
    return [
      state.sent?.dry
        ? `Shows what it <b>would</b> do. Nothing is copied yet.`
        : files.length
          ? `Compares both sides first, and sends only what is <b>different</b>.`
          : `Both sides are the same already, so it sends <b>nothing</b>.`,
      row(cards(files.length ? files : ['nothing new'], 4), arrow, node(args.at(-1)!, 'here')),
    ];
  },
};
bashDrawings['$.'] = bashDrawings.$source;
bashDrawings.$until = bashDrawings.$while;
bashDrawings['$apt-get'] = bashDrawings.$apt;
bashDrawings.$group = bashDrawings.$if;
bashDrawings.$case = bashDrawings.$if;
bashDrawings.$pico = bashDrawings.$nano;
bashDrawings.$vi = bashDrawings.$vim;
