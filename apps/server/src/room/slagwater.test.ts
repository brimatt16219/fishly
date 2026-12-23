import { CRUST, SEA_MAP } from '@fishly/content';
import { inCut } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { ROOM, type ServerMessage, WalkMap, WOULD_BURN } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Slagwater Cut through a real room: who may cast where, and what a crack does to a line as it shuts. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const walk = new WalkMap(SEA_MAP);
/** By the hot side of the path, across from the crack in the middle of its west half. */
const crack = CRUST.cracks.find(({ id }) => id === 'middle-west') ?? { x: 0, z: 0, first: 0 };
const EDGE = inCut(-4.6, 0.4);

const hourIs = async (page: Page, hour: number): Promise<void> => {
  page.room.send(ROOM.clock, { hour, paused: true });
  const { state } = page.server;
  await until(() => Math.abs(state.hour - hour) < 0.01, `${hour} o'clock`);
};
/** Throws a line from one spot so that it lands on another. */
const cast = (page: Page, from: { x: number; z: number }, to: { x: number; z: number }) => {
  page.stand(from.x, from.z);
  const { least, most } = CONTENT.cast.distance;
  const [dx, dz] = [to.x - from.x, to.z - from.z];
  const power = (Math.hypot(dx, dz) - least) / (most - least);
  const request = { type: 'cast', ...from, facing: Math.atan2(dx, dz), power };
  return page.ask<ServerMessage>(ROOM.fishing, request, 'fishing', 'refused');
};
const withPothook = async (page: Page): Promise<void> => {
  page.seat.bag.gotGear('rod', 'pothook-rod');
  page.stand(EDGE.x, EDGE.z);
  await page.ask(ROOM.fishing, { type: 'equip', rodId: 'pothook-rod' }, 'equipped');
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

describe('a cast at Slagwater Cut', () => {
  it('goes into an open crack with a heat-proof rod, and not onto the crust', async () => {
    expect(walk.fits(EDGE.x, EDGE.z)).toBe(true);
    const page = await pages.join('crust-one');
    await withPothook(page);
    await hourIs(page, crack.first + 0.3);
    expect(await cast(page, EDGE, crack)).toEqual({ type: 'fishing', habitat: 'red-cracks' });
    page.room.send(ROOM.fishing, { type: 'cancel' });
    // The same spot once it has shut, whatever the page believes.
    await hourIs(page, crack.first + 2);
    expect(await cast(page, EDGE, crack)).toEqual({ type: 'refused', reason: CRUST.covered });
    // And beside it, where there never is a crack.
    await hourIs(page, crack.first + 0.3);
    expect(await cast(page, EDGE, inCut(0.4, -4.6))).toMatchObject({ reason: CRUST.covered });
  });

  it('burns any other rod, which has the sea to fish on the other side of the path', async () => {
    const page = await pages.join('crust-two');
    await hourIs(page, crack.first + 0.3);
    expect(await cast(page, EDGE, crack)).toEqual({ type: 'refused', reason: WOULD_BURN });
    const [drip] = CRUST.drips.spots;
    if (!drip) throw new Error('Nothing drips');
    const by = inCut(-9.6, 4.8);
    expect(await cast(page, by, drip)).toMatchObject({ habitat: 'quench' });
    // Fish come sooner where it has just dripped, and only there.
    await hourIs(page, 0.2);
    expect(water(page, drip)).toMatchObject({ habitat: 'quench', wait: CRUST.drips.wait });
    expect(water(page, CRUST.drips.spots[1] ?? drip)?.wait).toBeUndefined();
    await hourIs(page, 1.2);
    expect(water(page, drip)?.wait).toBeUndefined();
  });

  it('comes in with its bait when the crack shuts on it, but never with a fish on', async () => {
    const page = await pages.join('crust-three');
    await withPothook(page);
    page.seat.bag.paid({ coins: 0, bait: { id: 'lugworm', count: 3 } });
    const worms = () => page.seat.bag.view().baits.find(({ id }) => id === 'lugworm')?.count;
    await hourIs(page, crack.first + 1);
    await cast(page, EDGE, crack);
    const before = page.count(ROOM.fishing, 'refused');
    await hourIs(page, crack.first + 1.5);
    await until(() => page.count(ROOM.fishing, 'refused') > before, 'the line to come in', 4000);
    expect(page.last(ROOM.fishing, 'refused')).toMatchObject({ reason: CRUST.shuts });
    expect(worms()).toBe(3);

    await hourIs(page, crack.first + 1);
    await cast(page, EDGE, crack);
    const { host } = page.seat as unknown as { host: { stage: string; bite: () => void } };
    host.bite();
    const refused = page.count(ROOM.fishing, 'refused');
    await hourIs(page, crack.first + 1.5);
    await new Promise((resolve) => setTimeout(resolve, 1300));
    expect(page.count(ROOM.fishing, 'refused')).toBe(refused);
  }, 20_000);

  it('finds other water in the Grin, for as long as it grins', async () => {
    const page = await pages.join('crust-four');
    const grin = CRUST.cracks.find(({ kind }) => kind === 'grin') ?? { x: 0, z: 0 };
    await hourIs(page, 8.2);
    expect(water(page, grin)).toMatchObject({ habitat: 'the-grin', liquid: 'lava' });
    await hourIs(page, 10);
    expect(water(page, grin)).toMatchObject({ shut: CRUST.covered });
    await withPothook(page);
    await hourIs(page, 20.3);
    const from = inCut(0, 0.1);
    expect(walk.fits(from.x, from.z)).toBe(true);
    expect(await cast(page, from, grin)).toEqual({ type: 'fishing', habitat: 'the-grin' });
  });
});
