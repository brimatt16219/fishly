import { placeNamed, SEA } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { bearings, chartOf, placeAt, placeSky } from './chart.ts';

const home = SEA.places[0];
const stack = placeNamed(SEA, 'coral-steps');
if (!home || !stack) throw new Error('Two places are needed');

describe('the sea chart', () => {
  it('knows which place a spot belongs to, and open water', () => {
    expect(placeAt(SEA, 2, 12)).toBe(home);
    expect(placeAt(SEA, stack.x + 3, stack.z - 3)).toBe(stack);
    expect(placeAt(SEA, stack.x / 2, stack.z / 2)).toBeUndefined();
  });

  it('always has home on it, once, and drops places that are gone', () => {
    expect(chartOf(SEA, [])).toEqual([home.id]);
    expect(chartOf(SEA, ['no-such-place', stack.id, home.id, stack.id])).toEqual([
      home.id,
      stack.id,
    ]);
  });

  it('points to what is near, nearest first, but not to where the player is', () => {
    const from = { x: 0, z: 130 };
    const seen = bearings(SEA, from.x, from.z, 300);
    expect(seen[0]?.place.id).toBe(home.id);
    expect(seen.map(({ away }) => away)).toEqual(
      seen.map(({ away }) => away).sort((a, b) => a - b),
    );
    const toStack = seen.find(({ place }) => place.id === stack.id);
    expect(seen[0]?.away).toBeCloseTo(130 - home.radius);
    // Home lies towards -z, and Coral Steps towards +x and +z.
    expect(Math.cos(seen[0]?.angle ?? 0)).toBeCloseTo(-1);
    expect(Math.sin(toStack?.angle ?? 0)).toBeGreaterThan(0);
    expect(Math.cos(toStack?.angle ?? 0)).toBeGreaterThan(0);
    expect(seen.every(({ away }) => away <= 300)).toBe(true);
    expect(bearings(SEA, stack.x, stack.z, 300).map(({ place }) => place)).not.toContain(stack);
  });
});

describe('a sky of its own', () => {
  const place = { id: 'cake', name: 'Cake', note: '', x: 100, z: 50, radius: 30 };
  const seasons = ['spring', 'summer', 'autumn', 'winter'] as const;
  const sea = {
    ...SEA,
    places: [{ ...place, sky: { weather: 'rain', season: seasons } }],
  } as const;

  it('hangs over the place and no farther, with a season to each quarter', () => {
    expect(placeSky(sea, 100, 70)).toEqual({ weather: 'rain', season: 'spring' });
    expect(placeSky(sea, 120, 50).season).toBe('summer');
    expect(placeSky(sea, 100, 30).season).toBe('autumn');
    expect(placeSky(sea, 80, 50).season).toBe('winter');
    expect(placeSky(sea, 100, 90)).toEqual({});
    expect(placeSky(SEA, 0, 0)).toEqual({});
  });
});
