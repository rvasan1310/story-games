import { beforeEach, expect, it } from 'vitest';
import { shellState } from '../../src/engine/shell';
import { setState, state } from '../../src/engine/state';
import { plainQuotes } from '../../src/engine/text';
import { certificate, secretTools, signature } from '../../src/games/cyber3/commands';
import { FORGED, PORTAL, REPLY, VAULT } from '../../src/games/cyber3/evidence';
import inspector from '../../src/games/cyber3';
import { flat, inside, mayPass, rooms } from '../../src/games/cyber3/network';
import { calculate } from '../../src/games/cyber3/proof';
import { events, search, STRANGER } from '../../src/games/cyber3/siem';

const { apt, gpg, nc, nmap, openssl, sha256sum, shred, ufw } = secretTools;
const run = (tool: typeof gpg, line: string) => tool(line.split(' '));
/** What a command says when it stops. */
const problem = (tool: typeof gpg, line: string) => {
  try {
    run(tool, line);
  } catch (error: any) {
    return error.m as string;
  }
  return 'it worked';
};
const desk = () => state.root.d.office.d;

beforeEach(() => {
  const files = {
    'vault.txt': { t: VAULT, own: 'you' },
    'reply-1.txt': { t: REPLY },
    'reply-1.txt.sig': signature(REPLY),
    'reply-2.txt': { t: FORGED },
    'reply-2.txt.sig': signature(REPLY),
    'portal.crt': certificate(PORTAL),
  };
  setState({
    ...shellState({ d: { office: { d: files } } }, ['office'], 'larkspur'),
    seen: [],
    flags: {},
    rules: [],
    net: flat(),
    here_ip: '10.0.8.52',
    here: (name: string) => desk()[name],
  });
});

it('locks with a passphrase, keeps the first file, and opens again', () => {
  run(gpg, '-c vault.txt');
  expect(desk()['vault.txt'].t).toBe(VAULT);
  expect(desk()['vault.txt.gpg'].t).not.toMatch(/4417|gate/i);
  expect(run(gpg, '-d vault.txt.gpg')).toBe(VAULT);
});

it('locks for one person, however it is written, and then you cannot open it', () => {
  for (const line of [
    '-e -r fenwick',
    '-er fenwick',
    '--encrypt --recipient Fenwick',
    '-r keys@fenwick.example -e',
  ]) {
    delete desk()['vault.txt.gpg'];
    run(gpg, `${line} vault.txt`);
    expect(desk()['vault.txt.gpg'].secret.opens, line).toBe('fenwick');
  }
  expect(problem(gpg, '-d vault.txt.gpg')).toContain('decryption failed: No secret key');
  expect(problem(gpg, '-e -r neil reply-1.txt')).toContain('No public key');
  expect(problem(gpg, '-e reply-1.txt')).toContain('did not specify a user ID');
});

it('a signature fits one exact text', () => {
  expect(run(gpg, '--verify reply-1.txt.sig reply-1.txt')).toContain('Good signature');
  expect(run(gpg, '--verify reply-1.txt.sig')).toContain('assuming signed data');
  expect(run(gpg, '--verify reply-2.txt.sig reply-2.txt')).toContain('BAD signature');
  desk()['reply-1.txt'].t += ' ';
  expect(run(gpg, '--verify reply-1.txt.sig reply-1.txt')).toContain('BAD signature');
  expect(problem(gpg, '--verify reply-1.txt reply-1.txt.sig')).toContain('no valid OpenPGP data');
});

it('shred only destroys what has a locked copy', () => {
  expect(problem(shred, '-u vault.txt')).toContain('just in time');
  run(gpg, '-c vault.txt');
  expect(problem(shred, 'vault.txt')).toContain('stop for a second');
  run(shred, '-u vault.txt');
  expect(desk()['vault.txt']).toBeUndefined();
});

it('reads a certificate', () => {
  expect(run(openssl, 'x509 -noout -issuer -in portal.crt')).toBe(`issuer=${PORTAL.issuer}`);
  expect(run(openssl, 'x509 -in portal.crt')).toContain('BEGIN CERTIFICATE');
  expect(problem(openssl, 'x509 -in vault.txt -noout -issuer')).toContain(
    'Could not find certificate',
  );
});

it('nmap finds who is there, which ports are open, and which versions', () => {
  expect(run(nmap, '-sn 10.0.8.0/24')).toContain('256 IP addresses (7 hosts up)');
  expect(run(nmap, '10.0.8.52')).toMatch(/PORT +STATE SERVICE\n23\/tcp open +telnet/);
  expect(run(nmap, '-sV 10.0.8.30')).toContain('443/tcp open  https   Apache httpd 2.4.49');
  expect(run(nmap, '10.0.8.200')).toContain('Host seems down');
  expect(problem(nmap, '8.8.8.8')).toContain('hands off');
  expect(problem(nmap, '-sn 10.0.0.0/8')).toContain('hands off');
  expect(problem(nmap, '-sv 10.0.8.30')).toContain('unrecognized option');
});

it('apt only works on the right computer, and closes the hole', () => {
  expect(problem(apt, 'install --only-upgrade apache2')).toContain('You stop');
  state.machine = 'tickets';
  expect(run(apt, 'list --upgradable')).toContain('upgradable from: 2.4.49');
  run(apt, 'install --only-upgrade apache2');
  expect(run(nmap, '-sV 10.0.8.30')).toContain('2.4.66');
  expect(run(apt, 'install apache2')).toContain('already the newest');
});

it('the firewall lets through what a rule says, and nothing else', () => {
  expect(inside('10.0.20.7', '10.0.20.0/24')).toBe(true);
  expect(inside('10.0.21.7', '10.0.20.0/24')).toBe(false);
  expect(run(nc, '-zv 10.0.8.9 443')).toBe(
    'Connection to 10.0.8.9 443 port [tcp/https] succeeded!',
  );
  expect(run(nc, '-zv 10.0.8.9 80')).toContain('Connection refused');
  state.net = rooms();
  state.here_ip = '10.0.30.52';
  expect(mayPass('10.0.30.52', '10.0.40.10', 443)).toBe(true);
  run(ufw, 'default deny routed');
  expect(mayPass('10.0.30.52', '10.0.40.10', 443)).toBe(false);
  run(ufw, 'route allow from 10.0.30.52 to 10.0.40.20 port 1883');
  run(ufw, 'route allow proto tcp from 10.0.20.0/24 to 10.0.40.10 port 443');
  expect(mayPass('10.0.30.52', '10.0.40.20', 1883)).toBe(true);
  expect(mayPass('10.0.30.60', '10.0.40.20', 1883)).toBe(false);
  expect(mayPass('10.0.20.9', '10.0.40.10', 443)).toBe(true);
  expect(mayPass('10.0.20.9', '10.0.40.10', 22)).toBe(false);
  expect(run(nc, '-zv -w 2 10.0.40.10 443')).toContain('timed out: Operation now in progress');
  expect(run(nc, '-zvw2 10.0.40.20 1883')).toContain('succeeded');
  expect(run(ufw, 'show added').split('\n')).toHaveLength(3);
  run(ufw, 'route delete allow from 10.0.30.52 to 10.0.40.20 port 1883');
  expect(mayPass('10.0.30.52', '10.0.40.20', 1883)).toBe(false);
  expect(problem(ufw, 'route allow from 10.0.30 to 10.0.40.20')).toContain('Bad source address');
  expect(problem(ufw, 'route allow from 10.0.20.0/24 port 443 to 10.0.40.10')).toContain('stop');
});

it('the logs tell the story, and nothing by accident', () => {
  const count = (query: string) => search(query).rows;
  expect(events.length).toBeGreaterThan(850);
  expect(events.length).toBeLessThan(900);
  expect(count('index=zoo | stats count by source')).toHaveLength(5);
  expect(count('index=zoo source=signin action=failure | stats count by src')).toEqual([
    { src: '10.0.20.11', count: '2' },
    { src: '10.0.20.17', count: '1' },
    { src: STRANGER, count: '13' },
  ]);
  const tried = count(`index=zoo src=${STRANGER} | stats count by user`);
  expect(tried).toHaveLength(14);
  expect(new Set(tried.map((row) => row.count))).toEqual(new Set(['1']));
  expect(count(`index=zoo src=${STRANGER} action=success`)).toMatchObject([
    { time: '04:35', user: 'director' },
  ]);
  const story = count('index=zoo user=director').reverse();
  expect(story.map((event) => event.action)).toEqual([
    'success',
    ...Array(6).fill('denied'),
    'approved',
    'new_rule',
    ...Array(3).fill('blocked'),
  ]);
  expect(
    count('index=zoo action=failure | stats dc(user) as users by src | where users > 5'),
  ).toEqual([{ src: STRANGER, users: '13' }]);
  expect(count('index=zoo | stats count by source | sort - count | head 1')[0].source).toBe(
    'firewall',
  );
  expect(count('search index=zoo source=sign*').length).toBe(20);
  expect(() => search('source=mail')).toThrow();
  expect(() => search('index=zoo | stats count by colour')).toThrow();
});

it('calculates like bc', () => {
  // Every answer comes from bc 1.07.1.
  for (const [sum, answer] of [
    ['20000 * 0.25', '5000.00'],
    ['900000 * 0.02', '18000.00'],
    ['900000 / 50', '18000'],
    ['7 / 2', '3'],
    ['(1 + 2) * 3', '9'],
    ['0.5 * 0.5', '.2'],
    ['0.25 * 2', '.50'],
    ['-3 + 1', '-2'],
    ['1.5 + 2', '3.5'],
  ])
    expect(calculate(sum), sum).toBe(answer);
  expect(() => calculate('20,000 * 2')).toThrow();
  expect(() => calculate('8 x 2')).toThrow();
  expect(() => calculate('1 / 0')).toThrow();
});

it('checks files against a list, like sha256sum -c', () => {
  desk()['list.sha256'] = { t: run(sha256sum, 'vault.txt reply-1.txt') };
  expect(run(sha256sum, '-c list.sha256')).toBe('vault.txt: OK\nreply-1.txt: OK');
  desk()['vault.txt'].t += '.';
  expect(run(sha256sum, '-c list.sha256')).toBe(
    'vault.txt: FAILED\nreply-1.txt: OK\nsha256sum: WARNING: 1 computed checksum did NOT match',
  );
  run(gpg, '--detach-sign vault.txt');
  expect(run(gpg, '--verify vault.txt.sig vault.txt')).toContain('Good signature from "Larkspur');
});

it('teaches everything on the cheat sheet, and explains every word once', () => {
  const chapters = Object.values(inspector.chapters);
  const story = chapters
    .flatMap((c) => [
      ...(c.steps as any[]).flatMap((s) => [s.onPass, s.onStart]),
      ...Object.values(c.choices).flatMap((one) => [
        one.after,
        ...one.options.map(([, does]) => does),
      ]),
    ])
    .map(String)
    .join('\n');
  for (const [name, [means, matters, example]] of Object.entries(inspector.words!)) {
    expect(story.split(new RegExp(`word\\)?\\([^)]*["'\`]${name}["'\`]`)).length, name).toBe(2);
    expect(`${means} ${matters}`.split(' ').length, name).toBeLessThan(50);
    // So that it fits on a phone.
    if (example.includes('  '))
      for (const line of example.split('\n')) expect(line.length, line).toBeLessThan(41);
  }
  const learned = chapters.flatMap((c) => (c.steps as any[]).flatMap((s) => s.learn || []));
  expect(new Set([...learned, 'incident response'])).toEqual(
    new Set(Object.keys(inspector.glossary)),
  );
  for (const c of chapters)
    for (const name of c.teach) expect(inspector.glossary, c.name).toHaveProperty([name]);
});

it('understands what an iPhone makes of quotes and dashes', () => {
  expect(plainQuotes('splunk search “index=zoo”')).toBe('splunk search "index=zoo"');
  expect(plainQuotes('gpg —verify ‘a.sig’')).toBe("gpg --verify 'a.sig'");
});
