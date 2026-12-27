import '../../../../packages/shared/src/proving.ts';

import { BOAT_DOCKS, HAZARDS, INSIDE_ROOMS, INSIDE_ROOMS, ITHMERE, SEA, SHRINE } from '@fishly/content';
import { type BoatMessage, type Move, outAlong, ROOM } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { players, seas } from '../db/schema.ts';
import { keepFilled, SEA_KEEPS_MS, SEA_SILENT_MS, takeFilled } from '../db/seas.ts';
import { readWhereabouts, type Whereabouts } from '../db/whereabouts.ts';
import type { Fleet } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';
import { SPAWN } from './movement.ts';
import { BACK_WITHIN_MS, type Returning, WRITE_EVERY_MS, WRITE_STILL_MS } from './Returning.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Coming back after a restart or a short break, through real rooms and a database in memory. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const placeOf = (id: string) => {
  const place = SEA.places.find((one) => one.id === id);
  if (!place) throw new Error(`No place ${id}`);
  return place;
};
const dockOf = (name: string) => {
  const dock = BOAT_DOCKS.find((one) => one.name === name);
  if (!dock) throw new Error(`No dock ${name}`);
  return dock;
};
const inner = (page: Page) =>
  page.server as unknown as {
    fleet: Fleet;
    returning: Returning;
    showPlace(seat: Seat): void;
    handleBoat(seat: Seat, request: object): string | undefined;
    trades: { isTrading(seat: Seat): boolean };
  };
/** Where the room has somebody, as everybody sees it. */
const seenAt = (page: Page) => {
  const { x = 0, z = 0, aboard } = page.server.state.players.get(page.id) ?? {};
  return { x, z, aboard };
};
const isAt = (page: Page, { x, z }: { x: number; z: number }, near = 0.01): void => {
  const at = page.seat.placed;
  expect(Math.hypot(at.x - x, at.z - z), `${at.x}, ${at.z} is not ${x}, ${z}`).toBeLessThan(near);
};
const again = async (page: Page): Promise<Page> => {
  await page.leave();
  return pages.join(page.key);
};
const savedOf = async (id: string): Promise<Whereabouts | undefined> =>
  readWhereabouts((await pages.store.load(id)).whereabouts);
/** Somebody who has been to some places, with a rowing boat of their own. */
const sailor = async (key: string, ...visited: string[]): Promise<Page> => {
  const id = await pages.player(key, undefined, { visited });
  await pages.store.give(id, [{ kind: 'boat', id: 'rowboat' }]);
  return pages.join(key);
};
/** Calls their boat at a dock and goes aboard. */
const embark = (page: Page, dock = dockOf('Old quay')): void => {
  page.stand(dock.x, dock.z);
  const { seat } = page;
  expect(inner(page).handleBoat(seat, { type: 'call', boatId: 'rowboat' })).toBeUndefined();
  const { x = 0, z = 0 } = inner(page).fleet.of(seat.id)?.at ?? {};
  page.stand(x, z);
  expect(inner(page).handleBoat(seat, { type: 'board', ownerId: seat.id })).toBeUndefined();
};
/** Has their boat lie somewhere, with them at the helm. */
const lieAt = (page: Page, at: { x: number; z: number }, facing = 1): void => {
  const afloat = inner(page).fleet.of(page.id);
  if (!afloat) throw new Error('No boat out');
  afloat.at = { ...at, facing };
  inner(page).showPlace(page.seat);
};

const KETTLE = dockOf('Kettle Rock');
const OUT_AT_SEA = { x: 100, z: -60 };
const [MIST] = SEA.mists;
if (!MIST) throw new Error('No mist');
const FEN = placeOf(MIST.place);

describe('whoever comes back after a short while', () => {
  it('stands where they stood after a restart, and their page is told before it is believed', async () => {
    const page = await pages.join('back-on-foot');
    page.stand(KETTLE.x, KETTLE.z);
    await pages.restart();
    const back = await pages.join('back-on-foot');
    isAt(back, KETTLE);
    expect(seenAt(back)).toMatchObject({ x: KETTLE.x, z: KETTLE.z, aboard: '' });
    await until(() => (back.heard[ROOM.move]?.length ?? 0) > 0, 'the word of it');
    expect(back.heard[ROOM.move]?.[0]).toMatchObject({ x: KETTLE.x, z: KETTLE.z });
    // A page that has only just loaded says it is at the quay, and is not walked there.
    back.room.send(ROOM.move, { x: SPAWN.x, z: SPAWN.z, facing: 0 } satisfies Move);
    await pause(100);
    isAt(back, KETTLE);
    // Once it has heard, it walks as ever.
    back.room.send(ROOM.move, { x: KETTLE.x - 0.4, z: KETTLE.z, facing: 0 } satisfies Move);
    await until(() => back.seat.placed.x < KETTLE.x - 0.3, 'a step');
    await back.leave();
  }, 30_000);

  it('is at the helm of their boat, which lies as it lay', async () => {
    const page = await sailor('back-aboard');
    embark(page);
    lieAt(page, OUT_AT_SEA, 0.7);
    const back = await again(page);
    expect(back.seat.aboard?.ownerId).toBe(back.id);
    const boat = back.server.state.boats.get(back.id);
    expect(boat).toMatchObject({ kind: 'rowboat', letIn: false });
    expect(boat?.x).toBeCloseTo(OUT_AT_SEA.x);
    expect(boat?.facing).toBeCloseTo(0.7);
    expect(seenAt(back).aboard).toBe(back.id);
    await until(() => (back.heard[ROOM.move]?.length ?? 0) > 0, 'the word of it');
    expect(back.heard[ROOM.move]?.[0]).toMatchObject({ aboard: back.id });
    // Nobody was called: no bell, and it sails on at once.
    expect(back.last<BoatMessage>(ROOM.boat, 'called')).toBeUndefined();
    await back.leave();
  });

  it('is at the helm in a hall of Candlemouth, in the hall they lay in', async () => {
    const page = await sailor('back-in-a-hall');
    embark(page);
    const hall = INSIDE_ROOMS.find(({ room }) => room.id === 'candle-runs')?.sea;
    if (!hall) throw new Error('No hall');
    const lay = { x: hall.x + 4, z: hall.z + 5 };
    lieAt(page, lay, 0.5);
    const back = await again(page);
    expect(back.seat.aboard?.ownerId).toBe(back.id);
    expect(back.server.state.boats.get(back.id)?.x).toBeCloseTo(lay.x, 1);
    isAt(back, lay, 3);
    // On foot in there they are before the small door, as with every room.
    back.stand(hall.x + 15, hall.z);
    delete back.seat.aboard;
    const later = await again(back);
    expect(Math.hypot(later.seat.placed.x + 594, later.seat.placed.z + 73)).toBeLessThan(4);
    await later.leave();
  });

  it('finds their boat at the shore they stood on, in the next berth if another took it', async () => {
    const page = await sailor('back-beside', 'kettle-rock');
    embark(page, KETTLE);
    const lay = { ...inner(page).fleet.of(page.id)?.at };
    expect(inner(page).handleBoat(page.seat, { type: 'ashore' })).toBeUndefined();
    const stood = { ...page.seat.placed };
    const back = await again(page);
    isAt(back, stood);
    expect(back.seat.aboard).toBeUndefined();
    expect(inner(back).fleet.of(back.id)?.at).toMatchObject(lay);

    await back.leave();
    const other = await sailor('takes-the-berth', 'kettle-rock');
    embark(other, KETTLE);
    const late = await pages.join('back-beside');
    const [mine, theirs] = [late, other].map((one) => inner(one).fleet.of(one.id)?.at);
    expect(
      Math.hypot((mine?.x ?? 0) - (theirs?.x ?? 0), (mine?.z ?? 0) - (theirs?.z ?? 0)),
    ).toBeGreaterThan(3);
    await late.leave();
    await other.leave();
  });

  it('starts at home once a quarter of an hour is over', async () => {
    const page = await pages.join('back-too-late');
    page.stand(KETTLE.x, KETTLE.z);
    const id = page.playerId;
    await page.leave();
    const was = await savedOf(id);
    expect(was).toMatchObject({ on: 'foot', x: KETTLE.x, z: KETTLE.z });
    const age = (ms: number) =>
      pages.database.db
        .update(players)
        .set({ whereabouts: { ...was, at: Date.now() - ms } })
        .where(eq(players.id, id));
    await age(BACK_WITHIN_MS + 1000);
    const late = await pages.join('back-too-late');
    isAt(late, SPAWN);
    await late.leave();
    await age(BACK_WITHIN_MS - 20_000);
    const back = await pages.join('back-too-late');
    isAt(back, KETTLE);
    await back.leave();
  });
});

describe('whoever was where nobody can simply come back to', () => {
  it('is before the door of the room they were in, however deep', async () => {
    const [deepest] = INSIDE_ROOMS.filter(({ inside }) => inside.of === 'coral-steps').slice(-1);
    if (!deepest) throw new Error('No room');
    const page = await pages.join('back-from-inside');
    page.stand(deepest.sea.x, deepest.sea.z);
    const back = await again(page);
    const steps = placeOf('coral-steps');
    const { x, z } = back.seat.placed;
    expect(Math.hypot(x - steps.x, z - steps.z)).toBeLessThan(steps.radius);
    expect(back.server.state.players.get(back.id)?.inside).toBe('');

    // And from the hall, the grotto and the hold.
    for (const [inside, out] of [
      ['grotto', placeOf('tidelight-knoll')],
      ['hold', placeOf('brokenback-reef')],
    ] as const) {
      const seat = back.seat;
      seat.inside = inside;
      const { left } = inner(back).returning;
      const kept = left.call(inner(back).returning, seat);
      expect(kept.on).toBe('foot');
      expect(Math.hypot(kept.x - out.x, kept.z - out.z), inside).toBeLessThan(out.radius);
      delete seat.inside;
    }
    await back.leave();
  });

  it('is at the nearest landing they know, off the Dawdler or the boat of another', async () => {
    const [owner, guest] = [
      await sailor('has-the-boat'),
      await sailor('is-a-guest', 'gullwing-bar', 'kettle-rock'),
    ];
    embark(owner);
    guest.seat.aboard = {
      ownerId: owner.id,
      on: { x: 0, z: 0, facing: 0, at: performance.now() },
    };
    // Off the Open Palm, where the guest has never been.
    lieAt(owner, { x: 146, z: 62 });
    inner(guest).showPlace(guest.seat);
    const back = await again(guest);
    isAt(back, dockOf('Boatyard'), 30);
    expect(back.seat.aboard).toBeUndefined();
    await back.leave();

    const rider = await sailor('rides-the-dawdler', 'gullwing-bar');
    const { dawdler } = inner(rider).fleet;
    rider.seat.aboard = {
      ownerId: dawdler.id,
      on: { x: 0, z: 0, facing: 0, at: performance.now() },
    };
    rider.stand(-280, 420);
    const { returning } = inner(rider);
    const kept = returning.left(rider.seat);
    expect(kept.on).toBe('none');
    delete rider.seat.aboard;
    returning.back(rider.seat, kept);
    isAt(rider, dockOf('Gullwing Bar'));
    await rider.leave();
    await owner.leave();
  });

  it('is not back in the middle of a trade, also when the line broke first', async () => {
    const page = await sailor('back-from-a-trade', 'kettle-rock');
    page.stand(KETTLE.x + 1, KETTLE.z - 4);
    const { returning, trades } = inner(page);
    const { isTrading } = trades;
    trades.isTrading = () => true;
    returning.dropped(page.seat);
    trades.isTrading = isTrading;
    const back = await again(page);
    isAt(back, KETTLE);
    await back.leave();
  });

  it('is outside the lair of what sleeps in the Fen', async () => {
    const page = await sailor('back-from-the-lair', MIST.place);
    const spot = outAlong(ITHMERE, ITHMERE.arena.way.angle, 2);
    page.stand(spot.x, spot.z);
    const back = await again(page);
    // Without a light: they had got there on their own feet.
    isAt(back, dockOf('Mistmere Fen'));
    await back.leave();
  });
});

describe('what going and coming back wins nobody', () => {
  const inTheMist = { x: FEN.x + MIST.nearest + 8, z: FEN.z };

  it('is a way through the mist without a light', async () => {
    // They have been to the Fen, as somebody's guest, and have no light of their own.
    const page = await sailor('back-in-the-mist', MIST.place, 'drizzle-end');
    embark(page);
    lieAt(page, inTheMist);
    const back = await again(page);
    expect(back.server.state.boats.has(back.id)).toBe(false);
    const { x, z } = back.seat.placed;
    expect(Math.hypot(x - FEN.x, z - FEN.z)).toBeGreaterThan(MIST.edge);
    isAt(back, dockOf('Drizzle End'));

    // With one it lies as it lay, and may go in and out.
    await pages.store.setQuest(back.playerId, {
      quest: MIST.quest,
      step: MIST.from,
      count: 0,
      found: [],
      done: false,
    });
    const lit = await again(back);
    embark(lit);
    lieAt(lit, inTheMist);
    const home = await again(lit);
    expect(home.server.state.boats.get(home.id)?.letIn).toBe(true);
    expect(home.seat.aboard?.ownerId).toBe(home.id);
    await home.leave();
  });

  it('is time in the cold without a coat', async () => {
    const ground = placeOf('proving-ground');
    const cold = { x: ground.x - 60, z: ground.z + 40 };
    const page = await pages.join('back-in-the-cold');
    page.stand(cold.x, cold.z);
    const back = await again(page);
    const { x, z } = back.seat.placed;
    expect(HAZARDS.wakes.some((spot) => Math.hypot(spot.x - x, spot.z - z) < 0.1)).toBe(true);
    // Dressed for it, they are where they were.
    const [coat] = HAZARDS.gear.filter(({ against }) => against === 'cold').slice(-1);
    await pages.store.buyItem(back.playerId, 'key', coat?.id ?? '', 0);
    const dressed = await again(back);
    dressed.stand(cold.x, cold.z);
    const warm = await again(dressed);
    isAt(warm, cold);
    await warm.leave();
  });

  it('is a place in the water, or a boat that is not theirs', async () => {
    const page = await sailor('back-with-nonsense');
    const { returning } = inner(page);
    const now = Date.now();
    const at = { at: now, facing: 0 };
    returning.back(page.seat, { ...at, on: 'foot', x: OUT_AT_SEA.x, z: OUT_AT_SEA.z });
    isAt(page, dockOf('Boatyard'), 30);
    const boat = { id: 'old-galleon', ...OUT_AT_SEA, facing: 0 };
    returning.back(page.seat, { ...at, ...OUT_AT_SEA, on: 'boat', boat });
    expect(page.seat.aboard).toBeUndefined();
    // Their own, but on dry land.
    returning.back(page.seat, {
      ...at,
      x: 0,
      z: 0,
      on: 'boat',
      boat: { ...boat, id: 'rowboat', x: 0, z: 0 },
    });
    expect(page.seat.aboard).toBeUndefined();
    for (const wrong of [
      null,
      7,
      {},
      { ...at, on: 'foot', x: 'a', z: 1 },
      { ...at, x: 1, z: 1, on: 'boat' },
    ]) {
      expect(readWhereabouts(wrong)).toBeUndefined();
    }
    await page.leave();
  });
});

describe('what it costs the database', () => {
  it('is a line a minute for whoever goes about, and one in five for whoever does not', async () => {
    const page = await pages.join('writes-seldom');
    const id = page.playerId;
    const { returning } = inner(page);
    const { saved } = page.server;
    const from = Date.now() + 1000;
    const writtenAt = async (ms: number) => {
      returning.tick(from + ms);
      await saved.call(page.server);
      return (await savedOf(id))?.at;
    };
    expect(await writtenAt(0)).toBeUndefined();
    expect(await writtenAt(WRITE_EVERY_MS)).toBeUndefined();
    page.stand(8, 12);
    expect(await writtenAt(WRITE_EVERY_MS + 1)).toBe(from + WRITE_EVERY_MS + 1);
    page.stand(16, 12);
    expect(await writtenAt(WRITE_EVERY_MS + 2000)).toBe(from + WRITE_EVERY_MS + 1);
    expect(await writtenAt(2 * WRITE_EVERY_MS + 1)).toBe(from + 2 * WRITE_EVERY_MS + 1);
    expect(await writtenAt(4 * WRITE_EVERY_MS)).toBe(from + 2 * WRITE_EVERY_MS + 1);
    const still = 2 * WRITE_EVERY_MS + 1 + WRITE_STILL_MS;
    expect(await writtenAt(still)).toBe(from + still);
    await page.leave();
  });
});

describe('what a sea has filled', () => {
  const stirOf = (page: Page): number => page.server.state.boss.stir;

  it('is there in the sea after it, once', async () => {
    const page = await pages.join('fills-the-meter');
    page.room.send(ROOM.clock, { boss: 0.6 });
    page.room.send(ROOM.clock, { oil: 0.5 });
    await until(() => stirOf(page) > 0.5 && page.server.state.oil > 0.4, 'both');
    await pages.restart();
    const next = await pages.join('fills-the-meter');
    await until(() => stirOf(next) > 0.5, 'the meter');
    expect(stirOf(next)).toBeCloseTo(0.6);
    expect(next.server.state.oil).toBeCloseTo(0.5);
    // It is this sea's now, under its own name.
    const rows = await pages.database.db.select().from(seas);
    expect(rows.every(({ closed }) => !closed)).toBe(true);
    await next.leave();
  }, 30_000);

  it('is taken once, and only from a sea that is closed or has fallen silent', async () => {
    const { db } = pages.database;
    await db.delete(seas);
    const now = Date.now();
    const filled = {
      stir: 0.4,
      gifted: 0.1,
      hart: 0.3,
      ray: 0.2,
      crab: 0.1,
      still: 0.2,
      oil: 0.2,
      lantern: 60,
      lamps: { 0: 30, 4: 90 },
    };
    const id = crypto.randomUUID();
    await keepFilled(db, id, filled, false, now);
    expect(await takeFilled(db, now + 1000)).toBeUndefined();
    // Its server fell over.
    const later = now + SEA_SILENT_MS + 1000;
    const taken = await takeFilled(db, later);
    expect(taken).toMatchObject({
      stir: 0.4,
      gifted: 0.1,
      hart: 0.3,
      ray: 0.2,
      crab: 0.1,
      still: 0.2,
      oil: 0.2,
      lantern: 0,
      lamps: {},
    });
    expect(await takeFilled(db, later)).toBeUndefined();

    await keepFilled(db, id, filled, true, now);
    expect((await takeFilled(db, now + 40_000))?.lamps).toEqual({ 4: 50 });
    // Kept too long, it is gone, and an empty sea leaves nothing.
    await keepFilled(db, id, filled, true, now);
    expect(await takeFilled(db, now + SEA_KEEPS_MS + 1)).toBeUndefined();
    await keepFilled(
      db,
      id,
      { stir: 0, gifted: 0, hart: 0, ray: 0, crab: 0, still: 0, oil: 0, lantern: 0, lamps: {} },
      true,
      now,
    );
    expect(await db.$count(seas)).toBe(0);
  });

  it('never wakes anything by itself', async () => {
    const page = await pages.join('nearly-woken');
    const { boss } = page.server as unknown as {
      boss: { add(left: object): void; awake: boolean; stir: { share: number; given: number } };
    };
    boss.add({ stir: 0.9, gifted: 0.3 });
    boss.add({ stir: 0.9, gifted: 0.3 });
    expect(boss.awake).toBe(false);
    expect(boss.stir.share).toBeCloseTo(0.98);
    // Gifts are a third of it at most, also across two seas.
    expect(boss.stir.given).toBeCloseTo(ITHMERE.stir.gifts);
    expect(SHRINE.stir.share).toBeLessThan(ITHMERE.stir.gifts);
    await page.leave();
  });
});
