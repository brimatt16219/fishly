import type { MothId, MothRules } from '@fishly/content';
import { type Random, stream } from './random.ts';

/**
 * Where the moths of Mothwick Wood are. A moth is a kind, a seed and the time
 * it has been about: from those the room and every page work out the same
 * flight, so that nothing need be sent while it flies.
 */
export interface Moth {
  id: string;
  kind: MothId;
  seed: number;
}

/** A moth as the page is told of it: how many seconds ago its flight began. */
export interface MothSeen extends Moth {
  ago: number;
  /** It was here before and has been startled: it leaves from where it was. */
  from?: { x: number; z: number };
}

export interface MothSpot {
  x: number;
  /** Over the lamps' height, up or down. */
  up: number;
  z: number;
}

/** Metres a second from one lamp to the next, on the whole, and the least seconds that takes. */
const CROSSES = { pace: 2.6, least: 2 };
/** Seconds it goes round one: the least, and how much more at most. */
const ROUND = { least: 8, more: 7 };
/** How far from its lamp a moth goes round, in metres, the least and how much more, and how fast at most. */
const ORBIT = { least: 0.95, more: 0.75 };
const SPIN = { least: 1.15, more: 0.75 };
/** From how far off, and how high, one comes in. */
const FAR = 9;
const HIGH = 3.4;
/** How many of the nearest lamps one chooses the next from. */
const NEXT = 3;

interface Leg {
  lamp: { x: number; z: number };
  /** Seconds it stays at this lamp. */
  stays: number;
  orbit: number;
  spin: number;
  start: number;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

function legAt(lamp: Leg['lamp'], random: Random): Leg {
  return {
    lamp,
    stays: ROUND.least + ROUND.more * random(),
    orbit: ORBIT.least + ORBIT.more * random(),
    spin: (SPIN.least + SPIN.more * random()) * (random() < 0.5 ? -1 : 1),
    start: random() * Math.PI * 2,
  };
}

/** A spot of its round, so many seconds after it came to the lamp. */
function round({ lamp, orbit, spin, start }: Leg, seconds: number): MothSpot {
  const way = start + spin * seconds;
  // Never a true circle: it is drawn in and lets go again.
  const out = orbit + 0.4 * Math.sin(seconds * 1.7 + start);
  return {
    x: lamp.x + Math.cos(way) * out,
    up: Math.sin(seconds * 2.3 + start) * 0.22 - 0.35,
    z: lamp.z + Math.sin(way) * out,
  };
}

/**
 * Where a moth is, so many seconds after its flight began. `from` is where it
 * was startled, if it was; else it comes in out of the dark.
 */
export function mothAt(
  { lamps }: Pick<MothRules, 'lamps'>,
  { seed, from }: { seed: number; from?: { x: number; z: number } | undefined },
  seconds: number,
): MothSpot {
  const random = stream(seed, 'flight');
  const away = (a: { x: number; z: number }, b: { x: number; z: number }): number =>
    Math.hypot(a.x - b.x, a.z - b.z);
  const nearest = (at: { x: number; z: number }) =>
    [...lamps].filter((lamp) => away(lamp, at) > 2.4).sort((a, b) => away(a, at) - away(b, at));
  const pickOf = (list: typeof lamps): Leg['lamp'] => {
    const lamp = list[Math.floor(random() * Math.min(NEXT, list.length))] ?? lamps[0];
    if (!lamp) throw new Error('A moth needs a lamp');
    return lamp;
  };
  const first = from
    ? pickOf(nearest(from))
    : (lamps[Math.floor(random() * lamps.length)] ?? pickOf(lamps));
  const way = random() * Math.PI * 2;
  let leaves: MothSpot = from
    ? { ...from, up: -0.3 }
    : { x: first.x + Math.cos(way) * FAR, up: HIGH, z: first.z + Math.sin(way) * FAR };
  let leg = legAt(first, random);
  let left = Math.max(0, seconds);
  for (;;) {
    const to = round(leg, 0);
    const crosses = Math.max(CROSSES.least, away(leaves, to) / CROSSES.pace);
    if (left < crosses) {
      const t = smooth(left / crosses);
      const wander = Math.sin(t * Math.PI) * 0.8;
      return {
        x: leaves.x + (to.x - leaves.x) * t + Math.cos(leg.start) * wander,
        up: leaves.up + (to.up - leaves.up) * t + Math.sin(t * Math.PI) * 0.7,
        z: leaves.z + (to.z - leaves.z) * t + Math.sin(leg.start) * wander,
      };
    }
    left -= crosses;
    if (left < leg.stays) return round(leg, left);
    left -= leg.stays;
    leaves = round(leg, leg.stays);
    leg = legAt(pickOf(nearest(leg.lamp)), random);
  }
}

/** Whether a net swung from a spot, facing some way, takes in another. `slack` is for a page a moment behind. */
export function netTakes(
  { reach, aside }: Pick<MothRules, 'reach' | 'aside'>,
  from: { x: number; z: number; facing: number },
  at: { x: number; z: number },
  slack = 0,
): boolean {
  const dx = at.x - from.x;
  const dz = at.z - from.z;
  const far = Math.hypot(dx, dz);
  if (far > reach + slack) return false;
  // Whatever is over their own head is in the net whichever way they face.
  if (far < 0.6) return true;
  const off = Math.atan2(dx, dz) - from.facing;
  return Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) <= aside + slack * 0.5;
}

/** Which kind comes next, by the shares of this part of the day. Server only: they are secret. */
export function mothKind(shares: Readonly<Record<MothId, number>>, seed: number): MothId {
  const list = Object.entries(shares) as [MothId, number][];
  let left = stream(seed, 'kind')() * list.reduce((sum, [, share]) => sum + share, 0);
  for (const [kind, share] of list) {
    left -= share;
    if (left < 0) return kind;
  }
  return 'paper';
}
