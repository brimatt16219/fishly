import type { PetKept } from '@fishly/shared';
import { and, eq, isNull, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { idOf, moving, type Who } from './moving.ts';
import { bait, items, pets } from './schema.ts';

/** What an animal is given to eat: a fish out of the bag, or a piece of bait. */
export type PetMeal = { itemId: string } | { baitId: string };

const rowOf = ({ kind, fedAt, along, ...pet }: PetKept) => ({
  ...pet,
  kindId: kind,
  fedAt: fedAt > 0 ? new Date(fedAt) : null,
  along,
});

export async function loadPets(db: Database, playerId: string): Promise<PetKept[]> {
  const rows = await db.select().from(pets).where(eq(pets.playerId, playerId));
  return rows.map(({ playerId: _, kindId, fedAt, createdAt: __, ...pet }) => ({
    ...pet,
    kind: kindId,
    fedAt: fedAt?.getTime() ?? 0,
  }));
}

async function put(tx: Transaction, playerId: string, pet: PetKept): Promise<void> {
  const { kindId, ...set } = rowOf(pet);
  await tx
    .insert(pets)
    .values({ playerId, kindId, ...set })
    .onConflictDoUpdate({ target: [pets.playerId, pets.kindId], set });
}

/** Keeps one as it is now. */
export async function keepPet(db: Database, who: Who, pet: PetKept): Promise<void> {
  await moving(db, [who], (tx) => put(tx, idOf(who), pet));
}

/** Keeps which one goes along, or that none does. */
export async function keepAlong(db: Database, who: Who, kind: string | null): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    // The one before goes home first: only one row of a player's may say so.
    await tx
      .update(pets)
      .set({ along: false })
      .where(and(eq(pets.playerId, playerId), eq(pets.along, true)));
    if (kind === null) return;
    await tx
      .update(pets)
      .set({ along: true })
      .where(and(eq(pets.playerId, playerId), eq(pets.kindId, kind)));
  });
}

/** One has eaten: what it had goes and what came of it is kept, at once or not at all. */
export async function feedPet(db: Database, who: Who, pet: PetKept, meal: PetMeal): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    const gone =
      'itemId' in meal
        ? await tx
            .delete(items)
            .where(
              and(
                eq(items.playerId, playerId),
                eq(items.id, meal.itemId),
                eq(items.kind, 'fish'),
                eq(items.favourite, false),
                isNull(items.tankId),
              ),
            )
            .returning({ id: items.id })
        : await tx
            .update(bait)
            .set({ count: sql`${bait.count} - 1` })
            .where(
              and(
                eq(bait.playerId, playerId),
                eq(bait.baitId, meal.baitId),
                sql`${bait.count} >= 1`,
              ),
            )
            .returning({ id: bait.baitId });
    if (gone.length !== 1) throw new Error(`Player ${playerId} has not what ${pet.kind} ate`);
    await put(tx, playerId, pet);
  });
}
