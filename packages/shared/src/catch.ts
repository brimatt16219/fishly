import type {
  AreaId,
  FishSpecies,
  RarityId,
  RodStats,
  Season,
  TimeOfDay,
  Weather,
} from '@fishly/content';
import type { CatchRules, Content, FishSecret } from '@fishly/content/secret';
import { luckMultiplier, tierChances } from './luck.ts';
import { stream } from './random.ts';
import { catchXp, saleValue } from './reward.ts';
import { type FishSize, rollWeight, strain } from './weight.ts';

/**
 * Which fish bites, how heavy it is and what it is worth.
 *
 * These run on the server only: they need the secret half of the game data,
 * which a browser never has. The data is handed in rather than imported, so
 * this package can be used by the client for its other rules without
 * carrying the secrets along.
 */

/** Everything about a cast that changes what can bite. */
export interface CatchConditions {
  area: AreaId;
  /** Which of the area's waters the bobber is in. */
  habitat: string;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  rod: RodStats;
  /** Luck from weather, offerings and events, as a multiplier. 1 or left out for none. */
  temporaryLuck?: number;
}

export interface CatchChance {
  fish: FishSpecies;
  /** From 0 to 1. The chances in one table add up to 1. */
  chance: number;
}

export interface Catch {
  fishId: string;
  rarity: RarityId;
  grams: number;
  size: FishSize;
  /** Coins from a merchant, with no variant. */
  value: number;
  xp: number;
  /** XP if reel progress never drops. */
  cleanXp: number;
  /** 1 if the rod can hold it. Below 1, reel progress fills that much slower. */
  strain: number;
  /** Whether it gets away when progress runs out. Always true for a fish too heavy for the rod. */
  canEscape: boolean;
  /** Milliseconds from the bobber landing to the bite. */
  waitMs: number;
}

/**
 * The exact chance of every fish under these conditions. This is also what
 * the book shows a player who has mastered a fish.
 *
 * Each rarity starts with its plain chance, shifted by luck and held under
 * its ceiling, and the fish of that rarity in this water split it by their
 * shares. A fish outside one of its preferences then keeps only a fraction
 * of its part, for each preference it misses. Whatever is given up that
 * way, or by a rarity with no fish here, goes to all the other fish in
 * proportion, so the table always adds up to 1.
 */
export function catchTable(content: Content, conditions: CatchConditions): CatchChance[] {
  const local = content.fish.filter(
    (species) =>
      species.area === conditions.area &&
      secretOf(content, species).habitats.includes(conditions.habitat),
  );
  if (local.length === 0) {
    throw new Error(`No fish live in ${conditions.habitat} of ${conditions.area}`);
  }

  const luck = luckMultiplier(conditions.rod.luck, conditions.temporaryLuck ?? 1, content.rules);
  const tiers = tierChances(content.odds, luck);

  // What each rarity's fish would share if every one of them were in season.
  const tierShare = new Map<RarityId, number>();
  for (const species of local) {
    const { share } = secretOf(content, species);
    tierShare.set(species.rarity, (tierShare.get(species.rarity) ?? 0) + share);
  }

  const parts = local.map((species) => {
    const { share } = secretOf(content, species);
    const whole = (tiers[species.rarity] * share) / (tierShare.get(species.rarity) ?? 1);
    return whole * inSeason(content, species, conditions);
  });
  const all = parts.reduce((sum, part) => sum + part, 0);
  return local.map((fish, index) => ({ fish, chance: (parts[index] ?? 0) / all }));
}

/**
 * One catch, decided entirely by the seed: the same seed and conditions
 * always give the same fish, weight and wait. The server makes the seed
 * from real randomness for each cast and keeps it to itself.
 */
export function rollCatch(content: Content, conditions: CatchConditions, seed: number): Catch {
  const table = catchTable(content, conditions);
  const fish = chooseFish(table, stream(seed, 'fish')());
  const { grams, size } = rollWeight(
    fish,
    content.rules,
    stream(seed, 'size')(),
    stream(seed, 'weight')(),
  );

  const rarity = content.rarities.find((entry) => entry.id === fish.rarity);
  const area = content.areas.find((entry) => entry.id === fish.area);
  if (!rarity || !area) throw new Error(`Fish ${fish.id} names a rarity or area that is missing`);

  const held = strain(grams, conditions.rod.strength, content.rules);
  return {
    fishId: fish.id,
    rarity: fish.rarity,
    grams,
    size,
    value: saleValue(fish.pricePerKg, grams, content.rules),
    xp: catchXp(area.baseXp, rarity.xp, false, content.rules),
    cleanXp: catchXp(area.baseXp, rarity.xp, true, content.rules),
    strain: held,
    canEscape: rarity.canEscape || held < 1,
    waitMs: rollWait(stream(seed, 'wait')(), conditions.rod.lure, content.rules),
  };
}

/**
 * How long until the bite. A rod's lure takes a percentage off, and the
 * wait never drops below the floor in the rules.
 */
export function rollWait(roll: number, lure: number, rules: CatchRules): number {
  const { least, most, floor } = rules.wait;
  const plain = least + (most - least) * roll;
  return Math.round(Math.max(floor, plain * (1 - lure / 100)) * 1000);
}

function secretOf(content: Content, species: FishSpecies): FishSecret {
  const secret = content.secrets[species.id];
  if (!secret) throw new Error(`Fish ${species.id} has no secret half`);
  return secret;
}

/** 1 for a fish in all its preferences; a fraction for each one it misses. */
function inSeason(content: Content, species: FishSpecies, conditions: CatchConditions): number {
  const { prefers } = secretOf(content, species);
  let kept = 1;
  if (prefers.time && !prefers.time.includes(conditions.time)) kept *= content.odds.offPreference;
  if (prefers.weather && !prefers.weather.includes(conditions.weather)) {
    kept *= content.odds.offPreference;
  }
  if (prefers.season && !prefers.season.includes(conditions.season)) {
    kept *= content.odds.offPreference;
  }
  return kept;
}

/** The fish at a point from 0 to 1 along the table's chances laid end to end. */
function chooseFish(table: readonly CatchChance[], roll: number): FishSpecies {
  let passed = 0;
  for (const entry of table) {
    passed += entry.chance;
    if (roll < passed) return entry.fish;
  }
  // Rounding can leave the last sliver uncovered; it belongs to the last fish.
  const last = table[table.length - 1];
  if (!last) throw new Error('The catch table is empty');
  return last.fish;
}
