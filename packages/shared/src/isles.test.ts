import { SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import { placeSky } from './chart.ts';
import {
  beamAngle,
  beamCovers,
  handAt,
  hasOil,
  kettleAt,
  lampHolds,
  readIsleRequest,
  waterNow,
} from './isles.ts';
import { mayCastInto } from './liquid.ts';
import { WalkMap } from './walk.ts';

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

describe('the beam of the Snuffed Light', () => {
  const { isles, world } = CONTENT;
  const { beam } = isles;
  const spot = (angle: number, away: number) => [Math.sin(angle) * away, Math.cos(angle) * away];
  const covers = (angle: number, away: number, hour: number) => {
    const [x = 0, z = 0] = spot(angle, away);
    return beamCovers(isles, x, z, hour);
  };

  it('is there from dusk to dawn, and begins over the landing', () => {
    expect([17.9, 18, 23, 0, 4.9, 5, 12].map((hour) => lampHolds(isles, hour))).toEqual([
      false,
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
    expect(beamAngle(isles, 18)).toBe(0);
    expect(covers(0, 12, 18)).toBe(true);
    expect(covers(0, 12, 12)).toBe(false);
  });

  it('goes round without a jump, also past midnight, and lies on each spot long enough for a cast', () => {
    const minute = world.dayLengthSeconds / 24;
    let before = beamAngle(isles, 18);
    for (let hour = 18; hour < 29; hour += 0.01) {
      const now = beamAngle(isles, hour % 24);
      const step = ((now - before + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      expect(Math.abs(step)).toBeLessThan(0.02);
      before = now;
    }
    for (const angle of [0.4, 2, 4, 6]) {
      let lies = 0;
      for (let hour = 18; hour < 18 + beam.round; hour += 0.01) {
        if (covers(angle, 14, hour)) lies += 0.01 * minute;
      }
      // Longer than the longest wait there is in it.
      expect(lies).toBeGreaterThan(CONTENT.rules.wait.most * beam.wait);
      expect(lies).toBeLessThan(40);
    }
  });

  it('reaches from beside the tower to past the longest cast off the ring, and no farther', () => {
    expect(covers(0, 1, 18)).toBe(false);
    expect(covers(0, 11.6 + CONTENT.cast.distance.most, 18)).toBe(true);
    expect(covers(0, 40, 18)).toBe(false);
  });

  it('is filled for whoever has poured its oil, before the tale of it is over', () => {
    const at = (step: number, done = false) => [{ quest: beam.quest, step, done }];
    expect(hasOil(isles, [])).toBe(false);
    expect(hasOil(isles, at(0))).toBe(false);
    expect(hasOil(isles, at(1))).toBe(true);
    expect(hasOil(isles, at(3, true))).toBe(true);
    expect(hasOil(isles, [{ quest: 'supper-for-six', step: 9, done: true }])).toBe(false);
  });

  it('is asked for in one way only', () => {
    expect(readIsleRequest({ type: 'light' })).toEqual({ type: 'light' });
    for (const wrong of [undefined, null, 'light', {}, { type: 'dark' }]) {
      expect(readIsleRequest(wrong)).toBeUndefined();
    }
  });
});

describe('the fingers of the Open Palm', () => {
  const { isles } = CONTENT;

  it('close with the dusk and open with the dawn, slowly, and never jump', () => {
    expect([12, 17.9, 18, 19, 0, 5, 6, 9].map((hour) => handAt(isles, hour))).toEqual([
      0, 0, 0, 1, 1, 1, 0, 0,
    ]);
    expect(handAt(isles, 18.5)).toBeCloseTo(0.5);
    let before = handAt(isles, 0);
    for (let hour = 0; hour <= 24; hour += 0.01) {
      const now = handAt(isles, hour % 24);
      expect(Math.abs(now - before)).toBeLessThan(0.011);
      before = now;
    }
  });

  it('bring up other fish once they have closed, and not before', () => {
    const hollow = { area: 'near-isles', habitat: 'hollow' } as const;
    expect([12, 18.5, 19, 4.9, 5.1].map((hour) => waterNow(isles, hollow, hour).habitat)).toEqual([
      'hollow',
      'hollow',
      'closed-hand',
      'closed-hand',
      'hollow',
    ]);
  });

  it('leave everybody free to go: the way from the hollow to the dock is there at every hour', () => {
    // Nothing of the walk map asks for the hour, so one look does for all of them.
    const { x, z } = place('open-palm');
    const walk = new WalkMap(SEA_MAP);
    const inside = { x: x - 5.2, z: z + 2.2 };
    expect(walk.route(inside, { x: x - 1.5, z: z + 12 })).toBeDefined();
    expect(SEA_MAP.ways?.some(({ id }) => id.includes('palm'))).toBe(false);
  });

  it('hold something at the end of the life line, which can be walked to', () => {
    const line = CONTENT.hidden.find(({ id }) => id === 'life-line');
    const dock = CONTENT.boatDocks.find(({ name }) => name === 'The Open Palm');
    if (!line || !dock) throw new Error('No line or no dock');
    expect(new WalkMap(SEA_MAP).route(dock, line)).toBeDefined();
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
