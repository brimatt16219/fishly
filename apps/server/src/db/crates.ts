import type { Crate } from '@fishly/content';
import { drawFrom } from '@fishly/shared';
import { and, eq, inArray, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { idOf, moving, Refused, type Who } from './moving.ts';
import { coinsChange } from './PlayerStore.ts';
import { crates, items } from './schema.ts';

/** How many of each kind of crate a player has opened. */
export async function cratesOpened(
  db: Database,
  playerId: string,
): Promise<Record<string, number>> {
  const rows = await db.select().from(crates).where(eq(crates.playerId, playerId));
  return Object.fromEntries(rows.map(({ crateId, opened }) => [crateId, opened]));
}

/**
 * Opens a crate for its coins, whole or not at all. What comes out is drawn here, from
 * what the player does not have in the save, with their row held: two at once draw one
 * after the other. `opened` is what the page went by as it showed the odds.
 */
export async function openCrate(
  db: Database,
  who: Who,
  crate: Crate,
  opened: number,
  roll: number,
): Promise<string> {
  const playerId = idOf(who);
  return moving(db, [who], async (tx) => {
    const ours = and(eq(crates.playerId, playerId), eq(crates.crateId, crate.id));
    const [row] = await tx.select({ opened: crates.opened }).from(crates).where(ours);
    if ((row?.opened ?? 0) !== opened) throw new Refused('changed');
    const owned = await tx
      .select({ id: items.contentId })
      .from(items)
      .where(
        and(
          eq(items.playerId, playerId),
          eq(items.kind, 'look'),
          inArray(
            items.contentId,
            crate.holds.map(({ thing }) => thing),
          ),
        ),
      );
    const thing = drawFrom(crate, (one) => owned.some(({ id }) => id === one), opened, roll);
    if (!thing) throw new Refused('empty');
    await tx.insert(items).values({ playerId, kind: 'look', contentId: thing });
    await tx
      .insert(crates)
      .values({ playerId, crateId: crate.id, opened: 1 })
      .onConflictDoUpdate({
        target: [crates.playerId, crates.crateId],
        set: { opened: sql`${crates.opened} + 1` },
      });
    await coinsChange(tx, playerId, -crate.price, `crate ${crate.id}`);
    return thing;
  });
}
