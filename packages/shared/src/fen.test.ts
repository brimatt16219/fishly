import { SEA, SEA_MAP, SHOPS, TOWNSFOLK } from '@fishly/content';
import { MISTMERE_FEN } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { WalkMap } from './walk.ts';

/** Walking about Mistmere Fen, and what may be reached there while the bell is silent and the gate shut. */
const walk = new WalkMap(SEA_MAP);
const fen = SEA.places.find(({ id }) => id === 'mistmere-fen');
if (!fen) throw new Error('No Fen');
const at = (x: number, z: number) => ({ x: x + fen.x, z: z + fen.z });
const DOCK = at(33.2, 27);

/** Metres of walking from one spot to another, or nothing where there is no way. */
function far(from: { x: number; z: number }, to: { x: number; z: number }): number | undefined {
  const way = walk.route(from, to, 0.35, 90);
  if (!way) return undefined;
  let length = 0;
  let last = from;
  for (const spot of way) {
    length += Math.hypot(spot.x - last.x, spot.z - last.z);
    last = spot;
  }
  return length;
}

describe('Mistmere Fen', () => {
  it('has a way from the dock to everything there is', () => {
    // Where each is, and about how far it is to walk, by the plan.
    const places: Record<string, [x: number, z: number, metres: number]> = {
      'the ringing stage': [16.4, 11.9, 24],
      'the crossing': [19.7, 27.4, 18],
      'the reed hall': [15.6, 45.8, 35],
      'the shrine': [5.6, 1.3, 59],
      'the gate': [-5, -5, 68],
      "the kiln's bench": [25.6, -10.4, 45],
      'the far bank': [49.5, 1.4, 34],
      'the Long Roof': [29.2, 5.2, 24],
      'the dark shrine': [-9.6, 24.6, 54],
      'the outer walk': [-1.4, 48.2, 49],
    };
    for (const [name, [x, z, metres]] of Object.entries(places)) {
      const walked = far(DOCK, at(x, z));
      expect(walked, name).toBeDefined();
      expect(walked ?? 0, name).toBeGreaterThan(metres * 0.7);
      expect(walked ?? 0, name).toBeLessThan(metres * 1.35);
    }
  });

  it('keeps what belongs to the past, and the lair, out of reach', () => {
    const shut: Record<string, [x: number, z: number]> = {
      'the yard': [13.2, -21.4],
      'the supper loft': [25, 3.4],
      'the lair': [-13, -13],
      'the ring': [-24, -12],
    };
    for (const [name, [x, z]] of Object.entries(shut)) {
      const spot = at(x, z);
      expect(walk.fits(spot.x, spot.z), `${name} can be stood on`).toBe(true);
      expect(far(at(16.4, 11.9), spot), name).toBeUndefined();
    }
  });

  it('gives a player room on every way', () => {
    for (const { x, z, turn = 0, model } of MISTMERE_FEN.walkways) {
      if (!/^fen-(walk|knee|wall-path|ridge-walk)/.test(model)) continue;
      const here = at(x, z);
      let room = 0;
      for (let side = -1.3; side <= 1.3; side += 0.05) {
        if (walk.fits(here.x + Math.cos(turn) * side, here.z - Math.sin(turn) * side)) room += 0.05;
      }
      expect(room, `${model} at ${x}, ${z}`).toBeGreaterThan(1.3);
    }
  });

  it('lets a player stand near enough to every person, counter and barrel there', () => {
    const near = ({ x, z }: { x: number; z: number }) => Math.hypot(x - fen.x, z - fen.z) < 80;
    const spots = [
      ...TOWNSFOLK.people.filter(near).map((one) => ({ ...one, name: one.name })),
      ...SHOPS.merchants.filter(near).map((one) => ({ ...one, name: 'fish buyer' })),
      ...SHOPS.baitShops.filter(near).map((one) => ({ ...one, name: 'bait barrel' })),
      ...SHOPS.rodShops.filter(near),
    ];
    expect(spots.length).toBeGreaterThanOrEqual(8);
    for (const { x, z, reach, name } of spots) {
      let best: { x: number; z: number } | undefined;
      for (let i = 0; i < 48 && !best; i++) {
        const angle = (i * Math.PI) / 24;
        for (let away = reach - 0.3; away > 0; away -= 0.3) {
          const spot = { x: x + Math.sin(angle) * away, z: z + Math.cos(angle) * away };
          if (walk.fits(spot.x, spot.z) && far(DOCK, spot) !== undefined) best = spot;
        }
      }
      expect(best, name).toBeDefined();
    }
  });
});
