import {
  FOLLOWERS,
  SEA,
  SEA_MAP,
  type TownId,
  WALKED_ROUND,
  WALKERS,
  WORLD_RULES,
} from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { WalkMap } from './walk.ts';
import { followerAt, lagAt, layDay, walkerAt } from './walkers.ts';

const HOUR = WORLD_RULES.dayLengthSeconds / 24;
const middleOf = (town: string) => {
  const place = WALKED_ROUND[town as TownId] ?? SEA.places.find(({ id }) => id === town);
  if (!place) throw new Error(`No ${town}`);
  return place;
};
const days = WALKERS.map((walker) => ({
  walker,
  day: layDay(walker, middleOf(walker.town), HOUR),
}));

describe('somebody who goes about their day', () => {
  const plain = layDay(
    {
      speed: 1,
      day: [
        { from: 6, there: [[0, 0, 1]], away: true },
        {
          from: 8,
          there: [[10, 0]],
          round: [{ to: [10, 5, 2] }, { act: 'sweep', seconds: 5, turn: 90 }],
          rests: { act: 'look', turn: 180 },
        },
        { from: 9, there: [[0, 0]], away: true },
      ],
    },
    { x: 100, z: 200 },
    60,
  );

  it('walks there, goes round, and waits where the round begins', () => {
    expect(walkerAt(plain, 7)).toMatchObject({ x: 100, z: 200, y: 1, away: true });
    // Ten seconds there; then five up, five of sweeping and five back.
    expect(walkerAt(plain, 8 + 5 / 60)).toMatchObject({
      x: 105,
      z: 200,
      doing: 'walk',
      away: false,
    });
    expect(walkerAt(plain, 8 + 17 / 60)).toMatchObject({ x: 110, z: 205, y: 2, doing: 'sweep' });
    expect(walkerAt(plain, 8 + 17 / 60).facing).toBeCloseTo(Math.PI / 2);
    // Three rounds of fifteen seconds fit into the fifty that are left, and five are over.
    expect(walkerAt(plain, 8 + 57 / 60)).toMatchObject({ x: 110, z: 200, doing: 'look' });
    expect(walkerAt(plain, 9 + 5 / 60)).toMatchObject({ x: 105, doing: 'walk' });
    expect(walkerAt(plain, 12).away).toBe(true);
  });

  it('is the same on every day, whatever the clock counts', () => {
    for (const hour of [0, 5.99, 8.2, 8.7, 23.5]) {
      const stand = walkerAt(plain, hour);
      for (const other of [hour + 24, hour - 48]) {
        const { x, z, doing } = walkerAt(plain, other);
        expect(doing).toBe(stand.doing);
        expect(x).toBeCloseTo(stand.x);
        expect(z).toBeCloseTo(stand.z);
      }
    }
  });

  it('counts the metres of a way for the feet, over every corner of it', () => {
    const way = layDay(
      {
        speed: 1,
        day: [
          {
            from: 0,
            there: [
              [0, 0, 0],
              [3, 0],
              [3, 4],
            ],
            rests: { act: 'stand' },
          },
        ],
      },
      { x: 0, z: 0 },
      60,
    );
    // They begin the day where it ended: at the far end, five metres off.
    expect(walkerAt(way, 7 / 60).gone).toBeCloseTo(7);
    expect(walkerAt(way, 11 / 60).gone).toBeCloseTo(11);
    expect(walkerAt(way, 1).gone).toBe(0);
  });
});

describe('something that follows', () => {
  const lags = [
    { from: 8, seconds: -1 },
    { from: 12, seconds: 2 },
  ];

  it('changes from before to behind over a few seconds', () => {
    expect(lagAt(lags, 9, HOUR)).toBe(-1);
    expect(lagAt(lags, 13, HOUR)).toBe(2);
    expect(lagAt(lags, 3, HOUR)).toBe(2);
    const half = lagAt(lags, 12 + 4 / HOUR, HOUR);
    expect(half).toBeCloseTo(0.5);
  });

  it('keeps near whom it follows', () => {
    for (const follower of FOLLOWERS) {
      const whom = days.find(({ walker }) => walker.id === follower.after);
      if (!whom) throw new Error(`${follower.id} follows nobody`);
      for (let hour = 0; hour < 24; hour += 0.01) {
        const [a, b] = [walkerAt(whom.day, hour), followerAt(follower, whom.day, hour)];
        expect(Math.hypot(a.x - b.x, a.z - b.z), `${follower.id} at ${hour}`).toBeLessThan(6);
      }
    }
  });
});

describe('the people of the towns who go about their day', () => {
  const walk = new WalkMap(SEA_MAP);

  it.each(days.filter(({ walker }) => !walker.afloat))(
    '$walker.id goes only where a player could',
    ({ day }) => {
      const wrong = new Set<string>();
      for (const { a, b, doing, away } of day.pieces) {
        if (away) continue;
        const long = Math.hypot(b.x - a.x, b.z - a.z);
        if (doing === 'walk' && walk.crossesWall(a.x, a.z, b.x, b.z)) {
          wrong.add(`a wall before ${b.x.toFixed(1)} ${b.z.toFixed(1)}`);
        }
        const steps = doing === 'walk' ? Math.ceil(long / 0.2) : 0;
        for (let i = 0; i <= steps; i++) {
          const t = steps === 0 ? 0 : i / steps;
          const [x, z] = [a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t];
          // Somebody who sits down to work has their box in the way of others.
          const pool = walk.poolAt(x, z);
          if (!walk.fits(x, z, 0.12) || (pool && pool.habitat !== 'rime-lake'))
            wrong.add(`${x.toFixed(1)} ${z.toFixed(1)}`);
        }
      }
      expect([...wrong]).toEqual([]);
    },
  );

  it.each(days.filter(({ walker }) => walker.afloat))(
    '$walker.id keeps to the water',
    ({ day }) => {
      const aground = new Set<string>();
      for (const { a, b, away } of day.pieces) {
        if (away) continue;
        for (let t = 0; t <= 1; t += 0.01) {
          const [x, z] = [a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t];
          for (let i = 0; i < 12; i++) {
            const [s, c] = [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)];
            if (walk.fits(x + s * 1.7, z + c * 1.7)) aground.add(`${x.toFixed(1)} ${z.toFixed(1)}`);
          }
        }
      }
      expect([...aground]).toEqual([]);
    },
  );

  it.each(days)('$walker.id never jumps from one place to another', ({ walker, day }) => {
    const step = 0.25;
    for (let s = 0; s < 24 * HOUR; s += step) {
      const [a, b] = [walkerAt(day, s / HOUR), walkerAt(day, (s + step) / HOUR)];
      const long = Math.hypot(b.x - a.x, b.z - a.z);
      expect(long, `at ${(s / HOUR).toFixed(2)}`).toBeLessThan(walker.speed * step + 0.01);
    }
  });

  it('meet each other on the stair of Coral Steps, for a nod, every time', () => {
    const [up, down] = ['water-up', 'water-down'].map((id) => {
      const found = days.find(({ walker }) => walker.id === id);
      if (!found) throw new Error(`No ${id}`);
      return found.day.pieces.filter(({ doing }) => doing === 'nod');
    });
    expect(up?.length).toBeGreaterThan(4);
    expect(down).toHaveLength(up?.length ?? 0);
    up?.forEach((nod, i) => {
      const other = down?.[i];
      if (!other) return;
      expect(other.from).toBeCloseTo(nod.from, 1);
      const long = Math.hypot(other.a.x - nod.a.x, other.a.z - nod.a.z);
      expect(long).toBeGreaterThan(0.8);
      expect(long).toBeLessThan(2.2);
      // Each faces the other.
      expect(Math.cos(other.facing - nod.facing)).toBeLessThan(-0.7);
    });
  });

  it('are about by day, and nearly all at home by night', () => {
    const out = (hour: number) =>
      days.filter(({ day }) => !walkerAt(day, hour).away).map(({ walker }) => walker.id);
    expect(out(10).length).toBeGreaterThanOrEqual(5);
    // One of them because of the snoring, and one because the house is gone, and he has only the door.
    // One is out with a cat shark, which does not keep early hours, and two feel the lines of Soundings. In
    // the Dangles one holds the hook, one carries stones, and one has a lamp for them.
    expect(out(23)).toEqual([
      'night-fisher',
      'table-left',
      'table-right',
      'plug-gentleman',
      'keeps-the-door',
      'sees-it-home',
      'felt-fifth',
      'felt-sixth',
      'holds-the-hook',
      'carries-stones',
      'lamp-for-them',
    ]);
    // Somebody is always there to be seen.
    for (let hour = 0; hour < 24; hour += 0.25) expect(out(hour).length).toBeGreaterThan(0);
  });
});
