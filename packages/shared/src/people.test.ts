import { AQUARIUM, LONG_BENCH_SEAT, SEA_MAP, SOCIAL } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { hallWalkMap } from './hall.ts';
import {
  hallSeats,
  lets,
  PRIVACY,
  readActRequest,
  readPeopleRequest,
  readPrivacy,
  type SeatSpot,
  seatNear,
  seatsOf,
} from './people.ts';
import { WalkMap } from './walk.ts';

const { seats: RULES } = SOCIAL;
const walk = new WalkMap(SEA_MAP);
const seats = seatsOf(SEA_MAP.obstacles, RULES);

/** Whether somebody can stand within reach of a seat with nothing between. */
function isReached(seat: SeatSpot, map: WalkMap): boolean {
  for (let turn = 0; turn < 32; turn++) {
    for (let far = 0.1; far < RULES.reach; far += 0.1) {
      const x = seat.x + Math.sin((turn / 32) * Math.PI * 2) * far;
      const z = seat.z + Math.cos((turn / 32) * Math.PI * 2) * far;
      if (map.fits(x, z) && !map.crossesWall(x, z, seat.x, seat.z)) return true;
    }
  }
  return false;
}

describe('seats', () => {
  it('are on every bench and along the docks, and each can be reached', () => {
    const benches = SEA_MAP.obstacles.filter(({ model }) => model === 'bench').length;
    expect(benches).toBeGreaterThan(10);
    expect(seats).toHaveLength(benches * 2 + RULES.edges.length);
    expect(seats.filter((seat) => !isReached(seat, walk)).map(({ id }) => id)).toEqual([]);
  });

  it('are nowhere nearer each other than two people need', () => {
    const close = seats.flatMap((a, i) =>
      seats
        .slice(i + 1)
        .filter((b) => Math.hypot(a.x - b.x, a.z - b.z) < 0.5)
        .map((b) => `${a.id} ${b.id}`),
    );
    expect(close).toEqual([]);
  });

  it('have their legs over water at the edge of a dock, and boards behind', () => {
    // The two stools of the Unpaid Bill stand at a table, and the Long Bench on salt.
    const isOnLand = (id: string) => id.includes('stool') || id.startsWith(LONG_BENCH_SEAT);
    for (const { id, x, z, turn } of RULES.edges.filter((one) => !isOnLand(one.id))) {
      const facing = (turn * Math.PI) / 180;
      const at = (far: number) => [x + Math.sin(facing) * far, z + Math.cos(facing) * far] as const;
      expect(walk.waterAt(...at(0.6)), id).toBeDefined();
      expect(walk.fits(...at(-0.6)), id).toBe(true);
    }
  });

  it('stand in the aquarium halls too', () => {
    const inside = hallSeats(AQUARIUM, RULES);
    expect(inside.length).toBe(
      AQUARIUM.furniture.filter(({ model }) => model === 'hall-bench').length * 2,
    );
    const hall = hallWalkMap(
      AQUARIUM,
      AQUARIUM.tanks.map(({ id }) => id),
    );
    expect(inside.filter((seat) => !isReached(seat, hall))).toEqual([]);
  });

  it('are taken one each, the nearest first, and never past a wall', () => {
    const [first, second] = seats;
    if (!first || !second) throw new Error('No seats');
    const at = { x: first.x, z: first.z };
    expect(seatNear(seats, at, new Set(), RULES)).toBe(first);
    expect(seatNear(seats, at, new Set([first.id]), RULES)).toBe(second);
    expect(seatNear(seats, { x: 0, z: 400 }, new Set(), RULES)).toBeUndefined();
    expect(seatNear(seats, at, new Set(), RULES, () => false)).toBeUndefined();
  });
});

describe('a player’s own choices', () => {
  it('are the usual ones for whatever is missing or not known', () => {
    expect(readPrivacy(undefined)).toEqual(PRIVACY);
    expect(
      readPrivacy({ asks: 'everybody', trades: 'nobody', online: 'no', boards: false }),
    ).toEqual({ ...PRIVACY, trades: 'nobody', boards: false });
  });

  it('let through whom they say', () => {
    const stranger = { here: false, friend: false };
    expect(lets('anyone', stranger)).toBe(true);
    expect(lets('here', stranger)).toBe(false);
    expect(lets('here', { here: true, friend: false })).toBe(true);
    expect(lets('friends', { here: true, friend: false })).toBe(false);
    expect(lets('friends', { here: false, friend: true })).toBe(true);
    expect(lets('nobody', { here: true, friend: true })).toBe(false);
  });
});

describe('what a page may send', () => {
  const id = '3f1a2b3c-0000-4000-8000-000000000000';

  it('is taken in its exact shape and nothing else', () => {
    expect(readPeopleRequest({ type: 'look', more: 1 })).toEqual({ type: 'look' });
    const token = 'abcDEF_-0123456789abcd';
    expect(readPeopleRequest({ type: 'follow', token })).toEqual({ type: 'follow', token });
    expect(readPeopleRequest({ type: 'follow', token: `${token}e` })).toBeUndefined();
    expect(readPeopleRequest({ type: 'follow', token: 'abc.EF_-0123456789abcd' })).toBeUndefined();
    expect(readPeopleRequest({ type: 'askName', name: '  Reedling ' })).toEqual({
      type: 'askName',
      name: 'Reedling',
    });
    for (const bad of [
      null,
      'look',
      { type: 'askName', name: ' ' },
      { type: 'askName', name: 'x'.repeat(30) },
      { type: 'ask', playerId: 'a b' },
      { type: 'answer', id, yes: 'yes' },
      { type: 'join', id: 'drop table' },
      { type: 'report', playerId: 'abc', kind: 'name', reason: 'personal' },
      { type: 'report', playerId: 'abc', kind: 'chat', reason: 'rude' },
      { type: 'privacy', privacy: 'mine' },
    ]) {
      expect(readPeopleRequest(bad)).toBeUndefined();
    }
    expect(readActRequest({ type: 'show', itemId: id })).toEqual({ type: 'show', itemId: id });
    expect(readActRequest({ type: 'emote', id: 'Wave!' })).toBeUndefined();
  });
});
