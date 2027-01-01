import type {
  AltarRules,
  Enchant,
  EnchantPool,
  FloorRect,
  IslandMap,
  Placement,
} from '@fishly/content';
import { MOST_AT_ONCE } from './bench.ts';
import { GROTTO_AT } from './hall.ts';
import { pick, stream } from './random.ts';
import { WalkMap } from './walk.ts';

/**
 * The altar under Tidelight Knoll: which enchants are still to come, when it is awake,
 * where a player walks down there, and what the page and the room say to each other.
 *
 * One relic is one enchant, on the rod in hand. It takes the place of the last in its
 * slot for good. A rod remembers nothing; what has been drawn is the player's.
 */

/**
 * What a rod wears: from the altar's first three pools in the first slot, the Star Relic's in
 * the second. One from the Unwritten Relic stands in the first and fills both, so the second is
 * empty beside it: what is saved is what it always was.
 */
export interface RodEnchants {
  first?: string;
  second?: string;
}

/** The slot a pool's enchants go in. */
export const altarSlot = (pool: EnchantPool): keyof RodEnchants =>
  pool === 'second' ? 'second' : 'first';

/** What of a rod's enchants goes for good when a relic of a pool is given. */
export interface Lost {
  /** What stood in the slot itself. */
  instead: string | null;
  /** What goes with it out of the other slot, because one of the two fills both. */
  also: string | null;
}

export function lostFor(
  enchants: readonly Enchant[],
  pool: EnchantPool,
  { first, second }: RodEnchants = {},
): Lost {
  if (pool === 'unwritten') return { instead: first ?? null, also: second ?? null };
  if (pool !== 'second') return { instead: first ?? null, also: null };
  const fills = enchants.find(({ id }) => id === first)?.pool === 'unwritten';
  return { instead: second ?? null, also: fills ? (first ?? null) : null };
}

/** What a rod wears once it has drawn, with everything gone that had to go. */
export const wornAfter = (
  worn: RodEnchants | undefined,
  slot: keyof RodEnchants,
  enchantId: string,
  also: string | null,
): RodEnchants => (also === null ? { ...worn, [slot]: enchantId } : { [slot]: enchantId });

const inPool = (enchants: readonly Enchant[], pool: EnchantPool): Enchant[] =>
  enchants.filter((one) => one.pool === pool);

/** What is left of a pool, and never what the rod wears now. Empty when a new round is due. */
const leftOf = (
  enchants: readonly Enchant[],
  pool: EnchantPool,
  drawn: ReadonlySet<string>,
  worn: string | undefined,
): Enchant[] => inPool(enchants, pool).filter(({ id }) => !drawn.has(id) && id !== worn);

/**
 * What the altar may give next: whatever of the pool this player has not drawn yet. Once
 * all have come, all are in again. What the rod wears is left out, so that no relic is
 * spent on nothing.
 */
export function stillIn(
  enchants: readonly Enchant[],
  pool: EnchantPool,
  drawn: ReadonlySet<string>,
  worn?: string,
): Enchant[] {
  const left = leftOf(enchants, pool, drawn, worn);
  return left.length > 0 ? left : leftOf(enchants, pool, new Set(), worn);
}

/** The one the altar gives. Every enchant still in has the same chance. */
export const drawEnchant = (left: readonly Enchant[], seed: number): Enchant =>
  pick(stream(seed, 'enchant'), left);

/** What of a pool counts as drawn after a draw. `fresh`: it began a new round, so the rest of the pool is in again. */
export function drawnAfter(
  enchants: readonly Enchant[],
  { id, pool }: Enchant,
  drawn: ReadonlySet<string>,
  worn?: string,
): { drawn: Set<string>; fresh: boolean } {
  const fresh = leftOf(enchants, pool, drawn, worn).length === 0;
  const after = new Set(drawn);
  if (fresh) for (const one of inPool(enchants, pool)) after.delete(one.id);
  after.add(id);
  return { drawn: after, fresh };
}

/** Whether the altar is awake at an hour of the game's day. */
export const isAwake = (hour: number, { awake }: Pick<AltarRules, 'awake'>): boolean =>
  hour >= awake.from || hour < awake.to;

/** Hours of the game's day until it wakes: 0 while it is awake. */
export const asleepFor = (hour: number, rules: Pick<AltarRules, 'awake'>): number =>
  isAwake(hour, rules) ? 0 : rules.awake.from - hour;

/** The side of whoever stands still to sell, for walking round. */
const KEEPER_HALF = 0.35;

/** Where a player may walk in the grotto. The page and the room each build it once. */
export function grottoWalkMap({ grotto, way }: AltarRules): WalkMap {
  const { x, z } = GROTTO_AT;
  const [minX, minZ, maxX, maxZ] = grotto.floor;
  const obstacles: Placement[] = [];
  const footprints: Record<string, readonly FloorRect[]> = {};
  const block = (model: string, at: { x: number; z: number }, foot: FloorRect, turn = 0): void => {
    footprints[model] = [foot];
    obstacles.push({ model, x: at.x + x, y: 0, z: at.z + z, turn: (turn * Math.PI) / 180 });
  };
  grotto.furniture.forEach((thing, index) => {
    if (thing.foot) block(`thing:${index}`, thing, thing.foot, thing.turn);
  });
  const half = KEEPER_HALF;
  block('keeper', grotto.keeper, [-half, -half, half, half]);
  return new WalkMap({
    area: way.area,
    reach: 100,
    wade: 0,
    openWater: '',
    land: {
      grotto: [
        [minX + x, minZ + z],
        [maxX + x, minZ + z],
        [maxX + x, maxZ + z],
        [minX + x, maxZ + z],
      ],
    },
    walls: [],
    waters: [],
    stillWaters: [],
    walkways: [],
    obstacles,
    afloat: [],
    blocking: Object.fromEntries(obstacles.map(({ model }) => [model, 1])),
    footprints: footprints as unknown as IslandMap['footprints'],
  });
}

// ---------------------------------------------------------------- messages

/** From the browser. */
export type AltarRequest =
  /** At the arch, for a candle, and at the foot of the steps. */
  | { type: 'enter' }
  | { type: 'leave' }
  /** At the table of Duskquill Castle: what is still to come. */
  | { type: 'look' }
  /**
   * At the stone, or at the table of Duskquill Castle: give a relic for the rod in hand. `instead` is what the page shows it
   * wearing, so that nobody loses an enchant they were not asked about.
   */
  | {
      type: 'draw';
      relicId: string;
      rodId: string;
      instead: string | null;
      /** The same, for what goes out of the other slot with it. */
      also?: string;
    }
  /** From the keeper. */
  | { type: 'buy'; relicId: string; count: number }
  | { type: 'lantern' };

/**
 * Why a request was turned down. `away`: not where it is done. `asleep`: the stone is.
 * `changed`: the rod is not the one in hand, or wears something else by now. `full`: the
 * pouch holds no more. The rest say what is short.
 */
export type AltarProblem =
  | 'away'
  | 'aboard'
  | 'fishing'
  | 'level'
  | 'asleep'
  /** Only the table of the castle takes this relic. */
  | 'table'
  /** The lesson in enchanting, or the one after it, comes first. */
  | 'lesson'
  | 'relic'
  | 'coins'
  | 'changed'
  | 'full'
  | 'owned'
  | 'trading'
  | 'unknown';

/** From the room. What rods wear comes with the bag. */
export type AltarMessage =
  /** Down in the grotto: what of each pool has been drawn, by id. `gift`: the relic of the first visit. */
  | { type: 'altar'; drawn: string[]; gift?: string }
  | { type: 'left' }
  /** The same, at the table of the castle. */
  | { type: 'drawn'; drawn: string[] }
  /** A relic is spent and the rod wears this. `instead` is what it had. */
  | {
      type: 'drew';
      rodId: string;
      enchantId: string;
      instead: string | null;
      also?: string;
      drawn: string[];
    }
  | { type: 'bought'; id: string; count: number }
  | { type: 'refused'; problem: AltarProblem };

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
const isId = (id: unknown): id is string => typeof id === 'string' && CONTENT_ID.test(id);

/** A request from a browser, or nothing if it is not one. */
export function readAltarRequest(value: unknown): AltarRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, relicId, rodId, instead, also, count } = value as Record<string, unknown>;
  switch (type) {
    case 'enter':
    case 'leave':
    case 'look':
    case 'lantern':
      return { type };
    case 'draw':
      if (!isId(relicId) || !isId(rodId) || !(instead === null || isId(instead))) return undefined;
      if (!(also === undefined || isId(also))) return undefined;
      return { type, relicId, rodId, instead, ...(also && { also }) };
    case 'buy': {
      const many = Number.isInteger(count) ? (count as number) : 0;
      if (!isId(relicId) || many < 1 || many > MOST_AT_ONCE) return undefined;
      return { type, relicId, count: many };
    }
    default:
      return undefined;
  }
}
