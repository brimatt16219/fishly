import type { BeastMood, Boat, TowRules } from '@fishly/content';
import {
  between,
  EMPTY_WATER,
  oneTurn,
  type Pose,
  type Sailing,
  type Steer,
  sail,
  toSea,
  type Waters,
} from '../sail.ts';

/** Where on the thing a line takes hold, and how fast that spot goes. */
export interface HookSpot {
  x: number;
  z: number;
  vx: number;
  vz: number;
}

/** What a tow goes by: where lines take hold, how long one is, and how the wheel leans. */
export type TowsBy = Pick<TowRules, 'hooks'> & {
  swing: Pick<TowRules['swing'], 'line' | 'lean' | 'leans'>;
};

const MOMENT = 0.05;

/** The spot a boat's line holds on to, of something whose place at any moment is known. */
export function hookAt(
  rules: Pick<TowsBy, 'hooks'>,
  slot: number,
  at: (moment: number) => Pose | undefined,
  now: number,
): HookSpot | undefined {
  const here = at(now);
  const soon = at(now + MOMENT);
  const hook = rules.hooks[slot];
  if (!here || !soon || !hook) return undefined;
  const spot = toSea(here, hook.x, hook.z);
  const next = toSea(soon, hook.x, hook.z);
  return { ...spot, vx: (next.x - spot.x) / MOMENT, vz: (next.z - spot.z) / MOMENT };
}

/** How hard a line that has run out draws a boat on, for each metre, and how it stops swinging to and fro. */
const DRAWS = 5;
const SOFTENS = 4;
const MOST_DRAWN = 25;
/** With the line slack, the crew takes way off, as a share each second. */
const TAKES_OFF = 0.9;

/**
 * One moment of a boat that is towed (`swing`). It needs no steering: the line
 * brings its bow round and draws it on. The wheel leans it off to one side as
 * far as it is held over, and the hull then carries it out there. Backing
 * holds against the line.
 */
export function towed(
  rules: Pick<TowsBy, 'swing'>,
  boat: Boat,
  at: Sailing,
  steer: Steer,
  hook: HookSpot,
  seconds: number,
  sea: Waters = EMPTY_WATER,
): Sailing {
  const { line, lean, leans } = rules.swing;
  const dx = hook.x - at.x;
  const dz = hook.z - at.z;
  const far = Math.max(0.01, Math.hypot(dx, dz));
  const [ux, uz] = [dx / far, dz / far];
  // Turning right turns a heading down, as in `sail`.
  const wanted = Math.atan2(dx, dz) - steer.turn * lean;
  const most = leans * Math.sqrt(boat.turn / 70) * seconds;
  const facing = at.facing + Math.max(-most, Math.min(most, oneTurn(wanted - at.facing)));
  let { vx, vz } = at;
  const slack = far - line;
  if (slack > 0) {
    const closing = (hook.vx - vx) * ux + (hook.vz - vz) * uz;
    const drawn = Math.max(0, Math.min(MOST_DRAWN, slack * DRAWS + closing * SOFTENS)) * seconds;
    vx += ux * drawn;
    vz += uz * drawn;
  } else {
    const kept = Math.max(0, 1 - TAKES_OFF * seconds);
    vx *= kept;
    vz *= kept;
  }
  const from = { ...at, facing: oneTurn(facing), vx, vz, spin: 0 };
  const next = sail(
    boat,
    from,
    { ahead: Math.min(0, steer.ahead), turn: 0, astern: true },
    seconds,
    sea,
  );
  return { ...next, spin: steer.turn };
}

/** How taut a line is (`haul`): nothing while it hangs, 1 where it begins to suffer. */
export const tension = (rules: TowRules, far: number, length: number): number =>
  Math.max(0, (far - length) / rules.haul.give);

/** Metres a second that any boat gathers each second against a line. */
const GATHERS = 2.4;

/** One moment of a boat that sails against the thing (`haul`): by its own sails, held back by its line. */
export function hauled(
  rules: TowRules,
  boat: Boat,
  at: Sailing,
  steer: Steer,
  hook: HookSpot,
  length: number,
  seconds: number,
  sea: Waters = EMPTY_WATER,
): Sailing {
  const dx = hook.x - at.x;
  const dz = hook.z - at.z;
  const far = Math.max(0.01, Math.hypot(dx, dz));
  const taut = tension(rules, far, length);
  const closing = ((hook.vx - at.vx) * dx + (hook.vz - at.vz) * dz) / far;
  const drawn = taut > 0 ? Math.max(0, taut * rules.haul.pull + closing * taut * 0.8) * seconds : 0;
  const from = { ...at, vx: at.vx + (dx / far) * drawn, vz: at.vz + (dz / far) * drawn };
  // On a line all boats gather way alike: a quick one would else snap it at every push.
  return sail({ ...boat, gather: boat.speed / GATHERS }, from, steer, seconds, sea);
}

/** How long a line is after a moment: a hand that holds takes it in, and let go it runs out by itself. */
export function lineAfter(
  rules: TowRules,
  length: number,
  taut: number,
  held: boolean,
  seconds: number,
): number {
  const { least, most, reeled, runs } = rules.haul.line;
  if (held) return taut < 1.4 ? Math.max(least, length - reeled * seconds) : length;
  if (taut <= rules.haul.taut) return length;
  return Math.min(most, length + (taut - rules.haul.taut) * runs * seconds);
}

/** Whether a hand should hold in a mood, or let the line run. */
export const mayHold = (mood: BeastMood): boolean => mood !== 'runs' && mood !== 'dives';

/** Metres between two hulls under which they are eased apart, and how fast at the most. */
const ROOM = 2;
const EASED = 3;

/**
 * Boats never ram: a boat that comes too near another is eased aside, more
 * the nearer it is. Each page moves its own boat by it, the room those that
 * steer themselves. Without it boats only go through each other, as elsewhere.
 */
export function easedApart(
  boat: Boat,
  at: Sailing,
  others: readonly { boat: Boat; at: Pose }[],
  seconds: number,
  sea: Waters = EMPTY_WATER,
): Sailing {
  let [x, z] = [0, 0];
  for (const other of others) {
    if (Math.hypot(other.at.x - at.x, other.at.z - at.z) > 24) continue;
    const gap = between(boat, at, other.boat, other.at);
    if (gap >= ROOM) continue;
    const share = Math.min(1, (ROOM - gap) / ROOM);
    const [dx, dz] = [at.x - other.at.x, at.z - other.at.z];
    const far = Math.hypot(dx, dz);
    // One on top of the other, the bow says which way.
    x += (far > 0.1 ? dx / far : Math.cos(at.facing)) * share;
    z += (far > 0.1 ? dz / far : -Math.sin(at.facing)) * share;
  }
  if (x === 0 && z === 0) return at;
  const most = Math.max(1, Math.hypot(x, z));
  const there = {
    ...at,
    x: at.x + (x / most) * EASED * seconds,
    z: at.z + (z / most) * EASED * seconds,
  };
  return sea.allows(boat, at, there) ? there : at;
}
