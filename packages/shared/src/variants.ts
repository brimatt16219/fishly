import {
  type AreaId,
  type FishSpecies,
  isWonder,
  type RarityId,
  type SeaRules,
  type Season,
  type TimeOfDay,
  type VariantRules,
  type Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { toPlace } from './chart.ts';
import { stream } from './random.ts';
import { weatherKind } from './weather.ts';

/**
 * What can be special about one fish: Shiny, Blessed, and one coat, in any
 * mix. Rolled by the server when the fish is landed, since a clean catch
 * helps a little, and never rerolled.
 */
export interface FishVariant {
  shiny?: true;
  blessed?: true;
  /** The id of the coat it wears. */
  coat?: string;
}

/** Only the variant of something that may carry more, or carries blanks as the database does. */
export function variantOf(from: {
  shiny?: boolean | null | undefined;
  blessed?: boolean | null | undefined;
  coat?: string | null | undefined;
}): FishVariant {
  return {
    ...(from.shiny && { shiny: true }),
    ...(from.blessed && { blessed: true }),
    ...(from.coat && { coat: from.coat }),
  };
}

/** Whether anything at all is special about it. */
export function isSpecial(fish: FishVariant): boolean {
  return Boolean(fish.shiny || fish.blessed || fish.coat);
}

/** Whatever the gear and the sky, no more than one fish in ten is Shiny by chance. */
const MOST_SHINY = 0.1;
/** Nor do more than a third wear an ordinary coat, or none is special. `validate.ts` holds bait and charms to the same. */
const MOST_COATED = 0.33;

export interface VariantConditions {
  /** Its species, for the one among its kind that has a name. */
  fishId?: string;
  /** Where the fish lives, for coats that belong to one area. */
  area?: AreaId;
  /** The place in the sea whose water it came out of, for coats that belong to one. */
  place?: string;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  clean: boolean;
  /** Catches of this species since the last Shiny one, before this one. */
  sinceShiny: number;
  /** Times likelier each ordinary coat is, from the gear. 1 if left out. */
  coatBoost?: number;
  /** Coats of the gear's own, tried in this order: the bait's, the rod's, then what the altar gave. */
  own?: readonly { from: 'bait' | 'rod' | 'enchant'; id: string; chance: number }[];
  /** Times likelier a Shiny and a Blessed one are, from the gear. 1 if left out. */
  shiny?: number;
  blessed?: number;
}

/**
 * The variant of one landed fish, decided by the seed of its cast. Shiny is
 * certain once a species has gone the guaranteed number of catches without
 * one. Luck plays no part: it changes only which fish bites.
 *
 * A bait's own coat is rolled only for a fish with no ordinary coat, and the
 * rod's only for one with neither, so none takes the place of another.
 */
export function rollVariant(content: Content, at: VariantConditions, seed: number): FishVariant {
  const { shiny } = content.variants;
  const odds = content.rules.variants;
  const boost = at.clean ? odds.clean : 1;
  const { effects } = weatherKind(content.weather, at.weather);
  const given = at.own?.find(
    ({ from, chance }) => stream(seed, `${from} coat`)() < chance * boost,
  )?.id;
  // Only one that would be plain is the famous one: no coat gives way to it.
  const coat =
    rollCoat(content, at, stream(seed, 'coat')()) ?? given ?? rollFamous(content, at, seed);
  return variantOf({
    shiny:
      at.sinceShiny + 1 >= shiny.guarantee ||
      stream(seed, 'shiny')() <
        Math.min(MOST_SHINY, shiny.chance * boost * (effects.shiny ?? 1) * (at.shiny ?? 1)),
    blessed: stream(seed, 'blessed')() < odds.blessed * boost * (at.blessed ?? 1),
    coat,
  });
}

/** The famous one among its kind, now and then: neither gear nor sky nor a clean catch brings it sooner. */
function rollFamous(
  { variants, rules }: Content,
  { fishId }: VariantConditions,
  seed: number,
): string | undefined {
  const one = variants.coats.find(({ famous }) => famous && famous.fish === fishId);
  return one && stream(seed, 'famous')() < rules.variants.famous ? one.id : undefined;
}

/** What changes how likely the ordinary coats are. */
export type CoatConditions = Pick<
  VariantConditions,
  'area' | 'place' | 'time' | 'weather' | 'season' | 'clean' | 'coatBoost'
>;

/** The chance of each ordinary coat that can come now. Those a bait or rod gives are not among them. */
export function coatChances(
  content: Content,
  at: CoatConditions,
): { id: string; chance: number }[] {
  const odds = content.rules.variants;
  const { effects } = weatherKind(content.weather, at.weather);
  const boost = (at.clean ? odds.clean : 1) * (at.coatBoost ?? 1) * (effects.coats ?? 1);
  const coats = content.variants.coats.flatMap(({ id }) => {
    const coat = odds.coats[id];
    if (!coat) return [];
    if (coat.area && coat.area !== at.area) return [];
    if (coat.place && coat.place !== at.place) return [];
    if (coat.time && !coat.time.includes(at.time)) return [];
    if (coat.weather && !coat.weather.includes(at.weather)) return [];
    if (coat.season && !coat.season.includes(at.season)) return [];
    return [{ id, chance: coat.chance * boost * (coat.favours?.[at.weather] ?? 1) }];
  });
  const share = coats.reduce((sum, { chance }) => sum + chance, 0) / MOST_COATED;
  return share <= 1 ? coats : coats.map(({ id, chance }) => ({ id, chance: chance / share }));
}

/** The coat at a point from 0 to 1 along the chances of those that can come now. */
function rollCoat(content: Content, at: CoatConditions, roll: number): string | undefined {
  let passed = 0;
  for (const { id, chance } of coatChances(content, at)) {
    passed += chance;
    if (roll < passed) return id;
  }
  return undefined;
}

/** The dearer of two coats, the first if they are alike or there is no second. */
export function dearerCoat(variants: VariantRules, one: string, other?: string): string {
  const price = (id?: string): number => variants.coats.find((coat) => coat.id === id)?.price ?? 0;
  return other !== undefined && price(other) > price(one) ? other : one;
}

/** What a fish's variant multiplies its sale value by, for `saleValue`, which holds the limit. */
export function variantPrices(fish: FishVariant, variants: VariantRules): number[] {
  const prices: number[] = [];
  if (fish.shiny) prices.push(variants.shiny.price);
  if (fish.blessed) prices.push(variants.blessed.price);
  // A coat since taken out of the game adds nothing.
  const coat = variants.coats.find((entry) => entry.id === fish.coat);
  if (coat) prices.push(coat.price);
  return prices;
}

/** The words before a special fish's name, such as "Shiny" and "Glass". Empty for a plain one. */
export function variantWords(fish: FishVariant, variants: VariantRules): string[] {
  const words: string[] = [];
  if (fish.shiny) words.push(variants.shiny.name);
  if (fish.blessed) words.push(variants.blessed.name);
  const coat = variants.coats.find((entry) => entry.id === fish.coat);
  if (coat) words.push(coat.name);
  return words;
}

/** A fish's whole name, such as "Shiny Glass Kelp Wrasse". */
export function fishName(
  fish: FishVariant & { fishId: string },
  data: { fish: readonly FishSpecies[]; variants: VariantRules },
): string {
  const species = data.fish.find((entry) => entry.id === fish.fishId)?.name ?? fish.fishId;
  return [...variantWords(fish, data.variants), species].join(' ');
}

/** Whether everyone on the island hears of it: a Shiny, a Blessed, one of the rarest coats, or a fish of a rarity past Mythic. */
export function isNews(fish: FishVariant, variants: VariantRules, rarity?: RarityId): boolean {
  if (fish.shiny || fish.blessed || (rarity && isWonder(rarity))) return true;
  return variants.coats.some((coat) => coat.id === fish.coat && coat.announce === true);
}

/** Under this market's rafts, which swim about, is the one small place whose spot is no fixed one. */
const RAFTS = { habitat: 'raft-shade', place: 'raftmarket' } as const;

/** How far off its shore a place's water still is its own, in metres: a throw. */
const OFF_ITS_SHORE = 14;

/** The place whose coat may come out of a spot's water: a small place, or the market under way. */
export function coatPlace(
  sea: SeaRules,
  habitat: string,
  x: number,
  z: number,
): { place?: string } {
  if (habitat === RAFTS.habitat) return { place: RAFTS.place };
  let nearest: { place: string; far: number } | undefined;
  // A district keeps the coat it had as a place of its own.
  for (const one of [...sea.districts, ...sea.places]) {
    const far = toPlace(one, x, z);
    if (far <= OFF_ITS_SHORE && far < (nearest?.far ?? Number.POSITIVE_INFINITY)) {
      nearest = { place: one.id, far };
    }
  }
  return nearest ? { place: nearest.place } : {};
}
