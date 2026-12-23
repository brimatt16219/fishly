import { FISH, ORCHARD, TOWNSFOLK } from '@fishly/content';
import {
  ORCHARD_TREES,
  SEA_MAP,
  STREAM_COURSE,
  WINDFALL_ORCHARD,
} from '@fishly/content/lanternquay';
import { CONTENT, GRAFTED } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import { bearsAgain, floats, fruitAt, fruitOf, treeAt } from './orchard.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
/** Where a boat lets somebody step ashore: the end of a place's dock. */
const ashore = ({ sea, dock }: typeof WINDFALL_ORCHARD) => ({
  x: sea.x + dock.x,
  z: sea.z + dock.z,
});

describe('Windfall Orchard', () => {
  const { sea } = WINDFALL_ORCHARD;
  const from = ashore(WINDFALL_ORCHARD);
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
        beside.some((spot) => walk.route(from, spot)),
        tree.id,
      ).toBe(true);
    }
    for (const person of TOWNSFOLK.people.filter(({ id }) => id === 'damaris' || id === 'tib')) {
      const turn = (person.turn * Math.PI) / 180;
      const before = { x: person.x + Math.sin(turn) * 1.2, z: person.z + Math.cos(turn) * 1.2 };
      expect(walk.route(from, before), person.id).toBeDefined();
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
      expect(walk.route(from, { x: sea.x + x, z: sea.z + z }, 0.5)).toBeUndefined();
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
