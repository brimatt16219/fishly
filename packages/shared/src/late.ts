import type { AreaId, LateRules, LoneDoor, MoonPhase, TollDoor } from '@fishly/content';
import { stream } from './random.ts';

/**
 * The four late small places by the clock (`packages/content/src/latePlaces.ts`): how quiet
 * it is by Hush, which moon lies in the basin, what the Toll Rock asks for today, and for
 * how long the Toe is ticklish. The room decides by this and the page shows by it.
 *
 * A day here is a whole number that goes up by one at `turns`, while the basin is dry. The
 * room keeps it and tells the pages.
 */

/** Kept as one more quest without an end: which door of the Toll Rock is down, and until when, in milliseconds since 1970. */
export const TOLL_RECORD = 'toll-rock-door';

interface Spot {
  x: number;
  z: number;
}

/** The day a room begins with: rooms that open together have the same moon. */
export const lateDayAt = (milliseconds: number, dayLengthSeconds: number): number =>
  Math.floor(milliseconds / 1000 / dayLengthSeconds);

/** Whether another day has begun as the hour went from one to the next, which may be over midnight. */
export function turnsLateDay({ turns }: LateRules, before: number, after: number): boolean {
  if (before === after) return false;
  return before < after ? before < turns && turns <= after : before < turns || turns <= after;
}

/** The share of all sound that is left at a spot: none within the ring of Hush, and all of it farther off. */
export function heardAt({ hush }: LateRules, { x, z }: Spot): number {
  const away = Math.hypot(x - hush.x, z - hush.z) - hush.ring;
  return Math.min(1, Math.max(0, away / hush.fades));
}

/** How much longer a bite waits where a bobber lies: nobody by Hush is told of it by ear. */
export const biteHookAt = ({ hush }: LateRules, { x, z }: Spot): number =>
  Math.hypot(x - hush.x, z - hush.z) <= hush.ring ? hush.hook : 1;

// ---- the Moon Basin

export const isMoonUp = ({ moon }: LateRules, hour: number): boolean =>
  hour >= moon.rises || hour < moon.sets;

/** The place in the list of tonight's moon: 0 is the night without one. */
export function moonOf({ moon }: LateRules, day: number): number {
  const count = moon.phases.length;
  return ((day % count) + count) % count;
}

/** Whether it is night and no moon lies in the basin, so that its door is bare. */
export const isMoonless = (rules: LateRules, day: number, hour: number): boolean =>
  isMoonUp(rules, hour) && moonOf(rules, day) === 0;

/** The moon in the basin for somebody, who may have hung one of their own in it for the night. */
export function moonIn(
  rules: LateRules,
  day: number,
  hour: number,
  lent?: number,
): MoonPhase | undefined {
  if (!isMoonUp(rules, hour)) return undefined;
  return rules.moon.phases[lent ?? moonOf(rules, day)];
}

/** How many nights it is until each moon, tonight's first: what the board says. */
export function moonsToCome(rules: LateRules, day: number): { phase: MoonPhase; nights: number }[] {
  const { phases } = rules.moon;
  return phases.flatMap((_, nights) => {
    const phase = phases[moonOf(rules, day + nights)];
    return phase ? [{ phase, nights }] : [];
  });
}

export const isInBasin = ({ moon }: LateRules, { x, z }: Spot): boolean =>
  Math.hypot(x - moon.x, z - moon.z) <= moon.radius;

// ---- the Toll Rock

/** The fish that a door asks for today, by its id. */
export function tollOf({ toll }: LateRules, day: number, doorId: string): string | undefined {
  const at = toll.doors.findIndex(({ id }) => id === doorId);
  const asks = toll.doors[at]?.asks;
  if (!asks) return undefined;
  const step = day + at * 2;
  return asks[((step % asks.length) + asks.length) % asks.length];
}

/** The door whose pool a spot lies in. */
export const tollDoorAt = ({ toll }: LateRules, { x, z }: Spot): TollDoor | undefined =>
  toll.doors.find((door) => Math.hypot(x - door.x, z - door.z) <= door.radius);

/** Whether the water at a spot is there for one player and not for the next, so that nothing is left in it. */
export const isKeptWater = (rules: LateRules, spot: Spot): boolean =>
  isInBasin(rules, spot) || tollDoorAt(rules, spot) !== undefined;

/** Which door is down and until when, as it was saved. */
export function readToll(found: readonly string[]): { door: string; until: number } | undefined {
  const [door, saved] = found;
  const until = Number(saved ?? 0);
  if (!door || !Number.isSafeInteger(until) || until <= 0) return undefined;
  return { door, until };
}
export const writeToll = (door: string, until: number): string[] => [door, String(until)];

// ---- the doors that stand alone

/** After so many nights the doors lead round in the same orders again. */
const ROUNDS = 24;

/** Whether two rounds have a door that leads to the same one in both. */
function isAlike(one: readonly string[], other: readonly string[]): boolean {
  return one.some((id, at) => {
    const there = other.indexOf(id);
    return one[(at + 1) % one.length] === other[(there + 1) % other.length];
  });
}

/**
 * The order in which the lone doors lead on, on a day: round through all of them and back to the
 * first, so that whoever goes on through the next comes by every one. No door leads two nights
 * running to the same one.
 */
export function doorRound({ doors }: LateRules, day: number): string[] {
  const ids = doors.all.map(({ id }) => id);
  const random = stream(ids.length, 'lone-doors');
  const rounds: string[][] = [];
  const night = ((day % ROUNDS) + ROUNDS) % ROUNDS;
  // Always built from the first on, so that every day has one answer, whoever asks.
  for (let tries = 0; rounds.length < ROUNDS && tries < 20_000; tries += 1) {
    const order = [...ids];
    for (let at = order.length - 1; at > 0; at -= 1) {
      const other = Math.floor(random() * (at + 1));
      const [one, two] = [order[at], order[other]];
      if (one === undefined || two === undefined) continue;
      order[at] = two;
      order[other] = one;
    }
    const last = rounds.at(-1);
    if (last && isAlike(order, last)) continue;
    const [first] = rounds;
    if (first && rounds.length === ROUNDS - 1 && isAlike(order, first)) continue;
    rounds.push(order);
  }
  return rounds[night] ?? ids;
}

/** The door that one comes out of, having gone in by another. */
export function throughDoor(rules: LateRules, day: number, from: string): LoneDoor | undefined {
  const round = doorRound(rules, day);
  const at = round.indexOf(from);
  if (at < 0) return undefined;
  const to = round[(at + 1) % round.length];
  return rules.doors.all.find(({ id }) => id === to);
}

/** A walk from door to door: how many they have gone through without a rest, and when last, in milliseconds. */
export interface DoorWalk {
  count: number;
  at: number;
  day: number;
}

/** The walk after one more door. It begins again after a rest, and with another day. */
export function walkOn(
  { doors }: LateRules,
  walk: DoorWalk | undefined,
  day: number,
  now: number,
): DoorWalk {
  const isOn = walk !== undefined && walk.day === day && now - walk.at <= doors.within * 1000;
  return { count: isOn ? walk.count + 1 : 1, at: now, day };
}

// ---- waters

/** Whether a water of these places comes and goes, so that nobody is sent there by a list of the week. */
export const isFleeting = ({ moon, toe }: LateRules, habitat: string): boolean =>
  habitat === toe.stirred || moon.phases.some((phase) => phase.habitat === habitat);

export interface LateNow {
  day: number;
  hour: number;
  /** Seconds that they have kept still. */
  still: number;
  /** The moon they have hung in the basin for tonight, by its place in the list. */
  lent?: number;
  /** The door that is down for them. */
  door?: string;
  /** Whether the Toe has just been tickled. */
  isStirred: boolean;
}

interface LateWater {
  area: AreaId;
  habitat: string;
  wait?: number;
  giants?: number;
  hook?: number;
  shut?: string;
}

/**
 * What the water at a spot is for one player just now, or nothing where there is none.
 * Every water that is not of these places comes back as it was, but for those of the
 * Godsdeep while the Toe is tickled at the other end of the sea.
 */
export function lateWater<W extends LateWater>(
  rules: LateRules,
  water: W,
  spot: Spot,
  now: LateNow,
): (W & LateWater) | undefined {
  const { hush, moon, toll, toe } = rules;
  const door = tollDoorAt(rules, spot);
  if (door) {
    if (now.door !== door.id) {
      return { ...water, shut: `${door.name} is up. The rock would like a word about it.` };
    }
    const wait = (water.wait ?? 1) * toll.wait;
    return { ...water, wait, giants: (water.giants ?? 1) * toll.giants };
  }
  if (water.area === toe.far.area) {
    return now.isStirred ? { ...water, wait: (water.wait ?? 1) * toe.far.wait } : water;
  }
  if (water.area !== rules.area) return water;
  if (water.habitat === hush.water) {
    const habitat = now.still >= hush.still ? hush.deep : hush.water;
    return { ...water, habitat, hook: biteHookAt(rules, spot) };
  }
  if (water.habitat === moon.habitat) {
    const phase = moonIn(rules, now.day, now.hour, now.lent);
    return phase && { ...water, habitat: phase.habitat };
  }
  if (water.habitat === toe.water && now.isStirred) return { ...water, habitat: toe.stirred };
  return water;
}

// ---- messages

/**
 * From the browser: gives the rock a fish for a door, by its item's id; hangs one of the
 * seven moons in the basin; knocks on the rock (`tickle`, as it was the Toe's once); or goes
 * through one of the doors that stand alone.
 */
export type LateRequest =
  | { type: 'toll'; door: string; fish: string }
  | { type: 'hang'; phase: number }
  | { type: 'tickle' }
  | { type: 'through'; door: string };

/**
 * `away`: not where it is done. `fish`: not the one it named, or none to give. `open`: a door
 * is down already. `moon`: only on the night without one. `rests`: the Toe is not ticklish yet.
 */
export type LateProblem = 'away' | 'busy' | 'trading' | 'fish' | 'open' | 'moon' | 'rests';

export type LateMessage =
  /** Which day it is. Sent on joining, and as another begins: any moon of one's own is gone then. */
  | { type: 'day'; day: number }
  /** The door that is down for this player, and for how many more milliseconds. */
  | { type: 'door'; door: string; left: number; paid?: true }
  /** The moon this player has hung in the basin for tonight. */
  | { type: 'hung'; phase: number }
  /** The Toe was tickled: milliseconds that the water stays odd, and until it can be done again. */
  | { type: 'stirred'; left: number; rests: number; fresh?: true; mine?: true }
  /** They went through a lone door and came out of this one, so many in a row; without `to`, in the cupboard. */
  | { type: 'through'; to?: string; count: number }
  | { type: 'refused'; problem: LateProblem };

const WORD = /^[A-Za-z0-9-]{1,64}$/;
const isWord = (value: unknown): value is string => typeof value === 'string' && WORD.test(value);

export function readLateRequest(value: unknown): LateRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, door, fish, phase } = value as Record<string, unknown>;
  if (type === 'tickle') return { type };
  if (type === 'through' && isWord(door)) return { type, door };
  if (type === 'toll' && isWord(door) && isWord(fish)) return { type, door, fish };
  if (type === 'hang' && Number.isInteger(phase) && Math.abs(phase as number) < 100) {
    return { type, phase: phase as number };
  }
  return undefined;
}
