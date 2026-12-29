import '../../../../packages/shared/src/proving.ts';

import { onQuay, SEA, SWALLOW } from '@fishly/content';
import { type ClockChange, ROOM, type SwallowMessage, toSea } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { players } from '../db/schema.ts';
import { readWhereabouts } from '../db/whereabouts.ts';
import type { Fleet } from './Fleet.ts';
import type { Insides } from './Insides.ts';
import type { Seat } from './IslandRoom.ts';
import type { Swallow } from './Swallow.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Beside the shipwright, where boats are called. */
const YARD_DOCK = onQuay('boatDock', 0, -0.8);

/** The Swallow in a real room: in, about, out again, and what she does with whoever is on her. */
const pages = new TestPages();
afterAll(() => pages.close());

const { rooms, berths, stands } = SWALLOW;
const HER = SWALLOW.id;
type Said<K extends SwallowMessage['type']> = Extract<SwallowMessage, { type: K }>;

const inner = (page: Page) =>
  page.server as unknown as {
    fleet: Fleet;
    insides: Insides;
    swallow: Swallow;
    plainWaterAt(x: number, z: number): { area: string; habitat: string } | undefined;
    showPlace(seat: Seat): void;
    handleBoat(seat: Seat, request: object): string | undefined;
  };
const roomOf = (page: Page) => inner(page).insides.roomOf(page.seat);
const boatOf = (page: Page) => inner(page).fleet.of(page.id);
const shownBoat = (page: Page) => page.server.state.boats.get(page.id);
const turn = (page: Page, swallow: NonNullable<ClockChange['swallow']>): void =>
  inner(page).swallow.choose(undefined, swallow);
const ask = (page: Page, type: string): void => inner(page).swallow.receive(page.seat, { type });
const told = async <K extends SwallowMessage['type']>(page: Page, type: K, after = 0) => {
  await until(() => page.count(ROOM.swallow, type) > after, `${page.key} to hear ${type}`);
  return page.last(ROOM.swallow, type) as unknown as Said<K>;
};
const refusal = async (page: Page, type: string) => {
  const before = page.count(ROOM.swallow, 'refused');
  ask(page, type);
  return (await told(page, 'refused', before)).problem;
};
const stand = (page: Page, { x, z }: { x: number; z: number }): void => page.stand(x, z);
const at = (x: number, z: number) => ({ x, z, facing: 0, at: performance.now() });

let room: Page;
let here: Page[] = [];
let count = 0;
async function join(key = `swallow-${count++}`): Promise<Page> {
  const page = await pages.join(key);
  here.push(page);
  return page;
}

/** Somebody at the helm of their own boat, before her mouth or beside her. */
async function sailor(where: 'mouth' | 'side' = 'mouth'): Promise<Page> {
  const key = `swallow-${count++}`;
  await pages.store.give(await pages.player(key), [{ kind: 'boat', id: 'rowboat' }]);
  const page = await join(key);
  page.stand(YARD_DOCK.x, YARD_DOCK.z);
  expect(inner(page).handleBoat(page.seat, { type: 'call', boatId: 'rowboat' })).toBeUndefined();
  const afloat = boatOf(page);
  if (!afloat) throw new Error('No boat');
  const { helm, beam } = afloat.boat;
  page.seat.aboard = { ownerId: page.id, on: at(helm.x, helm.z) };
  const her = inner(page).fleet.swallow.at;
  const { mouth, girths } = SWALLOW;
  const spot =
    where === 'mouth'
      ? toSea(her, mouth.x, mouth.z + 3)
      : toSea(her, (girths[0]?.[2] ?? 0) + beam / 2 + 1, 1);
  afloat.at = { ...spot, facing: her.facing };
  inner(page).showPlace(page.seat);
  return page;
}
async function guestOf(owner: Page): Promise<Page> {
  const page = await join();
  page.seat.aboard = { ownerId: owner.id, on: at(0, 0) };
  inner(page).showPlace(page.seat);
  return page;
}
async function inHer(): Promise<Page> {
  const page = await sailor();
  ask(page, 'in');
  expect(roomOf(page)).toBe(rooms.porch);
  return page;
}

beforeAll(async () => {
  await pages.open();
  room = await pages.join('swallow-first');
}, 30_000);
beforeEach(() => turn(room, { breath: 0, rested: true }));
afterEach(async () => {
  for (const page of here) await page.leave();
  here = [];
});

describe('into the Swallow and out again', () => {
  it('takes a boat in by the mouth with everybody on it, and lays it in a berth', async () => {
    const owner = await sailor();
    const guest = await guestOf(owner);
    ask(owner, 'in');
    for (const page of [owner, guest]) {
      expect(roomOf(page)).toBe(rooms.porch);
      expect(page.seat.aboard).toBeUndefined();
      expect(page.seat.visited).toContain(HER);
      expect((await told(page, 'in')).by).toBe('mouth');
    }
    expect(boatOf(owner)?.berth).toBe(0);
    expect(shownBoat(owner)?.x).toBeCloseTo(berths[0]?.x ?? 0);
    // In the porch itself, and not somewhere on the sea.
    const { x = 0, z = 0 } = shownBoat(owner) ?? {};
    expect(inner(owner).insides.at(x, z)).toBe(rooms.porch);
    // Nobody sails it or sits in it there.
    expect(inner(owner).handleBoat(owner.seat, { type: 'board', ownerId: owner.id })).toBe('away');

    // Out by the curtain, both, before her mouth and clear of her.
    stand(owner, SWALLOW.curtain);
    ask(owner, 'out');
    for (const page of [owner, guest]) expect(page.seat.aboard?.ownerId).toBe(owner.id);
    expect((await told(guest, 'out')).boat).toBe(true);
    const { fleet } = inner(owner);
    const lies = boatOf(owner)?.at ?? { x: 0, z: 0 };
    expect(fleet.swallow.fromSide(lies.x, lies.z)).toBeGreaterThan(1);
    expect(boatOf(owner)?.berth).toBeUndefined();
    const sails = fleet.sail(owner.id, { ...lies, facing: 0 }, performance.now() + 1000);
    expect(sails.corrected).toBe(false);
  });

  it('lets nobody in from afar, while she is under, or while one of them has a fish on', async () => {
    const owner = await sailor();
    const guest = await guestOf(owner);
    Object.defineProperty(guest.seat.host, 'busy', { value: true, configurable: true });
    expect(await refusal(owner, 'in')).toBe('crew');
    expect(await refusal(guest, 'in')).toBe('busy');
    Object.defineProperty(guest.seat.host, 'busy', { value: false, configurable: true });
    const afloat = boatOf(owner);
    if (!afloat) throw new Error('No boat');
    const lay = afloat.at;
    afloat.at = { ...lay, x: lay.x + 40 };
    expect(await refusal(owner, 'in')).toBe('away');
    afloat.at = lay;
    turn(owner, { left: 0 });
    expect(await refusal(owner, 'in')).toBe('shut');
    expect(owner.seat.aboard?.ownerId).toBe(owner.id);
  });

  it('keeps a fifth boat in her cheek, and gives it back', async () => {
    const owners: Page[] = [];
    for (let i = 0; i <= berths.length; i++) owners.push(await inHer());
    const last = owners.at(-1);
    if (!last) throw new Error('Nobody');
    expect(owners.filter((one) => shownBoat(one) === undefined)).toEqual([last]);
    stand(last, SWALLOW.curtain);
    ask(last, 'out');
    expect(shownBoat(last)).toBeDefined();
    expect(last.seat.aboard?.ownerId).toBe(last.id);
  }, 20_000);

  it('is climbed onto from a boat, and gone into and out of by the hatch', async () => {
    const owner = await sailor('side');
    expect(inner(owner).handleBoat(owner.seat, { type: 'board', ownerId: HER })).toBeUndefined();
    expect(owner.seat.aboard?.ownerId).toBe(HER);
    const { hatch } = SWALLOW;
    owner.seat.aboard = { ownerId: HER, on: at(hatch.x + 6, hatch.z) };
    expect(await refusal(owner, 'down')).toBe('away');
    owner.seat.aboard = { ownerId: HER, on: at(hatch.x, hatch.z) };
    ask(owner, 'down');
    expect(roomOf(owner)).toBe(rooms.hatch);
    stand(owner, SWALLOW.ladder);
    ask(owner, 'up');
    expect(owner.seat.aboard?.ownerId).toBe(HER);
    // And the boat that waits beside her goes out from the curtain as well.
    inner(owner).swallow.choose(owner.seat, { go: 'porch' });
    stand(owner, SWALLOW.curtain);
    ask(owner, 'out');
    expect(owner.seat.aboard?.ownerId).toBe(owner.id);
    expect(boatOf(owner)?.hitch).toBeUndefined();
  });

  it('sneezes whoever has no boat there onto a landing that they know', async () => {
    const owner = await sailor();
    const guest = await guestOf(owner);
    ask(owner, 'in');
    stand(guest, SWALLOW.curtain);
    expect(await refusal(guest, 'out')).toBe('helm');
    // The boat goes without whoever is in another room.
    stand(guest, stands.parlour);
    stand(owner, SWALLOW.curtain);
    ask(owner, 'out');
    expect(guest.seat.aboard).toBeUndefined();
    expect(roomOf(guest)).toBe(rooms.parlour);
    inner(guest).swallow.choose(guest.seat, { sneeze: true });
    expect((await told(guest, 'out')).boat).toBe(false);
    expect(roomOf(guest)).toBeUndefined();
    const [home] = SEA.places;
    if (!home) throw new Error('No home');
    const { x, z } = guest.seat.placed;
    expect(Math.hypot(x - home.x, z - home.z)).toBeLessThan(home.radius);
  });
});

describe('as she goes under', () => {
  it('warns, and takes in whoever is on her back, with their boat and who sits in it', async () => {
    const owner = await sailor('side');
    const guest = await guestOf(owner);
    const passing = await sailor('side');
    expect(inner(owner).handleBoat(owner.seat, { type: 'board', ownerId: HER })).toBeUndefined();
    expect(inner(owner).swallow.holdsLine(owner.seat)).toBeUndefined();
    turn(owner, { left: SWALLOW.warns - 1 });
    expect((await told(owner, 'warns')).left).toBeLessThanOrEqual(SWALLOW.warns);
    await told(passing, 'warns');
    expect(inner(owner).swallow.holdsLine(owner.seat)).toBeDefined();
    turn(owner, { left: 0 });
    for (const page of [owner, guest]) {
      expect(roomOf(page)).toBe(rooms.parlour);
      expect((await told(page, 'in')).by).toBe('dive');
    }
    expect(boatOf(owner)?.berth).toBe(0);
    // A boat that only lay near stays on the sea, with its sailor.
    expect(passing.seat.aboard?.ownerId).toBe(passing.id);
    expect(boatOf(passing)?.berth).toBeUndefined();
    expect(Math.abs(boatOf(passing)?.at.z ?? 99_999)).toBeLessThan(2000);
  });

  it('sneezes them out where she is by then, boat and all, onto clear water', async () => {
    const owner = await sailor();
    const guest = await guestOf(owner);
    ask(owner, 'in');
    const { swallow } = inner(owner);
    const { swallow: carrier } = inner(owner).fleet;
    // Halfway to the next place, far under.
    turn(owner, { left: 0 });
    carrier.goTo(carrier.seconds + SWALLOW.sinks + SWALLOW.under / 2);
    swallow.tick();
    expect(carrier.swims.phase).toBe('under');
    stand(owner, SWALLOW.curtain);
    expect(await refusal(owner, 'out')).toBe('shut');
    expect(await refusal(owner, 'pepper')).toBe('away');
    stand(owner, SWALLOW.pepper);
    stand(guest, SWALLOW.pepper);
    ask(owner, 'pepper');
    expect((await told(owner, 'pepper')).left).toBe(SWALLOW.sneezes);
    swallow.tick();
    expect(roomOf(owner)).toBe(rooms.parlour);
    // With a fish on it waits for them, however long that takes.
    const { sneezes } = swallow as unknown as { sneezes: Map<string, { at: number }> };
    const due = sneezes.get(owner.id);
    if (!due) throw new Error('No sneeze');
    due.at = 0;
    Object.defineProperty(owner.seat.host, 'busy', { value: true, configurable: true });
    swallow.tick();
    await told(owner, 'waits');
    expect(roomOf(owner)).toBe(rooms.parlour);
    Object.defineProperty(owner.seat.host, 'busy', { value: false, configurable: true });
    swallow.tick();
    for (const page of [owner, guest]) expect(page.seat.aboard?.ownerId).toBe(owner.id);
    const lies = boatOf(owner)?.at ?? { x: 0, z: 0 };
    const { x, z } = carrier.swims;
    expect(Math.hypot(lies.x - x, lies.z - z)).toBeLessThan(125);
    const { fleet } = inner(owner);
    const sails = fleet.sail(owner.id, { ...lies, facing: 1 }, performance.now() + 500);
    expect(sails.corrected).toBe(false);
  });

  it('has clear water to put a boat out on all along her way', () => {
    const { fleet } = inner(room);
    const { road } = fleet.swallow;
    const boat = { ...SWALLOW.body, length: 9, beam: 3 };
    for (let into = 0; into < road.seconds; into += 20) {
      expect(fleet.clearNear('', boat, road.at(into)), `${into} seconds in`).toBeDefined();
    }
  });
});

describe('the pool that holds the sea outside', () => {
  it('has one rope for everybody, and the fish of the sea she is in for a while', async () => {
    const page = await inHer();
    const pool = () => inner(page).plainWaterAt(SWALLOW.rope.x - 5.4, SWALLOW.rope.z - 1.4);
    expect(pool()).toMatchObject({ area: 'the-swallow', habitat: SWALLOW.pool });
    expect(await refusal(page, 'ring')).toBe('away');
    const met = new Set<string>();
    // All round her way, under water too.
    const { swallow: carrier } = inner(page).fleet;
    for (let into = 0; into < carrier.road.seconds; into += 40) {
      carrier.goTo(into);
      turn(page, { rested: true });
      stand(page, SWALLOW.rope);
      ask(page, 'ring');
      const sea = SWALLOW.seas[page.server.state.mouthful - 1];
      expect(sea).toBeDefined();
      expect(pool()).toMatchObject({ area: sea?.area, habitat: sea?.habitat });
      met.add(sea?.habitat ?? '');
    }
    expect([...met].sort()).toEqual(SWALLOW.seas.map(({ habitat }) => habitat).sort());
    expect(await refusal(page, 'ring')).toBe('rests');
    expect((await told(page, 'mouthful')).left).toBe(SWALLOW.mouthful.lasts);
  });
});

describe('a connection lost in her', () => {
  it('puts them back in the parlour within minutes, with their boat', async () => {
    const page = await inHer();
    await page.leave();
    const back = await join(page.key);
    expect(roomOf(back)).toBe(rooms.parlour);
    expect(boatOf(back)?.berth).toBe(0);
  });

  it('has them wake in their own bed later, and never at a spot out of the world', async () => {
    const page = await inHer();
    const id = page.playerId;
    await page.leave();
    const saved = async () => readWhereabouts((await pages.store.load(id)).whereabouts);
    for (let i = 0; i < 100 && !(await saved()); i++)
      await new Promise((done) => setTimeout(done, 20));
    const was = await saved();
    if (!was) throw new Error('Nothing saved');
    expect(was.swallowed).toEqual({ boat: 'rowboat' });
    expect(was.boat).toBeUndefined();
    expect(Math.hypot(was.x, was.z)).toBeLessThan(2000);
    await pages.database.db
      .update(players)
      .set({ whereabouts: { ...was, at: Date.now() - (SWALLOW.keeps + 5) * 1000 } })
      .where(eq(players.id, id));
    const back = await join(page.key);
    expect(roomOf(back)).toBeUndefined();
    expect(boatOf(back)).toBeUndefined();
  });
});
