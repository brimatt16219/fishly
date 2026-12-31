import type { District, SeaPlace, SeaRules, Season, Weather } from '@fishly/content';
import { rainAt } from './rain.ts';

/**
 * The sea chart: which places in the sea a player has landed on. The room
 * marks a place when it has the player standing on it, and the page draws
 * the chart and the arrows to what is near.
 */

/** Room to browser: the places a player has landed on, home among them. */
export interface ChartMessage {
  visited: string[];
  /** The place that has just been added, when a landing sent this. */
  found?: string;
}

/** Metres from a spot to the edge of a place, by its length and width where it has them; nothing or below on it. */
export function toPlace(
  { x: midX, z: midZ, radius, half }: Pick<SeaPlace, 'x' | 'z' | 'radius' | 'half'>,
  x: number,
  z: number,
): number {
  if (!half) return Math.hypot(x - midX, z - midZ) - radius;
  const [outX, outZ] = [Math.abs(x - midX) - half[0], Math.abs(z - midZ) - half[1]];
  if (outX <= 0 && outZ <= 0) return Math.max(outX, outZ);
  return Math.hypot(Math.max(0, outX), Math.max(0, outZ));
}

/** The place in the sea a spot belongs to, or nothing out on open water. */
export function placeAt(sea: SeaRules, x: number, z: number): SeaPlace | undefined {
  return sea.places.find((place) => toPlace(place, x, z) <= 0);
}

/** Whether a spot is on one place, which may be a district of a big island. */
export function isOnPlace(sea: SeaRules, id: string, x: number, z: number): boolean {
  const place = [...sea.places, ...sea.districts].find((one) => one.id === id);
  return place !== undefined && toPlace(place, x, z) <= 0;
}

/** The district a spot of a big island belongs to: the one whose middle is nearest, of those that hold it. */
export function districtAt(
  { districts }: Pick<SeaRules, 'districts'>,
  x: number,
  z: number,
): District | undefined {
  const far = (one: District): number => Math.hypot(x - one.x, z - one.z);
  return districts
    .filter((one) => far(one) <= one.radius)
    .reduce<District | undefined>((a, b) => (a && far(a) <= far(b) ? a : b), undefined);
}

/** How many places a player has found, home left out. An island counts by its districts, if it has any. */
export const placesFound = ({ places, districts }: SeaRules, visited: readonly string[]): number =>
  visited.filter((id) => id !== places[0]?.id && !districts.some(({ of }) => of === id)).length;

/** The weather and the season that a place keeps for itself at a spot, whatever the real sky does. */
export function placeSky(
  sea: SeaRules,
  x: number,
  z: number,
  /**
   * The hour and the real weather, for a place where it rains by the clock, and by how many
   * quarters the seasons of Longwhile have gone on (`longwhile.ts`).
   */
  now?: { hour: number; weather: Weather; shift?: number },
): { weather?: Weather; season?: Season } {
  // A corner of an island may have a sky of its own.
  const place = [...sea.districts, ...sea.places].find(
    ({ x: atX, z: atZ, radius, sky }) =>
      sky !== undefined && Math.hypot(x - atX, z - atZ) <= radius + (sky.reach ?? 0),
  );
  const { weather, season, turned = 0, eye } = place?.sky ?? {};
  if (place && eye && Math.hypot(x - place.x - eye.x, z - place.z - eye.z) < eye.radius) {
    return { weather: 'clear' };
  }
  let here: Season | undefined;
  if (typeof season === 'string') here = season;
  else if (place && season) {
    // The quarter it is in: to the +z side first, and on by way of +x.
    const turn = Math.atan2(x - place.x, z - place.z) / (Math.PI / 2) - turned / 90;
    here = season[(((Math.round(turn) + (now?.shift ?? 0)) % 4) + 4) % 4];
  }
  // A storm is more than rain, and is left as it is.
  const rains = place?.sky?.rains;
  const falls =
    rains !== undefined &&
    now !== undefined &&
    now.weather !== 'storm' &&
    rainAt(rains, now.hour, now.weather).state === 'falls';
  const lent = falls ? 'rain' : weather;
  return { ...(lent && { weather: lent }), ...(here && { season: here }) };
}

/**
 * What a player's chart shows from what was saved: known places only, home always, in the sea's
 * order. Whoever has found a place that is a district now has found the island it is on.
 */
export function chartOf(sea: SeaRules, saved: readonly string[]): string[] {
  const districts = sea.districts.filter(({ id }) => saved.includes(id));
  const has = (id: string): boolean => saved.includes(id) || districts.some(({ of }) => of === id);
  return [
    ...sea.places.filter(({ id }, index) => index === 0 || has(id)).map(({ id }) => id),
    ...sea.wanderers.filter((id) => saved.includes(id)),
    ...districts.map(({ id }) => id),
  ];
}

/** A place seen from a boat: how far its shore is, and the way there, 0 to +z and a quarter turn to +x. */
export interface Bearing {
  place: SeaPlace;
  /** Metres to its edge. */
  away: number;
  angle: number;
}

/** The places within `most` metres of a spot, nearest first, leaving out the one it is at. */
export function bearings(sea: SeaRules, x: number, z: number, most: number): Bearing[] {
  return sea.places
    .map((place) => ({
      place,
      away: toPlace(place, x, z),
      angle: Math.atan2(place.x - x, place.z - z),
    }))
    .filter(({ away }) => away > 0 && away <= most)
    .sort((a, b) => a.away - b.away);
}
