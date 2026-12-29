import { CloseCode } from '@colyseus/core';
import { LANTERN_DRIFT, onQuay } from '@fishly/content';
import { type MidwayMessage, ROOM, type ServerMessage, toSea } from '@fishly/shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Fleet } from './Fleet.ts';
import type { IslandState } from './IslandState.ts';
import type { LanternDrift } from './LanternDrift.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Beside the shipwright, where boats are called. */
const YARD_DOCK = onQuay('boatDock', 0, -0.8);

/** The raft that goes with the lights: boarding it, setting a light down, fishing by one, and dawn. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const ON = LANTERN_DRIFT.id;
const { rack, slots, jellies } = LANTERN_DRIFT;
interface Inside {
  fleet: Fleet;
  state: IslandState;
}
const inside = (page: Page): Inside => page.server as unknown as Inside;
const raft = (page: Page): LanternDrift => inside(page).fleet.drift;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let key = 0;

/** A page on a night, with the raft out. */
async function byNight(...boats: string[]): Promise<Page> {
  key += 1;
  const name = `drifter-${key}`;
  const id = await pages.player(name);
  await pages.store.give(
    id,
    boats.map((boat) => ({ kind: 'boat', id: boat }) as const),
  );
  const page = await pages.join(name);
  inside(page).state.hour = 22;
  await until(() => raft(page).isOut, 'the raft to come');
  return page;
}

const standOn = (page: Page, x: number, z: number, facing = 0): void => {
  page.seat.aboard = { ownerId: ON, on: { x, z, facing, at: performance.now() } };
};

/** Lies beside the raft in a boat of theirs, and climbs over. */
async function board(page: Page): Promise<void> {
  page.stand(YARD_DOCK.x, YARD_DOCK.z);
  const moored = await page.ask<{ x: number; z: number }>(
    ROOM.boat,
    { type: 'call', boatId: 'rowboat' },
    'called',
  );
  page.stand(moored.x, moored.z);
  page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
  await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
  const afloat = inside(page).fleet.of(page.id);
  if (!afloat) throw new Error('No boat');
  const { at } = raft(page);
  afloat.at = { ...toSea(at, 6.4, 0), facing: at.facing };
  page.room.send(ROOM.boat, { type: 'board', ownerId: ON });
  await until(() => page.seat.aboard?.ownerId === ON, 'to climb on');
}

const dawn = (page: Page): void => {
  inside(page).state.hour = 5.6;
};
const last = <T extends MidwayMessage['type']>(page: Page, type: T) =>
  page.last<Extract<MidwayMessage, { type: T }>>(ROOM.midway, type);

describe('the Lantern Drift in the room', () => {
  beforeEach(() => pause(0));

  it('is there by night, is climbed onto from a boat, and goes along', async () => {
    const page = await byNight('rowboat');
    expect(inside(page).state.drift).toBeGreaterThan(0);
    await board(page);
    expect(page.seat.visited).toContain(ON);
    expect(inside(page).fleet.isCarried(page.id)).toBe(true);
    const { x, z } = page.seat.placed;
    await until(
      () => Math.hypot(page.seat.placed.x - x, page.seat.placed.z - z) > 0.5,
      'to be carried',
    );
    await page.leave();
  }, 30_000);

  it('puts whoever has a boat there into it at dawn, and everybody else on a dock', async () => {
    const host = await byNight('rowboat');
    const guest = await byNight();
    await board(host);
    standOn(guest, 1, 2);
    await pause(250);
    const { x, z } = guest.seat.placed;
    dawn(host);
    await until(() => !raft(host).isOut, 'the raft to go');
    expect(host.seat.aboard?.ownerId).toBe(host.id);
    expect(guest.seat.aboard).toBeUndefined();
    const dock = inside(host).fleet.dockAt(guest.seat.placed.x, guest.seat.placed.z);
    expect(dock).toBeDefined();
    expect(Math.hypot(guest.seat.placed.x - x, guest.seat.placed.z - z)).toBeGreaterThan(20);
    await until(() => last(host, 'drift-dawn')?.into === 'boat', 'the host to be told');
    await until(() => last(guest, 'drift-dawn')?.into === 'shore', 'the guest to be told');

    // The boat lies where the raft left it, is nobody's but its owner's, and sails.
    const { fleet, state } = inside(host);
    expect(fleet.isCarried(host.id)).toBe(false);
    expect(state.boats.get(host.id)?.hitch).toBe(0);
    const lies = fleet.of(host.id)?.at ?? { x: 0, z: 0, facing: 0 };
    expect(Math.abs(lies.z)).toBeLessThan(2000);
    await pause(300);
    host.room.send(ROOM.boat, { type: 'sail', ...lies, x: lies.x + 0.2 });
    await until(() => Math.abs((fleet.of(host.id)?.at.x ?? 0) - lies.x) > 0.1, 'to sail');
    expect(state.drift).toBe(-1);
    // And by day nobody climbs on.
    host.room.send(ROOM.boat, { type: 'board', ownerId: ON });
    await pause(200);
    expect(host.seat.aboard?.ownerId).toBe(host.id);
    await host.leave();
    await guest.leave();
  }, 30_000);

  it('waits a while at dawn for whoever has a fish on, and not for ever', async () => {
    const page = await byNight();
    standOn(page, 0, 3);
    const { host } = page.seat;
    const busy = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(host), 'busy');
    Object.defineProperty(host, 'busy', { value: true, configurable: true });
    dawn(page);
    await pause(700);
    expect(raft(page).isOut).toBe(true);
    expect(page.seat.aboard?.ownerId).toBe(ON);
    if (busy) Reflect.deleteProperty(host, 'busy');
    await until(() => !raft(page).isOut, 'the raft to go');
    expect(page.seat.aboard).toBeUndefined();
    await page.leave();
  }, 20_000);

  it('leaves nobody behind whose connection dropped before dawn', async () => {
    const page = await byNight();
    standOn(page, 1, 1);
    const { room } = page;
    room.reconnection.enabled = true;
    room.reconnection.minUptime = 0;
    let isBack = false;
    room.onReconnect(() => {
      isBack = true;
    });
    await pause(250);
    page.server.clients.getById(page.id)?.leave(CloseCode.MAY_TRY_RECONNECT);
    dawn(page);
    await until(() => isBack, 'to be back', 15_000);
    await until(() => !raft(page).isOut, 'the raft to go');
    expect(page.seat.aboard).toBeUndefined();
    const { x, z } = page.seat.placed;
    expect(inside(page).fleet.dockAt(x, z)).toBeDefined();
    await page.leave();
  }, 30_000);

  it('has whoever left on it stand on land when they are back', async () => {
    const page = await byNight();
    standOn(page, 1, 1);
    await pause(250);
    const { key: name } = page;
    await page.leave();
    const again = await pages.join(name);
    expect(again.seat.aboard).toBeUndefined();
    const { x, z } = again.seat.placed;
    expect(Math.hypot(x, z)).toBeLessThan(1300);
    expect(
      (again.server as unknown as { walk: { fits(x: number, z: number): boolean } }).walk.fits(
        x,
        z,
      ),
    ).toBe(true);
    await again.leave();
  }, 20_000);

  it('gives each player one light a night, which everybody sees', async () => {
    const one = await byNight();
    const two = await byNight();
    standOn(one, 0, 3);
    standOn(two, 0, 2);
    one.room.send(ROOM.midway, { type: 'set-light' });
    await until(() => last(one, 'refused')?.problem === 'away', 'to be told to go to the rack');
    standOn(one, rack.x - 1.2, rack.z);
    one.room.send(ROOM.midway, { type: 'set-light' });
    await until(() => last(one, 'drift')?.mine === true, 'the light to be down');
    await until(() => last(two, 'drift')?.set.length === 1, 'the other to see it');
    expect(last(two, 'drift')?.mine).toBe(false);
    one.room.send(ROOM.midway, { type: 'set-light' });
    await until(() => last(one, 'refused')?.problem === 'lit', 'to be refused another');
    standOn(two, rack.x - 1.2, rack.z);
    two.room.send(ROOM.midway, { type: 'set-light' });
    await until(() => last(one, 'drift')?.set.length === 2, 'both lights');
    await one.leave();
    await two.leave();
  }, 20_000);

  it('is fished from onto a light, which is dim after it gave a fish', async () => {
    const page = await byNight();
    standOn(page, 0.6, 3.6);
    await pause(250);
    const cast = (power: number): Promise<ServerMessage> => {
      const { x, z } = page.seat.placed;
      const facing = raft(page).at.facing;
      return page.ask<ServerMessage>(
        ROOM.fishing,
        { type: 'cast', x, z, facing, power },
        'fishing',
        'refused',
      );
    };
    raft(page).set('somebody');
    // Straight ahead lies the first slot, 2.8 m off.
    expect(await cast(0.05)).toMatchObject({ type: 'fishing', habitat: 'set-light' });
    page.room.send(ROOM.fishing, { type: 'cancel' });
    await pause(100);
    const spot = slots[0] ?? [0, 0];
    const sea = toSea(raft(page).at, spot[0], spot[1]);
    const { drift } = page.server as unknown as { drift: { landed(x: number, z: number): void } };
    drift.landed(sea.x, sea.z);
    await until(() => last(page, 'drift')?.dim[0]?.[0] === jellies.length, 'it to be dim');
    expect(await cast(0.05)).toMatchObject({ type: 'fishing', habitat: 'drift-dark' });
    await page.leave();
  }, 20_000);

  it('has a flap to lift in its floor, on it and nowhere else', async () => {
    const page = await byNight();
    const [hidden] = [{ type: 'place', place: 'post-for-the-floor' }];
    page.stand(0.8, 2.9);
    page.room.send(ROOM.quest, hidden);
    await pause(200);
    expect(page.seat.quests.places).not.toContain('post-for-the-floor');
    standOn(page, 0.4, 2.5);
    page.room.send(ROOM.quest, hidden);
    await until(() => page.seat.quests.places.includes('post-for-the-floor'), 'to find it');
    await page.leave();
  }, 20_000);
});

describe('a full rack', () => {
  it('lights the oldest again once every place on the water is taken', async () => {
    const { LanternDrift: Raft } = await import('./LanternDrift.ts');
    const one = new Raft(LANTERN_DRIFT, 1440, () => 0);
    slots.forEach((_, i) => {
      one.set(`p${i}`);
    });
    one.dim(jellies.length);
    one.set('late');
    expect(one.lights).toEqual({ set: slots.map((_, i) => i), dim: [] });
    expect(one.hasSet('late')).toBe(true);
  });
});
