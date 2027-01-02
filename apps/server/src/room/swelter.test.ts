import { placeNamed, SEA, TOWNSFOLK } from '@fishly/content';
import { type QuestRequest, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Swelter through a real room: its rain, its river, and its first errand. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Spot = { x: number; z: number };
const place = placeNamed(SEA, 'swelter');
if (!place) throw new Error('No Swelter');
const on = (x: number, z: number): Spot => ({ x: place.x + x, z: place.z + z });
const water = (page: Page, spot: Spot, from: Spot): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: Spot) => Water | undefined } };
  };
  return host.options.waterAt(spot.x, spot.z, from);
};
const clock = async (page: Page, hour: number, weather = 'clear'): Promise<void> => {
  page.room.send(ROOM.clock, { hour, weather, paused: true });
  const { state } = page.server;
  await until(() => Math.abs(state.hour - hour) < 0.01 && state.weather === weather, `${hour}`);
};

describe('the river of Swelter', () => {
  const [river, bank] = [on(30, 76), on(24, 78)];

  it('is another water while the rain of the clock falls, with that rain lent to it', async () => {
    const [one, other] = [await pages.join('soaked'), await pages.join('dripping')];
    await clock(one, 2);
    expect(water(one, river, bank)).toMatchObject({ area: 'swelter', habitat: 'steeped-river' });
    expect(water(one, river, bank)?.borrowed).toEqual({});
    await clock(one, 3.6);
    for (const page of [one, other]) {
      expect(water(page, river, bank)).toMatchObject({
        habitat: 'risen-river',
        weather: 'clear',
        borrowed: { weather: 'rain' },
      });
    }
    // It has stopped raining, and the river is still up.
    await clock(one, 4.8);
    expect(water(one, river, bank)?.habitat).toBe('risen-river');
    expect(water(one, river, bank)?.borrowed).toEqual({});
    // Off the landing it is shade at every hour.
    expect(water(one, on(-8, 126), on(-8, 121))?.habitat).toBe('pad-shade');
  });

  it('stays up for all of a storm, which is left as it is', async () => {
    const page = await pages.join('stormed');
    for (const hour of [0.5, 2, 6.9, 12]) {
      await clock(page, hour, 'storm');
      expect(water(page, river, bank), `${hour}`).toMatchObject({
        habitat: 'risen-river',
        weather: 'storm',
        borrowed: {},
      });
    }
  });
});

describe('How Was It Up There?', () => {
  it('sends whoever has landed up to the temple, and pays nothing before the river has been fished', async () => {
    // Far enough for Swelter.
    await pages.player('sent-up-there', undefined, { xp: 5_000_000 });
    const page = await pages.join('sent-up-there');
    const quest = 'how-was-it-up-there';
    const ask = (request: QuestRequest, ...types: string[]) =>
      page.ask(ROOM.quest, request, ...types);
    const henna = TOWNSFOLK.people.find(({ id }) => id === 'henna');
    if (!henna) throw new Error('No Henna');
    page.stand(henna.x + 1.2, henna.z + 0.6);
    // It is asked of whoever has set foot here, which the room notes by itself.
    page.room.send(ROOM.move, { x: henna.x + 1.25, z: henna.z + 0.6, facing: 0 });
    await until(() => page.seat.visited.includes('swelter'), 'the landing');
    expect(await ask({ type: 'take', quest }, 'quests', 'refused')).toMatchObject({
      type: 'quests',
    });
    // The room sees them stand before the temple by itself.
    const { x, z } = on(2, -84.6);
    page.stand(x, z);
    await until(() => page.count(ROOM.quest, 'step') > 0, 'the temple');
    // Nothing has been landed in the risen river yet, and a fish of the quiet one does not count.
    page.stand(henna.x + 1.2, henna.z + 0.6);
    expect(await ask({ type: 'tell', quest }, 'refused', 'done')).toMatchObject({
      type: 'refused',
    });
  });
});
