import { CloseCode } from '@colyseus/core';
import { DAWDLER, onQuay } from '@fishly/content';
import {
  type BoatMessage,
  hitchedAt,
  ROOM,
  type ServerMessage,
  toBoat,
  toSea,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Dawdler } from './Dawdler.ts';
import type { Fleet } from './Fleet.ts';
import type { IslandState } from './IslandState.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Beside the shipwright, where boats are called. */
const YARD_DOCK = onQuay('boatDock', 0, -0.8);

/** The place that walks: climbing onto it from a boat, being carried, fishing from it, and getting home. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const ON = DAWDLER.id;
type WaterAt = (
  x: number,
  z: number,
  from: { x: number; z: number },
) => { habitat: string } | undefined;
interface Inside {
  fleet: Fleet;
  state: IslandState;
  aboard: unknown;
}
const inside = (page: Page): Inside => page.server as unknown as Inside;
const walker = (page: Page): Dawdler => inside(page).fleet.dawdler;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A page of a player with these boats. */
async function owner(key: string, ...boats: string[]): Promise<Page> {
  const id = await pages.player(key);
  await pages.store.give(
    id,
    boats.map((boat) => ({ kind: 'boat', id: boat }) as const),
  );
  return pages.join(key);
}

/** Puts a player at the helm of a boat of theirs that lies somewhere round the Dawdler. */
async function sailBeside(page: Page, x: number, z: number, boatId = 'rowboat'): Promise<void> {
  page.stand(YARD_DOCK.x, YARD_DOCK.z);
  const { x: moorX, z: moorZ } = await page.ask<{ x: number; z: number }>(
    ROOM.boat,
    { type: 'call', boatId },
    'called',
  );
  page.stand(moorX, moorZ);
  page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
  await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
  lay(page, x, z);
}

/** Lays a player's boat somewhere round the Dawdler, its bow the way that walks. */
function lay(page: Page, x: number, z: number): void {
  const afloat = inside(page).fleet.of(page.id);
  if (!afloat) throw new Error('No boat');
  const at = walker(page).at;
  afloat.at = { ...toSea(at, x, z), facing: at.facing };
}

async function climb(page: Page): Promise<void> {
  page.room.send(ROOM.boat, { type: 'board', ownerId: ON });
  await until(() => page.seat.aboard?.ownerId === ON, `${page.key} to climb on`);
}

const refused = (page: Page): string | undefined =>
  page.last<Extract<BoatMessage, { type: 'refused' }>>(ROOM.boat, 'refused')?.problem;

/** Moves a player about on the Dawdler, as walking there would. */
const standOn = (page: Page, x: number, z: number, facing = 0): void => {
  page.seat.aboard = { ownerId: ON, on: { x, z, facing, at: performance.now() } };
};

describe('the Dawdler in the room', () => {
  it('is climbed onto from a boat, which it ties up and takes along, and put on the chart', async () => {
    const page = await owner('shell-owner', 'rowboat');
    await sailBeside(page, 40, 0);
    page.room.send(ROOM.boat, { type: 'board', ownerId: ON });
    await until(() => refused(page) === 'away', 'to be too far off');

    lay(page, 10.5, 1);
    page.seat.placed = { ...page.seat.placed, ...toSea(walker(page).at, 10.5, 0) };
    await climb(page);
    // They stand on the ledge on that side, and are carried from now on.
    const { on } = page.seat.aboard ?? { on: { x: 0, z: 0 } };
    expect(on.x).toBeGreaterThan(5.9);
    expect(page.seat.visited).toContain(ON);
    const { fleet } = inside(page);
    expect(fleet.isCarried(page.id)).toBe(true);
    expect(inside(page).state.boats.get(page.id)?.hitch).toBe(1);

    const before = walker(page).at;
    await pause(1300);
    const after = walker(page).at;
    expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeGreaterThan(0.3);
    const { placed, aboard } = page.seat;
    const now = toBoat(walker(page).at, placed.x, placed.z);
    expect(Math.hypot(now.x - (aboard?.on.x ?? 0), now.z - (aboard?.on.z ?? 0))).toBeLessThan(0.5);
    const boat = fleet.of(page.id);
    if (!boat) throw new Error('The boat has gone');
    const lies = hitchedAt(DAWDLER, walker(page).at, boat.boat, 0);
    expect(Math.hypot(boat.at.x - lies.x, boat.at.z - lies.z)).toBeLessThan(0.1);

    // Down the ledge into the boat, and away: the first report casts it off.
    page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
    await until(() => page.seat.aboard?.ownerId === page.id, 'to step down');
    const { x, z, facing } = fleet.of(page.id)?.at ?? { x: 0, z: 0, facing: 0 };
    page.room.send(ROOM.boat, { type: 'sail', x: x + 0.2, z, facing });
    await until(() => !fleet.isCarried(page.id), 'to cast off');
    expect(inside(page).state.boats.get(page.id)?.hitch).toBe(0);
    await page.leave();
  }, 30_000);

  it('takes two at once, one off the boat of the other, and keeps the guest when the boat goes', async () => {
    const host = await owner('shell-host', 'sailing-skiff');
    const guest = await owner('shell-guest');
    await sailBeside(host, -10.5, 1, 'sailing-skiff');
    guest.seat.aboard = { ownerId: host.id, on: { x: 0, z: 0, facing: 0, at: performance.now() } };
    await climb(host);
    // The guest is carried on the deck of a boat that is carried itself.
    const { fleet } = inside(host);
    expect(fleet.isCarried(host.id)).toBe(true);
    const lies = fleet.of(host.id)?.at;
    await until(
      () => Math.hypot(guest.seat.placed.x - (lies?.x ?? 0), 0) < 4,
      'the guest to follow',
    );
    await climb(guest);
    const seen = inside(host).state.players;
    expect([host, guest].map(({ id }) => seen.get(id)?.aboard)).toEqual([ON, ON]);

    // Back on the boat as it goes for good, the guest is put on the Dawdler, not left in the sea.
    guest.room.send(ROOM.boat, { type: 'board', ownerId: host.id });
    await until(() => guest.seat.aboard?.ownerId === host.id, 'the guest to step down');
    await host.leave();
    await until(() => guest.seat.aboard?.ownerId === ON, 'the guest to be put back on');
    await guest.leave();
  }, 30_000);

  it('has a way home for whoever has a boat, and for whoever has none', async () => {
    const caller = await owner('shell-caller', 'rowboat');
    const stranded = await owner('shell-stranded');
    for (const page of [caller, stranded]) standOn(page, 0, 1);
    caller.room.send(ROOM.boat, { type: 'call', boatId: 'rowboat' });
    await until(() => refused(caller) === 'away', 'to be told to go to the bell');
    const { bell } = DAWDLER;
    for (const page of [caller, stranded]) standOn(page, bell.x - 0.5, bell.z + 0.7);
    await caller.ask(ROOM.boat, { type: 'call', boatId: 'rowboat' }, 'called');
    expect(inside(caller).fleet.isCarried(caller.id)).toBe(true);
    stranded.room.send(ROOM.boat, { type: 'home' });
    await until(() => stranded.seat.aboard === undefined, 'to be taken home');
    expect(Math.hypot(stranded.seat.placed.x, stranded.seat.placed.z)).toBeLessThan(60);
    // A player with a boat is not taken: she is only a bell away.
    caller.room.send(ROOM.boat, { type: 'home' });
    await until(() => refused(caller) === 'unknown', 'to be told to sail');
    await caller.leave();
    await stranded.leave();
  }, 30_000);

  it('moves a boat out of its way without calling anybody’s line in', async () => {
    const page = await owner('shell-angler', 'rowboat');
    await sailBeside(page, 0, 9);
    const { fleet } = inside(page);
    const { x, z } = fleet.of(page.id)?.at ?? { x: 0, z: 0 };
    await until(() => {
      const at = fleet.of(page.id)?.at;
      return at !== undefined && Math.hypot(at.x - x, at.z - z) > 1;
    }, 'to be nudged');
    expect(fleet.underWay(page.id, performance.now())).toBe(false);
    const at = fleet.of(page.id)?.at ?? { x: 0, z: 0 };
    const on = toSea({ ...at, facing: fleet.of(page.id)?.at.facing ?? 0 }, 0, -0.9);
    await until(() => Math.hypot(page.seat.placed.x - on.x, page.seat.placed.z - on.z) < 1, 'them');
    await page.leave();
  }, 20_000);

  it('carries a player whose connection has dropped, and has them still when they are back', async () => {
    const page = await owner('shell-dropped');
    standOn(page, 1, 1);
    const { room } = page;
    room.reconnection.enabled = true;
    room.reconnection.minUptime = 0;
    let isBack = false;
    room.onReconnect(() => {
      isBack = true;
    });
    await pause(250);
    const { x, z } = page.seat.placed;
    page.server.clients.getById(page.id)?.leave(CloseCode.MAY_TRY_RECONNECT);
    await until(() => isBack, 'to be back', 15_000);
    await until(
      () => Math.hypot(page.seat.placed.x - x, page.seat.placed.z - z) > 0.3,
      'to be carried on',
    );
    expect(page.seat.aboard).toMatchObject({ ownerId: ON, on: { x: 1, z: 1 } });
    // What the page says of them is still taken: a step on the grass.
    room.send(ROOM.move, { x: 1.2, z: 1, facing: 0, aboard: ON });
    await until(() => Math.abs((page.seat.aboard?.on.x ?? 0) - 1.2) < 0.01, 'the step');
    await page.leave();
  }, 30_000);

  it('is fished from: its pond from the garden, and the water it stirs up from anywhere near', async () => {
    await pages.player('shell-fisher');
    const page = await pages.join('shell-fisher');
    const cast = async (facing: number, power: number): Promise<ServerMessage> => {
      const { placed } = page.seat;
      return page.ask<ServerMessage>(
        ROOM.fishing,
        { type: 'cast', x: placed.x, z: placed.z, facing: walker(page).at.facing + facing, power },
        'fishing',
        'refused',
      );
    };
    standOn(page, 0.4, 1);
    await pause(250);
    expect(await cast(Math.PI, 0.15)).toMatchObject({ type: 'fishing', habitat: 'shell-pond' });
    // Others have the bobber where it lies on the shell, so that it goes along with it.
    const shown = inside(page).state.players.get(page.id);
    expect(Math.hypot(shown?.bobberX ?? 99, (shown?.bobberZ ?? 99) + 2.4)).toBeLessThan(1.2);
    expect(await cast(Math.PI, 1)).toMatchObject({ type: 'refused' });
    standOn(page, 6.6, 0);
    await pause(250);
    expect(await cast(Math.PI / 2, 0.4)).toMatchObject({ habitat: 'stirred-water' });

    // From a boat alongside, the water is the same, and the pond is out of reach.
    page.room.send(ROOM.fishing, { type: 'cancel' });
    const { waterAt } = (page.seat.host as unknown as { options: { waterAt: WaterAt } }).options;
    const pond = toSea(walker(page).at, 0, -2.4);
    expect(waterAt(pond.x, pond.z, pond)?.habitat).toBe('shell-pond');
    delete page.seat.aboard;
    expect(waterAt(pond.x, pond.z, pond)).toBeUndefined();
    await page.leave();
  }, 20_000);

  it('has somebody aboard who can be talked to there and nowhere else', async () => {
    // Far enough for the errand.
    await pages.player('shell-caller-by', undefined, { xp: 5_000_000 });
    const page = await pages.join('shell-caller-by');
    const [gardener] = DAWDLER.people;
    if (!gardener) throw new Error('Nobody aboard');
    const take = { type: 'take', quest: 'a-week-of-crusts' };
    page.stand(gardener.x, gardener.z + 1);
    expect(await page.ask(ROOM.quest, take, 'refused', 'quests')).toMatchObject({
      problem: 'away',
    });
    standOn(page, gardener.x + 0.8, gardener.z - 0.8);
    page.room.send(ROOM.quest, take);
    await until(
      () => [...page.seat.quests.taken].some(({ quest }) => quest === take.quest),
      'the errand',
    );
    await page.leave();
  }, 20_000);
});
