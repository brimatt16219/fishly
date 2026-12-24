import { FAVOUR, type Job, type JobId } from '@fishly/shared';
import { and, eq, isNotNull, isNull, lt, ne, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { idOf, moving, type Who } from './moving.ts';
import { handOver, type Pay, payOut } from './PlayerStore.ts';
import { jobs } from './schema.ts';

/** Jobs in hand and favours, as saved (`packages/shared/src/jobs.ts`). */

/** What a player has of them: what is open, and what was lately paid. */
export interface SavedJobs {
  open: Job[];
  paid: JobId[];
  /** The last day whose favours were dealt. */
  dealt: number | undefined;
}

export async function loadJobs(db: Database, playerId: string): Promise<SavedJobs> {
  const rows = await db.select().from(jobs).where(eq(jobs.playerId, playerId));
  const days = rows.flatMap(({ town, day }) => (town === FAVOUR ? [day] : []));
  const plain = ({ playerId: _, paidAt: __, town, ...row }: (typeof rows)[number]): Job => ({
    ...row,
    town: town as Job['town'],
  });
  return {
    open: rows.filter(({ paidAt }) => paidAt === null).map(plain),
    paid: rows.filter(({ paidAt }) => paidAt !== null).map(plain),
    dealt: days.length > 0 ? Math.max(...days) : undefined,
  };
}

const isIt = (playerId: string, { town, day, slot }: JobId) =>
  and(eq(jobs.playerId, playerId), eq(jobs.town, town), eq(jobs.day, day), eq(jobs.slot, slot));

/**
 * Puts a job into a player's hand. One that was taken down already is refused by the
 * table. What was paid on days that hang nowhere any more is cleared away with it.
 */
export async function takeJob(db: Database, who: Who, job: Job): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    await tx.delete(jobs).where(
      and(
        eq(jobs.playerId, playerId),
        isNotNull(jobs.paidAt),
        lt(jobs.day, job.day - 1),
        // The last favours stay, for the days missed are counted from them.
        ne(jobs.town, FAVOUR),
      ),
    );
    await tx.insert(jobs).values({ playerId, ...job });
  });
}

/** Days of favours, all at once, in place of those that are over. */
export async function keepFavours(db: Database, who: Who, dealt: readonly Job[]): Promise<void> {
  if (dealt.length === 0) return;
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    await tx
      .delete(jobs)
      .where(and(eq(jobs.playerId, playerId), eq(jobs.town, FAVOUR), isNotNull(jobs.paidAt)));
    await tx.insert(jobs).values(dealt.map((job) => ({ playerId, ...job })));
  });
}

/**
 * Gives a job back. A favour that is let go stays as one that is over, so that its day
 * is not dealt again; a job of a board may be taken down once more while it hangs.
 */
export async function dropJob(db: Database, who: Who, job: JobId): Promise<void> {
  const it = and(isIt(idOf(who), job), isNull(jobs.paidAt));
  await moving(db, [who], async (tx) => {
    if (job.town === FAVOUR) await tx.update(jobs).set({ paidAt: sql`now()` }).where(it);
    else await tx.delete(jobs).where(it);
  });
}

/** Keeps how far a job has come. */
export async function moveJob(db: Database, who: Who, job: Job): Promise<void> {
  const it = and(isIt(idOf(who), job), isNull(jobs.paidAt));
  await moving(db, [who], async (tx) => {
    await tx.update(jobs).set({ count: job.count }).where(it);
  });
}

/** Pays a job, with the fish handed over for it, all at once or not at all. One that was paid is never paid again. */
export async function payJob(
  db: Database,
  who: Who,
  job: Job,
  pay: Pay,
  given: readonly string[] = [],
): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    const [paid] = await tx
      .update(jobs)
      .set({ count: job.goal, paidAt: sql`now()` })
      .where(and(isIt(playerId, job), isNull(jobs.paidAt)))
      .returning({ slot: jobs.slot });
    if (!paid) throw new Error(`Player ${playerId} has been paid for ${job.tag} already`);
    await handOver(tx, playerId, given);
    await payOut(tx, playerId, pay, job.town === FAVOUR ? 'favour' : 'job');
  });
}
