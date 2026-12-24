import { type PlaceMessage, type PlaceView, ROOM, type Someone } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The four plain tests of places to come, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Heard<T extends PlaceMessage['type']> = Extract<PlaceMessage, { type: T }>;
const viewOf = <T extends PlaceView['test']>(page: Page, _test: T) =>
  page.last<Heard<'view'>>(ROOM.placeTest, 'view')?.view as Extract<PlaceView, { test: T }>;
const people = (page: Page): readonly Someone[] =>
  page.last<Heard<'people'>>(ROOM.placeTest, 'people')?.people ?? [];
const begins = (page: Page, choice: object) => {
  const before = page.count(ROOM.placeTest, 'view');
  page.room.send(ROOM.clock, choice);
  return until(() => page.count(ROOM.placeTest, 'view') > before, 'the test to begin');
};
const tests = (page: Page) =>
  (page.server as unknown as { placeTests?: { runs: Map<string, unknown> } }).placeTests;

describe('the plain tests of places to come', () => {
  it('begin and end, one after another, and leave the player and their bag as they were', async () => {
    const page = await pages.join('boxes-one');
    const before = { ...page.seat.placed };
    const bag = JSON.stringify(page.seat.bag.view());
    for (const choice of [
      ...[{ tray: 'wind' }, { neck: 'walks' }, { isles: 'pull' }, { pane: 8, lamp: true }],
    ]) {
      await begins(page, choice);
      expect(viewOf(page, 'tray').test).toBe(Object.keys(choice)[0]);
      expect(tests(page)?.runs.size).toBe(1);
    }
    page.room.send(ROOM.clock, { boxes: false });
    await until(() => tests(page)?.runs.size === 0, 'the end');
    expect(page.seat.placed).toEqual(before);
    expect(JSON.stringify(page.seat.bag.view())).toBe(bag);
    await page.leave();
  }, 20_000);

  it('let a second player in, in place of the one who stands in, and out again', async () => {
    const one = await pages.join('boxes-two');
    await begins(one, { tray: 'two' });
    expect(viewOf(one, 'tray').hands).toEqual([one.id, 'stand-in']);
    const two = await pages.join('boxes-three');
    expect(two.server).toBe(one.server);
    await begins(two, { tray: 'two' });
    await until(() => viewOf(one, 'tray').hands[1] === two.id, 'the second hand');
    two.room.send(ROOM.placeTest, { type: 'grip', haul: 0, step: 0, held: true, n: 1 });
    await until(() => viewOf(one, 'tray').heard[two.id] === 1, 'what it did');
    expect(viewOf(one, 'tray').grips.at(-1)).toMatchObject({ hand: 1, held: true });
    await two.leave();
    await until(() => viewOf(one, 'tray').hands[1] === 'stand-in', 'somebody in its place');
    await one.leave();
  }, 20_000);

  it('put back whoever says they are where they cannot be', async () => {
    const page = await pages.join('boxes-four');
    await begins(page, { isles: 'tug', alone: true });
    const own = () => people(page).find(({ id }) => id === page.id);
    await until(() => own()?.on === 'near', 'to stand there');
    const { x = 0, z = 0 } = own() ?? {};
    const news = page.count(ROOM.placeTest, 'news');
    page.room.send(ROOM.placeTest, { type: 'at', on: 'far', x: -12, z: 0, facing: 0 });
    await until(() => page.count(ROOM.placeTest, 'news') > news, 'to be put back');
    expect(page.last<Heard<'news'>>(ROOM.placeTest, 'news')?.news).toMatchObject({
      ...{ type: 'put', at: { on: 'near', x, z } },
    });
    // What is no request at all changes nothing.
    page.room.send(ROOM.placeTest, { type: 'at', on: 'far', x: 'here' });
    page.room.send(ROOM.placeTest, 7);
    await page.leave();
  }, 20_000);

  it('cannot be begun beside the older ones, and are not there on a public server', async () => {
    const page = await pages.join('boxes-five');
    page.room.send(ROOM.clock, { tow: true });
    await until(() => page.count(ROOM.playtest, 'tow') === 1, 'the tow');
    page.room.send(ROOM.clock, { neck: 'low' });
    await until(() => page.count(ROOM.placeTest, 'no') === 1, 'a no');
    page.room.send(ROOM.clock, { tow: false });
    await page.leave();
    islandSettings.devTools = false;
    try {
      const guest = await pages.join('public').catch(() => undefined);
      expect(guest && tests(guest)).toBeUndefined();
    } finally {
      islandSettings.devTools = true;
    }
  }, 20_000);
});
