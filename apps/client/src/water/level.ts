import { SEA_MAP } from '@fishly/content/lanternquay';
import { WalkMap } from '@fishly/shared';
import { waveHeight } from './waves';

/** Only its pools are asked about, so one is made here and not passed about. */
let map: WalkMap | undefined;

/** How high the still water of a pool on the land is at a spot, or nothing where there is only the sea. */
export function poolLevel(x: number, z: number): number | undefined {
  map ??= new WalkMap(SEA_MAP);
  return map.poolAt(x, z)?.y;
}

/** The surface of whatever water is at a spot: a pool's, or the sea with its waves. */
export function waterLevel(x: number, z: number, seconds: number): number {
  return poolLevel(x, z) ?? waveHeight(x, z, seconds);
}

/** Whether what lies at a spot is lava. */
export function isLava(x: number, z: number): boolean {
  map ??= new WalkMap(SEA_MAP);
  return map.inLava(x, z);
}
