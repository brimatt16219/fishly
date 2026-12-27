import { PLACE_TRICKS } from '@fishly/content';
import { CHARGE_RECORD, type MidwayMessage, newQuest } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { PlaceTricks } from './PlaceTricks.ts';

const { charge, sand, slab, wild } = PLACE_TRICKS;
const pool = { area: charge.area, habitat: 'glass-pool' };
const FAR = { x: 0, z: 0 };

/** As much of a player as this part of the room asks for. */
const player = (id: string) => {
  const placed = { x: 0, z: 0 };
  return { id, placed, host: { busy: false } } as unknown as Seat;
};

function room() {
  const said: { id: string; message: MidwayMessage }[] = [];
  const kept: { count: number; quest: string }[] = [];
  const time = { now: 0, hour: 12 };
  const seats = [player('a'), player('b'), player('c')];
  const [a, b, c] = seats as [Seat, Seat, Seat];
  const store = { setQuest: (_: string, record: (typeof kept)[number]) => kept.push(record) };
  const around = {
    seats: () => seats,
    seat: (id: string) => seats.find((seat) => seat.id === id),
    isHeld: () => false,
    stands: ({ placed }: Seat, at: { x: number; z: number }, reach: number) =>
      Math.hypot(placed.x - at.x, placed.z - at.z) <= reach,
    send: (seat: Seat, _: string, message: MidwayMessage) => said.push({ id: seat.id, message }),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  };
  const tricks = new PlaceTricks(around as unknown as Around, {
    now: () => time.now,
    hour: () => time.hour,
  });
  for (const seat of seats) tricks.arrived(seat);
  const last = (id: string) => said.filter((one) => one.id === id).at(-1)?.message;
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds; i++) {
      time.now++;
      tricks.tick();
    }
  };
  const stand = (seat: Seat, at: { x: number; z: number } = FAR) =>
    Object.assign(seat.placed, { x: at.x, z: at.z });
  return { tricks, a, b, c, time, kept, last, wait, stand };
}

describe('the charged pool', () => {
  it('owes a coat to whoever filled it, once, and to nobody else', () => {
    const { tricks, a, kept, last } = room();
    for (let i = 0; i < charge.full; i++) {
      expect(tricks.owedCoat('a', pool)).toBeUndefined();
      tricks.landed(a, pool, false);
    }
    expect(tricks.owedCoat('a', pool)).toBe(charge.coat);
    expect(tricks.owedCoat('b', pool)).toBeUndefined();
    expect(tricks.owedCoat('a', { area: charge.area, habitat: 'wild-sea' })).toBeUndefined();
    // Whatever else is landed meanwhile, it waits.
    tricks.landed(a, pool, false);
    expect(tricks.owedCoat('a', pool)).toBe(charge.coat);
    tricks.landed(a, pool, true);
    expect(tricks.owedCoat('a', pool)).toBeUndefined();
    expect(last('a')).toEqual({ type: 'charge', charge: 0, by: 'worn' });
    // What is saved only grows, so an old write never brings a coat back.
    const counts = kept.map(({ count }) => count);
    expect(counts).toEqual([...counts].sort((x, y) => x - y));
    expect(new Set(counts).size).toBe(counts.length);
  });

  it('takes lightning only from whoever stands by it, and nothing from other water', () => {
    const { tricks, a, b, last, stand } = room();
    stand(a, charge);
    tricks.struck();
    expect(last('a')).toEqual({ type: 'charge', charge: charge.strike, by: 'strike' });
    expect(last('b')?.type).toBe('slab');
    tricks.landed(b, { area: charge.area, habitat: 'wild-sea' }, false);
    expect(last('b')?.type).toBe('slab');
  });

  it('is still as full after a player has been away', () => {
    const { tricks, a } = room();
    tricks.left(a);
    tricks.arrived(a, [{ ...newQuest(CHARGE_RECORD), count: charge.full }]);
    expect(tricks.owedCoat('a', pool)).toBe(charge.coat);
  });
});

describe('the slab for two', () => {
  it('comes up for one alone, stays for everybody, and falls again', () => {
    const { tricks, a, last, wait, stand } = room();
    tricks.wheel(a, true);
    expect(last('a')).toEqual({ type: 'refused', problem: 'away' });
    stand(a, slab.wheels[0]);
    tricks.wheel(a, true);
    wait(slab.alone - 1);
    expect(tricks.isUp).toBe(false);
    wait(1);
    expect(tricks.isUp).toBe(true);
    expect(last('c')).toMatchObject({ type: 'slab', up: 1, stays: slab.stays });
    stand(a);
    wait(slab.stays - 1);
    expect(tricks.isUp).toBe(true);
    wait(1);
    expect(tricks.isUp).toBe(false);
    expect(last('c')).toEqual({ type: 'slab', up: 0, wheels: 0 });
  });

  it('is quick with somebody at either wheel, and not with two at one', () => {
    const { tricks, a, b, wait, stand } = room();
    stand(a, slab.wheels[0]);
    stand(b, slab.wheels[0]);
    tricks.wheel(a, true);
    tricks.wheel(b, true);
    wait(slab.alone / slab.both);
    expect(tricks.isUp).toBe(false);
    stand(b, slab.wheels[1]);
    // Whoever walks to the other wheel has let go of the first.
    wait(1);
    tricks.wheel(b, true);
    wait(slab.alone / slab.both);
    expect(tricks.isUp).toBe(true);
  });

  it('sinks while nobody holds it, and tells whoever let go', () => {
    const { tricks, a, last, wait, stand } = room();
    stand(a, slab.wheels[1]);
    tricks.wheel(a, true);
    wait(6);
    expect(last('a')).toMatchObject({ mine: true, wheels: 1 });
    stand(a);
    wait(1);
    const message = last('a');
    expect(message).toMatchObject({ wheels: 0 });
    expect(message).not.toHaveProperty('mine');
    wait(10);
    expect(last('a')).toEqual({ type: 'slab', up: 0, wheels: 0 });
  });
});

describe('waters by the hour', () => {
  it('go wild in the orchard, and stand still in one half of the glass', () => {
    const { tricks, time } = room();
    const stream = { area: wild.area, habitat: wild.habitat };
    expect(tricks.water(stream, wild).habitat).toBe(wild.habitat);
    const [west] = sand.pans;
    const [x = 0, z = 0] = west?.outline[0] ?? [];
    // A step in from its northern edge.
    const spot = { x, z: z + 1 };
    const water = { area: sand.area, habitat: sand.habitat };
    expect(tricks.water(water, spot).shut).toBeUndefined();
    time.hour = 23;
    expect(tricks.water(stream, wild).habitat).toBe(wild.wild);
    expect(tricks.water(water, spot).shut).toBe(sand.words.still);
  });
});
