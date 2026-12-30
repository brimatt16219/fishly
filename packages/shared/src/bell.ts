import type { BellRules, Way, WayKey } from '@fishly/content';
import { isLaidDry, type SongWay } from './choir.ts';

/**
 * The spirit bell, as the page and the room both reckon it: from how long ago
 * it was rung follows all the rest. And which ways are open to a player.
 */

/** From the browser: the player pulls a rope they stand at, or calls the punt from a floor with no way off it. */
export interface BellRequest {
  type: 'ring' | 'punt';
}

/** From the room. */
export type BellMessage =
  /** The bell was rung this many seconds ago, by somebody. Also told on joining. */
  | { type: 'rung'; ago: number; by: string }
  /** The player stood on a street that has gone, and is back on firm ground. */
  | { type: 'sank' }
  | { type: 'refused'; problem: BellProblem };

/** `rests`: it has rung too lately. `away`: no rope within reach. `silent`: something keeps it still. */
export type BellProblem = 'rests' | 'away' | 'silent';

export function readBellRequest(value: unknown): BellRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type } = value as Record<string, unknown>;
  return type === 'ring' || type === 'punt' ? { type } : undefined;
}

export type BellState = { state: 'still' } | { state: 'rings' | 'rests'; left: number };

/** What the bell does this many seconds after it was rung; long ago if it never was. */
export function bellAt({ rings, rests }: BellRules, since: number): BellState {
  if (since < 0) return { state: 'still' };
  if (since < rings) return { state: 'rings', left: rings - since };
  if (since < rings + rests) return { state: 'rests', left: rings + rests - since };
  return { state: 'still' };
}

/** What decides which ways are open to a player. */
export interface WaysOpenBy {
  bell: boolean;
  /** The giant has breathed in, and the ledges in his chest are dry (`bellows.ts`). */
  breath?: boolean;
  /** How the boat of Turnturtle lies (`turtle.ts`): bottom up if left out. `either`: she is about half way round, and stops nobody. */
  turtle?: 'lies' | 'up' | 'either';
  /** What holds of the song of the Sunken Choir (`choir.ts`): neither side is dry if left out. */
  songs?: readonly SongWay[];
  /** The boss that is awake, if one is. */
  awake?: string | undefined;
  /** The bridges of the Dangles that hold now, by their ids (`dangles.ts`). */
  level?: readonly string[];
  /** The ledges of the Lowering and the stairs of Ebb Street that are dry, and the open hedges of the Unmoved, by their ids. */
  drained?: readonly string[];
  /** The Courtesy of Burnishaw is up, and nobody walks over it (`harbour.ts`): it is down if left out. */
  raised?: boolean;
  /** The festival that is on, if one is: its dress stands in the way. */
  festival?: string | undefined;
  /** Whether a quest has come as far as a step, for ways that open on the way through one. */
  reached?: (quest: string, step: number) => boolean;
  /** Quests finished and puzzles solved. */
  quests: readonly string[];
  puzzles: readonly string[];
}

/** The ways open to a player, by their ids, in the map's order. */
export function openWays(ways: readonly Way[] | undefined, standing: WaysOpenBy): string[] {
  const {
    bell,
    breath = false,
    turtle = 'lies',
    songs = [],
    level = [],
    drained = [],
    awake,
    raised = false,
    festival,
    quests,
    puzzles,
    reached,
  } = standing;
  const fits = (key: WayKey): boolean => {
    if (key.by === 'bell') return bell;
    if (key.by === 'breath') return breath;
    if (key.by === 'turtle') return turtle === 'either' || key.up === (turtle === 'up');
    if (key.by === 'song') return isLaidDry(songs, key.fills);
    if (key.by === 'courtesy') return !raised;
    if (key.by === 'level') return level.includes(key.bridge);
    if (key.by === 'drained') return drained.includes(key.ledge);
    if (key.by === 'awake') return key.boss === awake;
    if (key.by === 'plain') return key.festival !== festival;
    if (key.by === 'puzzle') return puzzles.includes(key.puzzle);
    const isDone = quests.includes(key.quest);
    return isDone || (key.step !== undefined && reached?.(key.quest, key.step) === true);
  };
  return (ways ?? []).filter(({ open }) => open.some(fits)).map(({ id }) => id);
}
