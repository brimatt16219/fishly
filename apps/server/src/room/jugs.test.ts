import { HAZARDS, POUR } from '@fishly/content';
import { type HazardMessage, type PourMessage, type PourRequest, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The jugs of Swelter and the Huff through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Jugs = Extract<PourMessage, { type: 'jugs' }>;
const clock = async (page: Page, hour: number, weather = 'clear'): Promise<void> => {
  page.room.send(ROOM.clock, { hour, weather, paused: true });
  const { state } = page.server;
  await until(() => Math.abs(state.hour - hour) < 0.01 && state.weather === weather, `${hour}`);
};
const jugAt = (i: number) => {
  const jug = POUR.jugs[i];
  if (!jug) throw new Error(`No jug ${i}`);
  return jug;
};
const standBy = (page: Page, i: number): void => page.stand(jugAt(i).x + 1.7, jugAt(i).z - 0.4);
const tip = (page: Page, jug: number, side: 0 | 1 = 0): Promise<PourMessage> => {
  standBy(page, jug);
  const request: PourRequest = { type: 'tip', jug, side };
  return page.ask<PourMessage>(ROOM.pour, request, 'poured', 'refused');
};
const water = (page: Page, road: number): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: object) => Water | undefined } };
  };
  const x = POUR.roads[road]?.x ?? 0;
  return host.options.waterAt(x, -935 - 3, { x, z: -935 + 3 });
};

describe('a jug that is tipped', () => {
  it('pours for everybody, and stays full for all but the one who tipped it', async () => {
    const one = await pages.join('pourer');
    const other = await pages.join('looker');
    const far = await pages.join('far-off');
    await clock(one, 1);
    standBy(other, 24);
    expect(water(one, 0)?.habitat).toBe('basin');
    expect(await tip(one, 24)).toMatchObject({ type: 'poured', road: 0, water: 1 });
    await until(() => other.count(ROOM.pour, 'poured') === 1, 'the other to see it');
    expect(far.count(ROOM.pour, 'poured')).toBe(0);
    for (const page of [one, other]) {
      await until(() => water(page, 0)?.habitat === 'basin-amber', 'the Basin to turn');
      expect(water(page, 0)?.poured).toBe(1);
      expect(water(page, 1)?.habitat).toBe('basin');
    }
    expect(await tip(one, 24)).toMatchObject({ type: 'refused', problem: 'dry' });
    expect(one.last<Jugs>(ROOM.pour, 'jugs')?.spent).toBe(1 << 24);
    expect(other.last<Jugs>(ROOM.pour, 'jugs')?.spent).toBe(0);
    expect(await tip(other, 24)).toMatchObject({ type: 'poured', road: 0 });
    // Until it rains again.
    await clock(one, 4);
    await until(() => one.last<Jugs>(ROOM.pour, 'jugs')?.spent === 0, 'the rain to fill it');
    expect(await tip(one, 24)).toMatchObject({ type: 'poured', road: 0 });
  });

  it('is out of reach from the next shelf, with a line out, and to a page that makes things up', async () => {
    const page = await pages.join('reacher');
    await clock(page, 1);
    standBy(page, 18);
    const ask = (request: object) => page.ask(ROOM.pour, request, 'poured', 'refused');
    expect(await ask({ type: 'tip', jug: 24, side: 0 })).toMatchObject({ problem: 'away' });
    page.room.send(ROOM.pour, { type: 'tip', jug: 400, side: 0 });
    page.room.send(ROOM.pour, { type: 'tip', jug: 18, side: 7 });
    const player = page.server.state.players.get(page.id);
    if (!player) throw new Error('No player');
    player.line = 'out';
    expect(await ask({ type: 'tip', jug: 18, side: 0 })).toMatchObject({ problem: 'busy' });
    expect(page.count(ROOM.pour, 'poured')).toBe(0);
  });

  it('is its pourer their own for long enough', async () => {
    const one = await pages.join('carrier');
    const other = await pages.join('grabber');
    await clock(one, 1);
    const [next] = jugAt(0).to ?? [];
    if (next === undefined) throw new Error('No jug below');
    expect(await tip(one, 0)).toMatchObject({ type: 'poured', to: next, water: 1 });
    await new Promise((resolve) => setTimeout(resolve, POUR.flight * 1000 + 100));
    const refused = await tip(other, next);
    expect(refused).toMatchObject({ type: 'refused', problem: 'theirs' });
    expect(refused).toHaveProperty('name');
    expect(await tip(one, next)).toMatchObject({ type: 'poured', water: 2 });
  });
});

describe('the Huff', () => {
  const nod = HAZARDS.gear.find(({ id }) => id === 'sweet-nod')?.picked;
  const [spot] = nod?.spots ?? [];
  if (!spot) throw new Error('No sweet-nod');
  const inside = { x: 500 - 68, z: -935 - 35.6 };
  const pick = (page: Page) =>
    page.ask<HazardMessage>(ROOM.hazard, { type: 'pick', gear: 'sweet-nod' }, 'picked', 'refused');
  const noCast = (page: Page): string | undefined => {
    const { hazards } = page.server as unknown as {
      hazards: { noCast: (seat: object) => string | undefined };
    };
    return hazards.noCast(page.seat);
  };

  it('takes whoever has a sprig for family until dawn, and nobody else', async () => {
    const kin = await pages.join('kin');
    const guest = await pages.join('guest');
    await clock(kin, 12);
    kin.stand(spot.x + 0.6, spot.z);
    expect(await pick(kin)).toMatchObject({ problem: 'shut' });
    await clock(kin, 23);
    expect(await pick(kin)).toMatchObject({ type: 'picked', gear: 'sweet-nod' });
    expect(await pick(kin)).toMatchObject({ problem: 'owned' });
    const player = kin.server.state.players.get(kin.id);
    await until(() => player?.suit === 'sweet-nod', 'the sprig to show');
    for (const page of [kin, guest]) page.stand(inside.x, inside.z);
    expect(noCast(kin)).toBeUndefined();
    expect(noCast(guest)).toBe(HAZARDS.kinds.huff.noCast);
    await until(() => guest.count(ROOM.hazard, 'line') === 1, 'the guest to be told');
    expect(kin.count(ROOM.hazard, 'line')).toBe(0);
    // It wilts at dawn, where they stand.
    await clock(kin, 5.1);
    await until(() => kin.count(ROOM.hazard, 'wilted') === 1, 'it to wilt');
    await until(() => player?.suit === '', 'it to be gone');
    expect(noCast(kin)).toBe(HAZARDS.kinds.huff.noCast);
  });

  it('puts a guest down in the Night Bed in the end, with all they had', async () => {
    const page = await pages.join('sighed-at');
    const { coins } = page.seat.bag.view();
    page.stand(inside.x, inside.z);
    await until(() => page.count(ROOM.hazard, 'out') === 1, 'the trees to have enough', 20_000);
    const { x, z } = page.seat.placed;
    expect(Math.hypot(x - (500 - 69), z - (-935 + 16))).toBeLessThan(6);
    expect(page.seat.bag.view().coins).toBe(coins);
  }, 30_000);
});
