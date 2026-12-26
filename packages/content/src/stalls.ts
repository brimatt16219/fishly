import shapes from './places/raftmarket.json' with { type: 'json' };
import type { StallRules } from './tradeTypes.ts';
import type { Corner, DeckPiece } from './types.ts';

const deck = shapes.deck as unknown as readonly DeckPiece[];

/**
 * Players' own stalls on Raftmarket (task 5.58): things with a price in coins, on
 * show while their owner is elsewhere. It is the only way coins go from one player to
 * another, and a tenth of each price goes to nobody. Who may trade at all, and which
 * things may change hands, is as in a trade (`social.ts`).
 */
export const STALLS: StallRules = {
  slots: 6,
  least: 10,
  most: 10_000_000,
  fee: 0.1,
  aDay: 30,
  hangsDays: 30,
  usual: { days: 30, buyers: 5 },
  dear: 3,
  odd: { times: 10, coins: 5000, pair: 5 },
  // Two on each of the two rafts at the front, facing the first camera.
  tables: (shapes.tables as unknown as readonly Corner[]).map(([x, z], i) => ({
    x,
    y: deck[i < 2 ? 19 : 20]?.[4] ?? 0,
    z,
    turn: 0,
  })),
  reach: 2.4,
};
