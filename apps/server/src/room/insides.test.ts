import { CUPS, INSIDE_ROOMS, INSIDES, inRoom, onQuay } from '@fishly/content';
import {
  type CupMessage,
  cupAt,
  type DoorMessage,
  insideAt,
  legSeconds,
  ROOM,
  type Threshold,
  thresholdsOf,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Insides and the cups of Coral Steps, through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());
/** Those of one test, who leave after it: an island is soon full. */
const here: Page[] = [];
const join = async (key: string): Promise<Page> => {
  const page = await pages.join(key);
  here.push(page);
  return page;
};
afterEach(async () => {
  for (const page of here.splice(0)) await page.leave();
});

const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
const door = (id: string, side: 'a' | 'b'): Threshold => {
  const found = doors.find((one) => one.door.id === id && one.side === side);
  if (!found) throw new Error(id);
  return found;
};
/** Where one stands who has just come out on this side of a door. */
const standBy = (id: string, side: 'a' | 'b') => door(id, side === 'a' ? 'b' : 'a').to;
const roomOf = (page: Page): string | undefined =>
  insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;

const through = async (page: Page, id: string, side: 'a' | 'b'): Promise<void> => {
  const { x, z } = standBy(id, side);
  page.stand(x, z);
  page.room.send(ROOM.door, { type: 'through', door: id, side });
  const { to } = door(id, side);
  await until(() => page.seat.placed.x === to.x && page.seat.placed.z === to.z, `${id} ${side}`);
};
const refused = async (page: Page, id: string, side: 'a' | 'b') =>
  page.ask<DoorMessage>(ROOM.door, { type: 'through', door: id, side }, 'refused');

const options = (page: Page) =>
  (
    page.seat as unknown as {
      host: {
        options: {
          waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
          held: () => string | undefined;
        };
      };
    }
  ).host.options;

describe('the doors of an inside', () => {
  it('let a player in, through and out again, and put them where the room says', async () => {
    const page = await join('insides-caller');
    await through(page, 'cup-house-door', 'a');
    expect(roomOf(page)).toBe('cup-house');
    await through(page, 'cup-house-door', 'b');
    expect(roomOf(page)).toBeUndefined();
    await through(page, 'wet-way', 'a');
    await through(page, 'scullery-lift', 'a');
    expect(roomOf(page)).toBe('high-shelf');
    await through(page, 'scullery-lift', 'b');
    await through(page, 'scullery-stairs', 'b');
    // From within the back door is never shut, though it is from the house.
    await through(page, 'cup-house-back', 'b');
    expect(roomOf(page)).toBe('cup-house');
    const { x, z } = standBy('cup-house-back', 'a');
    page.stand(x, z);
    expect(await refused(page, 'cup-house-back', 'a')).toMatchObject({ problem: 'shut' });
    page.room.send(ROOM.clock, { quest: 'cups-that-went-under', step: 2 });
    await until(() => [...page.seat.quests.taken].length > 0, 'the quest');
    await through(page, 'cup-house-back', 'a');
  });

  it('open to nobody who is not before them, has a fish on or is trading', async () => {
    const page = await join('far-caller');
    expect(await refused(page, 'cup-house-door', 'a')).toMatchObject({ problem: 'away' });
    const { x, z } = standBy('wet-way', 'a');
    page.stand(x, z);
    const { host } = page.seat as unknown as { host: { stage: string } };
    host.stage = 'fighting';
    expect(await refused(page, 'wet-way', 'a')).toMatchObject({ problem: 'away' });
    host.stage = 'idle';
    await through(page, 'wet-way', 'a');
  });

  it('are the only way: a page that says it walked out is put back', async () => {
    const page = await join('insides-ghost');
    await through(page, 'wet-way', 'a');
    const { x, z } = page.seat.placed;
    page.room.send(ROOM.move, { x: x + 12, z, facing: 0 });
    page.room.send(ROOM.move, { x: 2, z: 12, facing: 0 });
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(roomOf(page)).toBe('scullery');
    expect(Math.hypot(page.seat.placed.x - x, page.seat.placed.z - z)).toBeLessThan(3);
  });
});

describe('a room of an inside', () => {
  it('has its own water to fish, and no trap can lie in it', async () => {
    const page = await join('washer');
    await through(page, 'wet-way', 'a');
    const sink = inRoom('scullery', 0, 0);
    const { waterAt, held } = options(page);
    expect(waterAt(sink.x, sink.z, page.seat.placed)).toMatchObject({
      area: 'scullery',
      habitat: 'sink',
    });
    expect(held()).toBeUndefined();
    const { traps } = page.seat as unknown as {
      traps: { waterFor: (spot: { x: number; z: number }) => unknown };
    };
    expect(traps.waterFor(sink)).toBeUndefined();
    expect(traps.waterFor(onQuay('pier', 0, 26))).toBeDefined();
  });

  it('finds what is hidden in it, and lets people be talked to', async () => {
    const page = await join('looker');
    await through(page, 'studio-door', 'a');
    await through(page, 'picture-crawl', 'a');
    await until(() => page.seat.quests.places.includes('behind-the-picture'), 'the pictures');
    await until(() => page.last(ROOM.quest, 'place') !== undefined, 'the word of them');
    expect(page.last(ROOM.quest, 'place')).toMatchObject({ found: true, coins: 200 });
    const { standsBy } = page.server as unknown as {
      standsBy: (seat: Page['seat'], person: string) => boolean;
    };
    await through(page, 'picture-crawl', 'b');
    await through(page, 'studio-door', 'b');
    await through(page, 'cup-house-door', 'a');
    const { x, z } = inRoom('cup-house', 0.7, -0.4);
    page.stand(x, z);
    expect(standsBy.call(page.server, page.seat, 'clemency')).toBe(true);
  });

  it('sends whoever steps on the soap out to the lagoon, and pays once', async () => {
    const page = await join('slipper');
    await through(page, 'wet-way', 'a');
    const soap = inRoom('scullery', -7.4, 1.4);
    page.stand(soap.x, soap.z);
    await page.ask(ROOM.quest, { type: 'place', place: 'bar-of-soap' }, 'place');
    await until(() => roomOf(page) === undefined, 'the beach');
    expect(page.seat.quests.places).toContain('bar-of-soap');
  });

  it('sets a friend who follows down outside, and never at sea', async () => {
    const page = await join('insides-host');
    await through(page, 'wet-way', 'a');
    const server = page.server as unknown as {
      insides: { outside: (seat: Page['seat']) => { x: number; z: number } | undefined };
      putNear: (seat: Page['seat'], friend: string) => void;
    };
    expect(server.insides.outside(page.seat)).toEqual({ x: 146.2, z: 395 });
    const guest = await join('insides-guest');
    guest.seat.visited.push('coral-steps');
    server.putNear(guest.seat, page.playerId);
    const { x, z } = guest.seat.placed;
    expect(Math.hypot(x - 128, z - 380)).toBeLessThan(60);
  });

  it('gives whoever has lost their footing the floor by a door', async () => {
    const page = await join('faller');
    await through(page, 'wet-way', 'a');
    const middle = inRoom('scullery', 0, -0.9);
    delete page.seat.firm;
    page.stand(middle.x, middle.z - 20);
    page.room.send(ROOM.move, { ...middle, facing: 0 });
    // Out over nothing there is no room either; back in the water of the room there is.
    const wall = inRoom('scullery', 11.2, 0);
    page.stand(wall.x, wall.z);
    page.room.send(ROOM.move, { x: wall.x, z: wall.z, facing: 0 });
    await until(() => roomOf(page) === 'scullery' && page.seat.placed.x !== wall.x, 'a floor');
  });
});

describe('a cup on the stream', () => {
  const [stair] = CUPS.courses;
  if (!stair) throw new Error('No course');
  /** How long ago the room has it that a player set their cup down. */
  const since = (page: Page, seconds: number): void => {
    const { cups } = page.server as unknown as {
      cups: { afloat: Map<string, { at: number }> };
    };
    const cup = cups.afloat.get(page.id);
    if (!cup) throw new Error('No cup');
    cup.at = performance.now() / 1000 - seconds;
  };
  const float = (page: Page, course = 'stair') => {
    page.stand(CUPS.start.x, CUPS.start.z);
    return page.ask<CupMessage>(ROOM.cups, { type: 'float', course }, 'cup', 'refused');
  };

  it('is seen by everybody, one for each player, and only from the spring', async () => {
    const [one, other] = [await join('floater'), await join('watcher')];
    expect(
      await one.ask(ROOM.cups, { type: 'float', course: 'stair' }, 'refused', 'cup'),
    ).toMatchObject({ type: 'refused', problem: 'away' });
    expect(await float(one)).toMatchObject({ type: 'cup', by: one.id });
    await until(() => other.count(ROOM.cups, 'cup') > 0, 'the other to see it');
    expect(await float(one)).toMatchObject({ type: 'refused', problem: 'afloat' });
    expect(await float(other, 'under')).toMatchObject({ type: 'refused', problem: 'shut' });
    const late = await join('late-watcher');
    await until(() => late.count(ROOM.cups, 'cup') > 0, 'whoever comes later to see it');
  });

  it('makes other water of what is round it, wherever it has got to, for anybody', async () => {
    const [one, other] = [await join('chaser'), await join('neighbour')];
    await float(one);
    const second = (legSeconds(CUPS, stair.legs[0] as (typeof stair.legs)[number]) ?? 0) + 20;
    since(one, second);
    const cup = cupAt(CUPS, stair, second);
    if (!cup) throw new Error('Nowhere');
    const from = { x: 134, z: 359 };
    for (const page of [one, other]) {
      expect(options(page).waterAt(cup.x + 0.5, cup.z, from)).toMatchObject({
        area: 'scullery',
        habitat: 'cup-wake',
      });
      expect(options(page).waterAt(cup.x + 0.5, cup.z, from)?.wait).toBeLessThanOrEqual(CUPS.wait);
    }
    expect(options(one).waterAt(cup.x + 3.4, cup.z + 5, from)?.habitat).not.toBe('cup-wake');
  });

  it('counts a fish on each of its waters once, keeps the best, and earns a title', async () => {
    const page = await join('cup-bearer');
    await float(page);
    const { show } = page.server as unknown as { show: (id: string, sight: object) => void };
    let at = 1;
    for (const [index, leg] of stair.legs.entries()) {
      since(page, at + 7);
      const cup = cupAt(CUPS, stair, at + 7);
      if (!cup) throw new Error('Nowhere');
      expect(cup.leg).toBe(index);
      for (let twice = 0; twice < 2; twice++) {
        options(page).waterAt(cup.x, cup.z, { x: 128, z: 355 });
        const { save } = page.server as unknown as { save: (id: string, change: object) => void };
        const fish = {
          fishId: 'rinsefin',
          grams: 90,
          size: 'normal',
          value: 7,
          xp: 9,
          clean: true,
        };
        const water = { area: 'scullery', habitat: 'cup-wake', time: 'day', weather: 'clear' };
        save.call(page.server, page.id, { type: 'catch', fish: { ...fish, isNew: false }, water });
        show.call(page.server, page.id, { type: 'landed', fish: { ...fish, isNew: false } });
      }
      at += legSeconds(CUPS, leg) + leg.leaves;
    }
    await until(() => page.last<{ best: number }>(ROOM.cups, 'best')?.best === 5, 'five waters');
    const { wearTitle } = page.server as unknown as {
      wearTitle: (seat: Page['seat'], title: string) => void;
    };
    wearTitle.call(page.server, page.seat, 'cupbearer');
    expect(page.server.state.players.get(page.id)?.title).toBe('cupbearer');
    since(page, at + 5);
    await until(() => page.count(ROOM.cups, 'over') === 1, 'the end of it');
    await page.leave();
    const again = await join('cup-bearer');
    expect(again.last(ROOM.cups, 'best')).toMatchObject({ best: 5 });
    expect(again.server.state.players.get(again.id)?.title).toBe('cupbearer');
  });
});
