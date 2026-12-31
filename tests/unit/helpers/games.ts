/** All games at once. The site itself loads one at a time. */
import { cards, loadGame } from '../../../src/games';
import type { Game } from '../../../src/types';

const all = await Promise.all(Object.keys(cards).map(loadGame));
export const games: Record<string, Game> = Object.fromEntries(all.map((game) => [game.id, game]));
