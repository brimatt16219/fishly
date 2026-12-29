import { onQuay, SEA, SEA_MAP, SLEEPER } from '@fishly/content';
import { turned } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { ROOM, type ServerMessage, WalkMap, WOULD_BURN } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ledger } from '../db/schema.ts';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Emberjaw Caldera through a real room: who may fish in lava, what it gives, and the lullaby. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const walk = new WalkMap(SEA_MAP);
const place = SEA.places.find(({ id }) => id === 'emberjaw-caldera') ?? { x: 0, z: 0 };
/** A spot as the island's file writes it: his chin at +z, his brow at -z. */
const at = (x: number, z: number) => {
  const [toX, toZ] = turned(x, z);
  return { x: place.x + toX, z: place.z + toZ };
};
/** By the throat, facing it: up the first picture. */
const EDGE = at(2.2, 2.7);
const TO_THROAT = (-3 * Math.PI) / 4;

const cast = (page: Page, from: { x: number; z: number }, facing: number) => {
  page.stand(from.x, from.z);
  const request = { type: 'cast', ...from, facing, power: 0.3 };
  return page.ask<ServerMessage>(ROOM.fishing, request, 'fishing', 'refused');
};
const hourIs = async (page: Page, hour: number): Promise<void> => {
  page.room.send(ROOM.clock, { hour, paused: true });
  const { state } = page.server;
  await until(() => Math.abs(state.hour - hour) < 0.01, `${hour} o'clock`);
};
const water = (page: Page, spot: { x: number; z: number }): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: {
      options: {
        waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
      };
    };
  };
  return host.options.waterAt(spot.x, spot.z, spot);
};

describe('a cast into the lava of Emberjaw', () => {
  it('is refused with a rod that is not heat-proof, says why, and costs nothing', async () => {
    const page = await pages.join('scorched');
    page.seat.bag.paid({ coins: 0, bait: { id: 'lugworm', count: 3 } });
    expect(await cast(page, EDGE, TO_THROAT)).toEqual({ type: 'refused', reason: WOULD_BURN });
    expect(page.server.state.players.get(page.id)?.line).toBe('stowed');
    expect(page.seat.bag.view().baits.find(({ id }) => id === 'lugworm')?.count).toBe(3);
    // The sea off his shore takes the same rod.
    const shore = at(8, 41.6);
    expect(await cast(page, shore, Math.PI / 4)).toMatchObject({ habitat: 'warm-shore' });
  });

  it('is fished with one that is, even by the rod taken up a moment before', async () => {
    const page = await pages.join('tempered');
    page.seat.bag.gotGear('rod', 'pothook-rod');
    page.stand(EDGE.x, EDGE.z);
    await page.ask(ROOM.fishing, { type: 'equip', rodId: 'pothook-rod' }, 'equipped');
    expect(await cast(page, EDGE, TO_THROAT)).toEqual({ type: 'fishing', habitat: 'throat' });
    // Back to the first rod, which the room refuses again whatever the page believes.
    page.room.send(ROOM.fishing, { type: 'cancel' });
    await page.ask(ROOM.fishing, { type: 'equip', rodId: 'driftwood-rod' }, 'equipped');
    expect(await cast(page, EDGE, TO_THROAT)).toMatchObject({ type: 'refused' });
  });

  it('brings gold that is paid once, with a line in the ledger, and is no part of the fish', async () => {
    const page = await pages.join('gilded-one');
    const before = page.seat.bag.coins;
    const itemId = page.land({ fishId: 'hiccup', grams: 200, gold: 64 });
    expect(page.seat.bag.coins).toBe(before + 64);
    const lines = () =>
      pages.database.db.select().from(ledger).where(eq(ledger.playerId, page.playerId));
    await until(async () => (await lines()).length > 0, 'the ledger');
    expect(await lines()).toMatchObject([{ change: 64, reason: 'gold out of the lava' }]);
    const saved = await pages.store.load(page.playerId);
    expect(saved.coins).toBe(before + 64);
    expect(saved.fish.find(({ id }) => id === itemId)).toBeDefined();
    expect(JSON.stringify(saved.fish)).not.toContain('gold');
  });

  it('is no place for a trap', async () => {
    const page = await pages.join('potted-in');
    const { traps } = page.seat as unknown as {
      traps: { set: (...args: unknown[]) => { ok: boolean; problem?: string } };
    };
    const kind = CONTENT.traps.kinds[0]?.id;
    const spot = at(3, -4);
    expect(traps.set(kind, spot, undefined, 100, 0)).toEqual({ ok: false, problem: 'water' });
  });
});

describe('a player on Emberjaw', () => {
  it('is put back on firm ground by the room when their page says they stand in the lava', async () => {
    const page = await pages.join('dipped-in');
    page.stand(EDGE.x, EDGE.z);
    const lava = at(2.2, 0.6);
    expect(walk.inLava(lava.x, lava.z)).toBe(true);
    page.room.send(ROOM.move, { ...lava, facing: 0 });
    await until(() => (page.heard[ROOM.move]?.length ?? 0) > 0, 'to be put back');
    const { placed } = page.seat;
    expect(walk.inLava(placed.x, placed.z)).toBe(false);
    expect(placed).toMatchObject({ x: EDGE.x, z: EDGE.z });
  });

  it('comes back to the game on firm ground, wherever they left it', async () => {
    const page = await pages.join('returned');
    page.stand(EDGE.x, EDGE.z);
    await page.leave();
    const again = await pages.join('returned');
    const { x, z } = again.seat.placed;
    expect(walk.fits(x, z)).toBe(true);
    expect(walk.inLava(x, z)).toBe(false);
  });
});

describe('the lullaby', () => {
  const strike = async (page: Page, anvil: number) => {
    const spot = SLEEPER.anvils[anvil] ?? { x: 0, z: 0 };
    page.stand(spot.x, spot.z);
    page.room.send(ROOM.isle, { type: 'strike', anvil });
  };

  it('is played by whoever is there, one after another, and makes fish bite sooner for all', async () => {
    const [one, other] = [await pages.join('hammerer'), await pages.join('tongs-too')];
    const { state } = one.server;
    const lava = at(3, -4);
    await hourIs(one, 4.1);
    expect(water(other, lava)?.wait).toBeUndefined();
    // The wrong anvil, and the right one from too far away.
    await strike(one, 3);
    one.stand(EDGE.x, EDGE.z);
    one.room.send(ROOM.isle, { type: 'strike', anvil: 0 });
    for (const [i, anvil] of SLEEPER.tune.entries()) {
      expect(state.sighs).toBe(false);
      await strike(i % 2 ? other : one, anvil);
      await until(() => state.lullaby === i + 1, `stroke ${i + 1}`);
    }
    expect(state.sighs).toBe(true);
    for (const page of [one, other]) {
      expect(water(page, lava)).toMatchObject({ liquid: 'lava', wait: SLEEPER.wait });
      expect(water(page, at(-6, 53))).toMatchObject({ wait: SLEEPER.wait });
      expect(water(page, onQuay('pier', 0, 26))?.wait).toBeUndefined();
    }
    // Played out, it cannot be played on, and it begins again the next time he stirs.
    await strike(one, 0);
    await hourIs(one, 9);
    await until(() => state.lullaby === 0, 'the lullaby to be over');
    await strike(one, 0);
    await hourIs(one, 12.2);
    expect(state.lullaby).toBe(0);
  });
});

describe('the shrine between his brows', () => {
  it('hears the wishes that the shrine of the Fen hears, and only from beside it', async () => {
    const page = await pages.join('whispers');
    page.room.send(ROOM.clock, { weather: 'clear' });
    await until(() => page.server.state.weather === 'clear', 'a clear sky');
    page.stand(EDGE.x, EDGE.z);
    expect(
      await page.ask(ROOM.shrine, { type: 'offer', wish: 'rain', fish: [] }, 'refused'),
    ).toMatchObject({ problem: 'away' });
    const [shrine] = CONTENT.shrine.elsewhere;
    if (!shrine) throw new Error('No shrine');
    expect(walk.fits(shrine.x, shrine.z)).toBe(true);
    page.stand(shrine.x, shrine.z);
    await page.ask(ROOM.shrine, { type: 'look' }, 'shrine');
    expect(
      await page.ask(ROOM.shrine, { type: 'offer', wish: 'rain', fish: [] }, 'refused'),
    ).toMatchObject({ problem: 'coins' });
  });
});
