/**
 * The networking commands. Nothing here touches a real network.
 * Each command gets the words after it and returns the text to print, or calls fail().
 */
import { byId, escapeHtml } from '../../engine/dom';
import { tip } from '../../engine/print';
import { fail } from '../../engine/shell';
import { history, state } from '../../engine/state';
export const hosts: Record<string, { ip: string; u: string }> = {
  desk: { ip: '10.0.0.25/24', u: 'you' },
  'harbour-router': { ip: '10.0.4.1/24', u: 'admin' },
  'pump-server': { ip: '10.0.5.10/24', u: 'noor' },
  'core-server': { ip: '10.0.0.10/24', u: 'admin' },
};
const strip = (a) => {
  const r = [];
  for (let i = 0; i < a.length; i++) {
    if (/^-[cw]$/.test(a[i])) i++;
    else if (a[i][0] !== '-') r.push(a[i]);
  }
  return r;
};
export const isIP = (x) => /^\d{1,3}(\.\d{1,3}){3}$/.test(x) && x.split('.').every((n) => +n < 256);
const bad = (m, t) => {
  throw { m, t };
};
const look = (name, srv) =>
  srv === state.world.rogue && name === 'hospital.city'
    ? state.world.rogue
    : { 'hospital.city': '10.0.5.10', 'power.city': '10.0.7.10', 'desk.city': '10.0.0.25' }[name];
const resolve = (x) => {
  if (isIP(x)) return x;
  const ip = look(x, state.world.dns);
  if (!ip)
    fail(
      `ping: ${x}: Name or service not known`,
      'Check the spelling. Names here end in <code>.city</code>.',
    );
  return ip;
};
export const commands: Record<string, (args: string[]) => string> = {
  ip(a) {
    const h = hosts[state.host],
      [o, v, ...r] = a;
    if (/^a(ddr(ess)?)?$/.test(o)) {
      if (!v || v === 'show')
        return `1: lo    inet 127.0.0.1/8\n2: eth0  inet ${state.world.ip?.[state.host] || h.ip}`;
      if (v === 'add') {
        const m = (r[0] || '').match(/^(.+)\/(\d+)$/);
        if (!m || !isIP(m[1]))
          fail(
            'Error: any valid prefix is expected rather than "' + (r[0] || '') + '".',
            'It needs an address and a slash number, like <code>ip addr add 10.0.5.10/24 dev eth0</code>',
          );
        if (r[1] !== 'dev' || r[2] !== 'eth0')
          fail(
            'Not enough information: "dev" argument is required.',
            'Say which network card: add <code>dev eth0</code> at the end.',
          );
        if (state.host === 'desk')
          fail('RTNETLINK answers: File exists', 'Your own address is fine. Leave it alone.');
        (state.world.ip ??= {})[state.host] = r[0];
        return '';
      }
    }
    if (/^r(oute)?$/.test(o)) {
      if (!v || v === 'show')
        return (
          state.world.routes?.[state.host] || [
            'default via 10.0.0.1 dev eth0',
            '10.0.0.0/24 dev eth0',
          ]
        ).join('\n');
      if (v === 'replace' || v === 'add' || v === 'change') {
        if (!/^[\d.]+\/\d+$/.test(r[0] || '') || r[1] !== 'via' || !isIP(r[2] || ''))
          fail(
            'Error: the route is not complete',
            'It reads like a sentence: <code>ip route replace 10.0.7.0/24 via 10.0.6.1</code>',
          );
        const R = state.world.routes?.[state.host];
        if (!R)
          fail(
            'RTNETLINK answers: Operation not permitted',
            'Not on this device. Sign in to the router first.',
          );
        const i = R.findIndex((x) => x.startsWith(r[0]));
        if (i >= 0 && v === 'add')
          fail(
            'RTNETLINK answers: File exists',
            'There is already a route for that. Use <code>replace</code>.',
          );
        const L = `${r[0]} via ${r[2]} dev eth1`;
        i >= 0 ? (R[i] = L) : R.push(L);
        return '';
      }
    }
    fail('Usage: ip addr | ip route', "Try <code>ip addr</code> to see this device's address.");
  },
  ping(a) {
    const t = strip(a)[0];
    if (!t)
      fail(
        'ping: usage error: Destination address required',
        'Say who to call: <code>ping 10.0.0.1</code>',
      );
    if (/^[\d.]+$/.test(t) && !isIP(t))
      fail(
        `ping: ${t}: Name or service not known`,
        'An IP address is four numbers with dots between them, each from 0 to 255.',
      );
    const ip = resolve(t),
      ok =
        ip === '127.0.0.1' ||
        (state.world.reach || []).includes(ip) ||
        // A device always answers itself, at the address that it has right now.
        (state.world.ip?.[state.host] || hosts[state.host].ip).split('/')[0] === ip,
      h = `PING ${t}${t !== ip ? ` (${ip})` : ''}`;
    state.reply = { ip, ok, t };
    return ok
      ? h +
          '\n' +
          [1, 2, 3]
            .map(
              (i) =>
                `reply from ${ip}: seq=${i} time=${(4 + ((ip.length * i) % 9) * 0.7).toFixed(1)} ms`,
            )
            .join('\n') +
          '\n3 sent, 3 received, 0% packet loss'
      : h + '\n(no answer)\n(no answer)\n(no answer)\n3 sent, 0 received, 100% packet loss';
  },
  traceroute(a) {
    const t = strip(a)[0];
    if (!t) fail('traceroute: missing host', 'Say where to: <code>traceroute 10.0.7.10</code>');
    const ip = resolve(t),
      h = state.world.trace?.()[ip] || (state.world.reach?.includes(ip) ? [ip] : ['*', '*']);
    state.reply = { ip };
    return (
      `traceroute to ${ip}\n` +
      h
        .map(
          (x, i) =>
            ` ${i + 1}  ${x === '*' ? '* * *' : x + '  ' + (1.2 + i * 2.3).toFixed(1) + ' ms'}`,
        )
        .join('\n')
    );
  },
  ssh(a) {
    const t = (strip(a)[0] || '').split('@').pop();
    if (!t) fail('usage: ssh ADDRESS', 'Say which device: <code>ssh 10.0.4.1</code>');
    const h = state.world.ssh?.[t] || state.world.ssh?.[look(t, state.world.dns)];
    if (!h)
      fail(
        `ssh: connect to host ${t} port 22: Connection ${(state.world.reach || []).includes(t) ? 'refused' : 'timed out'}`,
        'You cannot sign in there. Check the address.',
      );
    state.host = h;
    return `Welcome to ${h}. Everything you type now runs there.`;
  },
  exit() {
    if (state.host === 'desk')
      fail('exit: you are already at your own desk', 'Use the Chapters button to leave the game.');
    if (state.world.stay)
      fail('exit: the phone is still lying next to that keyboard', 'You are needed here.');
    state.host = 'desk';
    return 'Connection closed. Back at your desk.';
  },
  nslookup(a) {
    const [n, s] = a;
    if (!n) fail('usage: nslookup NAME', 'Say which name: <code>nslookup hospital.city</code>');
    const srv = s || state.world.dns;
    if (!['10.0.0.53', state.world.rogue].includes(srv))
      fail(
        `;; connection timed out; no servers could be reached`,
        "That is not a DNS server. The city's own one is <code>10.0.0.53</code>.",
      );
    const ip = look(n, srv);
    state.reply = { n, srv, ip };
    if (!ip)
      fail(
        `Server:  ${srv}\n** server can't find ${n}: NXDOMAIN`,
        'NXDOMAIN means "no such name".',
      );
    return `Server:  ${srv}\n\nName:    ${n}\nAddress: ${ip}`;
  },
  cat(a) {
    const F = {
      '/etc/resolv.conf': () => 'nameserver ' + state.world.dns,
      ...(state.world.files || {}),
    };
    if (!a[0]) fail('cat: missing file name', '');
    if (!Object.hasOwn(F, a[0]))
      fail(`cat: ${a[0]}: No such file or directory`, 'Try <code>cat /etc/resolv.conf</code>');
    state.reply = { f: a[0] };
    return F[a[0]]();
  },
  echo(a) {
    return a.join(' ');
  },
  ss() {
    if (!state.world.ports) return 'State   Port\nLISTEN  22';
    const n = { 22: 'ssh', 23: 'telnet', 80: 'http', 443: 'https' };
    return (
      'State   Port  Service\n' +
      state.world.ports.map((x) => `LISTEN  ${String(x).padEnd(4)}  ${n[x]}`).join('\n')
    );
  },
  ufw(a) {
    if (!state.world.rules) fail('ufw: there is no firewall on this device', '');
    const [c, x] = a,
      n =
        x == null
          ? null
          : { ssh: 22, telnet: 23, https: 443, http: 80 }[x] || +String(x).replace('/tcp', '');
    if (c === 'status')
      return (
        'Status: ' +
        (state.world.fw ? 'active' : 'ready, not switched on') +
        '\n' +
        (Object.entries(state.world.rules)
          .map(([k, v]) => `${k.padEnd(5)} ${v}`)
          .join('\n') || '(no rules yet)')
      );
    if (c === 'allow' || c === 'deny') {
      if (!n || !state.world.ports.includes(n))
        fail(
          'ERROR: Bad port',
          `Use one of the open ones: ${state.world.ports.map((q) => `<code>${q}</code>`).join(', ')}`,
        );
      state.world.rules[n] = c === 'allow' ? 'ALLOW' : 'DENY';
      return 'Rule added';
    }
    if (c === 'enable') {
      state.world.fw = 1;
      return 'Firewall is active';
    }
    fail(
      'usage: ufw allow PORT | ufw deny PORT | ufw enable | ufw status',
      'For example: <code>ufw deny 23</code>',
    );
  },
  hostname() {
    return state.host;
  },
  whoami() {
    return hosts[state.host].u;
  },
  clear() {
    byId('out').innerHTML = '';
    return '';
  },
  history() {
    return history.join('\n');
  },
  help() {
    tip(
      'Commands in this chapter: ' +
        state.chips.map((k) => `<code>${escapeHtml(k)}</code>`).join(', ') +
        '. Up arrow brings back your last command. Stuck? Press Hint.',
    );
    return '';
  },
};
