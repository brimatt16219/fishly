import { CANDLEMOUTH_RULES as CANDLE, INSIDE_ROOMS } from '@fishly/content';
import { comesOut, insideAt, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Candlemouth through a real room: boats through its gates, and the lamps that change its waters. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const roomOf = ({ x, z }: { x: number; z: number }) => insideAt(INSIDE_ROOMS, x, z)?.room.id;
const gate = (id: string) => {
  const found = CANDLE.gates.find((one) => one.id === id);
  if (!found) throw new Error(id);
  return found;
};
interface Inner {
  fleet: {
    carry: (id: string, at: object, now: number) => void;
    of: (id: string) => { boat: { id: string; length: number }; at: { x: number; z: number } };
  };
}
const fleetOf = (page: Page) => (page.server as unknown as Inner).fleet;
const boatAt = (page: Page) => fleetOf(page).of(page.id).at;

const float = async (page: Page, boat: string, at: { x: number; z: number }): Promise<void> => {
  page.room.send(ROOM.clock, { afloat: { boat, x: at.x, z: at.z } });
  await until(() => fleetOf(page).of(page.id)?.boat.id === boat && !!page.seat.aboard, 'a boat');
};
/** Has the bow of a player's boat in one end of a gate, as its page would say it. */
const goThrough = async (page: Page, id: string, from: 'a' | 'b' = 'a'): Promise<void> => {
  const side = gate(id)[from];
  const { boat } = fleetOf(page).of(page.id);
  const turn = (side.way / 180) * Math.PI;
  // Half a metre short of it, whole, and heading for it.
  const back = boat.length / 2 + 0.5;
  const at = { x: side.x - Math.sin(turn) * back, z: side.z - Math.cos(turn) * back };
  fleetOf(page).carry(page.id, { ...at, facing: turn }, performance.now());
  page.room.send(ROOM.boat, { type: 'sail', ...at, facing: turn });
  await wait(250);
};
const waterAt = (page: Page, x: number, z: number) =>
  (
    page.seat as unknown as {
      host: { options: { waterAt: (x: number, z: number, from: object) => Water | undefined } };
    }
  ).host.options.waterAt(x, z, page.seat.placed);
const mid = (id: string) => {
  const found = INSIDE_ROOMS.find(({ room }) => room.id === id)?.sea;
  if (!found) throw new Error(id);
  return found;
};

describe('the gates of Candlemouth', () => {
  it('take a boat in with everybody aboard, and on, and out again', async () => {
    const [owner, guest] = [await pages.join('skipper'), await pages.join('guest')];
    const { a } = gate('candle-slit');
    await float(owner, 'fishing-boat', { x: a.x, z: a.z + 30 });
    const at = boatAt(owner);
    guest.seat.aboard = {
      ownerId: owner.id,
      on: { x: 0, z: 0, facing: 0, at: 0 },
    };
    expect(at.z).toBeGreaterThan(a.z);
    await goThrough(owner, 'candle-slit');
    expect(roomOf(boatAt(owner))).toBe('candle-drip');
    expect(roomOf(owner.seat.placed)).toBe('candle-drip');
    expect(roomOf(guest.seat.placed)).toBe('candle-drip');
    for (const page of [owner, guest]) expect(page.count(ROOM.candle, 'through')).toBe(1);
    expect(owner.seat.visited).toContain('candlemouth');
    // What its page still says of the sea outside is past, and moves nothing.
    const inside = boatAt(owner);
    owner.room.send(ROOM.boat, { type: 'sail', x: a.x, z: a.z + 8, facing: Math.PI });
    await wait(200);
    expect(boatAt(owner)).toEqual(inside);
    await goThrough(owner, 'candle-first');
    expect(roomOf(boatAt(owner))).toBe('candle-stubs');
    await goThrough(owner, 'candle-first', 'b');
    expect(roomOf(boatAt(owner))).toBe('candle-drip');
    await goThrough(owner, 'candle-slit', 'b');
    expect(roomOf(boatAt(owner))).toBeUndefined();
    expect(Math.hypot(boatAt(owner).x - a.x, boatAt(owner).z - a.z)).toBeLessThan(12);
  }, 30_000);

  it('turn away what is too large, and whoever has not leant on the wall', async () => {
    const page = await pages.join('admiral');
    const { a } = gate('candle-slit');
    for (const [boat, why] of [
      ['old-galleon', 'long'],
      ['layer-cake', 'broad'],
    ] as const) {
      await float(page, boat, { x: a.x, z: a.z + 30 });
      await goThrough(page, 'candle-slit');
      expect(roomOf(boatAt(page)), boat).toBeUndefined();
      expect(page.heard[ROOM.candle]?.at(-1)).toMatchObject({ type: 'stopped', why });
      await wait(6100);
    }
    const burn = comesOut(CANDLE, { length: 4.1 }, gate('candle-third').b);
    await float(page, 'rowboat', burn);
    await goThrough(page, 'candle-warm');
    expect(roomOf(boatAt(page))).toBe('candle-burn');
    expect(page.heard[ROOM.candle]?.at(-1)).toMatchObject({ type: 'stopped', why: 'shut' });
    page.room.send(ROOM.clock, { quest: 'a-warm-wall', step: 5 });
    await wait(300);
    await goThrough(page, 'candle-warm');
    expect(roomOf(boatAt(page))).toBe('candle-comb');
    // The way back is never shut.
    await goThrough(page, 'candle-warm', 'b');
    expect(roomOf(boatAt(page))).toBe('candle-burn');
  }, 40_000);
});

describe('the lamps', () => {
  it('cost coins once, hang from the boat, and change the water for all aboard', async () => {
    const page = await pages.join('buyer');
    const { shelf } = CANDLE;
    const price = CANDLE.lamps.find(({ id }) => id === 'moss')?.price ?? 0;
    page.stand(shelf.x, shelf.z + 0.6);
    const before = page.seat.bag.view().coins;
    page.room.send(ROOM.candle, { type: 'hang', lamp: 'moss' });
    await until(() => page.count(ROOM.candle, 'refused') === 1, 'no');
    if (before < price) {
      page.room.send(ROOM.candle, { type: 'buy', lamp: 'moss' });
      await until(() => page.count(ROOM.candle, 'refused') === 2, 'too dear');
      page.seat.bag.refund(price);
    }
    const had = page.seat.bag.view().coins;
    page.room.send(ROOM.candle, { type: 'buy', lamp: 'moss' });
    await until(() => page.count(ROOM.candle, 'bought') === 1, 'a lamp');
    expect(page.seat.bag.view().coins).toBe(had - price);
    page.room.send(ROOM.candle, { type: 'buy', lamp: 'moss' });
    await wait(200);
    expect(page.seat.bag.view().coins).toBe(had - price);
    expect(page.heard[ROOM.candle]?.at(-1)).toMatchObject({ problem: 'owned' });

    // On the ledge one fishes by tallow, whatever hangs from the boat.
    const drip = mid('candle-drip');
    expect(waterAt(page, drip.x, drip.z + 2)?.habitat).toBe('drip');
    await float(page, 'rowboat', { x: drip.x, z: drip.z - 4 });
    expect(page.server.state.boats.get(page.id)?.lamp).toBe('moss');
    expect(waterAt(page, drip.x, drip.z + 2)?.habitat).toBe('drip-moss');
    page.room.send(ROOM.candle, { type: 'hang', lamp: 'tallow' });
    await until(() => page.server.state.boats.get(page.id)?.lamp === 'tallow', 'tallow');
    expect(waterAt(page, drip.x, drip.z + 2)?.habitat).toBe('drip');
  }, 30_000);
});

describe('the stubs', () => {
  it('are lit one by one for everybody, and then hurry the fish', async () => {
    const [page, other] = [await pages.join('lighter'), await pages.join('watcher')];
    const stubs = mid('candle-stubs');
    expect(waterAt(page, stubs.x, stubs.z + 4)?.wait ?? 1).toBe(1);
    page.room.send(ROOM.candle, { type: 'light' });
    await until(() => page.count(ROOM.candle, 'refused') === 1, 'too far');
    for (const [i, spot] of CANDLE.wicks.spots.entries()) {
      page.stand(spot.x + 1.5, spot.z);
      page.room.send(ROOM.candle, { type: 'light' });
      await until(() => {
        const last = other.heard[ROOM.candle]?.at(-1) as { lit?: boolean[] } | undefined;
        return last?.lit?.filter(Boolean).length === i + 1;
      }, `stub ${i}`);
    }
    expect(waterAt(page, stubs.x, stubs.z + 4)?.wait).toBe(CANDLE.wicks.wait);
    expect(other.heard[ROOM.candle]?.at(-1)?.all).toBeGreaterThan(CANDLE.wicks.lasts - 5);
  }, 30_000);
});

describe('whoever leaves in there', () => {
  it('leaves a seal in the wall that others see', async () => {
    const [page, other] = [await pages.join('sealer'), await pages.join('reader')];
    page.stand(CANDLE.seals.x, CANDLE.seals.z);
    page.room.send(ROOM.candle, { type: 'seal' });
    await until(() => other.count(ROOM.candle, 'seals') > 1, 'a seal');
    const { name } = page.server.state.players.get(page.id) ?? {};
    expect(other.heard[ROOM.candle]?.at(-1)).toEqual({ type: 'seals', names: [name] });
  }, 20_000);
});
