import { ISLETS, SEA_MAP } from '@fishly/content/lanternquay';
import { inside, WalkMap } from '@fishly/shared';
import { waveHeight } from './waves';

/** Only its pools are asked about, so one is made here and not passed about. */
let map: WalkMap | undefined;

/** A pool that is carried about, which no map has: how high its water is at a spot. */
let carried: ((x: number, z: number) => number | undefined) | undefined;
export function carryPool(levelAt: (x: number, z: number) => number | undefined): void {
  carried = levelAt;
}

/** Cloud that one floats on in a punt, over whatever the map has there: how high it stands at a spot. */
let clouded: ((x: number, z: number) => number | undefined) | undefined;
export function floatCloud(levelAt: (x: number, z: number) => number | undefined): void {
  clouded = levelAt;
}

/** Lava or water that rises and sinks: how high it stands now, by the water it is on the map, if it is one that does. */
type LevelOf = (habitat: string, x: number, z: number) => number | undefined;
const moved: LevelOf[] = [];
export function moveLava(levelOf: LevelOf): void {
  moved.push(levelOf);
}
const movedTo: LevelOf = (habitat, x, z) => {
  for (const levelOf of moved) {
    const level = levelOf(habitat, x, z);
    if (level !== undefined) return level;
  }
  return undefined;
};

/** Water that stands higher for a time than its map has it: by how much, in metres, by whose water it is and which. */
let risen: ((area: string | undefined, habitat: string) => number) | undefined;
export function raiseWater(by: (area: string | undefined, habitat: string) => number): void {
  risen = by;
}

/** How high the still water of a pool on the land is at a spot, or nothing where there is only the sea. */
export function poolLevel(x: number, z: number): number | undefined {
  const cloud = clouded?.(x, z);
  if (cloud !== undefined) return cloud;
  map ??= new WalkMap(SEA_MAP);
  const pool = map.poolAt(x, z);
  return pool
    ? (movedTo(pool.habitat, x, z) ?? pool.y) + (risen?.(pool.area, pool.habitat) ?? 0)
    : carried?.(x, z);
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

/** The pools that are lamps to the rooms they are in. */
const LAMPS = ISLETS.flatMap(({ pools = [] }) => pools.filter(({ glow }) => glow));

/** Whether the water at a spot gives light of its own. */
export function isLamp(x: number, z: number): boolean {
  return LAMPS.some(({ outline }) => inside(outline, x, z));
}
