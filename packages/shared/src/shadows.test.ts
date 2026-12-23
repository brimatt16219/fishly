import { SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { castDistance } from './cast.ts';
import { catchTable } from './catch.ts';
import { aheadOf, castAmong, frightens, shadowKind, temptedBy } from './shadows.ts';
import { WalkMap } from './walk.ts';

const { shadows: rules, shadowOdds: odds } = CONTENT;
const plain = {
  area: 'far-isles',
  time: 'day',
  weather: 'clear',
  season: 'summer',
  rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 1000 },
} as const;

describe('a bobber among the shadows', () => {
  const still = { x: 0, z: 0, heading: 0 };

  it('tempts one that it lands ahead of, frightens one it lands on, and is not seen behind', () => {
    for (const kind of rules.kinds) {
      const aim = aheadOf(kind, still);
      expect(temptedBy(kind, still, aim.x, aim.z), kind.id).toBe('takes');
      expect(temptedBy(kind, still, 0, kind.spooked * 0.9), kind.id).toBe('flees');
      expect(temptedBy(kind, still, 0, -aim.z), kind.id).toBe('nothing');
      expect(temptedBy(kind, still, 0, kind.sees + 0.1), kind.id).toBe('nothing');
      // The same whichever way it swims.
      const turned = { x: 4, z: -2, heading: 2.1 };
      const there = aheadOf(kind, turned);
      expect(temptedBy(kind, turned, there.x, there.z), kind.id).toBe('takes');
    }
  });

  it('leaves room for a thumb: a cast half a metre out is still a good one', () => {
    for (const kind of rules.kinds) {
      const aim = aheadOf(kind, still);
      for (const [dx, dz] of [
        [0.5, 0],
        [-0.5, 0],
        [0, 0.5],
        [0, -0.5],
      ] as const) {
        expect(temptedBy(kind, still, aim.x + dx, aim.z + dz), kind.id).toBe('takes');
      }
    }
  });

  it('goes to one alone, the nearest, and frightens every one it nearly hits', () => {
    const near = { kind: 'leaf', at: { x: 0, z: 0, heading: 0 } } as const;
    const far = { kind: 'leaf', at: { x: 0.4, z: -1, heading: 0 } } as const;
    const hit = { kind: 'dart', at: { x: 0, z: 2, heading: 1 } } as const;
    expect(castAmong(rules, [far, hit, near], 0, 2.1)).toEqual({ takes: near, flee: [hit] });
    expect(castAmong(rules, [], 0, 0)).toEqual({ flee: [] });
  });
});

describe('somebody near a shadow', () => {
  it('sends it off by running, keeps it away by walking and is forgotten standing still', () => {
    const { walkSpeed } = CONTENT.world;
    for (const kind of rules.kinds) {
      expect(frightens(rules, kind, kind.wary, walkSpeed), kind.id).toBe('bolts');
      // Half a stride, which is what Shift and half a push of the stick give.
      expect(frightens(rules, kind, kind.wary, walkSpeed / 2), kind.id).toBe('shies');
      expect(frightens(rules, kind, kind.wary + 0.1, walkSpeed / 2), kind.id).toBeUndefined();
      expect(frightens(rules, kind, 0.5, 0), kind.id).toBeUndefined();
      expect(frightens(rules, kind, kind.bolts + 0.1, walkSpeed), kind.id).toBeUndefined();
      // From where it only shies, and from farther, a cast reaches it.
      expect(kind.bolts).toBeLessThan(castDistance(1, CONTENT.cast));
    }
  });
});

describe('what a shadow may turn out to be', () => {
  const waters = [rules.habitat, ...rules.kinds.map(({ habitat }) => habitat)];

  it('is one of several fish, for every kind and at every hour', () => {
    for (const habitat of waters) {
      for (const time of ['dawn', 'day', 'dusk', 'night'] as const) {
        const table = catchTable(CONTENT, { ...plain, habitat, time });
        expect(table.length, habitat).toBeGreaterThan(2);
        // None is a sure thing, so an outline never names a fish.
        expect(Math.max(...table.map(({ chance }) => chance)), habitat).toBeLessThan(0.9);
      }
    }
  });

  it('is worth much the same whichever kind it is, so that the choice is of a fish and not of a price', () => {
    // Coins an average fish of each kind brings, by its usual weight.
    const worth = rules.kinds.map(({ habitat }) =>
      catchTable(CONTENT, { ...plain, habitat }).reduce((sum, { fish, chance }) => {
        const usual = fish.weight.min + (fish.weight.max - fish.weight.min) * 0.4;
        return sum + chance * usual * fish.pricePerKg;
      }, 0),
    );
    expect(Math.max(...worth) / Math.min(...worth)).toBeLessThan(1.6);
  });

  it('is as big as it looks', () => {
    const heaviest = rules.kinds.map(({ habitat }) =>
      Math.max(
        ...CONTENT.fish
          .filter(({ id }) => CONTENT.secrets[id]?.habitats.includes(habitat))
          .map(({ weight }) => weight.max),
      ),
    );
    expect(heaviest).toEqual([...heaviest].sort((a, b) => a - b));
  });

  it('comes to a bobber sooner than fish elsewhere, and none coming takes longer', () => {
    expect(odds.wait).toBeLessThan(0.5);
    expect(odds.blind).toBeGreaterThan(1);
  });
});

describe('the ground of Skyglass Flats', () => {
  const place = SEA.places.find(({ id }) => id === rules.place) ?? { x: 0, z: 0, radius: 0 };
  const walk = new WalkMap(SEA_MAP);

  it('is water that can be waded in, fished from the boards and walked to from the dock', () => {
    const at = (x: number, z: number) => ({ x: place.x + x, z: place.z + z });
    const [out, dock, boards] = [at(8, -6), at(0, 33.2), at(0, 14)];
    expect(walk.fits(out.x, out.z)).toBe(true);
    expect(walk.waterAt(out.x, out.z)).toEqual({ area: 'far-isles', habitat: 'skyglass' });
    expect(walk.waterAt(boards.x, boards.z)).toBeUndefined();
    expect(walk.route(dock, boards)).toBeDefined();
    expect(walk.route(boards, out)).toBeDefined();
    expect(walk.castReaches(boards.x, boards.z, out.x, out.z)).toBe(true);
  });

  it('has water wherever a shadow swims', () => {
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      const [x, z] = [Math.sin(angle) * rules.within, Math.cos(angle) * rules.within];
      const spot = walk.poolAt(place.x + x, place.z + z);
      const onBoards = walk.onWalkway(place.x + x, place.z + z);
      expect(spot?.habitat ?? (onBoards && 'boards'), `${i}`).toMatch(/skyglass|boards/);
    }
  });

  it('has a chair that can be walked to', () => {
    const chair = CONTENT.hidden.find(({ id }) => id === 'edge-of-the-sky');
    const dock = CONTENT.boatDocks.find(({ name }) => name === 'Skyglass Flats');
    if (!chair || !dock) throw new Error('No chair or no dock');
    const way = walk.route(dock, { x: chair.x + 1, z: chair.z + 1 });
    expect(way).toBeDefined();
    expect(shadowKind(rules, 'kite').id).toBe('kite');
  });
});
