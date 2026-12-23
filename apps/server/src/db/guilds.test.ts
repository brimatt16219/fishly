import { randomUUID } from 'node:crypto';
import { GUILDS } from '@fishly/content';
import { guildNameKey, monthOf } from '@fishly/shared';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from './audit.ts';
import { type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import {
  askGuild,
  chooseHeir,
  declineInvite,
  findGuilds,
  foundGuild,
  guildAskCounts,
  guildAsksOf,
  invite,
  joinGuild,
  leaveGuild,
  type NotDone,
  passOn,
  readGuild,
  renameGuild,
  setRank,
} from './guilds.ts';
import { databaseCode } from './moving.ts';
import { PlayerStore } from './PlayerStore.ts';
import { guildAsks, guildMembers, guilds, players } from './schema.ts';

const REAL = process.env.FISHLY_TEST_DATABASE_URL;
const MONTH = monthOf(Date.now());
const RICH = GUILDS.found.coins;

/** Letters that no other guild here has. */
let named = 0;
const letters = (): string => {
  let n = named++;
  let word = '';
  for (let i = 0; i < 4; i++) {
    word += String.fromCharCode(65 + (n % 26));
    n = Math.floor(n / 26);
  }
  return word;
};

describe.each([
  ['built-in', () => openDatabase()],
  ...(REAL ? ([['real', () => openPostgres(REAL)]] as const) : []),
] as const)('guilds, on the %s database', (_kind, open) => {
  let database: OpenDatabase;
  let store: PlayerStore;
  beforeAll(async () => {
    database = await open();
    store = new PlayerStore(database.db);
  }, 30_000);
  afterAll(() => database.close());

  const newPlayer = async (coins = 0): Promise<string> => {
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    if (coins > 0) await store.changeCoins(id, coins, 'test');
    return id;
  };
  const words = (name = `Guild ${letters()}`, tag = letters()) => ({
    name,
    nameKey: guildNameKey(name),
    tag,
    crest: 'round/fish/3/8',
    words: [],
    joining: 'open' as const,
  });
  const found = async (made = words()): Promise<{ founder: string; guildId: string }> => {
    const founder = await newPlayer(RICH);
    return { founder, guildId: await foundGuild(database.db, founder, made, GUILDS) };
  };
  /** A guild with so many members besides its founder, the first the longest there. */
  const guildOf = async (count: number) => {
    const made = await found();
    const members: string[] = [];
    for (let i = 0; i < count; i++) {
      const id = await newPlayer();
      await joinGuild(database.db, id, made.guildId, GUILDS);
      await age(id, 60 - i);
      members.push(id);
    }
    return { ...made, members };
  };
  /** As though they had joined days ago. */
  const age = (playerId: string, days: number) =>
    database.db
      .update(guildMembers)
      .set({ joinedAt: sql`now() - make_interval(days => ${days})` })
      .where(eq(guildMembers.playerId, playerId));
  const why = (run: Promise<unknown>): Promise<string | undefined> =>
    run.then(
      () => undefined,
      (error: unknown) => (error as NotDone).why ?? databaseCode(error),
    );
  const coinsOf = async (id: string) => (await store.load(id)).coins;
  const read = (guildId: string) => readGuild(database.db, guildId, MONTH, GUILDS);
  const founderOf = async (guildId: string) => {
    const founders = (await read(guildId))?.members.filter(({ rank }) => rank === 'founder') ?? [];
    expect(founders).toHaveLength(1);
    return founders[0]?.playerId;
  };

  describe('making one', () => {
    it('takes the coins and makes a founder', async () => {
      const { founder, guildId } = await found();
      expect(await coinsOf(founder)).toBe(0);
      expect(await founderOf(guildId)).toBe(founder);
    });

    it('leaves the coins where they are if the name or the tag is in use', async () => {
      const made = words();
      await found(made);
      const other = await newPlayer(RICH);
      // Spaces and capitals make no second name.
      const same = made.name.replace(' ', '').toUpperCase();
      for (const again of [words(same), words(undefined, made.tag)]) {
        expect(await why(foundGuild(database.db, other, again, GUILDS))).toBe('23505');
      }
      expect(await coinsOf(other)).toBe(RICH);
      expect(await store.load(other)).toBeTruthy();
    });

    it('does nothing with too few coins, or for somebody in a guild', async () => {
      const poor = await newPlayer(RICH - 1);
      const made = words();
      await expect(foundGuild(database.db, poor, made, GUILDS)).rejects.toThrow();
      expect(await database.db.$count(guilds, eq(guilds.tag, made.tag))).toBe(0);
      const { founder } = await found();
      await store.changeCoins(founder, RICH, 'test');
      expect(await why(foundGuild(database.db, founder, words(), GUILDS))).toBe('23505');
      expect(await coinsOf(founder)).toBe(RICH);
    });

    it('keeps the name of one that ended for some months', async () => {
      const made = words();
      const { founder, guildId } = await found(made);
      await leaveGuild(database.db, founder, guildId);
      const other = await newPlayer(RICH);
      expect(await why(foundGuild(database.db, other, made, GUILDS))).toBe('taken');
      await database.db
        .update(guilds)
        .set({ endedAt: sql`now() - make_interval(days => ${GUILDS.keepNameDays + 1})` })
        .where(eq(guilds.id, guildId));
      expect(await foundGuild(database.db, other, made, GUILDS)).toBeTruthy();
    });

    it('lets a name be changed once in thirty days', async () => {
      const { founder, guildId } = await found();
      expect(await why(renameGuild(database.db, founder, guildId, words(), GUILDS))).toBe(
        undefined,
      );
      expect(await why(renameGuild(database.db, founder, guildId, words(), GUILDS))).toBe(
        'renamed',
      );
    });
  });

  describe('joining one', () => {
    it('lets one of two in to the last place', async () => {
      const { guildId } = await found();
      await database.db.update(guilds).set({ places: 2 }).where(eq(guilds.id, guildId));
      const two = [await newPlayer(), await newPlayer()];
      const said = await Promise.all(
        two.map((id) => why(joinGuild(database.db, id, guildId, GUILDS))),
      );
      expect(said.map(String).sort()).toEqual(['full', 'undefined']);
      expect((await read(guildId))?.members).toHaveLength(2);
    });

    it('puts a player who joins two at once into one', async () => {
      const [a, b] = [await found(), await found()];
      const player = await newPlayer();
      const said = await Promise.all(
        [a, b].map(({ guildId }) => why(joinGuild(database.db, player, guildId, GUILDS))),
      );
      expect(said.filter((one) => one === undefined)).toHaveLength(1);
      expect(await database.db.$count(guildMembers, eq(guildMembers.playerId, player))).toBe(1);
    });

    it('needs an ask that is still there where the guild decides', async () => {
      const { guildId } = await found({ ...words(), joining: 'request' as never });
      const player = await newPlayer();
      expect(await why(joinGuild(database.db, player, guildId, GUILDS))).toBe('closed');
      await askGuild(database.db, player, guildId);
      const [ask] = await guildAsksOf(database.db, player, MONTH, GUILDS);
      // Taken back while an officer says yes.
      await database.db.delete(guildAsks).where(eq(guildAsks.id, ask?.id ?? ''));
      expect(await why(joinGuild(database.db, player, guildId, GUILDS, ask?.id))).toBe('gone');
      await askGuild(database.db, player, guildId);
      const [again] = await guildAsksOf(database.db, player, MONTH, GUILDS);
      expect(await why(joinGuild(database.db, player, guildId, GUILDS, again?.id))).toBeUndefined();
      expect(await guildAsksOf(database.db, player, MONTH, GUILDS)).toEqual([]);
    });

    it('waits a day after leaving by choice, and not after being put out', async () => {
      const { founder, guildId, members } = await guildOf(2);
      const [left = '', put = ''] = members;
      const other = await found();
      await leaveGuild(database.db, left, guildId);
      expect(await why(joinGuild(database.db, left, other.guildId, GUILDS))).toBe('rest');
      await leaveGuild(database.db, put, guildId, { who: founder, aDay: 5, month: MONTH });
      expect(await why(joinGuild(database.db, put, other.guildId, GUILDS))).toBeUndefined();
      await database.db
        .update(players)
        .set({ guildLeftAt: sql`now() - make_interval(hours => ${GUILDS.restHours + 1})` })
        .where(eq(players.id, left));
      expect(await why(joinGuild(database.db, left, other.guildId, GUILDS))).toBeUndefined();
    });
  });

  describe('inviting', () => {
    const from = async () => {
      const { founder, guildId } = await found();
      return { by: founder, guildId, isFriend: false };
    };

    it('goes to whoever may be asked, and says when it does not', async () => {
      const ask = await from();
      const to = async (playerId: string, xp = 0) =>
        invite(database.db, { ...ask, playerId }, xp, GUILDS);
      const free = await newPlayer();
      expect(await to(free)).toBe(true);
      expect(await guildAsksOf(database.db, free, MONTH, GUILDS)).toHaveLength(1);
      expect(await to(randomUUID())).toBe(false);
      expect(await to(await newPlayer(), 1_000_000)).toBe(false);
      const { founder } = await found();
      expect(await to(founder)).toBe(false);
      const shut = await newPlayer();
      await database.db
        .update(players)
        .set({ privacy: { guilds: 'nobody' } })
        .where(eq(players.id, shut));
      expect(await to(shut)).toBe(false);
      const [apart, barred] = [await newPlayer(), await newPlayer()];
      await store.block(apart, ask.by, randomUUID());
      await store.block(ask.by, barred, randomUUID());
      expect([await to(apart), await to(barred)]).toEqual([false, false]);
    });

    it('cannot be sent again and again to somebody who said no', async () => {
      const ask = await from();
      const playerId = await newPlayer();
      await invite(database.db, { ...ask, playerId }, 0, GUILDS);
      const [first] = await guildAsksOf(database.db, playerId, MONTH, GUILDS);
      await declineInvite(database.db, first?.id ?? '');
      expect(await guildAsksOf(database.db, playerId, MONTH, GUILDS)).toEqual([]);
      expect(await invite(database.db, { ...ask, playerId }, 0, GUILDS)).toBe(false);
      // Nor is the no itself a way in.
      expect(await why(joinGuild(database.db, playerId, ask.guildId, GUILDS, first?.id))).toBe(
        'gone',
      );
      expect(await guildAskCounts(database.db, { guildId: ask.guildId }, GUILDS)).toEqual({
        waiting: 0,
        today: 1,
      });
      await database.db
        .update(guildAsks)
        .set({ createdAt: sql`now() - make_interval(days => ${GUILDS.lapseDays + 1})` })
        .where(eq(guildAsks.playerId, playerId));
      expect(await invite(database.db, { ...ask, playerId }, 0, GUILDS)).toBe(true);
    });
  });

  describe('ranks', () => {
    it('are looked at as they are at that moment', async () => {
      const { founder, guildId, members } = await guildOf(2);
      const [officer = '', member = ''] = members;
      await setRank(database.db, founder, guildId, officer, 'officer', GUILDS);
      await setRank(database.db, founder, guildId, officer, 'member', GUILDS);
      const by = { who: officer, aDay: 5, month: MONTH };
      expect(await why(leaveGuild(database.db, member, guildId, by))).toBe('rank');
      expect(await why(setRank(database.db, officer, guildId, member, 'officer', GUILDS))).toBe(
        'rank',
      );
      expect((await read(guildId))?.members).toHaveLength(3);
    });

    it('let an officer put out members, five a day, and no other officer', async () => {
      const { founder, guildId, members } = await guildOf(3);
      const [first = '', second = '', member = ''] = members;
      for (const id of [first, second]) {
        await setRank(database.db, founder, guildId, id, 'officer', GUILDS);
      }
      const by = { who: first, aDay: 1, month: MONTH };
      expect(await why(leaveGuild(database.db, second, guildId, by))).toBe('rank');
      expect(await why(leaveGuild(database.db, founder, guildId, by))).toBe('rank');
      expect(await why(leaveGuild(database.db, member, guildId, by))).toBeUndefined();
      const more = await newPlayer();
      await joinGuild(database.db, more, guildId, GUILDS);
      expect(await why(leaveGuild(database.db, more, guildId, by))).toBe('day');
    });

    it('hold five officers', async () => {
      const { founder, guildId, members } = await guildOf(3);
      const few = { ...GUILDS, officers: 2 };
      const said = await Promise.all(
        members.map((id) => why(setRank(database.db, founder, guildId, id, 'officer', few))),
      );
      expect(said.filter((one) => one === 'full')).toHaveLength(1);
    });
  });

  describe('always has one founder', () => {
    it('when the founder leaves: the longest officer, or else the longest member', async () => {
      const { founder, guildId, members } = await guildOf(3);
      const [oldest = '', , officer = ''] = members;
      await setRank(database.db, founder, guildId, officer, 'officer', GUILDS);
      await leaveGuild(database.db, founder, guildId);
      expect(await founderOf(guildId)).toBe(officer);
      await leaveGuild(database.db, officer, guildId);
      expect(await founderOf(guildId)).toBe(oldest);
    });

    it('and follows a choice only once it has waited its days', async () => {
      for (const isOver of [true, false]) {
        const { founder, guildId, members } = await guildOf(3);
        const [, officer = '', chosen = ''] = members;
        await setRank(database.db, founder, guildId, officer, 'officer', GUILDS);
        await chooseHeir(database.db, founder, guildId, chosen, GUILDS);
        if (isOver) {
          await database.db
            .update(guilds)
            .set({ heirAt: sql`now() - interval '1 minute'` })
            .where(eq(guilds.id, guildId));
        }
        await leaveGuild(database.db, founder, guildId);
        expect(await founderOf(guildId)).toBe(isOver ? chosen : officer);
      }
    });

    it('when a choice is over, or taken back', async () => {
      const { founder, guildId, members } = await guildOf(1);
      const [chosen = ''] = members;
      await chooseHeir(database.db, founder, guildId, chosen, GUILDS);
      expect(await passOn(database.db, GUILDS, guildId)).toEqual([]);
      await chooseHeir(database.db, founder, guildId, null, GUILDS);
      await chooseHeir(database.db, founder, guildId, chosen, GUILDS);
      await database.db
        .update(guilds)
        .set({ heirAt: sql`now() - interval '1 minute'` })
        .where(eq(guilds.id, guildId));
      const twice = await Promise.all([
        passOn(database.db, GUILDS, guildId),
        passOn(database.db, GUILDS, guildId),
      ]);
      expect(twice.flat()).toEqual([guildId]);
      expect(await founderOf(guildId)).toBe(chosen);
    });

    it('when the founder has been away for a month, but only for somebody who has not', async () => {
      const { founder, guildId, members } = await guildOf(2);
      const [sleeper = '', awake = ''] = members;
      for (const id of [founder, sleeper]) {
        await database.db
          .update(players)
          .set({ lastSeenAt: sql`now() - make_interval(days => ${GUILDS.absentDays + 1})` })
          .where(eq(players.id, id));
      }
      expect(await passOn(database.db, GUILDS, guildId)).toEqual([guildId]);
      expect(await founderOf(guildId)).toBe(awake);
    });

    it('lets nobody choose somebody who has only just come', async () => {
      const { founder, guildId } = await found();
      const fresh = await newPlayer();
      await joinGuild(database.db, fresh, guildId, GUILDS);
      expect(await why(chooseHeir(database.db, founder, guildId, fresh, GUILDS))).toBe('days');
    });
  });

  it('ends with its last member', async () => {
    const { founder, guildId } = await found();
    await leaveGuild(database.db, founder, guildId);
    expect(await read(guildId)).toBeUndefined();
  });

  it('is found by its name or tag, and shows its card', async () => {
    const made = words();
    const { guildId } = await found(made);
    const now = { month: MONTH, day: 1 };
    expect(
      (await findGuilds(database.db, made.name.slice(0, 8), now)).map(({ id }) => id),
    ).toContain(guildId);
    const [byTag] = await findGuilds(database.db, made.tag.toLowerCase(), now);
    expect(byTag).toMatchObject({ id: guildId, members: 1, places: 10, rating: 0 });
    expect(await findGuilds(database.db, '%', now)).toEqual([]);
  });

  it('leaves nothing behind that cannot be', async () => {
    expect(await audit(database.db)).toEqual([]);
    // An account deleted without leaving first.
    const { founder, guildId } = await guildOf(1);
    await database.db.delete(players).where(eq(players.id, founder));
    expect(await audit(database.db)).toMatchObject([
      { what: 'a guild without a founder', ids: [guildId] },
    ]);
  });
});
