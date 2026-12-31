import { at } from './maps/quayPlaces.ts';
import { MOTHWICK_AT } from './places/mothwickWood.ts';
import { onQuarterholm } from './places/quarterholm.ts';

/**
 * Rods that stand somewhere in the world, seen long before one can have them (task 5.46).
 * Whoever comes near reads the name and what it wants, and nothing else: they cannot be
 * taken, and there is no button. Each is gone for a player who has it.
 *
 * Only rods that are earned and never sold stand here: a shop shows its own (`wares.ts`), and
 * so does the giver of a deed (`stands` of a quest). They are for the eye, so nobody walks
 * into one, and the walk map knows nothing of them.
 */
export interface RodStand {
  rod: string;
  x: number;
  z: number;
  /** The way it faces, in degrees: 0 is towards +z. It leans away from there. */
  turn: number;
  /** How far it leans over, in degrees. */
  lean: number;
  /** What its butt stands in. Without one it leans on what is there. */
  on?: 'rod-rest-stones' | 'rod-rest-fork' | 'rod-rest-stand';
}

export const ROD_STANDS: readonly RodStand[] = [
  // Among the crates where the quay begins. Everybody walks past it on the first day.
  { rod: 'same-old-stick-rod', ...at.pier(-3.35, -0.05), turn: 20, lean: 16 },
  // Beside the board of jobs on Lanternquay.
  { rod: 'errand-pole-rod', ...at.postOffice(4.9, 2.7), turn: 90, lean: 13, on: 'rod-rest-stand' },
  // At the foot of a finger of the Open Palm.
  { rod: 'bare-hook-rod', x: 150.4, z: 28.9, turn: 0, lean: 8, on: 'rod-rest-stones' },
  // By the door of Eudora's house in Mothwick Wood.
  {
    rod: 'mothwing-rod',
    x: MOTHWICK_AT.x - 8.3,
    z: MOTHWICK_AT.z - 8.4,
    turn: 30,
    lean: 13,
    on: 'rod-rest-fork',
  },
  // Leaning on the Odd Gate of Quarterholm.
  { rod: 'contrary-rod', ...onQuarterholm(1.4, -7.3), turn: 0, lean: 14 },
  // In the Bellows, where Phyllida Rales pokes the fire.
  { rod: 'held-breath-rod', x: -5.5, z: 2015.3, turn: 10, lean: 13, on: 'rod-rest-stand' },
  // On the wall of Stormcrown, where the waves are counted.
  { rod: 'count-of-seven-rod', x: 998.2, z: 352.6, turn: 0, lean: 13, on: 'rod-rest-stand' },
  // Before the tent in the hollow of Old Daylight.
  { rod: 'elder-rod', x: 610.4, z: 872.6, turn: 15, lean: 10, on: 'rod-rest-stones' },
];
