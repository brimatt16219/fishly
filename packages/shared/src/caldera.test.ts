import {
  AREAS,
  BOAT_DOCKS,
  placeNamed,
  RODS,
  SEA,
  SEA_MAP,
  SHRINE,
  SLEEPER,
} from '@fishly/content';
import { EMBERJAW_CALDERA, JAW, turned } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { mayCastInto, slagOf } from './liquid.ts';
import { readAnvilRequest, sleeperAt } from './sleeper.ts';
import { inside, ROOM_SLACK, WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const place = placeNamed(SEA, 'emberjaw-caldera') ?? { x: 0, z: 0 };
/** A spot as the island's file writes it: his chin at +z, his brow at -z. */
const at = (x: number, z: number) => {
  const [toX, toZ] = turned(x, z);
  return { x: place.x + toX, z: place.z + toZ };
};
const dock = BOAT_DOCKS.find(({ name }) => name === 'Emberjaw Caldera') ?? { x: 0, z: 0 };
/** Every spot a step apart over the open mouth and a little round it. */
const mouth = Array.from({ length: 45 * 34 }, (_, i) =>
  at(-22 + (i % 45), -12 + Math.floor(i / 45)),
);

describe('Emberjaw Caldera', () => {
  it('can be walked from the dock up the chin, over the bridge, round the teeth and onto the nose', {
    timeout: 60_000,
  }, () => {
    const wanted = {
      gate: at(0, 24),
      square: at(1.2, 11.8),
      throat: at(2, 2.6),
      'left cheek': at(-20, -16.6),
      'right cheek': at(20, -16.6),
      shrine: at(0, -32),
      'tip of the nose': at(0, -13.4),
    };
    let from: { x: number; z: number } = dock;
    for (const [name, to] of Object.entries(wanted)) {
      expect(walk.route(from, to, 0.4, 90), name).toBeDefined();
      from = to;
    }
  });

  it('is climbed only by its stairs', () => {
    // Up the chin beside the stair, from the jaw to the face beside the teeth, and off the nose.
    for (const [from, to] of [
      [at(6, 33), at(6, 28)],
      [at(-22.4, -9), at(-22.4, -12)],
      [at(0, -14), at(7, -14)],
    ] as const) {
      expect(walk.straight(from, to)).toBe(false);
    }
  });

  it('has its three waters, and says which are lava', () => {
    expect(walk.waterAt(at(-6, 53).x, at(-6, 53).z)).toEqual({
      area: 'emberjaw-caldera',
      habitat: 'warm-shore',
    });
    expect(walk.waterAt(at(3, -4).x, at(3, -4).z)).toEqual({
      area: 'emberjaw-caldera',
      habitat: 'throat',
      liquid: 'lava',
    });
    expect(walk.waterAt(at(16, 7).x, at(16, 7).z)).toMatchObject({
      habitat: 'slowfire',
      liquid: 'lava',
    });
    // Under the chain bridge nobody fishes.
    expect(walk.waterAt(at(0, 18.2).x, at(0, 18.2).z)).toBeUndefined();
    const { habitats = [] } = AREAS.find(({ id }) => id === 'emberjaw-caldera') ?? {};
    const lava = habitats.filter(({ liquid }) => liquid);
    expect(lava.map(({ id }) => id)).toEqual(['slowfire', 'throat']);
  });

  it('lets nobody into the lava, on the page or in the room, whichever way they come', () => {
    const molten = mouth.filter(({ x, z }) => walk.inLava(x, z));
    expect(molten.length).toBeGreaterThan(300);
    for (const { x, z } of molten) {
      expect(walk.fits(x, z)).toBe(false);
      expect(walk.fits(x, z, ROOM_SLACK)).toBe(false);
      // Not even with all the slack in the world.
      expect(walk.fits(x, z, 5)).toBe(false);
    }
    // A step from anywhere that can be stood on ends somewhere that can be stood on, and dry.
    for (const from of mouth.filter(({ x, z }) => walk.fits(x, z))) {
      for (let i = 0; i < 8; i++) {
        const way = (i * Math.PI) / 4;
        const to = walk.step(from.x, from.z, from.x + Math.sin(way), from.z + Math.cos(way));
        expect(walk.inLava(to.x, to.z)).toBe(false);
      }
    }
  });

  it('wakes and lands nobody in it', () => {
    const spots = [...SHRINE.wakes, ...BOAT_DOCKS, ...SLEEPER.anvils];
    for (const { x, z } of spots) expect(walk.inLava(x, z)).toBe(false);
    for (const anvil of SLEEPER.anvils) {
      // Somebody can stand in reach of each.
      const near = Array.from({ length: 16 }, (_, i) => ({
        x: anvil.x + Math.sin((i * Math.PI) / 8) * (anvil.reach - 0.2),
        z: anvil.z + Math.cos((i * Math.PI) / 8) * (anvil.reach - 0.2),
      }));
      expect(near.some(({ x, z }) => walk.fits(x, z))).toBe(true);
    }
  });

  it('is cast into from the tongue, the lip and the tip of the nose, but not from the shore', () => {
    const lava = at(3, -4);
    for (const from of [at(3, 2.8), at(0, -13), at(24, 0)]) {
      expect(walk.castReaches(from.x, from.z, lava.x, lava.z)).toBe(true);
    }
    const shore = at(0, 36);
    expect(walk.castReaches(shore.x, shore.z, at(5, 18.4).x, at(5, 18.4).z)).toBe(false);
  });

  it('keeps its two lavas side by side, with no gap between them and none over the tongue', () => {
    const [throat, slowfire] = EMBERJAW_CALDERA.pools;
    const tongue = EMBERJAW_CALDERA.land.tongue ?? [];
    for (const { x, z } of mouth) {
      const [u, v] = [x - place.x, z - place.z];
      const wet = [throat, slowfire].filter((pool) => pool && inside(pool.outline, u, v)).length;
      expect(wet).toBeLessThanOrEqual(1);
      if (wet === 1) expect(inside(tongue, u, v)).toBe(false);
    }
    expect(EMBERJAW_CALDERA.pools.every(({ y }) => y === JAW.lava)).toBe(true);
  });
});

describe('lava', () => {
  it('takes only a rod that was born heat-proof', () => {
    for (const rod of RODS) {
      expect(mayCastInto(rod, 'water')).toBe(true);
      expect(mayCastInto(rod, 'lava')).toBe(rod.heatproof === true);
    }
    expect(RODS.filter(({ heatproof }) => heatproof).map(({ id }) => id)).toContain('pothook-rod');
  });

  it('gives gold with about one fish in five, always the same for the same catch, and water none', () => {
    const { slag } = CONTENT.rules;
    const tries = 20_000;
    let [found, coins] = [0, 0];
    for (let seed = 1; seed <= tries; seed++) {
      const gold = slagOf(CONTENT.rules, 'lava', seed);
      expect(slagOf(CONTENT.rules, 'lava', seed)).toBe(gold);
      expect(slagOf(CONTENT.rules, 'water', seed)).toBe(0);
      if (gold === 0) continue;
      found++;
      coins += gold;
      expect(gold).toBeGreaterThanOrEqual(slag.coins.least);
      expect(gold).toBeLessThanOrEqual(slag.coins.most);
      expect(Number.isInteger(gold)).toBe(true);
    }
    expect(found / tries).toBeCloseTo(slag.chance, 1);
    const usual = (slag.coins.least + slag.coins.most) / 2;
    expect(coins / found).toBeGreaterThan(usual * 0.95);
    expect(coins / found).toBeLessThan(usual * 1.05);
  });
});

describe('the sleeper', () => {
  it('stirs three times a day for an hour of the game, by the clock alone', () => {
    expect(sleeperAt(SLEEPER, 3.9)).toMatchObject({ state: 'sleeps' });
    for (const hour of [4, 12, 20]) {
      expect(sleeperAt(SLEEPER, hour)).toEqual({ state: 'stirs', left: 1, share: 0 });
      expect(sleeperAt(SLEEPER, hour + 0.75)).toEqual({ state: 'stirs', left: 0.25, share: 0.75 });
      expect(sleeperAt(SLEEPER, hour + 1)).toEqual({ state: 'sleeps', left: 7 });
    }
    // Past midnight the next one is still at four.
    expect(sleeperAt(SLEEPER, 23)).toEqual({ state: 'sleeps', left: 5 });
    expect(sleeperAt(SLEEPER, 1)).toEqual({ state: 'sleeps', left: 3 });
  });

  it('can be lulled by one player alone, walking, in well under the time', () => {
    const { tune, anvils, stirs } = SLEEPER;
    let metres = 0;
    for (let i = 1; i < tune.length; i++) {
      const [a, b] = [anvils[tune[i - 1] ?? 0], anvils[tune[i] ?? 0]];
      if (a && b) metres += Math.hypot(a.x - b.x, a.z - b.z);
    }
    const seconds = metres / CONTENT.world.walkSpeed + tune.length;
    expect(seconds).toBeLessThan((stirs * CONTENT.world.dayLengthSeconds) / 24 / 1.5);
  });

  it('reads only a strike on an anvil by its number', () => {
    expect(readAnvilRequest({ type: 'strike', anvil: 2 })).toEqual({ type: 'strike', anvil: 2 });
    for (const bad of [null, 'strike', { type: 'light' }, { type: 'strike', anvil: 0.5 }, {}]) {
      expect(readAnvilRequest(bad)).toBeUndefined();
    }
  });
});
