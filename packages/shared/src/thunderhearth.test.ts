import { AREAS, SEA_MAP, THUNDERHEARTH_RULES } from '@fishly/content';
import { FLINT_SPOTS, onThunderhearth } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import {
  chargedLuck,
  chargedWater,
  greatRodAt,
  isWholeTune,
  type Rung,
  readThunderhearthRequest,
  ringingAt,
  ringNext,
  tongsHold,
} from './thunderhearth.ts';
import { WalkMap } from './walk.ts';

const { rod, tune, tongs, area } = THUNDERHEARTH_RULES;
const walk = new WalkMap(SEA_MAP);
const LANDING = onThunderhearth(-5, 82);
/** Whether somebody can come so near a spot, on foot from the landing. */
const canStandBy = ({ x, z }: { x: number; z: number }, reach: number): boolean =>
  Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2).some((turn) =>
    [0.95, 0.8, 0.6].some((share) => {
      const spot = { x: x + Math.sin(turn) * reach * share, z: z + Math.cos(turn) * reach * share };
      return walk.fits(spot.x, spot.z) && walk.route(LANDING, spot, 0.5, 420) !== undefined;
    }),
  );

describe('the great rod', () => {
  it('lies still, rises, is struck, cools, and lies still again', () => {
    expect(greatRodAt(rod, undefined, 500)).toEqual({ phase: 'still', left: 0 });
    expect(greatRodAt(rod, 500, 500)).toEqual({ phase: 'rises', left: rod.strikes });
    expect(greatRodAt(rod, 500, 500 + rod.strikes)).toEqual({ phase: 'charged', left: rod.lasts });
    const over = 500 + rod.strikes + rod.lasts;
    expect(greatRodAt(rod, 500, over)).toEqual({ phase: 'rests', left: rod.rests });
    expect(greatRodAt(rod, 500, over + rod.rests)).toEqual({ phase: 'still', left: 0 });
  });

  it('charges the water under it and the hearth of the old fire, and no other', () => {
    for (const [still, struck] of Object.entries(rod.charges)) {
      expect(chargedWater(THUNDERHEARTH_RULES, { area, habitat: still }).habitat).toBe(struck);
      expect(chargedLuck(THUNDERHEARTH_RULES, { area, habitat: still })).toBe(1);
      expect(chargedLuck(THUNDERHEARTH_RULES, { area, habitat: struck })).toBe(rod.luck);
      // The book has a name for it.
      const habitats = AREAS.find(({ id }) => id === area)?.habitats ?? [];
      expect(habitats.some(({ id }) => id === struck)).toBe(true);
      const elsewhere = { area: 'lanternquay', habitat: still };
      expect(chargedWater(THUNDERHEARTH_RULES, elsewhere)).toBe(elsewhere);
    }
    expect(rod.luck).toBeLessThanOrEqual(2);
  });
});

describe('the tune in the trees', () => {
  const ring = (trees: readonly number[], apart = 1): Rung | undefined =>
    trees.reduce<Rung | undefined>(
      (rung, tree, i) => ringNext(tune, rung, tree, 100 + i * apart),
      undefined,
    );

  it('is whole when it is rung to the end, and only then', () => {
    expect(isWholeTune(tune, ring(tune.tune) as Rung)).toBe(true);
    expect(isWholeTune(tune, ring(tune.tune.slice(0, -1)) as Rung)).toBe(false);
  });

  it('begins again after a wrong one, which may be the first of the next try', () => {
    const [first = 0, second = 0] = tune.tune;
    expect(ring([first, second, first])?.count).toBe(1);
    const wrong = [0, 1, 2, 3, 4, 5, 6].find((tree) => tree !== first && tree !== tune.tune[2]);
    expect(ring([first, second, wrong ?? 1])?.count).toBe(0);
    expect(ring([first, second, first, ...tune.tune.slice(1)])?.count).toBe(tune.tune.length);
  });

  it('is forgotten after a long pause', () => {
    expect(ring(tune.tune, tune.forgets + 1)?.count).toBeLessThanOrEqual(1);
  });

  it('knows which tree one stands by', () => {
    tune.trees.forEach((tree, i) => {
      expect(ringingAt(tune, { x: tree.x + 1, z: tree.z })).toBe(i);
    });
    expect(ringingAt(tune, THUNDERHEARTH_RULES.middle)).toBeUndefined();
  });
});

describe('where one stands for it', () => {
  it('is dry ground beside the great rod, the hearth, each of the seven trees and the splash', () => {
    expect(canStandBy(rod.mast, rod.mast.reach)).toBe(true);
    expect(canStandBy(tongs.counter, tongs.counter.reach)).toBe(true);
    for (const tree of tune.trees) expect(canStandBy(tree, tune.reach)).toBe(true);
    const { x, z } = FLINT_SPOTS.splash;
    expect(canStandBy(onThunderhearth(x, z + 4.6), 2.2)).toBe(true);
  });
});

describe('the tongs', () => {
  it('hold a line over the lava of this island, struck or not, and over no other', () => {
    expect(tongs.over.every((habitat) => tongsHold(THUNDERHEARTH_RULES, { area, habitat }))).toBe(
      true,
    );
    expect(tongsHold(THUNDERHEARTH_RULES, { area, habitat: 'struck-cove' })).toBe(false);
    expect(tongsHold(THUNDERHEARTH_RULES, { area: 'swelter', habitat: 'old-fire' })).toBe(false);
  });
});

describe('what a page may ask', () => {
  it('is one of three things, and nothing that comes with them', () => {
    expect(readThunderhearthRequest({ type: 'ring', tree: 4 })).toEqual({ type: 'ring' });
    for (const nonsense of [undefined, null, 'raise', {}, { type: 'charge' }]) {
      expect(readThunderhearthRequest(nonsense)).toBeUndefined();
    }
  });
});
