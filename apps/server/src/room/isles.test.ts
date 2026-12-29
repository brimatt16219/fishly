import { onQuay, SEA, TOWNSFOLK } from '@fishly/content';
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
    expect(water(page, onQuay('pier', 0, 26), onQuay('pier', 0, 18.6))?.borrowed).toEqual({});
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

describe('the Snuffed Light', () => {
  const lamp = on('snuffed-light', 0.6, 3.6);
  /** Where the beam lies at 19:00, a quarter of the way round, and where it lay at dusk. */
  const [inBeam, behind] = [on('snuffed-light', 15, 0), on('snuffed-light', 5, 14)];
  const bankOf = (spot: Spot): Spot => {
    const middle = on('snuffed-light', 0, 0);
    return { x: (spot.x + middle.x) / 2, z: (spot.z + middle.z) / 2 };
  };
  const at = (page: Page, spot: Spot) => water(page, spot, bankOf(spot));

  it('is lit by whoever has brought it oil, for everybody, and only in the dark', async () => {
    const [keeper, guest] = [await pages.join('keeper'), await pages.join('guest')];
    const { state } = keeper.server;
    const quest = 'a-can-of-oil';
    const use = (spot: string, ...types: string[]) =>
      keeper.ask(ROOM.quest, { type: 'use', quest, spot }, ...types);
    const { x, z } = beside('morwen');
    keeper.room.send(ROOM.clock, { give: { level: 5 } });
    await hourIs(keeper, 12);
    keeper.stand(x, z);
    await keeper.ask(ROOM.quest, { type: 'take', quest }, 'quests');
    keeper.stand(lamp.x, lamp.z);
    await use('dry-lamp', 'step');
    // Not at noon.
    expect(await use('lit-lamp', 'step', 'refused')).toMatchObject({ problem: 'now' });
    expect(state.beam).toBe(false);
    await hourIs(keeper, 19);
    expect(at(guest, inBeam)).toMatchObject({ habitat: 'lamplit-water', light: false });
    await use('lit-lamp', 'step');
    expect(state.beam).toBe(true);
    for (const page of [keeper, guest]) {
      expect(at(page, inBeam)).toMatchObject({ light: true, wait: CONTENT.isles.beam.wait });
      expect(at(page, behind)).toMatchObject({ light: false });
      expect(at(page, behind)?.wait).toBeUndefined();
    }
    keeper.stand(x, z);
    await keeper.ask(ROOM.quest, { type: 'tell', quest }, 'done');

    // Dawn puts it out. The next evening it waits for somebody who may light it.
    await hourIs(keeper, 6);
    await until(() => !state.beam, 'dawn');
    await hourIs(keeper, 20);
    guest.stand(lamp.x, lamp.z);
    guest.room.send(ROOM.isle, { type: 'light' });
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(state.beam).toBe(false);
    keeper.stand(lamp.x, lamp.z);
    keeper.room.send(ROOM.isle, { type: 'light' });
    await until(() => state.beam, 'the lamp');
  }, 20_000);
});

describe('the Open Palm', () => {
  it('has other water in its hollow once it has closed, and keeps whoever sits in it', async () => {
    const page = await pages.join('palmed');
    const [hollow, seat] = [on('open-palm', -0.5, -0.5), on('open-palm', -5.2, 2.2)];
    page.stand(seat.x, seat.z);
    await hourIs(page, 17);
    expect(water(page, hollow, seat)).toMatchObject({ area: 'near-isles', habitat: 'hollow' });
    await hourIs(page, 21);
    expect(water(page, hollow, seat)?.habitat).toBe('closed-hand');
    page.room.send(ROOM.move, { ...seat, facing: 1 });
    await until(() => page.seat.placed.facing === 1, 'a step');
    expect(page.seat.placed).toMatchObject(seat);
  });
});
