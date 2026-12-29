import { beforeEach, expect, it } from 'vitest';
import { shellState } from '../../src/engine/shell';
import { setState, state } from '../../src/engine/state';
import { certificate, secretTools, signature } from '../../src/games/cyber3/commands';
import { FORGED, PORTAL, REPLY, VAULT } from '../../src/games/cyber3/evidence';

const { gpg, openssl, shred } = secretTools;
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
