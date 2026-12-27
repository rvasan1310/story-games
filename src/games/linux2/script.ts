/**
 * A very small part of bash: variables, `for` loops, and scripts with one command on each line.
 * tests/unit/first-winter.test.ts runs the same scripts in the real bash and compares.
 */
import { builtins, fail, tokens } from '../../engine/shell';
import { game } from '../../engine/state';

type Vars = Record<string, string>;

/** Puts the values of variables in their place, except inside 'single quotes'. */
export const fillIn = (line: string, vars: Vars) =>
  line.replace(/'[^']*'|\$\{?(\w+)\}?/g, (all, name) => (name ? (vars[name] ?? '') : all));

/** Runs one command that is already filled in, such as "heat kitchen". */
export function runCommand(line: string): string {
  const parts = tokens(line);
  if (parts.some((part) => part.op))
    fail(
      'syntax error: no pipes or arrows in here',
      'This little shell only runs plain commands inside a loop or a script.',
    );
  const [name, ...args] = parts.map((part) => part.t!);
  if (!name) return '';
  const known = { ...builtins, ...game.commands } as Record<string, any>;
  if (Object.hasOwn(known, name)) return known[name](args);
  if (name.startsWith('./') && game.runFile) {
    return builtinRunFile(name, args);
  }
  return fail(`${name}: command not found`);
}
let builtinRunFile: (name: string, args: string[]) => string = () => '';
/** The game tells us how it runs a file, so that a loop can use ./warm.sh too. */
export const useRunFile = (run: typeof builtinRunFile) => (builtinRunFile = run);

/** for X in a b c; do COMMAND; done */
export function runLoop(line: string, vars: Vars): string {
  const m = line.match(/^for\s+(\w+)\s+in\s+([^;]*?)\s*;\s*do\s+(.+?)\s*;\s*done;?$/);
  if (!m) {
    const missing = !/\bin\b/.test(line)
      ? 'After the name comes <code>in</code>, and then the list.'
      : !/;\s*do\b/.test(line)
        ? 'After the list you need <code>; do</code>, with the semicolon.'
        : !/;\s*done\b/.test(line)
          ? 'It has to end with <code>; done</code>, with the semicolon.'
          : 'Check the order: <code>for ROOM in LIST; do COMMAND; done</code>';
    fail('bash: syntax error in the loop', missing);
  }
  const [, name, list, body] = m!;
  return fillIn(list, vars)
    .split(/\s+/)
    .filter(Boolean)
    .map((value) => runLine(body, { ...vars, [name]: value }))
    .filter(Boolean)
    .join('\n');
}

function runLine(line: string, vars: Vars): string {
  // The commands in a loop are separated by semicolons.
  if (/^for\s/.test(line)) return runLoop(line, vars);
  return line
    .split(/\s*;\s*/)
    .map((command) => runCommand(fillIn(command, vars)))
    .filter(Boolean)
    .join('\n');
}

/** Runs a whole script. $1 is the first word after its name, $2 the second. */
export function runScript(text: string, args: string[]): string {
  const vars: Vars = Object.fromEntries(args.map((arg, i) => [String(i + 1), arg]));
  const out: string[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const set = line.match(/^(\w+)=("?)([^"]*)\2$/);
    if (set) vars[set[1]] = fillIn(set[3], vars);
    else out.push(runLine(line, vars));
  }
  return out.filter(Boolean).join('\n');
}
