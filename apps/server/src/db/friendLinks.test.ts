import { SOCIAL } from '@fishly/content';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { accountOf } from './characters.ts';
import { type OpenDatabase, openDatabase } from './database.ts';
import { followLink, linkOf, makeLink, pruneLinks } from './friendLinks.ts';
import { endFriend, pairOf } from './friends.ts';
import { PlayerStore } from './PlayerStore.ts';
import { friendLinks, friends } from './schema.ts';

const RULES = SOCIAL.friends;
let database: OpenDatabase;
let store: PlayerStore;
beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
}, 30_000);
afterAll(() => database.close());

let made = 0;
const player = async (): Promise<string> =>
  (await store.devPlayer(`link-${++made}`, 'driftwood-rod')).id;
const link = async (id: string): Promise<string> => {
  await makeLink(database.db, id, RULES);
  return (await linkOf(database.db, id, RULES))?.token ?? '';
};
const follow = (token: string, by: string, rules = RULES) =>
  followLink(database.db, token, by, rules);

describe('a link for friends', () => {
  it('lapses, and is then made anew', async () => {
    const [a, b] = [await player(), await player()];
    const token = await link(a);
    expect(await link(a)).toBe(token);
    await database.db
      .update(friendLinks)
      .set({ madeAt: sql`now() - make_interval(days => ${RULES.link.days})` })
      .where(eq(friendLinks.accountId, accountOf(a)));
    expect(await linkOf(database.db, a, RULES)).toBeUndefined();
    expect(await follow(token, b)).toBe('lapsed');
    expect(await link(a)).not.toBe(token);
    await pruneLinks(database.db, RULES);
    expect(await linkOf(database.db, a, RULES)).toBeDefined();
  });

  it('takes as many as it may, also when they come at once', async () => {
    const [a, b, c] = [await player(), await player(), await player()];
    const token = await link(a);
    const rules = { ...RULES, link: { ...RULES.link, most: 1 } };
    const came = await Promise.all([follow(token, b, rules), follow(token, c, rules)]);
    expect(came.filter((one) => one === 'lapsed')).toHaveLength(1);
    expect(came.filter((one) => typeof one === 'object')).toEqual([{ playerId: a }]);
  });

  it('is a yes to an ask that waits, but not to somebody whose friendship was just ended', async () => {
    const [a, b] = [await player(), await player()];
    const token = await link(a);
    const pair = await pairOf(database.db, b, a);
    if (!pair) throw new Error('They are one');
    const { lowId, highId, first: askedBy } = pair;
    await database.db.insert(friends).values({ lowId, highId, askedBy });
    expect(await follow(token, b)).toEqual({ playerId: a });
    await endFriend(database.db, { with: b }, a);
    expect(await follow(token, b)).toBe('lapsed');
    // Whoever ended it may come back to it at once.
    expect(await follow(await link(b), a)).toEqual({ playerId: b });
    await endFriend(database.db, { with: b }, a);
    expect(await follow(await link(b), a)).toEqual({ playerId: b });
  });

  it('is no good while a list is full', async () => {
    const [a, b, c] = [await player(), await player(), await player()];
    const token = await link(a);
    const rules = { ...RULES, most: 1 };
    expect(await follow(token, b, rules)).toEqual({ playerId: a });
    expect(await follow(token, c, rules)).toBe('lapsed');
    expect(await follow(await link(c), b, rules)).toBe('most');
  });
});
