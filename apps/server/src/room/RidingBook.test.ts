import { DUSKQUILL_RULES } from '@fishly/content';
import type { SchoolMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { RidingBook } from './RidingBook.ts';

const { book: rules } = DUSKQUILL_RULES;
const [book] = rules.platforms;
if (!book) throw new Error('No book');
const MIDDLE = { x: 300, z: 4000 };
const edge = (end: 'from' | 'to') => ({ x: MIDDLE.x + book[end].x, z: MIDDLE.z + book[end].z });

function library(readers = 1) {
  const clock = { now: 0 };
  const said: SchoolMessage[] = [];
  const seats = Array.from({ length: readers }, (_, i) => ({
    id: `reader-${i}`,
    placed: { ...edge('from') },
    host: { busy: false },
  })) as unknown as Seat[];
  const around = {
    seats: () => seats,
    seat: (id: string) => seats.find((one) => one.id === id),
    isTrading: () => false,
    apart: () => false,
    stands: ({ placed }: Seat, at: { x: number; z: number }, reach: number) =>
      Math.hypot(placed.x - at.x, placed.z - at.z) <= reach,
    send: (_: Seat, __: string, message: SchoolMessage) => said.push(message),
  } as unknown as Around;
  const riding = new RidingBook(around, rules, {
    clock: () => clock.now,
    room: () => MIDDLE,
    board: (seat, ownerId) => {
      (seat as { aboard?: object }).aboard = { ownerId };
    },
    putAshore: (seat, spot) => {
      delete (seat as { aboard?: object }).aboard;
      Object.assign(seat.placed, spot);
    },
    carried: () => {},
  });
  const [seat] = seats;
  if (!seat) throw new Error('No reader');
  /** Until it has just come to rest at an end. */
  const waitFor = (isThere: () => boolean) => {
    for (let i = 0; i < 400; i++) {
      clock.now += 0.2;
      riding.tick();
      if (isThere()) return;
    }
    throw new Error('It never came');
  };
  return { clock, said, seat, seats, riding, waitFor };
}

describe('the Riding Book', () => {
  it('takes a reader from the ground to the upper gallery, and sets them down there', () => {
    const { seat, said, riding, waitFor } = library();
    waitFor(() => {
      riding.ride(seat);
      return riding.carries(seat);
    });
    waitFor(() => !riding.carries(seat));
    expect(said.at(-1)).toEqual({ type: 'ashore', at: 'high' });
    expect(seat.placed).toMatchObject(edge('to'));
  });

  it('lets nobody on from far off, with a line out, or while it is away', () => {
    const { seat, said, riding, waitFor } = library();
    Object.assign(seat.placed, { x: MIDDLE.x + 10, z: MIDDLE.z + 8 });
    riding.ride(seat);
    expect(said.at(-1)).toEqual({ type: 'waits', problem: 'away' });
    Object.assign(seat.placed, edge('from'));
    Object.assign(seat.host, { busy: true });
    riding.ride(seat);
    expect(said.at(-1)).toEqual({ type: 'waits', problem: 'fishing' });
    Object.assign(seat.host, { busy: false });
    // Up there it is, and they are down here.
    waitFor(() => {
      riding.ride(seat);
      if (riding.carries(seat)) riding.left(seat);
      delete seat.aboard;
      const last = said.at(-1);
      return last?.type === 'waits' && last.problem === 'gone';
    });
    expect(riding.carries(seat)).toBe(false);
  });

  it('has room for so many and no more', () => {
    const { seats, said, riding, waitFor } = library(rules.body.places + 1);
    const [first] = seats;
    waitFor(() => {
      if (first) riding.ride(first);
      return first !== undefined && riding.carries(first);
    });
    for (const one of seats.slice(1)) riding.ride(one);
    expect(seats.filter((one) => riding.carries(one))).toHaveLength(rules.body.places);
    expect(said.at(-1)).toEqual({ type: 'waits', problem: 'full' });
  });

  it('forgets whoever leaves', () => {
    const { seat, riding, waitFor } = library();
    waitFor(() => {
      riding.ride(seat);
      return riding.carries(seat);
    });
    riding.left(seat);
    expect(riding.carries(seat)).toBe(false);
  });
});
