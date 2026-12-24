import { FROST, SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type FrostMessage, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import type { Reach } from './Reach.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Frostspire Reach through a real room: its ice, its lantern, its slide, its hatch, and the climber who thaws. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Spot = { x: number; z: number };
const { lake, lantern, slide, hatch } = FROST;
const place = SEA.places.find(({ id }) => id === FROST.place);
if (!place) throw new Error('No Reach');
const onIce = { x: lake.x + 6, z: lake.z + 6 };

const reachOf = (page: Page): Reach => (page.server as unknown as { reach: Reach }).reach;
const water = (page: Page, spot: Spot, from: Spot): (Water & { shut?: string }) | undefined => {
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: Spot) => Water | undefined } };
  };
  return host.options.waterAt(spot.x, spot.z, from);
};
const hearing = (page: Page): FrostMessage[] => {
  const heard: FrostMessage[] = [];
  page.room.onMessage(ROOM.frost, (message: FrostMessage) => heard.push(message));
  return heard;
};
const stand = async (page: Page, { x, z }: Spot): Promise<void> => {
  page.room.send(ROOM.clock, { at: { x, z } });
  await until(
    () => Math.hypot(page.seat.placed.x - x, page.seat.placed.z - z) < 0.6,
    'to stand there',
  );
};
const hourIs = async (page: Page, hour: number): Promise<void> => {
  page.room.send(ROOM.clock, { hour, paused: true });
  await until(() => Math.abs(page.server.state.hour - hour) < 0.01, `${hour} o'clock`);
};
const refusal = (heard: readonly FrostMessage[]) => {
  const last = heard.filter(({ type }) => type === 'refused').at(-1);
  return last?.type === 'refused' ? last.problem : undefined;
};

describe('the Rime Lake', () => {
  it('is fished only through a hole, which takes standing still to saw', async () => {
    const page = await pages.join('sawed');
    const heard = hearing(page);
    page.room.send(ROOM.frost, { type: 'saw', facing: 0 });
    await until(() => refusal(heard) === 'away', 'a no from the quay');
    await stand(page, onIce);
    expect(water(page, { x: onIce.x, z: onIce.z + 1.5 }, onIce)?.shut).toBe(FROST.hole.none);
    page.room.send(ROOM.frost, { type: 'saw', facing: 0 });
    await until(() => reachOf(page).state.holes.length === 1, 'a hole', 8000);
    const [hole] = reachOf(page).state.holes;
    if (!hole) return;
    expect(hole).toMatchObject({ left: FROST.hole.fish });
    const found = water(page, hole, onIce);
    expect(found?.shut).toBeUndefined();
    expect(found?.area).toBe(FROST.area);
    // Another beside it would run into it.
    page.room.send(ROOM.frost, { type: 'saw', facing: 0 });
    await until(() => refusal(heard) === 'near', 'a no beside it');
  }, 20_000);

  it('is rubbed clear where somebody walks who has begun to, and seen so by all', async () => {
    const [page, other] = [await pages.join('rubbed'), await pages.join('saw-rubbed')];
    const heard = hearing(other);
    await stand(other, { x: onIce.x - 4, z: onIce.z });
    await stand(page, { x: onIce.x - 2, z: onIce.z - 2 });
    page.room.send(ROOM.frost, { type: 'rub', on: true });
    await until(() => reachOf(page).state.clear.size > 5, 'clear ice');
    await until(
      () => heard.some((message) => message.type === 'ice' && message.clear.length > 0),
      'the other to be told',
    );
  }, 20_000);
});

describe('the lantern', () => {
  it('is filled by fish of the Reach, lit by whoever stands by it, and changes the pool', async () => {
    const page = await pages.join('lit');
    const heard = hearing(page);
    const reach = reachOf(page);
    await stand(page, lantern);
    page.room.send(ROOM.frost, { type: 'light' });
    await until(() => refusal(heard) === 'oil', 'a no for want of oil');
    const { oil } = reach.state;
    reach.landed(page.seat, 'lanternquay', 0);
    expect(reach.state.oil).toBe(oil);
    reach.landed(page.seat, FROST.area, 0);
    expect(reach.state.oil).toBeGreaterThan(oil);
    page.room.send(ROOM.clock, { oil: 1 });
    await until(() => reach.state.oil === 1, 'a full lantern');
    page.room.send(ROOM.frost, { type: 'light' });
    await until(() => heard.some(({ type }) => type === 'lit'), 'the light');
    expect(reach.state.oil).toBe(0);
    const pool = { area: FROST.area, habitat: lantern.pool };
    const now = performance.now() / 1000;
    expect(reach.water(page.seat, pool, { x: 0, z: 0 }, 0, now).habitat).toBe(lantern.becomes);
    expect(reach.wait(FROST.area, now)).toBe(lantern.wait);
    expect(reach.wait('lanternquay', now)).toBeUndefined();
  }, 20_000);
});

describe('what goes by the clock', () => {
  it('leaves something at the foot of the slide, once for each', async () => {
    const page = await pages.join('dug');
    const heard = hearing(page);
    await hourIs(page, 9.9);
    await stand(page, slide.foot);
    page.room.send(ROOM.frost, { type: 'look' });
    await until(() => refusal(heard) === 'none', 'nothing before a slide');
    await hourIs(page, 12.2);
    page.room.send(ROOM.frost, { type: 'look' });
    await until(() => heard.some(({ type }) => type === 'found'), 'a find');
    page.room.send(ROOM.frost, { type: 'look' });
    await until(() => refusal(heard) === 'taken', 'no second');
  }, 20_000);

  it('opens the hatch in the blizzard alone, for coins, once', async () => {
    const page = await pages.join('hatched');
    const heard = hearing(page);
    page.room.send(ROOM.clock, { give: { coins: hatch.price + 50 } });
    await until(() => page.seat.bag.coins >= hatch.price, 'coins');
    const { coins } = page.seat.bag;
    await hourIs(page, 12.5);
    await stand(page, { x: hatch.x, z: hatch.z + 0.8 });
    page.room.send(ROOM.frost, { type: 'hatch' });
    await until(() => refusal(heard) === 'shut', 'a shut hatch');
    await hourIs(page, 14.5);
    page.room.send(ROOM.frost, { type: 'hatch' });
    await until(() => page.seat.bag.coins === coins - hatch.price, 'to pay');
    page.room.send(ROOM.frost, { type: 'hatch' });
    await until(() => refusal(heard) === 'owned', 'not twice');
    expect(page.seat.bag.coins).toBe(coins - hatch.price);
  }, 20_000);
});

describe('the finds of the slide', () => {
  it('name bait and parts that there are', () => {
    for (const { bait, part } of CONTENT.frostOdds.finds) {
      if (bait) expect(CONTENT.baits.some(({ id }) => id === bait.id)).toBe(true);
      if (part) expect(CONTENT.parts.some(({ id }) => id === part)).toBe(true);
    }
  });
});
