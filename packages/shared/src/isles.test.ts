import { SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import { placeSky } from './chart.ts';
import { kettleAt, waterNow } from './isles.ts';
import { mayCastInto } from './liquid.ts';

const place = (id: string) => {
  const found = SEA.places.find((one) => one.id === id);
  if (!found) throw new Error(`No ${id}`);
  return found;
};

describe('Drizzle End', () => {
  const { x, z, radius } = place('drizzle-end');
  const at = {
    area: 'near-isles',
    habitat: 'drizzle-water',
    time: 'day',
    season: 'summer',
    rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 100 },
  } as const;
  /** The part of the catches that are of fish which wish for rain. */
  const wishful = (conditions: Parameters<typeof catchTable>[1]) =>
    catchTable(CONTENT, conditions)
      .filter(({ fish }) => CONTENT.secrets[fish.id]?.prefers.weather?.includes('rain'))
      .reduce((sum, { chance }) => sum + chance, 0);

  it('has rain over it and a little past its shore, and nowhere else', () => {
    expect(placeSky(SEA, x, z)).toEqual({ weather: 'rain' });
    // As far out as any cast from it lands.
    expect(placeSky(SEA, x, z + radius + 9)).toEqual({ weather: 'rain' });
    expect(placeSky(SEA, x, z + radius + 20)).toEqual({});
    expect(placeSky(SEA, 0, 0)).toEqual({});
  });

  it('brings up the fish of the rain on a clear day, and more of them in real rain', () => {
    const clear = wishful({ ...at, weather: 'clear' });
    const lent = wishful({ ...at, weather: 'clear', borrowed: { weather: 'rain' } });
    const real = wishful({ ...at, weather: 'rain' });
    expect(lent).toBeGreaterThan(clear * 1.5);
    expect(real).toBeGreaterThan(lent);
  });
});

describe('the kettle of Kettle Rock', () => {
  const { isles, world } = CONTENT;

  it('whistles, boils for forty seconds and is quiet, eight times a day', () => {
    const minute = world.dayLengthSeconds / 24;
    let boils = 0;
    let times = 0;
    let before = 'calm';
    // A tenth of a second at a time, from half past.
    for (let s = 0; s < world.dayLengthSeconds; s += 0.1) {
      const { state } = kettleAt(isles, 0.5 + 1 + s / minute);
      if (state === 'boils') boils += 0.1;
      if (state !== before) {
        // Never out of the blue, and never a whistle for nothing.
        expect([before, state].join(' ')).toMatch(/^(calm whistles|whistles boils|boils calm)$/);
        if (state === 'boils') times++;
      }
      before = state;
    }
    expect(times).toBe(8);
    expect(boils / times).toBeCloseTo(40, 0);
  });

  it('begins on the hour, whatever way the hour is written', () => {
    for (const hour of [0, 3, 12, 21, 24, -3]) expect(kettleAt(isles, hour).state).toBe('boils');
    expect(kettleAt(isles, 2.9)).toMatchObject({ state: 'whistles' });
    expect(kettleAt(isles, 4)).toMatchObject({ state: 'calm' });
  });

  it('is another water in the boil, with other fish, and no other water changes', () => {
    const kettle = { area: 'near-isles', habitat: 'kettle' } as const;
    expect(waterNow(isles, kettle, 4)).toBe(kettle);
    expect(waterNow(isles, kettle, 3.1)).toEqual({ ...kettle, habitat: 'rolling-boil' });
    const shallows = { area: 'lanternquay', habitat: 'shallows' } as const;
    expect(waterNow(isles, shallows, 3.1)).toBe(shallows);
    const bites = (habitat: string) =>
      catchTable(CONTENT, {
        area: 'near-isles',
        habitat,
        time: 'day',
        weather: 'clear',
        season: 'summer',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 10 },
      });
    const calm = bites('kettle').map(({ fish }) => fish.id);
    const boil = bites('rolling-boil');
    expect(boil.some(({ fish }) => calm.includes(fish.id))).toBe(false);
    // The one the smith asks for is as good as certain, with the first rod there is.
    expect(boil.find(({ fish }) => fish.id === 'whistlespout')?.chance).toBeGreaterThan(0.9);
  });
});

describe('a rod and what it is cast into', () => {
  it('may lie in water whatever it is, and in lava only if it was born heat-proof', () => {
    for (const rod of CONTENT.rods) {
      expect(mayCastInto(rod, 'water'), rod.id).toBe(true);
      expect(mayCastInto(rod, 'lava'), rod.id).toBe(rod.heatproof === true);
    }
  });

  it('is first the Pothook, which is free, asks for no other rod and is behind in water', () => {
    const [first] = CONTENT.rods.filter(({ heatproof }) => heatproof);
    expect(first).toMatchObject({ id: 'pothook-rod', price: 0 });
    // The best that coins buy at level 20.
    const sold = CONTENT.rods.find(({ id }) => id === 'stairwright-rod');
    if (!first || !sold) throw new Error('No rods');
    for (const stat of ['lure', 'luck', 'control', 'strength'] as const) {
      expect(first.stats[stat], stat).toBeLessThan(sold.stats[stat]);
    }
  });
});
