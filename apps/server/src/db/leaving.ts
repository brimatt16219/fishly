import { randomUUID } from 'node:crypto';
import { isOwnName, LEAVE_DAYS } from '@fishly/shared';
import { and, eq, isNotNull, like, lte, or, sql } from 'drizzle-orm';
import { whereKey } from '../social/Social.ts';
import { keepBars } from './bars.ts';
import type { Database } from './database.ts';
import { leaveIn } from './guilds.ts';
import { moving } from './moving.ts';
import {
  accounts,
  authSession,
  authUser,
  authVerification,
  guildMembers,
  guildNews,
  guildResults,
  guilds,
  ownerLog,
  players,
  reports,
  serverNotes,
  stallSales,
  trades,
} from './schema.ts';

/**
 * Deleting an account (task 5.39). Asking for it signs the player out
 * everywhere and shuts their hall; for `LEAVE_DAYS` they can sign in and take
 * it back. Then everything about them goes in one transaction. What
 * others need goes on without them: a trade keeps what changed hands, under an
 * id that is nobody's. What becomes of each table is in `keeping.ts`, and
 * `leaving.test.ts` looks whether it is so.
 */

/** The player of somebody who is signed in, whether or not they are leaving. */
async function playerOf(db: Database, userId: string) {
  const [found] = await db
    .select({ id: players.id, name: players.name, leavesAt: players.leavesAt })
    .from(accounts)
    .innerJoin(players, eq(players.accountId, accounts.id))
    .where(and(eq(accounts.provider, 'auth'), eq(accounts.subject, userId)));
  return found;
}

/** Asks for an account to be deleted. `typed` is the player's name, as they wrote it. */
export async function askToLeave(
  db: Database,
  userId: string,
  typed: string,
): Promise<{ ok: true; playerId: string; at: Date } | { ok: false; problem: 'gone' | 'typed' }> {
  const player = await playerOf(db, userId);
  if (!player) return { ok: false, problem: 'gone' };
  if (!isOwnName(typed, player.name ?? '')) return { ok: false, problem: 'typed' };
  return moving(db, [player.id], async (tx) => {
    const [set] = await tx
      .update(players)
      // Asked for again, the day stays as it was.
      .set({
        leavesAt: sql`coalesce(${players.leavesAt}, now() + make_interval(days => ${LEAVE_DAYS}))`,
      })
      .where(eq(players.id, player.id))
      .returning({ at: players.leavesAt });
    if (!set?.at) throw new Error('A player who leaves must have a day to go');
    await tx.delete(authSession).where(eq(authSession.userId, userId));
    return { ok: true, playerId: player.id, at: set.at };
  });
}

/** Takes it back. Says whether there was anything to take back. */
export async function stay(db: Database, userId: string): Promise<boolean> {
  const player = await playerOf(db, userId);
  if (!player) return false;
  const kept = await db
    .update(players)
    .set({ leavesAt: null })
    .where(and(eq(players.id, player.id), isNotNull(players.leavesAt)))
    .returning({ id: players.id });
  return kept.length > 0;
}

/** What stands in place of a player who has left, wherever something of theirs has to stay. */
const NOBODY = 'Somebody who has left';

/**
 * Deletes a player and their sign-in, whole or not at all. With `due`, only if
 * their day has come and they have not taken it back meanwhile.
 */
export async function deletePlayer(
  db: Database,
  playerId: string,
  key: Buffer,
  due = false,
): Promise<boolean> {
  return moving(db, [playerId], async (tx) => {
    const [found] = await tx
      .select({
        accountId: accounts.id,
        provider: accounts.provider,
        userId: accounts.subject,
        isDue: sql<boolean>`coalesce(${players.leavesAt} <= now(), false)`,
      })
      .from(players)
      .innerJoin(accounts, eq(accounts.id, players.accountId))
      .where(eq(players.id, playerId));
    if (!found || (due && !found.isDue)) return false;
    const { accountId, userId } = found;
    const signsIn = found.provider === 'auth';
    if (signsIn) await keepBars(tx, { playerId, userId }, key);

    // Out of their guild as anybody leaves one: their fish come home, and it gets another founder, or ends.
    const [member] = await tx
      .select({ guildId: guildMembers.guildId })
      .from(guildMembers)
      .where(eq(guildMembers.playerId, playerId));
    if (member) await leaveIn(tx, playerId, member.guildId);
    await tx.update(guilds).set({ heirId: null, heirAt: null }).where(eq(guilds.heirId, playerId));
    await tx
      .update(guildNews)
      .set({ about: null })
      .where(sql`${guildNews.about} ->> 'by' = ${playerId}`);
    await tx
      .update(guildResults)
      .set({ fish: sql`${guildResults.fish} - 'by'` })
      .where(sql`${guildResults.fish} ->> 'by' = ${playerId}`);

    // One id for all they traded, so that a copied thing can still be followed. It is written nowhere else.
    const nobody = randomUUID();
    await tx.update(trades).set({ aId: nobody }).where(eq(trades.aId, playerId));
    await tx.update(trades).set({ bId: nobody }).where(eq(trades.bId, playerId));
    await tx.update(stallSales).set({ sellerId: nobody }).where(eq(stallSales.sellerId, playerId));
    await tx.update(stallSales).set({ buyerId: nobody }).where(eq(stallSales.buyerId, playerId));
    await tx.update(ownerLog).set({ playerId: nobody }).where(eq(ownerLog.playerId, playerId));

    // A report of somebody else stays, for whoever judges it: without who sent it, and without their lines.
    const theirs = sql`jsonb_build_object('name', ${NOBODY}::text, 'playerId', null, 'text', '', 'at', line -> 'at')`;
    await tx
      .update(reports)
      .set({
        context: sql`(select jsonb_agg(case when line ->> 'playerId' = ${playerId} then ${theirs} else line end order by nth)
          from jsonb_array_elements(${reports.context}) with ordinality as l(line, nth))`,
      })
      .where(sql`${reports.context} @> ${JSON.stringify([{ playerId }])}::jsonb`);

    if (signsIn) {
      const [user] = await tx
        .select({ email: authUser.email })
        .from(authUser)
        .where(eq(authUser.id, userId));
      if (user) {
        const address = user.email.replace(/[\\%_]/g, '\\$&');
        await tx
          .delete(authVerification)
          .where(
            or(
              eq(authVerification.identifier, user.email),
              like(authVerification.identifier, `%-otp-${address}`),
            ),
          );
      }
      await tx.update(ownerLog).set({ byId: nobody }).where(eq(ownerLog.byId, userId));
      await tx.delete(authUser).where(eq(authUser.id, userId));
    }
    await tx.delete(serverNotes).where(eq(serverNotes.key, whereKey(playerId)));
    // With it goes the player, and everything that is theirs.
    await tx.delete(accounts).where(eq(accounts.id, accountId));
    return true;
  });
}

/** Deletes everybody whose day has come. One that fails is told, and tried again the next time. */
export async function deleteDue(
  db: Database,
  key: Buffer,
  failed: (error: unknown) => void,
): Promise<number> {
  const due = await db
    .select({ id: players.id })
    .from(players)
    .where(lte(players.leavesAt, sql`now()`));
  let gone = 0;
  for (const { id } of due) {
    try {
      if (await deletePlayer(db, id, key, true)) gone++;
    } catch (error) {
      failed(error);
    }
  }
  return gone;
}
