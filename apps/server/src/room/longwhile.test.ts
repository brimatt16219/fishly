import { LONGWHILE_RULES, onLongwhile, QUARTERS, SEA } from '@fishly/content';
import { type LongwhileMessage, platformAt, platformId } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Longwhile } from './Longwhile.ts';
import { Quarterholm } from './Quarterholm.ts';

const { turn, ice, works } = LONGWHILE_RULES;

function room(...ids: string[]) {
  const seats = ids.map(
    (id) =>
      ({ id, placed: { x: 0, z: 0 }, host: { busy: false } }) as unknown as Seat & {
        host: { busy: boolean };
      },
  );
  const heard: { to: string; message: LongwhileMessage }[] = [];
  const did: string[] = [];
  const clock = { now: 1000, hour: 9 };
  const around = {
    seats: () => seats,
    seat: (id: string) => seats.find((one) => one.id === id),
    isTrading: () => false,
    apart: () => false,
    stands: ({ placed, aboard }: Seat, spot: { x: number; z: number }, reach: number) =>
      !aboard && Math.hypot(placed.x - spot.x, placed.z - spot.z) <= reach,
    send: ({ id }: Seat, _: string, message: LongwhileMessage) => heard.push({ to: id, message }),
  } as unknown as Around;
  const island = new Longwhile(around, LONGWHILE_RULES, {
    clock: () => clock.now,
    hour: () => clock.hour,
    room: () => ({ x: 0, z: 0 }),
    board: (seat, id) => {
      seat.aboard = { ownerId: id, on: { x: 0, z: 0, facing: 0, at: 0 } };
    },
    putAshore: (seat, spot) => {
      delete seat.aboard;
      Object.assign(seat.placed, spot);
    },
    carried: () => {},
    did: (seat, act) => did.push(`${seat.id} ${act}`),
  });
  const last = (to: string) => heard.filter((one) => one.to === to).at(-1)?.message;
  const stand = (seat: Seat, { x, z }: { x: number; z: number }) =>
    Object.assign(seat.placed, { x, z });
  return { island, seats, clock, heard, did, last, stand };
}

describe('the lever in a room', () => {
  it('turns the seasons for everybody, once, and rests', () => {
    const { island, seats, clock, did, last, stand } = room('a', 'b');
    const [a, b] = seats as [Seat, Seat];
    island.receive(a, { type: 'pull' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'away' });
    for (const seat of [a, b]) stand(seat, turn.lever);
    island.receive(a, { type: 'pull' });
    expect(did).toEqual(['a lever']);
    expect(last('b')).toMatchObject({ type: 'now', by: 'a', pull: { at: 1000, count: 1 } });
    expect(island.shift).toBe(0);
    clock.now += turn.warns;
    expect(island.shift).toBe(1);
    expect(island.awake).toEqual(['turned']);
    island.receive(b, { type: 'pull' });
    expect(last('b')).toEqual({ type: 'refused', problem: 'rests' });
    clock.now += turn.lasts;
    expect(island.shift).toBe(0);
    island.receive(b, { type: 'pull' });
    expect(last('b')).toEqual({ type: 'refused', problem: 'rests' });
    clock.now += turn.rests;
    island.receive(b, { type: 'pull' });
    expect(did).toEqual(['a lever', 'b lever']);
    clock.now += turn.warns;
    expect(island.shift).toBe(2);
  });

  it('gives the ponds other fish, and takes no season from whoever had one on the line', () => {
    const { island, seats, clock, stand } = room('a');
    const [a] = seats as [Seat];
    const spring = onLongwhile(33.4, -33.4);
    const pond = { area: QUARTERS.area, habitat: QUARTERS.ponds.spring };
    expect(island.water(QUARTERS, SEA, pond, spring)).toBe(pond);
    stand(a, turn.lever);
    island.receive(a, { type: 'pull' });
    island.tick();
    clock.now += turn.warns;
    island.tick();
    const water = island.water(QUARTERS, SEA, pond, spring);
    expect(water.habitat).not.toBe(pond.habitat);
    // Hooked before the turn or after it, it counts for the round.
    for (const landed of [pond, water]) {
      const year = new Quarterholm(SEA);
      expect(year.landed('a', landed, spring, 0, island.shiftsThatCount)?.lit).toHaveLength(1);
    }
    clock.now += 100;
    island.tick();
    expect(
      new Quarterholm(SEA).landed('a', pond, spring, 0, island.shiftsThatCount),
    ).toBeUndefined();
  });
});

describe('the ice in a room', () => {
  it('is cut open for everybody, and never freezes over on a line', () => {
    const { island, seats, clock, last, stand } = room('a', 'b');
    const [a] = seats as [Seat & { host: { busy: boolean } }];
    const hole = ice.holes[2];
    if (!hole) throw new Error('No hole');
    const water = { habitat: ice.habitat };
    expect(island.shut(water, hole).shut).toBe(ice.shut);
    expect(island.shut({ habitat: 'odd-day' }, hole)).toEqual({});
    island.receive(a, { type: 'saw' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'away' });
    stand(a, { x: hole.x + 2.2, z: hole.z });
    island.receive(a, { type: 'saw' });
    expect(last('b')).toMatchObject({ holes: 0b100 });
    expect(island.shut(water, hole)).toEqual({});
    island.receive(a, { type: 'saw' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'open' });
    clock.now += ice.open - 0.5;
    a.host.busy = true;
    island.tick();
    clock.now += 5;
    expect(island.shut(water, hole)).toEqual({});
    a.host.busy = false;
    clock.now += 10;
    island.tick();
    expect(island.shut(water, hole).shut).toBe(ice.shut);
    expect(last('b')).toMatchObject({ holes: 0 });
  });
});

describe('the Works in a room', () => {
  it('carries whoever steps on to the other end, and sets them down there', () => {
    const { island, seats, clock, did, last, stand } = room('a');
    const [a] = seats as [Seat];
    const [one] = works.platforms;
    if (!one) throw new Error('No platform');
    stand(a, one.from);
    while (platformAt(works, one, clock.now).at !== 'low') clock.now += 0.2;
    island.receive(a, { type: 'step', platform: one.id });
    expect(last('a')).toEqual({ type: 'aboard', id: platformId(one.id) });
    expect(island.carries(a)).toBe(true);
    // Whoever leaves the game on one wakes where they stepped on.
    expect(island.outside(a)).toEqual(one.from);
    for (let i = 0; i < 80 && island.carries(a); i++) {
      clock.now += 0.2;
      island.tick();
    }
    expect(a.placed).toMatchObject(one.to);
    expect(did).toEqual(['a works']);
  });

  it('lets one off again while it stands, and nobody on after it has left', () => {
    const { island, seats, clock, last, stand } = room('a');
    const [a] = seats as [Seat];
    const [one] = works.platforms;
    if (!one) throw new Error('No platform');
    stand(a, one.from);
    while (platformAt(works, one, clock.now).at !== 'low') clock.now += 0.2;
    island.receive(a, { type: 'step', platform: one.id });
    island.receive(a, { type: 'off' });
    expect(island.carries(a)).toBe(false);
    expect(a.placed).toMatchObject(one.from);
    clock.now += works.stands + 1;
    island.receive(a, { type: 'step', platform: one.id });
    expect(last('a')).toEqual({ type: 'refused', problem: 'gone' });
  });
});

describe('noon', () => {
  it('has a door for an hour of the game', () => {
    const { island, clock } = room();
    expect(island.isThirteenth).toBe(false);
    clock.hour = 12.5;
    expect(island.isThirteenth).toBe(true);
    clock.hour = 13;
    expect(island.isThirteenth).toBe(false);
  });
});
