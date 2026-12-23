import type { TrapKind } from '@fishly/content';

/** A trap in the water, as it is saved. Times are milliseconds of the real clock. */
export interface TrapSet {
  kindId: string;
  /** From when the next fish counts. */
  since: number;
  /** When each fish got in that stayed inside when some were last taken out, the oldest first. */
  left: readonly number[];
  /** How many fish have been taken out of it, which numbers the next one. */
  taken: number;
}

/**
 * When each fish in a trap got in, the oldest first, and when it takes the next, or
 * null when it is full. The season of that moment decides what a fish can be.
 */
export function trapHolds(
  trap: TrapSet,
  kind: TrapKind,
  now: number,
): { inside: number[]; next: number | null } {
  const each = kind.minutes * 60_000;
  const inside = [...trap.left];
  let next = trap.since + each;
  while (next <= now && inside.length < kind.holds) {
    inside.push(next);
    next += each;
  }
  return { inside, next: inside.length < kind.holds ? next : null };
}

/**
 * A trap after the `out` oldest fish were taken from it. The others keep the time they
 * got in. What was on its way to the next fish is kept too, except in a full trap,
 * which stood still.
 */
export function trapAfter(trap: TrapSet, kind: TrapKind, out: number, now: number): TrapSet {
  const { inside, next } = trapHolds(trap, kind, now);
  if (out > inside.length) throw new Error(`Only ${inside.length} fish in the trap, not ${out}`);
  if (out === 0) return trap;
  const since = next === null ? now : next - kind.minutes * 60_000;
  return { ...trap, since, left: inside.slice(out), taken: trap.taken + out };
}
