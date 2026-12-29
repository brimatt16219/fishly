import { INSIDE_ROOMS, INSIDES, inRoom, LAMP_ROUND, onQuay } from '@fishly/content';
import {
  type DoorMessage,
  insideAt,
  type LampMessage,
  ROOM,
  type Threshold,
  thresholdsOf,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';
import { spotNear } from './testWalk.ts';

/** What task 5.8 brought to Lanternquay, through a real room: the round of the old lamps, and its insides. */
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

const { lamps, tenth, start, pay } = LAMP_ROUND;
const all = [...lamps, tenth];
const ask = (page: Page, request: object, ...types: string[]) =>
  page.ask<LampMessage>(ROOM.lamps, request, ...types);
const take = (page: Page) => {
  const { x, z } = spotNear(start, start.reach);
  page.stand(x, z);
  return ask(page, { type: 'take' }, 'round', 'refused');
};
const light = (page: Page, lamp: number, ...types: string[]) => {
  const at = all[lamp];
  if (!at) throw new Error('No such lamp');
  const { x, z } = spotNear(at, at.reach);
  page.stand(x, z);
  return ask(page, { type: 'light', lamp }, ...(types.length > 0 ? types : ['round', 'refused']));
};
const round = async (page: Page): Promise<void> => {
  await take(page);
  for (let i = 0; i < lamps.length - 1; i++) await light(page, i);
  await light(page, lamps.length - 1, 'done');
};
const coinsOf = (page: Page): number => page.seat.bag.view().coins;

describe('the round of the old lamps', () => {
  it('lights them for everybody, pays a wage once, and makes fish bite sooner', async () => {
    const [one, other] = [await join('lamp-lighter'), await join('by-the-water')];
    const waterAt = (x: number, z: number): Water | undefined =>
      (
        other.seat as unknown as {
          host: {
            options: {
              waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
            };
          };
        }
      ).host.options.waterAt(x, z, onQuay('pier', 0, 18.6));
    expect(waterAt(0, 58)?.wait ?? 1).toBe(1);
    const coins = coinsOf(one);
    await round(one);
    expect(one.last(ROOM.lamps, 'done')).toMatchObject({ coins: pay.coins, xp: pay.xp });
    expect(coinsOf(one)).toBe(coins + pay.coins);
    await until(
      () => (other.room.state as { lamps: number }).lamps === 2 ** lamps.length - 1,
      'all',
    );
    expect(waterAt(0, 58)?.wait).toBe(LAMP_ROUND.wait);
    // At once again: it counts, and pays nothing.
    await round(one);
    expect(one.last<{ rest: number }>(ROOM.lamps, 'done')).toMatchObject({ coins: 0, xp: 0 });
    expect(one.last<{ rest: number }>(ROOM.lamps, 'done')?.rest).toBe(LAMP_ROUND.every);
    expect(coinsOf(one)).toBe(coins + pay.coins);
    // And no wage twice by coming back.
    await one.leave();
    const again = await join('lamp-lighter');
    expect(coinsOf(again)).toBe(coins + pay.coins);
    expect(again.last(ROOM.lamps, 'best')).toBeDefined();
    await round(again);
    expect(again.last(ROOM.lamps, 'done')).toMatchObject({ coins: 0 });
  });

  it('is shown to others, and ends when its player does something else', async () => {
    const [one, other] = [await join('pole-bearer'), await join('looker-on')];
    await take(one);
    const seen = () =>
      (other.room.state as { players: Map<string, { flame: boolean }> }).players.get(one.id)?.flame;
    await until(() => seen() === true, 'the flame');
    const player = one.server.state.players.get(one.id);
    if (!player) throw new Error('Nobody there');
    player.line = 'out';
    await until(() => one.count(ROOM.lamps, 'out') === 1, 'it to go out');
    player.line = 'stowed';
    await until(() => seen() === false, 'the dark');
    expect(await light(one, 0)).toMatchObject({ type: 'refused', problem: 'out' });
  });

  it('is only what the room sees: not from afar, nor twice, nor after the flame is out', async () => {
    const page = await join('far-lighter');
    page.stand(0, 44);
    expect(await ask(page, { type: 'take' }, 'round', 'refused')).toMatchObject({
      problem: 'away',
    });
    await take(page);
    expect(await ask(page, { type: 'light', lamp: 8 }, 'round', 'refused')).toMatchObject({
      problem: 'away',
    });
    expect(await light(page, 0)).toMatchObject({ type: 'round', lit: [0] });
    expect(await light(page, 0)).toMatchObject({ problem: 'lit' });
    // The one that nobody counts is nothing to whoever has not found it.
    expect(await light(page, lamps.length)).toMatchObject({ problem: 'unknown' });
    const { runs } = (page.server as unknown as { lampRound: { runs: Map<string, object> } })
      .lampRound;
    const run = runs.get(page.id) as { until: number };
    runs.set(page.id, { ...run, until: run.until - 60 });
    await until(() => page.count(ROOM.lamps, 'out') === 1, 'the flame to die');
    expect(page.last(ROOM.lamps, 'out')).toMatchObject({ lit: 1 });
  });

  it('ends a favour that asks for it, and pays more with the lamp that nobody counts', async () => {
    const page = await join('ten-lamps');
    page.room.send(ROOM.clock, { quest: 'nine-lamps', step: 0 });
    await until(() => page.seat.quests.stepOf('nine-lamps') !== undefined, 'the favour');
    const { x, z } = spotNear(tenth, tenth.reach);
    page.stand(x, z);
    await page.ask(ROOM.quest, { type: 'place', place: tenth.found }, 'place');
    await take(page);
    await light(page, lamps.length);
    for (let i = 0; i < lamps.length - 1; i++) await light(page, i);
    await light(page, lamps.length - 1, 'done');
    expect(page.last(ROOM.lamps, 'done')).toMatchObject({ coins: pay.coins + tenth.coins });
    await until(() => page.seat.quests.stepOf('nine-lamps')?.record.step === 1, 'the step');
    // Quick beyond what anybody can walk, so the title is theirs.
    const { wearTitle } = page.server as unknown as {
      wearTitle: (seat: Page['seat'], title: string) => void;
    };
    wearTitle.call(page.server, page.seat, 'quick-flame');
    expect(page.server.state.players.get(page.id)?.title).toBe('quick-flame');
  });
});

const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
const door = (id: string, side: 'a' | 'b'): Threshold => {
  const found = doors.find((one) => one.door.id === id && one.side === side);
  if (!found) throw new Error(id);
  return found;
};
const through = async (page: Page, id: string, side: 'a' | 'b'): Promise<void> => {
  const threshold = door(id, side);
  const { x, z } = spotNear(threshold, threshold.reach + 0.5);
  page.stand(x, z);
  page.room.send(ROOM.door, { type: 'through', door: id, side });
  const { to } = door(id, side);
  await until(() => page.seat.placed.x === to.x && page.seat.placed.z === to.z, `${id} ${side}`);
};
const roomOf = (page: Page): string | undefined =>
  insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;

describe('the insides of Lanternquay', () => {
  it('let a new player up the lighthouse, and down it by the rail', async () => {
    const page = await join('climber');
    await through(page, 'lighthouse-door', 'a');
    await through(page, 'tower-stair-low', 'a');
    await through(page, 'tower-stair-high', 'a');
    expect(roomOf(page)).toBe('lamp-room');
    const rail = spotNear(inRoom('lamp-room', 2.6, -3.2), 1.2);
    page.stand(rail.x, rail.z);
    await page.ask(ROOM.quest, { type: 'place', place: 'the-rail' }, 'place');
    await until(() => roomOf(page) === 'keepers-room', 'the bottom');
    await through(page, 'lighthouse-door', 'b');
    await through(page, 'warehouse-door', 'a');
  });

  it('keep the low door shut until three lights hang over it, and its water is fished', async () => {
    const page = await join('low-caller');
    const { x, z } = door('low-door', 'b').to;
    page.stand(x, z);
    const send = () =>
      page.ask<DoorMessage>(ROOM.door, { type: 'through', door: 'low-door', side: 'a' }, 'refused');
    expect(await send()).toMatchObject({ problem: 'shut' });
    page.room.send(ROOM.clock, { quest: 'three-lights-down', step: 3 });
    await until(() => page.seat.quests.stepOf('three-lights-down')?.record.step === 3, 'the tale');
    expect(await send()).toMatchObject({ problem: 'shut' });
    for (const spot of ['from-the-stair', 'from-the-fen', 'from-the-mountain']) {
      page.room.send(ROOM.quest, { type: 'use', quest: 'three-lights-down', spot });
    }
    await until(
      () => page.seat.quests.stepOf('three-lights-down')?.record.step === 4,
      'the lights',
    );
    await through(page, 'low-door', 'a');
    await through(page, 'under-lane-stairs', 'a');
    const pool = inRoom('low-harbour', -1, 1);
    const { options } = (
      page.seat as unknown as {
        host: {
          options: {
            waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
          };
        };
      }
    ).host;
    expect(options.waterAt(pool.x, pool.z, page.seat.placed)).toMatchObject({
      area: 'low-harbour',
      habitat: 'sunk-light',
    });
  });

  it('find the harbourmaster in at five, and at no other hour', async () => {
    const page = await join('five-caller');
    const spot = spotNear(onQuay('harbourmaster', -0.5, 2.55), 1.4);
    page.room.send(ROOM.clock, { hour: 12, paused: true });
    await until(() => Math.abs(page.server.state.hour - 12) < 0.2, 'noon');
    page.stand(spot.x, spot.z);
    const knock = () =>
      page.ask(ROOM.quest, { type: 'place', place: 'back-in-five' }, 'place', 'refused');
    expect(await knock()).toMatchObject({ type: 'refused', problem: 'now' });
    page.room.send(ROOM.clock, { hour: 17.2, paused: true });
    await until(() => page.server.state.hour > 17, 'five');
    expect(await knock()).toMatchObject({ type: 'place', found: true });
  });
});
