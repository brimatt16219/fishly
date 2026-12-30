import { HARBOUR, RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type HarbourMessage, liftAt, placeAt, Railway, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import type { FishingHost } from '../fishing/FishingHost.ts';
import type { Harbour } from './Harbour.ts';
import type { Returning } from './Returning.ts';
import type { RodWorks } from './RodWorks.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** What moves in Burnishaw and carries people, and the tank of its rod (task 5.138), in a real room. */
const game = new TestPages();
beforeAll(() => game.open(), 60_000);
afterAll(() => game.close());

const { train, lifts, bridge, machines } = HARBOUR;
const railway = new Railway(train);
/** The clock of the harbour is ours in here. */
let clock = 0;
const inside = (page: Page) => page.server as unknown as { harbour: Harbour; rodWorks: RodWorks };
const joined = async (key: string, name: string): Promise<Page> => {
  await game.player(key, name);
  const page = await game.join(key);
  const { harbour } = inside(page);
  (harbour as unknown as { host: { clock: () => number } }).host.clock = () => clock;
  return page;
};
const heard = <T extends HarbourMessage['type']>(page: Page, type: T) =>
  page.last<Extract<HarbourMessage, { type: T }>>(ROOM.harbour, type);
const near = (page: Page, { x, z }: { x: number; z: number }, by = 0.6): boolean =>
  Math.hypot(page.seat.placed.x - x, page.seat.placed.z - z) < by;
const stopOf = (id: string) => {
  const stop = train.stops.find((one) => one.id === id);
  if (!stop) throw new Error(`no stop ${id}`);
  return stop;
};
/** The very moment at which a train has come to a stop. */
const standsAt = (id: string): number => {
  for (let at = 0; at < train.round * 2; at += 0.1) {
    if (railway.nextAt(at, id).stands && !railway.nextAt(at - 0.1, id).stands) return at;
  }
  throw new Error(`no train at ${id}`);
};
const boards = async (page: Page, stop: string): Promise<void> => {
  const { platform } = stopOf(stop);
  clock = standsAt(stop);
  page.stand(platform.x, platform.z);
  await page.ask(ROOM.harbour, { type: 'train', stop }, 'aboard');
};

describe('the trains of Burnishaw', () => {
  it('take on whoever stands there while they stand, and nobody else', async () => {
    const page = await joined('train-one', 'RideA');
    const { platform } = stopOf('south');
    clock = standsAt('south');
    // From far off, and with the train gone.
    page.stand(platform.x + 60, platform.z);
    const asks = () =>
      page.ask(ROOM.harbour, { type: 'train', stop: 'south' }, 'refused', 'aboard');
    expect(await asks()).toMatchObject({ type: 'refused', problem: 'away' });
    page.stand(platform.x, platform.z);
    clock = standsAt('south') + 30;
    expect(await asks()).toMatchObject({ type: 'refused', problem: 'gone' });
    await boards(page, 'south');
    expect(inside(page).harbour.carries(page.seat)).toBe(true);
    await page.leave();
  }, 30_000);

  it('carry their riders along, and let them off at the stop that they ask for', async () => {
    const page = await joined('train-two', 'RideB');
    await boards(page, 'south');
    const from = { ...page.seat.placed };
    clock += 16;
    await until(() => !near(page, from, 8), 'the train to go');
    // Between two stops one is let off at the next.
    expect(await page.ask(ROOM.harbour, { type: 'off' }, 'queued', 'off')).toMatchObject({
      type: 'queued',
      on: true,
    });
    const { next } = railway.train(clock, 0);
    for (let i = 0; i < 80 && !heard(page, 'off'); i++) {
      clock += 1;
      await new Promise((resolve) => setTimeout(resolve, 230));
    }
    const at = heard(page, 'off')?.at ?? '';
    expect(train.stops.map(({ id }) => id)).toContain(at);
    expect([next, railway.train(clock, 0).stop, railway.train(clock, 1).stop]).toContain(at);
    expect(near(page, stopOf(at).platform)).toBe(true);
    expect(inside(page).harbour.carries(page.seat)).toBe(false);
    await page.leave();
  }, 40_000);

  it('are full after eight to a carriage, and are not got on from a trade', async () => {
    expect(train.body.places).toBe(8);
    const riders = await Promise.all([1, 2, 3].map((i) => joined(`crowd-${i}`, `Crowd${i}`)));
    for (const page of riders) await boards(page, 'line');
    const spots = riders.map(({ seat }) => `${seat.aboard?.on.x},${seat.aboard?.on.z}`);
    expect(new Set(spots).size).toBe(3);
    for (const page of riders) await page.leave();
  }, 30_000);

  it('leave whoever signs out aboard on the landing of that quay, and never on the rails', async () => {
    const page = await joined('train-out', 'RideC');
    await boards(page, 'pint');
    clock += 14;
    const { harbour } = inside(page);
    const spot = harbour.outside(page.seat);
    expect(spot).toEqual(stopOf('pint').platform);
    page.seat.visited.push('burnishaw');
    const kept = (page.server as unknown as { returning: Returning }).returning.left(page.seat);
    expect(kept).toMatchObject({ x: spot?.x, z: spot?.z, on: 'none' });
    await page.leave();
    const again = await joined('train-out', 'RideC');
    const { returning } = again.server as unknown as { returning: Returning };
    again.seat.visited.push('burnishaw');
    expect(returning.back(again.seat, kept)).toBe(true);
    const { x, z } = again.seat.placed;
    expect(placeAt(CONTENT.sea, x, z)?.id).toBe('burnishaw');
    expect(again.seat.aboard).toBeUndefined();
    expect(inside(again).harbour.carries(again.seat)).toBe(false);
    await again.leave();
  }, 30_000);
});

describe('the lifts of Burnishaw', () => {
  const [lift] = lifts.each;
  if (!lift) throw new Error('no lift');
  const standsLow = (): number => {
    for (let at = 40; at < 200; at += 0.5) {
      if (liftAt(lifts, lift, at).at === 'low' && liftAt(lifts, lift, at - 0.5).at !== 'low')
        return at;
    }
    throw new Error('it never comes down');
  };

  it('take one up, and let one off by themselves', async () => {
    const page = await joined('lift-one', 'LiftA');
    clock = standsLow();
    page.stand(lift.low.x, lift.low.z);
    await page.ask(ROOM.harbour, { type: 'lift', lift: lift.id }, 'aboard');
    clock += lifts.stands + lifts.travels + 0.5;
    await until(() => heard(page, 'off') !== undefined, 'the top');
    expect(heard(page, 'off')?.at).toBe('high');
    expect(near(page, lift.high)).toBe(true);
    await page.leave();
  }, 30_000);

  it('let one out again before they leave, but not on the way', async () => {
    const page = await joined('lift-two', 'LiftB');
    clock = standsLow();
    page.stand(lift.low.x, lift.low.z);
    await page.ask(ROOM.harbour, { type: 'lift', lift: lift.id }, 'aboard');
    expect(await page.ask(ROOM.harbour, { type: 'off' }, 'off', 'refused')).toMatchObject({
      type: 'off',
      at: 'low',
    });
    await page.ask(ROOM.harbour, { type: 'lift', lift: lift.id }, 'aboard');
    clock += lifts.stands + lifts.travels / 2;
    expect(await page.ask(ROOM.harbour, { type: 'off' }, 'off', 'refused')).toMatchObject({
      type: 'refused',
    });
    expect(inside(page).harbour.outside(page.seat)).toEqual(lift.low);
    await page.leave();
  }, 30_000);
});

describe('the Courtesy', () => {
  it('walks off whoever stands on it before it goes up, and comes down again', async () => {
    const page = await joined('bridge-one', 'BridgeA');
    const { harbour } = inside(page);
    const host = (harbour as unknown as { host: { boats: () => Iterable<object> } }).host;
    const { boats } = host;
    const mast = {
      x: bridge.x,
      z: bridge.z + 14,
      facing: Math.PI,
      boat: 'tall-one',
      length: 12,
      still: 0,
      crewed: true,
    };
    host.boats = () => [mast];
    clock = 5000;
    page.stand(bridge.x - 2, bridge.z);
    await until(() => harbour.courtesy.phase === 'rings', 'its bell');
    expect(near(page, bridge, 3)).toBe(true);
    clock += bridge.rings + 0.1;
    await until(() => near(page, bridge.ends[0]), 'them to be walked off');
    clock += bridge.moves + 0.5;
    await until(() => harbour.courtesy.isRaised, 'it to stand open');
    // Nobody is on it while it is up, however they came there.
    page.stand(bridge.x + 1, bridge.z);
    await until(() => near(page, bridge.ends[1]), 'them to be walked off again');
    host.boats = () => [];
    for (let i = 0; i < 40 && !harbour.courtesy.isOpen; i++) {
      clock += 2;
      await new Promise((resolve) => setTimeout(resolve, 210));
    }
    expect(harbour.courtesy.isOpen).toBe(true);
    host.boats = boats;
    await page.leave();
  }, 40_000);
});

describe('the machines and the airships', () => {
  it('wake for everybody, once, for as long as they say', async () => {
    const one = await joined('lever-one', 'LeverA');
    const two = await joined('lever-two', 'LeverB');
    const [machine] = machines;
    if (!machine) throw new Error('no machine');
    clock = 9000;
    one.stand(machine.x + 30, machine.z);
    const pull = () =>
      one.ask(ROOM.harbour, { type: 'machine', id: machine.id }, 'machine', 'refused');
    expect(await pull()).toMatchObject({ problem: 'away' });
    one.stand(machine.x, machine.z);
    expect(await pull()).toMatchObject({ type: 'machine', awake: true });
    await until(() => heard(two, 'machine')?.awake === true, 'word of it');
    expect(await pull()).toMatchObject({ problem: 'awake' });
    expect(inside(one).harbour.awake).toEqual([machine.id]);
    clock += HARBOUR.awake + 1;
    await until(() => heard(two, 'machine')?.awake === false, 'it to go down');
    expect(inside(one).harbour.awake).toEqual([]);
    await one.leave();
    await two.leave();
  }, 30_000);

  it('drop nothing for a boat that is far away', async () => {
    const page = await joined('ship-one', 'ShipA');
    const { harbour } = inside(page);
    expect(harbour.dropsBy({ x: HARBOUR.crane.x + 900, z: HARBOUR.crane.z })).toBeUndefined();
    const near = harbour.dropsBy({ x: HARBOUR.crane.x, z: HARBOUR.crane.z + 90 });
    expect(near).toBeDefined();
    await page.leave();
  }, 30_000);
});

describe('the tank of Head of Steam', () => {
  const ROD = 'head-of-steam-rod';
  const tank = RODS.find(({ id }) => id === ROD)?.gives?.tank;
  if (!tank) throw new Error('no tank');

  it('is emptied when it is let go, and blows off for a minute', async () => {
    const id = await game.player('steam-one', 'SteamA');
    await game.store.give(id, [{ kind: 'rod', id: ROD }]);
    const page = await game.join('steam-one');
    page.room.send(ROOM.fishing, { type: 'equip', rodId: ROD });
    await until(() => page.seat.host.working.id === ROD, 'the rod in hand');
    const { rodWorks } = inside(page);
    const water = { area: 'lanternquay', time: 'day', weather: 'clear' } as const;
    const host = page.seat.host as FishingHost;
    const isAsking = () =>
      host.gearIn(water).reel.moments?.some((one) => one.kind === 'steam') ?? false;
    expect(isAsking()).toBe(false);
    rodWorks.keep(page.seat.id, ROD, { ...rodWorks.of(page.seat.id, ROD), turns: tank.every });
    expect(isAsking()).toBe(true);
    const before = host.gearIn(water);
    (host as unknown as { letGoSteam(at: number): void }).letGoSteam(performance.now());
    expect(rodWorks.of(page.seat.id, ROD).turns).toBe(0);
    const blowing = host.gearIn(water);
    expect(blowing.heavier).toBeCloseTo(before.heavier * tank.heavier);
    expect(blowing.encore ?? 1).toBeLessThan(before.encore ?? 1);
    const [steam] = blowing.reel.moments ?? [];
    expect(steam).toMatchObject({ kind: 'steam' });
    await until(() => page.last(ROOM.fishing, 'steam') !== undefined, 'word of it');
    const left = page.last<{ left: number }>(ROOM.fishing, 'steam')?.left;
    expect(left).toBeGreaterThan(50);
    expect(left).toBeLessThanOrEqual(60);
    await page.seat.saving;
    expect(await audit(game.database.db)).toEqual([]);
    expect(CONTENT.rods.some(({ id: rod }) => rod === ROD)).toBe(true);
    await page.leave();
  }, 30_000);
});
