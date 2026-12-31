import { THUNDERHEARTH_RULES } from '@fishly/content';
import type { ThunderhearthMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Thunderhearth } from './Thunderhearth.ts';

const { rod, tongs, tune, area } = THUNDERHEARTH_RULES;
const COVE = { area, habitat: Object.keys(rod.charges)[0] ?? '' };
const FIRE = { area, habitat: tongs.over[0] ?? '' };

function room(...ids: string[]) {
  const purses = new Map(ids.map((id) => [id, tongs.price]));
  const seats = ids.map(
    (id) =>
      ({
        id,
        playerId: `player ${id}`,
        placed: { x: 0, z: 0 },
        host: { busy: false },
        bag: {
          spend: (price: number) => {
            const coins = purses.get(id) ?? 0;
            if (coins < price) return false;
            purses.set(id, coins - price);
            return true;
          },
        },
      }) as unknown as Seat & { host: { busy: boolean } },
  );
  const heard: { to: string; message: ThunderhearthMessage }[] = [];
  const did: string[] = [];
  const paid: string[] = [];
  const clock = { now: 1000 };
  const around = {
    seats: () => seats,
    isTrading: () => false,
    stands: ({ placed }: Seat, spot: { x: number; z: number }, reach: number) =>
      Math.hypot(placed.x - spot.x, placed.z - spot.z) <= reach,
    send: ({ id }: Seat, _: string, message: ThunderhearthMessage) =>
      heard.push({ to: id, message }),
  } as unknown as Around;
  const island = new Thunderhearth(around, THUNDERHEARTH_RULES, {
    clock: () => clock.now,
    paid: (seat, price) => paid.push(`${seat.id} ${price}`),
    did: (seat, act) => did.push(`${seat.id} ${act}`),
  });
  const last = (to: string) => heard.filter((one) => one.to === to).at(-1)?.message;
  const stand = (seat: Seat, { x, z }: { x: number; z: number }) =>
    Object.assign(seat.placed, { x, z });
  const play = (seat: Seat, trees: readonly number[], apart = 1) => {
    for (const tree of trees) {
      stand(seat, tune.trees[tree] ?? { x: 0, z: 0 });
      island.receive(seat, { type: 'ring' });
      clock.now += apart;
    }
  };
  return { island, seats, clock, did, paid, last, stand, play };
}

describe('the great rod in a room', () => {
  it('charges the cove for everybody, once, for as long as it says, and then rests', () => {
    const { island, seats, clock, did, last, stand } = room('a', 'b');
    const [a, b] = seats as [Seat, Seat];
    island.receive(a, { type: 'raise' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'away' });
    for (const seat of [a, b]) stand(seat, rod.mast);
    island.receive(a, { type: 'raise' });
    expect(did).toEqual(['a raise']);
    expect(last('b')).toMatchObject({ type: 'now', raised: 1000, by: 'a' });
    expect(island.water(COVE)).toBe(COVE);
    clock.now += rod.strikes;
    const struck = island.water(COVE);
    expect(struck.habitat).toBe(rod.charges[COVE.habitat]);
    expect(island.over(b, struck).luck).toBe(rod.luck);
    expect(island.over(b, COVE).luck).toBe(1);
    island.receive(b, { type: 'raise' });
    expect(last('b')).toEqual({ type: 'refused', problem: 'rests' });
    clock.now += rod.lasts;
    expect(island.water(COVE)).toBe(COVE);
    island.receive(b, { type: 'raise' });
    expect(did).toEqual(['a raise']);
    clock.now += rod.rests;
    island.receive(b, { type: 'raise' });
    expect(did).toEqual(['a raise', 'b raise']);
  });

  it('is not raised by somebody with a line out', () => {
    const { island, seats, did, last, stand } = room('a');
    const [a] = seats as [Seat & { host: { busy: boolean } }];
    stand(a, rod.mast);
    a.host.busy = true;
    island.receive(a, { type: 'raise' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'fishing' });
    expect(did).toEqual([]);
  });
});

describe('the tune in a room', () => {
  it('opens the splash for a minute, whoever rings which part of it', () => {
    const { island, seats, clock, did, last, play } = room('a', 'b');
    const [a, b] = seats as [Seat, Seat];
    play(a, tune.tune.slice(0, 2));
    expect(last('b')).toEqual({ type: 'rung', tree: tune.tune[1], count: 2 });
    expect(island.isOpen).toBe(false);
    play(b, tune.tune.slice(2));
    expect(island.isOpen).toBe(true);
    expect(did).toEqual(['b tune']);
    clock.now += tune.opens;
    expect(island.isOpen).toBe(false);
  });

  it('is not opened by a wrong tree, by a long pause, or by a page that rings from afar', () => {
    const { island, seats, last, stand, play } = room('a');
    const [a] = seats as [Seat];
    const wrong = [0, 1, 2, 3, 4, 5, 6].find((tree) => !tune.tune.includes(tree)) ?? 1;
    play(a, [...tune.tune.slice(0, 3), wrong, ...tune.tune.slice(3)]);
    play(a, tune.tune, tune.forgets + 1);
    expect(island.isOpen).toBe(false);
    stand(a, { x: 0, z: 0 });
    island.receive(a, { type: 'ring' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'away' });
  });
});

describe('the tongs in a room', () => {
  it('are paid for once, hold over the lava, and are had by whoever comes back', () => {
    const { island, seats, clock, paid, last, stand } = room('a', 'b');
    const [a, b] = seats as [Seat, Seat];
    stand(a, tongs.counter);
    expect(island.over(a, FIRE).held).toBeUndefined();
    island.receive(a, { type: 'borrow' });
    expect(paid).toEqual([`a ${tongs.price}`]);
    expect(island.over(a, FIRE).held).toBe(true);
    expect(island.over(a, COVE).held).toBeUndefined();
    expect(island.over(b, FIRE).held).toBeUndefined();
    island.receive(a, { type: 'borrow' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'had' });
    island.left(a);
    expect(island.over({ ...a, id: 'a again' } as Seat, FIRE).held).toBe(true);
    clock.now += tongs.lasts;
    expect(island.over(a, FIRE).held).toBeUndefined();
    island.receive(a, { type: 'borrow' });
    expect(last('a')).toEqual({ type: 'refused', problem: 'coins' });
    expect(paid).toHaveLength(1);
  });
});
