import type { AreaId, PourRules } from '@fishly/content';
import type { RainNow } from './rain.ts';

/**
 * The jugs of Swelter, which are tipped one into the next down to the Basin. The
 * room keeps them by the rules here and on its own clock; a page only shows what
 * it is told. All times are seconds on the room's clock.
 *
 * Nobody can take anything from anybody with them. Every player has one tip of
 * each jug between two rains, whatever others do. What comes down into a stretch
 * of the Basin only ever adds to what runs there. And whoever carries a pour down
 * has it to themselves long enough to walk to the next jug.
 */

/** Water that has come down into a jug, and waits there to be sent on. */
export interface PourLoad {
  /** How many jugs' water it is. */
  water: number;
  /** Who poured it, by their id in the room. */
  by: string;
  /** When it is all in the jug, until when it is only theirs, and when the plant has drunk it. */
  at: number;
  own: number;
  gone: number;
}

/** A stretch of the Basin that is another water. */
export interface PourRun {
  from: number;
  until: number;
  /** The greatest pour that came down there while it has run. */
  water: number;
}

export interface PourState {
  loads: Map<number, PourLoad>;
  runs: Map<number, PourRun>;
}
export const newPour = (): PourState => ({ loads: new Map(), runs: new Map() });

/** Why a jug is not tipped. `dry`: this player has had it, until the next rain. `theirs`: somebody else is carrying that pour. */
export type PourProblem = 'away' | 'busy' | 'dry' | 'comes' | 'theirs' | 'trading' | 'unknown';

/** What one tip does. */
export interface Poured {
  /** The jug it is poured out of, and into: one of the next shelf, or a road into the Basin. */
  from: number;
  to?: number;
  road?: number;
  /** How many jugs' water. */
  water: number;
}

/** Drops what has run off or been drunk. */
export function prunePour(state: PourState, now: number): void {
  for (const [jug, { gone }] of state.loads) if (now >= gone) state.loads.delete(jug);
  for (const [road, { until }] of state.runs) if (now >= until) state.runs.delete(road);
}

/**
 * Tips a jug to one side: 0 for the left of its two lips and 1 for the right. `fresh`
 * says whether this player still has a tip of their own in it, and `helps` whether
 * whoever poured the water that stands in it lets them send it on at once.
 */
export function tipJug(
  rules: PourRules,
  state: PourState,
  tip: { jug: number; side: 0 | 1; by: string; fresh: boolean; helps: (by: string) => boolean },
  now: number,
): { poured: Poured } | { problem: PourProblem; left?: number } {
  prunePour(state, now);
  const jug = rules.jugs[tip.jug];
  if (!jug) return { problem: 'unknown' };
  const load = state.loads.get(tip.jug);
  if (load && now < load.at) return { problem: 'comes' };
  if (load && now < load.own && load.by !== tip.by && !tip.helps(load.by)) {
    return { problem: 'theirs', left: load.own - now };
  }
  const water = (load?.water ?? 0) + (tip.fresh ? 1 : 0);
  if (water === 0) return { problem: 'dry' };
  state.loads.delete(tip.jug);
  const lands = now + rules.flight;
  if (jug.to === null) {
    const road = jug.road ?? 0;
    const before = state.runs.get(road);
    const from = before?.from ?? lands;
    const until = Math.max(before?.until ?? lands, lands) + water * rules.lasts;
    state.runs.set(road, {
      from,
      // What is already there is never cut short.
      until: Math.max(before?.until ?? 0, Math.min(until, lands + rules.most)),
      water: Math.max(before?.water ?? 0, water),
    });
    return { poured: { from: tip.jug, road, water } };
  }
  const to = jug.to[tip.side];
  const there = state.loads.get(to);
  // Whoever adds to a pour that somebody is carrying does not take it from them.
  const theirs = there && there.by !== tip.by && now < there.own ? there : undefined;
  state.loads.set(to, {
    water: (there?.water ?? 0) + water,
    by: theirs?.by ?? tip.by,
    at: lands,
    own: theirs?.own ?? lands + rules.own,
    gone: lands + rules.stands,
  });
  return { poured: { from: tip.jug, to, water } };
}

/** Whether a rain that falls, or has fallen, has filled a jug yet: they fill one after another, from the highest. */
export function rainFills({ jugs }: PourRules, rain: RainNow, jug: number): boolean {
  return rain.state !== 'falls' || rain.share * 1.6 > jug / jugs.length;
}

/** Which road into the Basin a spot lies at the foot of. */
export function roadAt({ roads }: PourRules, x: number): number {
  let nearest = 0;
  roads.forEach((road, i) => {
    if (Math.abs(road.x - x) < Math.abs((roads[nearest]?.x ?? 0) - x)) nearest = i;
  });
  return nearest;
}

/** What water a spot of the Basin is now, and how great the pour was that made it so. Any other water stays what it is. */
export function pouredWater<W extends { area: AreaId; habitat: string }>(
  rules: PourRules,
  state: PourState,
  water: W,
  x: number,
  now: number,
): W & { poured?: number } {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  const road = roadAt(rules, x);
  const run = state.runs.get(road);
  const habitat = rules.roads[road]?.habitat;
  if (!run || !habitat || now < run.from || now >= run.until) return water;
  return { ...water, habitat, poured: run.water };
}

/** From the browser: tip a jug to its left, 0, or to its right, 1. */
export interface PourRequest {
  type: 'tip';
  jug: number;
  side: 0 | 1;
}

export function readPourRequest(value: unknown): PourRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, jug, side } = value as Record<string, unknown>;
  if (type !== 'tip' || !Number.isInteger(jug) || (side !== 0 && side !== 1)) return undefined;
  return (jug as number) >= 0 && (jug as number) < 31
    ? { type, jug: jug as number, side }
    : undefined;
}

/** From the room, to those who are on the island. Seconds are how long each still lasts. */
export type PourMessage =
  | {
      type: 'jugs';
      /** The jugs that this player has tipped since it rained, as the bits of a number. */
      spent: number;
      loads: readonly { jug: number; water: number; mine: boolean; own: number }[];
      runs: readonly { road: number; left: number; water: number }[];
    }
  | ({ type: 'poured'; by: string; name: string } & Poured)
  | { type: 'refused'; problem: PourProblem; left?: number; name?: string };

/** The spent jugs as the bits of a number, and back. */
export const spentBits = (jugs: Iterable<number>): number =>
  [...jugs].reduce((bits, jug) => bits | (1 << jug), 0);
export const isSpent = (bits: number, jug: number): boolean => ((bits >> jug) & 1) === 1;
