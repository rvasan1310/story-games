/**
 * Every command of The Inspector. gpg, shred and openssl are here, and the others in network.ts,
 * siem.ts and proof.ts.
 *
 * Nothing here is really encrypted. A locked file remembers its text and who can open it, and the
 * messages are copied from GnuPG 2.4 and OpenSSL 3. tests/unit/inspector.test.ts checks the rest.
 */
import { sha256 } from '../../engine/sha256';
import { emit, fail, find } from '../../engine/shell';
import { state } from '../../engine/state';
import type { Certificate } from './evidence';
import { networkTools } from './network';
import { proofTools } from './proof';
import { splunk, unquoted } from './siem';

/** Text that nobody can read. It is always the same for the same file, because saves are replayed. */
export function scramble(text: string): string {
  const signs = '¬§ÿ¤µ¶þ±Ø¿æ÷«Æ»ð';
  const bytes = [0, 1, 2].map((n) => sha256(`${n}${text}`)).join('');
  const letters = [...bytes].map((hex, i) => (i % 5 === 3 ? hex : signs[parseInt(hex, 16)]));
  return letters.join('').replace(/(.{48})/g, '$1\n');
}

/** Locks some text. `opens` is who can open it again: a passphrase, or the owner of a private key. */
const lock = (text: string, opens: string) => ({
  t: scramble(opens + text),
  own: 'you',
  secret: { text, opens },
});

/** A signature belongs to one exact text. Change one letter, and it does not fit any more. */
export const signature = (text: string) => ({
  t: scramble(`signature${text}`),
  own: 'priya',
  signs: sha256(text),
});

export const certificate = (cert: Certificate) => ({
  t: `-----BEGIN CERTIFICATE-----\n${btoa(sha256(cert.subject + cert.from)).replace(/(.{64})/g, '$1\n')}\n-----END CERTIFICATE-----`,
  own: 'priya',
  cert,
});

const KEYS: Record<string, string> = {
  larkspur: 'Larkspur Zoo <office@larkspur.example>',
  fenwick: 'Fenwick Wildlife Park <keys@fenwick.example>',
};
const FINGERPRINTS: Record<string, string> = {
  larkspur: '6D5AFAC8B64A496695F4167C61FFFE635EBE5678',
  fenwick: '8CA2D68C7612D335F93EA23FA4F9C75DFEA55C39',
};

/** The key that belongs to a name, the way gpg looks it up: any part of the name or address. */
const keyFor = (name: string) =>
  Object.keys(KEYS).find((id) => KEYS[id].toLowerCase().includes(name.toLowerCase()));

const LIST = `/home/you/.gnupg/pubring.kbx
----------------------------
${Object.keys(KEYS)
  .map(
    (id) =>
      `pub   ed25519 2026-11-02 [SC]\n      ${FINGERPRINTS[id]}\nuid           [${id === 'larkspur' ? 'ultimate' : '  full  '}] ${KEYS[id]}`,
  )
  .join('\n\n')}`;

function open(command: string, path: string) {
  const found = find(path);
  if (found.err)
    fail(
      `${command}: can't open '${path}': ${found.err}`,
      'Check the name with <code>ls</code>. Spelling and dots matter.',
    );
  if (found.n.d) fail(`${command}: ${path}: Is a directory`, 'That is a folder.');
  return { node: found.n, name: found.parts.at(-1) as string };
}

/** Puts a new file next to the others. */
function put(name: string, node: any) {
  find('.').n.d[name] = node;
  if (!state.seen.includes(name)) state.seen.push(name);
}

/** Reads gpg's options. Short ones can be glued together, like -er. */
function gpgOptions(args: string[]) {
  const long: Record<string, string> = {
    '--symmetric': 'c',
    '--encrypt': 'e',
    '--decrypt': 'd',
    '--recipient': 'r',
    '--list-keys': 'k',
    '--verify': 'v',
    '--detach-sign': 'b',
  };
  const does: string[] = [];
  const files: string[] = [];
  let recipient: string | undefined;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg[0] !== '-') {
      files.push(arg);
      continue;
    }
    const letters = arg.startsWith('--') ? [long[arg]] : [...arg.slice(1)];
    for (const letter of letters) {
      if (!letter || !'cedrkvb'.includes(letter) || arg === '-v')
        fail(
          `gpg: invalid option "${arg}"`,
          'You need <code>-c</code>, <code>-e -r</code>, <code>-d</code>, <code>--list-keys</code>, <code>--verify</code> and <code>--detach-sign</code>.',
        );
      if (letter === 'r') recipient = args[++i];
      else does.push(letter);
    }
  }
  return { does: does[0], files, recipient, wantsRecipient: args.some((a) => /^-\w*r$/.test(a)) };
}

function verify([sigPath, textPath]: string[]) {
  if (!sigPath)
    fail(
      'gpg: which signature?',
      'First the signature, then the message: <code>gpg --verify reply-1.txt.sig reply-1.txt</code>',
    );
  const { node: sig, name } = open('gpg', sigPath);
  if (!sig.signs)
    fail(
      'gpg: no valid OpenPGP data found.',
      'The signature is the file that ends in <code>.sig</code>, and it comes first.',
    );
  const guess = name.replace(/\.sig$/, '');
  const text = open('gpg', textPath || guess);
  const good = sha256(text.node.t) === sig.signs;
  state.checked = { ...state.checked, [text.name]: good ? 'good' : 'bad' };
  emit('verify', { file: text.name, now: sha256(text.node.t), signed: sig.signs });
  return `${textPath ? '' : `gpg: assuming signed data in '${guess}'\n`}gpg: Signature made ${sig.by ? 'Fri Jan 15 05:41:20' : 'Mon Jan 11 10:12:44'} 2027 GMT
gpg:                using EDDSA key ${FINGERPRINTS[sig.by || 'fenwick']}
gpg: ${good ? 'Good' : 'BAD'} signature from "${KEYS[sig.by || 'fenwick']}" [${sig.by ? 'ultimate' : 'full'}]`;
}

export const secretTools: Record<string, (args: string[], piped?: string) => string> = {
  ...networkTools,
  ...proofTools,
  splunk,
  stats: unquoted('stats'),
  where: unquoted('where'),

  gpg(args) {
    const { does, files, recipient, wantsRecipient } = gpgOptions(args);
    if (does === 'k') {
      emit('keys', { names: Object.values(KEYS) });
      return LIST;
    }
    if (does === 'v') return verify(files);
    if (!does)
      fail(
        'gpg: no command supplied',
        'Say what it should do. For example, <code>gpg -c notes.txt</code> locks a file.',
      );
    if (!files.length)
      fail(
        'gpg: missing file name',
        `Which file? For example: <code>gpg -${does} notes.txt</code>`,
      );
    const { node, name } = open('gpg', files[0]);

    if (does === 'd') {
      if (!node.secret)
        fail(
          'gpg: no valid OpenPGP data found.',
          'That file is not locked. Read it with <code>cat</code>.',
        );
      const { text, opens } = node.secret;
      if (opens === 'fenwick') {
        state.flags.locked_out = true;
        emit('nokey', { file: name });
        fail(
          `gpg: encrypted with cv25519 key, ID 2C6BAEF4C5D68E42, created 2026-11-02\n      "${KEYS.fenwick}"\ngpg: public key decryption failed: No secret key\ngpg: decryption failed: No secret key`,
        );
      }
      emit('unlock', { file: name, text });
      return text;
    }

    if (does === 'b') {
      if (state.here(`${name}.sig`)) fail(`gpg: ${name}.sig exists already`, 'It is signed.');
      put(`${name}.sig`, { ...signature(node.t), own: 'you', by: 'larkspur' });
      emit('sign', { file: name });
      return '';
    }
    if (node.secret) fail(`gpg: ${name} is locked already`, 'Once is enough.');
    if (node.cert || node.signs)
      fail('You stop yourself.', 'That one is not a secret. Everybody may see it.');
    if (does === 'c') {
      put(`${name}.gpg`, lock(node.t, 'passphrase'));
      emit('locks', { file: name });
      return '';
    }
    if (!recipient)
      fail(
        'gpg: You did not specify a user ID. (you may use "-r")',
        wantsRecipient
          ? 'After <code>-r</code> comes a name: <code>-r fenwick</code>'
          : `Who may open it? Add <code>-r</code> and a name: <code>gpg -e -r fenwick ${name}</code>`,
      );
    const key = keyFor(recipient!);
    if (!key)
      fail(
        `gpg: ${recipient}: skipped: No public key\ngpg: ${name}: encryption failed: No public key`,
        'You can only lock something for people whose public key you have. <code>gpg --list-keys</code> shows them.',
      );
    put(`${name}.gpg`, lock(node.t, key!));
    emit('locks', { file: name, owner: KEYS[key!].replace(/ <.*/, '') });
    return '';
  },

  shred(args) {
    const files = args.filter((arg) => arg[0] !== '-');
    const remove = args.some((arg) => /^-\w*u/.test(arg));
    if (!files.length)
      fail('shred: missing file operand', 'Which file? <code>shred -u vault.txt</code>');
    const { name } = open('shred', files[0]);
    if (!find('.').n.d[`${name}.gpg`])
      fail(
        'You stop yourself just in time.',
        'There is no locked copy of that one. If you shred it, it is gone.',
      );
    if (!remove)
      fail(
        'You stop for a second.',
        'Without <code>-u</code>, it fills the file with nonsense and leaves it there. <code>shred -u</code> also removes it.',
      );
    delete find('.').n.d[name];
    emit('shred', { file: name });
    return '';
  },

  openssl([command, ...args]) {
    if (command !== 'x509')
      fail(
        `openssl: '${command || ''}' is not something you need today`,
        'Certificates are called <b>x509</b> here: <code>openssl x509 -in portal.crt -noout -issuer</code>',
      );
    const at = args.indexOf('-in');
    if (at < 0 || !args[at + 1])
      fail(
        'openssl: which certificate?',
        'Name the file after <code>-in</code>: <code>openssl x509 -in portal.crt -noout -issuer</code>',
      );
    const { node, name } = open('openssl', args[at + 1]);
    if (!node.cert)
      fail(
        `Could not find certificate from ${name}`,
        'The certificates end in <code>.crt</code>. <code>ls</code> shows them.',
      );
    const { subject, issuer, from, to } = node.cert;
    const lines = args.flatMap((arg) => {
      if (arg === '-subject') return [`subject=${subject}`];
      if (arg === '-issuer') return [`issuer=${issuer}`];
      if (arg === '-dates') return [`notBefore=${from}`, `notAfter=${to}`];
      if (arg === '-enddate') return [`notAfter=${to}`];
      if (arg === '-startdate') return [`notBefore=${from}`];
      return [];
    });
    if (!lines.length)
      state.tips.push(
        'Say what you want to know: <code>-subject</code> (who is it for?), <code>-issuer</code> (who vouches for it?) or <code>-dates</code>.',
      );
    emit('certificate', { file: name, lines: [...lines] });
    if (!args.includes('-noout')) lines.push(node.t);
    return lines.join('\n');
  },
};
