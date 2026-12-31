/** Certificates, and the tunnel: openssl, certbot, wg and wg-quick. */
import { sha256 } from '../sha256';
import { state } from '../state';
import { look } from '../bash/files';
import { readAll, tools } from '../bash/run';
import { stop } from '../bash/text';
import { readAddress, readPrefix } from './addresses';
import { lookUp } from './answers';
import { certProblem, lab, longDate, me, type Certificate, type Site } from './host';
import { knock, newPort } from './lab';

const MARK = '-----BEGIN CERTIFICATE-----';
/** Only two things: look at the certificate of a site, and read what is in one. */
tools.openssl = (args, io) => {
  const [what, ...rest] = args;
  const after = (name: string) => rest[rest.indexOf(name) + 1];
  if (what === 's_client') {
    const [name, port] = ((rest.includes('-connect') && after('-connect')) || '').split(':');
    if (!name || !port) stop('s_client: use -connect host:port', 1);
    const to = lookUp(lab(), state.machine, name);
    if (!to || to === 'no dns' || knock(lab(), state.machine, to, +port) !== 'open')
      return stop('connect:errno=111', 1);
    const asked = rest.includes('-servername') ? after('-servername') : name;
    const site = ((state.sites || {}) as Record<string, Site>)[asked];
    if (!site?.cert) return stop('error:0A00010B:SSL routines::wrong version number', 1);
    state.looked = `certificate ${asked}`;
    const { cert } = site;
    const problem = certProblem(cert, asked);
    io.out(
      `CONNECTED(00000003)\n---\nCertificate chain\n 0 s:CN = ${cert.names[0]}\n   i:${cert.issuer}\n   v:NotBefore: ${longDate(cert.from)}; NotAfter: ${longDate(cert.until)}\n---\nServer certificate\n${MARK}\n${sha256(asked).slice(0, 48)}\n#${asked}\n-----END CERTIFICATE-----\n---\nVerify return code: ${problem === 'certificate has expired' ? '10 (certificate has expired)' : problem === 'self-signed certificate' ? '18 (self-signed certificate)' : '0 (ok)'}\n`,
    );
    return;
  }
  if (what === 'x509') {
    const text = rest.includes('-in') ? look(after('-in') || '').node?.t || '' : readAll(io);
    const name = text.match(/^#(.+)$/m)?.[1];
    const cert = ((state.sites || {}) as Record<string, Site>)[name || '']?.cert;
    if (!text.includes(MARK) || !cert)
      return stop('Could not read certificate from <stdin>\nUnable to load certificate', 1);
    if (rest.includes('-subject')) io.out(`subject=CN = ${cert.names[0]}\n`);
    if (rest.includes('-issuer')) io.out(`issuer=${cert.issuer}\n`);
    if (rest.includes('-dates') || rest.includes('-startdate'))
      io.out(`notBefore=${longDate(cert.from)}\n`);
    if (rest.includes('-dates') || rest.includes('-enddate'))
      io.out(`notAfter=${longDate(cert.until)}\n`);
    if (rest.includes('-ext'))
      io.out(
        `X509v3 Subject Alternative Name: \n    ${cert.names.map((one) => `DNS:${one}`).join(', ')}\n`,
      );
    return;
  }
  stop(`Invalid command '${what || ''}'; type "help" for a list.`, 1);
};
const later = (day: string, days: number) =>
  new Date(Date.parse(day) + days * 86400000).toISOString().slice(0, 10);
tools.certbot = (args, io) => {
  if (state.user !== 'root')
    stop(
      "The following error was encountered:\n[Errno 13] Permission denied: '/var/log/letsencrypt'\nEither run as root, or set --config-dir, --work-dir, and --logs-dir to writeable paths.",
      1,
    );
  if (args[0] === 'certificates') {
    for (const [name, cert] of Object.entries((state.certs || {}) as Record<string, Certificate>))
      io.out(
        `  Certificate Name: ${name}\n    Domains: ${cert.names.join(' ')}\n    Expiry Date: ${cert.until}${cert.until < state.today ? ' (INVALID: EXPIRED)' : ''}\n`,
      );
    return;
  }
  if (args[0] !== 'renew')
    return stop('certbot: here only "certbot certificates" and "certbot renew" work.', 1);
  const old = Object.entries((state.certs || {}) as Record<string, Certificate>).filter(
    ([, cert]) => cert.until < later(state.today, 30),
  );
  if (!old.length)
    return io.out(
      'The following certificates are not due for renewal yet:\nNo renewals were attempted.\n',
    );
  for (const [name, cert] of old) {
    // The new one is on the disk. The web server still has the old one in its memory.
    state.certs[name] = { ...cert, from: state.today, until: later(state.today, 90) };
    io.out(`Renewing an existing certificate for ${cert.names.join(' and ')}\n`);
  }
  io.out(
    `\nCongratulations, all renewals succeeded:\n${old.map(([name]) => `  /etc/letsencrypt/live/${name}/fullchain.pem (success)\n`).join('')}`,
  );
  state.renewed = true;
};

/* ---------- WireGuard ---------- */

const KEY = /^[A-Za-z0-9+/]{43}=$/;
const toKey = (text: string) => btoa(sha256(text).slice(0, 32)).slice(0, 43) + '=';
export const publicOf = (secret: string) => toKey('public of ' + secret.trim());
/** The sections of a wg0.conf: [Interface] and [Peer], with their lines. */
export function readTunnel(text: string) {
  const parts = text.split(/^\s*\[(\w+)\]\s*$/m).slice(1);
  const read = (name: string) => {
    const at = parts.findIndex((part, i) => i % 2 === 0 && part.toLowerCase() === name);
    if (at < 0) return {} as Record<string, string>;
    return Object.fromEntries(
      parts[at + 1]
        .split('\n')
        .map((line) => line.replace(/#.*/, '').match(/^\s*(\w+)\s*=\s*(.+?)\s*$/))
        .filter((m) => !!m)
        .map((m) => [m![1].toLowerCase(), m![2]]),
    ) as Record<string, string>;
  };
  return { mine: read('interface'), peer: read('peer') };
}
/** What is wrong with it, in the words of the real one, or nothing. */
export function tunnelProblem(text: string): string | null {
  const { mine, peer } = readTunnel(text);
  if (!mine.privatekey)
    return 'Unable to parse configuration: PrivateKey is missing in [Interface]';
  if (!KEY.test(mine.privatekey))
    return `Key is not the correct length or format: \`${mine.privatekey}'`;
  if (!readPrefix(mine.address))
    return `Error: any valid prefix is expected rather than "${mine.address || ''}".`;
  if (!peer.publickey) return 'Unable to parse configuration: PublicKey is missing in [Peer]';
  if (!KEY.test(peer.publickey))
    return `Key is not the correct length or format: \`${peer.publickey}'`;
  if (!peer.allowedips?.split(',').every((one) => readPrefix(one.trim())))
    return `AllowedIP is not in the right form: \`${peer.allowedips || ''}'`;
  if (!/^[\w.:[\]-]+:\d+$/.test(peer.endpoint || ''))
    return `Unable to find port of endpoint: \`${peer.endpoint || ''}'`;
  return null;
}
tools.wg = (args, io) => {
  const [what = 'show'] = args;
  if (what === 'genkey') {
    // Not a real secret: a saved game has to make the same one again.
    state.keys = (state.keys || 0) + 1;
    return io.out(toKey(`secret ${state.machine} ${state.keys}`) + '\n');
  }
  if (what === 'pubkey') {
    const secret = readAll(io).trim();
    if (!KEY.test(secret)) return stop('wg: Key is not the correct length or format', 1);
    return io.out(publicOf(secret) + '\n');
  }
  if (what !== 'show') return stop(`Invalid subcommand: \`${what}'\nUsage: wg <cmd> [<args>]`, 1);
  if (state.user !== 'root')
    return stop('Unable to access interface wg0: Operation not permitted', 1);
  const { tunnel } = state;
  if (!tunnel) return;
  io.out(
    `interface: wg0\n  public key: ${publicOf(tunnel.mine.privatekey)}\n  private key: (hidden)\n  listening port: 51820\n\npeer: ${tunnel.peer.publickey}\n  endpoint: ${tunnel.peer.endpoint}\n  allowed ips: ${tunnel.peer.allowedips}\n${tunnel.up ? '  latest handshake: 4 seconds ago\n  transfer: 1.21 KiB received, 1.48 KiB sent\n' : ''}`,
  );
  state.looked = 'tunnel';
};
tools['wg-quick'] = (args, io) => {
  const [does, name] = args;
  if (!/^(up|down)$/.test(does) || !name)
    stop('Usage: wg-quick [ up | down ] [ CONFIG_FILE | INTERFACE ]', 1);
  if (state.user !== 'root') stop('wg-quick must be run as root. Please run it with sudo.', 1);
  const path = name.includes('/') || name.endsWith('.conf') ? name : `/etc/wireguard/${name}.conf`;
  const here = me();
  if (does === 'down') {
    if (!state.tunnel) return stop(`wg-quick: \`wg0' is not a WireGuard interface`, 1);
    delete here.ports.wg0;
    here.routes = here.routes.filter((route) => route.dev !== 'wg0');
    lab().cables = lab().cables.filter(({ a }) => a[1] !== 'wg0');
    state.tunnel = null;
    return io.err('[#] ip link delete dev wg0\n');
  }
  if (state.tunnel) stop(`wg-quick: \`wg0' already exists`, 1);
  const file = look(path);
  if (!file.node || file.node.d) stop(`wg-quick: \`${path}' does not exist`, 1);
  const problem = tunnelProblem(file.node!.t || '');
  if (problem)
    stop(
      `[#] ip link add wg0 type wireguard\n${problem}\nConfiguration parsing error\n[#] ip link delete dev wg0`,
      1,
    );
  const { mine, peer } = readTunnel(file.node!.t || '');
  const address = readPrefix(mine.address)!;
  here.ports.wg0 = newPort(here.name, 'wg0', { addresses: [address] });
  for (const one of peer.allowedips.split(','))
    here.routes.push({
      to: readPrefix(one.trim())!,
      dev: 'wg0',
      ...(state.gate && { via: readAddress(state.gate.address)! }),
    });
  // The other side only answers if both know each other's public key, and the way there is open.
  const { gate } = state;
  const [host, port] = [peer.endpoint.replace(/:\d+$/, ''), +peer.endpoint.split(':').pop()!];
  const there = lookUp(lab(), state.machine, host);
  const up =
    !!gate &&
    peer.publickey === gate.key &&
    (gate.knows as string[]).includes(publicOf(mine.privatekey)) &&
    !!there &&
    there !== 'no dns' &&
    knock(lab(), state.machine, there, port, 'udp') === 'open';
  if (up) lab().cables.push({ a: [here.name, 'wg0'], b: [gate.device, 'wg0'] });
  state.tunnel = { mine, peer, up };
  io.err(
    `[#] ip link add wg0 type wireguard\n[#] wg setconf wg0 /dev/fd/63\n[#] ip -4 address add ${mine.address} dev wg0\n[#] ip link set mtu 1420 up dev wg0\n${peer.allowedips
      .split(',')
      .map((one) => `[#] ip -4 route add ${one.trim()} dev wg0\n`)
      .join('')}`,
  );
};
