import { randomUUID } from 'node:crypto';
import { GUILDS } from '@fishly/content';
import { LEAVE_DAYS } from '@fishly/shared';
import { eq, is, sql } from 'drizzle-orm';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from './audit.ts';
import { barKeyOf, pruneBars } from './bars.ts';
import { rowsOf } from './boards.ts';
import { accountOf, makeCharacter } from './characters.ts';
import { type Database, type OpenDatabase, openDatabase } from './database.ts';
import { KEEPING } from './keeping.ts';
import {
  askCharacterToLeave,
  askToLeave,
  deleteAccount,
  deleteDue,
  stay,
  takeBack,
} from './leaving.ts';
import { pruneModeration, UNFINISHED_DAYS } from './moderation.ts';
import { PlayerStore } from './PlayerStore.ts';
import { fileInWords, playersFile } from './playersFile.ts';
import { standingOf } from './sanctions.ts';
import * as t from './schema.ts';
import { checkSoundness, TABLES } from './soundness.ts';

let database: OpenDatabase;
let db: Database;
let store: PlayerStore;
const KEY = barKeyOf('a-test-secret-that-is-long-enough-0123456789');

beforeAll(async () => {
  database = await openDatabase();
  db = database.db;
  store = new PlayerStore(db);
}, 60_000);
afterAll(() => database.close());

let made = 0;
/** Somebody who has signed in, by code and with Google, and has a player. */
async function person(name: string, email = `${name}@example.test`) {
  const userId = `user-${++made}`;
  await db.insert(t.authUser).values({ id: userId, name: 'player', email, emailVerified: true });
  await db
    .insert(t.authAccount)
    .values({ id: `way-${made}`, accountId: `google-${name}`, providerId: 'google', userId });
  const set = await store.setUp(userId, name, 'driftwood-rod', KEY);
  if (!set.ok) throw new Error('The name is taken');
  return { userId, playerId: set.player.id, accountId: set.player.accountId, name, email };
}
type Person = Awaited<ReturnType<typeof person>>;

const WEEK = 2900;
const NOW = new Date('2026-12-20T12:00:00Z');

/**
 * Something about `me` in every table of the database. A new table needs a
 * line here, one in `keeping.ts` that says what becomes of it, and often one
 * in `leaving.ts` that does it.
 */
const SEEDS: Record<string, (me: Person, other: Person, guildId: string) => Promise<unknown>> = {
  auth_user: async () => {},
  auth_account: async () => {},
  accounts: async () => {},
  players: ({ playerId }) =>
    db
      .update(t.players)
      .set({ look: { hat: 'cap' }, whereabouts: { at: 1, x: 3, z: 4, facing: 0, on: 'foot' } })
      .where(eq(t.players.id, playerId)),
  auth_session: ({ userId }) =>
    db.insert(t.authSession).values({ id: 's1', expiresAt: NOW, token: 'token-1', userId }),
  auth_verification: ({ email }) =>
    db.insert(t.authVerification).values({
      id: 'v1',
      identifier: `sign-in-otp-${email}`,
      value: 'hash:0',
      expiresAt: NOW,
    }),
  items: async (me, other, guildId) => {
    await db.insert(t.items).values([
      { playerId: me.playerId, kind: 'fish', contentId: 'dock-sprat', grams: 55, size: 'normal' },
      { playerId: me.playerId, kind: 'fish', contentId: 'dock-sprat', guildId, tankId: 'first' },
      // One that they caught, and somebody else has now.
      {
        playerId: other.playerId,
        kind: 'fish',
        contentId: 'dock-sprat',
        caughtBy: me.playerId,
        tradedAt: NOW,
      },
    ]);
  },
  trophies: async ({ playerId }) => {
    const [item] = await db
      .insert(t.items)
      .values({ playerId, kind: 'decor', contentId: 'trophy-rating-gold' })
      .returning({ id: t.items.id });
    await db.insert(t.trophies).values({
      itemId: item?.id ?? '',
      month: '2026-11',
      board: 'rating',
      place: 1,
      guild: 'Reeds',
    });
  },
  tanks: ({ playerId }) =>
    db.insert(t.tanks).values({ playerId, tankId: 'first', habitat: 'sand' }),
  furniture: ({ playerId }) =>
    db.insert(t.furniture).values({ id: randomUUID(), playerId, kind: 'keg-stool', paint: 0 }),
  halls: ({ playerId }) => db.insert(t.halls).values({ playerId, coins: 3 }),
  guest_stickers: (me, other) =>
    db.insert(t.guestStickers).values([
      { ownerId: me.playerId, visitorId: other.playerId, day: '2026-12-01', sticker: 'heart' },
      { ownerId: other.playerId, visitorId: me.playerId, day: '2026-12-01', sticker: 'heart' },
    ]),
  quests: ({ playerId }) => db.insert(t.quests).values({ playerId, questId: 'a-can-of-oil' }),
  requests: ({ playerId }) => db.insert(t.requests).values({ playerId, personId: 'petra' }),
  bait: ({ playerId }) => db.insert(t.bait).values({ playerId, baitId: 'worm', count: 3 }),
  stock: ({ playerId }) =>
    db.insert(t.stock).values({ playerId, contentId: 'cork', count: 3, fished: 1 }),
  stock_log: ({ playerId }) =>
    db.insert(t.stockLog).values({ playerId, contentId: 'cork', change: 2, reason: 'week' }),
  traps: ({ playerId }) =>
    db.insert(t.traps).values({
      playerId,
      place: 1,
      kindId: 'withy-trap',
      area: 'lanternquay',
      habitat: 'shore',
      x: 1,
      z: 2,
      seed: 424242,
      since: NOW,
    }),
  pets: ({ playerId }) =>
    db.insert(t.pets).values({ playerId, kindId: 'cat', visits: 3, name: 'Biscuit', along: true }),
  lost_fish: ({ playerId }) =>
    db.insert(t.lostFish).values({
      id: randomUUID(),
      playerId,
      fishId: 'dock-sprat',
      grams: 90,
      size: 'normal',
      rarity: 'rare',
      splash: 1,
      how: 'slipped',
      area: 'lanternquay',
      habitat: 'harbour',
      lostAt: NOW,
    }),
  beds: ({ playerId }) =>
    db.insert(t.beds).values({ playerId, fishId: 'dock-sprat', plantedAt: NOW }),
  rod_enchants: ({ playerId }) =>
    db.insert(t.rodEnchants).values({ playerId, rodId: 'driftwood-rod', slot: 1, enchantId: 'e' }),
  altar_drawn: ({ playerId }) => db.insert(t.altarDrawn).values({ playerId, enchantId: 'e' }),
  weeks: ({ playerId }) => db.insert(t.weeks).values({ playerId, week: WEEK }),
  week_tasks: ({ playerId }) =>
    db
      .insert(t.weekTasks)
      .values({ playerId, week: WEEK, slot: 0, kindId: 'land', goal: 3, coins: 1, xp: 1 }),
  jobs: ({ playerId }) =>
    db
      .insert(t.jobs)
      .values({ playerId, town: 'swelter', day: 1, slot: 0, tag: 'x', goal: 3, coins: 1, xp: 1 }),
  letters: ({ playerId }) =>
    db.insert(t.letters).values({ playerId, title: 'Hello', lines: ['You.'] }),
  letter_reads: async ({ playerId }) => {
    const [letter] = await db
      .insert(t.letters)
      .values({ title: 'All', lines: ['Everybody.'] })
      .returning({ id: t.letters.id });
    await db.insert(t.letterReads).values({ playerId, letterId: letter?.id ?? 0 });
  },
  species_progress: ({ playerId }) =>
    db
      .insert(t.speciesProgress)
      .values({ playerId, fishId: 'dock-sprat', catches: 1, heaviestGrams: 55 }),
  rod_catches: ({ playerId }) =>
    db.insert(t.rodCatches).values({
      playerId,
      rodId: 'driftwood-rod',
      landed: 1,
      heaviestGrams: 55,
      heaviestFish: 'dock-sprat',
    }),
  book_standings: ({ playerId }) =>
    db.insert(t.bookStandings).values({ playerId, species: 1, tiers: 0 }),
  day_catches: ({ playerId }) =>
    db
      .insert(t.dayCatches)
      .values({ day: '2026-12-01', playerId, fishId: 'dock-sprat', grams: 55 }),
  boss_records: ({ playerId }) =>
    db.insert(t.bossRecords).values({ playerId, bossId: 'ithmere', lastFight: randomUUID() }),
  hunt_records: ({ playerId }) =>
    db.insert(t.huntRecords).values({ playerId, huntId: 'yawnshell', lastVisit: 'a-visit' }),
  ledger: ({ playerId }) => store.changeCoins(playerId, 40, 'sold 2 fish'),
  blocks: (me, other) =>
    db.insert(t.blocks).values([
      { blockerId: me.accountId, blockedId: other.accountId },
      { blockerId: other.accountId, blockedId: me.accountId },
    ]),
  friends: async (me, other) => {
    const third = await person(`Third_${made}`);
    const pair = (a: string, b: string) =>
      a < b ? { lowId: a, highId: b } : { lowId: b, highId: a };
    const low = '00000000-0000-4000-8000-000000000001';
    await db.insert(t.accounts).values({ id: low, provider: 'dev', subject: 'the-lowest' });
    await db.insert(t.players).values({ accountId: low, rodId: 'driftwood-rod' });
    await db.insert(t.friends).values([
      { ...pair(me.accountId, other.accountId), askedBy: me.accountId, state: 'friends' },
      { ...pair(me.accountId, third.accountId), askedBy: third.accountId },
      { ...pair(me.accountId, low), askedBy: low },
    ]);
  },
  friend_links: ({ accountId }) =>
    db.insert(t.friendLinks).values({ accountId, token: 'a-link-of-theirs-only1' }),
  stall_goods: async (me, other) => {
    const stood = { kind: 'fish', contentId: 'dock-sprat', count: 1, price: 40, worth: 2 };
    await db.insert(t.stallGoods).values([
      { ...stood, id: randomUUID(), itemId: randomUUID(), fish: {}, sellerId: me.playerId },
      // One that they caught, on somebody else's.
      {
        ...stood,
        id: randomUUID(),
        itemId: randomUUID(),
        fish: {},
        sellerId: other.playerId,
        caughtBy: me.playerId,
        tradedAt: NOW,
      },
    ]);
  },
  stall_sales: (me, other) =>
    db.insert(t.stallSales).values(
      [
        [me, other],
        [other, me],
      ].map(([a, b]) => ({
        id: randomUUID(),
        sellerId: a?.playerId ?? '',
        buyerId: b?.playerId ?? '',
        kind: 'bait',
        contentId: 'lugworm',
        count: 5,
        price: 40,
        fee: 4,
        worth: 15,
      })),
    ),
  crates: ({ playerId }) =>
    db.insert(t.crates).values({ playerId, crateId: 'quayside', opened: 2 }),
  trades: (me, other) =>
    db.insert(t.trades).values(
      [
        [me, other],
        [other, me],
      ].map(([a, b]) => ({
        id: randomUUID(),
        aId: a?.playerId ?? '',
        bId: b?.playerId ?? '',
        gaveA: { fish: [], things: [{ kind: 'bait', id: 'worm', count: 2 }] },
        gaveB: { fish: [], things: [] },
        itemIds: [],
        worthA: 2,
        worthB: 0,
      })),
    ),
  guilds: ({ playerId }, _other, guildId) =>
    db.update(t.guilds).set({ heirId: playerId, heirAt: NOW }).where(eq(t.guilds.id, guildId)),
  guild_members: ({ playerId }, _other, guildId) =>
    db.insert(t.guildMembers).values({ playerId, guildId }),
  guild_asks: (me, other, guildId) =>
    db.insert(t.guildAsks).values([
      { guildId, playerId: me.playerId, kind: 'request' },
      { guildId, playerId: other.playerId, kind: 'invite', byId: me.playerId },
    ]),
  guild_news: (me, other, guildId) =>
    db.insert(t.guildNews).values([
      { guildId, kind: 'joined', playerId: me.playerId },
      { guildId, kind: 'left', playerId: other.playerId, about: { by: me.playerId } },
    ]),
  guild_scores: ({ playerId }, _other, guildId) =>
    db.insert(t.guildScores).values({ playerId, guildId, month: '2026-12', points: 10 }),
  guild_parts: ({ playerId }, _other, guildId) =>
    db.insert(t.guildParts).values({ playerId, guildId, week: WEEK, count: 1 }),
  guild_gifts: ({ playerId }) =>
    db.insert(t.guildGifts).values({ playerId, month: '2026-12', giftId: 'g' }),
  guild_results: ({ playerId }, _other, guildId) =>
    db.insert(t.guildResults).values({
      month: '2026-11',
      board: 'heaviest',
      place: 1,
      guildId,
      name: 'Reeds',
      tag: 'REED',
      crest: 'round/fish/3/8',
      value: 900,
      fish: { fishId: 'dock-sprat', by: playerId },
    }),
  guild_weeks: (_me, _other, guildId) =>
    db.insert(t.guildWeeks).values({ guildId, week: WEEK, goalId: 'g', target: 10 }),
  guild_tanks: (_me, _other, guildId) =>
    db.insert(t.guildTanks).values({ guildId, tankId: 'first', habitat: 'sand' }),
  guild_decor: (_me, _other, guildId) =>
    db.insert(t.guildDecor).values({ guildId, kind: 'decor', contentId: 'fern' }),
  reports: async (me, other) => {
    const third = await person(`Loud_${made}`);
    const line = ({ playerId, name }: Person, text: string) => ({
      name,
      playerId,
      text,
      at: NOW.toISOString(),
    });
    const context = [line(third, 'Something rude'), line(me, 'A line of the leaver')];
    const same = { reason: 'rude', said: 'Something rude', shown: 'Something ####', context };
    await db.insert(t.reports).values([
      { ...same, reporterId: me.playerId, reportedId: third.playerId },
      { ...same, reporterId: other.playerId, reportedId: third.playerId },
      {
        ...same,
        reporterId: other.playerId,
        reportedId: me.playerId,
        said: 'A line of the leaver',
      },
    ]);
  },
  sanctions: ({ playerId, accountId }) =>
    db
      .insert(t.sanctions)
      .values({ id: randomUUID(), accountId, playerId, kind: 'warning', why: 'spam' }),
  bars: async () => {},
  owner_log: (me) =>
    db.insert(t.ownerLog).values([
      { byId: 'the-owner', did: 'give', playerId: me.playerId },
      { byId: me.userId, did: 'close' },
    ]),
  watch: ({ playerId }) => db.insert(t.watch).values({ playerId, numbers: { strikes: [1, 2] } }),
  notes: () =>
    db
      .insert(t.notes)
      .values({ text: 'The pier is dark', place: 'sea', x: 1, z: 1, level: 3, device: 'phone' }),
  tallies: () => db.insert(t.tallies).values({ day: '2026-12-01', kind: 'visit', count: 1 }),
  wood_stages: () => db.insert(t.woodStages).values({ n: 1, given: 4, needs: 30 }),
  sea_goals: () => db.insert(t.seaGoals).values({ week: 1, count: 1, helpers: 1, needs: 300 }),
  error_reports: async () => {},
  switches: async () => {},
  seas: () => db.insert(t.seas).values({ id: randomUUID(), stir: 0.5 }),
  servers: () =>
    db.insert(t.servers).values({ id: 'process', address: '127.0.0.1:1', version: 'local' }),
  server_rooms: () =>
    db.insert(t.serverRooms).values({
      ...{ roomId: 'a-room', processId: 'process', name: 'island', clients: 1, maxClients: 20 },
      ...{ locked: false, private: false, unlisted: false },
    }),
  server_notes: ({ playerId }) =>
    db.insert(t.serverNotes).values({ key: `where:${playerId}`, value: 'a-room' }),
};

/** Every row of a table, as text. */
async function dump(name: string): Promise<string[]> {
  const rows = await rowsOf<{ row: string }>(
    db,
    sql`select to_jsonb(whole)::text as row from ${sql.identifier(name)} whole`,
  );
  return rows.map(({ row }) => row);
}

describe('deleting an account', () => {
  it('has a word on every table there is', () => {
    expect(Object.keys(KEEPING).sort(), 'keeping.ts').toEqual([...TABLES]);
    expect(Object.keys(SEEDS).sort(), 'the seeds of this test').toEqual([...TABLES]);
  });

  it('leaves nothing anywhere that leads to them', async () => {
    const me = await person('Leaver_One');
    const other = await person('Stayer_One');
    const [guild] = await db
      .insert(t.guilds)
      .values({ name: 'Reeds', nameKey: 'reeds', tag: 'REED', crest: 'round/fish/3/8' })
      .returning({ id: t.guilds.id });
    const guildId = guild?.id ?? '';
    await db.insert(t.guildMembers).values({ playerId: other.playerId, guildId, rank: 'founder' });
    // In the order in which they lean on each other.
    const first = ['guild_members', 'stock'];
    for (const name of [...first, ...TABLES.filter((one) => !first.includes(one))]) {
      await SEEDS[name]?.(me, other, guildId);
    }
    const traces = [
      me.playerId,
      me.userId,
      me.accountId,
      me.name,
      me.email,
      `google-${me.name}`,
      'A line of the leaver',
    ];
    const leads = (rows: string[]): string[] =>
      rows.filter((row) => traces.some((trace) => row.toLowerCase().includes(trace.toLowerCase())));

    // The test is worth something only if there was something to find, in every table and in every
    // column that points to a player or an account.
    for (const [name, { fate }] of Object.entries(KEEPING)) {
      const found = leads(await dump(name)).length;
      // A trophy leads to them only by the thing it is written on, and goes with that.
      if (name === 'trophies') expect(await db.$count(t.trophies)).toBe(1);
      else if (fate === 'nobody') expect(found, name).toBe(0);
      else expect(found, `${name} has nothing of them to begin with`).toBeGreaterThan(0);
    }
    for (const table of Object.values(t).filter((one) => is(one, PgTable)) as PgTable[]) {
      const { name, foreignKeys } = getTableConfig(table);
      for (const key of foreignKeys) {
        const { columns, foreignTable } = key.reference();
        if (foreignTable !== t.players && foreignTable !== t.accounts) continue;
        const id = foreignTable === t.players ? me.playerId : me.accountId;
        const column = sql.identifier(columns[0]?.name ?? '');
        const [row] = await rowsOf<{ count: number }>(
          db,
          sql`select count(*)::int as count from ${sql.identifier(name)} where ${column} = ${id}`,
        );
        // Whichever of two ids is lower is chance: one of them is theirs.
        if (name !== 'friends')
          expect(row?.count, `${name}.${columns[0]?.name}`).toBeGreaterThan(0);
      }
    }

    const file = await playersFile(db, me.userId);
    const before = new Map<string, number>();
    for (const name of TABLES) before.set(name, (await dump(name)).length);

    expect(await deleteAccount(db, me.accountId, KEY)).toBe(true);

    for (const name of TABLES) expect(leads(await dump(name)), name).toEqual([]);
    expect(await db.$count(t.trophies)).toBe(0);
    // What others need is still there.
    for (const [name, { fate }] of Object.entries(KEEPING)) {
      if (fate !== 'stays' || name === 'reports') continue;
      expect((await dump(name)).length, name).toBeGreaterThanOrEqual(before.get(name) ?? 0);
    }
    const kept = await db.select().from(t.reports);
    expect(kept.map(({ reporterId }) => reporterId).sort()).toEqual([other.playerId, null].sort());
    expect(kept[0]?.context).toMatchObject([
      { text: 'Something rude' },
      { name: 'Somebody who has left', playerId: null, text: '' },
    ]);
    const [a, b] = await db.select().from(t.trades);
    expect(new Set([a?.aId, a?.bId, b?.aId, b?.bId]).size).toBe(2);
    expect(await audit(db)).toEqual([]);
    expect((await checkSoundness(db)).problems).toEqual([]);

    // And the file they took with them has a part for each table that had something of theirs.
    const told = file.held.map(({ what }) => what);
    for (const [name, { fate, title, rows }] of Object.entries(KEEPING)) {
      if (fate !== 'nobody' && rows) expect(told, name).toContain(title);
    }
    const text = fileInWords(file);
    expect(text).toContain('email: Leaver_One@example.test');
    expect(text).toContain('Dock Sprat');
    expect(text).toContain('player: Stayer_One');
    for (const secret of ['424242', 'token-1', other.playerId, other.email, 'Something rude']) {
      expect(text, secret).not.toContain(secret);
      expect(JSON.stringify(file), secret).not.toContain(secret);
    }
  }, 60_000);

  it('gives a guild another founder, and ends one that nobody is left in', async () => {
    const [me, next] = [await person('Founder_Go'), await person('Founder_Next')];
    const found = async (tag: string) => {
      const [guild] = await db
        .insert(t.guilds)
        .values({ name: tag, nameKey: tag.toLowerCase(), tag, crest: 'round/fish/3/8' })
        .returning({ id: t.guilds.id });
      return guild?.id ?? '';
    };
    const [first, second] = [await found('GONE'), await found('LAST')];
    await db.insert(t.guildMembers).values([
      { playerId: me.playerId, guildId: first, rank: 'founder' },
      { playerId: next.playerId, guildId: first },
    ]);
    await deleteAccount(db, me.accountId, KEY);
    const rankOf = async (playerId: string) =>
      (await db.select().from(t.guildMembers).where(eq(t.guildMembers.playerId, playerId)))[0]
        ?.rank;
    expect(await rankOf(next.playerId)).toBe('founder');
    await db.delete(t.guildMembers).where(eq(t.guildMembers.playerId, next.playerId));
    await db
      .insert(t.guildMembers)
      .values({ playerId: next.playerId, guildId: second, rank: 'founder' });
    await deleteAccount(db, next.accountId, KEY);
    const [ended] = await db.select().from(t.guilds).where(eq(t.guilds.id, second));
    expect(ended?.endedAt).not.toBeNull();
    // Its places on past boards stand under its name; they are not left to rot without a founder.
    await db.delete(t.guilds).where(eq(t.guilds.id, first));
    expect(await audit(db)).toEqual([]);
    expect(GUILDS.handOverDays).toBeGreaterThan(0);
  });
});

describe('asking for it, and thinking better of it', () => {
  it(`waits ${LEAVE_DAYS} days, signs out everywhere, and can be taken back until then`, async () => {
    const me = await person('Second_Thoughts');
    const session = () =>
      db
        .insert(t.authSession)
        .values({ id: randomUUID(), expiresAt: NOW, token: randomUUID(), userId: me.userId });
    await session();
    await session();
    expect(await askToLeave(db, me.userId, 'Someone_Else')).toEqual({
      ok: false,
      problem: 'typed',
    });
    const asked = await askToLeave(db, me.userId, ' second_thoughts ');
    if (!asked.ok) throw new Error(asked.problem);
    const days = (asked.at.getTime() - Date.now()) / (24 * 60 * 60_000);
    expect(days).toBeGreaterThan(LEAVE_DAYS - 0.01);
    expect(days).toBeLessThan(LEAVE_DAYS + 0.01);
    expect(await db.$count(t.authSession, eq(t.authSession.userId, me.userId))).toBe(0);
    // Asked for again, it is no later.
    expect(await askToLeave(db, me.userId, me.name)).toMatchObject({ at: asked.at });

    const failed: unknown[] = [];
    const run = () => deleteDue(db, KEY, (error) => failed.push(error));
    expect(await run()).toBe(0);
    expect(await stay(db, me.userId)).toBe(true);
    expect(await stay(db, me.userId)).toBe(false);
    expect((await store.signedIn(me.userId)).state).toBe('ready');

    await askToLeave(db, me.userId, me.name);
    await db
      .update(t.accounts)
      .set({ leavesAt: new Date(Date.now() - 1000) })
      .where(eq(t.accounts.id, me.accountId));
    expect(await run()).toBe(1);
    expect(failed).toEqual([]);
    expect((await store.signedIn(me.userId)).state).toBe('new');
    // Their name is free again.
    expect((await person('Second_Thoughts', 'somebody@else.test')).playerId).not.toBe(me.playerId);
  });
});

describe('a sign-in that came to nothing', () => {
  it('is forgotten after a month, and one with a player never', async () => {
    const long = new Date(Date.now() - (UNFINISHED_DAYS + 1) * 24 * 60 * 60_000);
    const played = await person('Played_On');
    const user = (id: string, createdAt: Date) =>
      db.insert(t.authUser).values({
        id,
        name: 'player',
        email: `${id}@example.test`,
        emailVerified: true,
        createdAt,
      });
    await user('gave-up', long);
    await user('just-now', new Date());
    await user('still-at-it', long);
    await db.update(t.authUser).set({ createdAt: long }).where(eq(t.authUser.id, played.userId));
    const until = (ms: number) => new Date(Date.now() + ms);
    await db.insert(t.authSession).values([
      { id: 'over', token: 'over', expiresAt: until(-1000), userId: played.userId },
      { id: 'lasts', token: 'lasts', expiresAt: until(1_000_000), userId: 'still-at-it' },
    ]);
    await pruneModeration(db);
    const left = (await db.select({ id: t.authUser.id }).from(t.authUser)).map(({ id }) => id);
    expect(left).toEqual(expect.arrayContaining([played.userId, 'just-now', 'still-at-it']));
    expect(left).not.toContain('gave-up');
    expect(await db.select({ id: t.authSession.id }).from(t.authSession)).toEqual([
      { id: 'lasts' },
    ]);
  });
});

describe('a ban', () => {
  const holds = async (playerId: string) =>
    (await standingOf(db, [playerId])).get(playerId)?.words.map(({ word }) => word.kind);
  const say = (playerId: string, kind: string, until: Date | null) =>
    db.insert(t.sanctions).values({
      id: randomUUID(),
      accountId: accountOf(playerId),
      playerId,
      kind,
      why: 'cheating',
      until,
    });
  const later = (days: number) => new Date(Date.now() + days * 24 * 60 * 60_000);

  it('is not washed off by leaving, and is kept as nothing that can be read', async () => {
    const me = await person('Washed_Off', 'washed@example.test');
    await say(me.playerId, 'mute', later(3));
    await say(me.playerId, 'ban', null);
    await say(me.playerId, 'warning', null);
    await deleteAccount(db, me.accountId, KEY);
    const kept = (await dump('bars')).join();
    expect(kept).not.toMatch(/washed|google|Washed_Off/i);
    expect(await db.$count(t.bars)).toBe(4);

    // The same mailbox, written another way.
    const again = await person('Clean_Now', 'Washed+two@example.test');
    expect((await holds(again.playerId))?.sort()).toEqual(['ban', 'mute']);
    // And by Google, with another address.
    const user = `user-${++made}`;
    await db
      .insert(t.authUser)
      .values({ id: user, name: 'player', email: 'new@example.test', emailVerified: true });
    await db.insert(t.authAccount).values({
      id: `way-${made}`,
      accountId: 'google-Washed_Off',
      providerId: 'google',
      userId: user,
    });
    const third = await store.setUp(user, 'Third_Time', 'driftwood-rod', KEY);
    if (!third.ok) throw new Error('taken');
    expect(await holds(third.player.id)).toContain('ban');
    // Whoever signs in otherwise has nothing to do with it.
    expect(await holds((await person('Innocent_One')).playerId)).toEqual([]);
  });

  it('is forgotten in time, and what ends by itself ends', async () => {
    const me = await person('Short_While');
    await say(me.playerId, 'suspension', later(2));
    await say(me.playerId, 'ban', null);
    await deleteAccount(db, me.accountId, KEY);
    const before = await db.$count(t.bars);
    await pruneBars(db, later(3));
    expect(await db.$count(t.bars)).toBe(before - 2);
    await pruneBars(db, later(400));
    expect(await db.$count(t.bars)).toBe(0);
  });
});
