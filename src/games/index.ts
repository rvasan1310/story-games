/**
 * Every game on the site, in the order they appear on the front page. A part 2 opens from its part 1.
 *
 * Only the cards are here from the start: a title, a picture, the number of chapters. The story itself is
 * a file of its own, and it is loaded when somebody opens it.
 */
import type { Card, Game } from '../types';
import { card as linux } from './linux/card';
import { card as python } from './python/card';
import { card as net } from './net/card';
import { card as git } from './git/card';
import { card as sql } from './sql/card';
import { card as cyber } from './cyber/card';
import { card as cloud } from './cloud/card';
import { card as docker } from './docker/card';
import { card as regex } from './regex/card';
import { card as cyber2 } from './cyber2/card';
import { card as net2 } from './net2/card';
import { card as net3 } from './net3/card';
import { card as net4 } from './net4/card';
import { card as sql2 } from './sql2/card';
import { card as sql3 } from './sql3/card';
import { card as linux2 } from './linux2/card';
import { card as linux3 } from './linux3/card';
import { card as linux4 } from './linux4/card';
import { card as git2 } from './git2/card';
import { card as git3 } from './git3/card';
import { card as cyber3 } from './cyber3/card';
import { card as python2 } from './python2/card';
import { card as python4 } from './python4/card';
import { card as python3 } from './python3/card';

const SHELF: [Card, () => Promise<{ default: Game }>][] = [
  [linux, () => import('./linux')],
  [python, () => import('./python')],
  [net, () => import('./net')],
  [git, () => import('./git')],
  [sql, () => import('./sql')],
  [cyber, () => import('./cyber')],
  [cloud, () => import('./cloud')],
  [docker, () => import('./docker')],
  [regex, () => import('./regex')],
  [cyber2, () => import('./cyber2')],
  [net2, () => import('./net2')],
  [net3, () => import('./net3')],
  [net4, () => import('./net4')],
  [sql2, () => import('./sql2')],
  [sql3, () => import('./sql3')],
  [linux2, () => import('./linux2')],
  [linux3, () => import('./linux3')],
  [linux4, () => import('./linux4')],
  [git2, () => import('./git2')],
  [git3, () => import('./git3')],
  [cyber3, () => import('./cyber3')],
  // Parts go in this order. python4 came later, and saved games already used the name python3.
  [python2, () => import('./python2')],
  [python4, () => import('./python4')],
  [python3, () => import('./python3')],
];

export const cards: Record<string, Card> = Object.fromEntries(
  SHELF.map(([card]) => [card.id, card]),
);

export class NoConnection extends Error {}

const loading: Record<string, Promise<Game>> = {};
/** Brings a story, and remembers it. If the connection breaks, the next call tries again. */
export function loadGame(id: string): Promise<Game> {
  const load = SHELF.find(([card]) => card.id === id)![1];
  return (loading[id] ??= load().then(
    (file) => file.default,
    () => {
      delete loading[id];
      throw new NoConnection();
    },
  ));
}
