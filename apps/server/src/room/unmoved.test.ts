import { UNMOVED } from '@fishly/content';
import { gardenStands, type MidwayMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Unmoved } from './Unmoved.ts';

type Told = Extract<MidwayMessage, { type: 'unmoved' }>;
const FRONT = { x: UNMOVED.x, z: UNMOVED.z + 11 };
const pool = { area: UNMOVED.area, habitat: UNMOVED.habitat };

function room() {
  const said: { id: string; message: Told }[] = [];
  const down: { id: string; words: string }[] = [];
  const time = { hour: 12, roll: 0 };
  const player = (id: string) =>
    ({ id, placed: { ...FRONT, facing: 0 }, host: { busy: false } }) as unknown as Seat;
  const seats = [player('a'), player('b')];
  const [a, b] = seats as [Seat, Seat];
  const around = {
    seats: () => seats,
    send: ({ id }: Seat, _: string, message: Told) => said.push({ id, message }),
  };
  const garden = new Unmoved(around as unknown as Around, {
    hour: () => time.hour,
    roll: () => time.roll,
    setDown: (seat, to, words) => {
      Object.assign(seat.placed, to);
      down.push({ id: seat.id, words });
    },
  });
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds * 4; i++) garden.step(0.25);
  };
  const of = (id: string) => said.filter((one) => one.id === id).map(({ message }) => message);
  const events = (id: string) => of(id).flatMap((message) => message.events ?? []);
  return { garden, a, b, seats, time, said, down, wait, of, events };
}

describe('the garden of the Unmoved in a room', () => {
  it('tells all who are there the same, and nobody who is not', () => {
    const { b, time, wait, of } = room();
    b.placed.x += 500;
    wait(1);
    expect(of('b')).toEqual([]);
    b.placed.x -= 500;
    time.hour = 22;
    wait(5);
    expect(of('a').at(-1)).toEqual(of('b').at(-1));
    expect(of('a').at(-1)?.garden.isNight).toBe(true);
  });

  it('has another night than the last one, whatever is rolled', () => {
    const { garden, time, wait } = room();
    for (const roll of [0, 0.3, 0.999]) {
      const { plan } = garden.now;
      time.roll = roll;
      time.hour = 22;
      wait(1);
      expect(garden.now.plan).not.toBe(plan);
      expect(UNMOVED.plans[garden.now.plan]).toBeDefined();
      time.hour = 6;
      wait(1);
    }
  });

  it('does nothing while nobody is there', () => {
    const { garden, seats, time, wait, said } = room();
    seats.length = 0;
    time.hour = 22;
    wait(1);
    const before = garden.now;
    wait(60);
    expect(garden.now).toEqual(before);
    expect(said).toEqual([]);
  });

  it('keeps what one of two looks at where it is, for both', () => {
    const { garden, a, b, wait, time } = room();
    time.hour = 22;
    garden.choose({ plan: 0 });
    const [she = FRONT] = gardenStands(UNMOVED, garden.now);
    Object.assign(a.placed, { x: she.x, z: she.z + 3, facing: Math.PI });
    Object.assign(b.placed, { x: she.x + 1, z: she.z + 3, facing: 0 });
    const { lantern } = garden.now;
    wait(3);
    expect(garden.now.lantern).toBe(lantern);
    a.placed.facing = 0;
    wait(1);
    expect(garden.now.lantern).toBeGreaterThan(lantern);
  });

  it('opens the court with its pool when the lantern is there, until five', () => {
    const { garden, a, b, time, wait, events, down } = room();
    time.hour = 22;
    garden.choose({ plan: 2, lantern: 999 });
    const [she = FRONT] = gardenStands(UNMOVED, garden.now);
    expect(garden.water(pool)).toBeUndefined();
    Object.assign(a.placed, { x: she.x, z: she.z + 3, facing: 0 });
    wait(2);
    expect(events('a')).toContain('opens');
    expect(garden.now.isOpen).toBe(true);
    expect(garden.water(pool)).toBe(pool);
    Object.assign(a.placed, { x: UNMOVED.x, z: UNMOVED.z - 17 });
    Object.assign(b.placed, { x: UNMOVED.x + 1, z: UNMOVED.z - 17 });
    wait(1);
    expect(down).toEqual([]);
    // One has a fish on as it ends, and lands it first.
    Object.assign(b.host, { busy: true });
    time.hour = 4.8;
    wait(1);
    expect(events('a')).toContain('late');
    time.hour = 5;
    wait(1);
    expect(garden.water(pool)).toBeUndefined();
    expect(down).toEqual([{ id: 'a', words: UNMOVED.words.carried }]);
    Object.assign(b.host, { busy: false });
    wait(1);
    expect(down.map(({ id }) => id)).toEqual(['a', 'b']);
    expect(a.placed).toMatchObject(UNMOVED.out);
  });

  it('sends a page that came back all of it again', () => {
    const { garden, a, wait, of } = room();
    garden.step(0.25);
    const before = of('a').length;
    garden.greet(a);
    wait(0.5);
    expect(of('a').length).toBeGreaterThan(before);
  });
});
