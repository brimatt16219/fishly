import { SEA, TOWNSFOLK } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type QuestRequest, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The small places near home, through a real room: what a cast there is told, and what is given. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

/** A spot by a place's own metres. */
const on = (id: string, x: number, z: number) => {
  const place = SEA.places.find((one) => one.id === id);
  if (!place) throw new Error(`No ${id}`);
  return { x: place.x + x, z: place.z + z };
};
const beside = (id: string) => {
  const person = TOWNSFOLK.people.find((one) => one.id === id);
  if (!person) throw new Error(`Nobody called ${id}`);
  const turn = (person.turn * Math.PI) / 180;
  return { x: person.x + Math.sin(turn) * 1.5, z: person.z + Math.cos(turn) * 1.5 };
};
type Spot = { x: number; z: number };
/** What the water there is told to a cast from beside it. */
const water = (page: Page, spot: Spot, from: Spot): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: Spot) => Water | undefined } };
  };
  return host.options.waterAt(spot.x, spot.z, from);
};
const hourIs = async (page: Page, hour: number): Promise<void> => {
  page.room.send(ROOM.clock, { hour, paused: true });
  const { state } = page.server;
  await until(() => Math.abs(state.hour - hour) < 0.01, `${hour} o'clock`);
};

describe('a cast at Drizzle End', () => {
  it('has rain lent to it whatever the weather, and one off home has not', async () => {
    const page = await pages.join('drizzled');
    page.room.send(ROOM.clock, { weather: 'clear' });
    await until(() => page.server.state.weather === 'clear', 'a clear sky');
    const [puddle, bank] = [on('drizzle-end', -1.5, 0), on('drizzle-end', 3, 0)];
    expect(water(page, puddle, bank)).toMatchObject({
      area: 'near-isles',
      habitat: 'drizzle-water',
      weather: 'clear',
      borrowed: { weather: 'rain' },
    });
    expect(water(page, { x: 2, z: 32 }, { x: 2, z: 26 })?.borrowed).toEqual({});
  });
});

describe('Kettle Rock', () => {
  const pool = on('kettle-rock', 1.5, -3.5);
  const ledge = on('kettle-rock', 1.5, 1.8);

  it('has other water in the pool for as long as it boils, for everybody', async () => {
    const [one, other] = [await pages.join('boiled'), await pages.join('steamed')];
    await hourIs(one, 7);
    for (const page of [one, other]) {
      expect(water(page, pool, ledge)).toMatchObject({ area: 'near-isles', habitat: 'kettle' });
    }
    await hourIs(one, 9.2);
    for (const page of [one, other]) expect(water(page, pool, ledge)?.habitat).toBe('rolling-boil');
    await hourIs(one, 9.8);
    expect(water(one, pool, ledge)?.habitat).toBe('kettle');
    // From the rock below nobody throws up over its side.
    expect(water(one, pool, on('kettle-rock', 5.6, 5))).toBeUndefined();
  });

  it('gives the first heat-proof rod for one fish out of the boil, once', async () => {
    const page = await pages.join('smithed');
    const { x, z } = beside('berrin');
    page.stand(x, z);
    const quest = 'out-of-the-boil';
    const ask = (request: QuestRequest, ...types: string[]) =>
      page.ask(ROOM.quest, request, ...types);
    // Not before level 20.
    expect(await ask({ type: 'take', quest }, 'refused', 'quests')).toMatchObject({
      type: 'refused',
    });
    page.room.send(ROOM.clock, { give: { level: 20 } });
    await until(() => page.seat.host.level >= 20, 'level 20');
    await ask({ type: 'take', quest }, 'quests');
    // With nothing to show for it he keeps the rod.
    expect(await ask({ type: 'tell', quest }, 'refused', 'done')).toMatchObject({
      type: 'refused',
      problem: 'fish',
    });
    page.land({ fishId: 'whistlespout', grams: 500 });
    await ask({ type: 'tell', quest }, 'done');
    expect(page.seat.bag.owns('pothook-rod')).toBe(true);
    expect(page.seat.bag.view().fish).toHaveLength(0);
    expect(CONTENT.rods.find(({ id }) => id === 'pothook-rod')?.heatproof).toBe(true);
    expect(await ask({ type: 'take', quest }, 'refused', 'quests')).toMatchObject({
      type: 'refused',
    });
  });
});
