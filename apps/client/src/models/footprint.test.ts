import { describe, expect, it } from 'vitest';
import { footprints } from './footprint';
import type { ModelEntry } from './ModelLibrary';

/** A plank two metres long and 0.2 m wide, lying along x. */
const plank: ModelEntry = {
  name: 'plank',
  group: 'props',
  sits: 'ground',
  variants: [
    { node: 'plank__0', triangles: 12, min: [-1, 0, -0.1], max: [1, 0.1, 0.1], lights: [] },
  ],
};
const entryOf = (): ModelEntry => plank;
const at = (x: number, z: number, turn = 0, scale = 1) => [
  { model: 'plank', x, y: 0, z, turn, scale },
];

describe('footprints', () => {
  it('covers the ground under a model and nothing beside it', () => {
    const covered = footprints(at(5, 3), entryOf);
    expect(covered(5, 3)).toBe(true);
    expect(covered(5.9, 3.05)).toBe(true);
    expect(covered(6.1, 3)).toBe(false);
    expect(covered(5, 3.2)).toBe(false);
  });

  it('turns with the model', () => {
    // A quarter turn swings the plank's +x end round to -z.
    const covered = footprints(at(0, 0, Math.PI / 2), entryOf);
    expect(covered(0, 0.9)).toBe(true);
    expect(covered(0, -0.9)).toBe(true);
    expect(covered(0.9, 0)).toBe(false);
  });

  it('grows with the model', () => {
    const covered = footprints(at(0, 0, 0, 2), entryOf);
    expect(covered(1.9, 0)).toBe(true);
    expect(covered(2.1, 0)).toBe(false);
  });

  it('can count only part of a model', () => {
    const covered = footprints(at(0, 0), entryOf, () => 0.5);
    expect(covered(0.4, 0)).toBe(true);
    expect(covered(0.6, 0)).toBe(false);
  });

  it('covers nothing when nothing is placed', () => {
    expect(footprints([], entryOf)(0, 0)).toBe(false);
  });
});
