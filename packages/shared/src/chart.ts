import type { SeaPlace, SeaRules } from '@fishly/content';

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

/** The place in the sea a spot belongs to, or nothing out on open water. */
export function placeAt(sea: SeaRules, x: number, z: number): SeaPlace | undefined {
  return sea.places.find((place) => Math.hypot(x - place.x, z - place.z) <= place.radius);
}

/** What a player's chart shows from what was saved: known places only, home always, in the sea's order. */
export function chartOf(sea: SeaRules, saved: readonly string[]): string[] {
  return sea.places
    .filter((place, index) => index === 0 || saved.includes(place.id))
    .map((place) => place.id);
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
      away: Math.hypot(place.x - x, place.z - z) - place.radius,
      angle: Math.atan2(place.x - x, place.z - z),
    }))
    .filter(({ away }) => away > 0 && away <= most)
    .sort((a, b) => a.away - b.away);
}
