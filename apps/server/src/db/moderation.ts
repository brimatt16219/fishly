import { randomInt, randomUUID } from 'node:crypto';
import { guildNameKey } from '@fishly/shared';
import type { GainsView, OwnerDeed, OwnerProblem } from '@fishly/shared/owner';
import { and, eq, gte, inArray, isNull, lt, type SQL, sql } from 'drizzle-orm';
import { WATCH } from '../watching/signs.ts';
import { pruneBars } from './bars.ts';
import { accountOf } from './characters.ts';
import type { Database, Transaction } from './database.ts';
import { databaseCode, idOf, moving, type Who } from './moving.ts';
import { coinsChange } from './PlayerStore.ts';
import { type SanctionRow, type Taken, takenOf } from './sanctions.ts';
import {
  accounts,
  authSession,
  authUser,
  authVerification,
  guildMembers,
  guilds,
  items,
  ledger,
  notes,
  ownerLog,
  players,
  reports,
  sanctions,
} from './schema.ts';
import { callJoke, jokeCalled } from './switches.ts';
import { decide } from './watch.ts';

/**
 * What the owner does (task 4.14). Every deed is one transaction with its line
 * in `owner_log`, so neither is ever there without the other. Who may do
 * any of this is decided before it gets here (`owner/ownerRoutes.ts`).
 */

/** It was not done, and nothing was changed. */
export class NotDone extends Error {
  readonly why: OwnerProblem;
  constructor(why: OwnerProblem) {
    super(`The owner's deed was not done: ${why}`);
    this.why = why;
  }
}

type Of<K extends OwnerDeed['do']> = Extract<OwnerDeed, { do: K }>;

async function log(
  tx: Transaction,
  byId: string,
  did: string,
  playerId: string | null,
  about: object = {},
): Promise<void> {
  await tx.insert(ownerLog).values({ byId, did, playerId, about });
}

/** Closes open reports about one player, or about anybody if none is named. Gives how many. */
async function close(
  tx: Transaction,
  ids: readonly string[],
  status: 'acted' | 'dismissed',
  playerId?: string,
): Promise<string[]> {
  if (ids.length === 0) return [];
  const closed = await tx
    .update(reports)
    .set({ status, closedAt: sql`now()` })
    .where(
      and(
        inArray(reports.id, [...ids]),
        eq(reports.status, 'open'),
        playerId === undefined ? undefined : eq(reports.reportedId, playerId),
      ),
    )
    .returning({ id: reports.id });
  return closed.map(({ id }) => id);
}

/** Whether the player is there, and is called what was typed, whatever the capitals. */
async function named(tx: Database | Transaction, playerId: string, typed?: string): Promise<void> {
  const [player] = await tx
    .select({ name: players.name })
    .from(players)
    .where(eq(players.id, playerId));
  if (!player) throw new NotDone('gone');
  if (typed === undefined) return;
  // A stand-in of development has no name of its own.
  const wanted = player.name ?? 'Unnamed player';
  if (typed.trim().toLowerCase() !== wanted.toLowerCase()) throw new NotDone('typed');
}

/** Whether what was typed is a player's name, asked before anything is begun. */
export async function isNamed(db: Database, playerId: string, typed: string): Promise<boolean> {
  try {
    await named(db, playerId, typed);
    return true;
  } catch (error) {
    if (error instanceof NotDone && error.why === 'typed') return false;
    throw error;
  }
}

/** As `moving`, with a player who is not there told apart from a fault. */
async function onPlayer<T>(
  db: Database,
  who: Who,
  run: (tx: Transaction) => Promise<T>,
): Promise<T> {
  if ((await db.$count(players, eq(players.id, idOf(who)))) === 0) throw new NotDone('gone');
  return moving(db, [who], run);
}

/** Gives a warning, a mute, a suspension, a ban or a place off the boards. Says whether it was new. */
export async function give(db: Database, byId: string, deed: Of<'give'>): Promise<boolean> {
  const { id, playerId, kind, why, said, hours } = deed;
  const ends = kind === 'mute' || kind === 'suspension';
  if (ends !== (hours !== undefined)) throw new NotDone('bad');
  return onPlayer(db, playerId, async (tx) => {
    await named(tx, playerId, kind === 'ban' ? (deed.typed ?? '') : undefined);
    const made = await tx
      .insert(sanctions)
      .values({
        id,
        accountId: accountOf(playerId),
        playerId,
        kind,
        why,
        said,
        until: hours === undefined ? null : sql`now() + make_interval(hours => ${hours})`,
      })
      .onConflictDoNothing()
      .returning({ id: sanctions.id });
    if (made.length === 0) return false;
    const closed = await close(tx, deed.reports, 'acted', playerId);
    await log(tx, byId, 'give', playerId, {
      id,
      kind,
      why,
      ...(hours !== undefined && { hours }),
      ...(closed.length > 0 && { reports: closed }),
    });
    return true;
  });
}

/** Coins that came for fish: what a script earns. Quests, prizes and the aquarium's earnings are left out. */
const forFish: SQL = sql`(${ledger.reason} like 'sold %' or ${ledger.reason} like 'request of %')`;

const caughtSince = (playerId: string, since: Date) =>
  and(
    eq(items.playerId, playerId),
    eq(items.kind, 'fish'),
    gte(items.createdAt, since),
    // One that ever changed hands is left alone: it was somebody else's, or it went through them.
    isNull(items.tradedAt),
  );

/**
 * What can soundly be taken back since a day: the coins got for fish, as far
 * as the player still has them, and the fish they caught themselves and never
 * traded. Nothing that another player has is ever touched: a fish that was
 * traded away stays with whoever has it, and what came for it stays too. XP
 * and the book are not logged by day, so they stay as well.
 */
export async function gainsOf(
  db: Database | Transaction,
  playerId: string,
  since: Date,
): Promise<GainsView> {
  const [sold] = await db
    .select({ got: sql<number>`coalesce(sum(${ledger.change}), 0)::float8` })
    .from(ledger)
    .where(and(eq(ledger.playerId, playerId), gte(ledger.createdAt, since), forFish));
  const [player] = await db
    .select({ coins: players.coins })
    .from(players)
    .where(eq(players.id, playerId));
  if (!player) throw new NotDone('gone');
  const got = Math.max(0, sold?.got ?? 0);
  // What an earlier taking took already is not taken twice.
  const [before] = await db
    .select({
      taken: sql<number>`coalesce(sum((${sanctions.taken} ->> 'coins')::float8), 0)::float8`,
    })
    .from(sanctions)
    .where(
      and(
        eq(sanctions.playerId, playerId),
        eq(sanctions.kind, 'gains'),
        isNull(sanctions.liftedAt),
        gte(sanctions.givenAt, since),
      ),
    );
  const left = Math.max(0, got - (before?.taken ?? 0));
  return {
    since: since.getTime(),
    got,
    coins: Math.min(left, player.coins),
    fish: await db.$count(items, caughtSince(playerId, since)),
  };
}

/** A cheater's first time: the gains go, and with them their place on the boards. The player's seat must be ours. */
export async function takeGains(
  db: Database,
  byId: string,
  who: Who,
  deed: Of<'gains'>,
): Promise<boolean> {
  const playerId = idOf(who);
  const since = new Date(deed.since);
  return onPlayer(db, who, async (tx) => {
    await named(tx, playerId, deed.typed);
    const row = { accountId: accountOf(playerId), playerId, why: 'cheating', said: deed.said };
    const made = await tx
      .insert(sanctions)
      .values({ id: deed.id, kind: 'gains', ...row })
      .onConflictDoNothing()
      .returning({ id: sanctions.id });
    if (made.length === 0) return false;
    // Worked out before this row counts for anything: it has taken nothing yet.
    const { coins } = await gainsOf(tx, playerId, since);
    const fish = await tx.delete(items).where(caughtSince(playerId, since)).returning();
    if (coins > 0) await coinsChange(tx, playerId, -coins, 'gains taken back');
    const taken: Taken = { coins, fish };
    await tx.update(sanctions).set({ taken }).where(eq(sanctions.id, deed.id));
    const off = await tx.$count(
      sanctions,
      and(
        eq(sanctions.accountId, accountOf(playerId)),
        eq(sanctions.kind, 'boards'),
        isNull(sanctions.liftedAt),
      ),
    );
    if (off === 0) {
      await tx.insert(sanctions).values({ id: randomUUID(), kind: 'boards', ...row, said: '' });
    }
    const closed = await close(tx, deed.reports, 'acted', playerId);
    await log(tx, byId, 'gains', playerId, {
      id: deed.id,
      since: since.toISOString(),
      coins,
      fish: fish.length,
      ...(closed.length > 0 && { reports: closed }),
    });
    return true;
  });
}

const TRIES = 6;

/** Takes a bad name off a player: they get a plain one, and may choose another at once. */
export async function resetName(
  db: Database,
  byId: string,
  { id, playerId, said, reports: about }: Of<'name'>,
): Promise<boolean> {
  for (let tried = 1; ; tried++) {
    const now = `Angler_${randomInt(10_000, 1_000_000)}`;
    try {
      return await onPlayer(db, playerId, async (tx) => {
        const [player] = await tx
          .select({ was: players.name, changedAt: players.nameChangedAt })
          .from(players)
          .where(eq(players.id, playerId));
        // A development stand-in has no name to take.
        if (!player?.was) throw new NotDone('gone');
        const taken: Taken = {
          was: player.was,
          now,
          changedAt: player.changedAt?.toISOString() ?? null,
        };
        const made = await tx
          .insert(sanctions)
          .values({
            id,
            accountId: accountOf(playerId),
            playerId,
            kind: 'name',
            why: 'name',
            said,
            taken,
          })
          .onConflictDoNothing()
          .returning({ id: sanctions.id });
        if (made.length === 0) return false;
        await tx
          .update(players)
          .set({ name: now, nameChangedAt: null })
          .where(eq(players.id, playerId));
        const closed = await close(tx, about, 'acted', playerId);
        await log(tx, byId, 'name', playerId, {
          id,
          ...(closed.length > 0 && { reports: closed }),
        });
        return true;
      });
    } catch (error) {
      if (tried >= TRIES || databaseCode(error) !== '23505') throw error;
    }
  }
}

/** Whose a word is, and what kind, for whoever has to make room before it is undone. */
export async function wordNamed(db: Database, id: string): Promise<SanctionRow | undefined> {
  const [row] = await db.select().from(sanctions).where(eq(sanctions.id, id));
  return row;
}

/** Undoes a word, once. Gains and names go back; for gains the player's seat must be ours. */
export async function lift(db: Database, byId: string, who: Who, id: string): Promise<SanctionRow> {
  const playerId = idOf(who);
  try {
    return await onPlayer(db, who, async (tx) => {
      const [row] = await tx
        .update(sanctions)
        .set({ liftedAt: sql`now()` })
        .where(
          and(eq(sanctions.id, id), eq(sanctions.playerId, playerId), isNull(sanctions.liftedAt)),
        )
        .returning();
      if (!row) throw new NotDone('gone');
      const { coins = 0, fish = [], was, now, changedAt } = takenOf(row);
      if (coins > 0) await coinsChange(tx, playerId, coins, 'gains given back');
      if (fish.length > 0) await tx.insert(items).values(fish.map(inTheBag));
      if (was !== undefined && now !== undefined) {
        // Not if they have chosen another since: that one is theirs to keep.
        await tx
          .update(players)
          .set({ name: was, nameChangedAt: changedAt ? new Date(changedAt) : null })
          .where(and(eq(players.id, playerId), eq(players.name, now)));
      }
      await log(tx, byId, 'lift', playerId, { id, kind: row.kind });
      return row;
    });
  } catch (error) {
    // The old name went to somebody else in the meantime.
    if (databaseCode(error) === '23505') throw new NotDone('taken');
    throw error;
  }
}

/** A fish that was taken, as it goes back: the same one, in the bag. Its tank may be gone or full. */
function inTheBag(kept: Record<string, unknown>): typeof items.$inferInsert {
  const row = kept as unknown as typeof items.$inferSelect;
  return {
    ...row,
    createdAt: new Date(row.createdAt),
    tradedAt: null,
    caughtBy: null,
    tankId: null,
    guildId: null,
  };
}

/** Puts reports away as nothing to act on. */
export async function dismiss(db: Database, byId: string, ids: readonly string[]): Promise<void> {
  await db.transaction(async (tx) => {
    const closed = await close(tx, ids, 'dismissed');
    if (closed.length === 0) throw new NotDone('gone');
    await log(tx, byId, 'close', null, { reports: closed });
  });
}

/** Has every sea be merry for an hour, or stops it. One that is on has to end before the next. */
export async function joke(db: Database, byId: string, id: string | undefined): Promise<void> {
  await db.transaction(async (tx) => {
    // Two presses at once are one after the other here.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('joke'))`);
    const on = await jokeCalled(tx);
    if (id !== undefined && on) throw new NotDone('on');
    if (id === undefined && !on) throw new NotDone('gone');
    await callJoke(tx, id);
    await log(tx, byId, 'joke', null, { joke: id ?? on?.id, ends: id === undefined });
  });
}

/** Letters made of a number, for a name and a tag that nobody has. */
const lettersOf = (n: number, count: number): string =>
  Array.from({ length: count }, (_, i) =>
    String.fromCharCode(65 + (Math.floor(n / 26 ** i) % 26)),
  ).join('');

/**
 * Takes a bad name, tag and crest off a guild. Its founder may choose again
 * after the usual thirty days. Without `byId` it is `pnpm guild`, which is
 * not in the log of the page.
 */
export async function resetGuild(
  db: Database,
  guildId: string,
  byId?: string,
  about: readonly string[] = [],
): Promise<{ name: string; tag: string }> {
  for (let tried = 1; ; tried++) {
    const n = randomInt(0, 26 ** 4);
    // Spelled with letters nobody chose; X first, so that it makes no word.
    const name = `Guild X${lettersOf(n, 4).toLowerCase()}`;
    const plain = { name, nameKey: guildNameKey(name), tag: `X${lettersOf(n, 3)}` };
    try {
      await db.transaction(async (tx) => {
        const done = await tx
          .update(guilds)
          .set({ ...plain, crest: 'round/shell/0/9', renamedAt: sql`now()` })
          .where(and(eq(guilds.id, guildId), isNull(guilds.endedAt)))
          .returning({ id: guilds.id });
        if (done.length === 0) throw new NotDone('gone');
        const closed = await close(tx, about, 'acted');
        if (byId) await log(tx, byId, 'guild', null, { guildId, reports: closed });
      });
      return { name, tag: plain.tag };
    } catch (error) {
      if (tried >= TRIES || databaseCode(error) !== '23505') throw error;
    }
  }
}

/** A person's word on somebody the watch has flagged, with its line in the log. */
export async function judge(
  db: Database,
  byId: string,
  { playerId, state }: Of<'watch'>,
): Promise<void> {
  await onPlayer(db, playerId, async (tx) => {
    await decide(tx, playerId, state, state === 'cleared' ? WATCH.clearedDays : undefined);
    await log(tx, byId, 'watch', playerId, { state });
  });
}

/** Puts a note away, or takes it out again. */
export async function putAway(db: Database, id: string, read: boolean): Promise<void> {
  const done = await db
    .update(notes)
    .set({ readAt: read ? sql`now()` : null })
    .where(eq(notes.id, id))
    .returning({ id: notes.id });
  if (done.length === 0) throw new NotDone('gone');
}

/** The guild a player is in, if any. */
export async function guildOf(db: Database, playerId: string): Promise<string | undefined> {
  const [row] = await db
    .select({ id: guildMembers.guildId })
    .from(guildMembers)
    .where(eq(guildMembers.playerId, playerId));
  return row?.id;
}

/** The players of the owners themselves, to whom nothing can be done from the page. */
export async function playersOf(
  db: Database,
  owners: ReadonlySet<string>,
): Promise<ReadonlySet<string>> {
  if (owners.size === 0) return new Set();
  const rows = await db
    .select({ id: players.id })
    .from(players)
    .innerJoin(accounts, eq(accounts.id, players.accountId))
    .innerJoin(authUser, and(eq(accounts.provider, 'auth'), eq(accounts.subject, authUser.id)))
    .where(inArray(sql`lower(${authUser.email})`, [...owners]));
  return new Set(rows.map(({ id }) => id));
}

/** Days somebody may take over the age check and a name after they first signed in. */
export const UNFINISHED_DAYS = 30;

/**
 * Forgets sign-ins that are over, codes that nobody used, and the address of
 * whoever signed in once and never went on to have a player.
 */
async function pruneSignIns(db: Database, now: Date): Promise<void> {
  await db.delete(authSession).where(lt(authSession.expiresAt, now));
  await db.delete(authVerification).where(lt(authVerification.expiresAt, now));
  const long = new Date(now.getTime() - UNFINISHED_DAYS * 24 * 60 * 60_000);
  await db.delete(authUser).where(
    and(
      lt(authUser.createdAt, long),
      sql`not exists (select 1 from ${accounts}
        where ${accounts.provider} = 'auth' and ${accounts.subject} = ${authUser.id})`,
      // Somebody who is signed in now is only slow.
      sql`not exists (select 1 from ${authSession} where ${authSession.userId} = ${authUser.id})`,
    ),
  );
}

/** Days a report, with the chat round it, is kept after it was dealt with: long enough for an appeal. */
export const REPORT_DAYS = 90;
/** Days a note is kept after it was put away, and at the most. */
export const NOTE_DAYS = 90;
export const NOTE_MOST_DAYS = 365;
/** Days the counts of what happens in the game are kept. */
export const TALLY_DAYS = 400;

/** Deletes what has been kept long enough. */
export async function pruneModeration(db: Database, now = new Date()): Promise<void> {
  await pruneBars(db, now);
  await pruneSignIns(db, now);
  const before = (days: number): string =>
    new Date(now.getTime() - days * 24 * 60 * 60_000).toISOString();
  await db.execute(
    sql`delete from reports where status <> 'open' and closed_at < ${before(REPORT_DAYS)}::timestamptz`,
  );
  await db.execute(sql`delete from notes where read_at < ${before(NOTE_DAYS)}::timestamptz
    or created_at < ${before(NOTE_MOST_DAYS)}::timestamptz`);
  await db.execute(
    sql`delete from tallies where day < (${before(TALLY_DAYS)}::timestamptz at time zone 'utc')::date`,
  );
}
