import { onQuay, RAFTMARKET } from '@fishly/content';
import {
  type BoatMessage,
  hitchedAt,
  type QuestMessage,
  ROOM,
  type SwapMessage,
  toBoat,
  toSea,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Fleet } from './Fleet.ts';
import type { IslandState } from './IslandState.ts';
import type { Raftmarket } from './Raftmarket.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Beside the shipwright, where boats are called. */
const YARD_DOCK = onQuay('boatDock', 0, -0.8);

/** The rafts in a real room: coming aboard, what happens to everybody as they cast off, and the stalls. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const ON = RAFTMARKET.id;
interface Inside {
  fleet: Fleet;
  state: IslandState;
}
const inside = (page: Page): Inside => page.server as unknown as Inside;
const rafts = (page: Page): Raftmarket => inside(page).fleet.raftmarket;

async function owner(key: string, ...boats: string[]): Promise<Page> {
  const id = await pages.player(key);
  await pages.store.give(
    id,
    boats.map((boat) => ({ kind: 'boat', id: boat }) as const),
  );
  return pages.join(key);
}

/** Lays a player's boat somewhere round the rafts. */
function lay(page: Page, x: number, z: number): void {
  const afloat = inside(page).fleet.of(page.id);
  if (!afloat) throw new Error('No boat');
  const { at } = rafts(page);
  afloat.at = { ...toSea(at, x, z), facing: at.facing };
}

/** Puts a player at the helm of a boat of theirs that lies beside the rafts. */
async function sailBeside(page: Page, x: number, z: number): Promise<void> {
  page.stand(YARD_DOCK.x, YARD_DOCK.z);
  const { x: moorX, z: moorZ } = await page.ask<{ x: number; z: number }>(
    ROOM.boat,
    { type: 'call', boatId: 'rowboat' },
    'called',
  );
  page.stand(moorX, moorZ);
  page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
  await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
  lay(page, x, z);
}

async function climb(page: Page): Promise<void> {
  page.room.send(ROOM.boat, { type: 'board', ownerId: ON });
  await until(() => page.seat.aboard?.ownerId === ON, `${page.key} to come aboard`);
}

const refused = (page: Page): string | undefined =>
  page.last<Extract<BoatMessage, { type: 'refused' }>>(ROOM.boat, 'refused')?.problem;
const standOn = (page: Page, x: number, z: number): void => {
  page.seat.aboard = { ownerId: ON, on: { x, z, facing: 0, at: performance.now() } };
};
/** Has the rafts cast off now, and waits until the room has gone along. */
async function castOff(page: Page): Promise<void> {
  const before = inside(page).state.raft;
  page.room.send(ROOM.clock, { raft: 1 });
  await until(() => inside(page).state.raft === before + 1, 'the rafts to cast off');
}
/** Where a player is, from the middle of the rafts. */
const onRafts = (page: Page): { x: number; z: number } => {
  const { x, z } = page.seat.placed;
  return toBoat(rafts(page).at, x, z);
};

describe('Raftmarket in the room', () => {
  it('is where the time says, tells the pages, and is boarded from a boat', async () => {
    const page = await owner('raft-owner', 'rowboat');
    const { state } = inside(page);
    expect(state.raft).toBe(rafts(page).stay.number);
    expect(state.raftLeft).toBeGreaterThan(0);
    await sailBeside(page, 60, 0);
    page.room.send(ROOM.boat, { type: 'board', ownerId: ON });
    await until(() => refused(page) === 'away', 'to be too far off');
    lay(page, 11.6, 1);
    await climb(page);
    expect(page.seat.visited).toContain(ON);
    // The boat is tied up to the rafts, and not to the Dawdler.
    const { fleet } = inside(page);
    expect(fleet.carrierOf(page.id)).toBe(fleet.raftmarket);
    expect(state.boats.get(page.id)?.hitch).toBe(21);
  });

  it('takes everybody along as it casts off, with their boats, their guests and what they fish for', async () => {
    const [owns, guest, bystander] = [
      await owner('raft-goer', 'rowboat'),
      await pages.join('raft-guest'),
      await owner('raft-bystander', 'rowboat'),
    ];
    await sailBeside(owns, 11.6, 0);
    // Somebody sits in the boat while its owner goes to the stalls.
    guest.seat.aboard = {
      ownerId: owns.id,
      on: { x: 0, z: -0.6, facing: 0, at: performance.now() },
    };
    await climb(owns);
    await sailBeside(bystander, 14, -4);
    const held = owns.land();
    standOn(owns, 0.4, 5.4);
    await until(
      () => Math.hypot(onRafts(owns).x - 0.4, onRafts(owns).z - 5.4) < 0.2,
      'to be there',
    );
    // A line is out in the shade of the rafts.
    owns.room.send(ROOM.fishing, { type: 'cast', ...owns.seat.placed, facing: 0, power: 0.2 });
    await until(() => !owns.seat.host.idle, 'a line in the water');

    const before = { ...rafts(owns).at };
    const lay_ = { ...(inside(bystander).fleet.of(bystander.id)?.at ?? { x: 0, z: 0 }) };
    await castOff(owns);
    const { at } = rafts(owns);
    expect(Math.hypot(at.x - before.x, at.z - before.z)).toBeGreaterThan(80);

    // On the rafts, where they stood, with the line still out and the fish still in the bag.
    await until(
      () => Math.hypot(onRafts(owns).x - 0.4, onRafts(owns).z - 5.4) < 0.2,
      'to go along',
    );
    expect(owns.seat.aboard).toMatchObject({ ownerId: ON });
    expect(owns.seat.host.idle).toBe(false);
    expect(owns.seat.bag.fishOf(held)).toBeDefined();
    // The boat with the guest in it is tied up where it was tied up.
    const { fleet } = inside(owns);
    const boat = fleet.of(owns.id);
    if (!boat?.hitch) throw new Error('The boat is not tied up');
    const lies = hitchedAt(RAFTMARKET, at, boat.boat, boat.hitch.spot);
    expect(Math.hypot(boat.at.x - lies.x, boat.at.z - lies.z)).toBeLessThan(0.1);
    await until(() => Math.hypot(guest.seat.placed.x - lies.x, guest.seat.placed.z - lies.z) < 3);
    // Whoever only lay beside them is where they lay.
    const still = fleet.of(bystander.id)?.at;
    expect(Math.hypot((still?.x ?? 0) - lay_.x, (still?.z ?? 0) - lay_.z)).toBeLessThan(0.5);

    // And a player without a boat gets home from any berth, by the bell.
    standOn(guest, RAFTMARKET.bell.x, RAFTMARKET.bell.z);
    guest.room.send(ROOM.boat, { type: 'home' });
    await until(() => guest.seat.aboard === undefined, 'the guest to be home');
    expect(Math.hypot(guest.seat.placed.x, guest.seat.placed.z)).toBeLessThan(60);
  }, 20_000);

  it('moves a boat aside that lies where it ties up, and calls one to its bell', async () => {
    const page = await owner('raft-in-the-way', 'rowboat');
    await sailBeside(page, 60, 0);
    const { fleet } = inside(page);
    const afloat = fleet.of(page.id);
    if (!afloat) throw new Error('No boat');
    // Right where the rafts will be.
    const { berths } = RAFTMARKET;
    const next = berths[(rafts(page).stay.number + 1) % berths.length];
    if (!next) throw new Error('No berth');
    afloat.at = { x: next.x + 1, z: next.z, facing: 0 };
    await castOff(page);
    await until(() => {
      const at = fleet.of(page.id)?.at ?? { x: 0, z: 0 };
      return Math.hypot(at.x - next.x, at.z - next.z) > 9;
    }, 'the boat to be pushed aside');
    expect(page.seat.aboard?.ownerId).toBe(page.id);

    standOn(page, RAFTMARKET.bell.x, RAFTMARKET.bell.z);
    await page.ask(ROOM.boat, { type: 'call', boatId: 'rowboat' }, 'called');
    expect(fleet.carrierOf(page.id)).toBe(fleet.raftmarket);
    standOn(page, 0.4, 5.4);
    page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
    await until(() => page.seat.aboard?.ownerId === page.id, 'to be back aboard');
    // As the helm is taken it casts off by itself.
    const at = fleet.of(page.id)?.at;
    if (!at) throw new Error('No boat');
    await new Promise((resolve) => setTimeout(resolve, 200));
    page.room.send(ROOM.boat, { type: 'sail', x: at.x + 0.4, z: at.z, facing: at.facing });
    await until(() => !fleet.isCarried(page.id), 'to cast off');
  }, 20_000);
});

describe('the stalls of Raftmarket', () => {
  const swapOf = (id: string) => {
    const swap = RAFTMARKET.swaps.find((one) => one.id === id);
    if (!swap) throw new Error(`No ${id}`);
    return swap;
  };
  const at = (page: Page, person: string): void => {
    const keeper = RAFTMARKET.people.find(({ id }) => id === person);
    if (!keeper) throw new Error(`No ${person}`);
    standOn(page, keeper.x + 0.9, keeper.z + 0.9);
  };
  const ask = (page: Page, swap: string, stay = rafts(page).stay.number) =>
    page.ask<SwapMessage>(ROOM.swap, { swap, stay }, 'swapped', 'refused');

  it('give bait for the fish they want today, take those, and take no others', async () => {
    const page = await pages.join('raft-baiter');
    const swap = swapOf('minnows');
    const want = rafts(page).wants(swap);
    const coins = page.seat.bag.coins;
    const kept = page.land({ fishId: want.fish, grams: 700, shiny: true });
    for (let i = 1; i < want.count; i++) page.land({ fishId: want.fish, grams: 500 + i });
    const other = page.land({ fishId: 'dock-sprat' });

    page.seat.aboard = { ownerId: ON, on: { x: 0.4, z: 5.4, facing: 0, at: performance.now() } };
    expect(await ask(page, 'minnows')).toMatchObject({ problem: 'away' });
    at(page, 'dilly');
    // The Shiny one does not count, and is not taken.
    expect(await ask(page, 'minnows')).toMatchObject({ problem: 'fish' });
    page.land({ fishId: want.fish, grams: 640 });
    expect(await ask(page, 'minnows', rafts(page).stay.number - 1)).toMatchObject({
      problem: 'changed',
    });
    expect(await ask(page, 'minnows')).toEqual({ type: 'swapped', swap: 'minnows' });
    expect(page.seat.bag.baitCount('silver-minnow')).toBe(swap.gives.count);
    expect(
      page.seat.bag
        .view()
        .fish.map(({ id }) => id)
        .sort(),
    ).toEqual([kept, other].sort());
    expect(page.seat.bag.coins).toBe(coins);
    // Saved, both halves of it.
    const saved = await pages.store.devPlayer('raft-baiter', 'driftwood-rod');
    expect(saved.baits['silver-minnow']).toBe(swap.gives.count);
    expect(saved.fish).toHaveLength(2);
    expect(await ask(page, 'minnows')).toMatchObject({ problem: 'fish' });
  });

  it('give a bobber once and a decoration as often as asked', async () => {
    const page = await pages.join('raft-collector');
    const bring = (id: string): void => {
      const want = rafts(page).wants(swapOf(id));
      for (let i = 0; i < want.count; i++) page.land({ fishId: want.fish, grams: 900 + i });
    };
    at(page, 'juno');
    bring('teapot');
    bring('teapot');
    expect(await ask(page, 'teapot')).toMatchObject({ type: 'swapped' });
    expect(page.seat.bag.hasBobber('mended-teapot')).toBe(true);
    expect(await ask(page, 'teapot')).toMatchObject({ problem: 'owned' });
    // The other stall is another stall.
    expect(await ask(page, 'lanterns')).toMatchObject({ problem: 'away' });
    at(page, 'osric');
    for (let i = 0; i < 2; i++) {
      bring('lanterns');
      expect(await ask(page, 'lanterns')).toMatchObject({ type: 'swapped' });
    }
    const saved = await pages.store.devPlayer('raft-collector', 'driftwood-rod');
    expect(saved.bobbers).toContain('mended-teapot');
    expect(saved.hall.decor.filter((id) => id === 'festoon')).toHaveLength(2);
  });

  it('has a cat that is fed only there', async () => {
    // Far enough for the errand.
    await pages.player('raft-cat-friend', undefined, { xp: 5_000_000 });
    const page = await pages.join('raft-cat-friend');
    const quest = 'the-cats-share';
    page.stand(0, 0);
    const take = () =>
      page.ask<QuestMessage>(ROOM.quest, { type: 'take', quest }, 'quests', 'refused');
    expect(await take()).toMatchObject({ type: 'refused' });
    at(page, 'juno');
    expect(await take()).toMatchObject({ type: 'quests' });
    for (let i = 0; i < 4; i++) page.land({ fishId: 'fenderfish', grams: 400 + i });
    await page.ask<QuestMessage>(ROOM.quest, { type: 'tell', quest }, 'done');
    expect(page.seat.bag.hasBobber('stowaway')).toBe(true);
  });
});
