import { BAITS, BEDS, BOBBERS, FISH, KILN, KITE, PARTS, RARITIES } from '@fishly/content';
import { KITEHOOK_AT, SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { bedWater, flowerFor, stageOf, untilFlower } from './bed.ts';
import { readEmberRequest } from './ember.ts';
import { blow, glassOf, kilnPrice } from './kiln.ts';
import { bandAt, fliesFrom, hangsAt, kiteSpot, kiteWater, stringOut } from './kite.ts';
import { WalkMap } from './walk.ts';

const HOUR = 3_600_000;
const content = { kiln: KILN, bobbers: BOBBERS };
const fishOf = (id: string) => {
  const fish = FISH.find((one) => one.id === id);
  if (!fish) throw new Error(id);
  return fish;
};

describe('the kiln of Glasswrack', () => {
  it('makes a bobber the game knows of whatever a player can put in', () => {
    for (const fish of FISH) {
      expect(glassOf(KILN, fish), fish.id).toBeDefined();
    }
    const fish = fishOf('pier-darter');
    for (const { id: partId } of PARTS) {
      for (const { id: baitId } of BAITS) {
        expect(blow(content, { fish, partId, baitId }), `${partId}, ${baitId}`).toBeDefined();
      }
    }
  });

  it('gives the same thing for the same things, and says what each is for', () => {
    const load = { fish: fishOf('pollen-dory'), partId: 'star-iron', baitId: 'glow-grub' };
    const made = blow(content, load);
    expect(made?.id).toBe('blown-honey-spark-star');
    expect(blow(content, load)).toBe(made);
    expect(blow(content, { ...load, baitId: 'silver-minnow' })?.blown).toEqual({
      color: 'honey',
      heart: 'minnow',
      shape: 'star',
    });
    expect(blow(content, { ...load, partId: 'clay-relic' })).toBeUndefined();
  });

  it('has a fish somewhere for every colour, so that none is only on the list', () => {
    const given = new Set(FISH.map((fish) => glassOf(KILN, fish)?.id));
    expect(KILN.colors.map(({ id }) => id).filter((id) => !given.has(id))).toEqual([]);
  });

  it('costs less with a coal in it, and lets everybody in without one', () => {
    expect(kilnPrice(KILN, [])).toBe(KILN.price);
    expect(kilnPrice(KILN, [KILN.coal.quest])).toBe(KILN.coal.price);
  });
});

describe('a bed at Cinderbloom', () => {
  it('has a flower for a scale of every rarity', () => {
    for (const { id } of RARITIES) expect(flowerFor(BEDS, id), id).toBeDefined();
    expect(flowerFor(BEDS, 'uncommon')?.id).toBe('sootpoppy');
    expect(flowerFor(BEDS, 'mythic')?.id).toBe('kindlecrown');
  });

  it('grows by the clock alone, flowers, and stays in flower', () => {
    const flower = flowerFor(BEDS, 'rare');
    if (!flower) throw new Error('no flower');
    const at = 1_000_000;
    expect(untilFlower(flower, at, at)).toBe(4 * HOUR);
    expect(stageOf(flower, untilFlower(flower, at, at))).toBe('scale');
    expect(stageOf(flower, untilFlower(flower, at, at + 2 * HOUR))).toBe('sprout');
    expect(stageOf(flower, untilFlower(flower, at, at + 3 * HOUR))).toBe('bud');
    expect(untilFlower(flower, at, at + 4 * HOUR - 1)).toBe(1);
    expect(untilFlower(flower, at, at + 4 * HOUR)).toBe(0);
    expect(stageOf(flower, untilFlower(flower, at, at + 9000 * HOUR))).toBe('flower');
    // A server whose clock is behind never makes anybody wait longer than it says.
    expect(untilFlower(flower, at, at - 50 * HOUR)).toBe(4 * HOUR);
  });

  it('turns only its own pool, and only while it flowers', () => {
    const pool = { area: BEDS.area, habitat: BEDS.habitat };
    const flower = flowerFor(BEDS, 'epic');
    expect(bedWater(BEDS, pool, undefined)).toBe(pool);
    expect(bedWater(BEDS, pool, flower).habitat).toBe('cinderposy-pool');
    const other = { area: 'near-isles', habitat: 'kettle' };
    expect(bedWater(BEDS, other, flower)).toBe(other);
  });
});

describe('a bait on a kite', () => {
  it('runs out, turns at the end, comes in and runs out again', () => {
    const whole = KITE.climbs;
    expect(stringOut(KITE, 0, 'clear')).toBe(0);
    expect(stringOut(KITE, whole / 2, 'clear')).toBeCloseTo(0.5);
    expect(stringOut(KITE, whole, 'clear')).toBe(1);
    expect(stringOut(KITE, whole * 1.5, 'clear')).toBeCloseTo(0.5);
    expect(stringOut(KITE, whole * 2, 'clear')).toBeCloseTo(0);
    expect(stringOut(KITE, whole * 2.25, 'clear')).toBeCloseTo(0.25);
    // A gale takes it out sooner.
    expect(stringOut(KITE, whole / 2, 'storm')).toBeGreaterThan(0.7);
  });

  it('hangs in one layer after another as it climbs, and never outside them', () => {
    const cloud = { area: KITE.area, habitat: KITE.habitat };
    const seen = Array.from({ length: 101 }, (_, i) => kiteWater(KITE, cloud, i / 100).habitat);
    expect([...new Set(seen)]).toEqual(KITE.bands.map(({ habitat }) => habitat));
    for (const odd of [-3, 7, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(KITE.bands[bandAt(KITE, odd)]).toBeDefined();
      expect(hangsAt(KITE, odd)).toBeGreaterThanOrEqual(KITE.hangs.least);
      expect(hangsAt(KITE, odd)).toBeLessThanOrEqual(KITE.hangs.most);
    }
    const sea = { area: 'open-sea' as const, habitat: 'channels' };
    expect(kiteWater(KITE, sea, 1)).toBe(sea);
  });

  it('is thrown from the top of the bluff and from nowhere else', () => {
    const walk = new WalkMap(SEA_MAP);
    // At the brink, by the pennant, looking out over the cloud.
    const from = { x: KITEHOOK_AT.x + 5.8, z: KITEHOOK_AT.z + 0.5 };
    expect(walk.fits(from.x, from.z)).toBe(true);
    expect(fliesFrom(KITE, from.x, from.z)).toBe(true);
    const spot = kiteSpot(KITE, from.x, from.z, Math.PI / 2);
    expect(walk.waterAt(spot.x, spot.z)).toMatchObject({ habitat: 'low-cloud' });
    expect(walk.castReaches(from.x, from.z, spot.x, spot.z)).toBe(true);
    // From the shore below, the cloud is out of reach.
    const below = { x: KITEHOOK_AT.x - 1.6, z: KITEHOOK_AT.z + 15.6 };
    expect(walk.fits(below.x, below.z)).toBe(true);
    expect(fliesFrom(KITE, below.x, below.z)).toBe(false);
    expect(walk.castReaches(below.x, below.z, KITEHOOK_AT.x + 5, KITEHOOK_AT.z + 14)).toBe(false);
  });
});

it('reads what a page may ask of the kiln and the beds, and nothing else', () => {
  expect(readEmberRequest({ type: 'dig', more: 1 })).toEqual({ type: 'dig' });
  expect(readEmberRequest({ type: 'plant', fish: 'a' })).toEqual({ type: 'plant', fish: 'a' });
  expect(readEmberRequest({ type: 'plant' })).toBeUndefined();
  expect(readEmberRequest({ type: 'blow', fish: 'a', partId: 'b' })).toBeUndefined();
  expect(readEmberRequest({ type: 'blow', fish: 'a', partId: 'b', baitId: 'c' })).toEqual({
    type: 'blow',
    fish: 'a',
    partId: 'b',
    baitId: 'c',
  });
  expect(readEmberRequest('dig')).toBeUndefined();
});
