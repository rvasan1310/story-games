/** A small sed: s/old/new/g, d, p, q, and a, i, c with text. Lines can be chosen with 3, 2,5, $ or /word/. */
import { linesOf, pattern, stop } from './text';

type Address = { line?: number; last?: boolean; re?: RegExp };
interface Order {
  from?: Address;
  to?: Address;
  not: boolean;
  what: string;
  re?: RegExp;
  put?: string;
  all?: boolean;
  nth?: number;
  print?: boolean;
  text?: string;
}

function readOrders(script: string, extended: boolean): Order[] {
  let i = 0;
  const bad = (message: string): never =>
    stop(`sed: -e expression #1, char ${Math.min(i, script.length)}: ${message}`);
  const until = (sign: string, name: string) => {
    let text = '';
    while (script[i] !== sign) {
      if (i >= script.length) bad(name);
      if (script[i] === '\\' && script[i + 1] === sign) i++;
      else if (script[i] === '\\') text += script[i++];
      text += script[i++];
    }
    i++;
    return text;
  };
  const address = (): Address | undefined => {
    const number = script.slice(i).match(/^\d+/);
    if (number) {
      i += number[0].length;
      return { line: +number[0] };
    }
    if (script[i] === '$') return (i++, { last: true });
    if (script[i] === '/') {
      i++;
      return { re: new RegExp(pattern(until('/', 'unterminated address regex'), extended)) };
    }
  };
  const orders: Order[] = [];
  const space = () => {
    while (/[\s;]/.test(script[i] || '')) i++;
  };
  for (space(); i < script.length; space()) {
    const order: Order = { not: false, what: '' };
    order.from = address();
    if (script[i] === ',') {
      i++;
      order.to = address() || bad("unexpected `,'");
    }
    while (script[i] === ' ') i++;
    if (script[i] === '!') {
      order.not = true;
      i++;
    }
    order.what = script[i++] || bad('missing command');
    if (order.what === 's') {
      const sign = script[i++];
      if (!sign) bad("unterminated `s' command");
      const source = until(sign, "unterminated `s' command");
      const put = until(sign, "unterminated `s' command");
      const flags = script.slice(i).match(/^[gpiI\d]*/)![0];
      i += flags.length;
      if (script[i] && !/[\s;}]/.test(script[i])) {
        i++;
        bad("unknown option to `s'");
      }
      order.all = flags.includes('g');
      order.print = flags.includes('p');
      order.nth = +(flags.match(/\d+/)?.[0] || 1);
      order.re = new RegExp(pattern(source, extended), 'g' + (/i/i.test(flags) ? 'i' : ''));
      order.put = put;
    } else if (/[aic]/.test(order.what)) {
      const rest = script.slice(i).match(/^\\?\s*([^\n]*)/)!;
      i += rest[0].length;
      order.text = rest[1];
    } else if (!/[dpq=]/.test(order.what)) bad(`unknown command: \`${order.what}'`);
    orders.push(order);
  }
  return orders;
}

export function runSed(script: string, text: string, quiet: boolean, extended: boolean): string {
  const orders = readOrders(script, extended);
  const lines = linesOf(text);
  const inside = new Set<Order>();
  const out: string[] = [];
  const fits = (address: Address, line: string, n: number) =>
    address.line !== undefined
      ? address.line === n
      : address.last
        ? n === lines.length
        : address.re!.test(line);
  for (let n = 1; n <= lines.length; n++) {
    let line = lines[n - 1];
    let [gone, quit] = [false, false];
    const later: string[] = [];
    for (const order of orders) {
      let chosen = true;
      if (order.from && order.to) {
        if (inside.has(order)) {
          if (order.to.line !== undefined ? n >= order.to.line : fits(order.to, line, n))
            inside.delete(order);
          if (order.to.line !== undefined && n > order.to.line) chosen = false;
        } else if (fits(order.from, line, n)) {
          if (!(order.to.line !== undefined && order.to.line <= n)) inside.add(order);
        } else chosen = false;
      } else if (order.from) chosen = fits(order.from, line, n);
      if (chosen === order.not) continue;
      if (order.what === 's') {
        let count = 0;
        let changed = false;
        line = line.replace(order.re!, (...match) => {
          count++;
          if (order.all ? count < order.nth! : count !== order.nth) return match[0];
          changed = true;
          return order.put!.replace(/\\(\d)|\\n|\\(.)|&/g, (all, group, plain) =>
            group ? (match[+group] ?? '') : all === '&' ? match[0] : all === '\\n' ? '\n' : plain,
          );
        });
        if (changed && order.print) out.push(line);
      } else if (order.what === 'p') out.push(line);
      else if (order.what === '=') out.push(String(n));
      else if (order.what === 'a') later.push(order.text!);
      else if (order.what === 'i') out.push(order.text!);
      else if (order.what === 'c') {
        out.push(order.text!);
        gone = true;
        break;
      } else if (order.what === 'd') {
        gone = true;
        break;
      } else if (order.what === 'q') {
        quit = true;
        break;
      }
    }
    if (!gone && !quiet) out.push(line);
    out.push(...later);
    if (quit) break;
  }
  return out.map((line) => line + '\n').join('');
}
