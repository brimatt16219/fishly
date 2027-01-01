import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { bandAt, companyAt } from '../room/company.ts';
import { FishingHost, type Water } from './FishingHost.ts';

const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const plain = rodOf('quayside-rod');
const at = (id: string, x: number, rod = plain, idle = false) =>
  ({ id, placed: { x, z: 0, at: 0 }, host: { idle, working: rod } }) as never;

describe('a band', () => {
  const banjo = rodOf('tin-banjo-rod');
  const drum = rodOf('soup-drum-rod');

  it('is those who play near by with a line out, three of them at most', () => {
    const others = [1, 2, 3, 4].map((i) => at(`other-${i}`, i, drum));
    expect(bandAt([at('me', 0, banjo)], 'me')).toBe(1);
    expect(bandAt([at('me', 0, banjo), ...others.slice(0, 1)], 'me')).toBeCloseTo(1.03);
    expect(bandAt([at('me', 0, banjo), ...others], 'me')).toBeCloseTo(1.09);
  });

  it('is nobody without an instrument, none that stands idle and none far off', () => {
    expect(bandAt([at('me', 0), at('you', 1, drum)], 'me')).toBe(1);
    expect(bandAt([at('me', 0, banjo), at('you', 1)], 'me')).toBe(1);
    expect(bandAt([at('me', 0, banjo), at('you', 1, drum, true)], 'me')).toBe(1);
    expect(bandAt([at('me', 0, banjo), at('you', 30, drum)], 'me')).toBe(1);
  });
});

describe('a pan of coals', () => {
  it('brings bites sooner for everybody near it, in the cold alone', () => {
    const seats = [at('pan', 0, rodOf('bed-warmer-rod')), at('me', 3), at('far', 20)];
    expect(companyAt(seats, 'me', true)).toBeCloseTo(0.92);
    expect(companyAt(seats, 'pan', true)).toBeCloseTo(0.92);
    expect(companyAt(seats, 'far', true)).toBe(1);
    expect(companyAt(seats, 'me')).toBe(1);
  });
});

/** What is on the hook after the first cast of each seed, with this in hand. */
function bites(seeds: number, more: object, water: Partial<Water> = {}) {
  return Array.from({ length: seeds }, (_, seed) => {
    const host = new FishingHost({
      content: CONTENT,
      send: () => {},
      later: () => () => {},
      now: () => 0,
      seed: () => seed + 1,
      waterAt: () =>
        ({
          area: 'lanternquay',
          habitat: 'harbour',
          time: 'day',
          weather: 'clear',
          season: 'summer',
          ...water,
        }) as Water,
      ...more,
    });
    host.receive({ type: 'cast', x: 2, z: 12, facing: 0, power: 0.5 });
    const { hooked } = host as unknown as { hooked?: { fish: { fishId: string }; water: Water } };
    return { fishId: hooked?.fish.fishId, seen: hooked?.water.seen };
  });
}

describe('the fish that got away', () => {
  const fish = CONTENT.fish.find(
    ({ area, rarity, id }) =>
      area === 'lanternquay' &&
      rarity === 'uncommon' &&
      CONTENT.secrets[id]?.habitats.includes('harbour'),
  );
  if (!fish) throw new Error('No fish');
  const share = (rodId: string, water: Partial<Water> = {}) => {
    const kept = () => ({ hearts: 0, falls: 0, turns: 0, meals: 0, kinds: [fish.id] });
    const all = bites(
      200,
      { progress: { rodId, xp: 60_000_000, book: [] }, owns: () => true, kept },
      water,
    );
    return all.filter((one) => one.fishId === fish.id).length / 200;
  };

  it('takes the hook of the Long Squeezebox again about every other time', () => {
    const usual = share('quayside-rod');
    expect(share('squeezebox-rod')).toBeGreaterThan(usual + 0.3);
    expect(share('squeezebox-rod')).toBeLessThan(0.75);
  });

  it('does so in no other water than its own', () => {
    expect(share('squeezebox-rod', { area: 'coral-steps', habitat: 'lagoon' })).toBe(0);
  });
});

describe('the Dinner Gong', () => {
  const bait = CONTENT.baits.find(({ id }) => id === 'dinner-gong');

  it('has a great shape turn to the hook now and then, and nothing does without it', () => {
    const great = (one: object) =>
      bites(400, { loadout: () => one }).filter(({ seen }) => seen === 'great').length / 400;
    expect(great({ charms: [], bait })).toBeGreaterThan(0.07);
    expect(great({ charms: [], bait })).toBeLessThan(0.17);
    expect(great({ charms: [] })).toBe(0);
  });
});

describe('what As I Recall remembers', () => {
  const fish = CONTENT.fish.find(
    ({ area, rarity, id }) =>
      area === 'lanternquay' &&
      rarity === 'rare' &&
      CONTENT.secrets[id]?.habitats.includes('harbour') &&
      CONTENT.secrets[id]?.only === undefined,
  );
  if (!fish) throw new Error('No fish');
  const share = (rodId: string, known: string[], water: Partial<Water> = {}) => {
    const book = known.map((fishId) => ({ fishId, catches: 1, bestGrams: 100 }));
    const all = bites(600, { progress: { rodId, xp: 60_000_000, book }, owns: () => true }, water);
    return all.filter((one) => one.fishId === fish.id).length / 600;
  };

  it('is a rare fish that was caught before, now and then, and none that was not', () => {
    const usual = share('as-i-recall-rod', []);
    const known = share('as-i-recall-rod', [fish.id]);
    expect(known).toBeGreaterThan(usual + 0.02);
    // It comes in place of a Common one, so never more often than its chance.
    expect(known).toBeLessThan(usual + 0.15);
  });

  it('does not come into other waters, nor to other rods', () => {
    expect(share('as-i-recall-rod', [fish.id], { area: 'coral-steps', habitat: 'lagoon' })).toBe(0);
    expect(share('quayside-rod', [fish.id])).toBeCloseTo(share('quayside-rod', []), 5);
  });
});
