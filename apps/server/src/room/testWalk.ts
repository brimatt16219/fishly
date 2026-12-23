import { CONTENT } from '@fishly/content/secret';
import { WalkMap } from '@fishly/shared';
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
