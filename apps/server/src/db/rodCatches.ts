import { type CaughtFish, withLanded } from '@fishly/shared';
import { sql } from 'drizzle-orm';
import type { Transaction } from './database.ts';
import { rodCatches } from './schema.ts';

/** Counts fish that came in on a rod, inside the write that keeps them: one statement, however many. */
export async function landedOnRod(
  tx: Transaction,
  playerId: string,
  rodId: string,
  fish: readonly CaughtFish[],
): Promise<void> {
  const more = withLanded(undefined, fish);
  if (!more) return;
  const { landed, special, grams: heaviestGrams, fishId: heaviestFish } = more;
  await tx
    .insert(rodCatches)
    .values({ playerId, rodId, landed, special, heaviestGrams, heaviestFish })
    .onConflictDoUpdate({
      target: [rodCatches.playerId, rodCatches.rodId],
      set: {
        landed: sql`${rodCatches.landed} + excluded.landed`,
        special: sql`${rodCatches.special} + excluded.special`,
        heaviestFish: sql`case when excluded.heaviest_grams > ${rodCatches.heaviestGrams}
          then excluded.heaviest_fish else ${rodCatches.heaviestFish} end`,
        heaviestGrams: sql`greatest(${rodCatches.heaviestGrams}, excluded.heaviest_grams)`,
      },
    });
}
