import { BAND, type RodHalf } from '@fishly/content';
import type { Beside, WalkMap } from '@fishly/shared';
import type { Seat } from './IslandRoom.ts';

/** What two of the late rods ask of the room (task 5.31): who fishes beside whom, and which other water is near. */

type Angler = Pick<Seat, 'id' | 'placed' | 'inside'> & {
  host: Pick<Seat['host'], 'idle' | 'working'>;
};

/**
 * What the wait for a bite is multiplied by for the company a player is in. The rod for it may
 * be anybody's within its reach, their own among them, and it counts those beside the player
 * whose lines are out: nobody is company who only stands there. Two such rods are as one.
 */
export function companyAt(seats: Iterable<Angler>, id: string, cold = false): number {
  const all = [...seats];
  const me = all.find((seat) => seat.id === id);
  if (!me || me.inside) return 1;
  const near = (seat: Angler, radius: number): boolean =>
    !seat.inside && Math.hypot(seat.placed.x - me.placed.x, seat.placed.z - me.placed.z) <= radius;
  const sooner = all.flatMap(({ host, ...seat }) => {
    const company = host.working.gives?.company;
    if (!company || !near({ host, ...seat }, company.radius)) return [];
    const others = all.filter(
      (other) => other.id !== id && !other.host.idle && near(other, company.radius),
    );
    return Math.min(company.most, others.length) * company.each;
  });
  // Coals in a pan: whoever fishes near them in the cold, whether the pan is theirs or not.
  const warm = cold
    ? all.flatMap(({ host, ...seat }) => {
        const hearth = host.working.gives?.hearth;
        return hearth && near({ host, ...seat }, hearth.radius) ? [1 - hearth.wait] : [];
      })
    : [];
  return 1 - Math.max(0, ...sooner, ...warm);
}

/**
 * Who fishes beside a rod that is one half of a pair: the other half, or else anybody. Only
 * those with a line out count, and nobody between whom and its player there is a block.
 */
export function besideAt<S extends Angler>(
  seats: Iterable<S>,
  id: string,
  half: RodHalf,
  apart: (a: S, b: S) => boolean,
): Beside | undefined {
  const all = [...seats];
  const me = all.find((seat) => seat.id === id);
  if (!me || me.inside) return undefined;
  const near = all.filter(
    (one) =>
      one !== me &&
      !one.inside &&
      !one.host.idle &&
      Math.hypot(one.placed.x - me.placed.x, one.placed.z - me.placed.z) <= half.radius &&
      !apart(me, one),
  );
  if (near.length === 0) return undefined;
  const isOther = ({ host }: S): boolean => {
    const other = host.working.gives?.half;
    return other !== undefined && other.pair === half.pair && other.of !== half.of;
  };
  return near.some(isOther) ? 'whole' : 'near';
}

/** What XP is multiplied by for a player of an instrument, by who plays along with a line out. */
export function bandAt(seats: Iterable<Angler>, id: string): number {
  const all = [...seats];
  const me = all.find((seat) => seat.id === id);
  if (!me?.host.working.gives?.plays || me.inside) return 1;
  const others = all.filter(
    ({ id: other, host, inside, placed }) =>
      other !== id &&
      !inside &&
      !host.idle &&
      host.working.gives?.plays !== undefined &&
      Math.hypot(placed.x - me.placed.x, placed.z - me.placed.z) <= BAND.radius,
  );
  return 1 + Math.min(BAND.most, others.length) * BAND.xp;
}

/** How far apart the spots are that are tried, in metres, and in how many directions. */
const STEP = 6;
const WAYS = 16;

/**
 * The other ordinary waters of the same place about a spot, the nearest first. Not from a water
 * that is something else just now than the map says, and never one that is dreamt or drained.
 */
export function watersNear(
  walk: Pick<WalkMap, 'waterAt' | 'poolAt'>,
  { x, z }: { x: number; z: number },
  { area, habitat, liquid }: { area: string; habitat: string; liquid?: string | undefined },
  metres: number,
): string[] {
  const here = walk.waterAt(x, z);
  if (liquid || here?.area !== area || here.habitat !== habitat) return [];
  const found: string[] = [];
  for (let far = STEP; far <= metres; far += STEP) {
    for (let way = 0; way < WAYS; way += 1) {
      const turn = (way / WAYS) * Math.PI * 2;
      const [px, pz] = [x + Math.sin(turn) * far, z + Math.cos(turn) * far];
      const water = walk.waterAt(px, pz);
      if (!water || water.area !== area || water.habitat === habitat) continue;
      const pool = walk.poolAt(px, pz);
      if (pool?.dreamt || pool?.drains || water.liquid) continue;
      if (!found.includes(water.habitat)) found.push(water.habitat);
    }
  }
  return found;
}
