import { INSIDE_ROOMS, QUAY_SHOPS } from '@fishly/content';

/**
 * Where a counter is for whoever is out of doors. The shops that one walks into are rooms by
 * themselves, far off the sea's map: the maps, the marks and the guide show their doors instead.
 */
export function atDoor<T extends { x: number; z: number; reach?: number }>(spot: T): T {
  const room = INSIDE_ROOMS.find(
    ({ inside, sea }) =>
      QUAY_SHOPS.includes(inside) && Math.hypot(spot.x - sea.x, spot.z - sea.z) <= sea.radius,
  );
  const door = room?.inside.doors.find(({ a }) => !a.room)?.a;
  if (!door) return spot;
  const { x, z, reach } = door;
  return { ...spot, x, z, ...(spot.reach !== undefined && { reach }) };
}
