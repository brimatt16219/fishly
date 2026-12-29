import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { SOCIAL } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { MOST_CHARACTERS, PRIVACY } from '@fishly/shared';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { barKeyOf } from './bars.ts';
import { areOneAccount, choose, listCharacters, makeCharacter } from './characters.ts';
import { type Database, type OpenDatabase, openDatabase } from './database.ts';
import { followLink, linkOf, makeLink } from './friendLinks.ts';
import {
  acceptFriend,
  areBlocked,
  askFriend,
  blockedEitherWay,
  listFriends,
  setPrivacy,
  takesAsk,
} from './friends.ts';
import {
  askCharacterToLeave,
  askToLeave,
  deleteAccount,
  deleteCharacter,
  deleteDue,
  takeBack,
} from './leaving.ts';
import { LostSeat } from './moving.ts';
import { heldNow, playerFile } from './ownerViews.ts';
import { PlayerStore } from './PlayerStore.ts';
import { fileInWords, playersFile } from './playersFile.ts';
import { heldBy, standingOf } from './sanctions.ts';
import * as t from './schema.ts';
import { loadSocial } from './social.ts';
import { apartFrom } from './stalls.ts';

const ROD = 'driftwood-rod';
const KEY = barKeyOf('a-test-secret-that-is-long-enough-0123456789');
const RULES = SOCIAL.friends;
let database: OpenDatabase;
let db: Database;
let store: PlayerStore;
beforeAll(async () => {
  database = await openDatabase();
  db = database.db;
  store = new PlayerStore(db);
}, 60_000);
afterAll(() => database.close());

let made = 0;
/** Somebody signed in, with so many characters. The last one made is played. */
async function person(count = 1) {
  const n = ++made;
  const userId = `user-${n}`;
  await db.insert(t.authUser).values({
    id: userId,
    name: 'player',
    email: `p${n}@example.test`,
    emailVerified: true,
  });
  const first = await store.setUp(userId, `P${n}_1`, ROD, KEY);
  if (!first.ok) throw new Error('taken');
  const ids = [first.player.id];
  while (ids.length < count) ids.push(await another(userId, `P${n}_${ids.length + 1}`));
  const [a = '', b = '', c = ''] = ids;
  return { userId, accountId: first.player.accountId, ids, a, b, c, name: `P${n}` };
}
async function another(userId: string, name: string): Promise<string> {
  const more = await makeCharacter(db, userId, name, ROD);
  if (!more.ok) throw new Error(more.problem);
  return more.id;
}
const playing = async (userId: string) => {
  const standing = await store.signedIn(userId);
  return standing.state === 'ready' ? standing.player.id : standing.state;
};
const say = (playerId: string, accountId: string, kind: string, until: Date | null = null) =>
  db
    .insert(t.sanctions)
    .values({ id: randomUUID(), playerId, accountId, kind, why: 'cheating', until });
const later = () => new Date(Date.now() + 24 * 60 * 60_000);
const holds = async (playerId: string) =>
  ((await standingOf(db, [playerId])).get(playerId)?.words ?? [])
    .map(({ word }) => word.kind)
    .sort();
/** As though the day to go had come. */
const isDue = (playerId: string) =>
  db
    .update(t.players)
    .set({ leavesAt: new Date(Date.now() - 1000) })
    .where(eq(t.players.id, playerId));

describe('characters of an account', () => {
  it('are three at the most, also when several are asked for at once', async () => {
    const { userId, accountId } = await person();
    const asked = await Promise.all(
      [1, 2, 3, 4].map((i) => makeCharacter(db, userId, `Crowd_${i}`, ROD)),
    );
    expect(asked.filter(({ ok }) => ok)).toHaveLength(MOST_CHARACTERS - 1);
    expect(asked.filter((one) => !one.ok && one.problem === 'most')).toHaveLength(2);
    expect(await listCharacters(db, accountId, CONTENT.levels)).toHaveLength(MOST_CHARACTERS);
  });

  it('have a name each that nobody else has, and need the age check', async () => {
    const one = await person();
    const two = await person();
    const other = await makeCharacter(db, two.userId, `${one.name}_1`.toLowerCase(), ROD);
    expect(other).toEqual({ ok: false, problem: 'taken' });
    expect(await makeCharacter(db, 'never-set-up', 'Too_Young', ROD)).toMatchObject({
      problem: 'not-set-up',
    });
  });

  it('are one account, each with what it has', async () => {
    const { a, b, userId } = await person(2);
    await store.changeCoins(a, 50, 'test');
    expect([(await store.load(a)).coins, (await store.load(b)).coins]).toEqual([50, 0]);
    expect(await areOneAccount(db, a, b)).toBe(true);
    expect(await areOneAccount(db, a, (await person()).a)).toBe(false);
    expect(await playing(userId)).toBe(b);
    expect(await choose(db, userId, a)).toEqual({ before: b });
    expect(await playing(userId)).toBe(a);
    // Nobody plays somebody else's.
    expect(await choose(db, userId, (await person()).a)).toBeUndefined();
    expect(await playing(userId)).toBe(a);
  });

  it('are played by whoever was seen last, where an account never chose', async () => {
    const { a, b, userId, accountId } = await person(2);
    await db.update(t.accounts).set({ playing: null }).where(eq(t.accounts.id, accountId));
    await db
      .update(t.players)
      .set({ lastSeenAt: new Date(Date.now() - 100_000) })
      .where(eq(t.players.id, b));
    expect(await playing(userId)).toBe(a);
  });
});

describe('one of them at a time', () => {
  it('takes the key off the others, whose pages then write nothing', async () => {
    const { a, b, userId } = await person(2);
    await choose(db, userId, a);
    const old = await store.claim(a, { plays: true });
    await store.changeCoins(old, 5, 'test');
    await choose(db, userId, b);
    // It asks the page that has the other, and takes over from one that never goes.
    const asked: string[][] = [];
    const seat = await store.claim(b, {
      plays: true,
      patience: 150,
      ask: (ids) => asked.push([...ids]),
    });
    expect(asked[0]).toEqual([a]);
    await expect(store.changeCoins(old, 5, 'test')).rejects.toBeInstanceOf(LostSeat);
    await expect(store.setLook(old, CONTENT.looks.starting)).rejects.toBeInstanceOf(LostSeat);
    expect((await store.load(a)).coins).toBe(5);
    await store.changeCoins(seat, 7, 'test');
    // The old page's last word takes nothing from the new one.
    await store.giveUp(old);
    await store.changeCoins(seat, 7, 'test');
    expect((await store.load(b)).coins).toBe(14);
  });

  it('waits for the other to write its last, if it does so in time', async () => {
    const { a, b, userId } = await person(2);
    await choose(db, userId, a);
    const old = await store.claim(a, { plays: true });
    await choose(db, userId, b);
    const next = store.claim(b, { plays: true });
    await store.changeCoins(old, 5, 'test');
    await store.giveUp(old);
    await next;
    expect((await store.load(a)).coins).toBe(5);
  });

  it('is whoever was chosen last, of two pages that chose differently', async () => {
    const { a, b, userId } = await person(2);
    for (let i = 0; i < 6; i++) {
      await Promise.all([choose(db, userId, i % 2 ? a : b), choose(db, userId, i % 2 ? b : a)]);
      const now = await playing(userId);
      const seats = await Promise.allSettled(
        [a, b].map((id) => store.claim(id, { plays: true, patience: 0 })),
      );
      expect(seats.map(({ status }) => status)).toEqual(
        [a, b].map((id) => (id === now ? 'fulfilled' : 'rejected')),
      );
      const rows = await db
        .select()
        .from(t.players)
        .where(eq(t.players.id, now === a ? b : a));
      expect(rows[0]?.seatKey).toBeNull();
    }
  });

  it('leaves the owner’s hold on one that is not played beside the page of another', async () => {
    const { a, b } = await person(2);
    const page = await store.claim(b, { plays: true });
    await store.giveUp(await store.claim(a));
    await store.changeCoins(page, 1, 'test');
  });
});

describe('deleting one character', () => {
  it('waits for its name and its day, can be taken back, and leaves the others and the sign-in', async () => {
    const { a, b, userId, name } = await person(2);
    const other = await person();
    expect(await askCharacterToLeave(db, userId, b, `${name}_1`)).toMatchObject({
      problem: 'typed',
    });
    expect(await askCharacterToLeave(db, other.userId, b, `${name}_2`)).toMatchObject({
      problem: 'gone',
    });
    expect(await askCharacterToLeave(db, userId, b, ` ${name}_2 `)).toMatchObject({ ok: true });
    // Nobody is played instead without being asked, and it cannot be chosen.
    expect(await playing(userId)).toBe('none');
    expect(await choose(db, userId, b)).toBeUndefined();
    expect(await deleteCharacter(db, b)).toBe(false);
    expect(await takeBack(db, other.userId, b)).toBe(false);
    expect(await takeBack(db, userId, b)).toBe(true);
    expect(await playing(userId)).toBe(b);

    await askCharacterToLeave(db, userId, b, `${name}_2`);
    await isDue(b);
    const failed: unknown[] = [];
    expect(await deleteDue(db, KEY, (error) => failed.push(error))).toBe(1);
    expect(failed).toEqual([]);
    expect(await db.$count(t.players, eq(t.players.id, b))).toBe(0);
    expect(await db.$count(t.authUser, eq(t.authUser.id, userId))).toBe(1);
    expect(await playing(userId)).toBe('none');
    await choose(db, userId, a);
    expect(await playing(userId)).toBe(a);
  });

  it('keeps its place until it is gone', async () => {
    const { userId, c, name } = await person(3);
    await askCharacterToLeave(db, userId, c, `${name}_3`);
    expect(await makeCharacter(db, userId, 'No_Room_Yet', ROD)).toMatchObject({ problem: 'most' });
    await isDue(c);
    await deleteCharacter(db, c);
    await another(userId, 'Room_Now');
  });

  it('may leave an account with nobody in it, which keeps its age check, its friends and its mute', async () => {
    const { a, userId, accountId, name } = await person();
    const friend = await person();
    await askFriend(db, a, friend.a, RULES);
    const [ask] = await listFriends(db, friend.a, RULES);
    await acceptFriend(db, ask?.id ?? '', friend.a, RULES);
    await setPrivacy(db, a, { ...PRIVACY, joins: 'nobody' });
    await say(a, accountId, 'mute', later());
    await askCharacterToLeave(db, userId, a, `${name}_1`);
    await isDue(a);
    expect(await deleteCharacter(db, a)).toBe(true);
    expect(await store.signedIn(userId)).toMatchObject({ state: 'none', leavesAt: null });
    expect(await listFriends(db, friend.a, RULES)).toEqual([]);

    const next = await another(userId, 'Begun_Again');
    expect(await holds(next)).toEqual(['mute']);
    expect((await loadSocial(db, next)).privacy.joins).toBe('nobody');
    expect(await listFriends(db, friend.a, RULES)).toMatchObject([
      { playerId: next, name: 'Begun_Again', state: 'friends' },
    ]);
  });

  it('waits while a ban, an open report or a limit of the watch would go with it', async () => {
    const { a, userId, accountId, name } = await person(2);
    await askCharacterToLeave(db, userId, a, `${name}_1`);
    await isDue(a);
    await say(a, accountId, 'ban');
    expect(await deleteCharacter(db, a)).toBe(false);
    await db.delete(t.sanctions).where(eq(t.sanctions.accountId, accountId));
    const [report] = await db
      .insert(t.reports)
      .values({ reportedId: a, reason: 'rude', said: 'x', shown: 'x', context: [] })
      .returning();
    expect(await deleteCharacter(db, a)).toBe(false);
    await db.delete(t.reports).where(eq(t.reports.id, report?.id ?? ''));
    await db.insert(t.watch).values({ playerId: a, state: 'limited', signs: [] });
    expect(await deleteCharacter(db, a)).toBe(false);
    await db.delete(t.watch).where(eq(t.watch.playerId, a));
    expect(await deleteCharacter(db, a)).toBe(true);
  });
});

describe('deleting the whole account', () => {
  it('takes every character, on the name of any, and remembers a ban on any', async () => {
    const { a, b, userId, accountId, name } = await person(2);
    await say(a, accountId, 'ban');
    expect(await askToLeave(db, userId, 'Nobody_Such')).toMatchObject({ problem: 'typed' });
    const asked = await askToLeave(db, userId, `${name}_1`);
    expect(asked).toMatchObject({ ok: true, playerIds: expect.arrayContaining([a, b]) });
    expect((await store.load(b)).hall.open).toBe(false);
    expect(await choose(db, userId, a)).toBeUndefined();
    const before = await db.$count(t.bars);
    expect(await deleteAccount(db, accountId, KEY)).toBe(true);
    expect(await db.$count(t.players, eq(t.players.accountId, accountId))).toBe(0);
    expect(await db.$count(t.bars)).toBe(before + 1);
  });

  it('can be asked for where no character is left', async () => {
    const { a, userId, name } = await person();
    await askCharacterToLeave(db, userId, a, `${name}_1`);
    await isDue(a);
    await deleteCharacter(db, a);
    expect(await askToLeave(db, userId, '')).toMatchObject({ problem: 'typed' });
    expect(await askToLeave(db, userId, 'Delete')).toMatchObject({ ok: true, playerIds: [] });
  });
});

describe('what the owner says', () => {
  it('holds for every character of the account, and one made later', async () => {
    const { a, b, userId, accountId } = await person(2);
    await say(a, accountId, 'mute', later());
    await say(a, accountId, 'boards');
    await say(a, accountId, 'name');
    expect(await holds(b)).toEqual(['boards', 'mute']);
    expect(await holds(a)).toEqual(['boards', 'mute', 'name']);
    expect(await holds(await another(userId, 'Not_Out_Of_It'))).toEqual(['boards', 'mute']);
    await say(a, accountId, 'ban');
    expect(heldBy((await standingOf(db, [b])).get(b)?.words ?? [])?.kind).toBe('ban');
    const file = await playerFile(db, b);
    expect(file?.given).toHaveLength(4);
    expect(file?.others.map(({ playerId }) => playerId)).toContain(a);
    expect((await heldNow(db)).some(({ playerId }) => playerId === a)).toBe(true);
  });

  it('lets nobody who is banned make another character', async () => {
    const { a, userId, accountId } = await person();
    await say(a, accountId, 'suspension', later());
    expect(await makeCharacter(db, userId, 'Fresh_Start', ROD)).toEqual({
      ok: false,
      problem: 'held',
    });
  });

  it('is so for a limit of the watch', async () => {
    const { a, b } = await person(2);
    expect((await loadSocial(db, b)).alsoLimited).toBe(false);
    await db.insert(t.watch).values({ playerId: a, state: 'limited', signs: [] });
    expect((await loadSocial(db, b)).alsoLimited).toBe(true);
    expect((await loadSocial(db, a)).alsoLimited).toBe(false);
  });
});

describe('friends and blocks', () => {
  it('are of the account: one friend, by whichever character is played', async () => {
    const [me, you] = [await person(2), await person(3)];
    expect(await askFriend(db, me.a, you.a, RULES)).toBe('sent');
    // Asked of another of theirs it is the same ask.
    expect(await askFriend(db, me.b, you.c, RULES)).toBe('quiet');
    const [ask] = await listFriends(db, you.b, RULES);
    expect(ask).toMatchObject({ state: 'asked', playerId: me.b });
    expect(await acceptFriend(db, ask?.id ?? '', you.b, RULES)).toEqual({ playerId: me.b });
    const seen = async () => (await listFriends(db, me.a, RULES)).map(({ name }) => name);
    expect(await seen()).toEqual([`${you.name}_3`]);
    await choose(db, you.userId, you.a);
    expect(await seen()).toEqual([`${you.name}_1`]);
    expect((await listFriends(db, me.b, RULES))[0]?.playerIds.sort()).toEqual([...you.ids].sort());
  });

  it('are never between two of one’s own', async () => {
    const { a, b } = await person(2);
    expect(await askFriend(db, a, b, RULES)).toBe('quiet');
    await makeLink(db, a, RULES);
    const token = (await linkOf(db, b, RULES))?.token ?? '';
    expect(await followLink(db, token, b, RULES)).toBe('own');
    await store.block(a, b, randomUUID());
    expect(await db.$count(t.blocks, sql`blocker_id = blocked_id`)).toBe(0);
    expect(await areBlocked(db, a, b)).toBe(false);
    // Nor is one's own stall another's to buy from.
    expect(await apartFrom(db, a)).toEqual(new Set([a, b]));
  });

  it('block whoever it is, with every character', async () => {
    const [me, you] = [await person(2), await person(2)];
    await store.block(me.a, you.a, randomUUID());
    expect(await areBlocked(db, you.b, me.b)).toBe(true);
    expect(await takesAsk(db, { from: you.b, to: me.b, here: true }, RULES)).toBe(false);
    expect(await blockedEitherWay(db, me.b)).toEqual(new Set(you.ids));
    const [block] = (await store.load(me.b)).blocks;
    expect(block?.playerIds.sort()).toEqual([...you.ids].sort());
    await store.unblock(me.b, block?.id ?? '');
    expect(await areBlocked(db, you.a, me.a)).toBe(false);
  });
});

it('are all in the file of whoever plays them, each line with whose it is', async () => {
  const { a, b, userId, name } = await person(2);
  await store.buyItem(a, 'rod', 'quayside-rod', 0);
  await store.buyItem(b, 'boat', 'rowboat', 0);
  const text = fileInWords(await playersFile(db, userId));
  expect(text).toMatch(new RegExp(`character: ${name}_1[^\\n]*Quayside Rod`));
  expect(text).toMatch(new RegExp(`character: ${name}_2[^\\n]*(Rowboat|rowboat)`));
  expect(text.match(/HOW YOU SIGN IN|How you sign in/g)).toHaveLength(1);
});

it('come out of accounts of one player with nothing lost (migration 0048)', async () => {
  const folder = new URL('../../drizzle/', import.meta.url);
  const files = readdirSync(folder)
    .filter((name) => name.endsWith('.sql'))
    .sort();
  const old = new PGlite();
  const run = async (name: string) => {
    for (const part of readFileSync(new URL(name, folder), 'utf8').split(
      '--> statement-breakpoint',
    ))
      await old.exec(part);
  };
  for (const name of files.filter((one) => one < '0048')) await run(name);
  const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
  // Accounts whose order is the other way round than that of their players.
  await old.exec(`
    insert into accounts (id, provider, subject) values
      ('${id(9)}', 'auth', 'u1'), ('${id(8)}', 'auth', 'u2'), ('${id(7)}', 'dev', 'u3');
    insert into players (id, account_id, name, rod_id, coins, privacy, leaves_at) values
      ('${id(1)}', '${id(9)}', 'One', 'r', 11, '{"joins":"nobody"}', null),
      ('${id(2)}', '${id(8)}', 'Two', 'r', 22, '{}', '2027-01-03T00:00:00Z'),
      ('${id(3)}', '${id(7)}', null, 'r', 33, '{}', null);
    insert into friends (low_id, high_id, asked_by, state) values
      ('${id(1)}', '${id(2)}', '${id(1)}', 'friends'), ('${id(2)}', '${id(3)}', '${id(3)}', 'asked');
    insert into blocks (blocker_id, blocked_id) values ('${id(3)}', '${id(1)}');
    insert into friend_links (player_id, token) values ('${id(1)}', 'tok');
    insert into sanctions (id, player_id, kind, why) values ('${id(5)}', '${id(2)}', 'ban', 'cheating');`);
  const [now, ...after] = files.filter((one) => one >= '0048');
  await run(now ?? '');
  const all = async (query: string) => (await old.query(query)).rows;
  expect(
    await all(`select a.playing, a.privacy, a.leaves_at is not null as goes, p.coins::int, p.leaves_at
      from accounts a join players p on p.account_id = a.id order by p.id`),
  ).toEqual([
    { playing: id(1), privacy: { joins: 'nobody' }, goes: false, coins: 11, leaves_at: null },
    { playing: id(2), privacy: {}, goes: true, coins: 22, leaves_at: null },
    { playing: id(3), privacy: {}, goes: false, coins: 33, leaves_at: null },
  ]);
  expect(await all('select low_id, high_id, asked_by, state from friends order by state')).toEqual([
    { low_id: id(7), high_id: id(8), asked_by: id(7), state: 'asked' },
    { low_id: id(8), high_id: id(9), asked_by: id(9), state: 'friends' },
  ]);
  expect(await all('select blocker_id, blocked_id from blocks')).toEqual([
    { blocker_id: id(7), blocked_id: id(9) },
  ]);
  expect(await all('select account_id, token from friend_links')).toEqual([
    { account_id: id(9), token: 'tok' },
  ]);
  expect(await all('select account_id, player_id from sanctions')).toEqual([
    { account_id: id(8), player_id: id(2) },
  ]);
  for (const name of after) await run(name);
  await old.close();
}, 60_000);
