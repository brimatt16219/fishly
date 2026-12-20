import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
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

/** Who someone is to the sign-in provider. One account has one player. */
export const accounts = pgTable(
  'accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** How they sign in. Only 'dev', the development stand-in, until task 1.8. */
    provider: text('provider').notNull(),
    /** The provider's id for them. For 'dev', a random key their browser keeps. */
    subject: text('subject').notNull(),
    /** 'active' until moderation (task 1.11) adds others. */
    status: text('status').notNull().default('active'),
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
    /** Set on first joining. A made-up name until display names (task 1.8). */
    name: text('name'),
    /** The character's look, as `CharacterLook`. Saved from the character creator (task 1.9). */
    look: jsonb('look'),
    /** All XP ever earned. The level is worked out from it. */
    xp: bigint('xp', { mode: 'number' }).notNull().default(0),
    /** Changed only through `changeCoins`, which writes the ledger in the same transaction. */
    coins: bigint('coins', { mode: 'number' }).notNull().default(0),
    /** The rod in hand. */
    rodId: text('rod_id').notNull(),
    createdAt: created(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('players_xp_not_negative', sql`${table.xp} >= 0`),
    check('players_coins_not_negative', sql`${table.coins} >= 0`),
  ],
);

/**
 * Everything a player owns, each with its own id, so a duplicated item shows
 * up as one id in two places. Only caught fish so far; rods come with the
 * shop (task 1.10).
 */
export const items = pgTable(
  'items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    /** 'fish' so far. */
    kind: text('kind').notNull(),
    /** The fish's or rod's id in the game data. */
    contentId: text('content_id').notNull(),
    /** For a fish: its weight, size class and whether it was a clean catch. */
    grams: integer('grams'),
    size: text('size'),
    clean: boolean('clean'),
    createdAt: created(),
  },
  (table) => [index('items_player').on(table.playerId)],
);

/** Per player and species: how many, the heaviest, and when the first came. */
export const speciesProgress = pgTable(
  'species_progress',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id, { onDelete: 'cascade' }),
    fishId: text('fish_id').notNull(),
    catches: integer('catches').notNull().default(0),
    heaviestGrams: integer('heaviest_grams').notNull(),
    firstCaughtAt: timestamp('first_caught_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.playerId, table.fishId] })],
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
