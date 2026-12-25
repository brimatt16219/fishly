import { COMFORTS } from '@fishly/content';
import {
  type BoardsMessage,
  type CaughtFish,
  type ComfortMessage,
  newQuest,
  ROOM,
  STAR_RECORD,
  seaGoalOf,
  type WalkMap,
  weekAt,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { dayCatches, seaGoals } from '../db/schema.ts';
import { SeaGoals } from '../db/seaGoals.ts';
import type { Comforts } from './Comforts.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** The comforts, through a real room and a database in memory. */
const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());

type Told<T extends ComfortMessage['type']> = Extract<ComfortMessage, { type: T }>;
const last = <T extends ComfortMessage['type']>(page: Page, type: T) =>
  page.last<Told<T>>(ROOM.comforts, type);
const refused = (page: Page, request: object) => page.ask(ROOM.comforts, request, 'refused');
const comfortsOf = (page: Page): Comforts =>
  (page.server as unknown as { comforts: Comforts }).comforts;
const land = (page: Page, fish: Partial<CaughtFish> = {}): void =>
  comfortsOf(page).landed(page.seat, { ...SPRAT, ...fish });

describe('the star', () => {
  it('comes down on a night of falling stars, for each who gets there, once', async () => {
    const id = await game.player('comfort-star-a', 'StarA');
    const { gift, part } = COMFORTS.star;
    const had = { count: gift.at - 1, found: ['2020-01-01', '3', '0'] };
    await game.store.setQuest(id, { ...newQuest(STAR_RECORD), ...had });
    const page = await game.join('comfort-star-a');
    page.room.send(ROOM.clock, { hour: 12, weather: 'stars', paused: true });
    await until(() => page.server.state.weather === 'stars', 'the weather');
    expect(await refused(page, { type: 'star' })).toMatchObject({ problem: 'gone' });
    page.room.send(ROOM.clock, { hour: 23, weather: 'stars', paused: true });
    await until(() => Boolean(last(page, 'star')?.at), 'a star');
    const at = last(page, 'star')?.at;
    if (!at) throw new Error('No star');
    page.stand(at.x + 30, at.z);
    expect(await refused(page, { type: 'star' })).toMatchObject({ problem: 'away' });
    page.stand(at.x, at.z);
    const piece = await page.ask(ROOM.comforts, { type: 'star' }, 'piece');
    expect(piece).toMatchObject({ part, pieces: gift.at, decor: gift.decor });
    expect(await refused(page, { type: 'star' })).toMatchObject({ problem: 'had' });
    await page.seat.saving;
    const saved = await game.store.load(id);
    expect(saved.stock?.[part]?.count).toBe(1);
    expect(JSON.stringify(saved)).toContain(gift.decor);
    await page.leave();
    // Leaving and coming back gives nobody a second piece.
    const again = await game.join('comfort-star-a');
    again.stand(at.x, at.z);
    const answer = (await refused(again, { type: 'star' })) as Told<'refused'>;
    expect(['had', 'gone']).toContain(answer.problem);
    await again.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);
});

describe('the shores', () => {
  it('hold three a day, each to be had once', async () => {
    const id = await game.player('comfort-shore-a', 'ShoreA', { visited: ['lanternquay'] });
    const page = await game.join('comfort-shore-a');
    await until(() => last(page, 'shore')?.lies.length === 3, 'the finds');
    const [first] = last(page, 'shore')?.lies ?? [];
    const spot = COMFORTS.shore.spots[first?.spot ?? -1];
    const place = islandSettings.content.sea.places.find((one) => one.id === spot?.place);
    if (!first || !spot || !place) throw new Error('No find');
    const pick = { type: 'shore', spot: first.spot };
    page.stand(place.x + spot.x + 20, place.z + spot.z);
    expect(await refused(page, pick)).toMatchObject({ problem: 'away' });
    await page.seat.saving;
    const before = await game.store.load(id);
    page.stand(place.x + spot.x, place.z + spot.z);
    const washed = (await page.ask(ROOM.comforts, pick, 'washed')) as Told<'washed'>;
    expect(washed.coins).toBeGreaterThan(0);
    expect(await refused(page, pick)).toMatchObject({ problem: 'gone' });
    await page.seat.saving;
    expect((await game.store.load(id)).coins - before.coins).toBe(washed.coins);
    await page.leave();
    const again = await game.join('comfort-shore-a');
    await until(() => last(again, 'shore')?.lies.length === 2, 'the two that are left');
    await again.leave();
  }, 60_000);
});

describe('the bucket', () => {
  it('calls a shoal for three small fish of one kind, and then rests', async () => {
    const id = await game.player('comfort-bucket-a', 'BucketA');
    const page = await game.join('comfort-bucket-a');
    const { walk } = page.server as unknown as { walk: WalkMap };
    let at: { x: number; z: number } | undefined;
    // The nearest water that a line from somewhere on the quay gets to.
    for (let i = 0; i < 4000 && !at; i++) {
      const from = { x: 0, z: 10 + Math.floor(i / 200) };
      const [turn, far] = [i * 0.7, 4 + (i % 9)];
      const spot = { x: from.x + Math.sin(turn) * far, z: from.z + Math.cos(turn) * far };
      if (!walk.waterAt(spot.x, spot.z)) continue;
      if (!walk.castReaches(from.x, from.z, spot.x, spot.z)) continue;
      page.stand(from.x, from.z);
      at = spot;
    }
    if (!at) throw new Error('No water by the quay');
    const small = [page.land({ grams: 50 }), page.land({ grams: 40 }), page.land({ grams: 45 })];
    const heavy = page.land({ grams: 9000 });
    await page.seat.saving;
    const throwIn = (fish: string[]) => ({ type: 'bucket', fish, ...at });
    const two = small.slice(0, 2);
    for (const wrong of [two, [...two, heavy], ['no', 'such', 'fish']]) {
      expect(await refused(page, throwIn(wrong))).toMatchObject({ problem: 'fish' });
    }
    const far = { ...throwIn(small), x: at.x + 200 };
    expect(await refused(page, far)).toMatchObject({ problem: 'away' });
    expect(await page.ask(ROOM.comforts, throwIn(small), 'called')).toMatchObject({ own: true });
    expect(page.seat.bag.view().fish.map((fish) => fish.id)).toEqual([heavy]);
    expect([...page.server.state.shoals.keys()].some((key) => key.startsWith('called'))).toBe(true);
    const { bucket } = COMFORTS;
    expect(comfortsOf(page).water(at.x, at.z, 0.6)).toEqual({
      plenty: { fish: SPRAT.fishId, times: bucket.times, lift: bucket.lift },
      wait: 0.6,
    });
    expect(comfortsOf(page).water(at.x + 30, at.z)).toEqual({});
    const more = [page.land(), page.land(), page.land()];
    expect(await refused(page, throwIn(more))).toMatchObject({ problem: 'rests' });
    await page.seat.saving;
    expect((await game.store.load(id)).fish).toHaveLength(4);
    await page.leave();
  }, 60_000);
});

describe('the goal of every sea', () => {
  it('is counted by every server together, and reached once', async () => {
    const { db } = game.database;
    const rules = COMFORTS.everySea;
    const [one, two] = [new SeaGoals(db, rules), new SeaGoals(db, rules)];
    const { needs } = one.row(3);
    one.add(3, needs - 1, true);
    two.add(3, 1, true);
    await one.flush(3);
    expect(one.row(3).reachedAt).toBeUndefined();
    await two.flush(3);
    expect(two.row(3)).toMatchObject({ count: needs, helpers: 2 });
    const { reachedAt } = two.row(3);
    expect(reachedAt).toBeDefined();
    one.add(3, 5, false);
    await one.flush(3);
    expect(one.row(3)).toMatchObject({ count: needs + 5, reachedAt });
    await db.delete(seaGoals);
  });

  it('thanks everybody who helped, once, and then stars fall', async () => {
    const { week } = weekAt(Date.now());
    const id = await game.player('comfort-sea-a', 'SeaA');
    const page = await game.join('comfort-sea-a');
    // A fish that counts whatever this week asks for.
    page.room.send(ROOM.clock, { hour: 23, weather: 'rain', paused: true });
    await until(() => page.server.state.weather === 'rain', 'rain');
    const rare = islandSettings.content.fish.find(({ rarity }) => rarity === 'rare')?.id ?? '';
    land(page, { fishId: rare, clean: true });
    page.room.send(ROOM.clock, { comforts: { everySea: 0 } });
    await until(() => last(page, 'thanks') !== undefined, 'the thanks', 30_000);
    expect(last(page, 'thanks')?.name).toBe(seaGoalOf(COMFORTS.everySea, week).name);
    expect(last(page, 'everySea')?.now).toMatchObject({ helped: true });
    expect(last(page, 'everySea')?.now.good).toBeGreaterThan(0);
    const sky = { weather: 'clear' as const, forecast: [] };
    expect(comfortsOf(page).turned('night', sky, sky).weather).toBe('stars');
    expect(comfortsOf(page).turned('day', sky, sky).weather).toBe('clear');
    await page.seat.saving;
    expect((await game.store.load(id)).stock?.['lamp-glass']?.count).toBe(2);
    await page.leave();
    const again = await game.join('comfort-sea-a');
    land(again, { fishId: rare, clean: true });
    await new Promise((resolve) => setTimeout(resolve, 2500));
    expect(last(again, 'thanks')).toBeUndefined();
    await again.seat.saving;
    expect((await game.store.load(id)).stock?.['lamp-glass']?.count).toBe(2);
    await again.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);
});

describe('a run of clean catches', () => {
  it('goes on until one is not clean, and the best is kept', async () => {
    await game.player('comfort-run-a', 'RunA');
    const page = await game.join('comfort-run-a');
    for (let i = 0; i < 3; i++) land(page, { clean: true });
    land(page, { clean: false, quick: true });
    await until(() => last(page, 'run')?.run === 3, 'three in a row');
    comfortsOf(page).lost(page.seat);
    await until(() => last(page, 'run')?.run === 0, 'the end of it');
    land(page, { clean: true });
    await page.leave();
    const again = await game.join('comfort-run-a');
    await until(() => last(again, 'run') !== undefined, 'the run');
    expect(last(again, 'run')).toMatchObject({ run: 0, best: 3 });
    await again.leave();
  }, 60_000);
});

describe("the day's heaviest", () => {
  it('keeps the heaviest of each, and names no fish the reader has not met', async () => {
    const [a, b] = [
      await game.player('comfort-day-a', 'DayA'),
      await game.player('comfort-day-b', 'DayB'),
    ];
    await game.store.recordCatch(a, SPRAT, crypto.randomUUID());
    const [one, two] = [await game.join('comfort-day-a'), await game.join('comfort-day-b')];
    await game.database.db.delete(dayCatches);
    land(one, { grams: 70 });
    land(one, { grams: 60 });
    land(two, { grams: 9_000, fishId: 'moonbell-opah' });
    await Promise.all([one.seat.saving, two.seat.saving]);
    const mine = eq(dayCatches.playerId, a);
    const rows = await game.database.db.select().from(dayCatches).where(mine);
    expect(rows.map(({ grams }) => grams)).toEqual([70]);
    const board = await one.ask<BoardsMessage>(ROOM.boards, { type: 'day' }, 'board', 'refused');
    if (board.type !== 'board') throw new Error(board.problem);
    expect(board.rows).toEqual([
      { place: 1, name: 'DayB', value: 9_000 },
      { place: 2, name: 'DayA', value: 70, fish: { fishId: SPRAT.fishId }, mine: true },
    ]);
    expect(JSON.stringify(one.heard)).not.toContain(b);
    await Promise.all([one.leave(), two.leave()]);
  }, 60_000);
});
