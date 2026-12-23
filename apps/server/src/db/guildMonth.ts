import type { GuildBoardId, GuildGear, GuildGift, GuildRules } from '@fishly/content';
import { type FishVariant, monthOf, type StatueView, weekOf } from '@fishly/shared';
import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { addNews, asMember, NotDone, passOn, pruneGuilds } from './guilds.ts';
import { idOf, moving, type Who } from './moving.ts';
import { addBait, coinsChange } from './PlayerStore.ts';
import {
  guildGifts,
  guildMembers,
  guildParts,
  guildResults,
  guildScores,
  guilds,
  guildWeeks,
  items,
  players,
  trophies,
} from './schema.ts';
import { addStock } from './stock.ts';
import { countsOnBoards } from './watch.ts';

/**
 * A guild's month in the database: what each member adds to it, the goal of
 * the week, what the rating opens, and the boards that are closed when it
 * ends. One row stands for each guild, month and member, so the rating is a
 * sum over the members of today, and leaves with one who leaves.
 */

/** What a landed fish adds to its catcher's month. Written with the catch, in the same transaction. */
export interface Scored {
  guildId: string;
  month: string;
  week: number;
  points: number;
  catches: 0 | 1;
  grams?: number;
  rarest?: number;
  /** The fish, as the boards show it. */
  fish?: unknown;
}

export async function score(
  tx: Transaction,
  playerId: string,
  scored: Scored,
  aWeek: number,
): Promise<number> {
  const { guildId, month, week, points, catches, grams = 0, rarest = 0, fish = null } = scored;
  const told = fish === null ? null : JSON.stringify(fish);
  // The week's points so far, over both months when a week lies across two, and over every guild.
  const [before] = await tx
    .select({ sofar: sql<number>`coalesce(sum(${guildScores.weekPoints}), 0)::int` })
    .from(guildScores)
    .where(and(eq(guildScores.playerId, playerId), eq(guildScores.week, week)));
  const kept = Math.max(0, Math.min(points, aWeek - (before?.sofar ?? 0)));
  await tx.execute(sql`
    insert into guild_scores as s
      (guild_id, month, player_id, points, week, week_points, catches,
       heaviest, heaviest_fish, heaviest_at, rarest, rarest_fish, rarest_at)
    values (${guildId}, ${month}, ${playerId}, ${kept}, ${week}, ${kept}, ${catches},
      ${grams}, ${told}::jsonb, now(), ${rarest}, ${told}::jsonb, now())
    on conflict (guild_id, month, player_id) do update set
      points = s.points + excluded.points,
      week_points = excluded.week_points + case when s.week = excluded.week then s.week_points else 0 end,
      week = excluded.week,
      catches = s.catches + excluded.catches,
      heaviest_fish = case when excluded.heaviest > s.heaviest then excluded.heaviest_fish else s.heaviest_fish end,
      heaviest_at = case when excluded.heaviest > s.heaviest then excluded.heaviest_at else s.heaviest_at end,
      heaviest = greatest(s.heaviest, excluded.heaviest),
      rarest_fish = case when excluded.rarest > s.rarest then excluded.rarest_fish else s.rarest_fish end,
      rarest_at = case when excluded.rarest > s.rarest then excluded.rarest_at else s.rarest_at end,
      rarest = greatest(s.rarest, excluded.rarest)`);
  if (kept > 0) {
    await tx
      .update(players)
      .set({ guildPoints: sql`${players.guildPoints} + ${kept}` })
      .where(eq(players.id, playerId));
  }
  return kept;
}

/** Adds to the guild's goal of the week, and to the member's own part in it. */
export async function addToGoal(
  tx: Transaction,
  who: { playerId: string; guildId: string },
  // `target` counts only for the first of the week: from then on it stays as it is.
  goal: { week: number; id: string; target: number },
  count: number,
): Promise<{ done: number; target: number; reached: boolean }> {
  await tx.execute(sql`
    insert into guild_parts as p (guild_id, week, player_id, count)
    values (${who.guildId}, ${goal.week}, ${who.playerId}, ${count})
    on conflict (guild_id, week, player_id) do update set count = p.count + excluded.count`);
  const [week] = await tx
    .insert(guildWeeks)
    .values({
      guildId: who.guildId,
      week: goal.week,
      goalId: goal.id,
      target: goal.target,
      done: count,
    })
    .onConflictDoUpdate({
      target: [guildWeeks.guildId, guildWeeks.week],
      set: {
        done: sql`${guildWeeks.done} + ${count}`,
        reachedAt: sql`coalesce(${guildWeeks.reachedAt},
          case when ${guildWeeks.done} + ${count} >= ${guildWeeks.target} then now() end)`,
      },
    })
    .returning();
  if (!week) throw new Error('A goal must have a row');
  return { done: week.done, target: week.target, reached: week.reachedAt !== null };
}

/** Marks the prize of a reached goal as taken by a member who did their part. False if it is not theirs to take. */
export async function takePrize(
  tx: Transaction,
  who: { playerId: string; guildId: string },
  week: number,
  part: number,
): Promise<boolean> {
  const taken = await tx
    .update(guildParts)
    .set({ takenAt: sql`now()` })
    .where(
      and(
        eq(guildParts.guildId, who.guildId),
        eq(guildParts.playerId, who.playerId),
        eq(guildParts.week, week),
        isNull(guildParts.takenAt),
        sql`${guildParts.count} >= ${part}`,
        sql`exists (select 1 from guild_weeks w where w.guild_id = ${who.guildId}
          and w.week = ${week} and w.reached_at is not null)`,
      ),
    )
    .returning({ week: guildParts.week });
  return taken.length > 0;
}

/** A guild's rating this month, over the members it has now; and its best month kept up with it. */
export async function ratingOf(db: Database, guildId: string, month: string): Promise<number> {
  const [row] = await db
    .select({ points: sql<number>`coalesce(sum(${guildScores.points}), 0)::int` })
    .from(guildScores)
    .innerJoin(
      guildMembers,
      and(
        eq(guildMembers.playerId, guildScores.playerId),
        eq(guildMembers.guildId, guildScores.guildId),
      ),
    )
    .where(and(eq(guildScores.guildId, guildId), eq(guildScores.month, month)));
  const rating = row?.points ?? 0;
  await db
    .update(guilds)
    .set({ best: rating })
    .where(and(eq(guilds.id, guildId), sql`${guilds.best} < ${rating}`));
  return rating;
}

/**
 * A board of a month: each guild with the sum, or the best, of the members it
 * has now. Players limited for how they play are left out, not deleted.
 */
export const boardQuery = (month: string, board: string, counted: number, most = 50) => {
  const worth = {
    rating: sql`sum(points) filter (where nth <= ${counted})`,
    catches: sql`sum(catches)`,
    rarest: sql`max(rarest)`,
    heaviest: sql`max(heaviest)`,
  }[board as 'rating'];
  // Of two the same, the one who got there first stands higher.
  const first = {
    rating: sql`min(g.created_at)`,
    catches: sql`min(g.created_at)`,
    rarest: sql`min(rarest_at) filter (where top_rarest = 1)`,
    heaviest: sql`min(heaviest_at) filter (where top_heaviest = 1)`,
  }[board as 'rating'];
  const fish = {
    rating: sql`null::jsonb`,
    catches: sql`null::jsonb`,
    rarest: sql`(array_agg(jsonb_set(rarest_fish, '{by}', to_jsonb(player_id)) order by rarest desc, rarest_at))[1]`,
    heaviest: sql`(array_agg(jsonb_set(heaviest_fish, '{by}', to_jsonb(player_id)) order by heaviest desc, heaviest_at))[1]`,
  }[board as 'rating'];
  return sql`
    with parts as (
      select s.*,
        row_number() over (partition by m.guild_id order by s.points desc) as nth,
        rank() over (partition by m.guild_id order by s.rarest desc) as top_rarest,
        rank() over (partition by m.guild_id order by s.heaviest desc) as top_heaviest
      from guild_members m
      join guild_scores s on s.player_id = m.player_id and s.guild_id = m.guild_id and s.month = ${month}
      where ${countsOnBoards(sql`m.player_id`)}
    )
    select g.id, g.name, g.tag, g.crest, ${worth}::bigint as value, ${first} as first_at, ${fish} as fish
    from parts p join guilds g on g.id = p.guild_id
    group by g.id having ${worth} > 0
    order by value desc, first_at, g.id limit ${most}`;
};

/** A board of the month under way, in the shape of a closed one. */
export async function boardRows(
  db: Database,
  month: string,
  board: GuildBoardId,
  counted: number,
): Promise<ResultRow[]> {
  const answer = (await db.execute(boardQuery(month, board, counted))) as unknown;
  // PGlite gives an object with the rows in it, and postgres.js the rows themselves.
  const rows = (Array.isArray(answer) ? answer : (answer as { rows: unknown[] }).rows) as (Omit<
    ResultRow,
    'guildId' | 'place'
  > & { id: string })[];
  return rows.map(({ id, name, tag, crest, value, fish }, index) => ({
    guildId: id,
    place: index + 1,
    name,
    tag,
    crest,
    value: Number(value),
    fish,
  }));
}

/** Pays coins into a guild, and buys the next size once the purse holds it. */
export async function payIn(
  db: Database,
  who: Who,
  coins: number,
  rules: GuildRules,
): Promise<{ places: number; purse: number; paid: number }> {
  if (!Number.isSafeInteger(coins) || coins < 1) throw new NotDone('coins');
  return moving(db, [who], async (tx) => {
    const [member] = await tx
      .select({ guildId: guildMembers.guildId })
      .from(guildMembers)
      .where(eq(guildMembers.playerId, idOf(who)));
    if (!member) throw new NotDone('member');
    const [guild] = await tx
      .select()
      .from(guilds)
      .where(eq(guilds.id, member.guildId))
      .for('update');
    if (!guild) throw new NotDone('member');
    const next = rules.sizes.find(({ places }) => places > guild.places);
    if (!next) throw new NotDone('size');
    if (guild.best < next.rating) throw new NotDone('rating');
    // Never more than is missing, so that no coins are stuck.
    const paid = Math.min(coins, next.coins - guild.purse);
    await coinsChange(tx, idOf(who), -paid, 'guild size');
    const grown = guild.purse + paid >= next.coins;
    const now = {
      places: grown ? next.places : guild.places,
      purse: grown ? 0 : guild.purse + paid,
    };
    await tx.update(guilds).set(now).where(eq(guilds.id, guild.id));
    if (grown) await addNews(tx, guild.id, 'grew');
    return { ...now, paid };
  });
}

/**
 * Closes a month: the first fifty of each board, and a trophy for each member
 * of theirs. One transaction, once only, however often it is asked for.
 */
export async function closeMonth(db: Database, month: string, rules: GuildRules): Promise<number> {
  const { boards, trophies: finishes, taking, counted } = rules;
  const finish = sql.join(
    finishes.map(({ finish, to }) => sql`when place <= ${to} then ${finish}`),
    sql` `,
  );
  return db.transaction(async (tx) => {
    // Two servers may both think it is time: the second waits, then finds it done.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('close month'))`);
    if ((await tx.$count(guildResults, eq(guildResults.month, month))) > 0) return 0;
    for (const { id: board } of boards) {
      await tx.execute(sql`
        insert into guild_results (month, board, place, guild_id, name, tag, crest, value, fish)
        select ${month}, ${board}, row_number() over (order by value desc, first_at, id),
          id, name, tag, crest, value, fish
        from (${boardQuery(month, board, counted)}) as b`);
    }
    // To its members of now, and those put out in its last week, who did their part.
    await tx.execute(sql`
      with due as (
        select gen_random_uuid() as item_id, s.player_id, r.board, r.place, r.name,
          'trophy-' || r.board || '-' || (case ${finish} end) as trophy
        from guild_results r
        join guild_scores s on s.guild_id = r.guild_id and s.month = r.month
        left join guild_members m on m.guild_id = s.guild_id and m.player_id = s.player_id
        where r.month = ${month} and s.points >= ${taking.points}
          and (m.joined_at <= now() - make_interval(days => ${taking.days})
            or (m.player_id is null and s.put_out_at > (${`${month}-01`}::date + interval '1 month' - interval '7 days')))
        -- In the order in which a trade locks two players, so that the two never wait for each other.
        order by s.player_id
      ),
      made as (
        insert into items (id, player_id, kind, content_id)
        select item_id, player_id, 'decor', trophy from due
      )
      insert into trophies (item_id, month, board, place, guild)
      select item_id, ${month}, board, place, name from due`);
    await tx.execute(sql`
      insert into guild_news (guild_id, kind, about)
      select guild_id, 'place', jsonb_build_object('board', board, 'place', place, 'month', month)
      from guild_results where month = ${month} and guild_id is not null order by place desc`);
    return tx.$count(guildResults, eq(guildResults.month, month));
  });
}

// ------------------------------------------------------------ prizes, gifts and gear

/**
 * Takes the prize of a week's goal: the bait, and points for the guild. Says
 * how many of those counted, or refuses if the prize is not theirs to take.
 */
export async function takeGoalPrize(
  db: Database,
  who: Who,
  guildId: string,
  { week, part, bait }: { week: number; part: number; bait: number },
  rules: GuildRules,
  now = Date.now(),
): Promise<number> {
  return moving(db, [who], async (tx) => {
    const playerId = idOf(who);
    const [member] = await tx
      .select({ guildId: guildMembers.guildId })
      .from(guildMembers)
      .where(eq(guildMembers.playerId, playerId));
    if (member?.guildId !== guildId) throw new NotDone('member');
    if (!(await takePrize(tx, { playerId, guildId }, week, part))) throw new NotDone('points');
    if (bait > 0) await addBait(tx, playerId, rules.goal.bait.id, bait);
    const scored = {
      guildId,
      month: monthOf(now),
      week: weekOf(now),
      points: rules.points.goal,
      catches: 0 as const,
    };
    return score(tx, playerId, scored, rules.points.aWeek);
  });
}

/**
 * Takes a gift of a month: once for each player and month, whatever guild it
 * came from. The back style is given once ever, and after that the bait. Says
 * what was given. `room` is how much more of the bait the player can hold.
 */
export async function takeGift(
  db: Database,
  who: Who,
  guildId: string,
  // How many more of its bait or relic the player has room for.
  { month, gift, room }: { month: string; gift: GuildGift; room: number },
  { taking }: GuildRules,
): Promise<{ bait: number; relics: number; look?: string }> {
  return asMember(db, who, guildId, undefined, async (tx) => {
    const playerId = idOf(who);
    await mayTake(tx, playerId, taking.days);
    const scores = await tx
      .select({ playerId: guildScores.playerId, points: guildScores.points })
      .from(guildScores)
      .innerJoin(
        guildMembers,
        and(
          eq(guildMembers.playerId, guildScores.playerId),
          eq(guildMembers.guildId, guildScores.guildId),
        ),
      )
      .where(and(eq(guildScores.guildId, guildId), eq(guildScores.month, month)));
    const mine = scores.find((row) => row.playerId === playerId)?.points ?? 0;
    if (mine < taking.points) throw new NotDone('points');
    if (scores.reduce((sum, { points }) => sum + points, 0) < gift.rating) {
      throw new NotDone('rating');
    }
    const taken = await tx
      .insert(guildGifts)
      .values({ playerId, month, giftId: gift.id })
      .onConflictDoNothing()
      .returning({ giftId: guildGifts.giftId });
    if (taken.length === 0) throw new NotDone('owned');
    if (gift.look) {
      const given = await tx
        .insert(items)
        .values({ playerId, kind: 'look', contentId: gift.look })
        .onConflictDoNothing()
        .returning({ id: items.id });
      if (given.length > 0) return { bait: 0, relics: 0, look: gift.look };
    }
    const fits = (count = 0): number => Math.max(0, Math.min(count, room));
    const [bait, relics] = [fits(gift.bait?.count), fits(gift.relic?.count)];
    if (gift.bait && bait > 0) await addBait(tx, playerId, gift.bait.id, bait);
    if (gift.relic) await addStock(tx, playerId, { [gift.relic.id]: relics }, 'guild');
    return { bait, relics };
  });
}

/** Buys guild gear from the clerk: for good, whatever guild the player is in later. */
export async function buyGear(
  db: Database,
  who: Who,
  guildId: string,
  { id, kind, rating, price }: GuildGear,
  { taking }: GuildRules,
): Promise<void> {
  await asMember(db, who, guildId, undefined, async (tx, guild) => {
    const playerId = idOf(who);
    await mayTake(tx, playerId, taking.days);
    if (guild.best < rating) throw new NotDone('rating');
    const bought = await tx
      .insert(items)
      .values({ playerId, kind, contentId: id })
      .onConflictDoNothing()
      .returning({ id: items.id });
    if (bought.length === 0) throw new NotDone('owned');
    await coinsChange(tx, playerId, -price, `bought ${id}`);
  });
}

/** Whether a member has been in their guild long enough for gear and gifts. */
async function mayTake(tx: Transaction, playerId: string, days: number): Promise<void> {
  const long = await tx.$count(
    guildMembers,
    and(
      eq(guildMembers.playerId, playerId),
      sql`${guildMembers.joinedAt} <= now() - make_interval(days => ${days})`,
    ),
  );
  if (long === 0) throw new NotDone('days');
}

// ------------------------------------------------------------ reading a month

/** What a guild's page shows a member of the months and weeks, besides the roll. */
export interface MonthRow {
  /** This month and the last: the guild's rating and the player's own points. */
  months: { month: string; rating: number; mine: number; taken: string[] }[];
  /** Points of the player's own this week, over every guild. */
  week: number;
  /** This week's goal and the last one's, as far as anybody has added to them. */
  goals: {
    week: number;
    goalId: string;
    target: number;
    done: number;
    reached: boolean;
    mine: number;
    taken: boolean;
  }[];
}

export async function readMonth(
  db: Database,
  guildId: string,
  playerId: string,
  { months, week }: { months: readonly string[]; week: number },
): Promise<MonthRow> {
  const sums = await db
    .select({
      month: guildScores.month,
      rating: sql<number>`sum(${guildScores.points})::int`,
      mine: sql<number>`coalesce(sum(${guildScores.points}) filter (where ${guildScores.playerId} = ${playerId}), 0)::int`,
    })
    .from(guildScores)
    .innerJoin(
      guildMembers,
      and(
        eq(guildMembers.playerId, guildScores.playerId),
        eq(guildMembers.guildId, guildScores.guildId),
      ),
    )
    .where(and(eq(guildScores.guildId, guildId), inArray(guildScores.month, [...months])))
    .groupBy(guildScores.month);
  const gifts = await db
    .select({ month: guildGifts.month, giftId: guildGifts.giftId })
    .from(guildGifts)
    .where(and(eq(guildGifts.playerId, playerId), inArray(guildGifts.month, [...months])));
  const [own] = await db
    .select({ points: sql<number>`coalesce(sum(${guildScores.weekPoints}), 0)::int` })
    .from(guildScores)
    .where(and(eq(guildScores.playerId, playerId), eq(guildScores.week, week)));
  const goals = await db
    .select({
      week: guildWeeks.week,
      goalId: guildWeeks.goalId,
      target: guildWeeks.target,
      done: guildWeeks.done,
      reachedAt: guildWeeks.reachedAt,
      mine: guildParts.count,
      takenAt: guildParts.takenAt,
    })
    .from(guildWeeks)
    .leftJoin(
      guildParts,
      and(
        eq(guildParts.guildId, guildWeeks.guildId),
        eq(guildParts.week, guildWeeks.week),
        eq(guildParts.playerId, playerId),
      ),
    )
    .where(and(eq(guildWeeks.guildId, guildId), inArray(guildWeeks.week, [week - 1, week])))
    .orderBy(asc(guildWeeks.week));
  return {
    months: months.map((month) => {
      const sum = sums.find((one) => one.month === month);
      return {
        month,
        rating: sum?.rating ?? 0,
        mine: sum?.mine ?? 0,
        taken: gifts.filter((gift) => gift.month === month).map(({ giftId }) => giftId),
      };
    }),
    week: own?.points ?? 0,
    goals: goals.map(({ reachedAt, takenAt, mine, ...goal }) => ({
      ...goal,
      reached: reachedAt !== null,
      mine: mine ?? 0,
      taken: takenAt !== null,
    })),
  };
}

/** Points a player has earned for guilds over all months, for their titles. */
export async function guildPointsOf(db: Database, playerId: string): Promise<number> {
  const [player] = await db
    .select({ points: players.guildPoints })
    .from(players)
    .where(eq(players.id, playerId));
  return player?.points ?? 0;
}

// ------------------------------------------------------------ closing months

/**
 * Months that have ended and have points but no results, the oldest first. A
 * month is closed once the 2nd of the next has begun, so that the owner has a
 * day to look at who stands on top. One that has been over for a quarter of a
 * year is let be: nobody in it is in its guild any more, or it would be closed.
 */
export async function monthsToClose(db: Database, now = new Date()): Promise<string[]> {
  const dayBefore = new Date(now.getTime() - 24 * 60 * 60_000);
  const longAgo = monthOf(now.getTime() - 100 * 24 * 60 * 60_000);
  const rows = await db
    .selectDistinct({ month: guildScores.month })
    .from(guildScores)
    .where(
      sql`${guildScores.month} < ${monthOf(dayBefore.getTime())} and ${guildScores.month} >= ${longAgo}
        and not exists (select 1 from guild_results r where r.month = ${guildScores.month})`,
    )
    .orderBy(asc(guildScores.month));
  return rows.map(({ month }) => month);
}

/** Closes every month that is due, and tells the guilds of their places. Gives the months it closed. */
export async function closeMonths(
  db: Database,
  rules: GuildRules,
  now = new Date(),
): Promise<string[]> {
  const closed: string[] = [];
  for (const month of await monthsToClose(db, now)) {
    if ((await closeMonth(db, month, rules)) > 0) closed.push(month);
  }
  return closed;
}

/**
 * What guilds need now and then without anybody asking: months closed, the
 * ones whose founder is gone handed on, and old asks and news forgotten.
 */
export async function tendGuilds(
  db: Database,
  rules: GuildRules,
  now = new Date(),
): Promise<string[]> {
  const closed = await closeMonths(db, rules, now);
  await passOn(db, rules);
  await pruneGuilds(db);
  return closed;
}

/** One place of a board of a month that has closed. */
export interface ResultRow {
  guildId: string | null;
  place: number;
  name: string;
  tag: string;
  crest: string;
  value: number;
  fish: unknown;
}

export async function resultsOf(
  db: Database,
  month: string,
  board: GuildBoardId,
): Promise<ResultRow[]> {
  return db
    .select({
      guildId: guildResults.guildId,
      place: guildResults.place,
      name: guildResults.name,
      tag: guildResults.tag,
      crest: guildResults.crest,
      value: guildResults.value,
      fish: guildResults.fish,
    })
    .from(guildResults)
    .where(and(eq(guildResults.month, month), eq(guildResults.board, board)))
    .orderBy(asc(guildResults.place));
}

/** The last month that was closed, and the first place of each of its boards, for the statues. */
export async function lastWinners(
  db: Database,
): Promise<{ month: string; first: (ResultRow & { board: GuildBoardId })[] } | undefined> {
  const [last] = await db
    .select({ month: sql<string | null>`max(${guildResults.month})` })
    .from(guildResults);
  if (!last?.month) return undefined;
  const { month } = last;
  const rows = await db
    .select()
    .from(guildResults)
    .where(and(eq(guildResults.month, month), eq(guildResults.place, 1)));
  return { month, first: rows.map((row) => ({ ...row, board: row.board as GuildBoardId })) };
}

/** What a room shows of who stands on a statue, as `StatueView`, or nothing. The rarest catch has no number. */
export function statueText(
  { month, first }: { month: string; first: (ResultRow & { board: GuildBoardId })[] },
  board: GuildBoardId,
): string {
  const row = first.find((one) => one.board === board);
  if (!row) return '';
  // Whose fish it was is kept with it, by an id: that stays here.
  const { by: _by, grams: _grams, ...fish } = (row.fish ?? {}) as Record<string, unknown>;
  const view: StatueView = {
    board,
    month,
    name: row.name,
    tag: row.tag,
    crest: row.crest,
    ...(board !== 'rarest' && { value: Number(row.value) }),
    ...(typeof fish.fishId === 'string' && {
      fish: fish as unknown as { fishId: string } & FishVariant,
    }),
  };
  return JSON.stringify(view);
}

/** What is written on a player's trophies, by the item's id. */
export async function trophiesOf(
  db: Database,
  playerId: string,
): Promise<{ contentId: string; month: string; board: string; place: number; guild: string }[]> {
  return db
    .select({
      contentId: items.contentId,
      month: trophies.month,
      board: trophies.board,
      place: trophies.place,
      guild: trophies.guild,
    })
    .from(trophies)
    .innerJoin(items, eq(items.id, trophies.itemId))
    .where(eq(items.playerId, playerId));
}
