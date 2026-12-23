import { AQUARIUM, FISH } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  fishLength,
  HALL_AT,
  hallWalkMap,
  isIndoors,
  openRooms,
  readHallRequest,
  roomAt,
  shutBefore,
  tankDistance,
} from './hall.ts';

const inHall = (spot: { x: number; z: number }) => ({
  x: spot.x + HALL_AT.x,
  z: spot.z + HALL_AT.z,
});
const all = AQUARIUM.tanks.map((tank) => tank.id);
const first = all.slice(0, 1);
const species = (id: string) => {
  const found = FISH.find((fish) => fish.id === id);
  if (!found) throw new Error(`No ${id}`);
  return found;
};

describe('the rooms of a hall', () => {
  it('begins with one and grows with the tanks', () => {
    expect(openRooms(AQUARIUM, []).map((room) => room.id)).toEqual(['lamplit']);
    expect(openRooms(AQUARIUM, ['first-light', 'breakwater']).map((room) => room.id)).toEqual([
      'lamplit',
      'harbour',
    ]);
    expect(openRooms(AQUARIUM, all)).toHaveLength(AQUARIUM.rooms.length);
  });

  it('opens a room only from one already open', () => {
    const basin = AQUARIUM.tanks.find((tank) => tank.id === 'great-basin');
    if (!basin) throw new Error('No basin');
    expect(shutBefore(AQUARIUM, basin, first)?.id).toBe('gallery');
    expect(shutBefore(AQUARIUM, basin, [...first, 'long-water'])).toBeUndefined();
  });
});

describe('walking in a hall', () => {
  const start = inHall(AQUARIUM.entrance);

  it('stands far outside the sea', () => {
    expect(isIndoors(start.z)).toBe(true);
    expect(isIndoors(-700)).toBe(false);
  });

  it('lets a player reach the glass of every tank in it', () => {
    const walk = hallWalkMap(AQUARIUM, all);
    expect(walk.fits(start.x, start.z)).toBe(true);
    for (const tank of AQUARIUM.tanks) {
      const front = inHall({ x: tank.x, z: tank.z + tank.size[1] / 2 + 0.8 });
      expect(tankDistance(tank, front.x, front.z)).toBeLessThan(AQUARIUM.tankReach);
      expect(walk.route(start, front, 0.5), tank.id).toBeDefined();
    }
  });

  it('keeps players out of tanks, the keeper and rooms still shut', () => {
    const walk = hallWalkMap(AQUARIUM, first);
    const tank = AQUARIUM.tanks[0];
    if (!tank) throw new Error('No tank');
    const inside = inHall(tank);
    expect(walk.fits(inside.x, inside.z)).toBe(false);
    const keeper = inHall(AQUARIUM.keeper);
    expect(walk.fits(keeper.x, keeper.z)).toBe(false);
    const wing = inHall({ x: -17, z: 0 });
    expect(walk.fits(wing.x, wing.z)).toBe(false);
    expect(hallWalkMap(AQUARIUM, [...first, 'breakwater']).fits(wing.x, wing.z)).toBe(true);
    // The place of a tank not bought yet is open floor.
    const empty = inHall({ x: 4.6, z: -4 });
    expect(walk.fits(empty.x, empty.z)).toBe(true);
  });

  it('knows the room a spot is in, and the doorway between two', () => {
    const rooms = openRooms(AQUARIUM, all);
    expect(roomAt(rooms, start.x, start.z)?.id).toBe('lamplit');
    const doorway = inHall({ x: -8.5, z: 0 });
    expect(roomAt(rooms, doorway.x, doorway.z)?.id).toBe('harbour');
    expect(roomAt(rooms, 0, 0)).toBeUndefined();
  });
});

describe('how long a fish is', () => {
  it('grows with its weight', () => {
    const sprat = species('dock-sprat');
    expect(fishLength(sprat, 120)).toBeGreaterThan(fishLength(sprat, 20));
  });

  it('gives every fish in the game a tank that takes it, even as a Giant', () => {
    const longest = Math.max(...AQUARIUM.tanks.map((tank) => tank.fits));
    for (const fish of FISH) {
      expect(fishLength(fish, fish.weight.max * 2000), fish.id).toBeLessThanOrEqual(longest);
    }
    const smallest = AQUARIUM.tanks[0]?.fits ?? 0;
    // Most of what a level 8 player has caught fits the first tank.
    const home = FISH.filter((fish) => fish.area === 'lanternquay');
    const fits = home.filter((fish) => fishLength(fish, fish.weight.max * 1000) <= smallest);
    expect(fits.length).toBeGreaterThanOrEqual(home.length - 3);
  });
});

describe('a hall request', () => {
  const itemId = '11111111-2222-4333-8444-555555555555';
  it('is read when it is one', () => {
    for (const request of [
      { type: 'enter' },
      { type: 'leave' },
      { type: 'buyTank', tankId: 'hearthside' },
      { type: 'put', tankId: 'first-light', itemId },
      { type: 'take', itemId },
      { type: 'habitat', tankId: 'first-light', habitatId: 'kelp-forest' },
      { type: 'place', tankId: 'first-light', kind: 'plant', place: 0, decorId: null },
      { type: 'place', tankId: 'first-light', kind: 'ornament', place: 1, decorId: 'statue:x' },
    ]) {
      expect(readHallRequest(request)).toEqual(request);
    }
  });

  it('is refused when it is not', () => {
    for (const request of [
      null,
      'enter',
      { type: 'open' },
      { type: 'put', tankId: 'first-light', itemId: 'x' },
      { type: 'buyTank', tankId: 'A tank' },
      { type: 'place', tankId: 'first-light', kind: 'plant', place: -1, decorId: null },
      { type: 'place', tankId: 'first-light', kind: 'plant', place: 1.5, decorId: null },
      { type: 'place', tankId: 'first-light', kind: 'roof', place: 0, decorId: null },
      { type: 'place', tankId: 'first-light', kind: 'plant', place: 0 },
    ]) {
      expect(readHallRequest(request)).toBeUndefined();
    }
  });
});
