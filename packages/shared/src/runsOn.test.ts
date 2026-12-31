import { CAST_RULES, LONGWHILE_RULES, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { castLanding } from './cast.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
/** Spots at the edge of the Cloudbrink of Highlorn, and the way from each out over the cloud. */
const WEST = -Math.PI / 2;
const EDGE = [
  { x: 477 - 63.3, z: -114 + 6 },
  { x: 477 - 65.3, z: -114 },
  { x: 477 - 64, z: -114 - 8 },
  { x: 477 - 64, z: -114 - 15.3 },
];
const landing = (from: { x: number; z: number }, facing: number, charge: number) =>
  walk.runsOn(from, castLanding(from.x, from.z, facing, charge, CAST_RULES));

describe('a throw over the ice of Longwhile', () => {
  const holes = LONGWHILE_RULES.ice.holes;
  const { reach } = LONGWHILE_RULES.ice;

  it('slips into the hole that one faces, however strong it was, from wherever one can saw it', () => {
    for (const { x, z } of holes) {
      for (const away of [1.4, 2, reach]) {
        for (const turn of [0, 1.3, 2.6, 3.9, 5.2]) {
          const from = { x: x - Math.sin(turn) * away, z: z - Math.cos(turn) * away };
          for (const charge of [0, 0.4, 1]) {
            for (const off of [-0.25, 0, 0.25]) {
              const at = landing(from, turn + off, charge);
              expect(walk.waterAt(at.x, at.z)?.habitat).toBe('under-the-ice');
            }
          }
        }
      }
    }
  });

  it('stays on the ice where no hole is', () => {
    const [hole] = holes;
    if (!hole) throw new Error('No hole');
    const from = { x: hole.x + 2, z: hole.z };
    const away = castLanding(from.x, from.z, Math.PI / 2, 0.1, CAST_RULES);
    expect(walk.runsOn(from, away)).toEqual(away);
  });
});

describe('a throw over the edge of a cliff', () => {
  it('comes to rest on the cloud under it, however short it was', () => {
    for (const from of EDGE) {
      for (const charge of [0.2, 0.5, 0.8, 1]) {
        const at = landing(from, WEST, charge);
        expect(walk.waterAt(at.x, at.z)?.habitat, `${from.x} at ${charge}`).toBe('old-cloud');
      }
    }
  });

  it('is left where it fell on the ledge itself, and where there is no cloud', () => {
    const back = { x: 477 - 58, z: -114 - 8 };
    const inland = castLanding(back.x, back.z, Math.PI / 2, 0.5, CAST_RULES);
    expect(walk.runsOn(back, inland)).toEqual(inland);
    const quay = { x: 0, z: 27 };
    const sea = castLanding(quay.x, quay.z, 0, 0.5, CAST_RULES);
    expect(walk.runsOn(quay, sea)).toEqual(sea);
  });
});
