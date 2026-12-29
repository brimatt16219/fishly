import { createHmac, hkdfSync, randomUUID } from 'node:crypto';
import type { WhyReason, WordKind } from '@fishly/shared';
import { and, eq, inArray, lt, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { authAccount, authUser, bars, sanctions } from './schema.ts';

/**
 * What holds of a player who has deleted their account (task 5.39): nobody
 * washes off a ban by leaving and signing up again. All that is kept is a hash
 * of what they sign in with, made with a key that is not in the database, so
 * that the row by itself says nothing of whose it is. It can only be compared
 * with somebody who signs up.
 */

/** Days a ban is remembered after its player left. How long is for the legal review to say. */
export const BAN_KEPT_DAYS = 365;
const CARRIED: readonly WordKind[] = ['ban', 'suspension', 'mute'];

/** The key of the hashes, made from the server's own secret. With another secret every bar is forgotten. */
export const barKeyOf = (secret: string): Buffer =>
  Buffer.from(hkdfSync('sha256', secret, '', 'fishly bars', 32));

/** A box of an email address: what comes after a plus is the same box. */
function boxOf(email: string): string {
  const [name = '', host = ''] = email.toLowerCase().split('@');
  return `${name.replace(/\+.*$/, '')}@${host}`;
}

/** One hash for each way a person signs in: their address, and what Google or Discord know them by. */
async function hashesOf(tx: Transaction, userId: string, key: Buffer): Promise<string[]> {
  const [user] = await tx
    .select({ email: authUser.email })
    .from(authUser)
    .where(eq(authUser.id, userId));
  if (!user) return [];
  const ways = await tx
    .select({ provider: authAccount.providerId, id: authAccount.accountId })
    .from(authAccount)
    .where(eq(authAccount.userId, userId));
  return [`email:${boxOf(user.email)}`, ...ways.map(({ provider, id }) => `${provider}:${id}`)].map(
    (way) => createHmac('sha256', key).update(way).digest('base64url'),
  );
}

/** Keeps what holds of an account now, as it goes, whichever character it was said of. */
export async function keepBars(
  tx: Transaction,
  { accountId, userId }: { accountId: string; userId: string },
  key: Buffer,
): Promise<void> {
  const holding = await tx
    .select({ kind: sanctions.kind, why: sanctions.why, until: sanctions.until })
    .from(sanctions)
    .where(
      and(
        eq(sanctions.accountId, accountId),
        inArray(sanctions.kind, [...CARRIED]),
        sql`${sanctions.liftedAt} is null and (${sanctions.until} is null or ${sanctions.until} > now())`,
      ),
    )
    // Of two of a kind, the one that lasts longer stays.
    .orderBy(sql`${sanctions.until} asc nulls last`);
  if (holding.length === 0) return;
  for (const hash of await hashesOf(tx, userId, key)) {
    for (const { kind, why, until } of holding) {
      const set = {
        why,
        until,
        keptUntil: until ?? sql`now() + make_interval(days => ${BAN_KEPT_DAYS})`,
      };
      await tx
        .insert(bars)
        .values({ hash, kind, ...set })
        .onConflictDoUpdate({ target: [bars.hash, bars.kind], set });
    }
  }
}

/**
 * Gives a player who has just been made what still holds of somebody who
 * signed in the same way before. From then on it is theirs like any other
 * word of the owner: they are told, they can write about it, and it can be undone.
 */
export async function carryOver(
  tx: Transaction,
  { accountId, playerId, userId }: { accountId: string; playerId: string; userId: string },
  key: Buffer,
): Promise<void> {
  const hashes = await hashesOf(tx, userId, key);
  if (hashes.length === 0) return;
  const found = await tx.delete(bars).where(inArray(bars.hash, hashes)).returning();
  const now = Date.now();
  const given = new Set<string>();
  for (const { kind, why, until, keptUntil } of found) {
    if (keptUntil.getTime() <= now || given.has(kind)) continue;
    given.add(kind);
    await tx
      .insert(sanctions)
      .values({ id: randomUUID(), accountId, playerId, kind, why: why as WhyReason, until });
  }
}

export async function pruneBars(db: Database, now = new Date()): Promise<void> {
  await db.delete(bars).where(lt(bars.keptUntil, now));
}
