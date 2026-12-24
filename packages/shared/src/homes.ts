import type { HomeRules, LostHome, Stray } from '@fishly/content';

/**
 * Seeing the lost folk of Mistmere Fen home while the spirit bell rings
 * (`packages/content/src/homes.ts`). The room draws for each player who is
 * lost, where they stand and which house is theirs, so no two players look for
 * the same door, and nothing outside the game can tell anybody the answer.
 * The house is the player's to work out: the page hears what is said of it.
 */

/** From the browser: take the hand of whoever is lost, or knock at a house with them. */
export type HomeRequest = { type: 'hand' } | { type: 'knock'; house: string };

export function readHomeRequest(value: unknown): HomeRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, house } = value as Record<string, unknown>;
  if (type === 'hand') return { type };
  if (type !== 'knock' || typeof house !== 'string' || house.length > 40) return undefined;
  return { type, house };
}

/** `away`: not within reach. `gone`: the bell has stopped, or nobody is with them. */
export type HomeProblem = 'away' | 'gone' | 'trading';

/** From the room. */
export type HomeMessage =
  /** Somebody is lost, for this player alone, and waits at a spot by its id. */
  | { type: 'lost'; stray: string }
  /** They have taken the player's hand, and say this of their house. Which it is only the room knows. */
  | { type: 'with'; stray: string; says: string; tried: string[] }
  /** Home. Its light draws fish for so many seconds, and how many were seen home in this ring. */
  | { type: 'home'; house: string; seconds: number; count: number }
  /** The bell has stopped with nobody at the door, or nobody is lost any more. */
  | { type: 'gone'; wasWith: boolean }
  /** Every house somebody was seen home to, and the most in one ring: on joining, and when it is more. */
  | { type: 'homes'; houses: string[]; best: number }
  /** Somebody walks with another player, whoever they are, or does so no more. */
  | { type: 'walks'; by: string; as: Stray['as'] | null }
  | { type: 'refused'; problem: HomeProblem };

/** The record that keeps the houses, and the most in one ring as its count, among a player's quests. */
export const HOMES_RECORD = 'homes';

/**
 * Who is lost next, and whose door it is: a house nobody was seen home to
 * before one that has its lamp, and never the last one again; and a spot that
 * is neither the last nor at that very door.
 */
export function drawStray(
  { strays, houses }: HomeRules,
  known: readonly string[],
  last: { stray?: string | undefined; house?: string | undefined },
  random: () => number,
): { stray: Stray; home: LostHome } | undefined {
  const others = houses.filter(({ house }) => house !== last.house);
  const dark = others.filter(({ house }) => !known.includes(house));
  const from = dark.length > 0 ? dark : others;
  const home = from[Math.floor(random() * from.length)];
  if (!home) return undefined;
  const far = strays.filter(
    ({ id, x, z }) => id !== last.stray && Math.hypot(x - home.x, z - home.z) > 14,
  );
  const stray = far[Math.floor(random() * far.length)];
  return stray && { stray, home };
}
