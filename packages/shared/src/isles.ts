import type { AreaId, IslesRules, Weather } from '@fishly/content';
import type { HoldRequest } from './hold.ts';
import { rainAt } from './rain.ts';
import type { ShadowsMessage } from './shadows.ts';

/**
 * What the small places do by the hour of the day. The room and the page both
 * reckon it from the hour alone, so it is the same for everybody and needs no
 * message of its own.
 */

/** An hour brought into one day, from 0 to 24. */
const wrap = (hour: number, day = 24): number => ((hour % day) + day) % day;

export type KettleState =
  /** Quiet, and how long until it next whistles, in hours of the day. */
  | { state: 'calm'; left: number }
  /** `left` until it boils, or is quiet again; `share`, how far through it is, from 0 to 1. */
  | { state: 'whistles' | 'boils'; left: number; share: number };

/** What the pool of Kettle Rock does at an hour. It begins to boil on the hour. */
export function kettleAt({ kettle }: IslesRules, hour: number): KettleState {
  const { every, whistles, boils } = kettle;
  const since = wrap(hour, every);
  if (since < boils) return { state: 'boils', left: boils - since, share: since / boils };
  const left = every - since;
  if (left <= whistles) return { state: 'whistles', left, share: 1 - left / whistles };
  return { state: 'calm', left: left - whistles };
}

/** How far the Open Palm is shut at an hour: 0 for open, 1 for closed, and between them as it moves. */
export function handAt({ hand }: IslesRules, hour: number): number {
  const { closes, opens, takes } = hand;
  const since = wrap(hour - closes);
  const night = wrap(opens - closes);
  if (since < night) return Math.min(1, since / takes);
  return Math.max(0, 1 - (since - night) / takes);
}

/** Whether something hums in the middle of the Upbeat at an hour, and how long until that is over, or begins. */
export function humAt({ hum }: IslesRules, hour: number): { hums: boolean; left: number } {
  const since = wrap(hour, hum.every);
  const hums = since >= hum.from;
  return { hums, left: (hums ? hum.every : hum.from) - since };
}

/** Which water it is at an hour, where a place has one that turns into another for a time. */
export function waterNow<W extends { area: AreaId; habitat: string }>(
  rules: IslesRules,
  water: W,
  hour: number,
  weather?: Weather,
): W {
  const turn = rules.turns.find(
    ({ area, habitat }) => area === water.area && habitat === water.habitat,
  );
  if (!turn) return water;
  const turned =
    typeof turn.while === 'object'
      ? rainAt(turn.while, hour, weather).level >= turn.while.risen
      : turn.while === 'boil'
        ? kettleAt(rules, hour).state === 'boils'
        : turn.while === 'hums'
          ? humAt(rules, hour).hums
          : handAt(rules, hour) === 1;
  return turned ? { ...water, habitat: turn.becomes } : water;
}

/** Asks the room for something on one of these places. */
export type IsleRequest =
  /** Lights the lamp of the Snuffed Light, standing by it. */
  { type: 'light' } | HoldRequest;

/** Room to browser. */
export type IsleMessage =
  | ShadowsMessage
  /** Down in the Low Hold, or out of it again, and whether the player's own lamp is lit. */
  | { type: 'hold'; inside: boolean; lit: boolean };

export function readIsleRequest(value: unknown): IsleRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, lit } = value as { type?: unknown; lit?: unknown };
  if (type === 'light' || type === 'climb') return { type };
  return type === 'lamp' && typeof lit === 'boolean' ? { type, lit } : undefined;
}

/** Whether a player with these quests has brought the lamp of the Snuffed Light its oil. */
export function hasOil(
  { beam }: IslesRules,
  records: Iterable<{ quest: string; step: number; done: boolean }>,
): boolean {
  for (const { quest, step, done } of records) {
    if (quest === beam.quest && (done || step >= beam.step)) return true;
  }
  return false;
}

/** Whether the lamp of the Snuffed Light may burn at an hour: from dusk to dawn. */
export function lampHolds({ beam }: IslesRules, hour: number): boolean {
  const now = wrap(hour);
  return now >= beam.from || now < beam.to;
}

/** Which way its beam points at an hour, in radians: 0 is to +z, and a quarter turn is to +x. */
export function beamAngle({ beam }: IslesRules, hour: number): number {
  return (wrap(hour - beam.from) / beam.round) * Math.PI * 2;
}

/** Whether a spot, in metres from the lamp, lies in its beam at an hour. */
export function beamCovers(rules: IslesRules, x: number, z: number, hour: number): boolean {
  const { near, far, half } = rules.beam;
  const away = Math.hypot(x, z);
  if (!lampHolds(rules, hour) || away < near || away > far) return false;
  const whole = Math.PI * 2;
  const off = wrap(Math.atan2(x, z) - beamAngle(rules, hour) + Math.PI, whole) - Math.PI;
  return Math.abs(off) <= (half * Math.PI) / 180;
}
