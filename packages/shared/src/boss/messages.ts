import type { Boss } from '@fishly/content';
import type { Deeds } from '../loadout.ts';
import type { BossEvent } from './fight.ts';

/**
 * What the page and the room say to each other about a great boss. What all
 * see alike, its strength and stage and everybody's flames, is in the room's
 * shared state; this is the rest.
 */

/** What stands on a boss's ground for a player to use: on the wall at sea, in the Nave, and at the Bedside. */
const WORKS = ['fork', 'ring', 'rope', 'answer', 'hold', 'haul', 'hook'] as const;
export type BossWork = (typeof WORKS)[number];

/** From the browser. */
export type BossRequest =
  /** Throws a line at the boss, from where the room has the player, or lets this share of it down. */
  | { type: 'cast'; out?: number }
  /** The reel input went down or came up on this step of this turn. */
  | { type: 'press'; turn: number; step: number; held: boolean }
  /** On ice: begins to saw a hole a step before them, the way they face. */
  | { type: 'saw'; facing: number }
  /** Uses what stands by them: the fork or the bell on the wall at sea, a rope or a stand in the Nave. */
  | { type: 'work'; what: BossWork }
  /** The marks with this id, the last of a wave, have come. The room learns how slow the connection is. */
  | { type: 'seen'; id: number };

/** What a player has done against one boss. */
export interface BossRecord {
  boss: string;
  wins: number;
  /** The fewest hits taken in a win. */
  fewestHits: number;
  /** When it was first beaten, in milliseconds. */
  firstWon: number;
}

/** From the room. */
export type BossMessage =
  | BossEvent
  /** The fight is over for this player: what they got for it, and how often they were hit. */
  | {
      type: 'over';
      won: boolean;
      helped: boolean;
      coins: number;
      xp: number;
      shards: number;
      hits: number;
      /** The coat the next fish they land will wear. */
      coated?: true;
      /** Few enough hits for the gold trophy. */
      unhurt?: true;
      first?: true;
      seconds: number;
      fighters: number;
    }
  | { type: 'records'; records: BossRecord[] };

/** What a player's wins count for, among the things they can earn. */
export function bossDeeds(
  records: readonly BossRecord[],
  bosses: readonly Pick<Boss, 'id' | 'prizes'>[],
): NonNullable<Deeds['bosses']> {
  return records.map(({ boss, wins, fewestHits }) => {
    const most = bosses.find(({ id }) => id === boss)?.prizes.unhurt ?? 0;
    return { boss, wins, unhurt: wins > 0 && fewestHits <= most };
  });
}

export function readBossRequest(value: unknown): BossRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, turn, step, held, id, facing, what, out } = value as Record<string, unknown>;
  switch (type) {
    case 'cast':
      if (out === undefined) return { type };
      return typeof out === 'number' && out >= 0 && out <= 1 ? { type, out } : undefined;
    case 'press':
      return isCount(turn) && isCount(step) && typeof held === 'boolean'
        ? { type, turn, step, held }
        : undefined;
    case 'saw':
      return typeof facing === 'number' && Number.isFinite(facing) ? { type, facing } : undefined;
    case 'work':
      return isWork(what) ? { type, what } : undefined;
    case 'seen':
      return isCount(id) ? { type, id } : undefined;
    default:
      return undefined;
  }
}

const isWork = (value: unknown): value is BossWork => WORKS.some((work) => work === value);

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;
