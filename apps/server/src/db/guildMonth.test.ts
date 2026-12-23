import { randomUUID } from 'node:crypto';
import { GUILDS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { and, eq, like, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { coatOdds, rarenessOf } from '../fishing/rareness.ts';
import { type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import {
  addToGoal,
  boardQuery,
  closeMonth,
  monthsToClose,
  payIn,
  ratingOf,
  resultsOf,
  type Scored,
  score,
  takeGift,
  takeGoalPrize,
  tendGuilds,
  trophiesOf,
} from './guildMonth.ts';
import { foundGuild, joinGuild, leaveGuild, type NotDone } from './guilds.ts';
import { databaseCode, moving } from './moving.ts';
import { PlayerStore } from './PlayerStore.ts';
import { guildMembers, guildScores, guilds, items, players, watch } from './schema.ts';
import { flip } from './switches.ts';

const REAL = process.env.FISHLY_TEST_DATABASE_URL;
const WEEK = 2974;
const A_WEEK = GUILDS.points.aWeek;

describe.each([
  ['built-in', () => openDatabase()],
  ...(REAL ? ([['real', () => openPostgres(REAL)]] as const) : []),
] as const)("a guild's month, on the %s database", (_kind, open) => {
  let database: OpenDatabase;
  let store: PlayerStore;
  /** Each test has a month of its own, long gone, so that none sees another's guilds. */
  let month = '';
  let year = 1980;
  beforeAll(async () => {
    database = await open();
    store = new PlayerStore(database.db);
  }, 30_000);
  afterAll(() => database.close());
  beforeEach(() => {
    month = `${++year}-01`;
  });

  let made = 0;
  const letters = (): string => {
    const n = made++;
    return String.fromCharCode(
      65 + Math.floor(n / 676),
      65 + (Math.floor(n / 26) % 26),
      65 + (n % 26),
    );
  };
  const newPlayer = async (coins = 0): Promise<string> => {
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    if (coins > 0) await store.changeCoins(id, coins, 'test');
    return id;
  };
  const guildOf = async (count: number, days = 30) => {
    const founder = await newPlayer(GUILDS.found.coins);
    const tag = letters();
    const words = { name: `M ${tag}`, nameKey: `m${tag}`.toLowerCase(), tag, words: [] };
    const guildId = await foundGuild(
      database.db,
      founder,
      { ...words, crest: 'round/fish/3/8', joining: 'open' },
      GUILDS,
    );
    const members = [founder];
    for (let i = 1; i < count; i++) {
      const id = await newPlayer();
      await joinGuild(database.db, id, guildId, GUILDS);
      members.push(id);
    }
    await database.db
      .update(guildMembers)
      .set({ joinedAt: sql`now() - make_interval(days => ${days})` })
      .where(eq(guildMembers.guildId, guildId));
    return { guildId, tag, members };
  };
  const add = (playerId: string, guildId: string, more: Partial<Scored> = {}) =>
    moving(database.db, [playerId], (tx) =>
      score(tx, playerId, { guildId, month, week: WEEK, points: 0, catches: 1, ...more }, A_WEEK),
    );
  const why = (run: Promise<unknown>): Promise<string | undefined> =>
    run.then(
      () => undefined,
      (error: unknown) => (error as NotDone).why ?? databaseCode(error),
    );
  const board = async (id: string) => {
    const answer = (await database.db.execute(boardQuery(month, id, GUILDS.counted))) as unknown;
    const rows = Array.isArray(answer) ? answer : (answer as { rows: unknown[] }).rows;
    return (rows as { tag: string; value: string | number }[]).map(({ tag, value }) => [
      tag,
      Number(value),
    ]);
  };
  const trophies = (playerId: string) =>
    database.db.$count(items, and(eq(items.playerId, playerId), like(items.contentId, 'trophy-%')));

  it('takes at most so many points a week, over a new month and another guild', async () => {
    const [one, two] = [await guildOf(2), await guildOf(1)];
    const player = one.members[1] ?? '';
    expect(await add(player, one.guildId, { points: A_WEEK - 100 })).toBe(A_WEEK - 100);
    // The same week, in the next month.
    expect(await add(player, one.guildId, { points: 80, month: `${year}-02` })).toBe(80);
    await leaveGuild(database.db, player, one.guildId);
    await database.db.update(players).set({ guildLeftAt: null }).where(eq(players.id, player));
    await joinGuild(database.db, player, two.guildId, GUILDS);
    expect(await add(player, two.guildId, { points: 50 })).toBe(20);
    expect(await add(player, two.guildId, { points: 50 })).toBe(0);
    expect(await add(player, two.guildId, { points: 50, week: WEEK + 1 })).toBe(50);
    const [saved] = await database.db.select().from(players).where(eq(players.id, player));
    expect(saved?.guildPoints).toBe(A_WEEK + 50);
  });

  it('keeps to that when many come at once', async () => {
    const { guildId, members } = await guildOf(1);
    const player = members[0] ?? '';
    await add(player, guildId, { points: A_WEEK - 50 });
    const kept = await Promise.all(
      Array.from({ length: 8 }, () => add(player, guildId, { points: 40 })),
    );
    expect(kept.reduce((sum, points) => sum + points, 0)).toBe(50);
  });

  it('falls by exactly theirs when a member leaves, and rises again when they return', async () => {
    const { guildId, members } = await guildOf(2);
    const [founder = '', member = ''] = members;
    await add(founder, guildId, { points: 300 });
    await add(member, guildId, { points: 120 });
    const rating = () => ratingOf(database.db, guildId, month);
    expect(await rating()).toBe(420);
    await leaveGuild(database.db, member, guildId);
    expect(await rating()).toBe(300);
    await database.db.update(players).set({ guildLeftAt: null }).where(eq(players.id, member));
    await joinGuild(database.db, member, guildId, GUILDS);
    expect(await rating()).toBe(420);
    // The best month stays the best.
    const [guild] = await database.db.select().from(guilds).where(eq(guilds.id, guildId));
    expect(guild?.best).toBe(420);
  });

  it('fixes the goal for the week, and gives its prize once, to who did their part', async () => {
    const { guildId, members } = await guildOf(2);
    const [a = '', b = ''] = members;
    const goal = { week: WEEK, id: 'full-nets', target: 10 };
    const count = (playerId: string, n: number, target = 10) =>
      moving(database.db, [playerId], (tx) =>
        addToGoal(tx, { playerId, guildId }, { ...goal, target }, n),
      );
    expect(await count(a, 6)).toEqual({ done: 6, target: 10, reached: false });
    const prize = (playerId: string) =>
      why(takeGoalPrize(database.db, playerId, guildId, { week: WEEK, part: 5, bait: 10 }, GUILDS));
    expect(await prize(a)).toBe('points');
    // More members since do not move it.
    expect(await count(b, 4, 500)).toEqual({ done: 10, target: 10, reached: true });
    expect(await prize(b)).toBe('points');
    const said = await Promise.all([prize(a), prize(a), prize(a)]);
    expect(said.filter((one) => one === undefined)).toHaveLength(1);
    expect((await store.load(a)).baits[GUILDS.goal.bait.id]).toBe(10);
  });

  it('gives a gift once a month, whatever guild it comes from', async () => {
    const [one, two] = [await guildOf(1), await guildOf(1)];
    const player = one.members[0] ?? '';
    const gift = GUILDS.gifts[0];
    if (!gift) throw new Error('no gifts');
    await add(player, one.guildId, { points: 1_000 });
    const take = (guildId: string) =>
      why(takeGift(database.db, player, guildId, { month, gift, room: 999 }, GUILDS));
    const said = await Promise.all([take(one.guildId), take(one.guildId)]);
    expect(said.map(String).sort()).toEqual(['owned', 'undefined']);
    await leaveGuild(database.db, player, one.guildId);
    await database.db.update(players).set({ guildLeftAt: null }).where(eq(players.id, player));
    await joinGuild(database.db, player, two.guildId, GUILDS);
    await database.db
      .update(guildMembers)
      .set({ joinedAt: sql`now() - interval '30 days'` })
      .where(eq(guildMembers.playerId, player));
    await add(player, two.guildId, { points: 1_000, week: WEEK + 1 });
    expect(await take(two.guildId)).toBe('owned');
    expect((await store.load(player)).baits[gift.bait?.id ?? '']).toBe(gift.bait?.count);
  });

  it('gives the cape once ever, and the bait from then on', async () => {
    const { guildId, members } = await guildOf(1);
    const player = members[0] ?? '';
    const gift = GUILDS.gifts.find(({ look }) => look !== undefined);
    if (!gift?.look) throw new Error('no cape');
    const second = `${year}-02`;
    for (const one of [month, second]) {
      await database.db
        .insert(guildScores)
        .values({ guildId, playerId: player, month: one, points: gift.rating });
    }
    const take = (one: string) =>
      takeGift(database.db, player, guildId, { month: one, gift, room: 999 }, GUILDS);
    expect(await take(month)).toEqual({ bait: 0, relics: 0, look: gift.look });
    expect(await take(second)).toEqual({ bait: gift.bait?.count, relics: 0 });
  });

  it('makes one size of two who pay at once, and takes no coin too many', async () => {
    const { guildId, members } = await guildOf(2);
    const next = GUILDS.sizes[1];
    if (!next) throw new Error('no next size');
    await database.db
      .update(guilds)
      .set({ best: next.rating, purse: next.coins - 1_000 })
      .where(eq(guilds.id, guildId));
    for (const id of members) await store.changeCoins(id, 5_000, 'test');
    const said = await Promise.all(members.map((id) => why(payIn(database.db, id, 5_000, GUILDS))));
    // The second finds the next size, which asks for a better month.
    expect(said.map(String).sort()).toEqual(['rating', 'undefined']);
    const coins = await Promise.all(members.map(async (id) => (await store.load(id)).coins));
    expect(coins.sort()).toEqual([4_000, 5_000]);
    const [guild] = await database.db.select().from(guilds).where(eq(guilds.id, guildId));
    expect([guild?.places, guild?.purse]).toEqual([next.places, 0]);
  });

  describe('the boards', () => {
    it('leave out whoever is limited, and have them back when that is over', async () => {
      const [a, b] = [await guildOf(2), await guildOf(1)];
      const [first = '', script = ''] = a.members;
      await add(first, a.guildId, { points: 100, grams: 500 });
      await add(script, a.guildId, { points: 900, grams: 9_000 });
      await add(b.members[0] ?? '', b.guildId, { points: 400, grams: 4_000 });
      expect(await board('rating')).toEqual([
        [a.tag, 1000],
        [b.tag, 400],
      ]);
      await database.db.insert(watch).values({ playerId: script, state: 'limited' });
      // While the watch's limits are off, a flag does nothing.
      expect((await board('rating'))[0]).toEqual([a.tag, 1000]);
      await flip(database.db, 'limits', false);
      expect(await board('rating')).toEqual([
        [b.tag, 400],
        [a.tag, 100],
      ]);
      expect(await board('heaviest')).toEqual([
        [b.tag, 4000],
        [a.tag, 500],
      ]);
      await database.db
        .update(watch)
        .set({ until: sql`now() - interval '1 minute'` })
        .where(eq(watch.playerId, script));
      expect(await board('rating')).toEqual([
        [a.tag, 1000],
        [b.tag, 400],
      ]);
      await flip(database.db, 'limits', true);
    });

    it('put the earlier of two equal catches first', async () => {
      const [late, early] = [await guildOf(1), await guildOf(1)];
      for (const { guildId, members } of [late, early]) {
        await add(members[0] ?? '', guildId, { grams: 700, rarest: 40 });
      }
      await database.db
        .update(guildScores)
        .set({ heaviestAt: sql`now() - interval '1 hour'` })
        .where(eq(guildScores.guildId, early.guildId));
      expect((await board('heaviest')).map(([tag]) => tag)).toEqual([early.tag, late.tag]);
    });

    it('close once, with one trophy each, for who was there and did their part', async () => {
      const guild = await guildOf(5);
      const { guildId, members } = guild;
      const [founder = '', idle = '', fresh = '', late = '', early = ''] = members;
      for (const id of [founder, fresh, late, early]) {
        await add(id, guildId, { points: 100, week: WEEK });
      }
      await add(idle, guildId, { points: 99 });
      await database.db
        .update(guildMembers)
        .set({ joinedAt: sql`now() - interval '1 day'` })
        .where(eq(guildMembers.playerId, fresh));
      // Two were put out: one in the last week of the month, one before it.
      for (const [id, day] of [
        [late, 30],
        [early, 10],
      ] as const) {
        await leaveGuild(database.db, id, guildId, { who: founder, aDay: 5, month });
        await database.db
          .update(guildScores)
          .set({ putOutAt: new Date(Date.UTC(year, 0, day)) })
          .where(eq(guildScores.playerId, id));
      }
      const twice = await Promise.all([
        closeMonth(database.db, month, GUILDS),
        closeMonth(database.db, month, GUILDS),
      ]);
      expect(twice.filter((rows) => rows > 0)).toHaveLength(1);
      // First on the boards of the rating and of the catches: one trophy for each.
      expect(await trophies(founder)).toBe(2);
      expect(await trophies(late)).toBe(2);
      for (const id of [idle, fresh, early]) expect(await trophies(id)).toBe(0);
      const [rating] = await resultsOf(database.db, month, 'rating');
      expect(rating).toMatchObject({ place: 1, tag: guild.tag, value: 299 });
      expect(await trophiesOf(database.db, founder)).toContainEqual({
        contentId: 'trophy-rating-gold',
        month,
        board: 'rating',
        place: 1,
        guild: `M ${guild.tag}`,
      });
    });

    it('are closed late by a server that was down, and not before the 2nd', async () => {
      const { guildId, members } = await guildOf(1);
      month = '2099-03';
      await add(members[0] ?? '', guildId, { points: 100 });
      const at = (day: string) => monthsToClose(database.db, new Date(`${day}T00:00:00Z`));
      expect(await at('2099-03-31')).not.toContain(month);
      expect(await at('2099-04-01')).not.toContain(month);
      expect(await at('2099-04-02')).toContain(month);
      expect(await at('2099-04-12')).toContain(month);
      await tendGuilds(database.db, GUILDS, new Date('2099-04-12T00:00:00Z'));
      expect(await at('2099-04-12')).toEqual([]);
    });
  });
});

describe('how rare a fish is', () => {
  it('has a chance for every coat, and each makes a fish rarer', () => {
    const odds = coatOdds(CONTENT);
    const fish = { fishId: 'dock-sprat' };
    const plain = rarenessOf(fish, CONTENT, odds);
    for (const { id } of CONTENT.variants.coats) {
      expect(rarenessOf({ ...fish, coat: id }, CONTENT, odds), id).toBeGreaterThan(plain);
    }
    expect(rarenessOf({ ...fish, shiny: true }, CONTENT, odds)).toBeGreaterThan(plain);
    expect(rarenessOf({ ...fish, blessed: true }, CONTENT, odds)).toBeGreaterThan(plain);
  });

  it('stops the server for a coat that nothing gives', () => {
    const [coat] = CONTENT.variants.coats;
    if (!coat) throw new Error('no coats');
    const variants = {
      ...CONTENT.variants,
      coats: [...CONTENT.variants.coats, { ...coat, id: 'nobodys' }],
    };
    expect(() => coatOdds({ ...CONTENT, variants })).toThrow('nobodys');
  });
});
