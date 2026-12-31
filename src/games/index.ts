/** Every game on the site, in the order they appear on the front page. A part 2 opens from its part 1. */
import type { Game } from '../types';
import cloud from './cloud';
import cyber from './cyber';
import cyber2 from './cyber2';
import cyber3 from './cyber3';
import docker from './docker';
import git from './git';
import git2 from './git2';
import git3 from './git3';
import linux from './linux';
import linux2 from './linux2';
import linux3 from './linux3';
import linux4 from './linux4';
import net2 from './net2';
import net3 from './net3';
import net4 from './net4';
import net from './net';
import python from './python';
import python2 from './python2';
import python3 from './python3';
import python4 from './python4';
import regex from './regex';
import sql from './sql';
import sql2 from './sql2';
import sql3 from './sql3';

export const games: Record<string, Game> = {
  linux,
  python,
  net,
  git,
  sql,
  cyber,
  cloud,
  docker,
  regex,
  cyber2,
  net2,
  net3,
  net4,
  sql2,
  sql3,
  linux2,
  linux3,
  linux4,
  git2,
  git3,
  cyber3,
  // Parts go in this order. python4 came later, and saved games already used the name python3.
  python2,
  python4,
  python3,
};
