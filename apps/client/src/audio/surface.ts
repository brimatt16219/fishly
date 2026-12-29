import { type Corner, INSIDE_ROOMS } from '@fishly/content';
import { insideAt, type WalkMap } from '@fishly/shared';

/** What a footstep falls on. */
export type Surface = 'boards' | 'stone' | 'grass' | 'sand' | 'water';

/** Walkways built of stone; every other walkway is boards. */
const STONE_WALKWAYS = new Set([
  'quay',
  'stone-steps',
  'cliff-stairs',
  'stair-flight',
  'stair-flight-low',
  'fen-wall-path',
  'fen-wall-path-half',
  'fen-yard',
  'lair-causeway',
  'lair-ring',
  'ghost-apron',
  'ghost-bridge',
  'ghost-bridge-half',
  'ghost-floor',
  'chin-stair',
  'cheek-stair',
  'chain-bridge',
  'hearth-step',
  'cellar-flight',
  'saucer-steps',
  'spoon-bridge',
  'chest-ledge',
  'breastbone',
  'heart-shelf',
]);
/** Whether a walkway is of stone, and not of boards. */
export const isOfStone = (model: string): boolean => STONE_WALKWAYS.has(model);
/** How near the line of a paved path counts as on it, in metres. */
const PATH_REACH = 0.7;

function distanceToSegment(x: number, z: number, a: Corner, b: Corner): number {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const length = dx * dx + dz * dz;
  const t =
    length === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / length));
  return Math.hypot(x - (a[0] + t * dx), z - (a[1] + t * dz));
}

function onPath(paths: readonly (readonly Corner[])[], x: number, z: number): boolean {
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      if (a && b && distanceToSegment(x, z, a, b) <= PATH_REACH) return true;
    }
  }
  return false;
}

/**
 * What the ground is at a spot, for the sound of a step: a walkway's boards
 * or stone, a paved path, sand, grass, or the shallows off the land.
 */
export function surfaceAt(
  walk: WalkMap,
  paths: readonly (readonly Corner[])[],
  x: number,
  z: number,
): Surface {
  const walkway = walk.walkwayAt(x, z);
  if (walkway) return isOfStone(walkway.model) ? 'stone' : 'boards';
  // Water lying on the land that can be walked in.
  if (walk.poolAt(x, z)) return 'water';
  const land = walk.landAt(x, z);
  if (land.length === 0) return 'water';
  const room = insideAt(INSIDE_ROOMS, x, z);
  if (room) return room.room.look.underfoot ?? 'stone';
  if (onPath(paths, x, z)) return 'stone';
  // Sand is the outermost piece; bare rock is stone, and anything higher is
  // grass. On an islet the name comes after the islet's own.
  const kinds = land.map((name) => name.slice(name.indexOf(':') + 1));
  if (kinds.some((kind) => kind.startsWith('step') || kind === 'summit' || kind === 'mound')) {
    return 'stone';
  }
  if (kinds.includes('rock')) return 'stone';
  // The giant of Emberjaw is stone all over, and black sand under his chin.
  if (kinds.some((kind) => ['jaw', 'tongue', 'face', 'nose'].includes(kind))) return 'stone';
  if (kinds.every((kind) => kind === 'shore')) return 'sand';
  if (kinds.some((kind) => kind.startsWith('boards'))) return 'boards';
  return kinds.every((kind) => kind === 'sand' || kind === 'cove') ? 'sand' : 'grass';
}
