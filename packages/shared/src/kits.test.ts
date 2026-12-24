import './proving.ts';

import { SEA, SEA_MAP } from '@fishly/content';
import { ISLETS, KIT_BLOCKING, kitDoor, kitShip } from '@fishly/content/lanternquay';
import { CONTENT, validate } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { WalkMap } from './walk.ts';

/** The kits of models, tried on the kit ground, which only tests and a developer's own game have. */
const place = SEA.places.find(({ id }) => id === 'kit-ground');
if (!place) throw new Error('No kit ground');
const walk = new WalkMap(SEA_MAP);
const at = (x: number, z: number) => ({ x: place.x + x, z: place.z + z });
const fits = (x: number, z: number): boolean => walk.fits(at(x, z).x, at(x, z).z);
const goes = (from: [number, number], to: [number, number], far = 60) =>
  walk.route(at(...from), at(...to), 0.4, far);

describe('the kit ground', () => {
  it('keeps the rules of the game data', () => {
    expect(validate(CONTENT)).toEqual([]);
    expect(ISLETS.filter(({ part }) => part?.of === place.id)).toHaveLength(5);
  });

  it('is walked from the dock through every climate, up the old steps and along the street', () => {
    expect(goes([-4, 20], [-4, 0])).toBeDefined();
    expect(goes([-4, 0], [-40, 0])).toBeDefined();
    expect(goes([-40, 0], [-82, -2.5], 80)).toBeDefined();
    // Up to the temple and through its door.
    expect(goes([-82, -2.5], [-82, -8])).toBeDefined();
    expect(goes([-82, -11.6], [-82, -13.4], 6)).toBeDefined();
    expect(goes([-4, 0], [40, 0], 80)).toBeDefined();
    // Up the ramp and from ship to ship.
    expect(goes([40, 0], [66.6, 0], 60)).toBeDefined();
    expect(goes([66.6, 0], [93.6, 0.4], 60)).toBeDefined();
  });

  it('goes up the stair of a ship to the deck at her stern, and not through her cabin', () => {
    // The stair is on the +x side, its foot on the main deck.
    const up = goes([66.6, -4], [65, -10.4], 30);
    expect(up).toBeDefined();
    expect(Math.max(...(up ?? []).map(({ x }) => x - place.x))).toBeGreaterThan(68);
    expect(fits(66.6, -8.1)).toBe(false);
  });

  it('stops players at trunks and hulls, and not at ferns', () => {
    // The great tree on the raised ground, and beside it, under its leaves.
    expect(fits(-90.4, -10.6)).toBe(false);
    expect(fits(-90.4, -9)).toBe(true);
    // A fern as large as a cart.
    expect(fits(-87.6, 13)).toBe(true);
    // Over the rail of a ship, and between two of them.
    expect(fits(66.6 + 3.45, 5)).toBe(false);
    expect(fits(71.1, 6)).toBe(false);
    // In the rooms of a sawn stern.
    expect(fits(75.6, 0.5 + 8 + 3)).toBe(false);
  });
});

describe('what goes with the kits', () => {
  it('blocks by what each model says of itself', () => {
    for (const name of ['steam-tree', 'ruin-wall', 'stall-awning', 'hull-ribs']) {
      expect(KIT_BLOCKING[name]).toBe(1);
    }
    for (const name of ['steam-fern', 'bit-teapot', 'ruin-paving', 'rig-rope', 'hull-house']) {
      expect(KIT_BLOCKING[name]).toBeUndefined();
    }
  });

  it('turns a ship with her walls, and all that is aboard', () => {
    const thirds = [['hull-stern'], ['hull-mid', 1], ['hull-bow']] as const;
    const straight = kitShip({ x: 0, z: 0, thirds });
    expect(straight.walkways.map(([, x, , z]) => [x, z])).toEqual([
      [0, -8],
      [0, 0],
      [0, 8],
    ]);
    const turned = kitShip({ x: 10, z: 5, turn: 90, thirds });
    expect(turned.walkways[2]?.slice(0, 5)).toEqual(['hull-bow', 18, 0, 5, 90]);
    expect(turned.aboard([['bit-duck', 1, 2.4, 6]])[0]?.slice(0, 5)).toEqual([
      'bit-duck',
      16,
      2.4,
      4,
      90,
    ]);
    // Her rails lie as far from her middle line as before.
    const far = Math.max(...turned.walls.flat().map(([, z]) => Math.abs(z - 5)));
    expect(far).toBeCloseTo(3.3, 2);
  });

  it('makes a door of two jambs and what lies on them, whichever way it is turned', () => {
    const [left, right, top] = kitDoor(4, 1, 6, { turn: 90 });
    expect([left?.[3], right?.[3]]).toEqual([7.5, 4.5]);
    expect(top?.slice(0, 4)).toEqual(['ruin-lintel', 4, 4.5, 6]);
  });
});
