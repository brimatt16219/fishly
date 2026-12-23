import { randomUUID } from 'node:crypto';
import { SOCIAL } from '@fishly/content';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import {
  acceptFriend,
  askCounts,
  askFriend,
  endFriend,
  listFriends,
  pruneFriends,
  setPrivacy,
  takesAsk,
} from './friends.ts';
import { PlayerStore } from './PlayerStore.ts';
import { friends } from './schema.ts';

const RULES = SOCIAL.friends;
const REAL = process.env.FISHLY_TEST_DATABASE_URL;

describe.each([
  ['built-in', () => openDatabase()],
  ...(REAL ? ([['real', () => openPostgres(REAL)]] as const) : []),
] as const)('friends, on the %s database', (_kind, open) => {
  let database: OpenDatabase;
  let store: PlayerStore;
  beforeAll(async () => {
    database = await open();
    store = new PlayerStore(database.db);
  }, 30_000);
  afterAll(() => database.close());

  const newPlayer = async () => (await store.devPlayer(randomUUID(), 'driftwood-rod')).id;
  const pair = async () => [await newPlayer(), await newPlayer()] as const;
  const list = (id: string) => listFriends(database.db, id, RULES);
  const states = async (id: string) => (await list(id)).map(({ state }) => state);
  /** As though it had happened days ago. */
  const age = (id: string, days: number) =>
    database.db
      .update(friends)
      .set({ since: sql`now() - make_interval(days => ${days})` })
      .where(eq(friends.id, id));

  it('are asked, and say yes', async () => {
    const [a, b] = await pair();
    expect(await askFriend(database.db, a, b, RULES)).toBe('sent');
    expect(await askFriend(database.db, a, b, RULES)).toBe('quiet');
    expect(await states(a)).toEqual(['sent']);
    const [ask] = await list(b);
    expect(ask).toMatchObject({ state: 'asked', playerId: a });
    // Whoever asked cannot say yes for the other.
    expect(await acceptFriend(database.db, ask?.id ?? '', a, RULES)).toBe('gone');
    expect(await acceptFriend(database.db, ask?.id ?? '', b, RULES)).toEqual({ playerId: a });
    expect([await states(a), await states(b)]).toEqual([['friends'], ['friends']]);
  });

  it('are made by two asks that cross, also in the same moment', async () => {
    const [a, b] = await pair();
    const said = await Promise.all([
      askFriend(database.db, a, b, RULES),
      askFriend(database.db, b, a, RULES),
    ]);
    expect(said.sort()).toEqual(['friends', 'sent']);
    expect(await states(a)).toEqual(['friends']);
  });

  it('are not made for somebody who has as many as a list holds', async () => {
    const [a, b] = await pair();
    const full = { ...RULES, most: 1 };
    const [c, d] = await pair();
    await askFriend(database.db, a, c, full);
    await askFriend(database.db, c, a, full);
    expect(await askFriend(database.db, b, a, full)).toBe('sent');
    // The ask that crosses it stays an ask.
    expect(await askFriend(database.db, a, b, full)).toBe('quiet');
    expect((await states(a)).sort()).toEqual(['asked', 'friends']);
    const ask = (await list(a)).find(({ state }) => state === 'asked');
    expect(await acceptFriend(database.db, ask?.id ?? '', a, full)).toBe('most');
    // Nor from the side of the one who asked.
    await askFriend(database.db, b, d, full);
    await askFriend(database.db, d, b, full);
    expect(await acceptFriend(database.db, ask?.id ?? '', a, { ...full, most: 2 })).toEqual({
      playerId: b,
    });
  });

  it('never learn of a no, which rests for the one who asked and not for the other', async () => {
    const [a, b] = await pair();
    await askFriend(database.db, a, b, RULES);
    const [ask] = await list(b);
    expect(await endFriend(database.db, { id: ask?.id ?? '' }, b)).toBe(a);
    expect(await states(b)).toEqual([]);
    // It still stands in their list, and still counts, as one nobody has answered.
    expect(await states(a)).toEqual(['sent']);
    expect(await askCounts(database.db, a, RULES)).toMatchObject({ out: 1, today: 1 });
    expect(await askFriend(database.db, a, b, RULES)).toBe('quiet');
    // Taking it back does not make the no go away.
    await endFriend(database.db, { id: ask?.id ?? '' }, a);
    expect(await states(a)).toEqual([]);
    expect(await askFriend(database.db, a, b, RULES)).toBe('quiet');
    await age(ask?.id ?? '', 29);
    expect(await askFriend(database.db, a, b, RULES)).toBe('quiet');
    await age(ask?.id ?? '', 31);
    expect(await askFriend(database.db, a, b, RULES)).toBe('sent');
    // Said no again, the one who said it may ask at any time.
    await endFriend(database.db, { with: a }, b);
    expect(await askFriend(database.db, b, a, RULES)).toBe('sent');
  });

  it('end without a word, and rest', async () => {
    const [a, b] = await pair();
    await askFriend(database.db, a, b, RULES);
    await askFriend(database.db, b, a, RULES);
    const [friend] = await list(a);
    // Somebody else’s friendship is not to be ended.
    expect(await endFriend(database.db, { id: friend?.id ?? '' }, await newPlayer())).toBe(
      undefined,
    );
    expect(await endFriend(database.db, { id: friend?.id ?? '' }, a)).toBe(b);
    expect([await states(a), await states(b)]).toEqual([[], []]);
    expect(await askFriend(database.db, b, a, RULES)).toBe('quiet');
    expect(await askFriend(database.db, a, b, RULES)).toBe('sent');
  });

  it('lapse as asks after two weeks', async () => {
    const [a, b] = await pair();
    await askFriend(database.db, a, b, RULES);
    const [ask] = await list(b);
    await age(ask?.id ?? '', 15);
    expect(await acceptFriend(database.db, ask?.id ?? '', b, RULES)).toBe('gone');
    expect([await states(a), await states(b)]).toEqual([[], []]);
    expect(await askFriend(database.db, b, a, RULES)).toBe('sent');
    await age(ask?.id ?? '', 31);
    await pruneFriends(database.db, RULES);
    expect(await database.db.$count(friends, eq(friends.id, ask?.id ?? ''))).toBe(0);
  });

  it('are not reached past a block, a setting or a full list of asks', async () => {
    const [a, b] = await pair();
    const takes = (here = false, rules = RULES) =>
      takesAsk(database.db, { from: a, to: b, here }, rules);
    expect(await takes()).toBe(true);
    await setPrivacy(database.db, b, { asks: 'here' } as never);
    expect([await takes(), await takes(true)]).toEqual([false, true]);
    await setPrivacy(database.db, b, { asks: 'nobody' } as never);
    expect(await takes(true)).toBe(false);
    await setPrivacy(database.db, b, {} as never);
    await askFriend(database.db, await newPlayer(), b, RULES);
    expect(await takes(false, { ...RULES, waiting: 1 })).toBe(false);
    await store.block(b, a, randomUUID());
    expect(await takes()).toBe(false);
  });
});
