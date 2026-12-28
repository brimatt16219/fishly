import type { QuestRecord } from './quests.ts';
import { stream } from './random.ts';

/**
 * Answers of a player's own (task 5.51). For each new puzzle the room draws one number for each
 * player, keeps it among their quests and tells it to nobody: the answer follows from that number
 * alone, so no list and no friend can solve it for them, and it is the same after a break. The
 * page is never sent the record. For new puzzles only: the older ones keep the answers they have.
 */

/** The record of all these numbers, among a player's quests: `count` is how many there are. */
export const OWN_RECORD = 'own-answers';

export function readOwn(record: Pick<QuestRecord, 'found'> | undefined): Map<string, number> {
  const draws = new Map<string, number>();
  for (const one of record?.found ?? []) {
    const [, puzzle, seed] = /^([a-z-]+):(\d{1,10})$/.exec(one) ?? [];
    if (puzzle && seed) draws.set(puzzle, Number(seed));
  }
  return draws;
}

export const writeOwn = (draws: ReadonlyMap<string, number>): string[] =>
  [...draws].map(([puzzle, seed]) => `${puzzle}:${seed}`);

/** A list in an order of its own. `what` names the question, so that one number answers several. */
export function ownOrder<T>(seed: number, what: string, list: readonly T[]): T[] {
  const roll = stream(seed, what);
  const left = [...list];
  const order: T[] = [];
  while (left.length > 0) order.push(...left.splice(Math.floor(roll() * left.length), 1));
  return order;
}

/**
 * An order of so many places in which none is where it began: an answer that nobody has by
 * leaving things as they are.
 */
export function ownPlaces(seed: number, what: string, count: number): number[] {
  const places = Array.from({ length: count }, (_, i) => i);
  for (let round = 0; ; round++) {
    const order = ownOrder(seed, `${what} ${round}`, places);
    if (count < 2 || order.every((one, i) => one !== i)) return order;
  }
}
