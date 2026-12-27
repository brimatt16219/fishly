import { EVENING } from '@fishly/content';
import type { MidwayMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Evening } from './Evening.ts';
import type { Seat } from './IslandRoom.ts';

const { stones, joins, leaves } = EVENING;
type Told = Extract<MidwayMessage, { type: 'evening' }>;

function room(hour: number) {
  const time = { now: 1000 };
  const said: { id: string; message: Told }[] = [];
  const did: string[] = [];
  const seats: { id: string; placed: { x: number; z: number } }[] = [];
  const evening = new Evening(
    {
      seats: () => seats,
      send: ({ id }: Seat, _: string, message: Told) => said.push({ id, message }),
    } as unknown as Around,
    {
      now: () => time.now,
      hour: () => hour,
      roll: () => 0,
      did: ({ id }, act) => did.push(`${id} ${act}`),
    },
  );
  /** Somebody comes, and goes to a stone by its number, or to the middle of the pier. */
  const comes = (id: string, stone?: number) => {
    const seat = { id, placed: { x: 0, z: 0 } };
    seats.push(seat);
    const steps = (to?: number) => {
      const { x, z } = (to === undefined ? undefined : stones[to]) ?? EVENING;
      seat.placed = { x, z };
    };
    steps(stone);
    return steps;
  };
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds * 4; i++) {
      time.now += 0.25;
      evening.tick();
    }
  };
  return { evening, comes, wait, did, said };
}

describe("Everybody's Evening in the room", () => {
  it('plays a part for each stone with somebody on it, and one for two on the same', () => {
    const { evening, comes, wait, said } = room(12);
    comes('a', 0);
    comes('b', 3);
    comes('c', 3);
    comes('d');
    wait(1);
    expect(evening.parts).toBe(2);
    expect(said.filter(({ id }) => id === 'd')).toHaveLength(1);
    expect(said.at(-1)?.message).toMatchObject({ mine: [0, 3], folk: [] });
  });

  it('brings no band by day, however long one plays', () => {
    const { evening, comes, wait } = room(12);
    comes('a', 0);
    wait(joins * 9);
    expect(evening.parts).toBe(1);
  });

  it('lets one alone hear all eight at dusk, and says so once', () => {
    const { evening, comes, wait, did } = room(19);
    comes('a', 2);
    wait(joins * 7 + 2);
    expect(evening.parts).toBe(8);
    wait(20);
    expect(did).toEqual(['a part', 'a all-parts']);
  });

  it('gives a stone back to whoever steps on it, and sits down when nobody plays', () => {
    const { evening, comes, wait, said } = room(19);
    const steps = comes('a', 7);
    wait(joins + 1);
    expect(said.at(-1)?.message).toMatchObject({ mine: [7], folk: [0] });
    steps(0);
    wait(0.25);
    expect(said.at(-1)?.message).toMatchObject({ mine: [0], folk: [] });
    wait(joins * 2);
    steps();
    wait(leaves + 1);
    expect(evening.parts).toBe(0);
  });

  it('counts a stone once until all have been played, and changes the water', () => {
    const { evening, comes, wait, did } = room(12);
    const steps = comes('a', 0);
    wait(0.25);
    for (const stone of [undefined, 0, 1]) {
      steps(stone);
      wait(0.25);
    }
    expect(did).toEqual(['a part', 'a part']);
    const quiet = { area: EVENING.area, habitat: EVENING.quiet };
    expect(evening.water(quiet).habitat).toBe('some-listen');
  });
});
