import { VARIANTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { saleValue } from './reward.ts';
import {
  type FishVariant,
  fishName,
  isNews,
  isSpecial,
  rollVariant,
  type VariantConditions,
  variantOf,
  variantPrices,
  variantWords,
} from './variants.ts';

const AT: VariantConditions = {
  time: 'day',
  weather: 'clear',
  season: 'summer',
  clean: false,
  sinceShiny: 0,
};
const ROLLS = 60_000;

/** How often each variant came in many rolls. */
function tally(at: VariantConditions): Map<string, number> {
  const counts = new Map<string, number>();
  const add = (what: string) => counts.set(what, (counts.get(what) ?? 0) + 1 / ROLLS);
  for (let seed = 0; seed < ROLLS; seed++) {
    const fish = rollVariant(CONTENT, at, seed);
    if (fish.shiny) add('shiny');
    if (fish.blessed) add('blessed');
    if (fish.coat) add(fish.coat);
  }
  return counts;
}

describe('what makes a fish special', () => {
  const byDay = tally(AT);
  const odds = CONTENT.rules.variants;

  it('comes as often as the data says', () => {
    expect(byDay.get('shiny')).toBeCloseTo(VARIANTS.shiny.chance, 2.5);
    expect(byDay.get('blessed')).toBeCloseTo(odds.blessed, 3);
    for (const coat of VARIANTS.coats) {
      // A coat that only a bait gives has no odds, and never comes without it.
      const entry = odds.coats[coat.id];
      const comes =
        (!entry?.time || entry.time.includes(AT.time)) &&
        (!entry?.weather || entry.weather.includes(AT.weather)) &&
        (!entry?.season || entry.season.includes(AT.season)) &&
        !entry?.place &&
        (!entry?.area || entry.area === AT.area);
      const expected = comes ? (entry?.chance ?? 0) : 0;
      expect(Math.abs((byDay.get(coat.id) ?? 0) - expected), coat.id).toBeLessThan(0.0012);
    }
  });

  it('keeps some coats to their own part of the day', () => {
    expect(byDay.has('sunbaked')).toBe(true);
    expect(byDay.has('nightsilver')).toBe(false);
    const byNight = tally({ ...AT, time: 'night' });
    expect(byNight.has('sunbaked')).toBe(false);
    expect(byNight.has('nightsilver')).toBe(true);
  });

  it('keeps a coat of one area to its fish', () => {
    expect(byDay.has('reefgrown')).toBe(false);
    const here = tally({ ...AT, area: 'coral-steps' }).get('reefgrown') ?? 0;
    expect(here).toBeCloseTo(odds.coats.reefgrown?.chance ?? 0, 2.5);
  });

  it('keeps a coat of a small place to its water', () => {
    expect(byDay.has('brollied')).toBe(false);
    const { place, chance = 0 } = odds.coats.brollied ?? {};
    const here = tally({ ...AT, place }).get('brollied') ?? 0;
    expect(here).toBeCloseTo(chance, 2.5);
  });

  it('can come from the rod anywhere, but never in place of another coat', () => {
    const rod = { from: 'rod', id: 'reefgrown', chance: 0.2 } as const;
    const prawn = { from: 'bait', id: 'peppered', chance: 0.3 } as const;
    let given = 0;
    for (let seed = 0; seed < 10_000; seed++) {
      const without = rollVariant(CONTENT, AT, seed).coat;
      const { coat } = rollVariant(CONTENT, { ...AT, own: [rod] }, seed);
      if (without) expect(coat).toBe(without);
      else if (coat) given++;
      const bait = rollVariant(CONTENT, { ...AT, own: [prawn] }, seed);
      const both = { ...AT, own: [prawn, rod] };
      if (bait.coat) expect(rollVariant(CONTENT, both, seed).coat).toBe(bait.coat);
    }
    expect(given / 10_000).toBeGreaterThan(0.15);
    expect(given / 10_000).toBeLessThan(0.21);
  });

  it('comes a little more often from a clean catch, never less', () => {
    let more = 0;
    for (let seed = 0; seed < 20_000; seed++) {
      const plain = rollVariant(CONTENT, AT, seed);
      const clean = rollVariant(CONTENT, { ...AT, clean: true }, seed);
      if (plain.shiny) expect(clean.shiny).toBe(true);
      if (plain.blessed) expect(clean.blessed).toBe(true);
      if (plain.coat) expect(clean.coat).toBeDefined();
      if (clean.shiny && !plain.shiny) more++;
    }
    expect(more).toBeGreaterThan(20);
  });

  it('is Shiny for certain on the 300th catch without one, and not before', () => {
    const unlucky = Array.from({ length: 500 }, (_, seed) => seed).filter(
      (seed) => !rollVariant(CONTENT, AT, seed).shiny,
    );
    expect(unlucky.length).toBeGreaterThan(400);
    for (const seed of unlucky) {
      expect(rollVariant(CONTENT, { ...AT, sinceShiny: 298 }, seed).shiny).toBeUndefined();
      expect(rollVariant(CONTENT, { ...AT, sinceShiny: 299 }, seed).shiny).toBe(true);
      expect(rollVariant(CONTENT, { ...AT, sinceShiny: 4000 }, seed).shiny).toBe(true);
    }
  });

  it('gives the same fish for the same seed', () => {
    for (let seed = 0; seed < 200; seed++) {
      expect(rollVariant(CONTENT, AT, seed)).toEqual(rollVariant(CONTENT, AT, seed));
    }
  });
});

describe('a special fish', () => {
  const every: FishVariant = { shiny: true, blessed: true, coat: 'glass' };

  it('sells for the price of each of its variants together, up to the limit', () => {
    const { rules } = CONTENT;
    const worth = (fish: FishVariant) => saleValue(100, 1000, rules, variantPrices(fish, VARIANTS));
    expect(worth({})).toBe(100);
    expect(worth({ shiny: true })).toBe(500);
    expect(worth({ blessed: true })).toBe(800);
    expect(worth({ shiny: true, coat: 'glass' })).toBe(1500);
    expect(worth(every)).toBe(100 * rules.mostSaleMultiplier);
    expect(worth({ coat: 'a-coat-taken-out' })).toBe(100);
  });

  it('is named with its variants first', () => {
    const data = { fish: CONTENT.fish, variants: VARIANTS };
    expect(fishName({ ...every, fishId: 'kelp-wrasse' }, data)).toBe(
      'Shiny Blessed Glass Kelp Wrasse',
    );
    expect(fishName({ fishId: 'kelp-wrasse' }, data)).toBe('Kelp Wrasse');
    expect(variantWords({ coat: 'a-coat-taken-out' }, VARIANTS)).toEqual([]);
  });

  it('is news when Shiny, Blessed or in the rarest coat', () => {
    expect(isNews({ shiny: true }, VARIANTS)).toBe(true);
    expect(isNews({ blessed: true }, VARIANTS)).toBe(true);
    expect(isNews({ coat: 'hollow' }, VARIANTS)).toBe(true);
    expect(isNews({ coat: 'glass' }, VARIANTS)).toBe(false);
    expect(isNews({}, VARIANTS)).toBe(false);
  });

  it('is read from the blanks a database keeps', () => {
    expect(variantOf({ shiny: false, blessed: false, coat: null })).toEqual({});
    expect(variantOf({ shiny: true, blessed: false, coat: 'glass' })).toEqual({
      shiny: true,
      coat: 'glass',
    });
    expect(isSpecial({})).toBe(false);
    expect(isSpecial({ coat: 'glass' })).toBe(true);
  });
});
