/** An empty Linux computer for the tests, like the one that real/bash.py uses. */
import { bashState } from '../../../src/engine/bash';
import { dir, text } from '../../../src/engine/bash/files';

export const computer = () =>
  bashState(
    dir(
      {
        home: dir({ you: dir({}) }, { own: 'root' }),
        etc: dir({ hostname: text('x\n', { own: 'root' }) }, { own: 'root' }),
        root: dir({ x: text('') }, { own: 'root', mode: 0o700 }),
        tmp: dir({}, { mode: 0o777 }),
      },
      { own: 'root' },
    ),
    { vars: { HOME: '/home/you', USER: 'you', PATH: '/usr/bin' } },
  );
