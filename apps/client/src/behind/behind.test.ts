import { describe, expect, it } from 'vitest';
import type { Placement } from '../models/ModelLibrary';
import { housesOf } from './group';
import { bodyOf, chosen, covered, mayCover, Patience, type Sight, shareOf } from './hidden';

/** The camera as it looks north at the slope of the game, from the south and above. */
const PITCH = (32 * Math.PI) / 180;
const SIGHT: Sight = {
  right: [1, 0, 0],
  up: [0, Math.cos(PITCH), -Math.sin(PITCH)],
  towards: [0, Math.sin(PITCH), Math.cos(PITCH)],
};

/** An upright wall across the view, `z` metres to the south, from `from` to `to`, so high. */
const wall = (z: number, from: number, to: number, high: number) => ({
  corners: [from, 0, z, to, 0, z, to, high, z, from, high, z],
  index: [0, 1, 2, 0, 2, 3],
});
const share = (feet: [number, number, number], one: ReturnType<typeof wall>): number =>
  shareOf(covered(bodyOf(feet, SIGHT), SIGHT, one.corners, one.index));

describe('who is hidden', () => {
  it('is somebody close behind a house, and nobody before it or far behind it', () => {
    const house = wall(0, -4, 4, 6);
    expect(share([0, 0, -2], house)).toBe(1);
    expect(share([0, 0, 2], house)).toBe(0);
    // The line of sight clears a roof of six metres from ten metres behind it.
    expect(share([0, 0, -10], house)).toBe(0);
  });

  it('is counted by how much of them is covered, at a corner and behind a low wall', () => {
    const corner = share([4, 0, -2], wall(0, -4, 4, 6));
    expect(corner).toBeGreaterThan(0.3);
    expect(corner).toBeLessThan(0.8);
    expect(share([0, 0, -0.6], wall(0, -4, 4, 1.1))).toBeLessThan(0.66);
  });

  it('is not asked of a house that is beside them or behind them', () => {
    const body = bodyOf([0, 0, 0], SIGHT);
    expect(mayCover(body, SIGHT, [-4, 0, 1], [4, 6, 5])).toBe(true);
    expect(mayCover(body, SIGHT, [2, 0, 1], [8, 6, 5])).toBe(false);
    expect(mayCover(body, SIGHT, [-4, 0, -6], [4, 1, -2])).toBe(false);
  });

  it('begins after a moment, ends after a longer one, and does not flicker between', () => {
    const patience = new Patience();
    expect(patience.update(0.08, 1)).toBe(false);
    expect(patience.update(0.08, 1)).toBe(true);
    // A gap between two houses, half seen and then for a moment wholly.
    expect(patience.update(0.08, 0.5)).toBe(true);
    for (let i = 0; i < 4; i++) expect(patience.update(0.08, 0)).toBe(true);
    expect(patience.update(0.08, 1)).toBe(true);
    for (let i = 0; i < 5; i++) patience.update(0.08, 0);
    expect(patience.isHidden).toBe(false);
    // Half covered is not hidden for as long as one likes.
    for (let i = 0; i < 9; i++) expect(patience.update(0.08, 0.5)).toBe(false);
  });
});

describe('what is seen through', () => {
  const one = (
    what: string,
    player: number,
    more: { bobber?: number; tree?: true; is?: true } = {},
  ) => ({
    what,
    counts: !more.tree,
    isThrough: more.is === true,
    shares: [player, more.bobber ?? 0],
  });

  it('is the two houses that hide the most, whatever their order', () => {
    expect(chosen([one('a', 0.4), one('b', 1), one('c', 0.7)])).toEqual(['b', 'c']);
    expect(chosen([])).toEqual([]);
  });

  it('is no house that hides nearly nothing, until it does and until it no longer does', () => {
    expect(chosen([one('a', 1), one('b', 0.15)])).toEqual(['a']);
    expect(chosen([one('a', 1), one('b', 0.15, { is: true })])).toEqual(['a', 'b']);
    expect(chosen([one('a', 1), one('b', 0.05, { is: true })])).toEqual(['a']);
  });

  it('stays as it is while another hides only a little more', () => {
    const was = [one('a', 0.6, { is: true }), one('b', 0.6, { is: true })];
    expect(chosen([...was, one('c', 0.8)])).toEqual(['a', 'b']);
    expect(chosen([...was, one('c', 1)])).toContain('c');
    expect(chosen([...was, one('c', 1)])).toHaveLength(2);
  });

  it('is every tree as well, beside the two houses', () => {
    const trees = [one('oak', 0.5, { tree: true }), one('elm', 0.9, { tree: true })];
    expect(chosen([...trees, one('a', 1), one('b', 1), one('c', 0.9)])).toEqual([
      'oak',
      'elm',
      'a',
      'b',
    ]);
  });

  it('finds the bobber too, in what places are left or in the last one', () => {
    expect(chosen([one('a', 1), one('b', 0, { bobber: 1 })])).toEqual(['a', 'b']);
    expect(chosen([one('a', 1), one('b', 0.8), one('c', 0, { bobber: 1 })])).toEqual(['a', 'c']);
    // One house hides both of them already.
    expect(chosen([one('a', 1, { bobber: 1 }), one('b', 0.8), one('c', 0, { bobber: 1 })])).toEqual(
      ['a', 'b'],
    );
  });
});

describe('what is one house', () => {
  const SHAPES = {
    house: { min: [-3, 0, -2], max: [3, 6, 2], onWall: false },
    tree: { min: [-2, 0, -2], max: [2, 6, 2], onWall: false },
    column: { min: [-0.5, 0, -0.5], max: [0.5, 6, 0.5], onWall: false },
    hedge: { min: [-1.8, 0, -0.4], max: [1.8, 1.2, 0.4], onWall: false },
    roof: { min: [-1, 0, -1], max: [1, 2, 1], onWall: false },
    front: { min: [-1, 0, 0], max: [1, 3, 0.4], onWall: true },
    tub: { min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5], onWall: false },
  } as const;
  const at = (model: keyof typeof SHAPES, x: number, y: number, z: number): Placement => ({
    model,
    x,
    y,
    z,
  });
  const group = (things: Placement[]) =>
    housesOf(things, ({ model }) => {
      const { min, max, onWall } = SHAPES[model as keyof typeof SHAPES];
      return { min: [...min], max: [...max], onWall, isTree: model === 'tree' };
    });

  it('has its roof and its front with it, and not its neighbour or a tub at its door', () => {
    const house = at('house', 0, 0, 0);
    const roof = at('roof', 1, 6, 0);
    const front = at('front', 0, 0, 2);
    const next = at('house', 5.8, 0, 0);
    const tub = at('tub', 2, 0, 2.6);
    const houses = group([tub, roof, front, house, next]);
    expect(houses).toHaveLength(2);
    expect(houses.find(({ things }) => things.includes(house))?.things).toEqual(
      expect.arrayContaining([house, roof, front]),
    );
    expect(houses.flatMap(({ things }) => things)).not.toContain(tub);
  });

  it('is no tree and no column, which are seen through without being counted, and never a low hedge', () => {
    const counts = (model: keyof typeof SHAPES) =>
      group([at(model, 0, 0, 0)]).map((one) => one.counts);
    expect(counts('house')).toEqual([true]);
    expect(counts('tree')).toEqual([false]);
    expect(counts('column')).toEqual([false]);
    expect(counts('hedge')).toEqual([]);
  });
});
