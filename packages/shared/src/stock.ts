import type { AreaId, Part, Relic, StockRules } from '@fishly/content';
import type { RodEnchants } from './altar.ts';
import { pick, stream } from './random.ts';

export interface StockContent {
  parts: readonly Part[];
  relics: readonly Relic[];
  stock: StockRules;
}

/** A player's pouch as their page is told it, with the bag. */
export interface PouchView {
  /** How many of each part and relic, by id. One they had and used up stands at 0; one never had is not there. */
  pouch: Record<string, number>;
  /** Fish landed since the last of each that comes up beside fish: see `sureWithin`. */
  since: Record<string, number>;
  /** Trap kinds, nets and key things made, by id, and the recipe followed under the player panel. */
  traps: string[];
  nets: string[];
  keys: string[];
  /** The net over the stern of whatever boat they sail, if any. */
  net: string | null;
  recipe: string | null;
  /** What the altar put on each rod, by rod id. */
  enchants: Record<string, RodEnchants>;
  /** What the next trip down to the altar costs, in coins. */
  candle: number;
}

/** The chance of a drop on one roll, so that with the certain one the average comes out at one in `every`. */
const RAW = 0.94;

export interface DropRoll {
  id: string;
  /** Rolls without one before this fish, and after it. */
  since: number;
  now: number;
  found: boolean;
}

/**
 * What comes up beside one fish landed on the line. Each part and relic that can is
 * rolled by itself, from its own stream, so a new one changes none of the others.
 * `since` says how many rolls the player has gone without it; at three times the
 * average it is certain. `partTimes` and `relicTimes` are what the gear adds, to parts and to
 * relics, and the certain one comes no later and no sooner for it.
 */
export function rollDrops(
  { parts, relics, stock }: StockContent,
  at: { fishId: string; area: AreaId; level: number; partTimes?: number; relicTimes?: number },
  since: ReadonlyMap<string, number>,
  seed: number,
): DropRoll[] {
  const eligible = [
    ...parts.flatMap(({ id, area, from }) => {
      if (
        at.level < stock.level ||
        from.by === 'boss' ||
        from.by === 'seam' ||
        from.by === 'pit' ||
        from.by === 'clam'
      )
        return [];
      const here = from.by === 'area' ? area === at.area : from.fish.includes(at.fishId);
      return here ? [{ id, every: from.every, times: at.partTimes ?? 1 }] : [];
    }),
    ...relics.flatMap(({ id, drop }) =>
      at.level < (drop.level ?? 0) ? [] : [{ id, every: drop.every, times: at.relicTimes ?? 1 }],
    ),
  ];
  return eligible.map(({ id, every, times }) => {
    const before = since.get(id) ?? 0;
    const sure = before + 1 >= stock.sureAfter * every;
    const found = stream(seed, `drop ${id}`)() < (RAW / every) * times || sure;
    return { id, since: before, now: found ? 0 : before + 1, found };
  });
}

/** For the player: how many more rolls until one is certain. */
export const sureWithin = (every: number, since: number, { sureAfter }: StockRules): number =>
  Math.max(1, sureAfter * every - since);

/** Whether a part may change hands. A boss's part stands for a win, so it never does. */
export const mayTrade = ({ from }: Part): boolean => from.by !== 'boss';

/** Whether something is made of what is in the pouch. */
export const hasAll = (
  needs: readonly { id: string; count: number }[],
  stock: ReadonlyMap<string, number>,
): boolean => needs.every(({ id, count }) => (stock.get(id) ?? 0) >= count);

/**
 * What a buried chest holds for the pouch, by id: plain parts, and in every so many
 * chests a relic. `chests` counts this one. It moves nobody's way to a certain part.
 */
export function chestStock(
  { parts, stock }: Pick<StockContent, 'parts' | 'stock'>,
  chests: number,
  seed: number,
): Record<string, number> {
  const held: Record<string, number> = {};
  const { chestParts, chestRelic } = stock;
  const plain = parts.filter(
    ({ area, from, junk }) =>
      area === chestParts.area && from.by === 'area' && from.every <= stock.rare && !junk,
  );
  const random = stream(seed, 'chest parts');
  for (let i = 0; i < chestParts.count && plain.length > 0; i++) {
    const { id } = pick(random, plain);
    held[id] = (held[id] ?? 0) + 1;
  }
  if (chests % chestRelic.chests === 0) held[chestRelic.relic] = 1;
  return held;
}
