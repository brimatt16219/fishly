import { PLAYTEST } from '@fishly/content';
import { type PlaytestMessage, type Pose, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The rough tests of the tow and of a whirlpool, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

interface Inside {
  fleet: { boats: Map<string, { boat: { id: string }; at: Pose }> };
  state: { boats: Map<string, { x: number; z: number }> };
  playtest?: {
    run?: { fight?: { begun?: number; view(): { lines: { id: string; on: boolean }[] } } };
  };
}
const inside = (page: Page): Inside => page.server as unknown as Inside;
type Heard<T extends PlaytestMessage['type']> = Extract<PlaytestMessage, { type: T }>;

/** The moment on the room's clock, which these pages share. */
const now = (): number => performance.now() / 1000;
const hand = (held = false) => ({ type: 'hand', t: now(), held, backs: 0, idle: 0 });

describe('the rough tests', () => {
  it('lends a boat for the tow, with two that steer themselves, and puts all back at the end', async () => {
    const page = await pages.join('tow-one');
    const before = { ...page.seat.placed };
    page.room.send(ROOM.clock, { tow: true });
    await until(() => page.count(ROOM.playtest, 'tow') === 1, 'the tow');
    expect(page.seat.aboard?.ownerId).toBe(page.id);
    const { fleet } = inside(page);
    expect(fleet.boats.size).toBe(3);
    expect(fleet.boats.get(page.id)?.boat.id).toBe(PLAYTEST.lends);

    page.room.send(ROOM.playtest, hand());
    page.room.send(ROOM.playtest, { type: 'throw' });
    const on = () => page.last<Heard<'lines'>>(ROOM.playtest, 'lines')?.lines ?? [];
    await until(() => on().some((line) => line.id === page.id && line.on), 'a line on it');
    // The others throw theirs once the player has.
    await until(() => on().filter((line) => line.on).length === 3, 'all three');

    page.room.send(ROOM.clock, { tow: false });
    await until(() => page.count(ROOM.playtest, 'over') === 1, 'the end');
    expect(fleet.boats.size).toBe(0);
    expect(inside(page).state.boats.size).toBe(0);
    expect(page.seat.aboard).toBeUndefined();
    expect(page.seat.placed.x).toBeCloseTo(before.x);
    await page.leave();
  }, 20_000);

  it('lets a second player in for a boat that steers itself, and goes on when they leave', async () => {
    const one = await pages.join('tow-two');
    one.room.send(ROOM.clock, { tow: 'haul' });
    await until(() => one.count(ROOM.playtest, 'tow') === 1, 'the tow');
    const two = await pages.join('tow-three');
    two.room.send(ROOM.clock, { tow: 'haul' });
    await until(() => two.count(ROOM.playtest, 'tow') === 1, 'the second player');
    const { fleet } = inside(one);
    expect(two.server).toBe(one.server);
    expect(fleet.boats.size).toBe(3);
    expect(fleet.boats.has(two.id)).toBe(true);
    expect(one.count(ROOM.playtest, 'over')).toBe(0);
    await two.leave();
    await until(() => fleet.boats.size === 2, 'their boat to go');
    expect(inside(one).playtest?.run).toBeDefined();
    await one.leave();
    await until(() => fleet.boats.size === 0, 'everything to go with the last of them');
  }, 20_000);

  it('lets a boat go whose page says nothing, and a sail report never beats the line', async () => {
    const page = await pages.join('tow-four');
    page.room.send(ROOM.clock, { tow: true, boats: 1 });
    await until(() => page.count(ROOM.playtest, 'tow') === 1, 'the tow');
    page.room.send(ROOM.playtest, hand());
    page.room.send(ROOM.playtest, { type: 'throw' });
    const on = () => page.last<Heard<'lines'>>(ROOM.playtest, 'lines')?.lines[0]?.on;
    await until(() => on() === true, 'a line on it');
    await until(() => on() === false, 'the line to come off', 6000);
    const { at } = inside(page).fleet.boats.get(page.id) ?? { at: { x: 0, z: 0 } };
    page.room.send(ROOM.boat, { type: 'sail', x: at.x + 300, z: at.z, facing: 0 });
    await until(() => page.count(ROOM.boat, 'sail') > 0, 'to be put right');
    expect(page.last<{ x: number } & Pose>(ROOM.boat, 'sail')?.x ?? 0).toBeLessThan(at.x + 40);
    await page.leave();
  }, 20_000);

  it('takes a guest aboard a boat that sails into the whirlpool, who may jump off', async () => {
    const page = await pages.join('pool-guest');
    page.room.send(ROOM.clock, { whirlpool: 'fair', guest: true });
    await until(() => page.count(ROOM.playtest, 'pool') === 1, 'the whirlpool');
    expect(page.seat.aboard?.ownerId).toBe('stand-in-1');
    page.room.send(ROOM.playtest, { type: 'jump' });
    await until(() => page.count(ROOM.playtest, 'over') === 1, 'the shore');
    expect(page.seat.aboard).toBeUndefined();
    expect(inside(page).fleet.boats.size).toBe(0);
    await page.leave();
  }, 20_000);

  it('takes a boat that is in the black ring, moves it itself from there, and gives it back', async () => {
    const page = await pages.join('pool-one');
    page.room.send(ROOM.clock, { whirlpool: 'wild' });
    await until(() => page.count(ROOM.playtest, 'pool') === 1, 'the whirlpool');
    const { fleet } = inside(page);
    const afloat = fleet.boats.get(page.id);
    if (!afloat) throw new Error('No boat');
    const start = { ...afloat.at };
    const { x, z } = PLAYTEST.at;
    // As if it had sailed there: the rules of sailing in are tested in `packages/shared`.
    Object.assign(afloat, { at: { x: x + 1, z: z - 5, facing: 0 } });
    page.room.send(ROOM.playtest, hand());
    page.room.send(ROOM.boat, { type: 'sail', x, z: z - 5, facing: 0 });
    await until(() => page.count(ROOM.playtest, 'taken') === 1, 'to be taken');
    // Its own page has no more say in where it goes.
    const answers = page.count(ROOM.boat, 'sail');
    page.room.send(ROOM.boat, { type: 'sail', x, z: z - 40, facing: 0 });
    await until(() => page.count(ROOM.playtest, 'out') === 1, 'to be out again', 12_000);
    expect(page.count(ROOM.boat, 'sail')).toBe(answers + 1);
    expect(Math.hypot(afloat.at.x - start.x, afloat.at.z - start.z)).toBeLessThan(40);
    await page.leave();
  }, 25_000);

  it('is not there on a public server', async () => {
    islandSettings.devTools = false;
    try {
      const page = await pages.join('public').catch(() => undefined);
      // Stand-ins are turned away there, and a room made there has no such test.
      expect(page && inside(page).playtest).toBeUndefined();
    } finally {
      islandSettings.devTools = true;
    }
  });
});
