import { LATE, OLD_PLACES, placeNamed, SEA } from '@fishly/content';
import { type LateMessage, ROOM, throughDoor, tollOf } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { players, quests } from '../db/schema.ts';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Hush, the Moon Basin, the Toll Rock and the Toe, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

const { hush, moon, toll, toe } = LATE;
interface Inside {
  state: { hour: number };
  late: {
    day: number;
    tickled: number;
    setDay(day: number): void;
    turned(before: number, after: number): void;
    isMoonless(): boolean;
  };
}
const inside = (page: Page): Inside => page.server as unknown as Inside;

/** What is in the water at a spot for somebody who stands somewhere near. */
function waterOf(page: Page, at: { x: number; z: number }, from: { x: number; z: number }) {
  const { host } = page.seat as unknown as {
    host: {
      options: {
        waterAt: (x: number, z: number, from: object, power: number) => Water | undefined;
      };
    };
  };
  page.stand(from.x, from.z);
  return host.options.waterAt(at.x, at.z, from, 0.5);
}

describe('the Toll Rock', () => {
  const [red] = toll.doors;
  if (!red) throw new Error('No door');
  const beside = { x: red.x + red.radius + 1, z: red.z };

  it('takes the fish it named once, never a favourite, and lets one door down', async () => {
    const page = await pages.join('toll-ann');
    const asked = tollOf(LATE, inside(page).late.day, red.id) ?? '';
    const plain = page.land({ fishId: asked, grams: 500 });
    const loved = page.land({ fishId: asked, grams: 500 });
    const shiny = page.land({ fishId: asked, grams: 500, shiny: true });
    const other = page.land({ fishId: 'godsash', grams: 500 });
    page.room.send(ROOM.bag, { type: 'favourite', itemId: loved, on: true });
    await until(() => page.seat.bag.fishOf(loved)?.favourite === true, 'a favourite');
    const pay = (fish: string, door = red.id): Promise<LateMessage> =>
      page.ask<LateMessage>(ROOM.late, { type: 'toll', door, fish }, 'door', 'refused');

    expect(waterOf(page, red, beside)?.shut).toBeDefined();
    page.stand(0, 0);
    expect(await pay(plain)).toEqual({ type: 'refused', problem: 'away' });
    page.stand(toll.mouth.x, toll.mouth.z);
    expect(await pay(loved)).toEqual({ type: 'refused', problem: 'fish' });
    expect(await pay(shiny)).toEqual({ type: 'refused', problem: 'fish' });
    expect(await pay(other)).toEqual({ type: 'refused', problem: 'fish' });
    expect(await pay('not-there')).toEqual({ type: 'refused', problem: 'fish' });
    expect(await pay(plain)).toMatchObject({ type: 'door', door: red.id, paid: true });
    expect(page.seat.bag.fishOf(plain)).toBeUndefined();
    expect(page.seat.bag.fishOf(loved)).toBeDefined();
    // The same fish pays for nothing more, nor is a second door let down beside the first.
    page.stand(toll.mouth.x, toll.mouth.z);
    expect(await pay(plain)).toEqual({ type: 'refused', problem: 'open' });
    expect(waterOf(page, red, beside)).toMatchObject({
      area: red.area,
      habitat: red.habitat,
      giants: toll.giants,
    });
    expect(waterOf(page, red, beside)?.shut).toBeUndefined();

    // It is still down for whoever comes back.
    await page.leave();
    const again = await pages.join('toll-ann');
    await until(() => again.count(ROOM.late, 'door') > 0, 'the door on joining');
    expect(waterOf(again, red, beside)?.shut).toBeUndefined();
    expect(again.seat.bag.fishOf(plain)).toBeUndefined();
  }, 30_000);
});

describe('the Moon Basin', () => {
  const at = { x: moon.x, z: moon.z + 4 };
  const from = { x: moon.x, z: moon.z + 8 };

  it('is dry by day, and bare of a moon on one night, when another may be hung in it', async () => {
    const page = await pages.join('moon-ann');
    const { state, late } = inside(page);
    late.setDay(3);
    state.hour = 12;
    expect(waterOf(page, at, from)).toBeUndefined();
    state.hour = 22;
    expect(waterOf(page, at, from)?.habitat).toBe(moon.phases[3]?.habitat);

    const hook = moon.hooks.find(({ phase }) => phase === 4);
    if (!hook) throw new Error('No hook');
    const hang = (phase = 4) =>
      page.ask<LateMessage>(ROOM.late, { type: 'hang', phase }, 'hung', 'refused');
    page.stand(hook.x, hook.z);
    expect(await hang()).toEqual({ type: 'refused', problem: 'moon' });
    late.setDay(8);
    expect(late.isMoonless()).toBe(true);
    expect(await hang(0)).toEqual({ type: 'refused', problem: 'away' });
    page.stand(hook.x, hook.z);
    expect(await hang()).toEqual({ type: 'hung', phase: 4 });
    expect(waterOf(page, at, from)?.habitat).toBe('moon-full');
    // For them alone, and until the next day.
    const other = await pages.join('moon-bob');
    expect(waterOf(other, at, from)?.habitat).toBe('moon-none');
    late.turned(11.9, 12.1);
    expect(late.day).toBe(9);
    expect(waterOf(page, at, from)?.habitat).toBe(moon.phases[1]?.habitat);
  }, 30_000);
});

describe('the rock that fell, which was the Toe once', () => {
  it('is knocked on where one stands before it, rests, and puts whoever did it down by the dock', async () => {
    const page = await pages.join('toe-ann');
    const friend = await pages.join('toe-bob');
    const { late } = inside(page);
    const at = { x: toe.x - 26, z: toe.z };
    const from = { x: toe.x - 32, z: toe.z };
    expect(waterOf(page, at, from)?.habitat).toBe(toe.water);
    const tickle = () => page.ask<LateMessage>(ROOM.late, { type: 'tickle' }, 'stirred', 'refused');
    expect(await tickle()).toEqual({ type: 'refused', problem: 'away' });
    page.stand(toe.sole.x, toe.sole.z);
    expect(await tickle()).toMatchObject({ type: 'stirred', fresh: true, mine: true });
    expect(page.seat.placed).toMatchObject({ x: toe.lands.x, z: toe.lands.z });
    await until(() => friend.count(ROOM.late, 'stirred') > 0, 'the news of it');
    expect(waterOf(friend, at, from)?.habitat).toBe(toe.stirred);
    page.stand(toe.sole.x, toe.sole.z);
    expect(await tickle()).toEqual({ type: 'refused', problem: 'rests' });
    late.tickled -= toe.lasts * 1000;
    expect(waterOf(page, at, from)?.habitat).toBe(toe.water);
  }, 30_000);
});

describe('the doors that stand alone', () => {
  it('lead on from one to the next, and out of all of them in one walk into the cupboard', async () => {
    const page = await pages.join('door-ann');
    const { late } = inside(page);
    const { doors } = LATE;
    const go = (door: string) =>
      page.ask<LateMessage>(ROOM.late, { type: 'through', door }, 'through', 'refused');
    const [first] = doors.all;
    if (!first) throw new Error('No door');
    page.stand(0, 0);
    expect(await go(first.id)).toEqual({ type: 'refused', problem: 'away' });
    expect(await go('no-such-door')).toEqual({ type: 'refused', problem: 'away' });

    let at = first;
    for (let count = 1; count < doors.all.length; count += 1) {
      const next = throughDoor(LATE, late.day, at.id);
      if (!next) throw new Error('No way on');
      page.stand(at.x, at.z);
      expect(await go(at.id)).toEqual({ type: 'through', to: next.id, count });
      expect(page.seat.placed).toMatchObject({ x: next.lands.x, z: next.lands.z });
      at = next;
    }
    page.stand(at.x, at.z);
    expect(await go(at.id)).toEqual({ type: 'through', count: doors.all.length });
    expect(page.seat.placed).toMatchObject({ x: doors.last.x, z: doors.last.z });
    // And the next walk begins at one.
    page.stand(at.x, at.z);
    expect(await go(at.id)).toMatchObject({ count: 1, to: first.id });
  }, 30_000);
});

describe('Hush', () => {
  it('has its other water for whoever has kept still, and gives a bite there longer', async () => {
    const page = await pages.join('hush-ann');
    const at = { x: hush.x - 10, z: hush.z + 10 };
    const from = { x: hush.x - 6, z: hush.z + 6 };
    waterOf(page, at, from);
    page.seat.stillSince = performance.now();
    expect(waterOf(page, at, from)).toMatchObject({ habitat: hush.water, hook: hush.hook });
    page.seat.stillSince = performance.now() - (hush.still + 1) * 1000;
    expect(waterOf(page, at, from)?.habitat).toBe(hush.deep);
  }, 30_000);
});

describe('a save from before the four were one island', () => {
  const island = placeNamed(SEA, 'nodaway');

  it.each(['hush', 'moon-basin', 'toll-rock', 'the-toe'])(
    'puts whoever stood on %s on the jetty of the island that it is part of',
    async (id) => {
      const key = `old-${id}`;
      const player = await pages.player(key, undefined, { visited: [id] });
      const first = await pages.join(key);
      first.stand(5, 5);
      await first.leave();
      const [x, z] = OLD_PLACES[id] ?? [0, 0];
      const { whereabouts } = await pages.store.load(player);
      await pages.database.db
        .update(players)
        .set({ whereabouts: { ...(whereabouts as object), x: x + 3, z: z - 4, ashore: true } })
        .where(eq(players.id, player));
      const { placed, visited } = (await pages.join(key)).seat;
      expect(visited).toContain('nodaway');
      const far = Math.hypot(placed.x - (island?.x ?? 0), placed.z - (island?.z ?? 0));
      expect(far).toBeLessThanOrEqual(island?.radius ?? 0);
    },
    30_000,
  );

  it('goes on with the errand of the Toe where it was, in the crater of the rock', async () => {
    const quest = 'a-quite-ordinary-hill';
    const player = await pages.player('old-errand', undefined, { visited: ['the-toe'] });
    await pages.database.db
      .insert(quests)
      .values({ playerId: player, questId: quest, step: 0, count: 1, found: [] });
    const page = await pages.join('old-errand');
    const { records } = (
      page.seat as unknown as {
        quests: { records: Map<string, { step: number; count: number; done: boolean }> };
      }
    ).quests;
    expect(records.get(quest)).toMatchObject({ step: 0, count: 1, done: false });
    const { quest: tell } = page.server as unknown as {
      quest: (seat: object, event: object) => void;
    };
    const caught = (habitat: string): void =>
      tell.call(page.server, page.seat, {
        type: 'landed',
        fish: { fishId: 'odd-sock', grams: 500 },
        water: { area: 'late-isles', habitat },
      });
    caught(toe.water);
    await until(() => records.get(quest)?.step === 1, 'the second sock');
    caught(toe.stirred);
    await until(() => records.get(quest)?.step === 2, 'the catch after the knock');
  }, 30_000);
});
