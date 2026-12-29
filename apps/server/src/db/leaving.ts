import { randomUUID } from 'node:crypto';
import { isOwnName, LEAVE_DAYS } from '@fishly/shared';
import { and, asc, eq, isNotNull, like, lte, ne, or, type SQL, sql } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';
import { whereKey } from '../social/Social.ts';
import { keepBars } from './bars.ts';
import { accountOf, charactersBeside, ofSignIn } from './characters.ts';
import type { Database, Transaction } from './database.ts';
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
  sanctions,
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
 *
 * One character can go by itself in the same way (task 5.130), and the account stays.
 */

/** The account of somebody who is signed in, whether or not they are leaving, with all its characters. */
async function accountFor(db: Database, userId: string) {
  const rows = await db
    .select({ accountId: accounts.id, id: players.id, name: players.name })
    .from(accounts)
    .leftJoin(players, eq(players.accountId, accounts.id))
    .where(ofSignIn(userId));
  const accountId = rows[0]?.accountId;
  if (!accountId) return undefined;
  const characters = rows.flatMap(({ id, name }) => (id === null ? [] : [{ id, name }]));
  return { accountId, characters };
}

/** Typed by whoever deletes an account in which there is no character, and so no name. */
const NO_NAME_TYPED = 'delete';

/** `players.leavesAt` or `accounts.leavesAt` once asked for. Asked for again, the day stays as it was. */
const dayToGo = (column: PgColumn) =>
  sql`coalesce(${column}, now() + make_interval(days => ${LEAVE_DAYS}))`;

/** Asks for an account to be deleted. `typed` is the name of one of its characters, as the player wrote it. */
export async function askToLeave(
  db: Database,
  userId: string,
  typed: string,
): Promise<{ ok: true; playerIds: string[]; at: Date } | { ok: false; problem: 'gone' | 'typed' }> {
  const found = await accountFor(db, userId);
  if (!found) return { ok: false, problem: 'gone' };
  const { accountId, characters } = found;
  const names = characters.length > 0 ? characters.map(({ name }) => name) : [NO_NAME_TYPED];
  if (!names.some((name) => isOwnName(typed, name ?? ''))) return { ok: false, problem: 'typed' };
  const playerIds = characters.map(({ id }) => id);
  return moving(db, playerIds, async (tx) => {
    const [set] = await tx
      .update(accounts)
      .set({ leavesAt: dayToGo(accounts.leavesAt) })
      .where(eq(accounts.id, accountId))
      .returning({ at: accounts.leavesAt });
    if (!set?.at) throw new Error('An account that goes must have a day to go');
    await tx.delete(authSession).where(eq(authSession.userId, userId));
    return { ok: true, playerIds, at: set.at };
  });
}

/** Takes it back. Says whether there was anything to take back. */
export async function stay(db: Database, userId: string): Promise<boolean> {
  const kept = await db
    .update(accounts)
    .set({ leavesAt: null })
    .where(and(ofSignIn(userId), isNotNull(accounts.leavesAt)))
    .returning({ id: accounts.id });
  return kept.length > 0;
}

/**
 * Asks for one character to be deleted (task 5.130). The account, its other characters and
 * the sign-in stay. It keeps its place until it is gone, and nobody plays it.
 */
export async function askCharacterToLeave(
  db: Database,
  userId: string,
  playerId: string,
  typed: string,
): Promise<{ ok: true; at: Date } | { ok: false; problem: 'gone' | 'typed' }> {
  const character = (await accountFor(db, userId))?.characters.find(({ id }) => id === playerId);
  if (!character) return { ok: false, problem: 'gone' };
  if (!isOwnName(typed, character.name ?? '')) return { ok: false, problem: 'typed' };
  return moving(db, [playerId], async (tx) => {
    const [set] = await tx
      .update(players)
      .set({ leavesAt: dayToGo(players.leavesAt) })
      .where(eq(players.id, playerId))
      .returning({ at: players.leavesAt });
    if (!set?.at) throw new Error('A character that goes must have a day to go');
    return { ok: true, at: set.at };
  });
}

/** Takes that back. Says whether there was anything to take back. */
export async function takeBack(db: Database, userId: string, playerId: string): Promise<boolean> {
  const found = await accountFor(db, userId);
  if (!found?.characters.some(({ id }) => id === playerId)) return false;
  const kept = await db
    .update(players)
    .set({ leavesAt: null })
    .where(and(eq(players.id, playerId), isNotNull(players.leavesAt)))
    .returning({ id: players.id });
  return kept.length > 0;
}

/** What stands in place of a player who has left, wherever something of theirs has to stay. */
const NOBODY = 'Somebody who has left';

/**
 * Takes a character out of all that others have a part in, and forgets what no
 * table's own rules would. What is theirs alone goes with their row. `nobody`: what
 * stands in the logs in their place.
 */
async function letGo(tx: Transaction, playerId: string, nobody: string): Promise<void> {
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
  await tx.delete(serverNotes).where(eq(serverNotes.key, whereKey(playerId)));
}

/**
 * Deletes an account with all its characters and its sign-in, whole or not at all.
 * With `due`, only if its day has come and nobody has taken it back meanwhile.
 */
export async function deleteAccount(
  db: Database,
  accountId: string,
  key: Buffer,
  due = false,
): Promise<boolean> {
  const characters = () =>
    db.select({ id: players.id }).from(players).where(eq(players.accountId, accountId));
  const ids = (await characters()).map(({ id }) => id);
  return moving(db, ids, async (tx) => {
    // Held to the end, so that no character is made in it from here on.
    const [account] = await tx
      .select()
      .from(accounts)
      .where(and(eq(accounts.id, accountId), due ? lte(accounts.leavesAt, sql`now()`) : undefined))
      .for('update');
    if (!account) return false;
    if ((await tx.$count(players, eq(players.accountId, accountId))) !== ids.length) {
      throw new Error('A character was made as its account was being deleted');
    }
    const { provider, subject: userId } = account;
    const signsIn = provider === 'auth';
    if (signsIn) await keepBars(tx, { accountId, userId }, key);
    // One id for all they traded, so that a copied thing can still be followed. It is written nowhere else.
    const nobody = randomUUID();
    for (const id of ids) await letGo(tx, id, nobody);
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
    // With it go the characters, and everything that is theirs.
    await tx.delete(accounts).where(eq(accounts.id, accountId));
    return true;
  });
}

/**
 * Whether a character has to wait with going: its account is banned or suspended, a report
 * about it has yet to be judged, or the watch limits it. Else deleting it would wash that off.
 * It is not played meanwhile, and deleting the whole account waits for nothing.
 */
const hasToWait = (character: SQL): SQL => sql`(
  exists (select 1 from sanctions s where s.account_id = ${accountOf(character)}
    and s.kind in ('suspension', 'ban') and s.lifted_at is null and (s.until is null or s.until > now()))
  or exists (select 1 from reports r where r.reported_id = ${character} and r.status = 'open')
  or exists (select 1 from watch w where w.player_id = ${character}
    and w.state = 'limited' and (w.until is null or w.until > now())))`;

/** Deletes one character whose day has come. The account stays, with what was ever said of it. */
export async function deleteCharacter(db: Database, playerId: string): Promise<boolean> {
  const beside = await charactersBeside(db, playerId);
  return moving(db, beside, async (tx) => {
    const [found] = await tx
      .select({ accountId: players.accountId })
      .from(players)
      .where(
        and(
          eq(players.id, playerId),
          lte(players.leavesAt, sql`now()`),
          sql`not ${hasToWait(sql`${players.id}`)}`,
        ),
      );
    if (!found) return false;
    await letGo(tx, playerId, randomUUID());
    // Warnings, a mute or a place off the boards go on, of another character. Things that
    // were taken cannot go back to somebody else.
    const [other] = await tx
      .select({ id: players.id })
      .from(players)
      .where(and(eq(players.accountId, found.accountId), ne(players.id, playerId)))
      .orderBy(asc(players.createdAt))
      .limit(1);
    await tx
      .update(sanctions)
      .set({
        playerId: other?.id ?? null,
        taken: null,
        readAt: sql`case when ${sanctions.kind} in ('name', 'gains') then coalesce(${sanctions.readAt}, now())
          else ${sanctions.readAt} end`,
      })
      .where(eq(sanctions.playerId, playerId));
    await tx.delete(players).where(eq(players.id, playerId));
    return true;
  });
}

/** Deletes every account and every character whose day has come. One that fails is told, and tried again the next time. */
export async function deleteDue(
  db: Database,
  key: Buffer,
  failed: (error: unknown) => void,
): Promise<number> {
  let gone = 0;
  const each = async (ids: { id: string }[], go: (id: string) => Promise<boolean>) => {
    for (const { id } of ids) {
      try {
        if (await go(id)) gone++;
      } catch (error) {
        failed(error);
      }
    }
  };
  await each(
    await db.select({ id: accounts.id }).from(accounts).where(lte(accounts.leavesAt, sql`now()`)),
    (id) => deleteAccount(db, id, key, true),
  );
  await each(
    await db.select({ id: players.id }).from(players).where(lte(players.leavesAt, sql`now()`)),
    (id) => deleteCharacter(db, id),
  );
  return gone;
}
