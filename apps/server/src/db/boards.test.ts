import { randomUUID } from 'node:crypto';
import { BOOK } from '@fishly/content';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type PlayerBoard, readFirst, readNear, standBook, standEverybody } from './boards.ts';
import { type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import { PlayerStore } from './PlayerStore.ts';
import { accounts, bookStandings, players, speciesProgress, watch } from './schema.ts';
import { flip } from './switches.ts';

const REAL = process.env.FISHLY_TEST_DATABASE_URL;
const COUNT = 1_500;
/** A species of this file's own: on GitHub every test file writes to the same real database at once. */
const FISH = 'board-sprat';

describe.each([
  ['built-in', () => openDatabase()],
  ...(REAL ? ([['real', () => openPostgres(REAL)]] as const) : []),
] as const)('the boards, on the %s database', (_kind, open) => {
  let database: OpenDatabase;
  const people = Array.from({ length: COUNT }, (_, i) => ({
    id: randomUUID(),
    // Many of the same weight, so that the time has to part them.
    grams: 100 + ((i * 7919) % 211),
    species: 1 + ((i * 31) % 7),
    catches: 1 + ((i * 101) % 400),
    at: new Date(Date.UTC(2026, 0, 1) + ((i * 6151) % COUNT) * 60_000),
  }));

  beforeAll(async () => {
    database = await open();
    const { db } = database;
    const made = people.map((one) => ({ ...one, account: randomUUID() }));
    for (let from = 0; from < COUNT; from += 250) {
      const some = made.slice(from, from + 250);
      await db
        .insert(accounts)
        .values(some.map(({ account }) => ({ id: account, provider: 'dev', subject: account })));
      await db
        .insert(players)
        .values(
          some.map(({ id, account }) => ({ id, accountId: account, rodId: 'driftwood-rod' })),
        );
      await db.insert(speciesProgress).values(
        some.flatMap(({ id, grams, species, catches, at }) =>
          Array.from({ length: species }, (_, nth) => ({
            playerId: id,
            fishId: nth === 0 ? FISH : `made-up-${nth}`,
            catches,
            heaviestGrams: grams,
            lineGrams: grams,
            lineAt: at,
          })),
        ),
      );
    }
    // One of them is written down already, as by a fish landed just before: the rest still follow.
    await db.transaction((tx) => standBook(tx, BOOK.mastery, people[0]?.id));
    await standEverybody(db, BOOK.mastery);
  }, 60_000);
  afterAll(() => database.close());

  const tiersOf = ({ species, catches }: (typeof people)[number]): number =>
    species * BOOK.mastery.filter((needed) => catches >= needed).length;

  it('are the same as a slow and simple count, for the first, the middle and the last', async () => {
    const { db } = database;
    const stood = new Map(
      (await db.select().from(bookStandings)).map((row) => [row.playerId, row.reachedAt]),
    );
    const slow: [PlayerBoard, typeof people][] = [
      [
        { fishId: FISH },
        [...people].sort((x, y) => y.grams - x.grams || x.at.getTime() - y.at.getTime()),
      ],
      [
        'books',
        [...people].sort(
          (x, y) =>
            y.species - x.species ||
            tiersOf(y) - tiersOf(x) ||
            (stood.get(x.id)?.getTime() ?? 0) - (stood.get(y.id)?.getTime() ?? 0),
        ),
      ],
    ];
    const [heaviest] = slow;
    if (!heaviest) throw new Error('no boards');
    const [board, order] = heaviest;
    expect((await readFirst(db, board)).map(({ playerId }) => playerId)).toEqual(
      order.slice(0, 50).map(({ id }) => id),
    );
    for (const at of [0, 1, 2, 749, COUNT - 2, COUNT - 1]) {
      const near = await readNear(db, board, order[at]?.id ?? '');
      expect(near?.above, `place ${at}`).toBe(at);
      expect(near?.before.map(({ playerId }) => playerId)).toEqual(
        order.slice(Math.max(0, at - 2), at).map(({ id }) => id),
      );
      expect(near?.after.map(({ playerId }) => playerId)).toEqual(
        order.slice(at + 1, at + 3).map(({ id }) => id),
      );
    }
    // Every book was counted at the same moment, so there only the numbers can be compared.
    const [, books] = slow;
    // Players of other test files may stand among them.
    const mine = new Set<string>(people.map(({ id }) => id));
    const rows = (await readFirst(db, 'books')).filter(({ playerId }) => mine.has(playerId));
    expect(rows.length).toBeGreaterThan(20);
    expect(rows.map(({ a, b }) => [a, b])).toEqual(
      books?.[1].slice(0, rows.length).map((one) => [one.species, tiersOf(one)]),
    );
    expect(await readNear(db, board, randomUUID())).toBeUndefined();
  });

  it('leave out whoever is limited, and have them back afterwards', async () => {
    const { db } = database;
    const [first] = await readFirst(db, { fishId: FISH });
    const playerId = first?.playerId ?? '';
    await db.insert(watch).values({ playerId, state: 'limited' });
    // The watch's limits are off to begin with, and then a flag does nothing.
    expect((await readFirst(db, { fishId: FISH }))[0]?.playerId).toBe(playerId);
    await flip(db, 'limits', false);
    const without = await readFirst(db, { fishId: FISH });
    expect(without.some((row) => row.playerId === playerId)).toBe(false);
    expect((await readNear(db, { fishId: FISH }, without[0]?.playerId ?? ''))?.above).toBe(0);
    await db
      .update(watch)
      .set({ until: sql`now() - interval '1 minute'` })
      .where(eq(watch.playerId, playerId));
    expect((await readFirst(db, { fishId: FISH }))[0]?.playerId).toBe(playerId);
  });

  it('count what a trap or a net brings for the book, and never as a heaviest', async () => {
    const { db } = database;
    const store = new PlayerStore(db);
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    const fish = {
      fishId: FISH,
      size: 'normal',
      value: 1,
      xp: 1,
      clean: true,
      isNew: false,
    } as const;
    await store.haul(id, [{ fish: { ...fish, grams: 900_000 }, itemId: randomUUID() }]);
    expect((await readFirst(db, { fishId: FISH })).some((row) => row.playerId === id)).toBe(false);
    expect(await readNear(db, { fishId: FISH }, id)).toBeUndefined();
    const [book] = await db.select().from(bookStandings).where(eq(bookStandings.playerId, id));
    expect(book).toMatchObject({ species: 1 });
  });

  it('count a new species and a new tier as a fish is landed, and nothing for one that was traded', async () => {
    const { db } = database;
    const store = new PlayerStore(db);
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    const land = (grams: number) =>
      store.recordCatch(
        id,
        { fishId: FISH, grams, size: 'normal', value: 1, xp: 1, clean: true, isNew: false },
        randomUUID(),
      );
    const mine = async () =>
      (await db.select().from(bookStandings).where(eq(bookStandings.playerId, id)))[0];
    await land(500);
    expect(await mine()).toMatchObject({ species: 1, tiers: 0 });
    expect((await readFirst(db, { fishId: FISH }))[0]?.playerId).toBe(id);
    const needed = BOOK.mastery[0] ?? 0;
    for (let i = 1; i < needed; i++) await land(100);
    const reached = await mine();
    expect(reached).toMatchObject({ species: 1, tiers: 1 });
    // Counted again with nothing new, the time it was reached stays.
    await db.transaction((tx) => standBook(tx, BOOK.mastery, id));
    expect((await mine())?.reachedAt).toEqual(reached?.reachedAt);
    expect((await readNear(db, { fishId: FISH }, id))?.mine.a).toBe(500);
  });
});
