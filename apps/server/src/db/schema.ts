import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable as openTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/**
 * The game's tables. Each change here needs a migration: run
 * `pnpm --filter @fishly/server db:generate` and commit the SQL it writes to
 * `apps/server/drizzle`. The server applies new migrations when it starts.
 *
 * Only what sign-in needs is stored about a person (CLAUDE.md rule 11).
 */

/**
 * Every table is locked by row-level security with no rule that lets anybody in. The game server
 * goes past it, being the tables' owner. A host's own way to the tables over the web, such as
 * Supabase's Data API, finds nothing there, should it ever be switched on.
 */
const pgTable = ((...table: Parameters<typeof openTable>) =>
  openTable(...table).enableRLS()) as unknown as typeof openTable;

const created = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const when = (name: string) => timestamp(name, { withTimezone: true });
/** A player this row is about, and goes with. */
const player = (name: string) =>
  uuid(name)
    .notNull()
    .references(() => players.id, { onDelete: 'cascade' });

/**
 * Who someone is to the game. One account has up to three characters
 * (`players`). A signed-in person's account is made only once they pass the age check.
 */
export const accounts = pgTable(
  'accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** 'auth' for a signed-in person, or 'dev' for the development stand-in. */
    provider: text('provider').notNull(),
    /** For 'auth', their id in `auth_user`. For 'dev', a random key their browser keeps. */
    subject: text('subject').notNull(),
    /** Not used: what holds a player back is in `sanctions`, which knows since when, why and for how long. */
    status: text('status').notNull().default('active'),
    /**
     * When they said they were 13 or over. Their birth date is not kept: only
     * that the check passed. Empty for the development stand-in.
     */
    ageCheckedAt: timestamp('age_checked_at', { withTimezone: true }),
    /**
     * The character that is played, or was last (`characters.ts`). Empty for a stand-in,
     * who has only one, and it may name one who has been deleted since: then none is chosen.
     */
    playing: uuid('playing'),
    /** Who may ask them things, join them and see them, as `Privacy`. Empty is the usual choices. */
    privacy: jsonb('privacy').notNull().default({}),
    /** When everything about them is deleted, if they have asked for it (`leaving.ts`). */
    leavesAt: when('leaves_at'),
    createdAt: created(),
  },
  (table) => [
    unique('accounts_provider_subject').on(table.provider, table.subject),
    index('accounts_leaving').on(table.leavesAt).where(sql`${table.leavesAt} is not null`),
  ],
);

/** A character in the game: an account has up to three (`characters.ts`), each with all of this for itself. */
export const players = pgTable(
  'players',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    /**
     * The display name, chosen at sign-up and unique whatever the capitals.
     * Empty for the development stand-in, who gets a made-up name each time.
     */
    name: text('name'),
    /** When the name last changed after sign-up. Empty while the one free change is unused. */
    nameChangedAt: timestamp('name_changed_at', { withTimezone: true }),
    /** The character's look, as `CharacterLook`. Saved from the character creator (task 1.9). */
    look: jsonb('look'),
    /**
     * Whether they may choose their build, skin and face once more. Set for
     * those who made their character before the full creator came.
     */
    canRemake: boolean('can_remake').notNull().default(false),
    /** All XP ever earned. The level is worked out from it. */
    xp: bigint('xp', { mode: 'number' }).notNull().default(0),
    /** Changed only through `changeCoins`, which writes the ledger in the same transaction. */
    coins: bigint('coins', { mode: 'number' }).notNull().default(0),
    /** The rod in hand. */
    rodId: text('rod_id').notNull(),
    /** The bait that goes on the hook, if any; the bobber in use, or empty for the first; and the charms worn. */
    baitId: text('bait_id'),
    bobberId: text('bobber_id'),
    charms: text('charms').array().notNull().default(sql`'{}'::text[]`),
    /**
     * The step of the guided first catch the player is on, or 999 once they
     * have finished or skipped it (`GUIDE_FINISHED`). Players saved before the
     * guide came start with it finished.
     */
    guideStep: smallint('guide_step').notNull().default(0),
    /** The places in the sea they have landed on, by id, for their chart. Home is not listed. */
    visited: text('visited').array().notNull().default(sql`'{}'::text[]`),
    /**
     * Things found at sea: the hour, counted from 1970, that the player last
     * took one in and how many in it; where their map says to dig, if they
     * have one; and how many chests they have dug up.
     */
    findHour: integer('find_hour').notNull().default(0),
    finds: smallint('finds').notNull().default(0),
    burial: text('burial'),
    chests: integer('chests').notNull().default(0),
    /** The net on the stern of whatever boat they sail, and the recipe they follow. Empty for none. */
    netId: text('net_id'),
    recipeId: text('recipe_id'),
    /** Weeks whose Tide Table they filled, in all. */
    cards: integer('cards').notNull().default(0),
    /** The id of the title worn under the name (see `titles.ts` in packages/shared), if any. */
    title: text('title'),
    /** Made afresh by the page the player sits down on, and emptied as it goes (`moving.ts`). */
    seatKey: uuid('seat_key'),
    /** Points earned for guilds over all months, for titles; and when they last left a guild by choice. */
    guildPoints: integer('guild_points').notNull().default(0),
    guildLeftAt: when('guild_left_at'),
    /** When this character is deleted, if that was asked for. The account has a day of its own. */
    leavesAt: when('leaves_at'),
    /** Where in the sea they last were, as `Whereabouts`: for a quarter of an hour the way back there. */
    whereabouts: jsonb('whereabouts'),
    /** The town whose inn has their bed, where a visit begins after a longer break. The old quay if empty. */
    inn: text('inn'),
    createdAt: created(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('players_account').on(table.accountId),
    uniqueIndex('players_name_unique').on(sql`lower(${table.name})`),
    // For the list of halls to visit, those played most lately first.
    index('players_last_seen').on(table.lastSeenAt),
    index('players_leaving').on(table.leavesAt).where(sql`${table.leavesAt} is not null`),
    check('players_xp_not_negative', sql`${table.xp} >= 0`),
    check('players_coins_not_negative', sql`${table.coins} >= 0`),
  ],
);

/**
 * Everything a player owns, each with its own id, so a duplicated item shows
 * up as one id in two places. Bait is only counted (`bait`).
 */
export const items = pgTable(
  'items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /**
     * 'fish' in the bag or a tank, a 'rod', 'bobber', 'charm', 'boat' or (larger)
     * 'bag' owned, for the aquarium a 'habitat' or a 'decor', or from the workbench
     * a 'trap', a 'net' or a 'key' thing.
     */
    kind: text('kind').notNull(),
    /** The id of the fish, rod, bobber, charm, boat or bag in the game data. */
    contentId: text('content_id').notNull(),
    /** For a fish: its weight, size class and whether it was a clean catch. */
    grams: integer('grams'),
    size: text('size'),
    clean: boolean('clean'),
    /** For a fish: what is special about it. `coat` is a coat's id in the game data. */
    shiny: boolean('shiny').notNull().default(false),
    blessed: boolean('blessed').notNull().default(false),
    coat: text('coat'),
    /** A fish the player has marked to keep: Sell all leaves it. */
    favourite: boolean('favourite').notNull().default(false),
    /** For a fish: how it was caught, 'rod', 'trap', 'net' or 'bird'. */
    by: text('by').notNull().default('rod'),
    /** For a fish living in the player's aquarium: its tank. Empty for one in the bag. */
    tankId: text('tank_id'),
    /** For a thing that has changed hands: when it last did, and for a fish who caught it. */
    tradedAt: when('traded_at'),
    caughtBy: uuid('caught_by').references(() => players.id, { onDelete: 'set null' }),
    /** Set when that tank is in a guild's hall. The fish stays its owner's. */
    guildId: uuid('guild_id').references((): AnyPgColumn => guilds.id, { onDelete: 'restrict' }),
    createdAt: created(),
  },
  (table) => [
    index('items_player').on(table.playerId),
    index('items_guild').on(table.guildId).where(sql`${table.guildId} is not null`),
    check(
      'items_guild_tank',
      sql`${table.guildId} is null or (${table.kind} = 'fish' and ${table.tankId} is not null)`,
    ),
    check('items_by', sql`${table.by} in ('rod', 'trap', 'net', 'bird')`),
    index('items_caught_by').on(table.caughtBy).where(sql`${table.caughtBy} is not null`),
    // One of each: a second save of the same purchase or prize is refused.
    uniqueIndex('items_owned_once')
      .on(table.playerId, table.kind, table.contentId)
      .where(
        sql`${table.kind} in ('rod', 'bobber', 'charm', 'boat', 'bag', 'habitat', 'look', 'flag', 'trap', 'net', 'key')`,
      ),
  ],
);

/** The tanks in a player's aquarium hall, and what each is made to look like. */
export const tanks = pgTable(
  'tanks',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The tank's id in the game data. */
    tankId: text('tank_id').notNull(),
    habitat: text('habitat').notNull(),
    /** The decorations in its places, by id and in order. Empty words are empty places. */
    plants: text('plants').array().notNull().default(sql`'{}'::text[]`),
    ornaments: text('ornaments').array().notNull().default(sql`'{}'::text[]`),
    light: text('light'),
    createdAt: created(),
  },
  (table) => [primaryKey({ columns: [table.playerId, table.tankId] })],
);

/** The furniture a player owns for their aquarium hall, a row for each piece. One with no spot is put away. */
export const furniture = pgTable(
  'furniture',
  {
    id: uuid('id').primaryKey(),
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** Its kind in the game data, and its place in the list of paints. */
    kind: text('kind').notNull(),
    paint: integer('paint').notNull(),
    /** Where it stands in the hall's own metres, and how many eighths it is turned. */
    x: doublePrecision('x'),
    z: doublePrecision('z'),
    turn: integer('turn'),
    /** The species of the fish mounted on it, and how heavy the owner's heaviest was then. */
    fish: text('fish'),
    grams: integer('grams'),
    createdAt: created(),
  },
  (table) => [
    index('furniture_player').on(table.playerId),
    check(
      'furniture_spot',
      sql`(${table.x} is null) = (${table.z} is null) and (${table.x} is null) = (${table.turn} is null)`,
    ),
  ],
);

/**
 * A player's aquarium hall as a whole: whether visitors may come in, and what
 * its fish have earned that waits to be collected (`income.ts` in
 * packages/shared). A player with no row has an open hall and nothing waiting.
 */
export const halls = pgTable('halls', {
  playerId: uuid('player_id')
    .primaryKey()
    .references(() => players.id, { onDelete: 'cascade' }),
  open: boolean('open').notNull().default(true),
  /** What waits, in parts: coins, XP and each bait by its id; and the hours it took. */
  coins: doublePrecision('coins').notNull().default(0),
  xp: doublePrecision('xp').notNull().default(0),
  bait: jsonb('bait').$type<Record<string, number>>().notNull().default({}),
  hours: doublePrecision('hours').notNull().default(0),
  /** When that was worked out. */
  settledAt: timestamp('settled_at', { withTimezone: true }).notNull().defaultNow(),
  /** The food the fish were last given, and until when it helps. */
  food: text('food'),
  fedUntil: timestamp('fed_until', { withTimezone: true }),
});

/**
 * The guest books: a sticker each visitor may leave in a hall once a day, and
 * nothing in words.
 */
export const guestStickers = pgTable(
  'guest_stickers',
  {
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    visitorId: uuid('visitor_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The day it was left, the same everywhere in the world. */
    day: date('day').notNull(),
    /** The sticker's id in the game data. */
    sticker: text('sticker').notNull(),
    createdAt: created(),
  },
  (table) => [
    primaryKey({ columns: [table.ownerId, table.visitorId, table.day] }),
    index('guest_stickers_owner').on(table.ownerId, table.createdAt),
  ],
);

/** The quests a player has taken, and how far each has come (`quests.ts` in packages/shared). */
export const quests = pgTable(
  'quests',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The quest's id in the game data. */
    questId: text('quest_id').notNull(),
    step: smallint('step').notNull().default(0),
    /** For the step in hand: fish landed, and the spots seen to, by id, or how its puzzle stands. */
    count: integer('count').notNull().default(0),
    found: text('found').array().notNull().default(sql`'{}'::text[]`),
    /** When it was finished and its prize given. Empty while under way. */
    doneAt: timestamp('done_at', { withTimezone: true }),
    createdAt: created(),
  },
  (table) => [primaryKey({ columns: [table.playerId, table.questId] })],
);

/** The fish each person would like of a player, and how many they have had. */
export const requests = pgTable(
  'requests',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The townsperson who asks. */
    personId: text('person_id').notNull(),
    /** What they would like now, any one of them, and since when: only what was landed later is fresh. */
    wants: text('wants').array().notNull().default(sql`'{}'::text[]`),
    since: when('since'),
    done: integer('done').notNull().default(0),
    /** From when they asked for one fish at a time, and rested between two. Read once, and never written. */
    fishId: text('fish_id'),
    restUntil: timestamp('rest_until', { withTimezone: true }),
  },
  (table) => [primaryKey({ columns: [table.playerId, table.personId] })],
);

/** How many pieces of each bait a player has. */
export const bait = pgTable(
  'bait',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    baitId: text('bait_id').notNull(),
    count: integer('count').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.baitId] }),
    check('bait_count_not_negative', sql`${table.count} >= 0`),
  ],
);

const owner = () =>
  uuid('player_id')
    .notNull()
    .references(() => players.id, { onDelete: 'cascade' });

/** How many of each crafting part and relic a player has: the pouch. */
export const stock = pgTable(
  'stock',
  {
    playerId: owner(),
    /** The id of the part or relic in the game data. */
    contentId: text('content_id').notNull(),
    count: integer('count').notNull().default(0),
    /** How many of them came up beside fish. The rest are lines of `stock_log`. */
    fished: integer('fished').notNull().default(0),
    /** Fish landed since the last one that came up by itself, for the certain one. */
    since: integer('since').notNull().default(0),
    /** Whether they ever had one, however it came. */
    known: boolean('known').notNull().default(false),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.contentId] }),
    check('stock_count_in_range', sql`${table.count} between 0 and 999`),
    check('stock_since_not_negative', sql`${table.since} >= 0 and ${table.fished} >= 0`),
  ],
);

/** Every other change to the pouch, with why. Never edited: count = fished + the sum of the changes. */
export const stockLog = pgTable(
  'stock_log',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    playerId: owner(),
    contentId: text('content_id').notNull(),
    change: integer('change').notNull(),
    /** Such as 'made bollard-rod', 'altar', 'bought', 'week', 'chest', 'boss ithmere' or 'full'. */
    reason: text('reason').notNull(),
    createdAt: created(),
  },
  (table) => [
    index('stock_log_player').on(table.playerId),
    check('stock_log_change_not_zero', sql`${table.change} <> 0`),
  ],
);

/** The traps a player has in the water. Four places, so there can never be a fifth. */
export const traps = pgTable(
  'traps',
  {
    playerId: owner(),
    place: smallint('place').notNull(),
    kindId: text('kind_id').notNull(),
    area: text('area').notNull(),
    habitat: text('habitat').notNull(),
    x: doublePrecision('x').notNull(),
    z: doublePrecision('z').notNull(),
    /** What its fish are decided from. Never sent to a browser. */
    seed: bigint('seed', { mode: 'number' }).notNull(),
    /** From when the next fish counts. */
    since: timestamp('since', { withTimezone: true }).notNull(),
    /** When each fish got in that stayed inside when some were last taken out. */
    left: timestamp('left_at', { withTimezone: true })
      .array()
      .notNull()
      .default(sql`'{}'::timestamptz[]`),
    /** How many have been taken out, which numbers the next. */
    taken: integer('taken').notNull().default(0),
    baitId: text('bait_id'),
    baitLeft: smallint('bait_left').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.place] }),
    check('traps_place', sql`${table.place} between 1 and 4`),
    check('traps_taken', sql`${table.taken} >= 0`),
    check('traps_left', sql`cardinality(${table.left}) <= 5`),
    check('traps_bait', sql`${table.baitLeft} between 0 and 20`),
  ],
);

/** What grows in a player's bed at Cinderbloom Beds: the scale of a fish, and since when. No row is an empty bed. */
export const beds = pgTable('beds', {
  playerId: uuid('player_id')
    .primaryKey()
    .references(() => players.id, { onDelete: 'cascade' }),
  /** The species the scale was from, by its id in the game data. */
  fishId: text('fish_id').notNull(),
  plantedAt: timestamp('planted_at', { withTimezone: true }).notNull(),
});

/**
 * The fish that got away from a player and are kept for them by the Unlanded
 * (`packages/content/src/unlanded.ts`): at most twelve that wait and twelve that were landed
 * after all. Which fish it was is never sent to a browser before it is landed.
 */
export const lostFish = pgTable(
  'lost_fish',
  {
    id: uuid('id').primaryKey(),
    playerId: owner(),
    fishId: text('fish_id').notNull(),
    grams: integer('grams').notNull(),
    size: text('size').notNull(),
    rarity: text('rarity').notNull(),
    /** How it splashed at the bite, and how it went: off the hook, or nobody struck. */
    splash: smallint('splash').notNull(),
    how: text('how').notNull(),
    /** Where it was hooked. */
    area: text('area').notNull(),
    habitat: text('habitat').notNull(),
    lostAt: timestamp('lost_at', { withTimezone: true }).notNull(),
    /** What was said of it in the chair, and when: from then on it is in the pool. */
    said: text('said').array().notNull().default(sql`'{}'::text[]`),
    toldAt: when('told_at'),
    landedAt: when('landed_at'),
  },
  (table) => [
    index('lost_fish_player').on(table.playerId),
    check('lost_fish_grams', sql`${table.grams} > 0`),
    check('lost_fish_splash', sql`${table.splash} between 1 and 3`),
    check('lost_fish_how', sql`${table.how} in ('slipped', 'missed')`),
    check('lost_fish_said', sql`cardinality(${table.said}) <= 3`),
    // Nothing comes out of the pool that nobody told.
    check('lost_fish_landed', sql`${table.landedAt} is null or ${table.toldAt} is not null`),
  ],
);

/** The animals a player has met, and won by coming back with something to eat (`packages/content/src/pets.ts`). No row: they have not met. */
export const pets = pgTable(
  'pets',
  {
    playerId: owner(),
    kindId: text('kind_id').notNull(),
    /** Visits with a meal, until it is theirs. */
    visits: smallint('visits').notNull().default(0),
    /** When it last had a meal that counted. */
    fedAt: when('fed_at'),
    /** What it has grown by beside its player, and how many others have stroked it. */
    grown: integer('grown').notNull().default(0),
    strokes: integer('strokes').notNull().default(0),
    /** What its player calls it, after the word filter, and the hat it wears, by its id. Empty for none. */
    name: text('name').notNull().default(''),
    hat: text('hat').notNull().default(''),
    /** The one that goes along. */
    along: boolean('along').notNull().default(false),
    createdAt: created(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.kindId] }),
    uniqueIndex('pets_along').on(table.playerId).where(sql`${table.along}`),
    check(
      'pets_counts',
      sql`${table.visits} >= 0 and ${table.grown} >= 0 and ${table.strokes} >= 0`,
    ),
    check('pets_name', sql`char_length(${table.name}) <= 16`),
  ],
);

/** The enchant each rod wears: one in the first slot, and from the Star Relic one in the second. A rod keeps nothing of what it wore before. */
export const rodEnchants = pgTable(
  'rod_enchants',
  {
    playerId: owner(),
    rodId: text('rod_id').notNull(),
    slot: smallint('slot').notNull(),
    enchantId: text('enchant_id').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.rodId, table.slot] }),
    check('rod_enchants_slot', sql`${table.slot} in (1, 2)`),
  ],
);

/** What a player has drawn at the altar since each pool was last full: none of it comes again before the rest has. */
export const altarDrawn = pgTable(
  'altar_drawn',
  {
    playerId: owner(),
    enchantId: text('enchant_id').notNull(),
    createdAt: created(),
  },
  (table) => [primaryKey({ columns: [table.playerId, table.enchantId] })],
);

/** A player's Tide Table for one week. */
export const weeks = pgTable(
  'weeks',
  {
    playerId: owner(),
    /** Weeks since Monday 5 January 1970. */
    week: integer('week').notNull(),
    /** Jobs changed for another. */
    swaps: smallint('swaps').notNull().default(0),
    /** How many of the prizes for jobs done have been given: at 3, 6 and 9. */
    prizes: smallint('prizes').notNull().default(0),
    createdAt: created(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.week] }),
    check('weeks_swaps', sql`${table.swaps} between 0 and 3`),
    check('weeks_prizes', sql`${table.prizes} between 0 and 3`),
  ],
);

/** The nine jobs of a week, as they were dealt, and how far each has come. */
export const weekTasks = pgTable(
  'week_tasks',
  {
    playerId: owner(),
    week: integer('week').notNull(),
    slot: smallint('slot').notNull(),
    kindId: text('kind_id').notNull(),
    /** The water, as area/habitat, or the fish it is about. */
    about: text('about'),
    goal: integer('goal').notNull(),
    count: integer('count').notNull().default(0),
    /** For jobs about different ones, those already counted; for kilograms, the grams left over. */
    seen: text('seen').array().notNull().default(sql`'{}'::text[]`),
    /** What it pays, fixed when it was dealt. */
    coins: integer('coins').notNull(),
    xp: integer('xp').notNull(),
    /** When it was paid. */
    doneAt: timestamp('done_at', { withTimezone: true }),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.week, table.slot] }),
    check('week_tasks_slot', sql`${table.slot} between 0 and 8`),
    check('week_tasks_count', sql`${table.count} between 0 and ${table.goal}`),
    check('week_tasks_done', sql`(${table.doneAt} is not null) = (${table.count} = ${table.goal})`),
    check('week_tasks_pay', sql`${table.coins} >= 0 and ${table.xp} >= 0 and ${table.goal} > 0`),
  ],
);

/**
 * Jobs in a player's hand from the boards of the large towns, and the favours that
 * wait (town 'favour'). Each is kept as it was dealt, with what it pays. One that
 * was paid stays for its day, so that nobody takes it down twice.
 */
export const jobs = pgTable(
  'jobs',
  {
    playerId: owner(),
    town: text('town').notNull(),
    /** Days since 1 January 1970, UTC. */
    day: integer('day').notNull(),
    slot: smallint('slot').notNull(),
    tag: text('tag').notNull(),
    /** A water as area/habitat, a fish, a person or a town. */
    about: text('about'),
    goal: integer('goal').notNull(),
    count: integer('count').notNull().default(0),
    coins: integer('coins').notNull(),
    xp: integer('xp').notNull(),
    paidAt: when('paid_at'),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.town, table.day, table.slot] }),
    check('jobs_slot', sql`${table.slot} between 0 and 7`),
    check('jobs_count', sql`${table.goal} > 0 and ${table.count} between 0 and ${table.goal}`),
    check('jobs_pay', sql`${table.coins} >= 0 and ${table.xp} >= 0`),
  ],
);

/**
 * Letters from the maker of the game (`pnpm post`): one row each, also for one
 * that is for everybody. Who has opened it is in `letter_reads`, and only that.
 */
export const letters = pgTable(
  'letters',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    /** For letters that the game writes by itself, such as 'welcome': there is one of each. */
    key: text('key').unique(),
    /** Whom it is for, or empty for everybody who joined in between these two. */
    playerId: uuid('player_id').references(() => players.id, { onDelete: 'cascade' }),
    joinedAfter: when('joined_after'),
    joinedBefore: when('joined_before'),
    title: text('title').notNull(),
    /** Its paragraphs. */
    lines: text('lines').array().notNull(),
    /** What comes with it, as a list of `Present`. */
    presents: jsonb('presents').notNull().default([]),
    writtenAt: when('written_at').notNull().defaultNow(),
    /** From then on nobody finds it any more who has not opened it. */
    endsAt: when('ends_at'),
    /** The same, as the owner took it back. */
    recalledAt: when('recalled_at'),
  },
  (table) => [
    index('letters_player').on(table.playerId).where(sql`${table.playerId} is not null`),
    check('letters_lines', sql`cardinality(${table.lines}) between 1 and 8`),
  ],
);

/** A letter somebody has opened, and when they took out what came with it. */
export const letterReads = pgTable(
  'letter_reads',
  {
    playerId: owner(),
    letterId: integer('letter_id')
      .notNull()
      .references(() => letters.id, { onDelete: 'cascade' }),
    openedAt: when('opened_at').notNull().defaultNow(),
    takenAt: when('taken_at'),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.letterId] }),
    index('letter_reads_letter').on(table.letterId),
  ],
);

/** Per player and species, for the book: how many, the heaviest, Giant and Tiny, and when the first came. */
export const speciesProgress = pgTable(
  'species_progress',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    fishId: text('fish_id').notNull(),
    catches: integer('catches').notNull().default(0),
    heaviestGrams: integer('heaviest_grams').notNull(),
    /** The heaviest off the player's own line, and when it came: traps and nets do not count for it. */
    lineGrams: integer('line_grams').notNull().default(0),
    lineAt: timestamp('line_at', { withTimezone: true }).notNull().defaultNow(),
    /** Whether a Giant one, and a Tiny one, has been caught. */
    giant: boolean('giant').notNull().default(false),
    tiny: boolean('tiny').notNull().default(false),
    shiny: boolean('shiny').notNull().default(false),
    blessed: boolean('blessed').notNull().default(false),
    /** The coats caught, by id. */
    coats: text('coats').array().notNull().default(sql`'{}'::text[]`),
    /** Catches since the last Shiny one: at the guarantee, the next is Shiny. */
    sinceShiny: integer('since_shiny').notNull().default(0),
    firstCaughtAt: timestamp('first_caught_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.fishId] }),
    // For the board of a species (task 3.18).
    index('species_progress_line')
      .on(table.fishId, table.lineGrams.desc(), table.lineAt)
      .where(sql`${table.lineGrams} > 0`),
  ],
);

/** Per player and rod: how many fish came in on it, how many of them were special, and the heaviest. Counted since task 5.85. */
export const rodCatches = pgTable(
  'rod_catches',
  {
    playerId: player('player_id'),
    /** The rod's id in the game data. */
    rodId: text('rod_id').notNull(),
    landed: integer('landed').notNull(),
    special: integer('special').notNull().default(0),
    heaviestGrams: integer('heaviest_grams').notNull(),
    heaviestFish: text('heaviest_fish').notNull(),
    since: when('since').notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.rodId] }),
    check('rod_catches_special', sql`${table.special} between 0 and ${table.landed}`),
  ],
);

/** What a player has done against each great boss (task 3.6). */
export const bossRecords = pgTable(
  'boss_records',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The boss's id in the game data. */
    bossId: text('boss_id').notNull(),
    wins: integer('wins').notNull().default(0),
    /** Fish still to come up in its coat. */
    coated: smallint('coated').notNull().default(0),
    /** The fewest hits taken in a win. */
    fewestHits: smallint('fewest_hits').notNull().default(0),
    /** The last fight paid for: none is ever paid for twice. */
    lastFight: uuid('last_fight').notNull(),
    firstWonAt: timestamp('first_won_at', { withTimezone: true }),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.bossId] }),
    check('boss_records_not_negative', sql`${table.coated} >= 0`),
  ],
);

/** What a player has done in each of the hunts (task 5.5). */
export const huntRecords = pgTable(
  'hunt_records',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The hunt's id in the game data. */
    huntId: text('hunt_id').notNull(),
    /** Visits they had a part in, and those they landed one in. */
    met: integer('met').notNull().default(0),
    landings: integer('landings').notNull().default(0),
    /** The last visit they were paid for, on whatever server: none is ever paid for twice. */
    lastVisit: text('last_visit').notNull(),
    firstLandedAt: timestamp('first_landed_at', { withTimezone: true }),
    /** How many had a part in the visit they landed their first in, with them. */
    company: smallint('company').notNull().default(0),
    /** The last week that one of these brought their guild something. */
    scoredWeek: integer('scored_week').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.huntId] }),
    check('hunt_records_landings', sql`${table.landings} between 0 and ${table.met}`),
  ],
);

/**
 * Every change to a player's coins, with why and the balance after. Never
 * edited: it is how the coins in the game are counted and exploits traced.
 */
export const ledger = pgTable(
  'ledger',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    change: bigint('change', { mode: 'number' }).notNull(),
    balance: bigint('balance', { mode: 'number' }).notNull(),
    /** A short reason, such as 'sold fish'. */
    reason: text('reason').notNull(),
    createdAt: created(),
  },
  (table) => [
    index('ledger_player').on(table.playerId),
    // A thing given back by `pnpm mend`, or that came with a letter, has a line too, which changes no coins.
    check(
      'ledger_change_not_zero',
      sql`${table.change} <> 0 or ${table.reason} like 'mended: %' or ${table.reason} like 'letter %'`,
    ),
  ],
);

/*
 * Sign-in, kept by Better Auth. Only what signing in needs: an email address
 * and the sign-in provider's id for the person. Names and pictures from
 * Google or Discord, sign-in tokens, IP addresses and browser details are not
 * kept (see `src/auth/auth.ts`).
 */

const stamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
};

export const authUser = pgTable('auth_user', {
  id: text('id').primaryKey(),
  /** Better Auth needs one; always the same placeholder. The display name is on `players`. */
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull(),
  image: text('image'),
  ...stamps,
});

export const authSession = pgTable(
  'auth_session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => authUser.id, { onDelete: 'cascade' }),
    ...stamps,
  },
  (table) => [index('auth_session_user').on(table.userId)],
);

export const authAccount = pgTable(
  'auth_account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => authUser.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    ...stamps,
  },
  (table) => [index('auth_account_user').on(table.userId)],
);

export const authVerification = pgTable(
  'auth_verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ...stamps,
  },
  (table) => [index('auth_verification_identifier').on(table.identifier)],
);

/**
 * Who has blocked whom (task 1.11), account by account, so that nobody comes back
 * as another of their characters. Neither sees the other's chat. Kept until the
 * blocker undoes it.
 */
export const blocks = pgTable(
  'blocks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    blockerId: uuid('blocker_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    blockedId: uuid('blocked_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    createdAt: created(),
  },
  (table) => [
    unique('blocks_pair').on(table.blockerId, table.blockedId),
    check('blocks_not_self', sql`${table.blockerId} <> ${table.blockedId}`),
  ],
);

/**
 * Reports, for the moderation screen (tasks 1.11 and 3.13). Chat itself is never
 * saved: a report is the only place a message is kept, with the lines around
 * it as the room had them in memory.
 */
export const reports = pgTable(
  'reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Empty once whoever sent it has deleted their account. */
    reporterId: uuid('reporter_id').references(() => players.id, { onDelete: 'set null' }),
    reportedId: uuid('reported_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** What is reported: a line of 'chat', a 'name', a 'guild', a 'trade' or how somebody plays ('play'). */
    kind: text('kind').notNull().default('chat'),
    /** For a trade its id; for a guild its id, name, tag and crest. */
    about: jsonb('about'),
    /** 'rude', 'personal', 'spam', 'cheating' or 'other'. */
    reason: text('reason').notNull(),
    /** The reported message as typed, and as others saw it after the filter; or the name reported. */
    said: text('said').notNull(),
    shown: text('shown').notNull(),
    /** The lines around it, oldest first: name, player id (if saved), what was shown, when. */
    context: jsonb('context').notNull(),
    /** 'open' until the owner deals with it: 'acted' if something followed, else 'dismissed'. Deleted 90 days after. */
    status: text('status').notNull().default('open'),
    closedAt: when('closed_at'),
    createdAt: created(),
  },
  (table) => [
    index('reports_status').on(table.status),
    index('reports_reported').on(table.reportedId),
  ],
);

/**
 * Errors from the page and the game server (task 1.16), kept here rather
 * than sent to an outside service. Only the message, where in the code it
 * happened and the game's version are kept, cleaned of addresses and
 * numbers that could name someone; no player, IP address or browser. The
 * same error from the same version is one row with a count. Rows are
 * deleted 30 days after they were last seen.
 */
export const errorReports = pgTable(
  'error_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** 'page' or 'server'. */
    source: text('source').notNull(),
    message: text('message').notNull(),
    /** The top of the stack, with no query strings. */
    place: text('place').notNull(),
    version: text('version').notNull(),
    /** A hash of the four above, so the same error adds to one row. */
    fingerprint: text('fingerprint').notNull(),
    count: integer('count').notNull().default(1),
    firstSeen: created(),
    lastSeen: timestamp('last_seen', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('error_reports_fingerprint').on(table.fingerprint),
    index('error_reports_last_seen').on(table.lastSeen),
  ],
);

/**
 * What the players of one sea have filled together, for the sea that is opened next: after a new
 * version of the server, or once everybody was gone for a moment. Taken once, and kept a quarter
 * of an hour (`seas.ts`).
 */
export const seas = pgTable('seas', {
  id: uuid('id').primaryKey(),
  /** The meter that wakes Ithmere, and how much of it was gifts; and the oil in the lantern of Frostspire Reach. */
  stir: doublePrecision('stir').notNull().default(0),
  gifted: doublePrecision('gifted').notNull().default(0),
  /** The meter that wakes Orrowen. */
  hart: doublePrecision('hart').notNull().default(0),
  /** The meter that wakes the Weatherback. */
  ray: doublePrecision('ray').notNull().default(0),
  /** And the one that wakes Clamorne. */
  crab: doublePrecision('crab').notNull().default(0),
  still: doublePrecision('still').notNull().default(0),
  oil: doublePrecision('oil').notNull().default(0),
  /** Until when that lantern burns, and each old lamp of Lanternquay, by its place in the list. */
  lanternUntil: when('lantern_until'),
  lamps: jsonb('lamps').notNull().default({}),
  /** Whether that sea is closed. One that is not may only have fallen silent. */
  closed: boolean('closed').notNull().default(false),
  at: when('at').notNull().defaultNow(),
});

/** Things the owner can turn off at once, such as 'trading'. Each room reads it twice a minute. */
export const switches = pgTable('switches', {
  name: text('name').primaryKey(),
  off: boolean('off').notNull().default(false),
  since: when('since').notNull().defaultNow(),
});

/**
 * What the server has noticed about how a player fishes (task 3.19). Sums and
 * the last few times, and for a player who was flagged their last ten reel
 * fights, for the person who judges them.
 */
export const watch = pgTable(
  'watch',
  {
    playerId: uuid('player_id')
      .primaryKey()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The running numbers behind each sign, as `WatchNumbers`, handed from seat to seat. */
    numbers: jsonb('numbers').notNull().default({}),
    /** `Standing`: 'none', 'watched', 'limited', or 'cleared' by a person; since when, and until when. */
    state: text('state').notNull().default('none'),
    since: when('since').notNull().defaultNow(),
    until: when('until'),
    /** The signs of the last flag and the numbers as they stood then, for the person who looks. */
    signs: text('signs').array().notNull().default(sql`'{}'::text[]`),
    found: jsonb('found'),
    /** The last ten fights of a flagged player, as `KeptFight`, and when the oldest was: kept 30 days at most. */
    fights: jsonb('fights'),
    fightsFrom: when('fights_from'),
    updatedAt: when('updated_at').notNull().defaultNow(),
  },
  (table) => [
    index('watch_state').on(table.state).where(sql`${table.state} <> 'none'`),
    check('watch_states', sql`${table.state} in ('none', 'watched', 'limited', 'cleared')`),
  ],
);

/** One row for two accounts, whoever asked: an ask, a friendship, or a no that has to rest. */
export const friends = pgTable(
  'friends',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** The two, the lower id first, so that a pair has one row. */
    lowId: uuid('low_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    highId: uuid('high_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    askedBy: uuid('asked_by').notNull(),
    /** 'asked' or 'friends'; or 'declined' for an ask that got a no, and 'ended', which both rest. */
    state: text('state').notNull().default('asked'),
    /** When it was asked, accepted, declined or ended. */
    since: when('since').notNull().defaultNow(),
  },
  (table) => [
    unique('friends_pair').on(table.lowId, table.highId),
    index('friends_high').on(table.highId),
    check('friends_order', sql`${table.lowId} < ${table.highId}`),
    check('friends_asker', sql`${table.askedBy} in (${table.lowId}, ${table.highId})`),
    check('friends_state', sql`${table.state} in ('asked', 'friends', 'declined', 'ended')`),
  ],
);

/**
 * The link by which a player brings friends: one for each account, and a new one takes its
 * place. It lapses by its age (`FriendRules.link`) and says nothing of anybody.
 */
export const friendLinks = pgTable('friend_links', {
  accountId: uuid('account_id')
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  /** Made at random by the server, in letters that stand in an address. */
  token: text('token').notNull().unique(),
  madeAt: when('made_at').notNull().defaultNow(),
  /** How many became friends by it. */
  used: integer('used').notNull().default(0),
});

/**
 * Every trade ever made. Never changed and never deleted. It holds ids and
 * not names, and no foreign keys, so that it outlives an account and a
 * deleted player is only a number in it.
 */
export const trades = pgTable(
  'trades',
  {
    /** Made up by the room before it asks: sent twice, a trade is still made once. */
    id: uuid('id').primaryKey(),
    aId: uuid('a_id').notNull(),
    bId: uuid('b_id').notNull(),
    /** What each gave, as `Told`: fish with species, weight and variant, and counts of bait and parts. */
    gaveA: jsonb('gave_a').notNull(),
    gaveB: jsonb('gave_b').notNull(),
    /** Every item id that moved, for following one through the log. */
    itemIds: uuid('item_ids').array().notNull(),
    /** What each side counted as in coins that day. A big int: 999 of a late part, six times, is a large number. */
    worthA: bigint('worth_a', { mode: 'number' }).notNull(),
    worthB: bigint('worth_b', { mode: 'number' }).notNull(),
    madeAt: when('made_at').notNull().defaultNow(),
  },
  (table) => [
    index('trades_a').on(table.aId, table.madeAt),
    index('trades_b').on(table.bId, table.madeAt),
    index('trades_items').using('gin', table.itemIds),
    check('trades_two_players', sql`${table.aId} <> ${table.bId}`),
  ],
);

/**
 * What stands on players' own stalls. Such a thing is in nobody's bag: its row here is
 * all there is of it, and goes as it is sold or taken back (`stalls.ts`).
 */
export const stallGoods = pgTable(
  'stall_goods',
  {
    /** Made up by the room before it asks: sent twice, a thing is still put up once. */
    id: uuid('id').primaryKey(),
    sellerId: uuid('seller_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** 'fish', 'bobber', 'bait' or 'part', and which. */
    kind: text('kind').notNull(),
    contentId: text('content_id').notNull(),
    count: integer('count').notNull(),
    /** For all of it, and what it counted as that day. */
    price: bigint('price', { mode: 'number' }).notNull(),
    worth: bigint('worth', { mode: 'number' }).notNull(),
    /** For a fish: the id it keeps, what its row in `items` said, and whose it was. */
    itemId: uuid('item_id').unique(),
    fish: jsonb('fish'),
    caughtBy: uuid('caught_by').references(() => players.id, { onDelete: 'set null' }),
    tradedAt: when('traded_at'),
    landedAt: when('landed_at'),
    createdAt: created(),
  },
  (table) => [
    index('stall_goods_seller').on(table.sellerId),
    index('stall_goods_caught_by').on(table.caughtBy).where(sql`${table.caughtBy} is not null`),
    index('stall_goods_newest').on(table.createdAt),
    check('stall_goods_price', sql`${table.price} > 0 and ${table.count} > 0`),
    check(
      'stall_goods_fish',
      sql`(${table.kind} = 'fish') = (${table.itemId} is not null and ${table.fish} is not null)`,
    ),
  ],
);

/**
 * Everything that was sold off a stall, with the id it had there. As with trades it
 * outlives the two players, so none of these are tied to a row. `paid_at` is empty until
 * the seller's own room has given them the coins.
 */
export const stallSales = pgTable(
  'stall_sales',
  {
    id: uuid('id').primaryKey(),
    sellerId: uuid('seller_id').notNull(),
    buyerId: uuid('buyer_id').notNull(),
    kind: text('kind').notNull(),
    contentId: text('content_id').notNull(),
    count: integer('count').notNull(),
    itemId: uuid('item_id'),
    fish: jsonb('fish'),
    price: bigint('price', { mode: 'number' }).notNull(),
    /** What of it nobody got. */
    fee: bigint('fee', { mode: 'number' }).notNull(),
    worth: bigint('worth', { mode: 'number' }).notNull(),
    soldAt: when('sold_at').notNull().defaultNow(),
    paidAt: when('paid_at'),
  },
  (table) => [
    index('stall_sales_seller').on(table.sellerId, table.soldAt),
    index('stall_sales_buyer').on(table.buyerId, table.soldAt),
    index('stall_sales_when').on(table.soldAt),
    index('stall_sales_due').on(table.sellerId).where(sql`${table.paidAt} is null`),
    index('stall_sales_item').on(table.itemId).where(sql`${table.itemId} is not null`),
    check('stall_sales_two_players', sql`${table.sellerId} <> ${table.buyerId}`),
    check('stall_sales_fee', sql`${table.fee} >= 0 and ${table.fee} <= ${table.price}`),
  ],
);

/** How many crates of looks a player has opened, of each kind: by a certain one the best of it is sure. */
export const crates = pgTable(
  'crates',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    crateId: text('crate_id').notNull(),
    opened: integer('opened').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.crateId] }),
    check('crates_opened', sql`${table.opened} > 0`),
  ],
);

/** Guilds. The row of one that ended stays, for the months it stands in. */
export const guilds = pgTable(
  'guilds',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    /** The name without spaces or capitals: no two guilds have the same. */
    nameKey: text('name_key').notNull(),
    tag: text('tag').notNull(),
    /** Such as 'shield/crab/3/1' (`crestText`). */
    crest: text('crest').notNull(),
    /** Ids of words from the list. */
    words: text('words').array().notNull().default(sql`'{}'::text[]`),
    /** 'open', 'request' or 'closed'. */
    joining: text('joining').notNull().default('request'),
    /** Whether others than members may look at its hall. */
    hallOpen: boolean('hall_open').notNull().default(true),
    places: smallint('places').notNull().default(10),
    /** Coins paid in toward the next size. They never come out. */
    purse: bigint('purse', { mode: 'number' }).notNull().default(0),
    /** The best rating of any month: what sizes and gear ask for. */
    best: integer('best').notNull().default(0),
    /** Who the founder has chosen to take over, and from when. */
    heirId: uuid('heir_id').references(() => players.id, { onDelete: 'set null' }),
    heirAt: when('heir_at'),
    renamedAt: when('renamed_at'),
    /** Set when its last member leaves. The row stays, for the months it stands in. */
    endedAt: when('ended_at'),
    createdAt: created(),
  },
  (table) => [
    uniqueIndex('guilds_name').on(table.nameKey).where(sql`${table.endedAt} is null`),
    uniqueIndex('guilds_tag').on(table.tag).where(sql`${table.endedAt} is null`),
    check('guilds_purse_not_negative', sql`${table.purse} >= 0`),
    check('guilds_joining', sql`${table.joining} in ('open', 'request', 'closed')`),
  ],
);

/** Who is in which guild. A player is in one at most, so they are the key. */
export const guildMembers = pgTable(
  'guild_members',
  {
    playerId: player('player_id').primaryKey(),
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    rank: text('rank').notNull().default('member'),
    joinedAt: when('joined_at').notNull().defaultNow(),
  },
  (table) => [
    index('guild_members_guild').on(table.guildId),
    uniqueIndex('guild_members_founder').on(table.guildId).where(sql`${table.rank} = 'founder'`),
    check('guild_members_rank', sql`${table.rank} in ('founder', 'officer', 'member')`),
  ],
);

/** Players who ask to join, and those invited. */
export const guildAsks = pgTable(
  'guild_asks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    playerId: player('player_id'),
    /** 'request' from the player, or 'invite' from the guild. */
    kind: text('kind').notNull(),
    /** For an invitation, who sent it. */
    byId: uuid('by_id').references(() => players.id, { onDelete: 'cascade' }),
    createdAt: created(),
  },
  (table) => [
    unique('guild_asks_once').on(table.guildId, table.playerId, table.kind),
    index('guild_asks_player').on(table.playerId),
  ],
);

/** The last things that happened in a guild, for its page. Never what somebody typed. */
export const guildNews = pgTable(
  'guild_news',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    playerId: uuid('player_id').references(() => players.id, { onDelete: 'set null' }),
    about: jsonb('about'),
    createdAt: created(),
  },
  (table) => [index('guild_news_guild').on(table.guildId, table.id)],
);

/**
 * What one member did for one guild in one month. The guild's rating is the
 * sum over its members of today, so it leaves with a member who leaves and
 * comes back with one who returns.
 */
export const guildScores = pgTable(
  'guild_scores',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    /** Such as '2027-01', in UTC. */
    month: text('month').notNull(),
    playerId: player('player_id'),
    points: integer('points').notNull().default(0),
    /** The week the last points came in, and how many in it, for the most a week. */
    week: integer('week').notNull().default(0),
    weekPoints: integer('week_points').notNull().default(0),
    catches: integer('catches').notNull().default(0),
    /** The heaviest fish and the rarest, with when they came. `rarest` is higher for a rarer one. */
    heaviest: integer('heaviest').notNull().default(0),
    heaviestFish: jsonb('heaviest_fish'),
    heaviestAt: when('heaviest_at'),
    rarest: integer('rarest').notNull().default(0),
    rarestFish: jsonb('rarest_fish'),
    rarestAt: when('rarest_at'),
    /** When this member was put out. In the last week of a month they still get its trophies. */
    putOutAt: when('put_out_at'),
  },
  (table) => [
    primaryKey({ columns: [table.guildId, table.month, table.playerId] }),
    index('guild_scores_month').on(table.month),
    // For the week's limit, asked with every fish a member lands.
    index('guild_scores_player').on(table.playerId, table.week),
  ],
);

/** A guild's goal for a week, fixed with its size when somebody first adds to it. */
export const guildWeeks = pgTable(
  'guild_weeks',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    week: integer('week').notNull(),
    goalId: text('goal_id').notNull(),
    target: integer('target').notNull(),
    done: integer('done').notNull().default(0),
    reachedAt: when('reached_at'),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.week] })],
);

/** Each member's part in it, and when they took the prize. */
export const guildParts = pgTable(
  'guild_parts',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    week: integer('week').notNull(),
    playerId: player('player_id'),
    count: integer('count').notNull().default(0),
    takenAt: when('taken_at'),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.week, table.playerId] })],
);

/** The first places of each board, written once when a month is closed. Names are as they were. */
export const guildResults = pgTable(
  'guild_results',
  {
    month: text('month').notNull(),
    board: text('board').notNull(),
    place: smallint('place').notNull(),
    guildId: uuid('guild_id').references(() => guilds.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    tag: text('tag').notNull(),
    crest: text('crest').notNull(),
    /** For the board `rarest` it is never sent: it tells the odds. */
    value: bigint('value', { mode: 'number' }).notNull(),
    /** For a fish: what it was, and by whom, as an id: the name is looked up when it is shown. */
    fish: jsonb('fish'),
  },
  (table) => [
    primaryKey({ columns: [table.month, table.board, table.place] }),
    unique('guild_results_once').on(table.month, table.board, table.guildId),
  ],
);

/** What is written on a trophy. The trophy itself is a decoration among the player's items. */
export const trophies = pgTable('trophies', {
  itemId: uuid('item_id')
    .primaryKey()
    .references(() => items.id, { onDelete: 'cascade' }),
  month: text('month').notNull(),
  board: text('board').notNull(),
  place: smallint('place').notNull(),
  guild: text('guild').notNull(),
});

/** The gifts a player has taken: each once a month, whatever guild it came from. */
export const guildGifts = pgTable(
  'guild_gifts',
  {
    playerId: player('player_id'),
    month: text('month').notNull(),
    giftId: text('gift_id').notNull(),
    createdAt: created(),
  },
  (table) => [primaryKey({ columns: [table.playerId, table.month, table.giftId] })],
);

/** The tanks of a guild's hall, as `tanks` are for a player's. */
export const guildTanks = pgTable(
  'guild_tanks',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    tankId: text('tank_id').notNull(),
    habitat: text('habitat').notNull(),
    plants: text('plants').array().notNull().default(sql`'{}'::text[]`),
    ornaments: text('ornaments').array().notNull().default(sql`'{}'::text[]`),
    light: text('light'),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.tankId] })],
);

/** Habitats and decorations bought for a guild. */
export const guildDecor = pgTable(
  'guild_decor',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    /** 'habitat' or 'decor'. */
    kind: text('kind').notNull(),
    contentId: text('content_id').notNull(),
    count: integer('count').notNull().default(1),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.kind, table.contentId] })],
);

/** How full each player's book is, so that the board need not add up everybody's. */
export const bookStandings = pgTable(
  'book_standings',
  {
    playerId: player('player_id').primaryKey(),
    species: smallint('species').notNull(),
    /** Mastery tiers over all species: it parts those with the same number of species. */
    tiers: smallint('tiers').notNull(),
    reachedAt: when('reached_at').notNull().defaultNow(),
  },
  (table) => [
    index('book_standings_order').on(table.species.desc(), table.tiers.desc(), table.reachedAt),
  ],
);

/**
 * What the owner has given a player: a warning, a pause of chat, a time out of
 * the game or the end of it, a place off the boards, gains taken back, or a plain
 * name for a bad one (task 4.14). A row stays when it is undone, and says so.
 * What holds now is always worked out from here, never kept anywhere else.
 */
export const sanctions = pgTable(
  'sanctions',
  {
    /** Made up by the owner's page, so that the same press sent twice counts once. */
    id: uuid('id').primaryKey(),
    /** Whom it holds for: whoever plays, with all their characters. */
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    /** The character it was said of. Empty once that one is deleted and there is no other. */
    playerId: uuid('player_id').references(() => players.id, { onDelete: 'set null' }),
    /** `WordKind` in packages/shared. */
    kind: text('kind').notNull(),
    /** Why, as `WhyReason`. The player is told, in words of the game's own. */
    why: text('why').notNull(),
    /** What the owner adds in their own words, for the player to read. Mostly empty. */
    said: text('said').notNull().default(''),
    givenAt: when('given_at').notNull().defaultNow(),
    /** Empty for what does not end by itself. */
    until: when('until'),
    /** When the player had read it. */
    readAt: when('read_at'),
    /** When it was undone. */
    liftedAt: when('lifted_at'),
    /** For gains and names: what was taken, so that undoing it can give the very same back. */
    taken: jsonb('taken'),
  },
  (table) => [
    index('sanctions_player').on(table.playerId),
    index('sanctions_account').on(table.accountId),
    check(
      'sanctions_kinds',
      sql`${table.kind} in ('warning', 'mute', 'boards', 'gains', 'name', 'suspension', 'ban')`,
    ),
    check(
      'sanctions_whys',
      sql`${table.why} in ('rude', 'personal', 'spam', 'name', 'cheating', 'other')`,
    ),
    check(
      'sanctions_ends',
      sql`(${table.kind} in ('mute', 'suspension')) = (${table.until} is not null)`,
    ),
  ],
);

/**
 * What held of somebody who has deleted their account, so that a ban is not
 * washed off by signing up again (`bars.ts`). It says nothing of whose it is: only a hash,
 * made with a key that is not in the database, of one way they signed in.
 */
export const bars = pgTable(
  'bars',
  {
    hash: text('hash').notNull(),
    /** 'ban', 'suspension' or 'mute', and why, as in `sanctions`. */
    kind: text('kind').notNull(),
    why: text('why').notNull(),
    /** When it ends by itself. Empty for a ban. */
    until: when('until'),
    /** When this row is deleted. */
    keptUntil: when('kept_until').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.hash, table.kind] }),
    check('bars_kinds', sql`${table.kind} in ('ban', 'suspension', 'mute')`),
  ],
);

/**
 * Everything done on the owner's page, one line for each. Never changed. It
 * holds ids and no names, and no words of anybody's chat.
 */
export const ownerLog = pgTable(
  'owner_log',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    at: when('at').notNull().defaultNow(),
    /** The id in `auth_user` of the owner who did it. */
    byId: text('by_id').notNull(),
    /** Such as 'give', 'lift', 'close', 'guild' or 'watch'. */
    did: text('did').notNull(),
    playerId: uuid('player_id'),
    about: jsonb('about').notNull().default({}),
  },
  (table) => [index('owner_log_player').on(table.playerId)],
);

/**
 * The goal that all seas share, a week each (task 5.60). Counts over everybody
 * together, with nobody in them.
 */
export const seaGoals = pgTable('sea_goals', {
  /** The week by its number (`weekAt` in packages/shared). */
  week: integer('week').primaryKey(),
  count: integer('count').notNull().default(0),
  /** How many players have helped. */
  helpers: integer('helpers').notNull().default(0),
  needs: integer('needs').notNull(),
  reachedAt: when('reached_at'),
});

/**
 * The ages of the Overnight Wood, which all players grow together, and what they build together on
 * the Half-Made Island (`woodStages.ts`). Of each the last is the one it is in.
 */
export const woodStages = pgTable(
  'wood_stages',
  {
    /** Which of the things that everybody makes. */
    of: text('of').notNull().default('wood'),
    /** Counted from the first there ever was. */
    n: integer('n').notNull(),
    given: integer('given').notNull().default(0),
    needs: integer('needs').notNull(),
    beganAt: when('began_at').notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.of, table.n] })],
);

/** The heaviest fish a player landed on a day, for the board by the fish stall. Gone after two days. */
export const dayCatches = pgTable(
  'day_catches',
  {
    /** Such as '2026-12-25', the same day everywhere. */
    day: text('day').notNull(),
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    fishId: text('fish_id').notNull(),
    grams: integer('grams').notNull(),
    at: when('at').notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.day, table.playerId] }),
    index('day_catches_heaviest').on(table.day, table.grams.desc()),
    index('day_catches_player').on(table.playerId),
    check('day_catches_grams', sql`${table.grams} > 0`),
  ],
);

/**
 * Notes players send with the button in Settings (task 4.15). Nobody's name
 * and no id: only what they wrote, where they stood, their level and the kind of device.
 */
export const notes = pgTable(
  'notes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    text: text('text').notNull(),
    /** The place in the sea by its id, 'sea' between them, or 'hall' or 'grotto'; and the spot, to a metre. */
    place: text('place').notNull(),
    x: integer('x').notNull(),
    z: integer('z').notNull(),
    level: smallint('level').notNull(),
    /** 'phone', 'tablet' or 'computer'. */
    device: text('device').notNull(),
    /** When the owner put it away. */
    readAt: when('read_at'),
    createdAt: created(),
  },
  (table) => [
    index('notes_created').on(table.createdAt),
    check('notes_devices', sql`${table.device} in ('phone', 'tablet', 'computer')`),
  ],
);

/**
 * How often something happened in the game on one day, over all players
 * (task 4.16). Never who, never the hour, and never two facts in one row, so
 * that no row can lead back to anybody.
 */
export const tallies = pgTable(
  'tallies',
  {
    /** The day in UTC. */
    day: date('day').notNull(),
    /** What happened, as `TallyKind`, and to what: a fish, a level or a place. */
    kind: text('kind').notNull(),
    about: text('about').notNull().default(''),
    count: integer('count').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.day, table.kind, table.about] }),
    check('tallies_count', sql`${table.count} > 0`),
  ],
);

/**
 * The game servers that run at this moment, when there are several (task 5.37). Each says
 * every other second that it is there; one that has not is passed over, and soon forgotten.
 */
export const servers = pgTable('servers', {
  /** The id Colyseus gives a process as it starts. */
  id: text('id').primaryKey(),
  /** Where the other servers reach it, by the host's own network: an address and a port. */
  address: text('address').notNull(),
  /** Which deploy it belongs to, so that nobody is sent to one that is about to be replaced. */
  version: text('version').notNull(),
  players: integer('players').notNull().default(0),
  rooms: integer('rooms').notNull().default(0),
  /** How much of its time it worked lately, in percent: at 100 everybody on it waits. */
  busy: integer('busy').notNull().default(0),
  /** It has been told to stop: nobody is sent to it any more. */
  leaving: boolean('leaving').notNull().default(false),
  startedAt: when('started_at').notNull().defaultNow(),
  seenAt: when('seen_at').notNull().defaultNow(),
});

/** The rooms open on all of them, as Colyseus lists them (`IRoomCache`). Only a room's own server writes its row. */
export const serverRooms = pgTable(
  'server_rooms',
  {
    roomId: text('room_id').primaryKey(),
    processId: text('process_id').notNull(),
    name: text('name').notNull(),
    clients: integer('clients').notNull(),
    maxClients: integer('max_clients').notNull(),
    locked: boolean('locked').notNull(),
    private: boolean('private').notNull(),
    unlisted: boolean('unlisted').notNull(),
    publicAddress: text('public_address'),
    metadata: jsonb('metadata'),
    createdAt: when('created_at').notNull().defaultNow(),
  },
  (table) => [index('server_rooms_process').on(table.processId)],
);

/** What the servers note for each other for a minute or so, such as which room a player is in (`whereKey`). */
export const serverNotes = pgTable(
  'server_notes',
  {
    key: text('key').notNull(),
    field: text('field').notNull().default(''),
    value: text('value').notNull(),
    until: when('until'),
  },
  (table) => [primaryKey({ columns: [table.key, table.field] })],
);
