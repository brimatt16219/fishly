import { levelAt, MOST_CHARACTERS } from '@fishly/shared';
import { and, asc, eq, isNull, or, type SQL, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { databaseCode } from './moving.ts';
import { accounts, players, sanctions } from './schema.ts';

/**
 * The characters of an account (task 5.130). A row of `players` is one of them:
 * what it has is its own. What belongs to whoever plays them is kept by the
 * account: who their friends are, whom they have blocked, their privacy and
 * what the owner has said of them.
 */

/** The account a character is of. */
export const accountOf = (playerId: string | SQL): SQL<string> =>
  sql<string>`(select o.account_id from players o where o.id = ${playerId})`;

/** Of two characters, whether one person has both. */
export async function areOneAccount(
  db: Database | Transaction,
  a: string,
  b: string,
): Promise<boolean> {
  if (a === b) return true;
  return (
    (await db.$count(players, and(eq(players.id, a), eq(players.accountId, accountOf(b))))) > 0
  );
}

/**
 * By which character others know an account: the one that is played, or was last.
 * Nothing for an account whose characters are all gone.
 */
export const faceOf = (accountId: SQL): SQL<string> => sql<string>`(
  select f.id from players f join accounts fa on fa.id = f.account_id
  where f.account_id = ${accountId}
  order by f.leaves_at is not null, (f.id = fa.playing) is not true, f.last_seen_at desc, f.id limit 1)`;

/** The ids of all characters of an account, as a list in JSON. */
export const idsOf = (accountId: SQL): SQL<string[]> =>
  sql<
    string[]
  >`(select coalesce(json_agg(c.id), '[]'::json) from players c where c.account_id = ${accountId})`;

/** All characters of the account that one of them is of, itself among them. */
export async function charactersBeside(
  db: Database | Transaction,
  playerId: string,
): Promise<string[]> {
  const rows = await db
    .select({ id: players.id })
    .from(players)
    .where(eq(players.accountId, accountOf(playerId)));
  return rows.map(({ id }) => id);
}

/** The account of somebody who is signed in. */
export const ofSignIn = (userId: string) =>
  and(eq(accounts.provider, 'auth'), eq(accounts.subject, userId));

/** One character, as the page's choice shows it. */
export interface Character {
  id: string;
  name: string;
  look: unknown;
  level: number;
  seenAt: Date;
  /** When this one is deleted, if that was asked for. */
  leavesAt: Date | null;
}

/** The characters of an account, the oldest first, so that each keeps its place. */
export async function listCharacters(
  db: Database | Transaction,
  accountId: string,
  levels: Parameters<typeof levelAt>[1],
): Promise<Character[]> {
  const rows = await db
    .select({
      id: players.id,
      name: players.name,
      look: players.look,
      xp: players.xp,
      seenAt: players.lastSeenAt,
      leavesAt: players.leavesAt,
    })
    .from(players)
    .where(eq(players.accountId, accountId))
    .orderBy(asc(players.createdAt), asc(players.id));
  return rows.map(({ xp, name, ...row }) => ({
    ...row,
    name: name ?? '',
    level: levelAt(xp, levels).level,
  }));
}

/** Who is to be played from now on. Gives who was until now, or nothing if that one cannot be. */
export async function choose(
  db: Database,
  userId: string,
  playerId: string,
): Promise<{ before: string | null } | undefined> {
  return db.transaction(async (tx) => {
    const [account] = await tx
      .select({ id: accounts.id, playing: accounts.playing })
      .from(accounts)
      .where(and(ofSignIn(userId), isNull(accounts.leavesAt)))
      .for('update');
    if (!account) return undefined;
    const theirs = and(
      eq(players.id, playerId),
      eq(players.accountId, account.id),
      isNull(players.leavesAt),
    );
    if ((await tx.$count(players, theirs)) === 0) return undefined;
    await tx.update(accounts).set({ playing: playerId }).where(eq(accounts.id, account.id));
    return { before: account.playing };
  });
}

/** Why no other character was made. */
export type NotMade = 'taken' | 'most' | 'held' | 'not-set-up';

/**
 * Makes another character, who is the one to be played. The age was checked
 * with the first; the name must already have passed `checkName`.
 */
export async function makeCharacter(
  db: Database,
  userId: string,
  name: string,
  firstRodId: string,
): Promise<{ ok: true; id: string; before: string | null } | { ok: false; problem: NotMade }> {
  try {
    return await db.transaction(async (tx) => {
      // Held to the end: of two asks at once the second counts what the first made.
      const [account] = await tx.select().from(accounts).where(ofSignIn(userId)).for('update');
      if (!account?.ageCheckedAt || account.leavesAt) return { ok: false, problem: 'not-set-up' };
      if ((await tx.$count(players, eq(players.accountId, account.id))) >= MOST_CHARACTERS) {
        return { ok: false, problem: 'most' };
      }
      if ((await tx.$count(sanctions, keepsAway(account.id))) > 0) {
        return { ok: false, problem: 'held' };
      }
      const id = await newCharacter(tx, account.id, firstRodId, name);
      return { ok: true, id, before: account.playing };
    });
  } catch (error) {
    if (databaseCode(error) === '23505') return { ok: false, problem: 'taken' };
    throw error;
  }
}

/** A suspension or a ban that holds for an account now. */
export const keepsAway = (accountId: string): SQL | undefined =>
  and(
    eq(sanctions.accountId, accountId),
    sql`${sanctions.kind} in ('suspension', 'ban')`,
    isNull(sanctions.liftedAt),
    or(isNull(sanctions.until), sql`${sanctions.until} > now()`),
  );

/** Puts a new character into an account whose row is held, and has them be the one that is played. */
export async function newCharacter(
  tx: Transaction,
  accountId: string,
  rodId: string,
  name: string,
): Promise<string> {
  const [made] = await tx
    .insert(players)
    .values({ accountId, rodId, name })
    .returning({ id: players.id });
  if (!made) throw new Error('No player was made');
  await tx.update(accounts).set({ playing: made.id }).where(eq(accounts.id, accountId));
  // What was said of a character who is gone, with no other there to take it, is this one's now.
  await tx
    .update(sanctions)
    .set({ playerId: made.id })
    .where(and(eq(sanctions.accountId, accountId), isNull(sanctions.playerId)));
  return made.id;
}
