import type { GuildJoining, GuildRank, GuildRules } from '@fishly/content';
import {
  type GuildDuty,
  type GuildNews,
  type GuildProblem,
  mayDo,
  mayRemove,
  type Privacy,
  readPrivacy,
} from '@fishly/shared';
import { and, asc, desc, eq, inArray, isNull, ne, or, type SQL, sql } from 'drizzle-orm';
import { accountOf } from './characters.ts';
import type { Database, Transaction } from './database.ts';
import { areBlocked } from './friends.ts';
import { idOf, moving, type Who } from './moving.ts';
import { coinsChange } from './PlayerStore.ts';
import {
  accounts,
  guildAsks,
  guildMembers,
  guildNews,
  guildScores,
  guilds,
  items,
  players,
} from './schema.ts';

/**
 * Guilds in the database: who is in which, and what they may do about it. The
 * rules are asked again here, against what the database has at that moment and
 * under the guild's lock, because the room's own idea of a guild may be some
 * seconds old and other rooms have members of it too.
 */

/** Something a rule stands against. Nothing was changed. */
export class NotDone extends Error {
  readonly why: GuildProblem;
  constructor(why: GuildProblem) {
    super(`Not done: ${why}`);
    this.why = why;
  }
}

/** What a new guild is made with. */
export interface NewGuild {
  name: string;
  nameKey: string;
  tag: string;
  crest: string;
  words: string[];
  joining: GuildJoining;
}

/** Makes a guild with its founder in it, and takes the price. A name or tag in use is refused by its index (23505). */
export async function foundGuild(
  db: Database,
  who: Who,
  made: NewGuild,
  rules: GuildRules,
): Promise<string> {
  return moving(db, [who], async (tx) => {
    const playerId = idOf(who);
    await isFree(tx, playerId, rules.restHours);
    await isKept(tx, made, rules);
    const [guild] = await tx.insert(guilds).values(made).returning({ id: guilds.id });
    if (!guild) throw new Error('A new guild must have a row');
    await tx.insert(guildMembers).values({ playerId, guildId: guild.id, rank: 'founder' });
    await tx.delete(guildAsks).where(eq(guildAsks.playerId, playerId));
    await coinsChange(tx, playerId, -rules.found.coins, 'guild founded');
    return guild.id;
  });
}

/**
 * Puts a player into a guild, if there is a place. The guild's row is the
 * lock for its size. `ask` is the request or invitation this answers, which
 * must still be there; without one the guild must be open.
 */
export async function joinGuild(
  db: Database,
  who: Who,
  guildId: string,
  rules: GuildRules,
  ask?: string,
): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    const [guild] = await tx
      .select({ places: guilds.places, joining: guilds.joining })
      .from(guilds)
      .where(and(eq(guilds.id, guildId), isNull(guilds.endedAt)))
      .for('update');
    if (!guild) throw new NotDone('gone');
    if (!ask && guild.joining !== 'open') throw new NotDone('closed');
    if ((await tx.$count(guildMembers, eq(guildMembers.guildId, guildId))) >= guild.places) {
      throw new NotDone('full');
    }
    await isFree(tx, playerId, rules.restHours);
    // Whatever else they asked for, or were asked, is answered by this.
    const answered = await tx
      .delete(guildAsks)
      .where(eq(guildAsks.playerId, playerId))
      .returning({ id: guildAsks.id, guildId: guildAsks.guildId, kind: guildAsks.kind });
    if (
      ask &&
      !answered.some((row) => row.id === ask && row.guildId === guildId && row.kind !== 'no')
    ) {
      throw new NotDone('gone');
    }
    // The player is the key of the table: somebody in a guild already is refused (23505).
    await tx.insert(guildMembers).values({ playerId, guildId });
    await tx.insert(guildNews).values({ guildId, kind: 'joined', playerId });
  });
}

/** The name and tag of a guild that ended are free only after some months. */
async function isKept(
  tx: Transaction,
  { nameKey, tag }: Pick<NewGuild, 'nameKey' | 'tag'>,
  { keepNameDays }: GuildRules,
): Promise<void> {
  const kept = await tx.$count(
    guilds,
    and(
      or(eq(guilds.nameKey, nameKey), eq(guilds.tag, tag)),
      sql`${guilds.endedAt} > now() - make_interval(days => ${keepNameDays})`,
    ),
  );
  if (kept > 0) throw new NotDone('taken');
}

/** Whether they left their last guild long enough ago. Somebody who was put out need not wait. */
async function isFree(tx: Transaction, playerId: string, restHours: number): Promise<void> {
  const resting = await tx.$count(
    players,
    and(
      eq(players.id, playerId),
      sql`${players.guildLeftAt} > now() - make_interval(hours => ${restHours})`,
    ),
  );
  if (resting > 0) throw new NotDone('rest');
}

/**
 * Out of a guild: by choice, or put out by `by`, somebody of a higher rank.
 * The player's fish come back to their bag, whatever its size.
 */
export async function leaveGuild(
  db: Database,
  who: Who,
  guildId: string,
  by?: { who: Who; aDay: number; month: string },
): Promise<Left> {
  return moving(db, by ? [who, by.who] : [who], (tx) => leaveIn(tx, idOf(who), guildId, by));
}

/** What came of leaving: whether that was the end of the guild, or who has it now, and the fish that came home. */
interface Left {
  ended: boolean;
  founder?: string;
  fish: string[];
}

/** The same inside a transaction that holds the player's row, as when their account is deleted. */
export async function leaveIn(
  tx: Transaction,
  playerId: string,
  guildId: string,
  by?: { who: Who; aDay: number; month: string },
): Promise<Left> {
  await tx.select({ id: guilds.id }).from(guilds).where(eq(guilds.id, guildId)).for('update');
  if (by) await mayPutOut(tx, playerId, guildId, { ...by, playerId: idOf(by.who) });
  const [gone] = await tx
    .delete(guildMembers)
    .where(and(eq(guildMembers.playerId, playerId), eq(guildMembers.guildId, guildId)))
    .returning({ rank: guildMembers.rank });
  if (!gone) throw new NotDone('member');
  // What they kept in the hall is in their bag again.
  const back = await tx
    .update(items)
    .set({ guildId: null, tankId: null })
    .where(and(eq(items.playerId, playerId), eq(items.guildId, guildId)))
    .returning({ id: items.id });
  const fish = back.map(({ id }) => id);
  if (!by) {
    await tx.update(players).set({ guildLeftAt: sql`now()` }).where(eq(players.id, playerId));
  }
  // The page says 'left' of both: who put whom out is for the server to know.
  await tx
    .insert(guildNews)
    .values({ guildId, kind: 'left', playerId, about: by ? { by: idOf(by.who) } : null });
  if (gone.rank !== 'founder') return { ended: false, fish };
  // As `heirOf`: whoever the founder chose, but only once the days of waiting are over. Else somebody
  // with a stolen account could choose, leave, and have given the guild away in a minute.
  const chosen = sql`(select heir_id from guilds where id = ${guildId} and heir_at <= now())`;
  const [heir] = await tx
    .update(guildMembers)
    .set({ rank: 'founder' })
    .where(
      eq(
        guildMembers.playerId,
        sql`(select player_id from guild_members where guild_id = ${guildId}
          order by (player_id = ${chosen}) is true desc, rank = 'officer' desc, joined_at, player_id
          limit 1)`,
      ),
    )
    .returning({ playerId: guildMembers.playerId });
  if (heir) {
    await tx.update(guilds).set({ heirId: null, heirAt: null }).where(eq(guilds.id, guildId));
    return { ended: false, founder: heir.playerId, fish };
  }
  await tx.update(guilds).set({ endedAt: sql`now()` }).where(eq(guilds.id, guildId));
  return { ended: true, fish };
}

/** Whether `by` may put a member out now: by rank as the database has it, and by the day's limit. */
async function mayPutOut(
  tx: Transaction,
  playerId: string,
  guildId: string,
  by: { playerId: string; aDay: number; month: string },
): Promise<void> {
  const ranks = await tx
    .select({ id: guildMembers.playerId, rank: guildMembers.rank })
    .from(guildMembers)
    .where(
      and(
        eq(guildMembers.guildId, guildId),
        inArray(guildMembers.playerId, [playerId, by.playerId]),
      ),
    );
  const rankOf = (id: string) => ranks.find((row) => row.id === id)?.rank as GuildRank | undefined;
  const [theirs, mine] = [rankOf(playerId), rankOf(by.playerId)];
  if (!theirs || !mine || !mayRemove(mine, theirs)) throw new NotDone('rank');
  if (mine !== 'founder') {
    const today = await tx.$count(
      guildNews,
      and(
        eq(guildNews.guildId, guildId),
        eq(guildNews.kind, 'left'),
        sql`${guildNews.about} ->> 'by' = ${by.playerId}`,
        sql`${guildNews.createdAt} > now() - interval '1 day'`,
      ),
    );
    if (today >= by.aDay) throw new NotDone('day');
  }
  // In the last week of a month they still get its trophies (`closeMonth`).
  await tx
    .update(guildScores)
    .set({ putOutAt: sql`now()` })
    .where(
      and(
        eq(guildScores.guildId, guildId),
        eq(guildScores.playerId, playerId),
        eq(guildScores.month, by.month),
      ),
    );
}

// ------------------------------------------------------------ asking and inviting

/** Asks a guild to join it. Whether its people decide has been looked at; here it is only kept once. */
export async function askGuild(db: Database, playerId: string, guildId: string): Promise<void> {
  await db
    .insert(guildAsks)
    .values({ guildId, playerId, kind: 'request' })
    .onConflictDoUpdate({
      target: [guildAsks.guildId, guildAsks.playerId, guildAsks.kind],
      set: { createdAt: sql`now()` },
    });
}

const isFresh = (days: number) =>
  sql`${guildAsks.createdAt} > now() - make_interval(days => ${days})`;

/** How many asks a player, or a guild, has out, and has sent in the last day. */
export async function guildAskCounts(
  db: Database,
  whose: { playerId: string } | { guildId: string },
  { lapseDays }: GuildRules,
): Promise<{ waiting: number; today: number }> {
  const mine =
    'playerId' in whose
      ? and(eq(guildAsks.playerId, whose.playerId), eq(guildAsks.kind, 'request'))
      : and(eq(guildAsks.guildId, whose.guildId), inArray(guildAsks.kind, ['invite', 'no']));
  return {
    waiting: await db.$count(guildAsks, and(mine, ne(guildAsks.kind, 'no'), isFresh(lapseDays))),
    today: await db.$count(guildAsks, and(mine, isFresh(1))),
  };
}

/**
 * Invites a player, unless something on their side is against it: a block
 * either way, their setting, their level, or that they are in a guild. Who
 * invites is told nothing of that. A no to the same guild rests as long as an
 * ask lasts. Says whether the invitation went out.
 */
export async function invite(
  db: Database,
  {
    guildId,
    by,
    playerId,
    isFriend,
  }: { guildId: string; by: string; playerId: string; isFriend: boolean },
  xpNeeded: number,
  { lapseDays }: GuildRules,
): Promise<boolean> {
  const [them] = await db
    .select({ xp: players.xp, privacy: accounts.privacy, guildId: guildMembers.guildId })
    .from(players)
    .innerJoin(accounts, eq(accounts.id, players.accountId))
    .leftJoin(guildMembers, eq(guildMembers.playerId, players.id))
    .where(eq(players.id, playerId));
  if (!them || them.guildId !== null || them.xp < xpNeeded) return false;
  const reach = readPrivacy(them.privacy).guilds;
  if (reach === 'nobody' || (reach === 'friends' && !isFriend)) return false;
  if (await areBlocked(db, by, playerId)) return false;
  const told = and(
    eq(guildAsks.guildId, guildId),
    eq(guildAsks.playerId, playerId),
    eq(guildAsks.kind, 'no'),
  );
  if ((await db.$count(guildAsks, and(told, isFresh(lapseDays)))) > 0) return false;
  await db.delete(guildAsks).where(told);
  await db
    .insert(guildAsks)
    .values({ guildId, playerId, kind: 'invite', byId: by })
    .onConflictDoUpdate({
      target: [guildAsks.guildId, guildAsks.playerId, guildAsks.kind],
      set: { createdAt: sql`now()`, byId: by },
    });
  return true;
}

/** An ask by its id: whose it is, and which guild's. */
export async function guildAsk(
  db: Database,
  id: string,
  { lapseDays }: GuildRules,
): Promise<{ guildId: string; playerId: string; kind: 'request' | 'invite' } | undefined> {
  const [ask] = await db
    .select({ guildId: guildAsks.guildId, playerId: guildAsks.playerId, kind: guildAsks.kind })
    .from(guildAsks)
    .where(and(eq(guildAsks.id, id), ne(guildAsks.kind, 'no'), isFresh(lapseDays)));
  return ask && { ...ask, kind: ask.kind as 'request' | 'invite' };
}

export async function dropAsk(db: Database, id: string): Promise<void> {
  await db.delete(guildAsks).where(eq(guildAsks.id, id));
}

/** A no to an invitation: the row stays as that, so that the same guild cannot ask again and again. */
export async function declineInvite(db: Database, id: string): Promise<void> {
  await db
    .update(guildAsks)
    .set({ kind: 'no', createdAt: sql`now()` })
    .where(and(eq(guildAsks.id, id), eq(guildAsks.kind, 'invite')));
}

/** Drops what two players have between them, once one has blocked the other: invitations either way. */
const isOf = (id: SQL, playerId: string): SQL => sql`${accountOf(id)} = ${accountOf(playerId)}`;
export async function dropInvitesBetween(db: Database, a: string, b: string): Promise<void> {
  await db
    .delete(guildAsks)
    .where(
      or(
        and(isOf(sql`${guildAsks.playerId}`, a), isOf(sql`${guildAsks.byId}`, b)),
        and(isOf(sql`${guildAsks.playerId}`, b), isOf(sql`${guildAsks.byId}`, a)),
      ),
    );
}

// ------------------------------------------------------------ running one

/**
 * A change to a guild by one of its members, under the guild's lock, if their
 * rank allows it as the database has it at this moment.
 */
async function asMember<T>(
  db: Database,
  who: Who,
  guildId: string,
  duty: GuildDuty | undefined,
  run: (tx: Transaction, guild: typeof guilds.$inferSelect, rank: GuildRank) => Promise<T>,
): Promise<T> {
  return moving(db, [who], async (tx) => {
    const [guild] = await tx
      .select()
      .from(guilds)
      .where(and(eq(guilds.id, guildId), isNull(guilds.endedAt)))
      .for('update');
    const [member] = await tx
      .select({ rank: guildMembers.rank })
      .from(guildMembers)
      .where(and(eq(guildMembers.playerId, idOf(who)), eq(guildMembers.guildId, guildId)));
    if (!guild || !member) throw new NotDone('member');
    const rank = member.rank as GuildRank;
    if (duty && !mayDo(rank, duty)) throw new NotDone('rank');
    return run(tx, guild, rank);
  });
}

export { asMember };

export async function setRank(
  db: Database,
  who: Who,
  guildId: string,
  playerId: string,
  rank: 'officer' | 'member',
  { officers }: GuildRules,
): Promise<void> {
  await asMember(db, who, guildId, 'ranks', async (tx) => {
    const inGuild = eq(guildMembers.guildId, guildId);
    if (rank === 'officer') {
      const now = await tx.$count(guildMembers, and(inGuild, eq(guildMembers.rank, 'officer')));
      if (now >= officers) throw new NotDone('full');
    }
    const changed = await tx
      .update(guildMembers)
      .set({ rank })
      .where(
        and(inGuild, eq(guildMembers.playerId, playerId), sql`${guildMembers.rank} <> 'founder'`),
      )
      .returning({ playerId: guildMembers.playerId });
    if (changed.length === 0) throw new NotDone('unknown');
  });
}

/** Chooses who takes over from the founder, days from now, or takes that back. */
export async function chooseHeir(
  db: Database,
  who: Who,
  guildId: string,
  playerId: string | null,
  { handOverDays, taking }: GuildRules,
): Promise<void> {
  await asMember(db, who, guildId, 'hand over', async (tx) => {
    if (playerId !== null) {
      const [member] = await tx
        .select({
          isLong: sql<boolean>`${guildMembers.joinedAt} <= now() - make_interval(days => ${taking.days})`,
        })
        .from(guildMembers)
        .where(
          and(
            eq(guildMembers.guildId, guildId),
            eq(guildMembers.playerId, playerId),
            sql`${guildMembers.rank} <> 'founder'`,
          ),
        );
      if (!member) throw new NotDone('unknown');
      if (!member.isLong) throw new NotDone('days');
    }
    await tx
      .update(guilds)
      .set({
        heirId: playerId,
        heirAt: playerId === null ? null : sql`now() + make_interval(days => ${handOverDays})`,
      })
      .where(eq(guilds.id, guildId));
  });
}

/**
 * Hands a guild on where it is time: to whoever the founder chose, once the
 * days of waiting are over, or because the founder has been away too long.
 * Asked for as somebody opens the guild's page, and once a day for all.
 */
export async function passOn(
  db: Database,
  { absentDays }: GuildRules,
  guildId?: string,
): Promise<string[]> {
  const due = await db
    .select({ id: guilds.id })
    .from(guilds)
    .innerJoin(
      guildMembers,
      and(eq(guildMembers.guildId, guilds.id), eq(guildMembers.rank, 'founder')),
    )
    .innerJoin(players, eq(players.id, guildMembers.playerId))
    .where(
      and(
        guildId === undefined ? undefined : eq(guilds.id, guildId),
        isNull(guilds.endedAt),
        sql`(${guilds.heirAt} <= now() and exists (select 1 from guild_members m
              where m.guild_id = ${guilds.id} and m.player_id = ${guilds.heirId})
          or ${players.lastSeenAt} < now() - make_interval(days => ${absentDays}))`,
      ),
    );
  const passed: string[] = [];
  for (const { id } of due) {
    const done = await db.transaction(async (tx) => {
      const [guild] = await tx.select().from(guilds).where(eq(guilds.id, id)).for('update');
      if (!guild) return false;
      // Looked at again, now that nobody else can change it.
      const members = await tx
        .select({
          playerId: guildMembers.playerId,
          rank: guildMembers.rank,
          isAway: sql<boolean>`${players.lastSeenAt} < now() - make_interval(days => ${absentDays})`,
        })
        .from(guildMembers)
        .innerJoin(players, eq(players.id, guildMembers.playerId))
        .where(eq(guildMembers.guildId, id))
        .orderBy(sql`${guildMembers.rank} = 'officer' desc`, asc(guildMembers.joinedAt));
      const founder = members.find(({ rank }) => rank === 'founder');
      const isDue = guild.heirAt !== null && guild.heirAt <= new Date();
      const chosen = isDue ? members.find(({ playerId }) => playerId === guild.heirId) : undefined;
      // Of those who are still about, or a guild that everybody left alone would only change its sleeper.
      const next =
        chosen ??
        (founder?.isAway
          ? members.find((one) => one.rank !== 'founder' && !one.isAway)
          : undefined);
      if (!founder || !next) return false;
      await tx
        .update(guildMembers)
        .set({ rank: chosen ? 'officer' : 'member' })
        .where(eq(guildMembers.playerId, founder.playerId));
      await tx
        .update(guildMembers)
        .set({ rank: 'founder' })
        .where(eq(guildMembers.playerId, next.playerId));
      await tx.update(guilds).set({ heirId: null, heirAt: null }).where(eq(guilds.id, id));
      await tx.insert(guildNews).values({ guildId: id, kind: 'founder', playerId: next.playerId });
      return true;
    });
    if (done) passed.push(id);
  }
  return passed;
}

/** Gives a guild another name and tag, once in so many days. One in use is refused by its index (23505). */
export async function renameGuild(
  db: Database,
  who: Who,
  guildId: string,
  made: Pick<NewGuild, 'name' | 'nameKey' | 'tag'>,
  rules: GuildRules,
): Promise<void> {
  await asMember(db, who, guildId, 'rename', async (tx, guild) => {
    const rests = rules.renameDays * 24 * 60 * 60_000;
    if (guild.renamedAt && Date.now() - guild.renamedAt.getTime() < rests) {
      throw new NotDone('renamed');
    }
    await isKept(tx, made, rules);
    await tx
      .update(guilds)
      .set({ ...made, renamedAt: sql`now()` })
      .where(eq(guilds.id, guildId));
  });
}

export async function setCrest(db: Database, who: Who, guildId: string, crest: string) {
  await asMember(db, who, guildId, 'crest', async (tx) => {
    await tx.update(guilds).set({ crest }).where(eq(guilds.id, guildId));
    await tx.insert(guildNews).values({ guildId, kind: 'crest', playerId: idOf(who) });
  });
}

export async function setJoining(
  db: Database,
  who: Who,
  guildId: string,
  set: { joining: GuildJoining; words: string[] },
): Promise<void> {
  await asMember(db, who, guildId, 'joining', async (tx) => {
    await tx.update(guilds).set(set).where(eq(guilds.id, guildId));
  });
}

export async function addNews(
  db: Database | Transaction,
  guildId: string,
  kind: GuildNews['kind'],
  playerId?: string,
  about?: unknown,
): Promise<void> {
  await db.insert(guildNews).values({ guildId, kind, playerId: playerId ?? null, about });
}

// ------------------------------------------------------------ reading

/** The guild a player is in, if any. */
export async function membershipOf(
  db: Database,
  playerId: string,
): Promise<{ guildId: string; rank: GuildRank } | undefined> {
  const [member] = await db
    .select({ guildId: guildMembers.guildId, rank: guildMembers.rank })
    .from(guildMembers)
    .where(eq(guildMembers.playerId, playerId));
  return member && { ...member, rank: member.rank as GuildRank };
}

/** A member, as the server knows them: the page is sent some of it, and never the id. */
export interface MemberRow {
  playerId: string;
  name: string | null;
  privacy: Privacy;
  rank: GuildRank;
  joinedAt: number;
  points: number;
}

/** A guild with everything its page shows. */
export interface GuildRow {
  guild: typeof guilds.$inferSelect;
  members: MemberRow[];
  /** How many of them played lately, by whom a new goal of the week is sized. */
  active: number;
  asks: { id: string; name: string | null; kind: 'request' | 'invite' }[];
  news: {
    id: number;
    at: number;
    kind: string;
    playerId: string | null;
    name: string | null;
    about: unknown;
  }[];
}

const NEWS_SHOWN = 20;
export const NEWS_KEPT = 50;

export async function readGuild(
  db: Database,
  guildId: string,
  month: string,
  { lapseDays, goal }: GuildRules,
): Promise<GuildRow | undefined> {
  const [guild] = await db
    .select()
    .from(guilds)
    .where(and(eq(guilds.id, guildId), isNull(guilds.endedAt)));
  if (!guild) return undefined;
  const members = await db
    .select({
      playerId: guildMembers.playerId,
      name: players.name,
      privacy: accounts.privacy,
      rank: guildMembers.rank,
      joinedAt: guildMembers.joinedAt,
      points: sql<number>`coalesce(${guildScores.points}, 0)::int`,
      isActive: sql<boolean>`${players.lastSeenAt} > now() - make_interval(days => ${goal.activeDays})`,
    })
    .from(guildMembers)
    .innerJoin(players, eq(players.id, guildMembers.playerId))
    .innerJoin(accounts, eq(accounts.id, players.accountId))
    .leftJoin(
      guildScores,
      and(
        eq(guildScores.guildId, guildMembers.guildId),
        eq(guildScores.playerId, guildMembers.playerId),
        eq(guildScores.month, month),
      ),
    )
    .where(eq(guildMembers.guildId, guildId))
    .orderBy(asc(guildMembers.joinedAt), asc(guildMembers.playerId));
  const asks = await db
    .select({ id: guildAsks.id, name: players.name, kind: guildAsks.kind })
    .from(guildAsks)
    .innerJoin(players, eq(players.id, guildAsks.playerId))
    .where(and(eq(guildAsks.guildId, guildId), ne(guildAsks.kind, 'no'), isFresh(lapseDays)))
    .orderBy(asc(guildAsks.createdAt));
  const news = await db
    .select({
      id: guildNews.id,
      at: guildNews.createdAt,
      kind: guildNews.kind,
      playerId: guildNews.playerId,
      name: players.name,
      about: guildNews.about,
    })
    .from(guildNews)
    .leftJoin(players, eq(players.id, guildNews.playerId))
    .where(eq(guildNews.guildId, guildId))
    .orderBy(desc(guildNews.id))
    .limit(NEWS_SHOWN);
  return {
    guild,
    active: members.filter(({ isActive }) => isActive).length,
    members: members.map(({ isActive: _isActive, ...member }) => ({
      ...member,
      privacy: readPrivacy(member.privacy),
      rank: member.rank as GuildRank,
      joinedAt: member.joinedAt.getTime(),
    })),
    asks: asks.map((ask) => ({ ...ask, kind: ask.kind as 'request' | 'invite' })),
    news: news.map((one) => ({ ...one, at: one.at.getTime() })),
  };
}

/** A guild as anybody may see it. */
export interface CardRow {
  id: string;
  name: string;
  tag: string;
  crest: string;
  words: string[];
  joining: GuildJoining;
  members: number;
  places: number;
  rating: number;
}

const card = (month: string) => ({
  id: guilds.id,
  name: guilds.name,
  tag: guilds.tag,
  crest: guilds.crest,
  words: guilds.words,
  joining: sql<GuildJoining>`${guilds.joining}`,
  places: guilds.places,
  members: sql<number>`(select count(*)::int from guild_members m where m.guild_id = ${guilds.id})`,
  rating: sql<number>`(select coalesce(sum(s.points), 0)::int from guild_scores s
    join guild_members m on m.player_id = s.player_id and m.guild_id = s.guild_id
    where s.guild_id = ${guilds.id} and s.month = ${month})`,
});

/** Guilds shown at once in the list to join one from. */
const LISTED = 20;

/**
 * Guilds to join: by the beginning of their name or by their tag; or with no
 * words, those with a place, somebody who played this week, and an open door,
 * in an order that is another each day, so that small ones are seen too.
 */
export async function findGuilds(
  db: Database,
  words: string,
  { month, day }: { month: string; day: number },
): Promise<CardRow[]> {
  const key = words.replaceAll(' ', '').toLowerCase();
  const shown = card(month);
  return db
    .select(shown)
    .from(guilds)
    .where(
      and(
        isNull(guilds.endedAt),
        key
          ? or(sql`starts_with(${guilds.nameKey}, ${key})`, eq(guilds.tag, key.toUpperCase()))
          : and(
              sql`${guilds.joining} <> 'closed'`,
              sql`${shown.members} < ${guilds.places}`,
              sql`exists (select 1 from guild_members m join players p on p.id = m.player_id
                where m.guild_id = ${guilds.id} and p.last_seen_at > now() - interval '7 days')`,
            ),
      ),
    )
    .orderBy(key ? asc(guilds.nameKey) : sql`md5(${guilds.id}::text || ${String(day)})`)
    .limit(LISTED);
}

export async function guildCard(
  db: Database,
  guildId: string,
  month: string,
): Promise<CardRow | undefined> {
  const [found] = await db
    .select(card(month))
    .from(guilds)
    .where(and(eq(guilds.id, guildId), isNull(guilds.endedAt)));
  return found;
}

/** The invitations that wait for a player, newest first, and the asks they have out themself. */
export async function guildAsksOf(
  db: Database,
  playerId: string,
  month: string,
  { lapseDays }: GuildRules,
): Promise<{ id: string; kind: 'request' | 'invite'; from: string | null; guild: CardRow }[]> {
  const rows = await db
    .select({ id: guildAsks.id, kind: guildAsks.kind, from: players.name, guild: card(month) })
    .from(guildAsks)
    .innerJoin(guilds, and(eq(guilds.id, guildAsks.guildId), isNull(guilds.endedAt)))
    .leftJoin(players, eq(players.id, guildAsks.byId))
    .where(and(eq(guildAsks.playerId, playerId), ne(guildAsks.kind, 'no'), isFresh(lapseDays)))
    .orderBy(desc(guildAsks.createdAt));
  return rows.map((row) => ({ ...row, kind: row.kind as 'request' | 'invite' }));
}

/** Forgets asks that lapsed long ago, and all but the last lines of news of each guild. */
export async function pruneGuilds(db: Database): Promise<void> {
  await db.delete(guildAsks).where(sql`${guildAsks.createdAt} < now() - interval '30 days'`);
  await db.execute(sql`
    delete from guild_news where id in (
      select id from (
        select id, row_number() over (partition by guild_id order by id desc) as nth from guild_news
      ) n where nth > ${NEWS_KEPT})`);
}
