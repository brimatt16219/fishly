import type {
  AreaId,
  FishSpecies,
  Season,
  TimeOfDay,
  VariantRules,
  Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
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

export interface VariantConditions {
  /** Where the fish lives, for coats that belong to one area. */
  area?: AreaId;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  clean: boolean;
  /** Catches of this species since the last Shiny one, before this one. */
  sinceShiny: number;
  /** Times likelier each ordinary coat is, from bait and charms. 1 if left out. */
  coatBoost?: number;
  /** The coat the bait can give, and its chance. */
  baitCoat?: { id: string; chance: number };
  /** The same for the rod's own coat. */
  rodCoat?: { id: string; chance: number };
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
  const given = (own: { id: string; chance: number } | undefined, roll: string) =>
    own && stream(seed, roll)() < own.chance * boost ? own.id : undefined;
  const coat =
    rollCoat(content, at, stream(seed, 'coat')()) ??
    given(at.baitCoat, 'bait coat') ??
    given(at.rodCoat, 'rod coat');
  return variantOf({
    shiny:
      at.sinceShiny + 1 >= shiny.guarantee ||
      stream(seed, 'shiny')() < shiny.chance * boost * (effects.shiny ?? 1),
    blessed: stream(seed, 'blessed')() < odds.blessed * boost,
    coat,
  });
}

/** What changes how likely the ordinary coats are. */
export type CoatConditions = Pick<
  VariantConditions,
  'area' | 'time' | 'weather' | 'season' | 'clean' | 'coatBoost'
>;

/** The chance of each ordinary coat that can come now. Those a bait or rod gives are not among them. */
export function coatChances(
  content: Content,
  at: CoatConditions,
): { id: string; chance: number }[] {
  const odds = content.rules.variants;
  const { effects } = weatherKind(content.weather, at.weather);
  const boost = (at.clean ? odds.clean : 1) * (at.coatBoost ?? 1) * (effects.coats ?? 1);
  return content.variants.coats.flatMap(({ id }) => {
    const coat = odds.coats[id];
    if (!coat) return [];
    if (coat.area && coat.area !== at.area) return [];
    if (coat.time && !coat.time.includes(at.time)) return [];
    if (coat.weather && !coat.weather.includes(at.weather)) return [];
    if (coat.season && !coat.season.includes(at.season)) return [];
    return [{ id, chance: coat.chance * boost * (coat.favours?.[at.weather] ?? 1) }];
  });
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

/** Whether everyone on the island hears of it: a Shiny, a Blessed, or one of the rarest coats. */
export function isNews(fish: FishVariant, variants: VariantRules): boolean {
  if (fish.shiny || fish.blessed) return true;
  return variants.coats.some((coat) => coat.id === fish.coat && coat.announce === true);
}
