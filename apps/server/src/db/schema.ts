import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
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

const created = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const when = (name: string) => timestamp(name, { withTimezone: true });

/**
 * Who someone is to the game. One account has one player. A signed-in
 * person's account is made only once they pass the age check.
 */
export const accounts = pgTable(
  'accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** 'auth' for a signed-in person, or 'dev' for the development stand-in. */
    provider: text('provider').notNull(),
    /** For 'auth', their id in `auth_user`. For 'dev', a random key their browser keeps. */
    subject: text('subject').notNull(),
    /** 'active' until the moderation screen adds others. */
    status: text('status').notNull().default('active'),
    /**
     * When they said they were 13 or over. Their birth date is not kept: only
     * that the check passed. Empty for the development stand-in.
     */
    ageCheckedAt: timestamp('age_checked_at', { withTimezone: true }),
    createdAt: created(),
  },
  (table) => [unique('accounts_provider_subject').on(table.provider, table.subject)],
);

/** A player's standing in the game. */
export const players = pgTable(
  'players',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    accountId: uuid('account_id')
      .notNull()
      .unique()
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
    /** Who may ask them things, join them and see them, as `Privacy`. Empty is the usual choices. */
    privacy: jsonb('privacy').notNull().default({}),
    createdAt: created(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('players_name_unique').on(sql`lower(${table.name})`),
    // For the list of halls to visit, those played most lately first.
    index('players_last_seen').on(table.lastSeenAt),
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
    /** For a fish: how it was caught, 'rod', 'trap' or 'net'. */
    by: text('by').notNull().default('rod'),
    /** For a fish living in the player's aquarium: its tank. Empty for one in the bag. */
    tankId: text('tank_id'),
    /** For a thing that has changed hands: when it last did, and for a fish who caught it. */
    tradedAt: when('traded_at'),
    caughtBy: uuid('caught_by').references(() => players.id, { onDelete: 'set null' }),
    createdAt: created(),
  },
  (table) => [
    index('items_player').on(table.playerId),
    check('items_by', sql`${table.by} in ('rod', 'trap', 'net')`),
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

/** The fish each person has asked a player for, one after another. */
export const requests = pgTable(
  'requests',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** The townsperson who asks. */
    personId: text('person_id').notNull(),
    /** What they want now, if anything, and how many they have had. */
    fishId: text('fish_id'),
    done: integer('done').notNull().default(0),
    /** Not before this do they ask again. */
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
  (table) => [primaryKey({ columns: [table.playerId, table.fishId] })],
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
    check('ledger_change_not_zero', sql`${table.change} <> 0`),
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
 * Who has blocked whom (task 1.11). Neither sees the other's chat. Kept until
 * the blocker undoes it.
 */
export const blocks = pgTable(
  'blocks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    blockerId: uuid('blocker_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    blockedId: uuid('blocked_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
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
    reporterId: uuid('reporter_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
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
    /** 'open' until the moderation screen deals with it. */
    status: text('status').notNull().default('open'),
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

/** One row for two players, whoever asked: an ask, a friendship, or a no that has to rest. */
export const friends = pgTable(
  'friends',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** The two, the lower id first, so that a pair has one row. */
    lowId: uuid('low_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    highId: uuid('high_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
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
