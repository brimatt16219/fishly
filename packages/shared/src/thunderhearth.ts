import type { GreatRodRules, RingingRules, ThunderhearthRules } from '@fishly/content';

/**
 * Thunderhearth, the island of fire and lightning (task 5.142). The room says when the great rod
 * was raised, who rang which tree and until when somebody has the tongs; everything else follows
 * from its clock, so page and room agree on it without a word. Times are in seconds.
 */
/** Under this name is saved that a player has borrowed the tongs, with what each time cost. */
export const TONGS_RECORD = 'borrowed-tongs';

export type RodPhase = 'still' | 'rises' | 'charged' | 'rests';

export interface RodNow {
  phase: RodPhase;
  /** Seconds until the next phase; 0 while it lies still. */
  left: number;
}

/** What the great rod does, from when it was last raised. */
export function greatRodAt(rules: GreatRodRules, raised: number | undefined, now: number): RodNow {
  if (raised === undefined) return { phase: 'still', left: 0 };
  const { strikes, lasts, rests } = rules;
  const gone = Math.max(0, now - raised);
  if (gone < strikes) return { phase: 'rises', left: strikes - gone };
  if (gone < strikes + lasts) return { phase: 'charged', left: strikes + lasts - gone };
  const back = strikes + lasts + rests;
  return gone < back ? { phase: 'rests', left: back - gone } : { phase: 'still', left: 0 };
}

/** The water of the cove and of the hearth while they are charged. Any other is as it was. */
export function chargedWater<T extends { area: string; habitat: string }>(
  { area, rod }: Pick<ThunderhearthRules, 'area' | 'rod'>,
  water: T,
): T {
  const habitat = water.area === area ? rod.charges[water.habitat] : undefined;
  return habitat === undefined ? water : { ...water, habitat };
}

/** The luck of a water that is charged, as `chargedWater` gives it; 1 in any other. */
export const chargedLuck = (
  { area, rod }: Pick<ThunderhearthRules, 'area' | 'rod'>,
  water: { area: string; habitat: string },
): number =>
  water.area === area && Object.values(rod.charges).includes(water.habitat) ? rod.luck : 1;

/** Whether the tongs hold a line over this lava. */
export const tongsHold = (
  { area, tongs }: Pick<ThunderhearthRules, 'area' | 'tongs'>,
  water: { area: string; habitat: string },
): boolean => water.area === area && tongs.over.includes(water.habitat);

/** The great tree somebody stands by, by its number. */
export function ringingAt(
  { trees, reach }: Pick<RingingRules, 'trees' | 'reach'>,
  { x, z }: { x: number; z: number },
  slack = 0,
): number | undefined {
  const away = trees.map((tree) => Math.hypot(tree.x - x, tree.z - z));
  const least = Math.min(...away);
  return least <= reach + slack ? away.indexOf(least) : undefined;
}

/** How much of the tune has been rung, and when the last of it was. */
export interface Rung {
  count: number;
  at: number;
}

/** One more tree is rung. A wrong one may be the first of the next try, and nothing worse. */
export function ringNext(
  rules: RingingRules,
  before: Rung | undefined,
  tree: number,
  now: number,
): Rung {
  const count = before && now - before.at <= rules.forgets ? before.count : 0;
  if (rules.tune[count] === tree) return { count: count + 1, at: now };
  return { count: rules.tune[0] === tree ? 1 : 0, at: now };
}

export const isWholeTune = ({ tune }: RingingRules, { count }: Rung): boolean =>
  count >= tune.length;

// ---------------------------------------------------------------- what is said of it

/** From the page: to raise the great rod, to borrow the tongs, or to ring the tree one stands by. */
export type ThunderhearthRequest = { type: 'raise' } | { type: 'borrow' } | { type: 'ring' };

/**
 * From the room. `now`: its clock, when the rod was raised if that still counts, until when the
 * splash is open and until when this player has the tongs. `rung`: somebody rang a tree, and how
 * much of the tune there is by now.
 */
export type ThunderhearthMessage =
  | { type: 'now'; clock: number; raised?: number; open?: number; tongs?: number; by?: string }
  | { type: 'rung'; tree: number; count: number }
  | { type: 'refused'; problem: ThunderhearthProblem };

export type ThunderhearthProblem = 'away' | 'fishing' | 'rests' | 'coins' | 'had';

/** What a page may ask, or nothing if it makes no sense. */
export function readThunderhearthRequest(value: unknown): ThunderhearthRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type } = value as Record<string, unknown>;
  return type === 'raise' || type === 'borrow' || type === 'ring' ? { type } : undefined;
}
