import { randomUUID } from 'node:crypto';
import { LOOKS } from '@fishly/content';
import {
  CLOSE_HELD,
  CLOSE_RELOAD,
  ROOM,
  ROOM_NAME,
  readHeld,
  type WordMessage,
} from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNT_PATH } from '../auth/accountRoutes.ts';
import { audit } from '../db/audit.ts';
import { readFirst } from '../db/boards.ts';
import { accountOf } from '../db/characters.ts';
import {
  accounts,
  guilds,
  items,
  ledger,
  notes,
  ownerLog,
  players,
  reports,
  sanctions,
  stallSales,
  tallies,
  trades,
} from '../db/schema.ts';
import { jokeCalled, switchedOff } from '../db/switches.ts';
import { type Page, until } from '../room/testPages.ts';
import { HEAVY_MINUTES, LOOK_MINUTES, OWNER_PATH } from './ownerRoutes.ts';
import { APPEALS, type Browser, OWNER, TestOwner } from './testOwner.ts';

const desk = new TestOwner();
const { game } = desk;
let owner: Browser;
let made = 0;

beforeAll(async () => {
  await desk.open();
  owner = desk.browser();
  await owner.signIn(OWNER);
}, 30_000);
afterAll(() => desk.close());

type Words = Extract<WordMessage, { type: 'words' }>;
const words = (page: Page) => page.last<Words>(ROOM.word, 'words');

/** Somebody new who plays, under a name of their own. */
async function angler(): Promise<{ page: Page; name: string; key: string; playerId: string }> {
  const name = `Angler${++made}`;
  const key = `owner-test-${made}`;
  await game.player(key, name);
  const page = await game.join(key);
  return { page, name, key, playerId: page.playerId };
}
const db = () => game.database.db;
const give = (
  playerId: string,
  kind: 'warning' | 'mute' | 'boards' | 'suspension' | 'ban',
  more: object = {},
) =>
  owner.do({
    do: 'give',
    playerId,
    kind,
    why: 'rude',
    said: '',
    reports: [],
    ...((kind === 'mute' || kind === 'suspension') && { hours: 24 }),
    ...more,
  });

describe('who the page is for', () => {
  const asked: [string, unknown?][] = [
    [''],
    ['/'],
    ['/code/owner/page.js'],
    ['/ask', { ask: 'inbox' }],
    ['/ask', '{ not json'],
    ['/do', { do: 'close', reports: [randomUUID()] }],
  ];

  it('is not there for anybody else: they get the very answer of an address that does not exist', async () => {
    const stranger = desk.browser();
    const player = desk.browser();
    await player.signIn('somebody@example.test');
    await player.setUp('Some_Body');
    for (const browser of [stranger, player]) {
      for (const [path, body] of asked) {
        const here = await browser.request(`${OWNER_PATH}${path}`, body);
        const nowhere = await browser.request(`/nobody${path}`, body);
        expect(here.status).toBe(404);
        expect(here.text.replace(` ${OWNER_PATH}`, ' /nobody')).toBe(nowhere.text);
        const names = ({ headers }: typeof here) => [...headers.keys()].sort();
        expect(names(here)).toEqual(names(nowhere));
      }
    }
  });

  it('opens for the owner, with its code, kept by nobody and shown in no other page', async () => {
    const page = await owner.request(OWNER_PATH);
    expect(page.status).toBe(200);
    expect(page.headers.get('cache-control')).toBe('no-store');
    expect(page.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    const code = await owner.request(`${OWNER_PATH}/code/owner/page.js`);
    expect(code.headers.get('content-type')).toContain('text/javascript');
    expect((await owner.request(`${OWNER_PATH}/code/../main.js`)).status).toBe(404);
    expect((await owner.request(`${OWNER_PATH}/code/owner/page.ts`)).status).toBe(404);
  });

  it('does not know an owner whose address was never proved', async () => {
    const { authUser } = await import('../db/schema.ts');
    const second = desk.browser();
    await second.signIn('second@example.test');
    expect((await second.request(OWNER_PATH)).status).toBe(200);
    await db()
      .update(authUser)
      .set({ emailVerified: false })
      .where(eq(authUser.email, 'second@example.test'));
    expect((await second.request(OWNER_PATH)).status).toBe(404);
  });

  it('refuses what another site has the browser send, though the owner is signed in', async () => {
    const ask = { ask: 'inbox' };
    const from = (headers: Record<string, string>) =>
      owner.request(`${OWNER_PATH}/ask`, ask, headers).then(({ status }) => status);
    expect(await from({})).toBe(200);
    expect(await from({ 'sec-fetch-site': 'same-origin' })).toBe(200);
    expect(await from({ 'sec-fetch-site': 'cross-site' })).toBe(404);
    expect(await from({ 'sec-fetch-site': 'same-site' })).toBe(404);
    const { cookie } = owner;
    const bare = await fetch(`${game.endpoint}${OWNER_PATH}/ask`, {
      method: 'POST',
      headers: { cookie: cookie(), 'content-type': 'application/json' },
      body: JSON.stringify(ask),
    });
    expect(bare.status).toBe(404);
  });

  it('shows nothing on an old sign-in, and does nothing heavy on one a quarter of an hour old', async () => {
    const { playerId, name, page } = await angler();
    await desk.age(OWNER, LOOK_MINUTES + 1);
    expect(await owner.request(`${OWNER_PATH}/ask`, { ask: 'inbox' })).toMatchObject({
      status: 401,
      data: { problem: 'again' },
    });
    expect(await give(playerId, 'warning')).toBe('again');
    await desk.age(OWNER, HEAVY_MINUTES + 1);
    expect((await owner.ask({ ask: 'find', name })).players).toHaveLength(1);
    expect(await give(playerId, 'warning')).toBe('done');
    expect(await give(playerId, 'suspension')).toBe('again');
    expect(await give(playerId, 'ban', { typed: name })).toBe('again');
    expect(
      await owner.do({
        do: 'gains',
        playerId,
        since: Date.now() - 1000,
        said: '',
        typed: name,
        reports: [],
      }),
    ).toBe('again');
    expect(page.closed).toBeUndefined();
    await owner.signIn(OWNER);
    expect(await give(playerId, 'suspension')).toBe('done');
  });

  it('cannot be turned on an owner, nor takes a request that makes no sense', async () => {
    const mine = desk.browser();
    await mine.signIn(OWNER);
    await mine.setUp('The_Boss');
    const [me] = await db().select().from(players).where(eq(players.name, 'The_Boss'));
    expect(await give(me?.id ?? '', 'warning')).toBe('own');
    expect((await owner.ask({ ask: 'player', id: me?.id ?? '' })).owner).toBe(true);
    const { playerId } = await angler();
    expect(await give(playerId, 'mute', { hours: 0 })).toBe('bad');
    expect(await give(playerId, 'mute', { hours: 24 * 365 })).toBe('bad');
    expect(await give(playerId, 'warning', { why: 'because' })).toBe('bad');
    expect(await give(playerId, 'warning', { said: 'x'.repeat(301) })).toBe('bad');
    expect(await give(randomUUID(), 'warning')).toBe('gone');
    expect(await owner.request(`${OWNER_PATH}/do`, '{ not json')).toMatchObject({ status: 400 });
  });
});

describe('what the owner does, for somebody who is playing', () => {
  it('warns: they read it at once, once, and it stands in their file', async () => {
    const { page, playerId, name } = await angler();
    expect(await give(playerId, 'warning', { said: 'Be kind,\nplease.' })).toBe('done');
    await until(() => (words(page)?.unread.length ?? 0) === 1, 'the warning', 1500);
    const word = words(page)?.unread[0];
    expect(word).toMatchObject({ kind: 'warning', why: 'rude', said: 'Be kind, please.' });
    expect(words(page)).toMatchObject({ name, appeals: APPEALS });
    page.room.send(ROOM.word, { type: 'read', id: word?.id });
    await until(async () => {
      const file = await owner.ask({ ask: 'player', id: playerId });
      return file.given[0]?.readAt !== undefined;
    });
    // It is not shown again to a page that comes back.
    await page.leave();
    const again = await game.join(page.key);
    await until(() => words(again) !== undefined, 'how they stand');
    expect(words(again)?.unread).toEqual([]);
  });

  it('gives the same word once, though it is sent twice', async () => {
    const { playerId } = await angler();
    const id = randomUUID();
    await Promise.all([give(playerId, 'warning', { id }), give(playerId, 'warning', { id })]);
    expect(await db().$count(sanctions, eq(sanctions.playerId, playerId))).toBe(1);
    expect(await db().$count(ownerLog, eq(ownerLog.playerId, playerId))).toBe(1);
  });

  it('nobody can mark the word of another as read', async () => {
    const { playerId } = await angler();
    const { page: other } = await angler();
    const id = randomUUID();
    await give(playerId, 'warning', { id });
    other.room.send(ROOM.word, { type: 'read', id });
    other.room.send(ROOM.word, { type: 'read', id: 'nonsense' });
    await new Promise((resolve) => setTimeout(resolve, 100));
    await other.server.saved();
    const [row] = await db().select().from(sanctions).where(eq(sanctions.id, id));
    expect(row?.readAt).toBeNull();
  });

  it('mutes: chat stops at once, all else goes on, and undoing it lets them speak', async () => {
    const { page, playerId } = await angler();
    const { page: other } = await angler();
    const say = (text: string) =>
      page.ask<{ type: string; problem?: string }>(
        ROOM.chat,
        { type: 'say', text },
        'line',
        'refused',
      );
    expect((await say('good morning')).type).toBe('line');
    const id = randomUUID();
    expect(await give(playerId, 'mute', { id, hours: 2 })).toBe('done');
    await until(() => words(page)?.muted !== undefined, 'the mute', 1500);
    const ends = words(page)?.muted?.until ?? 0;
    expect(Math.abs(ends - Date.now() - 2 * 3600_000)).toBeLessThan(60_000);
    const heard = other.count(ROOM.chat, 'line');
    expect(await say('can you hear me')).toEqual({ type: 'refused', problem: 'muted' });
    expect(other.count(ROOM.chat, 'line')).toBe(heard);
    expect(page.closed).toBeUndefined();
    expect((await owner.ask({ ask: 'inbox' })).held).toContainEqual(
      expect.objectContaining({ playerId, kind: 'mute' }),
    );
    expect(await owner.do({ do: 'lift', id })).toBe('done');
    await until(() => words(page)?.muted === undefined, 'the end of it', 1500);
    expect((await say('hello again')).type).toBe('line');
    expect(await owner.do({ do: 'lift', id })).toBe('gone');
  });

  it('a mute ends by itself', async () => {
    const { page, playerId, key } = await angler();
    await give(playerId, 'mute', { hours: 1 });
    await until(() => words(page)?.muted !== undefined);
    await db()
      .update(sanctions)
      .set({ until: new Date(Date.now() - 1000) })
      .where(eq(sanctions.playerId, playerId));
    await page.leave();
    const again = await game.join(key);
    const said = await again.ask(ROOM.chat, { type: 'say', text: 'back' }, 'line', 'refused');
    expect(said.type).toBe('line');
  });

  it('suspends: the page is told why and closed at once, and no new one gets in until it is undone', async () => {
    const { page, playerId, key, name } = await angler();
    page.land();
    const id = randomUUID();
    expect(await give(playerId, 'suspension', { id, hours: 72 })).toBe('done');
    await until(() => page.closed !== undefined, 'the page to close', 1500);
    expect(page.closed).toBe(CLOSE_HELD);
    expect(page.last(ROOM.word, 'held')).toMatchObject({
      word: { kind: 'suspension', why: 'rude' },
      name,
      appeals: APPEALS,
    });
    const refused = await game.join(key).catch((error: Error & { code?: number }) => error);
    expect(refused).toMatchObject({ code: CLOSE_HELD });
    expect(readHeld((refused as Error).message)).toMatchObject({ word: { id }, name });
    // What they had just landed was still saved.
    expect(await db().$count(items, eq(items.playerId, playerId))).toBe(1);
    expect(await owner.do({ do: 'lift', id })).toBe('done');
    const back = await game.join(key);
    expect(back.playerId).toBe(playerId);
  });

  it('works also where no word of it came, as on another server, within seconds', async () => {
    const { page, playerId } = await angler();
    await db()
      .insert(sanctions)
      .values({
        id: randomUUID(),
        accountId: accountOf(playerId),
        playerId,
        kind: 'ban',
        why: 'cheating',
      });
    await until(() => page.closed === CLOSE_HELD, 'the room to look', 5000);
  });

  it('bans only on the typed name, and turns a signed-in player away before a room', async () => {
    const person = desk.browser();
    await person.signIn('banned@example.test');
    await person.setUp('Ban_Me');
    await person.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting });
    const [player] = await db().select().from(players).where(eq(players.name, 'Ban_Me'));
    const playerId = player?.id ?? '';
    expect(await give(playerId, 'ban')).toBe('typed');
    expect(await give(playerId, 'ban', { typed: 'Ban_You' })).toBe('typed');
    expect(await db().$count(sanctions, eq(sanctions.playerId, playerId))).toBe(0);
    expect(await give(playerId, 'ban', { typed: 'ban_me' })).toBe('done');
    // Booking a place is an ordinary request, with the sign-in's cookie.
    const refused = await person.request(`/matchmake/joinOrCreate/${ROOM_NAME}`, {});
    const { code, error } = refused.data as { code: number; error: string };
    expect(code).toBe(CLOSE_HELD);
    expect(readHeld(error)).toMatchObject({ word: { kind: 'ban' }, name: 'Ban_Me' });
    expect(await person.request(`${ACCOUNT_PATH}/name`, { name: 'New_Name' })).toMatchObject({
      status: 403,
      data: { problem: 'held' },
    });
  });

  it('puts them off the boards and back on', async () => {
    const { page, playerId } = await angler();
    page.land({ fishId: 'kelp-wrasse', grams: 1234 });
    await page.server.saved();
    const standsThere = async () =>
      (await readFirst(db(), { fishId: 'kelp-wrasse' })).some((one) => one.playerId === playerId);
    expect(await standsThere()).toBe(true);
    const id = randomUUID();
    expect(await give(playerId, 'boards', { id })).toBe('done');
    expect(await standsThere()).toBe(false);
    await until(() => words(page)?.unread.some(({ kind }) => kind === 'boards') === true);
    const board = await page.ask<{ type: string; rows?: { mine?: true }[] }>(
      ROOM.boards,
      { type: 'fish', fishId: 'kelp-wrasse' },
      'board',
      'refused',
    );
    expect(board.rows?.some(({ mine }) => mine)).not.toBe(true);
    await owner.do({ do: 'lift', id });
    expect(await standsThere()).toBe(true);
  });

  it('changes a bad name for everybody at once, and undoing it gives the old one back', async () => {
    const { page, playerId, name } = await angler();
    const id = randomUUID();
    expect(await owner.do({ do: 'name', id, playerId, said: '', reports: [] })).toBe('done');
    const shown = () => page.server.state.players.get(page.id)?.name;
    await until(() => shown() !== name, 'the new name', 1500);
    expect(shown()).toMatch(/^Angler_\d+$/);
    await until(() => words(page)?.name === shown(), 'their page to hear it');
    const [row] = await db().select().from(players).where(eq(players.id, playerId));
    // They may choose another at once.
    expect(row?.nameChangedAt).toBeNull();
    // Somebody else has the old one by now: it cannot go back.
    const { playerId: other } = await angler();
    await db().update(players).set({ name }).where(eq(players.id, other));
    expect(await owner.do({ do: 'lift', id })).toBe('taken');
    await db().update(players).set({ name: 'Moved_On' }).where(eq(players.id, other));
    expect(await owner.do({ do: 'lift', id })).toBe('done');
    await until(() => shown() === name, 'the old name');
  });
});

describe('taking gains back', () => {
  /** A cheater with coins and fish from before the day and after it, and a friend they traded with. */
  async function cheater() {
    const { page, playerId, name, key } = await angler();
    const { page: friend, playerId: friendId } = await angler();
    const old = page.land({ fishId: 'dock-sprat', grams: 41 });
    const mine = page.land({ fishId: 'dock-sprat', grams: 42 });
    const given = page.land({ fishId: 'dock-sprat', grams: 43 });
    const got = friend.land({ fishId: 'dock-sprat', grams: 44 });
    await page.server.saved();
    await friend.server.saved();
    const day = 24 * 3600_000;
    const since = Date.now() - day;
    await db()
      .update(items)
      .set({ createdAt: new Date(since - day) })
      .where(eq(items.id, old));
    // As a trade leaves them: each with the other, and a line in the log.
    await db()
      .update(items)
      .set({ playerId: friendId, tradedAt: new Date(), caughtBy: playerId })
      .where(eq(items.id, given));
    await db()
      .update(items)
      .set({ playerId, tradedAt: new Date(), caughtBy: friendId })
      .where(eq(items.id, got));
    const told = (id: string) => ({
      fish: [{ id, fishId: 'dock-sprat', grams: 43, size: 'normal' }],
      things: [],
    });
    await db()
      .insert(trades)
      .values({
        id: randomUUID(),
        aId: playerId,
        bId: friendId,
        gaveA: told(given),
        gaveB: told(got),
        itemIds: [given, got],
        worthA: 2,
        worthB: 2,
      });
    await page.leave();
    await friend.leave();
    const { store } = game;
    await store.changeCoins(playerId, 500, 'sold 9 fish');
    await db()
      .update(ledger)
      .set({ createdAt: new Date(since - day) })
      .where(and(eq(ledger.playerId, playerId), eq(ledger.change, 500)));
    await store.changeCoins(playerId, 300, 'sold 5 fish');
    await store.changeCoins(playerId, 70, 'request of petra');
    await store.changeCoins(playerId, 1000, 'quest owls');
    return { playerId, friendId, name, key, since, old, mine, given, got };
  }
  const has = async (playerId: string) =>
    (await db().select({ id: items.id }).from(items).where(eq(items.playerId, playerId)))
      .map(({ id }) => id)
      .sort();
  const coinsOf = async (playerId: string) =>
    (await db().select().from(players).where(eq(players.id, playerId)))[0]?.coins;

  it('takes what they got since that day and still have, and nothing that is anybody else’s', async () => {
    const { playerId, friendId, name, key, since, old, mine, given, got } = await cheater();
    const page = await game.join(key);
    expect(await owner.ask({ ask: 'gains', id: playerId, since })).toEqual({
      since,
      got: 370,
      coins: 370,
      fish: 1,
    });
    const id = randomUUID();
    const deed = { do: 'gains', id, playerId, since, said: '', reports: [] as string[] } as const;
    expect(await owner.do({ ...deed, typed: 'Nobody' })).toBe('typed');
    expect(page.closed).toBeUndefined();
    expect(await owner.do({ ...deed, typed: name })).toBe('done');
    // Their page went, so that it held nothing that is gone.
    expect(page.closed).toBe(CLOSE_RELOAD);
    expect(await has(playerId)).toEqual([old, got].sort());
    expect(await has(friendId)).toEqual([given]);
    expect(await coinsOf(playerId)).toBe(1500);
    // The same press again changes nothing.
    expect(await owner.do({ ...deed, typed: name })).toBe('done');
    expect(await coinsOf(playerId)).toBe(1500);
    expect(await audit(db())).toEqual([]);
    const back = await game.join(key);
    await until(() => (words(back)?.unread.length ?? 0) === 2, 'both words');
    expect(words(back)?.unread).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'gains', coins: 370, fish: 1 }),
        expect.objectContaining({ kind: 'boards' }),
      ]),
    );
    expect(back.seat.bag.coins).toBe(1500);
    // Undone, the very same fish and coins are theirs again, once.
    expect(await owner.do({ do: 'lift', id })).toBe('done');
    expect(await owner.do({ do: 'lift', id })).toBe('gone');
    expect(await has(playerId)).toEqual([old, mine, got].sort());
    expect(await coinsOf(playerId)).toBe(1870);
    expect(await audit(db())).toEqual([]);
  });

  it('never takes more coins than there are, and never the same twice', async () => {
    const { playerId, name, since } = await cheater();
    await game.store.changeCoins(playerId, -1700, 'bought skiff');
    const deed = {
      do: 'gains',
      playerId,
      since,
      said: '',
      typed: name,
      reports: [] as string[],
    } as const;
    expect(await owner.do(deed)).toBe('done');
    expect(await coinsOf(playerId)).toBe(0);
    await game.store.changeCoins(playerId, 1000, 'quest bowls');
    // Of the 370 since that day 170 were taken: the rest was spent, and is all that is left to take.
    expect(await owner.ask({ ask: 'gains', id: playerId, since })).toMatchObject({
      coins: 200,
      fish: 0,
    });
  });
});

describe('reports', () => {
  it('stand together by player, the most urgent first, with the chat round them and what comes next', async () => {
    await db().delete(reports);
    const { page: rude, playerId: rudeId, name: rudeName } = await angler();
    const { playerId: spamId } = await angler();
    const { page: first, playerId: firstId } = await angler();
    const { playerId: secondId } = await angler();
    rude.room.send(ROOM.chat, { type: 'say', text: 'what a silly hat' });
    await until(() => first.count(ROOM.chat, 'line') > 0);
    const line = first.last<{ line: { id: number } }>(ROOM.chat, 'line')?.line.id;
    first.room.send(ROOM.chat, { type: 'report', lineId: line, reason: 'personal' });
    await until(() => first.count(ROOM.chat, 'reported') === 1);
    await first.server.saved();
    const plain = { said: 'x', shown: 'x', context: [] };
    await game.store.report({ reporterId: firstId, reportedId: spamId, reason: 'spam', ...plain });
    await game.store.report({ reporterId: secondId, reportedId: rudeId, reason: 'rude', ...plain });
    const { cases } = await owner.ask({ ask: 'inbox' });
    expect(cases.map(({ playerId }) => playerId)).toEqual([rudeId, spamId]);
    expect(cases[0]).toMatchObject({
      name: rudeName,
      reporters: 2,
      playing: true,
      next: { kind: 'warning' },
    });
    expect(cases[0]?.reports[0]).toMatchObject({ kind: 'chat', said: 'what a silly hat' });
    expect(cases[0]?.reports[0]?.lines.at(-1)).toMatchObject({ them: true });
    // Nobody's address is among what the page is sent.
    expect(JSON.stringify(cases)).not.toContain('@');
    const ids = cases[0]?.reports.map(({ id }) => id) ?? [];
    await give(rudeId, 'warning', { reports: ids });
    const after = await owner.ask({ ask: 'inbox' });
    expect(after.cases.map(({ playerId }) => playerId)).toEqual([spamId]);
    const file = await owner.ask({ ask: 'player', id: rudeId });
    expect(file.reports.every(({ status }) => status === 'acted')).toBe(true);
    expect(file.next.rules).toEqual({ kind: 'mute', hours: 24 });
    // Put away as nothing, it counts for whoever sent it.
    const [spam] = after.cases;
    const dismissed = spam?.reports.map(({ id }) => id) ?? [];
    expect(await owner.do({ do: 'close', reports: dismissed })).toBe('done');
    expect((await owner.ask({ ask: 'player', id: firstId })).made).toEqual({ all: 2, nothing: 1 });
    expect(await owner.do({ do: 'close', reports: dismissed })).toBe('gone');
  });

  it('a word about one player never closes the reports about another', async () => {
    const { playerId } = await angler();
    const { playerId: otherId } = await angler();
    await game.store.report({
      reporterId: playerId,
      reportedId: otherId,
      reason: 'rude',
      said: 'x',
      shown: 'x',
      context: [],
    });
    const [open] = await db().select().from(reports).where(eq(reports.reportedId, otherId));
    await give(playerId, 'warning', { reports: [open?.id] });
    const [still] = await db()
      .select()
      .from(reports)
      .where(eq(reports.id, open?.id ?? ''));
    expect(still?.status).toBe('open');
  });

  it('a guild gets a plain name', async () => {
    const [guild] = await db()
      .insert(guilds)
      .values({ name: 'Bad Name', nameKey: 'badname', tag: 'BADN', crest: 'round/shell/0/9' })
      .returning();
    expect(await owner.do({ do: 'guild', guildId: guild?.id ?? '', reports: [] })).toBe('done');
    const [now] = await db()
      .select()
      .from(guilds)
      .where(eq(guilds.id, guild?.id ?? ''));
    expect(now?.name).toMatch(/^Guild X[a-z]{4}$/);
    expect(await owner.do({ do: 'guild', guildId: randomUUID(), reports: [] })).toBe('gone');
    await db().delete(guilds);
  });

  it('a person judges what the watch flagged', async () => {
    const { playerId } = await angler();
    expect(await owner.do({ do: 'watch', playerId, state: 'limited' })).toBe('done');
    expect((await owner.ask({ ask: 'inbox' })).flagged).toContainEqual(
      expect.objectContaining({ playerId, state: 'limited' }),
    );
    expect(await owner.do({ do: 'watch', playerId, state: 'cleared' })).toBe('done');
    expect(
      (await owner.ask({ ask: 'inbox' })).flagged.some((one) => one.playerId === playerId),
    ).toBe(false);
  });

  it('shows sales far from what a thing counts as, and two who deal often', async () => {
    const [a, b] = [await angler(), await angler()];
    const sale = (price: number, worth: number) => ({
      id: randomUUID(),
      sellerId: a.playerId,
      buyerId: b.playerId,
      kind: 'bait',
      contentId: 'lugworm',
      count: 1,
      price,
      fee: 1,
      worth,
      paidAt: new Date(),
    });
    await db()
      .insert(stallSales)
      .values([sale(90_000, 3), sale(10, 9000), sale(40, 3), sale(300, 300), sale(4000, 3)]);
    const { odd, pairs, sales } = await owner.ask({ ask: 'sales' });
    expect(sales).toBe(5);
    expect(odd.map(({ why, price }) => [why, price]).sort()).toEqual([
      ['cheap', 10],
      ['dear', 90_000],
    ]);
    expect(odd[0]).toMatchObject({ seller: { name: a.name }, buyer: { playerId: b.playerId } });
    expect(odd[0]?.what).toBe('1 x Lugworm');
    expect(pairs).toMatchObject([{ sales: 5, coins: 94_350, seller: { name: a.name } }]);
  });

  it('calls an hour of a joke, one at a time, and ends it', async () => {
    const none = await owner.ask({ ask: 'joke' });
    expect(none.on).toBeUndefined();
    const [first, second] = none.jokes;
    if (!first || !second) throw new Error('There are no jokes');
    expect(await jokeCalled(db())).toBeUndefined();
    await owner.do({ do: 'joke', joke: first.id });
    expect((await owner.ask({ ask: 'joke' })).on?.id).toBe(first.id);
    const called = await jokeCalled(db());
    expect(called?.id).toBe(first.id);
    // It ends by itself, also if nobody does anything.
    expect(await jokeCalled(db(), (called?.until ?? 0) + 1)).toBeUndefined();
    // It is no switch: nothing of the game is off for it that anybody asks after.
    expect((await switchedOff(db())).has('trading')).toBe(false);
    expect(await owner.do({ do: 'joke', joke: second.id })).toBe('on');
    await owner.do({ do: 'joke', joke: undefined });
    expect(await jokeCalled(db())).toBeUndefined();
    expect(await owner.do({ do: 'joke', joke: undefined })).toBe('gone');
    expect(await owner.do({ do: 'joke', joke: 'coins' })).toBe('bad');
    const { lines } = await owner.ask({ ask: 'record' });
    expect(lines.slice(0, 2).map(({ words: said }) => said)).toEqual([
      `Joke hour, ${first.id}, ended`,
      `Joke hour, ${first.id}, called`,
    ]);
  });

  it('everything done is in the record, with no names or chat in it', async () => {
    const { lines } = await owner.ask({ ask: 'record' });
    expect(lines.length).toBeGreaterThan(10);
    expect(lines.map(({ did }) => did)).toEqual(
      expect.arrayContaining(['give', 'lift', 'gains', 'name', 'close', 'guild', 'watch']),
    );
    const kept = JSON.stringify(await db().select().from(ownerLog));
    expect(kept).not.toContain('silly hat');
    expect(kept).not.toMatch(/Angler\d/);
  });
});

describe('notes from players', () => {
  it('come with the place, the level and the device, and nobody’s name or id', async () => {
    const { page, playerId, name } = await angler();
    const note = { type: 'note', text: ' The bell\n\n\n\nis stuck. ', device: 'phone' };
    expect((await page.ask(ROOM.note, note, 'kept', 'refused')).type).toBe('kept');
    const { notes: all } = await owner.ask({ ask: 'notes', read: false });
    expect(all[0]).toMatchObject({
      text: 'The bell\n\nis stuck.',
      place: 'Lanternquay',
      level: 1,
      device: 'phone',
      read: false,
    });
    const kept = JSON.stringify(await db().select().from(notes));
    expect(kept).not.toContain(playerId);
    expect(kept).not.toContain(name);
    expect(await owner.do({ do: 'noted', noteId: all[0]?.id ?? '', read: true })).toBe('done');
    expect((await owner.ask({ ask: 'notes', read: false })).notes).toEqual([]);
    expect((await owner.ask({ ask: 'notes', read: true })).notes).toHaveLength(1);
  });

  it('stop after a few in an hour, and nonsense is dropped', async () => {
    const { page } = await angler();
    page.room.send(ROOM.note, { type: 'note', text: '   ', device: 'phone' });
    page.room.send(ROOM.note, { type: 'note', text: 'hi', device: 'toaster' });
    page.room.send(ROOM.note, { type: 'note', text: 'x'.repeat(601), device: 'phone' });
    for (let i = 0; i < 6; i++) {
      const sent = await page.ask(
        ROOM.note,
        { type: 'note', text: `Note ${i}`, device: 'computer' },
        'kept',
        'refused',
      );
      expect(sent.type).toBe('kept');
    }
    expect(
      await page.ask(
        ROOM.note,
        { type: 'note', text: 'One more', device: 'computer' },
        'kept',
        'refused',
      ),
    ).toEqual({ type: 'refused', problem: 'many' });
  });
});

describe('the numbers', () => {
  it('count what happened over everybody, and say nothing of who', async () => {
    const { page } = await angler();
    const { islandSettings } = await import('../room/IslandRoom.ts');
    await page.leave();
    await islandSettings.tallies?.flush();
    const rows = await db().select().from(tallies);
    expect(rows.find(({ kind }) => kind === 'visit')).toMatchObject({ about: 'under 5 min' });
    const ids = (await db().select({ id: accounts.id }).from(accounts)).map(({ id }) => id);
    const text = JSON.stringify(rows);
    for (const id of ids) expect(text).not.toContain(id);
    for (const days of [1, 7, 30]) {
      const numbers = await owner.ask({ ask: 'numbers', days });
      expect(numbers.minutes).toHaveLength(days);
      expect(numbers.players.all).toBeGreaterThan(5);
      expect(numbers.levels.reduce((sum, { count }) => sum + count, 0)).toBe(numbers.players.all);
      expect(numbers.earned.find(({ name }) => name === 'Quests')?.count).toBeGreaterThan(0);
      expect(
        numbers.spent.find(({ name }) => name === 'Taken or given back')?.count,
      ).toBeGreaterThan(0);
    }
  });
});
