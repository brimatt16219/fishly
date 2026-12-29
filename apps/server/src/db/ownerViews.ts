import { AQUARIUM, BAGS, BAITS, BOATS, BOBBERS, GUIDE, LEVELS, RODS, SEA } from '@fishly/content';
import { levelAt, type ReportReason, type Told, xpToReach } from '@fishly/shared';
import type {
  Bar,
  Case,
  Flagged,
  Given,
  LogView,
  NoteView,
  NumbersView,
  PlayerFile,
  ReportLine,
  ReportView,
} from '@fishly/shared/owner';
import { and, asc, desc, eq, inArray, isNotNull, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { fishName, givenInWords, placeName } from '../owner/words.ts';
import { fightInWords, signInWords } from '../watching/words.ts';
import { rowsOf } from './boards.ts';
import type { Database } from './database.ts';
import { byWeight, nextForCheating, nextForRules, urgency } from './ladder.ts';
import { type SanctionRow, takenOf, wordOf } from './sanctions.ts';
import {
  accounts,
  guildMembers,
  guilds,
  notes,
  ownerLog,
  players,
  reports,
  sanctions,
  trades,
} from './schema.ts';
import { BANDS, bandOf, VISITS } from './tallies.ts';
import { listWatched, loadWatch } from './watch.ts';

/** What the owner's page shows. Reading only; nobody's email address is ever among it. */

const NO_NAME = 'Unnamed player';
const NOBODY = 'Somebody who has left';
const levelOf = (xp: number): number => levelAt(xp, LEVELS).level;

function givenOf(row: SanctionRow, now = Date.now()): Given {
  const word = wordOf(row);
  const { was } = takenOf(row);
  return {
    ...word,
    ...(row.readAt && { readAt: row.readAt.getTime() }),
    ...(row.liftedAt && { liftedAt: row.liftedAt.getTime() }),
    ...(was !== undefined && { was }),
    holds: !row.liftedAt && (word.until === undefined || word.until > now),
  };
}

type Kept = { name: string; playerId: string | null; text: string; at: string };

function reportOf(
  row: typeof reports.$inferSelect,
  by: string | null,
  byNothing: number,
): ReportView {
  const about = (row.about ?? {}) as Record<string, unknown>;
  const aboutId =
    row.kind === 'guild' ? about.id : row.kind === 'trade' ? about.tradeId : undefined;
  const lines: ReportLine[] = (Array.isArray(row.context) ? (row.context as Kept[]) : []).map(
    ({ name, playerId, text, at }) => ({
      name,
      text,
      at: Date.parse(at),
      them: playerId === row.reportedId,
    }),
  );
  return {
    id: row.id,
    kind: row.kind as ReportView['kind'],
    why: row.reason as ReportReason,
    at: row.createdAt.getTime(),
    said: row.said,
    ...(row.shown !== row.said && { shown: row.shown }),
    lines,
    by: by ?? (row.reporterId ? NO_NAME : NOBODY),
    ...(row.reporterId && { byId: row.reporterId }),
    byNothing,
    ...(typeof aboutId === 'string' && { about: aboutId }),
    status: row.status as ReportView['status'],
  };
}

/** How many reports of each of these players were put away as nothing. */
async function nothingBy(
  db: Database,
  all: readonly (string | null)[],
): Promise<Map<string | null, number>> {
  // Whoever sent a report may have deleted their account since.
  const ids = all.filter((id) => id !== null);
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({ id: reports.reporterId, count: sql<number>`count(*)::int` })
    .from(reports)
    .where(and(inArray(reports.reporterId, [...new Set(ids)]), eq(reports.status, 'dismissed')))
    .groupBy(reports.reporterId);
  return new Map(rows.map(({ id, count }) => [id, count]));
}

const oldest = ({ reports: all }: Case): number => Math.min(...all.map(({ at }) => at));

/** The most open reports read at once. The rest come once these are dealt with. */
const MOST_OPEN = 300;

/** Everything open, a player at a time, the most urgent first. */
export async function openCases(
  db: Database,
  isPlaying: (playerId: string) => Promise<boolean>,
): Promise<Case[]> {
  const open = await db
    .select({ row: reports, name: players.name })
    .from(reports)
    .innerJoin(players, eq(players.id, reports.reportedId))
    .where(eq(reports.status, 'open'))
    .orderBy(asc(reports.createdAt))
    .limit(MOST_OPEN);
  if (open.length === 0) return [];
  const reporterIds = open.map(({ row }) => row.reporterId);
  const names = new Map(
    (
      await db
        .select({ id: players.id, name: players.name })
        .from(players)
        .where(inArray(players.id, [...new Set(reporterIds.filter((id) => id !== null))]))
    ).map(({ id, name }) => [id, name]),
  );
  const nothing = await nothingBy(db, reporterIds);
  const about = [...new Set(open.map(({ row }) => row.reportedId))];
  // What was said of one of their characters counts for all.
  const given = await db
    .select({ row: sanctions, of: players.id })
    .from(sanctions)
    .innerJoin(players, eq(players.accountId, sanctions.accountId))
    .where(and(inArray(players.id, about), isNull(sanctions.liftedAt)))
    .orderBy(desc(sanctions.givenAt));
  const cases: (Case & { score: number })[] = [];
  for (const playerId of about) {
    const mine = open.filter(({ row }) => row.reportedId === playerId);
    const views = mine
      .map(({ row }) =>
        reportOf(row, names.get(row.reporterId ?? '') ?? null, nothing.get(row.reporterId) ?? 0),
      )
      .sort(byWeight);
    const isAll = (test: (view: ReportView) => boolean): boolean => views.every(test);
    const before = given.filter(({ of }) => of === playerId).map(({ row }) => givenOf(row));
    const reporters = new Set(views.map(({ byId }) => byId)).size;
    const playing = await isPlaying(playerId);
    cases.push({
      playerId,
      name: mine[0]?.name ?? NO_NAME,
      reporters,
      reports: views,
      before,
      next: isAll(({ why }) => why === 'cheating')
        ? nextForCheating(before)
        : isAll(({ kind }) => kind === 'name')
          ? { kind: 'name' }
          : nextForRules(before),
      playing,
      score: urgency(views, reporters, playing),
    });
  }
  // Of two alike, the one that has waited longer.
  return cases
    .sort((a, b) => b.score - a.score || oldest(a) - oldest(b))
    .map(({ score: _, ...one }) => one);
}

export async function flaggedNow(db: Database): Promise<Flagged[]> {
  const all = await listWatched(db);
  return all.flatMap(({ playerId, name, standing, signs, found }) =>
    standing.state === 'watched' || standing.state === 'limited'
      ? [
          {
            playerId,
            name: name ?? NO_NAME,
            state: standing.state,
            since: standing.since,
            ...(standing.until !== undefined && { until: standing.until }),
            signs: found ? signs.map((sign) => signInWords(sign, found)) : [],
          },
        ]
      : [],
  );
}

/** Everybody who cannot play or write now, those who are back soonest first. */
export async function heldNow(db: Database) {
  const rows = await db
    .select({ row: sanctions, name: players.name })
    .from(sanctions)
    .innerJoin(players, eq(players.id, sanctions.playerId))
    .where(
      and(
        inArray(sanctions.kind, ['mute', 'suspension', 'ban']),
        isNull(sanctions.liftedAt),
        or(isNull(sanctions.until), sql`${sanctions.until} > now()`),
      ),
    )
    .orderBy(asc(sanctions.until))
    .limit(100);
  return rows.map(({ row, name }) => ({
    playerId: row.playerId ?? '',
    name: name ?? NO_NAME,
    kind: wordOf(row).kind,
    ...(row.until && { until: row.until.getTime() }),
  }));
}

export async function findPlayers(db: Database, name: string) {
  const rows = await db
    .select({ id: players.id, name: players.name, xp: players.xp, seenAt: players.lastSeenAt })
    .from(players)
    .where(and(isNotNull(players.name), sql`starts_with(lower(${players.name}), lower(${name}))`))
    .orderBy(desc(players.lastSeenAt))
    .limit(20);
  return rows.map(({ id, name: called, xp, seenAt }) => ({
    playerId: id,
    name: called ?? NO_NAME,
    level: levelOf(xp),
    seenAt: seenAt.getTime(),
  }));
}

const TRADES_SHOWN = 30;

/** Everything there is to know about one player before deciding. */
export async function playerFile(
  db: Database,
  id: string,
): Promise<Omit<PlayerFile, 'playing' | 'owner'> | undefined> {
  const [player] = await db.select().from(players).where(eq(players.id, id));
  if (!player) return undefined;
  const [account] = await db.select().from(accounts).where(eq(accounts.id, player.accountId));
  const others = await db
    .select({ playerId: players.id, name: players.name, xp: players.xp })
    .from(players)
    .where(and(eq(players.accountId, player.accountId), ne(players.id, id)))
    .orderBy(asc(players.createdAt));
  const leavesAt = account?.leavesAt ?? player.leavesAt;
  const [guild] = await db
    .select({ id: guilds.id, name: guilds.name, tag: guilds.tag })
    .from(guildMembers)
    .innerJoin(guilds, eq(guilds.id, guildMembers.guildId))
    .where(eq(guildMembers.playerId, id));
  const given = (
    await db
      .select()
      .from(sanctions)
      .where(eq(sanctions.accountId, player.accountId))
      .orderBy(desc(sanctions.givenAt))
  ).map((row) => givenOf(row));
  const about = await db
    .select({ row: reports, by: players.name })
    .from(reports)
    .leftJoin(players, eq(players.id, reports.reporterId))
    .where(eq(reports.reportedId, id))
    .orderBy(desc(reports.createdAt))
    .limit(50);
  const nothing = await nothingBy(db, [id, ...about.map(({ row }) => row.reporterId)]);
  const other = sql<string>`case when ${trades.aId} = ${id} then ${trades.bId} else ${trades.aId} end`;
  const traded = await db
    .select({ trade: trades, withId: other, withName: players.name })
    .from(trades)
    .leftJoin(players, eq(players.id, other))
    .where(or(eq(trades.aId, id), eq(trades.bId, id)))
    .orderBy(desc(trades.madeAt))
    .limit(TRADES_SHOWN);
  const days = await rowsOf<{ day: string; coins: number; fish: number }>(
    db,
    sql`select to_char(created_at at time zone 'utc', 'YYYY-MM-DD') as day, sum(change)::float8 as coins,
        sum(case when reason like 'sold %' then coalesce(substring(reason from '^sold (\\d+)')::int, 1) else 1 end)::int as fish
      from ledger where player_id = ${id} and created_at > now() - interval '30 days'
        and (reason like 'sold %' or reason like 'request of %')
      group by 1 order by 1 desc`,
  );
  const watched = await loadWatch(db, id);
  return {
    playerId: id,
    name: player.name ?? NO_NAME,
    level: levelOf(player.xp),
    coins: player.coins,
    madeAt: player.createdAt.getTime(),
    seenAt: player.lastSeenAt.getTime(),
    ...(leavesAt && { leavesAt: leavesAt.getTime() }),
    others: others.map(({ playerId, name, xp }) => ({
      playerId,
      name: name ?? NO_NAME,
      level: levelOf(xp),
    })),
    ...(guild && { guild }),
    given,
    reports: about.map(({ row, by }) => reportOf(row, by, nothing.get(row.reporterId) ?? 0)),
    made: {
      all: await db.$count(reports, eq(reports.reporterId, id)),
      nothing: nothing.get(id) ?? 0,
    },
    trades: traded.map(({ trade, withId, withName }) => {
      const first = trade.aId === id;
      return {
        id: trade.id,
        at: trade.madeAt.getTime(),
        withId,
        withName: withName ?? 'a player who is gone',
        gave: givenInWords((first ? trade.gaveA : trade.gaveB) as Told),
        got: givenInWords((first ? trade.gaveB : trade.gaveA) as Told),
        gaveWorth: first ? trade.worthA : trade.worthB,
        gotWorth: first ? trade.worthB : trade.worthA,
      };
    }),
    days: days.map(({ day, coins, fish }) => ({
      day,
      coins: Number(coins),
      fish: Number(fish),
    })),
    ...(watched &&
      watched.standing.state !== 'none' && {
        watch: {
          state: watched.standing.state,
          since: watched.standing.since,
          ...(watched.standing.until !== undefined && { until: watched.standing.until }),
          signs: watched.found
            ? watched.signs.map((sign) => signInWords(sign, watched.found as never))
            : [],
          fights: watched.fights.map(fightInWords),
        },
      }),
    next: { rules: nextForRules(given), cheating: nextForCheating(given) },
  };
}

const NOTES_SHOWN = 50;

export async function readNotes(
  db: Database,
  read: boolean,
): Promise<{ notes: NoteView[]; more: boolean }> {
  const rows = await db
    .select()
    .from(notes)
    .where(read ? isNotNull(notes.readAt) : isNull(notes.readAt))
    .orderBy(desc(notes.createdAt))
    .limit(NOTES_SHOWN + 1);
  return {
    notes: rows.slice(0, NOTES_SHOWN).map((row) => ({
      id: row.id,
      text: row.text,
      place: placeName(row.place),
      x: row.x,
      z: row.z,
      level: row.level,
      device: row.device,
      at: row.createdAt.getTime(),
      read: row.readAt !== null,
    })),
    more: rows.length > NOTES_SHOWN,
  };
}

export const unreadNotes = (db: Database): Promise<number> =>
  db.$count(notes, isNull(notes.readAt));

const LOG_SHOWN = 60;
const DID: Record<string, string> = {
  give: 'Gave',
  gains: 'Took gains back',
  name: 'Changed the name',
  lift: 'Undid',
  close: 'Put reports away as nothing',
  guild: 'Gave a guild a plain name',
  watch: 'Judged how they fish',
  joke: 'Joke hour',
};

function logWords(did: string, about: Record<string, unknown>): string {
  const words = [DID[did] ?? did];
  const { kind, why, hours, coins, fish, state } = about;
  if (kind) words.push(String(kind));
  if (hours) words.push(`for ${hours} hours`);
  if (why) words.push(`(${why})`);
  if (did === 'joke') words.push(String(about.joke), about.ends ? 'ended' : 'called');
  if (did === 'gains') words.push(`${coins} coins, ${fish} fish`);
  if (state) words.push(state === 'cleared' ? 'a person' : 'a script');
  const about2 = Array.isArray(about.reports) ? about.reports.length : 0;
  if (about2 > 0) words.push(`${about2} ${about2 === 1 ? 'report' : 'reports'} closed`);
  return words
    .join(', ')
    .replace(', (', ' (')
    .replace('Gave, ', 'Gave: ')
    .replace('Undid, ', 'Undid: ');
}

/** What was done on the owner's page, newest first. */
export async function readRecord(
  db: Database,
  before?: number,
): Promise<{ lines: LogView[]; more: boolean }> {
  const rows = await db
    .select({ row: ownerLog, there: players.id, name: players.name })
    .from(ownerLog)
    .leftJoin(players, eq(players.id, ownerLog.playerId))
    .where(before === undefined ? undefined : lt(ownerLog.id, before))
    .orderBy(desc(ownerLog.id))
    .limit(LOG_SHOWN + 1);
  return {
    lines: rows.slice(0, LOG_SHOWN).map(({ row, there, name }) => ({
      id: row.id,
      at: row.at.getTime(),
      did: row.did,
      ...(there && { playerId: there, name: name ?? NO_NAME }),
      // Their account is deleted, and the id in the line is nobody's.
      ...(row.playerId && !there && { name: NOBODY }),
      words: logWords(row.did, row.about as Record<string, unknown>),
    })),
    more: rows.length > LOG_SHOWN,
  };
}

// ------------------------------------------------------------ numbers

/** What a line of the ledger was for, in the owner's words. */
export function reasonGroup(reason: string): string {
  if (/^(sold|bought) off a stall /.test(reason)) return 'Players’ stalls';
  if (reason.startsWith('crate ')) return 'Crates of looks';
  if (reason.startsWith('sold ')) return 'Fish sold';
  if (reason.startsWith('request of ')) return 'Fish for townsfolk';
  if (reason.startsWith('quest ')) return 'Quests';
  if (reason === 'week') return 'The Tide Table';
  if (reason === 'aquarium earnings') return 'The aquarium';
  if (/^(beat|fought) /.test(reason)) return 'The great boss';
  if (/^(gains |mended: )/.test(reason)) return 'Taken or given back';
  if (reason.startsWith('made ')) return 'The workbench';
  if (reason.startsWith('guild') || reason.endsWith(' for a guild')) return 'Guilds';
  if (reason.startsWith('offered for ')) return 'The shrine';
  if (reason.startsWith('bought tank ')) return 'The aquarium';
  const id = /^bought (?:\d+ )?(.+)$/.exec(reason)?.[1];
  const has = (list: readonly { id: string }[]): boolean => list.some((one) => one.id === id);
  if (has(RODS)) return 'Rods';
  if (has(BAITS)) return 'Bait';
  if (has(BOBBERS)) return 'Bobbers';
  if (has(BAGS)) return 'Bags';
  if (has(BOATS)) return 'Boats';
  if (has(AQUARIUM.habitats) || has(AQUARIUM.decor) || has(AQUARIUM.income.foods))
    return 'The aquarium';
  return 'Other';
}

const GUIDE_WORDS: Record<string, string> = {
  meet: 'Before Old Bascombe',
  cast: 'In the boat, before the first fish',
  land: 'In the boat, on the way ashore',
  pack: 'At the bag',
  book: 'At the book',
  rod: 'On the way to the tackle shop',
  map: 'At the map',
  catch: 'Before a first catch',
  sell: 'Before a first sale',
  save: 'Saving for a rod',
};

/** Fights a fish must have had before its odds say anything. */
const ENOUGH_FIGHTS = 10;
const LOST_SHOWN = 12;

/** What the counts and the save say about how the game is played, over so many days. Sums only, and nobody's name. */
export async function readNumbers(db: Database, days: number): Promise<NumbersView> {
  const from = sql`((now() at time zone 'utc')::date - ${days - 1}::int)`;
  const since = sql`(${from}::timestamp at time zone 'utc')`;
  const counted = await rowsOf<{ kind: string; about: string; count: number }>(
    db,
    sql`select kind, about, sum(count)::float8 as count from tallies where day >= ${from} group by kind, about`,
  );
  const of = (kind: string): Map<string, number> =>
    new Map(
      counted.filter((row) => row.kind === kind).map((row) => [row.about, Number(row.count)]),
    );
  const [people] = await rowsOf<{ all: number; fresh: number; played: number }>(
    db,
    sql`select count(*)::int as all, (count(*) filter (where created_at >= ${since}))::int as fresh,
      (count(*) filter (where last_seen_at >= ${since}))::int as played from players`,
  );
  const daily = await rowsOf<{ day: string; minutes: number }>(
    db,
    sql`select to_char(d, 'YYYY-MM-DD') as day, coalesce(sum(t.count), 0)::float8 as minutes
      from generate_series(${from}::timestamp, (now() at time zone 'utc')::date::timestamp, interval '1 day') d
      left join tallies t on t.day = d::date and t.kind = 'minute' group by d order by d`,
  );
  const starts = BANDS.map((level) => xpToReach(level, LEVELS));
  const stand = await rowsOf<{ band: number; all: number; gone: number }>(
    db,
    sql`select width_bucket(xp::numeric, ${sql.raw(`array[${starts.map(Number).join(',')}]::numeric[]`)}) as band,
        count(*)::int as all, (count(*) filter (where last_seen_at < now() - interval '3 days'))::int as gone
      from players group by 1 order by 1`,
  );
  const bands = (pick: (row: { all: number; gone: number }) => number): Bar[] =>
    stand.flatMap((row) => {
      const count = Number(pick(row));
      return count > 0
        ? [{ name: `Level ${bandOf(BANDS[Number(row.band) - 1] ?? 1)}`, count }]
        : [];
    });
  const minutes = of('minute');
  const reached = of('level');
  const pace = BANDS.flatMap((start, index): Bar[] => {
    const count = minutes.get(bandOf(start)) ?? 0;
    const next = BANDS[index + 1];
    if (count === 0) return [];
    const passed = next === undefined ? 0 : (reached.get(String(next)) ?? 0);
    const each = passed > 0 ? `, about ${hoursOf(count / passed)} each` : '';
    return [{ name: `Level ${bandOf(start)}`, count, words: `${hoursOf(count)}${each}` }];
  });
  const guided = await rowsOf<{ step: number; count: number }>(
    db,
    sql`select guide_step as step, count(*)::int as count from players group by 1 order by 1`,
  );
  const landedOn = await rowsOf<{ place: string; count: number }>(
    db,
    sql`select place, count(*)::int as count from players, unnest(visited) as place group by place`,
  );
  const at = of('at');
  const landings = new Map(landedOn.map(({ place, count }) => [place, Number(count)]));
  const [landed, lost] = [of('landed'), of('lost')];
  const fights = [...new Set([...landed.keys(), ...lost.keys()])]
    .map((id) => ({
      id,
      lost: lost.get(id) ?? 0,
      all: (lost.get(id) ?? 0) + (landed.get(id) ?? 0),
    }))
    .filter(({ all }) => all >= ENOUGH_FIGHTS)
    .sort((a, b) => b.lost / b.all - a.lost / a.all)
    .slice(0, LOST_SHOWN);
  const money = await rowsOf<{ reason: string; earned: number; spent: number }>(
    db,
    sql`select reason, coalesce(sum(change) filter (where change > 0), 0)::float8 as earned,
        coalesce(-sum(change) filter (where change < 0), 0)::float8 as spent
      from ledger where created_at >= ${since} group by reason`,
  );
  const grouped = (pick: 'earned' | 'spent'): Bar[] => {
    const sums = new Map<string, number>();
    for (const row of money) {
      const count = Number(row[pick]);
      const name = reasonGroup(row.reason);
      if (count > 0) sums.set(name, (sums.get(name) ?? 0) + count);
    }
    return [...sums].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  };
  const visits = of('visit');
  const sum = (kind: string): number => [...of(kind).values()].reduce((all, one) => all + one, 0);
  return {
    days,
    players: {
      all: Number(people?.all ?? 0),
      fresh: Number(people?.fresh ?? 0),
      played: Number(people?.played ?? 0),
    },
    minutes: daily.map(({ day, minutes: count }) => ({ name: day, count: Number(count) })),
    visits: VISITS.map((name) => ({ name, count: visits.get(name) ?? 0 })),
    levels: bands(({ all }) => all),
    gone: bands(({ gone }) => gone),
    pace,
    guide: guided.map(({ step, count }) => {
      const id = GUIDE.steps[Number(step)]?.id;
      return {
        name: id === undefined ? 'Done or skipped' : (GUIDE_WORDS[id] ?? id),
        count: Number(count),
      };
    }),
    places: SEA.places
      .map(({ id, name }) => ({
        name,
        count: at.get(id) ?? 0,
        words: `${hoursOf(at.get(id) ?? 0)}${landings.has(id) ? `, ${landings.get(id)} landed` : ''}`,
      }))
      .concat({
        name: placeName('sea'),
        count: at.get('sea') ?? 0,
        words: hoursOf(at.get('sea') ?? 0),
      })
      .sort((a, b) => b.count - a.count),
    lost: fights.map((one) => ({
      name: fishName(one.id),
      count: Math.round((100 * one.lost) / one.all),
      words: `${one.lost} of ${one.all} lost`,
    })),
    missed: { missed: sum('missed'), struck: sum('struck') },
    earned: grouped('earned'),
    spent: grouped('spent'),
  };
}

const hoursOf = (minutes: number): string =>
  minutes < 60 ? `${Math.round(minutes)} min` : `${(minutes / 60).toFixed(1)} h`;
