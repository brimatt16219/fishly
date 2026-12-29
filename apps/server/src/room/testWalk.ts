import { INSIDE_ROOMS, INSIDES } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type Threshold, thresholdsOf, WalkMap } from '@fishly/shared';
import { walking } from './movement.ts';

let made: WalkMap | undefined;
function walkMap(): WalkMap {
  if (made) return made;
  const map = CONTENT.maps.find((one) => one.area === 'lanternquay');
  if (!map) throw new Error('No map of Lanternquay');
  made = new WalkMap(map);
  return made;
}

/**
 * For tests: the nearest spot to a place where a player can stand, at least
 * a little inside its reach.
 */
export function spotNear(place: { x: number; z: number }, reach: number): { x: number; z: number } {
  const walk = walkMap();
  let best: { x: number; z: number; far: number } | undefined;
  for (let i = -20; i <= 20; i++) {
    for (let j = -20; j <= 20; j++) {
      const x = place.x + i * 0.25;
      const z = place.z + j * 0.25;
      const far = Math.hypot(x - place.x, z - place.z);
      if (far > reach - 0.5 || (best && far >= best.far) || !walk.fits(x, z)) continue;
      best = { x, z, far };
    }
  }
  if (!best) throw new Error(`Nowhere to stand near ${place.x}, ${place.z}`);
  return { x: best.x, z: best.z };
}

/**
 * For tests: the spots a browser would report while walking from one place to
 * another round whatever is in the way, `step` metres apart.
 */
export function walkSteps(
  from: { x: number; z: number },
  to: { x: number; z: number },
  step: number,
): { x: number; z: number }[] {
  // The tests that send these steps do not wait between them as a page does.
  walking.mostSaved = Number.POSITIVE_INFINITY;
  const corners = walkMap().route(from, to);
  if (!corners) throw new Error(`No way from ${from.x}, ${from.z} to ${to.x}, ${to.z}`);
  const steps: { x: number; z: number }[] = [];
  let at = from;
  for (const corner of corners) {
    for (;;) {
      const dx = corner.x - at.x;
      const dz = corner.z - at.z;
      const left = Math.hypot(dx, dz);
      if (left < 0.01) break;
      const move = Math.min(step, left);
      at = { x: at.x + (dx / left) * move, z: at.z + (dz / left) * move };
      steps.push(at);
    }
  }
  return steps;
}

type Spot = { x: number; z: number };
/** So far a player walks, or a door they go through. */
export type Leg = { steps: Spot[] } | { door: string; side: 'a' | 'b'; out: Spot };

const roomAt = ({ x, z }: Spot): string | undefined =>
  INSIDE_ROOMS.find(({ sea }) => Math.hypot(sea.x - x, sea.z - z) <= sea.radius)?.room.id;

/** For tests: the way from one place to another through every door between them, for doors that anybody may go in by. */
export function legsTo(from: Spot, to: Spot, step: number): Leg[] {
  const goal = roomAt(to);
  const ways: { room: string | undefined; doors: Threshold[] }[] = [
    { room: roomAt(from), doors: [] },
  ];
  const seen = new Set(ways.map(({ room }) => room));
  for (const { room, doors } of ways) {
    if (room === goal) {
      const legs: Leg[] = [];
      let at = from;
      for (const { x, z, reach, door, side, to: out } of doors) {
        legs.push({ steps: walkSteps(at, spotNear({ x, z }, reach + 0.3), step) });
        legs.push({ door: door.id, side, out });
        at = out;
      }
      return [...legs, { steps: walkSteps(at, to, step) }];
    }
    for (const way of thresholdsOf(INSIDES, INSIDE_ROOMS)) {
      if (way.room !== room || way.door.opens || seen.has(way.to.room)) continue;
      // Out of doors there are many: only those of the inside that is looked for.
      if (!room && !way.inside.rooms.some(({ id }) => id === goal)) continue;
      seen.add(way.to.room);
      ways.push({ room: way.to.room, doors: [...doors, way] });
    }
  }
  throw new Error(`No door leads to ${to.x}, ${to.z}`);
}
