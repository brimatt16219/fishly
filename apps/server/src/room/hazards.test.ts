import '../../../../packages/shared/src/proving.ts';

import { BOATS, HAZARDS, LEVELS, QUESTS, SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { ROOM, readAiling, type ServerMessage, xpToReach } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Cold, storm and depth through a real room, on the proving ground, with seconds that go by faster. */
const HOLDS_OUT = 1.5;
const ground = SEA.places.find(({ id }) => id === 'proving-ground');
if (!ground) throw new Error('No proving ground');
/** A cold room far off the chart, that belongs to the proving ground. */
const ROOM_AT = { x: 40, z: 9000 };
const pages = new TestPages();
beforeAll(async () => {
  islandSettings.content = {
    ...CONTENT,
    hazards: {
      ...HAZARDS,
      holdsOut: HOLDS_OUT,
      passes: 0.5,
      zones: [
        ...HAZARDS.zones,
        {
          place: 'proving-ground',
          kind: 'cold',
          grade: 1,
          under: { x: ground.x, z: ground.z },
          outline: [
            [ROOM_AT.x - 5, ROOM_AT.z - 5],
            [ROOM_AT.x + 5, ROOM_AT.z - 5],
            [ROOM_AT.x + 5, ROOM_AT.z + 5],
            [ROOM_AT.x - 5, ROOM_AT.z + 5],
          ],
        },
      ],
    },
  };
  await pages.open();
}, 30_000);
afterAll(async () => {
  await pages.close();
  islandSettings.content = CONTENT;
});

const at = (x: number, z: number) => ({ x: ground.x + x, z: ground.z + z });
const WARM = at(-30, 40);
const COLD = at(-60, 40);
const COLDER = at(-60, -40);
const STALL = at(12, 85.4);

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const shown = (page: Page) => {
  const player = page.server.state.players.get(page.id);
  return { suit: player?.suit, ails: readAiling(player?.ails ?? 0) };
};
/** Whether they lie by the proving ground's shrine. */
const isAtShrine = (page: Page): boolean => {
  const { x, z } = page.seat.placed;
  return HAZARDS.wakes.some((spot) => Math.hypot(spot.x - x, spot.z - z) < 0.1);
};
const stand = (page: Page, { x, z }: { x: number; z: number }): void => page.stand(x, z);
/** Coins in the bag and in the save alike. */
const priceOf = (id: string): number =>
  HAZARDS.gear.find((piece) => piece.id === id)?.price ?? Number.NaN;
const rich = async (page: Page, coins = 1_000_000): Promise<void> => {
  await pages.store.pay(page.playerId, { coins, xp: 0 }, 'test');
  page.seat.bag.paid({ coins });
};

describe('somebody without the gear', () => {
  it('is told of it at the line, shown shivering, and may turn back', async () => {
    const page = await pages.join('cold-one');
    stand(page, WARM);
    await pause(400);
    expect(shown(page)).toEqual({ suit: '', ails: undefined });
    expect(page.count(ROOM.hazard, 'line')).toBe(0);
    stand(page, COLD);
    await until(() => page.count(ROOM.hazard, 'line') === 1, 'the word at the line');
    expect(page.last(ROOM.hazard, 'line')).toMatchObject({ kind: 'cold', grade: 1 });
    await until(() => shown(page).ails?.step === 2, 'the second step');
    stand(page, WARM);
    await until(() => shown(page).ails === undefined, 'it to pass');
    expect(page.count(ROOM.hazard, 'out')).toBe(0);
    // Told once, not at every step over the line.
    stand(page, COLD);
    await pause(400);
    expect(page.count(ROOM.hazard, 'line')).toBe(1);
  });

  it('is knocked out in the end, and wakes at the shrine with everything they had', async () => {
    const page = await pages.join('cold-two');
    await rich(page);
    const { coins } = page.seat.bag;
    page.land();
    stand(page, COLD);
    await until(() => page.count(ROOM.hazard, 'out') === 1, 'the end of it');
    expect(isAtShrine(page)).toBe(true);
    expect(page.last(ROOM.move, '') ?? page.heard[ROOM.move]?.at(-1)).toMatchObject({
      x: page.seat.placed.x,
    });
    expect(shown(page).ails).toBeUndefined();
    expect(page.seat.bag.coins).toBe(coins);
    expect(page.seat.bag.view().fish).toHaveLength(1);
  });

  it('cannot cast there', async () => {
    const page = await pages.join('cold-three');
    stand(page, COLD);
    const cast = { type: 'cast', ...COLD, facing: 0, power: 0.5 };
    const answer = await page.ask<ServerMessage>(ROOM.fishing, cast, 'fishing', 'refused');
    expect(answer).toEqual({ type: 'refused', reason: HAZARDS.kinds.cold.noCast });
  });

  it('wakes by the shrine of the place that a room is under, however far off its floor lies', async () => {
    const page = await pages.join('cold-room');
    stand(page, ROOM_AT);
    await until(() => page.count(ROOM.hazard, 'out') === 1, 'the end of it');
    expect(isAtShrine(page)).toBe(true);
    const by = at(-14, 87);
    expect(Math.hypot(page.seat.placed.x - by.x, page.seat.placed.z - by.z)).toBeLessThan(5);
  });

  it('wakes beside others who were knocked out with them, not in them', async () => {
    const two = await Promise.all([pages.join('cold-four'), pages.join('cold-five')]);
    for (const page of two) stand(page, COLD);
    await until(() => two.every((page) => page.count(ROOM.hazard, 'out') === 1), 'both');
    const [a, b] = two.map((page) => page.seat.placed);
    expect(Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.z ?? 0) - (b?.z ?? 0))).toBeGreaterThan(0.8);
  });

  it('is no better off for dropping out, and hears of it when they are back', async () => {
    const page = await pages.join('cold-six');
    stand(page, COLD);
    const { seat } = page;
    seat.held = {} as NonNullable<typeof seat.held>;
    await until(() => isAtShrine(page), 'the shrine');
    expect(page.count(ROOM.hazard, 'out')).toBe(0);
    delete seat.held;
    const { hazards } = page.server as unknown as {
      hazards: { returned: (one: typeof seat) => void };
    };
    hazards.returned(seat);
    await until(() => page.count(ROOM.hazard, 'out') === 1, 'the word of it');
  });
});

describe('gear', () => {
  it('is bought at its stall for coins, once, and then the hazard is not there', async () => {
    const page = await pages.join('gear-one');
    const buy = { type: 'buy', gear: 'felted-coat' };
    stand(page, WARM);
    expect(await page.ask(ROOM.hazard, buy, 'refused')).toMatchObject({ problem: 'away' });
    stand(page, STALL);
    expect(await page.ask(ROOM.hazard, buy, 'refused')).toMatchObject({ problem: 'coins' });
    await rich(page);
    const { coins } = page.seat.bag;
    await page.ask(ROOM.hazard, buy, 'bought');
    expect(page.seat.bag.coins).toBe(coins - priceOf('felted-coat'));
    expect(await page.ask(ROOM.hazard, buy, 'refused')).toMatchObject({ problem: 'owned' });
    expect(page.seat.bag.view().keys).toContain('felted-coat');

    stand(page, COLD);
    await until(() => shown(page).suit === 'felted-coat', 'the coat to be on');
    await pause(HOLDS_OUT * 1000 + 600);
    expect(shown(page)).toEqual({ suit: 'felted-coat', ails: undefined });
    expect(page.count(ROOM.hazard, 'out')).toBe(0);
    // Not as far as the next grade, where it is worn and does not do.
    stand(page, COLDER);
    await until(() => page.count(ROOM.hazard, 'line') === 1, 'the next line');
    expect(page.last(ROOM.hazard, 'line')).toMatchObject({ kind: 'cold', grade: 2 });
    stand(page, WARM);
    await until(() => shown(page).suit === '', 'the coat to be off again');
  });

  it('is kept, and may be worn everywhere by whoever owns it', async () => {
    const page = await pages.join('gear-two');
    stand(page, STALL);
    await rich(page);
    expect(
      await page.ask(ROOM.hazard, { type: 'wear', gear: 'oilskins' }, 'refused'),
    ).toMatchObject({ problem: 'unknown' });
    await page.ask(ROOM.hazard, { type: 'buy', gear: 'oilskins' }, 'bought');
    page.room.send(ROOM.hazard, { type: 'wear', gear: 'oilskins' });
    stand(page, WARM);
    await until(() => shown(page).suit === 'oilskins', 'the oilskins');
    page.room.send(ROOM.hazard, { type: 'wear', gear: null });
    await until(() => shown(page).suit === '', 'them off');
    await page.seat.saving;
    const saved = await pages.store.load(page.playerId);
    expect(saved?.keys).toContain('oilskins');
    expect(saved?.coins).toBe(1_000_000 - priceOf('oilskins'));
  });
});

describe('the other way to gear', () => {
  it('is the workbench, out of parts and a few coins', async () => {
    const page = await pages.join('gear-way-one');
    await rich(page, 5_000);
    const parts = { 'tuft-of-down': 40, 'tarred-twine': 6 };
    const { pouch } = page.seat.bag;
    const stock = pouch.add(parts);
    await pages.store.pay(page.playerId, { coins: 0, xp: xpToReach(20, LEVELS), stock }, 'test');
    page.seat.host.gainXp(xpToReach(20, LEVELS));
    const [bench] = CONTENT.bench.benches;
    if (!bench) throw new Error('No bench');
    stand(page, bench);
    const made = await page.ask(
      ROOM.bench,
      { type: 'make', recipeId: 'felted-coat', times: 1 },
      'made',
      'refused',
    );
    expect(made).toMatchObject({ type: 'made', recipeId: 'felted-coat' });
    expect(page.seat.bag.ownsMade('key', 'felted-coat')).toBe(true);
    await page.seat.saving;
    expect((await pages.store.load(page.playerId)).keys).toContain('felted-coat');
  });

  it('is a quest, which gives it once and for good', async () => {
    const page = await pages.join('gear-way-two');
    const quest = QUESTS[0];
    if (!quest) throw new Error('No quest');
    const { keepQuest } = page.server as unknown as {
      keepQuest: (seat: Page['seat'], moved: object) => void;
    };
    keepQuest.call(page.server, page.seat, {
      quest: { ...quest, prize: { ...quest.prize, gear: 'down-suit' } },
      record: { quest: quest.id, step: quest.steps.length, count: 0, found: [], done: true },
      stepped: true,
    });
    expect(page.seat.bag.view().keys).toContain('down-suit');
    await until(
      () => JSON.stringify(page.heard[ROOM.bag] ?? []).includes('"kind":"key"'),
      'the word of it',
    );
    await page.seat.saving;
    expect((await pages.store.load(page.playerId)).keys).toEqual(['down-suit']);
  });
});

describe('a guest carried in on a deck', () => {
  it('is sheltered by it, and has their seconds once they step off', async () => {
    const [host, guest] = await Promise.all([pages.join('deck-one'), pages.join('deck-two')]);
    const boat = BOATS.find(({ id }) => id === 'rowboat');
    if (!boat) throw new Error('No rowboat');
    // A deck that lies in the cold: the seat says who stands on it, and the fleet where it is.
    const { fleet } = host.server as unknown as {
      fleet: { toIsland: (ownerId: string, on: object) => object | undefined };
    };
    const real = fleet.toIsland.bind(fleet);
    fleet.toIsland = (ownerId, on) =>
      ownerId === host.id ? { ...COLD, facing: 0 } : real(ownerId, on);
    guest.seat.aboard = { ownerId: host.id, on: { x: 0, z: 0, facing: 0, at: 0 } };
    await pause(HOLDS_OUT * 1000 + 600);
    expect(guest.count(ROOM.hazard, 'line')).toBe(0);
    expect(shown(guest).ails).toBeUndefined();
    delete guest.seat.aboard;
    fleet.toIsland = real;
    stand(guest, COLD);
    await until(() => guest.count(ROOM.hazard, 'out') === 1, 'the end of it');
    expect(isAtShrine(guest)).toBe(true);
  });
});
