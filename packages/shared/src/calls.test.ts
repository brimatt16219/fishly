import { CALL_EVENTS, CALL_KINDS, CALL_TIERS, CALLS, FISH, VARIANTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { callKindOf, pickCall } from './calls.ts';
import { rollVariant, type VariantConditions } from './variants.ts';

const speciesOf = (id: string) => {
  const species = FISH.find((one) => one.id === id);
  if (!species) throw new Error(`There is no fish ${id}`);
  return species;
};
const PLAIN = { grams: 500, size: 'normal', clean: false, isNew: false } as const;
const NOON = { time: 'day', weather: 'clear' } as const;
type Fish = Parameters<typeof pickCall>[1];
const call = (id: string, seed: number, fish: Partial<Fish> = {}, last?: number, now = {}) => {
  const at = pickCall(
    speciesOf(id),
    { ...PLAIN, ...fish },
    { ...NOON, ...now },
    VARIANTS,
    seed,
    last,
  );
  return at === undefined ? undefined : CALLS[at];
};
const seeds = Array.from({ length: 300 }, (_, i) => i * 7919 + 3);

describe('what the catcher calls out', () => {
  it('has about 150 lines, no two alike, each about one thing and short enough for a bubble', () => {
    expect(CALLS.length).toBeGreaterThanOrEqual(150);
    expect(new Set(CALLS.map(({ line }) => line)).size).toBe(CALLS.length);
    for (const { line, tier, kind, event, daft } of CALLS) {
      expect(
        [tier, kind, event, daft].filter((one) => one !== undefined),
        line,
      ).toHaveLength(1);
      expect(line.length, line).toBeLessThanOrEqual(56);
      expect(line).toMatch(/^[ -~]+$/);
      // They name no fish: whoever stands near hears that from the fish.
      for (const { name } of FISH) expect(line).not.toContain(name);
    }
  });

  it('has three lines or more for all there is to call out about', () => {
    const count = (fits: (one: (typeof CALLS)[number]) => boolean) => CALLS.filter(fits).length;
    for (const id of new Set(Object.values(CALL_TIERS))) {
      expect(count(({ tier }) => tier === id)).toBeGreaterThanOrEqual(6);
    }
    for (const id of CALL_KINDS) expect(count((one) => one.kind === id)).toBeGreaterThan(3);
    for (const id of CALL_EVENTS) expect(count((one) => one.event === id)).toBeGreaterThan(2);
  });

  it('never says the same line twice running', () => {
    let last: number | undefined;
    for (const seed of seeds) {
      const next = pickCall(speciesOf('dock-sprat'), PLAIN, NOON, VARIANTS, seed, last);
      expect(next).not.toBe(last);
      last = next ?? last;
    }
  });

  it('goes by how rare the fish is, and shouts from Legendary up', () => {
    const tiers = (id: string) => new Set(seeds.map((seed) => call(id, seed)?.tier));
    expect(tiers('dock-sprat')).toEqual(new Set(['plain']));
    expect(tiers('kelp-wrasse')).toEqual(new Set(['good']));
    expect(tiers('last-ferry-home')).toEqual(new Set(['wonder']));
    for (const { line, tier } of CALLS) {
      if (tier === 'grand' || tier === 'wonder') expect(line).toBe(line.toUpperCase());
    }
  });

  it('goes by the kind of animal too', () => {
    expect(callKindOf(speciesOf('bollard-crab'))).toBe('crab');
    expect(callKindOf(speciesOf('noonshadow-ray'))).toBe('ray');
    expect(callKindOf(speciesOf('baluster-eel'))).toBe('eel');
    expect(callKindOf(speciesOf('bellback-turtle'))).toBe('shell');
    expect(callKindOf(speciesOf('loosestone-octopus'))).toBe('arms');
    expect(callKindOf(speciesOf('lampshade-jelly'))).toBe('jelly');
    expect(callKindOf(speciesOf('dock-sprat'))).toBeUndefined();
    const kinds = seeds.map((seed) => call('bollard-crab', seed)?.kind);
    expect(new Set(kinds)).toEqual(new Set(['crab', undefined]));
  });

  it('is about what is special before all else, and about the bait where that is daft', () => {
    for (const seed of seeds) {
      expect(call('dock-sprat', seed, { shiny: true, isNew: true })?.event).toBe('shiny');
      expect(call('dock-sprat', seed, { coat: 'famous-nelson' })?.event).toBe('famous');
      expect(call('dock-sprat', seed, {}, undefined, { daft: 'tears' })?.daft).toBe('tears');
    }
  });

  it('is often left out for a fish that is landed at once', () => {
    const said = seeds.filter((seed) => call('dock-sprat', seed, { quick: true })).length;
    expect(said).toBeGreaterThan(seeds.length * 0.15);
    expect(said).toBeLessThan(seeds.length * 0.5);
  });
});

describe('the famous one among its kind', () => {
  const at: VariantConditions = {
    ...NOON,
    fishId: 'dock-sprat',
    season: 'spring',
    clean: false,
    sinceShiny: 0,
  };
  const share = (conditions: VariantConditions): number => {
    let met = 0;
    for (let seed = 0; seed < 60_000; seed++) {
      if (rollVariant(CONTENT, conditions, seed).coat === 'famous-nelson') met++;
    }
    return met / 60_000;
  };

  it('comes once in some hundreds, for its own species alone, whatever the gear', () => {
    const plain = share(at);
    expect(plain).toBeGreaterThan(1 / 420);
    expect(plain).toBeLessThan(1 / 260);
    expect(share({ ...at, fishId: 'kelp-wrasse' })).toBe(0);
    expect(share({ ...at, clean: true, coatBoost: 4 })).toBeLessThanOrEqual(plain);
  });

  it('is one for each of ten species that a player meets often', () => {
    const famous = VARIANTS.coats.flatMap((coat) => coat.famous ?? []);
    expect(famous).toHaveLength(10);
    for (const { fish } of famous) {
      expect(['common', 'uncommon']).toContain(speciesOf(fish).rarity);
    }
  });
});
