import { CAST_RULES, CAVES, INSIDE_ROOMS, INSIDES } from '@fishly/content';
import {
  type CaveMessage,
  castLanding,
  insideAt,
  pieceOf,
  ROOM,
  type ServerMessage,
  thresholdsOf,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** The caves under the old islands, through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());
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
const roomOf = (page: Page): string | undefined =>
  insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;
/** Stands before a door out in the world and asks it to open. */
const knock = (page: Page, id: string): void => {
  const out = doors.find((one) => one.door.id === id && one.side === 'b')?.to;
  if (!out) throw new Error(id);
  page.stand(out.x, out.z);
  page.room.send(ROOM.door, { type: 'through', door: id, side: 'a' });
};
/** A fish is theirs, as the room hears of it once one has been landed. */
const landIn = (page: Page, habitat: string): void => {
  const { caves } = page.server as unknown as {
    caves: { landed(seat: unknown, water: object): void };
  };
  caves.landed(page.seat, { area: CAVES.area, habitat });
};
const standAt = (page: Page, id: string): void => {
  const piece = pieceOf(CAVES, id);
  if (!piece) throw new Error(id);
  page.stand(piece.x, piece.z);
};

describe('the First Rods', () => {
  it('opens to the rod everybody has, and says so once', async () => {
    const page = await join('cave-first');
    knock(page, 'rods-door');
    await until(() => page.count(ROOM.caves, 'shown') === 1, 'the door');
    expect(roomOf(page)).toBe('first-rods');
    expect(page.last(ROOM.caves, 'shown')).toMatchObject({ rod: 'driftwood-rod' });
    knock(page, 'rods-door');
    await until(() => roomOf(page) === 'first-rods', 'the cave again');
    expect(page.count(ROOM.caves, 'shown')).toBe(1);
  });

  it('takes a first rod and no other', async () => {
    const page = await join('cave-rods');
    page.room.send(ROOM.clock, { give: { rod: 'quayside-rod' } });
    await until(() => page.seat.bag.owns('quayside-rod'), 'the rod');
    knock(page, 'rods-door');
    await until(() => roomOf(page) === 'first-rods', 'the cave');
    const { x, z } = page.seat.placed;
    const throwIt = async (rodId: string) => {
      page.room.send(ROOM.fishing, { type: 'equip', rodId });
      // Far enough to come down in the pool, wherever the door is.
      for (const power of [0, 0.2, 0.4, 0.6]) {
        const spot = castLanding(x, z, Math.PI, power, CAST_RULES);
        const { walk } = page.server as unknown as {
          walk: { waterAt(x: number, z: number): unknown };
        };
        if (!walk.waterAt(spot.x, spot.z)) continue;
        return page.ask<ServerMessage>(
          ROOM.fishing,
          { type: 'cast', x, z, facing: Math.PI, power },
          'refused',
          'fishing',
        );
      }
      throw new Error('no cast from the door reaches the water');
    };
    expect(await throwIt('quayside-rod')).toMatchObject({ type: 'refused' });
    expect(await throwIt('driftwood-rod')).toMatchObject({
      type: 'fishing',
      habitat: 'first-water',
    });
  });

  it('gives the stern lamp up after five fish, and pays for it once', async () => {
    const page = await join('cave-lamp');
    standAt(page, 'stern-lamp');
    const pull = { type: 'pull', piece: 'stern-lamp' };
    expect(await page.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'held',
    });
    for (let i = 0; i < CAVES.first.tugs; i++) landIn(page, 'first-water');
    const before = page.seat.bag.view().coins;
    const freed = await page.ask<CaveMessage>(ROOM.caves, pull, 'freed');
    const pay = pieceOf(CAVES, 'stern-lamp')?.pay;
    expect(freed).toMatchObject({ piece: 'stern-lamp', ...pay });
    expect(page.seat.bag.view().coins).toBe(before + (pay?.coins ?? 0));
    expect(await page.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'free',
    });
    // It is kept, and so are the coins.
    await page.leave();
    const again = await join('cave-lamp');
    expect(again.last(ROOM.caves, 'deeds')).toMatchObject({ freed: ['stern-lamp'], tugs: 5 });
    expect(again.seat.bag.view().coins).toBe(before + (pay?.coins ?? 0));
    standAt(again, 'stern-lamp');
    expect(await again.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'free',
    });
  });

  it('gives nothing to somebody who is not there', async () => {
    const page = await join('cave-away');
    for (let i = 0; i < CAVES.first.tugs; i++) landIn(page, 'first-water');
    const pull = { type: 'pull', piece: 'stern-lamp' };
    expect(await page.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'away',
    });
  });
});
