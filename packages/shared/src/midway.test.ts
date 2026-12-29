import { FISH, MOTHS, ORCHARD, placeNamed, SEA, TOWNSFOLK, WINCHES } from '@fishly/content';
import {
  LONG_LEGS,
  MOTHWICK_POOLS,
  ORCHARD_TREES,
  SEA_MAP,
  STREAM_COURSE,
} from '@fishly/content/lanternquay';
import { CONTENT, GRAFTED, MOTH_ODDS } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { castDistance, castRulesWith } from './cast.ts';
import { catchTable } from './catch.ts';
import { trapFish } from './haul.ts';
import { mothAt, mothKind, netTakes } from './moths.ts';
import { bearsAgain, floats, fruitAt, fruitOf, treeAt } from './orchard.ts';
import { questAfter } from './quests.ts';
import { readTrapRequest } from './trapMessages.ts';
import { WalkMap } from './walk.ts';
import { freeHooks, hookOf, winchAt, winchOf } from './winches.ts';

const walk = new WalkMap(SEA_MAP);
/** Where a boat lets somebody step ashore: the end of a place's dock. */
const ashore = ({ sea, dock }: typeof LONG_LEGS) => ({
  x: sea.x + dock.x,
  z: sea.z + dock.z,
});

/** The orchard and the birches lie on Owlight since it was built: the end of its long jetty. */
const owlight = { x: 321, z: 195 };
const districtAt = (id: string) => {
  const place = placeNamed(SEA, id);
  if (!place) throw new Error(`No place ${id}`);
  return place;
};

describe('Windfall Orchard', () => {
  const sea = districtAt('windfall-orchard');
  const from = owlight;
  const bare = {
    area: 'midway-isles',
    habitat: 'windfall-stream',
    time: 'day',
    weather: 'clear',
    season: 'summer',
    rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 100 },
  } as const;

  it('can be walked all over: to every tree, both ends of the stream and its people', () => {
    for (const tree of ORCHARD.trees) {
      const beside = [0, 1, 2, 3, 4, 5, 6, 7]
        .map((k) => ({
          x: tree.x + Math.cos((k * Math.PI) / 4) * 1.4,
          z: tree.z + Math.sin((k * Math.PI) / 4) * 1.4,
        }))
        .filter(({ x, z }) => walk.fits(x, z));
      expect(
        beside.some((spot) => walk.route(from, spot, 0.5, 200)),
        tree.id,
      ).toBe(true);
    }
    for (const person of TOWNSFOLK.people.filter(({ id }) => id === 'damaris' || id === 'tib')) {
      const turn = (person.turn * Math.PI) / 180;
      const before = { x: person.x + Math.sin(turn) * 1.2, z: person.z + Math.cos(turn) * 1.2 };
      expect(walk.route(from, before, 0.5, 200), person.id).toBeDefined();
    }
  });

  it('nobody walks into the stream, and all of it is fished but under the bridges', () => {
    for (const [x, z] of STREAM_COURSE.slice(1, -1)) {
      const at = [sea.x + x, sea.z + z] as const;
      if (walk.onWalkway(...at)) continue;
      expect(walk.waterAt(...at)).toEqual({ area: 'midway-isles', habitat: 'windfall-stream' });
    }
    for (const k of [6, 24, 40]) {
      const [x, z] = STREAM_COURSE[k] ?? [0, 0];
      expect(walk.route(from, { x: sea.x + x, z: sea.z + z }, 0.5, 200)).toBeUndefined();
    }
  });

  it('drops every tree’s fruit in water that a cast from the bank reaches', () => {
    for (const [i, tree] of ORCHARD.trees.entries()) {
      expect(walk.waterAt(tree.drop.x, tree.drop.z)?.habitat, tree.id).toBe('windfall-stream');
      const away = Math.hypot(tree.drop.x - tree.x, tree.drop.z - tree.z);
      expect(away).toBeLessThan(CONTENT.cast.distance.most);
      expect(ORCHARD_TREES[i]?.id).toBe(tree.id);
    }
    // Two trees never drop on one another's fruit.
    for (const a of ORCHARD.trees) {
      for (const b of ORCHARD.trees) {
        if (a === b) continue;
        expect(Math.hypot(a.drop.x - b.drop.x, a.drop.z - b.drop.z)).toBeGreaterThan(
          ORCHARD.radius,
        );
      }
    }
  });

  it('gives a tree a rest, and the fruit a minute', () => {
    expect(floats(ORCHARD, 0)).toBe(true);
    expect(floats(ORCHARD, ORCHARD.lasts)).toBe(false);
    expect(bearsAgain(ORCHARD, ORCHARD.lasts + 1)).toBe(false);
    expect(bearsAgain(ORCHARD, ORCHARD.bears)).toBe(true);
    const [tree] = ORCHARD.trees;
    if (!tree) throw new Error('no trees');
    expect(treeAt(ORCHARD, tree.x + 1, tree.z)?.id).toBe(tree.id);
    expect(treeAt(ORCHARD, tree.x + 6, tree.z)).toBeUndefined();
    const fall = { tree: tree.id, fruit: 'apple', ago: 5 } as const;
    expect(fruitAt(ORCHARD, [fall], tree.drop.x + 2, tree.drop.z)).toBe('apple');
    expect(fruitAt(ORCHARD, [fall], tree.drop.x + 3, tree.drop.z)).toBeUndefined();
    expect(fruitAt(ORCHARD, [{ ...fall, ago: 61 }], tree.drop.x, tree.drop.z)).toBeUndefined();
  });

  it('gives gold from the old tree by the seventh shake at the latest', () => {
    const old = { bears: 'grafted' } as const;
    for (let seed = 0; seed < 50; seed++) {
      expect(fruitOf(old, GRAFTED, GRAFTED.goldenBy - 1, seed)).toBe('golden');
    }
    const seen = new Set(Array.from({ length: 200 }, (_, seed) => fruitOf(old, GRAFTED, 0, seed)));
    expect([...seen].sort()).toEqual(['apple', 'golden', 'pear', 'plum']);
    expect(fruitOf({ bears: 'pear' }, GRAFTED, 99, 1)).toBe('pear');
  });

  it('lets fruit decide what comes up', () => {
    const under = (fruit?: 'apple' | 'pear' | 'plum' | 'golden') =>
      catchTable(CONTENT, { ...bare, ...(fruit && { fruit }) }).map(({ fish }) => fish.id);
    expect(under()).toEqual(['stalkling', 'leafturn']);
    expect(under('apple')).toEqual([
      'stalkling',
      'leafturn',
      'russet-rudd',
      'coreling',
      'the-unpicked',
    ]);
    expect(under('pear')).toContain('waspwaist');
    expect(under('pear')).not.toContain('russet-rudd');
    expect(under('plum')).toContain('stonedrop');
    const page = CONTENT.fish.filter(({ id }) =>
      CONTENT.secrets[id]?.habitats.includes('windfall-stream'),
    );
    expect(under('golden').sort()).toEqual(page.map(({ id }) => id).sort());
    expect(FISH.length).toBeGreaterThan(80);
  });
});

describe('Long Legs', () => {
  const { sea } = LONG_LEGS;
  const from = ashore(LONG_LEGS);
  const at = (x: number, z: number) => ({ x: sea.x + x, z: sea.z + z });

  it('is walked all over, and round by both flights of stairs', () => {
    for (const [x, z] of [
      [-6, 13],
      [-10.8, 6.4],
      [-14, 6],
      [10, 6.4],
      [14, 5.6],
      [-5, -1],
      [0, -7],
      [15, -11],
      [14.1, -3],
    ] as const) {
      expect(walk.route(from, at(x, z)), `${x}, ${z}`).toBeDefined();
    }
    // The long flight by itself: from the lookout down to the yard without the floor.
    const down = walk.route(at(14.1, -8.5), at(14.1, 2)) ?? [];
    expect(down.every(({ x }) => Math.abs(x - sea.x - 14.1) < 1.5)).toBe(true);
  });

  it('has a hole in its floor that is fished and not fallen into', () => {
    const hole = at(-3.5, 9.9);
    expect(walk.waterAt(hole.x, hole.z)).toEqual({
      area: 'midway-isles',
      habitat: 'under-the-legs',
    });
    expect(walk.fits(hole.x, hole.z)).toBe(false);
    expect(walk.fits(at(-3.5, 12.4).x, at(-3.5, 12.4).z)).toBe(true);
  });

  it('has four winches one can stand at, each with its rope in open water', () => {
    expect(WINCHES.winches).toHaveLength(4);
    for (const winch of WINCHES.winches) {
      expect(walk.waterAt(winch.rope.x, winch.rope.z)?.habitat, winch.id).toBe('under-the-legs');
      const spots = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({
        x: winch.x + Math.cos((k * Math.PI) / 4) * 1.7,
        z: winch.z + Math.sin((k * Math.PI) / 4) * 1.7,
      }));
      const stands = spots.filter(({ x, z }) => walk.fits(x, z));
      expect(
        stands.some((spot) => walk.route(from, spot)),
        winch.id,
      ).toBe(true);
      expect(winchAt(WINCHES, winch.x + 1, winch.z)?.id).toBe(winch.id);
      expect(winchOf(WINCHES, winch.rope)?.id).toBe(winch.id);
    }
    expect(winchOf(WINCHES, { x: 0, z: 0 })).toBeUndefined();
  });

  it('hangs one trap to a hook, each in a water of its own', () => {
    const [winch] = WINCHES.winches;
    if (!winch) throw new Error('No winch');
    const hung = (hook: 0 | 1 | 2) => ({
      ...winch.rope,
      habitat: WINCHES.hooks[hook]?.habitat ?? '',
    });
    expect(freeHooks(WINCHES, winch, [])).toEqual([0, 1, 2]);
    expect(freeHooks(WINCHES, winch, [hung(1), { x: 0, z: 0, habitat: 'long-rope' }])).toEqual([
      0, 2,
    ]);
    expect([0, 1, 2].map((hook) => hookOf(WINCHES, hung(hook as 0 | 1 | 2)))).toEqual([0, 1, 2]);
    expect(readTrapRequest({ type: 'set', kindId: 'wicker-pot', hook: 2 })).toEqual({
      type: 'set',
      kindId: 'wicker-pot',
      hook: 2,
    });
    expect(readTrapRequest({ type: 'set', kindId: 'wicker-pot', hook: 3 })).toBeUndefined();
  });

  it('brings up from the deeper hooks only what lives there, and the heavy only in a strong trap', () => {
    const caught = (hook: number, kindId: string) => {
      const kind = CONTENT.traps.kinds.find(({ id }) => id === kindId);
      const water = WINCHES.hooks[hook];
      if (!kind || !water) throw new Error('Nothing to hang');
      return new Set(
        Array.from({ length: 900 }, (_, number) => {
          const trap = { seed: 11, area: water.area, habitat: water.habitat, kind };
          return trapFish(CONTENT, CONTENT.traps, trap, number, { season: 'winter' })?.fishId;
        }),
      );
    };
    const living = (habitat: string) =>
      FISH.filter(({ id }) => CONTENT.secrets[id]?.habitats.includes(habitat)).map(({ id }) => id);
    expect([...caught(1, 'wicker-pot')].sort()).toEqual(living('half-rope').sort());
    expect(caught(2, 'wicker-pot').has('nightcap-octopus')).toBe(false);
    expect([...caught(2, 'slatted-pot')].sort()).toEqual(living('long-rope').sort());
  });

  it('sells a rod that throws half as far again, and no other does', () => {
    const [plain, long] = ['quayside-rod', 'derrick-rod'].map((id) =>
      castRulesWith(
        CONTENT.cast,
        CONTENT.rods.find((rod) => rod.id === id),
      ),
    );
    if (!plain || !long) throw new Error('No rods');
    expect(castDistance(1, plain)).toBe(CONTENT.cast.distance.most);
    expect(castDistance(1, long)).toBe(CONTENT.cast.distance.most * 1.5);
    expect(castDistance(0, long)).toBe(CONTENT.cast.distance.least);
    expect(CONTENT.rods.filter(({ gives }) => gives?.cast)).toHaveLength(1);
  });
});

describe('Mothwick Wood', () => {
  const sea = districtAt('mothwick-wood');
  const from = owlight;
  const at = (x: number, z: number) => ({ x: sea.x + x, z: sea.z + z });

  it('is walked to every lamp, the keeper, the dark lamp and round both pools', () => {
    for (const [i, lamp] of MOTHS.lamps.entries()) {
      const spots = [0, 1, 2, 3, 4, 5].map((k) => ({
        x: lamp.x + Math.cos(k) * 1.1,
        z: lamp.z + Math.sin(k) * 1.1,
      }));
      expect(
        spots.some((spot) => walk.fits(spot.x, spot.z) && walk.route(from, spot, 0.5, 200)),
        `${i}`,
      ).toBe(true);
    }
    for (const [x, z] of [
      [-6.2, -7.4],
      [18.6, -10.4],
      [0, 5.2],
      [0, -7.4],
      [-8.4, -1],
      [13, -5],
    ] as const) {
      expect(walk.route(from, at(x, z), 0.5, 200), `${x}, ${z}`).toBeDefined();
    }
  });

  it('has two pools that are fished from their banks and not walked into', () => {
    for (const [name, pool] of Object.entries(MOTHWICK_POOLS)) {
      const [x, z] = [0, 1].map(
        (k) => pool.reduce((sum, spot) => sum + (spot[k] ?? 0), 0) / pool.length,
      );
      const middle = at(x ?? 0, z ?? 0);
      expect(walk.waterAt(middle.x, middle.z), name).toEqual({
        area: 'midway-isles',
        habitat: 'lamplit-pools',
      });
      expect(walk.route(from, middle, 0.5, 200), name).toBeUndefined();
    }
  });

  it('flies a moth the same way for everybody, without a jump and never far from the lamps', () => {
    for (let seed = 1; seed <= 25; seed++) {
      let before = mothAt(MOTHS, { seed }, 0);
      let fastest = 0;
      for (let t = 0.05; t < MOTHS.stays; t += 0.05) {
        const now = mothAt(MOTHS, { seed }, t);
        fastest = Math.max(fastest, Math.hypot(now.x - before.x, now.z - before.z) / 0.05);
        if (t > 3) {
          const off = Math.min(
            ...MOTHS.lamps.map((lamp) => Math.hypot(lamp.x - now.x, lamp.z - now.z)),
          );
          expect(off).toBeLessThan(9);
        }
        before = now;
      }
      expect(fastest).toBeLessThan(9);
      expect(mothAt(MOTHS, { seed }, 77.7)).toEqual(mothAt(MOTHS, { seed }, 77.7));
    }
    // Startled, it goes from where it was.
    const here = { x: sea.x + 3, z: sea.z + 12 };
    const off = mothAt(MOTHS, { seed: 5, from: here }, 0);
    expect(Math.hypot(off.x - here.x, off.z - here.z)).toBeLessThan(0.01);
  });

  it('lets somebody who waits by a lamp reach a moth, but not all the time', () => {
    let near = 0;
    let steps = 0;
    for (let seed = 1; seed <= 60; seed++) {
      for (let t = 5; t < 60; t += 0.5) {
        const moth = mothAt(MOTHS, { seed }, t);
        const lamp = MOTHS.lamps.reduce((a, b) =>
          Math.hypot(a.x - moth.x, a.z - moth.z) < Math.hypot(b.x - moth.x, b.z - moth.z) ? a : b,
        );
        // Two steps from the lamp it is at, facing it.
        const stand = { x: lamp.x, z: lamp.z + 2, facing: Math.PI };
        steps++;
        if (netTakes(MOTHS, stand, moth)) near++;
      }
    }
    expect(near / steps).toBeGreaterThan(0.25);
    expect(near / steps).toBeLessThan(0.7);
  });

  it('takes into the net what is before the player and near enough', () => {
    const me = { x: 0, z: 0, facing: 0 };
    expect(netTakes(MOTHS, me, { x: 0, z: 1.8 })).toBe(true);
    expect(netTakes(MOTHS, me, { x: 0, z: 2.6 })).toBe(false);
    expect(netTakes(MOTHS, me, { x: 0, z: -1.5 })).toBe(false);
    expect(netTakes(MOTHS, me, { x: 0, z: -0.4 })).toBe(true);
    expect(netTakes(MOTHS, me, { x: 0, z: 2.3 }, 0.3)).toBe(true);
  });

  it('has the rare colours only when it is dark', () => {
    const kinds = (time: 'day' | 'night') =>
      new Set(Array.from({ length: 400 }, (_, seed) => mothKind(MOTH_ODDS.shares[time], seed)));
    expect([...kinds('day')].sort()).toEqual(['candle', 'paper']);
    expect(kinds('night').size).toBe(5);
    expect(MOTH_ODDS.about.night).toBeGreaterThan(MOTH_ODDS.about.day);
  });

  it('makes each moth the favourite of a fish, so that it bites twice as often', () => {
    const favourites = new Set<string>();
    for (const { bait } of MOTHS.kinds) {
      const conditions = {
        area: 'midway-isles',
        habitat: 'lamplit-pools',
        time: 'night',
        weather: 'clear',
        season: 'spring',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 900 },
      } as const;
      const plain = catchTable(CONTENT, conditions);
      const drawn = catchTable(CONTENT, { ...conditions, bait });
      const most = plain
        .map(({ fish, chance }, i) => ({ fish, times: (drawn[i]?.chance ?? 0) / chance }))
        .sort((a, b) => b.times - a.times)
        .filter(({ fish }) => !['legendary', 'mythic'].includes(fish.rarity))[0];
      expect(most?.times, bait).toBeGreaterThan(1.5);
      favourites.add(most?.fish.id ?? '');
    }
    expect(favourites.size).toBe(5);
  });

  it('counts moths for the quest that lends the net, more than one in a swing', () => {
    const quest = CONTENT.quests.find(({ id }) => id === MOTHS.quest);
    if (!quest) throw new Error('No quest lends the net');
    const record = { quest: quest.id, step: 0, count: 0, found: [], done: false };
    const once = questAfter(quest, record, { type: 'netted', count: 2 }, CONTENT);
    expect(once).toMatchObject({ step: 0, count: 2 });
    if (!once) throw new Error('It did not count');
    expect(questAfter(quest, once, { type: 'netted', count: 1 }, CONTENT)).toMatchObject({
      step: 1,
    });
  });
});
