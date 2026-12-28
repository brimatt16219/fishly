import type { NetworkInterfaceInfo } from 'node:os';
import type { IRoomCache } from '@colyseus/core';
import { PGlite } from '@electric-sql/pglite';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { type OpenDatabase, openPostgres } from '../db/database.ts';
import { serverNotes, serverRooms, servers } from '../db/schema.ts';
import { Allowance } from '../edge/Allowance.ts';
import { type SharedDatabase, shareDatabase } from '../load/sharedDatabase.ts';
import { until } from '../room/testPages.ts';
import { countTogether, marked } from '../social/everywhere.ts';
import { Often } from '../social/Often.ts';
import { isNewer, Social } from '../social/Social.ts';
import { apart, ownAddress, processIn } from './doorway.ts';
import { RoomList } from './RoomList.ts';
import { emptiest, openServers, Roster } from './Roster.ts';
import { SharedPresence } from './SharedPresence.ts';
import { Wire } from './Wire.ts';

describe('which server a player is sent to', () => {
  const one = (id: string, version: string, leaving = false) => ({ id, version, leaving });

  it('is none that is stopping, and none that is about to', () => {
    const ids = (all: ReturnType<typeof one>[]) => openServers(all).map(({ id }) => id);
    expect(ids([one('a', '1'), one('b', '1')])).toEqual(['a', 'b']);
    // A new version is up, and the old one has begun to go.
    expect(ids([one('a', '1', true), one('b', '1'), one('c', '2'), one('d', '2')])).toEqual([
      'c',
      'd',
    ]);
    // Before that both may be used: the new one may yet turn out not to work.
    expect(ids([one('a', '1'), one('c', '2')])).toEqual(['a', 'c']);
    // One of a kind goes and nobody has come for it: the rest carry on.
    expect(ids([one('a', '1', true), one('b', '1')])).toEqual(['b']);
    expect(ids([one('a', '1', true)])).toEqual([]);
  });

  it('is the one where fewest play', () => {
    const load = (id: string, players: number, rooms: number) => ({ id, players, rooms });
    expect(emptiest([load('a', 9, 1), load('b', 3, 2), load('c', 3, 1)])?.id).toBe('c');
    expect(emptiest([load('b', 0, 0), load('a', 0, 0)])?.id).toBe('a');
    expect(emptiest([])).toBeUndefined();
  });
});

describe('the way from one server to another', () => {
  it('knows whom a live connection is for, and nothing else', () => {
    expect(processIn('/pR0-c_1/room1?sessionId=x')).toBe('pR0-c_1');
    for (const url of [
      '/',
      '/matchmake/joinOrCreate/island',
      '/a/b/c',
      '/a.b/c',
      '//evil/x',
      undefined,
    ])
      expect(processIn(url), url).toBeUndefined();
  });

  it('gives an address in the host’s own network', () => {
    const at = (address: string, family: 'IPv4' | 'IPv6', internal = false) =>
      ({ address, family, internal }) as NetworkInterfaceInfo;
    const lo = [at('127.0.0.1', 'IPv4', true), at('::1', 'IPv6', true)];
    const eth = [at('10.1.2.3', 'IPv4'), at('fe80::1', 'IPv6')];
    expect(ownAddress(80, { lo, eth })).toBe('10.1.2.3:80');
    expect(ownAddress(80, { lo, eth, rail: [at('fd12::7', 'IPv6')] })).toBe('[fd12::7]:80');
    expect(apart('[fd12::7]:80')).toEqual({ host: 'fd12::7', port: 80 });
    expect(apart('10.1.2.3:80')).toEqual({ host: '10.1.2.3', port: 80 });
  });

  it('lets exactly one of two pages make way', () => {
    const [x, y, z] = [
      { at: 1, by: 'b' },
      { at: 2, by: 'a' },
      { at: 2, by: 'c' },
    ] as const;
    for (const [p, q] of [
      [x, y],
      [y, z],
      [x, z],
    ] as const)
      expect(isNewer(p, q)).not.toBe(isNewer(q, p));
    expect(isNewer(x, x)).toBe(false);
  });
});

const REAL = process.env.FISHLY_TEST_DATABASE_URL;

describe('over one database', () => {
  let shared: SharedDatabase | undefined;
  /** Two servers' own connections to it. */
  let here: OpenDatabase;
  let there: OpenDatabase;

  beforeAll(async () => {
    if (!REAL) {
      const pg = new PGlite();
      await pg.waitReady;
      shared = await shareDatabase(pg);
    }
    const url = REAL ?? shared?.url ?? '';
    here = await openPostgres(url);
    there = await openPostgres(url);
  }, 60_000);
  beforeEach(async () => {
    for (const table of [servers, serverRooms, serverNotes]) await here.db.delete(table);
  });
  afterAll(async () => {
    await here.close();
    await there.close();
    await shared?.close();
  });

  it('every word arrives once, in order and whole', async () => {
    const got: [string, unknown][] = [];
    const own: unknown[] = [];
    const [a, b] = [
      new Wire(here.db, here.listen, (_topic, told) => own.push(told)),
      new Wire(there.db, there.listen, (topic, told) => got.push([topic, told])),
    ];
    await Promise.all([a.open(), b.open()]);
    // Longer than PostgreSQL takes in one notice, and not in plain letters.
    const long = `${'Łódź 🐟 '.repeat(4000)}end`;
    const words = [
      'same',
      'same',
      long,
      { n: 1, none: null },
      ...Array.from({ length: 300 }, String),
    ];
    for (const word of words) a.say('t', word);
    await until(() => got.length >= words.length, 'every word');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(got).toEqual(words.map((word) => ['t', word]));
    expect(own).toEqual([]);
    await Promise.all([a.close(), b.close()]);
  });

  it('notes are seen by both, lapse, and go only if they still say the same', async () => {
    const [a, b] = [
      new SharedPresence(here.db, here.listen),
      new SharedPresence(there.db, there.listen),
    ];
    const [mine, theirs] = [new Social(a), new Social(b)];
    await mine.here('player', 'room-a');
    expect(await mine.where('player')).toBe('room-a');
    await until(async () => (await theirs.where('player')) === 'room-a', 'the note');
    // They went to the other server, whose note is written before this one lets go.
    await theirs.here('player', 'room-b');
    await until(async () => (await mine.where('player')) === 'room-b', 'the other note');
    await mine.gone('player', 'room-a');
    expect(await theirs.where('player')).toBe('room-b');
    await theirs.gone('player', 'room-b');
    expect(await mine.where('player')).toBeUndefined();

    a.setex('short', 'x', 60);
    await until(() => b.exists('short'), 'it');
    await here.db.update(serverNotes).set({ until: sql`now() - interval '1 second'` });
    expect(await b.get('short')).toBeNull();
    await b.tidy();
    expect(await here.db.$count(serverNotes)).toBe(0);
  });

  it('a note is known to its own server all the while it is being written', async () => {
    // A database that takes a note only when it is let.
    let begun = false;
    let letGo = (): void => {};
    const held = new Promise<void>((resolve) => {
      letGo = resolve;
    });
    const insert = () => ({
      values: () => ({
        onConflictDoUpdate: () => {
          begun = true;
          return held;
        },
      }),
    });
    const slow = new Proxy(here.db, {
      get: (db, name) => (name === 'insert' ? insert : Reflect.get(db, name, db)),
    });
    const a = new SharedPresence(slow, here.listen);
    a.setex('slow', 'x', 60);
    await until(() => begun, 'the write to begin');
    expect(await a.get('slow')).toBe('x');
    expect(await a.exists('slow')).toBe(true);
    const gone = a.del('slow');
    expect(await a.get('slow')).toBeNull();
    letGo();
    await gone;
    expect(await a.exists('slow')).toBe(false);
  });

  it('a count is one count, however many add to it at once', async () => {
    const [a, b] = [
      new SharedPresence(here.db, here.listen),
      new SharedPresence(there.db, there.listen),
    ];
    const got = await Promise.all(
      Array.from({ length: 20 }, (_, i) => (i % 2 ? a : b).hincrbyex('ch', 'x', 1, 60)),
    );
    expect(got.sort((x, y) => x - y)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    // After it has lapsed it begins again, and never falls below nothing.
    await here.db.update(serverNotes).set({ until: sql`now() - interval '1 second'` });
    expect(await a.hincrbyex('ch', 'x', -1, 60)).toBe(0);
    expect(await a.hincrbyex('ch', 'x', 1, 60)).toBe(1);
    await a.hset('h', 'one', '1');
    await b.hset('h', 'two', '2');
    expect(await a.hgetall('h')).toEqual({ one: '1', two: '2' });
    expect(await a.hdel('h', 'one')).toBe(true);
    expect(await b.hlen('h')).toBe(1);
  });

  it('a room is found from both while its server is heard, the oldest first', async () => {
    const load = () => ({ players: 0, rooms: 0, busy: 0 });
    const [a, b] = [new Roster(here.db, load), new Roster(there.db, load)];
    const [mine, theirs] = [new RoomList(here.db, a), new RoomList(there.db, b)];
    await a.join({ id: 'A', address: '127.0.0.1:1', version: '1' });
    await b.join({ id: 'B', address: '127.0.0.1:2', version: '1' });
    const room = (roomId: string, processId: string, age: number): IRoomCache => ({
      ...{ roomId, processId, name: 'island', clients: 0, maxClients: 20 },
      ...{ locked: false, private: false, unlisted: false, createdAt: new Date(Date.now() - age) },
    });
    const [old, young] = [room('old', 'A', 9000), room('young', 'B', 1000)];
    expect(await mine.insert(old)).toBe(true);
    expect(await theirs.insert(young)).toBe(true);
    // The same id twice: the second server is told that it came second.
    expect(await theirs.insert(room('old', 'B', 0))).toBe(false);
    const place = { locked: false, name: 'island', private: false };
    expect((await theirs.findOne(place)).roomId).toBe('old');
    // Players come at the same moment: the last write has them all.
    await Promise.all(Array.from({ length: 5 }, () => mine.update(old, { $inc: { clients: 1 } })));
    expect((await theirs.findOne({ roomId: 'old' })).clients).toBe(5);
    expect(await b.forNextRoom()).toBe('B');
    await mine.update(old, { $set: { locked: true } });
    expect((await theirs.findOne(place)).roomId).toBe('young');
    await mine.update(old, { $set: { locked: false } });

    // A stops: nobody new goes there, and whoever knows its room still finds it.
    await a.leave();
    expect((await theirs.findOne(place)).roomId).toBe('young');
    expect(await theirs.has('old')).toBe(true);
    // B is silent.
    await here.db.update(servers).set({ seenAt: sql`now() - interval '20 seconds'` });
    expect(await mine.findOne({ roomId: 'young' })).toBeUndefined();
    expect(await a.addressOf('B')).toBeUndefined();
    // The others took it for gone. It was only stuck, and puts itself and its rooms back.
    await mine.cleanup('B');
    expect(await here.db.$count(serverRooms)).toBe(1);
    expect(await b.beat()).toBe(true);
    await theirs.renew();
    expect((await mine.findOne({ roomId: 'young' })).roomId).toBe('young');
    await a.gone();
    expect(await here.db.$count(serverRooms)).toBe(1);
    await expect(mine.query({ clients: 3 })).rejects.toThrow();
  });

  it('a limit holds over both, and says nobody’s address', async () => {
    const presence = new SharedPresence(here.db, here.listen);
    const other = new SharedPresence(there.db, there.listen);
    await Promise.all([presence.open(), other.open()]);
    const stop = countTogether(presence, 'here');
    const told: unknown[] = [];
    await other.subscribe('counted', (what) => told.push(what));

    const codes = new Allowance(2, 60_000).shared('test codes');
    const asks = new Often(1, 60_000).shared('test asks');
    expect(codes.take('kit@example.test')).toBe(true);
    // The other server counted one as well.
    other.publish('counted', ['there', 'test codes', marked('kit@example.test'), 0]);
    other.publish('counted', ['there', 'test asks', 'player', 0]);
    await until(() => !asks.allows('player'), 'the ask counted elsewhere');
    expect(codes.take('kit@example.test')).toBe(false);
    expect(codes.take('another@example.test')).toBe(true);
    await until(() => told.length === 4, 'what it told');
    expect(JSON.stringify(told)).not.toContain('example');
    stop();
    await Promise.all([presence.close(), other.close()]);
  });
});
