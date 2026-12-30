/** The radio of Kestrel. `tune 7` listens to one channel, and `tune all` tries them all. */
import type { Io } from '../../engine/bash/run';
import { state } from '../../engine/state';

/** Channels that were heard since the last line that the player typed. */
export const tuned = {
  has: (channel: string) => state.heard === `${state.typedLines.length}:${channel}`,
  add: (channel: string) => (state.heard = `${state.typedLines.length}:${channel}`),
};

export function tune([channel = '']: string[], io: Io): number {
  if (channel === 'all') {
    for (let n = 1; n <= 8; n++) one(String(n), io, true);
    return 0;
  }
  if (!/^[1-9]$/.test(channel)) {
    io.err('usage: tune 1-9, or tune all\n');
    return 2;
  }
  return one(channel, io, false);
}
function one(channel: string, io: Io, short: boolean): number {
  if (channel === '3') io.out('channel 3: a pump, humming\n');
  else if (channel === '7') {
    // A program only sees the variables that were exported.
    const code = state.exported.includes('code') ? state.vars.code : '';
    if (code !== 'heron') {
      io.err(
        `channel 7: locked. It wants a word in $code, and ${code ? `"${code}" is wrong` : '$code is empty'}\n`,
      );
      return 1;
    }
    tuned.add('7');
    io.out(short ? 'channel 7: a voice\n' : 'channel 7: "This is Wren, from Kestrel..."\n');
  } else if (channel === '9') io.out('channel 9: "Hello, Halcyon. Is somebody there?"\n');
  else {
    io.err(`channel ${channel}: only noise\n`);
    return 1;
  }
  return 0;
}
