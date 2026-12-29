import { CONTENT } from '@fishly/content/secret';
import { eq, or, type SQL, sql } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';
import { givenInWords } from '../owner/words.ts';
import { whereKey } from '../social/Social.ts';
import { faceOf } from './characters.ts';
import type { Database } from './database.ts';
import * as t from './schema.ts';

/**
 * What we hold about a player, table by table (task 5.39): what becomes of it
 * when they delete their account, and how it is told in the file they can ask
 * for. Every table of the database stands here. `leaving.test.ts` fails when one
 * is missing, and looks whether what is said here is what happens.
 *
 * A character deleted by itself (task 5.130) takes with it what is not `ofAccount`.
 */

/** Whose file it is. Somebody who has signed in and gone no farther has no player. */
export interface Whose {
  userId: string;
  /** Their account and its characters (task 5.130). `playerId` is the one a table is read for now. */
  accountId?: string;
  playerId?: string;
}

export type Told = Record<string, unknown>;

export interface Keeping {
  /**
   * - `goes`: deleted with the player.
   * - `stays`: a row others need stays, with nothing in it that leads to the player.
   * - `nobody`: there is never anything about a player in it.
   */
  fate: 'goes' | 'stays' | 'nobody';
  /** What it is, as its heading in the file. */
  title: string;
  /** What the player is told of it besides, such as what is left out. */
  note?: string;
  /** It is of the account and not of one character: read once, however many there are. */
  ofAccount?: true;
  rows?: (db: Database, whose: Whose) => Promise<Told[]>;
}

/** Names of the things in the game, by their ids, for a file that a person reads. */
const NAMES: ReadonlyMap<string, string> = new Map(
  [
    CONTENT.fish,
    CONTENT.rods,
    CONTENT.baits,
    CONTENT.bobbers,
    CONTENT.bags,
    CONTENT.boats,
    CONTENT.charms,
    CONTENT.parts,
    CONTENT.relics,
    CONTENT.aquarium.habitats,
    CONTENT.aquarium.decor,
    CONTENT.aquarium.tanks,
    CONTENT.aquarium.pieces.kinds,
    CONTENT.traps.kinds,
    CONTENT.nets.kinds,
  ].flatMap((list) =>
    (list as readonly { id: string; name?: string }[]).flatMap(({ id, name }) =>
      name ? [[id, name] as const] : [],
    ),
  ),
);
const nameOf = (id: unknown): unknown => (typeof id === 'string' ? (NAMES.get(id) ?? id) : id);

/** A row as it is, without what is empty or says only which row it is. */
function plain(row: Told, without: ReadonlySet<string>): Told {
  return Object.fromEntries(
    Object.entries(row).flatMap(([key, value]) => {
      const empty = value === null || value === '' || (Array.isArray(value) && value.length === 0);
      if (empty || without.has(key)) return [];
      return [[key, Array.isArray(value) ? value.map(nameOf) : nameOf(value)]];
    }),
  );
}

/** The rows of a table whose `column` names the player. `without`: columns left out of the file. */
const own =
  (table: PgTable, column: PgColumn, ...without: string[]) =>
  async (db: Database, { playerId }: Whose): Promise<Told[]> => {
    if (playerId === undefined) return [];
    const rows = (await db.select().from(table).where(eq(column, playerId))) as Told[];
    const hidden = new Set(['id', 'playerId', 'ownerId', 'visitorId', ...without]);
    return rows.map((row) => plain(row, hidden));
  };

const goes = (title: string, table: PgTable, column: PgColumn, ...without: string[]): Keeping => ({
  fate: 'goes',
  title,
  rows: own(table, column, ...without),
});

/** What the character of an account is called by which others know it. */
const faceIn = (accountId: SQL): SQL<string | null> => nameIn(faceOf(accountId));

/** The name of a player by an id in a column, for rows between two. */
const nameIn = (id: PgColumn | SQL): SQL<string | null> =>
  sql<string | null>`(select n.name from players n where n.id = ${id})`;

const ofPlayer =
  (read: (db: Database, playerId: string) => Promise<Told[]>) =>
  async (db: Database, { playerId }: Whose): Promise<Told[]> =>
    playerId === undefined
      ? []
      : (await read(db, playerId)).map((row) => plain(row, new Set<string>()));

/** Rows of the account, whichever character is played. To be given with `ofAccount`. */
const ofWhole =
  (read: (db: Database, accountId: string) => Promise<Told[]>) =>
  async (db: Database, { accountId }: Whose): Promise<Told[]> =>
    accountId === undefined
      ? []
      : (await read(db, accountId)).map((row) => plain(row, new Set<string>()));

const ofSignIn =
  (read: (db: Database, userId: string) => Promise<Told[]>) =>
  (db: Database, { userId }: Whose): Promise<Told[]> =>
    read(db, userId);

const nobody = (title: string): Keeping => ({ fate: 'nobody', title });

export const KEEPING: Readonly<Record<string, Keeping>> = {
  // ------------------------------------------------------------ who they are
  auth_user: {
    fate: 'goes',
    ofAccount: true,
    title: 'How you sign in',
    rows: ofSignIn((db, userId) =>
      db
        .select({ email: t.authUser.email, since: t.authUser.createdAt })
        .from(t.authUser)
        .where(eq(t.authUser.id, userId)),
    ),
  },
  auth_account: {
    fate: 'goes',
    ofAccount: true,
    title: 'Google and Discord',
    note: 'What they know you by. Your name, your picture and their keys are never kept.',
    rows: ofSignIn((db, userId) =>
      db
        .select({
          with: t.authAccount.providerId,
          id: t.authAccount.accountId,
          since: t.authAccount.createdAt,
        })
        .from(t.authAccount)
        .where(eq(t.authAccount.userId, userId)),
    ),
  },
  auth_session: {
    fate: 'goes',
    ofAccount: true,
    title: 'Where you are signed in',
    note: 'A row for each browser. Which browser, and from where, is not kept.',
    rows: ofSignIn((db, userId) =>
      db
        .select({ since: t.authSession.createdAt, until: t.authSession.expiresAt })
        .from(t.authSession)
        .where(eq(t.authSession.userId, userId)),
    ),
  },
  auth_verification: {
    fate: 'goes',
    title: 'Sign-in codes on their way',
    note: 'Kept for ten minutes, as something nobody can turn back into the code.',
  },
  accounts: {
    fate: 'goes',
    ofAccount: true,
    title: 'Your account',
    note: 'With who may ask you things, join you and see you, as you chose it, and when it is deleted, if you asked for that.',
    rows: ofWhole((db, accountId) =>
      db
        .select({
          since: t.accounts.createdAt,
          ageCheckPassed: t.accounts.ageCheckedAt,
          privacy: t.accounts.privacy,
          leavesAt: t.accounts.leavesAt,
          youPlay: nameIn(sql`${t.accounts.playing}`),
        })
        .from(t.accounts)
        .where(eq(t.accounts.id, accountId)),
    ),
  },
  players: {
    ...goes('You in the game', t.players, t.players.id, 'accountId', 'seatKey'),
    note: 'With where in the game you last stood, so that you are back there after a short break.',
  },

  // ------------------------------------------------------------ what they own and did
  items: goes('Your fish and things', t.items, t.items.playerId, 'caughtBy', 'guildId'),
  trophies: {
    fate: 'goes',
    title: 'Your guild trophies',
    rows: ofPlayer((db, playerId) =>
      db
        .select({
          month: t.trophies.month,
          board: t.trophies.board,
          place: t.trophies.place,
          guild: t.trophies.guild,
        })
        .from(t.trophies)
        .innerJoin(t.items, eq(t.items.id, t.trophies.itemId))
        .where(eq(t.items.playerId, playerId)),
    ),
  },
  species_progress: goes('Your book', t.speciesProgress, t.speciesProgress.playerId),
  rod_catches: goes('What you landed with each rod', t.rodCatches, t.rodCatches.playerId),
  book_standings: goes('How full your book is', t.bookStandings, t.bookStandings.playerId),
  day_catches: goes('Your heaviest fish of these days', t.dayCatches, t.dayCatches.playerId),
  bait: goes('Your bait', t.bait, t.bait.playerId),
  stock: goes('Your parts and relics', t.stock, t.stock.playerId),
  stock_log: goes('How they came and went', t.stockLog, t.stockLog.playerId),
  ledger: goes('How your coins came and went', t.ledger, t.ledger.playerId),
  rod_enchants: goes('Enchants on your rods', t.rodEnchants, t.rodEnchants.playerId),
  altar_drawn: goes('Enchants you have drawn', t.altarDrawn, t.altarDrawn.playerId),
  tanks: goes('Your aquarium: tanks', t.tanks, t.tanks.playerId),
  halls: goes('Your aquarium', t.halls, t.halls.playerId),
  furniture: goes('Your aquarium: furniture', t.furniture, t.furniture.playerId),
  traps: {
    ...goes('Your traps', t.traps, t.traps.playerId, 'seed'),
    note: 'But for the number that decides what gets in, which would tell it beforehand.',
  },
  pets: goes('Your animals', t.pets, t.pets.playerId),
  beds: goes('Your flower bed', t.beds, t.beds.playerId),
  lost_fish: {
    ...goes(
      'Fish that got away from you',
      t.lostFish,
      t.lostFish.playerId,
      'fishId',
      'grams',
      'habitat',
    ),
    note: 'But for which fish each was, what it weighed and its water, which the game tells nobody before it is landed.',
  },
  quests: {
    ...goes('Your quests', t.quests, t.quests.playerId),
    note: 'The one called people-met has whom in the game you talked to and on which day, and how many fish got away from you. The people there go by it when they speak to you. The one called rods-kept has what some rods remember: hearts, meals and the like. The one called findings has the places, rods and pages you have had XP for.',
  },
  requests: goes('What people have asked you for', t.requests, t.requests.playerId),
  weeks: goes('Your Tide Tables', t.weeks, t.weeks.playerId),
  week_tasks: goes('The jobs on them', t.weekTasks, t.weekTasks.playerId),
  jobs: goes('Jobs in hand, and favours people have asked', t.jobs, t.jobs.playerId),
  letters: {
    ...goes('Letters written to you alone', t.letters, t.letters.playerId, 'key'),
    note: 'Letters to everybody are not in this file: they stay in the game.',
  },
  letter_reads: goes('Letters you have opened', t.letterReads, t.letterReads.playerId),
  boss_records: goes(
    'Your fights with great bosses',
    t.bossRecords,
    t.bossRecords.playerId,
    'lastFight',
  ),
  hunt_records: goes('Your great fish', t.huntRecords, t.huntRecords.playerId, 'lastVisit'),

  // ------------------------------------------------------------ others
  friends: {
    fate: 'goes',
    ofAccount: true,
    title: 'Friends and asks',
    rows: ofWhole((db, accountId) =>
      db
        .select({
          player: faceIn(
            sql`case when ${t.friends.lowId} = ${accountId} then ${t.friends.highId} else ${t.friends.lowId} end`,
          ),
          // A no is not told to the one who asked, here no more than in the game.
          state: sql<string>`case when ${t.friends.state} = 'declined' and ${t.friends.askedBy} = ${accountId}
            then 'asked' else ${t.friends.state} end`,
          askedByYou: sql<boolean>`${t.friends.askedBy} = ${accountId}`,
          since: sql<string>`case when ${t.friends.state} = 'friends' then ${t.friends.since}::text end`,
        })
        .from(t.friends)
        .where(or(eq(t.friends.lowId, accountId), eq(t.friends.highId, accountId))),
    ),
  },
  friend_links: {
    fate: 'goes',
    ofAccount: true,
    title: 'Your link for friends',
    rows: ofWhole((db, accountId) =>
      db
        .select({
          token: t.friendLinks.token,
          madeAt: t.friendLinks.madeAt,
          used: t.friendLinks.used,
        })
        .from(t.friendLinks)
        .where(eq(t.friendLinks.accountId, accountId)),
    ),
    note: 'It works for seven days, or until you take it back.',
  },
  blocks: {
    fate: 'goes',
    ofAccount: true,
    title: 'Players you have blocked',
    note: 'Whether somebody has blocked you is theirs to know, and is not in this file.',
    rows: ofWhole((db, accountId) =>
      db
        .select({ player: faceIn(sql`${t.blocks.blockedId}`), since: t.blocks.createdAt })
        .from(t.blocks)
        .where(eq(t.blocks.blockerId, accountId)),
    ),
  },
  guest_stickers: {
    fate: 'goes',
    title: 'Stickers in guest books',
    rows: ofPlayer((db, playerId) =>
      db
        .select({
          sticker: t.guestStickers.sticker,
          day: t.guestStickers.day,
          leftBy: nameIn(t.guestStickers.visitorId),
          inTheHallOf: nameIn(t.guestStickers.ownerId),
        })
        .from(t.guestStickers)
        .where(or(eq(t.guestStickers.ownerId, playerId), eq(t.guestStickers.visitorId, playerId))),
    ),
  },
  stall_goods: goes(
    'What is on your stall',
    t.stallGoods,
    t.stallGoods.sellerId,
    'sellerId',
    'itemId',
    'caughtBy',
  ),
  stall_sales: {
    fate: 'stays',
    title: 'What you bought and sold at stalls',
    note: 'The other player keeps what they got, and the record of the sale stays without you in it.',
    rows: ofPlayer(async (db, playerId) => {
      const rows = await db
        .select()
        .from(t.stallSales)
        .where(or(eq(t.stallSales.sellerId, playerId), eq(t.stallSales.buyerId, playerId)))
        .orderBy(t.stallSales.soldAt);
      return rows.map(({ sellerId, contentId, count, price, fee, soldAt }) => ({
        at: soldAt,
        ...(sellerId === playerId ? { sold: contentId } : { bought: contentId }),
        count,
        price,
        ...(sellerId === playerId && { got: price - fee }),
      }));
    }),
  },
  crates: goes('Crates of looks you opened', t.crates, t.crates.playerId),
  trades: {
    fate: 'stays',
    title: 'Your trades',
    note: 'The other player keeps what they got, and the record of the trade stays without you in it.',
    rows: ofPlayer(async (db, playerId) => {
      const rows = await db
        .select()
        .from(t.trades)
        .where(or(eq(t.trades.aId, playerId), eq(t.trades.bId, playerId)))
        .orderBy(t.trades.madeAt);
      return rows.map(({ aId, gaveA, gaveB, madeAt }) => {
        const [gave, got] = aId === playerId ? [gaveA, gaveB] : [gaveB, gaveA];
        return {
          at: madeAt,
          gave: givenInWords(gave as Parameters<typeof givenInWords>[0]).join('; '),
          got: givenInWords(got as Parameters<typeof givenInWords>[0]).join('; '),
        };
      });
    }),
  },

  // ------------------------------------------------------------ guilds
  guilds: {
    fate: 'stays',
    title: 'Guilds you have chosen an heir in, or are to take over',
    note: 'A guild goes on with another founder. One you were alone in ends; its name, tag and crest stand in the results of past months.',
    rows: ofPlayer((db, playerId) =>
      db
        .select({ guild: t.guilds.name, heirFrom: t.guilds.heirAt })
        .from(t.guilds)
        .where(eq(t.guilds.heirId, playerId)),
    ),
  },
  guild_members: {
    fate: 'goes',
    title: 'Your guild',
    rows: ofPlayer((db, playerId) =>
      db
        .select({
          guild: t.guilds.name,
          tag: t.guilds.tag,
          rank: t.guildMembers.rank,
          since: t.guildMembers.joinedAt,
        })
        .from(t.guildMembers)
        .innerJoin(t.guilds, eq(t.guilds.id, t.guildMembers.guildId))
        .where(eq(t.guildMembers.playerId, playerId)),
    ),
  },
  guild_asks: {
    fate: 'goes',
    title: 'Asks to join a guild, and invitations',
    rows: ofPlayer((db, playerId) =>
      db
        .select({
          guild: t.guilds.name,
          kind: t.guildAsks.kind,
          sentByYou: sql<boolean>`${t.guildAsks.byId} = ${playerId} or ${t.guildAsks.kind} = 'request'`,
          at: t.guildAsks.createdAt,
        })
        .from(t.guildAsks)
        .innerJoin(t.guilds, eq(t.guilds.id, t.guildAsks.guildId))
        .where(or(eq(t.guildAsks.playerId, playerId), eq(t.guildAsks.byId, playerId))),
    ),
  },
  guild_news: {
    fate: 'stays',
    title: 'What your guild was told of you',
    rows: ofPlayer((db, playerId) =>
      db
        .select({ guild: t.guilds.name, what: t.guildNews.kind, at: t.guildNews.createdAt })
        .from(t.guildNews)
        .innerJoin(t.guilds, eq(t.guilds.id, t.guildNews.guildId))
        .where(eq(t.guildNews.playerId, playerId)),
    ),
  },
  guild_scores: goes(
    'What you brought your guilds, by month',
    t.guildScores,
    t.guildScores.playerId,
    'guildId',
  ),
  guild_parts: goes('Your part in weekly goals', t.guildParts, t.guildParts.playerId, 'guildId'),
  guild_gifts: goes('Gifts you have taken', t.guildGifts, t.guildGifts.playerId),
  guild_results: {
    fate: 'stays',
    title: 'Months of guilds whose best fish was yours',
    note: "The guild's place stays, and the fish. That it was yours does not.",
    rows: ofPlayer((db, playerId) =>
      db
        .select({
          month: t.guildResults.month,
          board: t.guildResults.board,
          place: t.guildResults.place,
          guild: t.guildResults.name,
        })
        .from(t.guildResults)
        .where(sql`${t.guildResults.fish} ->> 'by' = ${playerId}`),
    ),
  },
  guild_weeks: nobody("Guilds' weekly goals"),
  guild_tanks: nobody("Tanks of guilds' halls"),
  guild_decor: nobody('Things bought for guilds'),

  // ------------------------------------------------------------ keeping the rules
  reports: {
    fate: 'stays',
    title: 'Reports you have sent',
    note: 'They stay until they are dealt with, without your name and your lines. Reports about you go with you. They are not in this file, for they could tell who sent them: write to us about those.',
    rows: ofPlayer(async (db, playerId) => {
      const rows = await db
        .select()
        .from(t.reports)
        .where(eq(t.reports.reporterId, playerId))
        .orderBy(t.reports.createdAt);
      return rows.map(({ kind, reason, status, createdAt, context }) => ({
        kind,
        reason,
        at: createdAt,
        status,
        // What others said is theirs.
        yourLinesKeptWithIt: (context as { playerId: string | null; text: string }[]).flatMap(
          (line) => (line.playerId === playerId ? [line.text] : []),
        ),
      }));
    }),
  },
  sanctions: {
    fate: 'goes',
    ofAccount: true,
    title: 'Warnings, mutes and the like',
    rows: ofWhole(async (db, accountId) => {
      const rows = await db
        .select({ row: t.sanctions, of: t.players.name })
        .from(t.sanctions)
        .leftJoin(t.players, eq(t.players.id, t.sanctions.playerId))
        .where(eq(t.sanctions.accountId, accountId));
      return rows.map(
        ({ row: { id: _, accountId: __, playerId: ___, taken: ____, ...said }, of }) => ({
          ...said,
          of,
        }),
      );
    }),
    note: 'If you are banned, suspended or muted when you go, that stays in force for whoever signs in the same way: as a fingerprint made with a key, never as your address.',
  },
  bars: nobody('What held of players who have gone'),
  owner_log: {
    fate: 'stays',
    title: 'What was done on the owner’s page about you',
    note: 'The lines stay without you in them.',
    rows: ofPlayer((db, playerId) =>
      db
        .select({ at: t.ownerLog.at, did: t.ownerLog.did })
        .from(t.ownerLog)
        .where(eq(t.ownerLog.playerId, playerId)),
    ),
  },
  watch: {
    fate: 'goes',
    title: 'Sums of how you fish',
    note: 'They tell a script from a person. Whether they led to anything, and fights kept for a person to look at, are not in this file: write to us about those.',
    rows: ofPlayer((db, playerId) =>
      db
        .select({ sums: t.watch.numbers, at: t.watch.updatedAt })
        .from(t.watch)
        .where(eq(t.watch.playerId, playerId)),
    ),
  },

  // ------------------------------------------------------------ about nobody
  notes: nobody('Notes to us, which do not say who sent them'),
  wood_stages: nobody(
    'How far the wood has grown and the building is, which everybody does together',
  ),
  sea_goals: nobody('The goal of all seas, counted over everybody together'),
  tallies: nobody('Counts of what happens in the game over everybody together'),
  error_reports: nobody('Error reports'),
  switches: nobody('Things the owner can turn off'),
  seas: nobody('What a sea has filled together, for some minutes'),
  servers: nobody('The game servers that run at this moment'),
  server_rooms: nobody('The seas open on them, and how full each is'),
  server_notes: {
    fate: 'goes',
    title: 'Which sea you are in at this moment',
    note: 'So that friends can join you. It is gone two minutes after you stop playing.',
    rows: ofPlayer((db, playerId) =>
      db
        .select({ sea: t.serverNotes.value })
        .from(t.serverNotes)
        .where(eq(t.serverNotes.key, whereKey(playerId))),
    ),
  },
};
