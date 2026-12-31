import { placeNamed, QUARTERS, SEA, SEA_MAP, type Season, TOWNSFOLK } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import { placeSky } from './chart.ts';
import {
  fishedSeason,
  NEW_YEAR,
  nextSeason,
  oddDayLeft,
  pondOf,
  type Year,
} from './quarterholm.ts';
import { WalkMap } from './walk.ts';

const middle = placeNamed(SEA, QUARTERS.place);
if (!middle) throw new Error('No Quarterholm');
const at = (x: number, z: number) => ({ x: middle.x + x, z: middle.z + z });
const seasonOf = (x: number, z: number) => placeSky(SEA, middle.x + x, middle.z + z).season;
const walk = new WalkMap(SEA_MAP);
/** A spot beside each pond, and the middle of the pond. */
const PONDS: Record<Season, { stand: [number, number]; cast: [number, number] }> = {
  summer: { stand: [27.3, 28.8], cast: [33.4, 33.4] },
  spring: { stand: [27, -34.9], cast: [33.4, -33.4] },
  winter: { stand: [-50.8, -22.8], cast: [-55.4, -23.4] },
  autumn: { stand: [-27, 32.2], cast: [-33.4, 33.4] },
};

describe('the four seasons of Quarterholm', () => {
  it('meet in lines along x and z, one to each corner, and end at its shore', () => {
    for (const far of [1, 12, 24, 60, 100]) {
      expect(seasonOf(0.1 * far, far)).toBe('summer');
      expect(seasonOf(far, 0.1 * far)).toBe('summer');
      expect(seasonOf(far, -0.1 * far)).toBe('spring');
      expect(seasonOf(-0.1 * far, -far)).toBe('winter');
      expect(seasonOf(-far, 0.1 * far)).toBe('autumn');
    }
    expect(seasonOf(140, 0)).toBeUndefined();
  });

  it('go round in the order of the year', () => {
    // Clockwise as the first camera sees it: autumn, winter, spring, summer.
    expect([seasonOf(-9, 9), seasonOf(-9, -9), seasonOf(9, -9), seasonOf(9, 9)]).toEqual([
      'autumn',
      'winter',
      'spring',
      'summer',
    ]);
  });

  it.each(QUARTERS.order)('can be walked to and fished: %s', (season) => {
    const { stand, cast } = PONDS[season];
    const landing = at(0, 90);
    const from = at(...stand);
    expect(seasonOf(...stand)).toBe(season);
    expect(walk.route(landing, from, 0.5, 320), season).toBeDefined();
    const water = walk.waterAt(at(...cast).x, at(...cast).z);
    expect(water).toMatchObject({ area: 'far-isles', habitat: QUARTERS.ponds[season] });
    expect(water && pondOf(QUARTERS, water)).toBe(season);
    expect(Math.hypot(cast[0] - stand[0], cast[1] - stand[1])).toBeLessThan(
      CONTENT.cast.distance.most,
    );
  });

  it('lets everybody up to the basin, and to each of its people', () => {
    const landing = at(0, 90);
    for (const spot of [at(3.6, 1.6), at(-3.4, 1.8), at(2.2, -3.4)]) {
      expect(walk.route(landing, spot, 0.5, 320)).toBeDefined();
    }
    expect(walk.waterAt(at(1, 1).x, at(1, 1).z)?.habitat).toBe(QUARTERS.odd.habitat);
    // Its rim keeps everybody out of the water, open or shut.
    const [beside, inside] = [at(3.6, 1.6), at(1, 1)];
    expect(walk.crossesWall(beside.x, beside.z, inside.x, inside.z)).toBe(true);
    for (const id of ['hesper', 'tobit', 'odd-gate']) {
      const person = TOWNSFOLK.people.find((one) => one.id === id);
      if (!person) throw new Error(`No ${id}`);
      const before = [0, 45, 90, 135, 180, 225, 270, 315].some((turn) => {
        const way = (turn * Math.PI) / 180;
        const spot = { x: person.x + Math.sin(way) * 1.6, z: person.z + Math.cos(way) * 1.6 };
        return walk.fits(spot.x, spot.z) && walk.route(landing, spot, 0.5, 320) !== undefined;
      });
      expect(before, id).toBe(true);
    }
  });
});

describe('the fish of a season', () => {
  const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength: 100 };
  const wishful = (season: Season, real: Season) =>
    catchTable(CONTENT, {
      area: QUARTERS.area,
      habitat: QUARTERS.ponds[season],
      time: 'day',
      weather: 'clear',
      season: real,
      borrowed: { season },
      rod,
    })
      .filter(({ fish }) => CONTENT.secrets[fish.id]?.prefers.season?.includes(season))
      .reduce((sum, { chance }) => sum + chance, 0);

  it.each(QUARTERS.order)('bite in %s all year, and most while it is really on', (season) => {
    const others = QUARTERS.order.filter((other) => other !== season);
    const lent = others.map((real) => wishful(season, real));
    expect(new Set(lent.map((share) => share.toFixed(6))).size).toBe(1);
    expect(lent[0]).toBeGreaterThan(0.2);
    expect(wishful(season, season)).toBeGreaterThan((lent[0] ?? 1) * 1.15);
  });
});

describe('the round', () => {
  const fish = (year: Year, ...seasons: Season[]): Year =>
    seasons.reduce((now, season) => fishedSeason(QUARTERS, now, season, 100), year);

  it('opens the basin after a fish from each season in turn, wherever it begins', () => {
    for (let first = 0; first < 4; first++) {
      const order = [0, 1, 2, 3].map((i) => QUARTERS.order[(first + i) % 4] as Season);
      const three = fish(NEW_YEAR, ...order.slice(0, 3));
      expect(three.lit).toEqual(order.slice(0, 3));
      expect(oddDayLeft(three, 100)).toBeUndefined();
      const done = fish(three, order[3] as Season);
      expect(done.lit).toEqual([]);
      expect(oddDayLeft(done, 100)).toBe(QUARTERS.odd.lasts);
      expect(oddDayLeft(done, 100 + QUARTERS.odd.lasts)).toBeUndefined();
    }
  });

  it('takes nothing away for a fish out of turn, and gives nothing for standing still', () => {
    const one = fish(NEW_YEAR, 'autumn');
    expect(nextSeason(QUARTERS, one)).toBe('winter');
    for (const wrong of ['autumn', 'spring', 'summer'] as const) expect(fish(one, wrong)).toBe(one);
    expect(fish(one, 'winter').lit).toEqual(['autumn', 'winter']);
  });

  it('cannot be begun while the basin is open, and can as soon as it has shut', () => {
    const open = fish(NEW_YEAR, 'spring', 'summer', 'autumn', 'winter');
    expect(fishedSeason(QUARTERS, open, 'spring', 100 + 10)).toBe(open);
    const again = fishedSeason(QUARTERS, open, 'summer', 100 + QUARTERS.odd.lasts);
    expect(again).toEqual({ lit: ['summer'] });
  });

  it('knows a pond from any other water', () => {
    expect(pondOf(QUARTERS, { area: 'far-isles', habitat: 'odd-day' })).toBeUndefined();
    expect(pondOf(QUARTERS, { area: 'near-isles', habitat: 'ice-hole' })).toBeUndefined();
  });
});
