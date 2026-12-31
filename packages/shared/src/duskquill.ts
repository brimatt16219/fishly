import type { MovingStairsRules, SwingFlight } from '@fishly/content';

/**
 * The castle school of Duskquill (task 5.143). The room says which way each flight of its Stairwell
 * lies and since when; where it is on its way follows from the room's clock, so that everybody sees
 * the same. Nobody is ever on one that moves: while anybody stands on it, it waits.
 */
export interface SwingNow {
  /** Which of its two ways it lies, or goes over to. */
  lie: 0 | 1;
  /** When it set out for there, in seconds of the room's clock. */
  at: number;
}

/** So far past the edge of a flight one still counts as on it, in metres: a page's word takes a moment. */
export const SWING_MARGIN = 0.9;

/** How far it has come from the way it lay before, from 0 to 1. */
export const swungBy = ({ goes }: Pick<MovingStairsRules, 'goes'>, { at }: SwingNow, now: number) =>
  Math.min(1, Math.max(0, (now - at) / goes));

/** The ways of the map that lie open: of each flight that has arrived, one. */
export const swingWays = (
  rules: MovingStairsRules,
  flights: readonly SwingNow[],
  now: number,
): string[] =>
  rules.flights.flatMap(({ lies }, i) => {
    const flight = flights[i];
    return flight && swungBy(rules, flight, now) >= 1 ? [lies[flight.lie].way] : [];
  });

/** Whether a spot, round the middle of the room, is on a flight as it lies this way. */
export function isOnFlight(
  { lies, long, half }: SwingFlight,
  lie: 0 | 1,
  { x, z }: { x: number; z: number },
  margin = SWING_MARGIN,
): boolean {
  const { head } = lies[lie];
  const turn = (head.turn * Math.PI) / 180;
  const [dx, dz] = [x - head.x, z - head.z];
  const down = dx * Math.sin(turn) + dz * Math.cos(turn);
  const across = dx * Math.cos(turn) - dz * Math.sin(turn);
  return down > -margin && down < long + margin && Math.abs(across) < half + margin * 0.3;
}

/** From the room, whenever one sets out: its clock, and how each of them lies. */
export interface DuskquillMessage {
  type: 'stairs';
  clock: number;
  flights: readonly SwingNow[];
}
