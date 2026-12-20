/**
 * Repeatable randomness. The same seed always gives the same numbers, on the
 * server and in any browser, which is what lets the server check a result
 * and lets a test pin one down.
 *
 * Nothing in this package may use `Math.random` or the clock. A test checks.
 */

/** Gives the next number from 0 up to, but never reaching, 1. */
export type Random = () => number;

/** A random source from a whole-number seed. */
export function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A new seed made from a seed and a name. Each decision in a catch draws
 * from its own named stream, so adding a new kind of roll later does not
 * change what the old ones give for the same seed.
 */
export function streamSeed(seed: number, name: string): number {
  let hash = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < name.length; i++) {
    hash = Math.imul(hash ^ name.charCodeAt(i), 0x01000193);
  }
  // Stir, so that seeds one apart do not give streams that look alike.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/** The random source for one named decision under a seed. */
export function stream(seed: number, name: string): Random {
  return createRandom(streamSeed(seed, name));
}

/** Picks one entry of a list. */
export function pick<T>(random: Random, options: readonly T[]): T {
  const choice = options[Math.floor(random() * options.length)];
  if (choice === undefined) throw new Error('Cannot pick from an empty list');
  return choice;
}
