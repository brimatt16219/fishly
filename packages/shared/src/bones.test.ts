import { BONES, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { boneSpot, type Dug, dig, dugFound, holesOn, pitAt, readDug } from './bones.ts';
import { WalkMap } from './walk.ts';

const [pit] = BONES.pits;
if (!pit) throw new Error('No pit');
const TODAY = '2026-12-26';
const NONE: Dug = { count: 0, day: '', holes: [] };
const by = (x: number, z: number) => ({ x: pit.x + x, z: pit.z + z });
const run = (had: Dug, at: { x: number; z: number }, seed = 7, day = TODAY) => {
  const done = dig(BONES, had, pit, at, day, seed);
  if (typeof done === 'string') throw new Error(done);
  return done;
};
/** Six spots round a pit, all more than a step from one another. */
const ROUND = Array.from({ length: 6 }, (_, i) =>
  by(2.6 * Math.sin(i * 1.047), 2.6 * Math.cos(i * 1.047)),
);

describe('digging for bones', () => {
  it('hides a bone anywhere in its pit, and always at the same spot for the same seed', () => {
    const spots = Array.from({ length: 300 }, (_, seed) => boneSpot(BONES, seed));
    const out = BONES.wide - BONES.apart;
    expect(spots.every(({ x, z }) => Math.hypot(x, z) <= out)).toBe(true);
    expect(boneSpot(BONES, 12)).toEqual(boneSpot(BONES, 12));
    expect(new Set(spots.map(({ x }) => x)).size).toBeGreaterThan(290);
  });

  it('says how near a hole came, and pays two for few holes', () => {
    const { x, z } = boneSpot(BONES, 7);
    const far = Math.hypot(x, z) || 1;
    const off = (away: number) => by(x - (x / far) * away, z - (z / far) * away);
    expect(run(NONE, off(3)).near).toBe(0);
    expect(run(NONE, off(2.2)).near).toBe(1);
    expect(run(NONE, off(1.2)).near).toBe(2);
    expect(run(NONE, off(0))).toMatchObject({ near: 3, bones: 2, dug: { count: 2 } });
  });

  it('finds it with the last hole at the latest, and then the pit is empty until the next day', () => {
    // A seed whose bone is in none of the six holes round the edge, nor in the middle.
    const seed = Array.from({ length: 2000 }, (_, i) => i).find((one) => {
      const bone = boneSpot(BONES, one);
      return [...ROUND, by(0, 0)].every(
        (at) => Math.hypot(at.x - pit.x - bone.x, at.z - pit.z - bone.z) > BONES.finds + 0.1,
      );
    });
    if (seed === undefined) throw new Error('No such seed');
    let had: Dug = NONE;
    for (const at of ROUND) {
      const done = run(had, at, seed);
      expect(done.bones).toBe(0);
      had = done.dug;
    }
    expect(ROUND).toHaveLength(BONES.holes - 1);
    const last = run(had, by(0, 0), seed);
    expect(last).toMatchObject({ near: 3, bones: 1 });
    expect(dig(BONES, last.dug, pit, by(1.2, 0), TODAY, seed)).toBe('emptied');
    expect(run(last.dug, by(1.2, 0), 7, '2026-12-27').dug.holes).toHaveLength(1);
    // A clock set back gives nobody a pit again.
    expect(dig(BONES, last.dug, pit, by(1.2, 0), '2026-12-25', seed)).toBe('emptied');
  });

  it('refuses a hole in a hole, and keeps holes through a save', () => {
    const at = by(2, 0);
    const seed = Array.from({ length: 50 }, (_, i) => i).find((one) => run(NONE, at, one).near < 3);
    const { dug } = run(NONE, at, seed);
    expect(dig(BONES, dug, pit, at, TODAY, seed ?? 0)).toBe('hole');
    expect(readDug(dug.count, dugFound(dug))).toEqual(dug);
    expect(holesOn(dug, '2026-12-27')).toEqual([]);
    expect(readDug(0, [TODAY, 'camp-pit|x|1|9']).holes).toEqual([]);
  });

  it('has its pits and its slab where one can walk', () => {
    const walk = new WalkMap(SEA_MAP);
    for (const { x, z, id } of BONES.pits) {
      expect(pitAt(BONES, x, z)?.id).toBe(id);
      for (let i = 0; i < 12; i++) {
        const [atX, atZ] = [x + BONES.wide * Math.sin(i), z + BONES.wide * Math.cos(i)];
        expect(walk.fits(atX, atZ), id).toBe(true);
      }
    }
    const { slab } = BONES;
    expect(walk.fits(slab.x, slab.z + 2)).toBe(true);
    expect(walk.fits(slab.x, slab.z)).toBe(false);
  });
});
