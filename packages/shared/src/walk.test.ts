import {
  ALTAR,
  AQUARIUM,
  BOAT_DOCKS,
  CAST_RULES,
  HALF_PINT,
  INSIDE_ROOMS,
  INSIDES,
  LOOKS,
  NOTICES,
  NUISANCE,
  SEA,
  SEA_MAP,
  SHOPS,
  TOWNSFOLK,
} from '@fishly/content';
import {
  BOAT_DOCK,
  CORAL_STEPS,
  ISLAND_PATHS,
  onQuay,
  QUAY_SPAWN,
  STAIRS,
  stepAt,
} from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { castLanding } from './cast.ts';
import { placeAt } from './chart.ts';
import { insideOf } from './hall.ts';
import { insideAt, thresholdsOf } from './insides.ts';
import { ROOM_SLACK, WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
/** Where a player arrives in the room. */
const SPAWN = QUAY_SPAWN;
/** Where someone going to a spot sets out from: the spawn at home, the landing on an islet. */
function startFor({ x, z }: { x: number; z: number }): { x: number; z: number } {
  // Whoever lives indoors is come to by a door.
  const room = insideAt(INSIDE_ROOMS, x, z);
  const door = doors.find(({ to }) => room !== undefined && to.room === room.room.id);
  if (door) return door.to;
  // Nor is there one to the banker's hall: one climbs out of a pool.
  const pool = HALF_PINT.halls.find((hall) => hall.room === room?.room.id);
  if (pool) return pool;
  // To Enough one sails, and steps ashore on its jetty.
  if (room?.room.id === 'enough') return { x: 700, z: 2400 + 14 };
  const place = placeAt(SEA, x, z);
  if (!place) throw new Error(`Nothing is at ${x}, ${z}`);
  if (place === SEA.places[0]) return SPAWN;
  const landing = BOAT_DOCKS.find((dock) => placeAt(SEA, dock.x, dock.z) === place);
  if (!landing) throw new Error(`${place.name} has no landing`);
  return { x: landing.x, z: landing.z };
}
/** The size of a step when walking the whole island, in metres. */
const STEP = 0.5;

/**
 * Every spot a player can walk to from another, on a grid a step apart,
 * going one step at a time as the page does.
 */
function reachable(from: { x: number; z: number }): Set<string> {
  const key = (i: number, j: number) => `${i},${j}`;
  const start: [number, number] = [Math.round(from.x / STEP), Math.round(from.z / STEP)];
  const seen = new Set([key(...start)]);
  const queue = [start];
  while (queue.length > 0) {
    const [i, j] = queue.pop() as [number, number];
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const ni = i + di;
      const nj = j + dj;
      if (seen.has(key(ni, nj))) continue;
      const to = walk.step(i * STEP, j * STEP, ni * STEP, nj * STEP);
      if (to.x !== ni * STEP || to.z !== nj * STEP) continue;
      seen.add(key(ni, nj));
      queue.push([ni, nj]);
    }
  }
  return seen;
}

/** Walking a whole island takes a few seconds, so each is done once, when first needed. */
const walked = new Map<string, Set<string>>();
const everywhere = (from: { x: number; z: number } = SPAWN) => {
  const start = `${from.x},${from.z}`;
  const found = walked.get(start) ?? reachable(from);
  walked.set(start, found);
  return found;
};
const canReach = (x: number, z: number, reach: number) =>
  [...everywhere(startFor({ x, z }))].some((spot) => {
    const [i = 0, j = 0] = spot.split(',').map(Number);
    return Math.hypot(i * STEP - x, j * STEP - z) <= reach - 0.3;
  });

describe('the walk map of Lanternquay', () => {
  it('lets a player stand where they arrive', () => {
    expect(walk.fits(SPAWN.x, SPAWN.z)).toBe(true);
  });

  it('can walk from the dock to the shops, the wardrobe, the notice board and the aquarium', {
    timeout: 30_000,
  }, () => {
    for (const place of [
      ...SHOPS.merchants,
      ...SHOPS.rodShops,
      ...SHOPS.baitShops,
      ...NOTICES.boards,
      AQUARIUM.doors,
    ]) {
      expect(canReach(place.x, place.z, place.reach), `${place.x}, ${place.z}`).toBe(true);
    }
    for (const wardrobe of LOOKS.wardrobes) {
      expect(canReach(wardrobe.x, wardrobe.z, LOOKS.wardrobeReach)).toBe(true);
    }
  });

  it('can walk to Nuisance wherever it turns up, and all the way round it', {
    timeout: 60_000,
  }, () => {
    for (const { place, x, z } of NUISANCE.spots) {
      expect(canReach(x, z, NUISANCE.reach), `${place} ${x}, ${z}`).toBe(true);
      const round = Array.from({ length: 25 }, (_, i) => {
        const turn = (i / 24) * Math.PI * 2;
        return { x: x + Math.sin(turn) * 2, z: z + Math.cos(turn) * 2 };
      });
      for (const [i, to] of round.slice(1).entries()) {
        const from = round[i] ?? to;
        expect(walk.fits(to.x, to.z), `${place} ${to.x}, ${to.z}`).toBe(true);
        expect(walk.crossesWall(from.x, from.z, to.x, to.z)).toBe(false);
      }
    }
  });

  it('can walk up onto the terrace by the steps', () => {
    // On the terrace, in front of the tackle shop's door.
    const { x, z } = onQuay('tackle', 0, 3.2);
    expect(walk.onLand(x, z)).toBe(true);
    expect(canReach(x, z, 0.6)).toBe(true);
  });

  it('keeps players out of deep water, off the edge of the dock and out of walls', () => {
    // Out at sea, and just off the side of the dock.
    expect(walk.fits(0, 60)).toBe(false);
    expect(walk.fits(0, -60)).toBe(false);
    expect(walk.fits(1.7, 44)).toBe(false);
    // Inside the tackle shop, and in the trunk of a tree.
    const shop = onQuay('tackle', 0, 0);
    expect(walk.fits(shop.x, shop.z)).toBe(false);
    expect(walk.fits(-46, -22)).toBe(false);
    // Nothing walked to is out at sea: the island is about 102 m across and 80 m deep,
    // and the docks reach 20 m out.
    for (const spot of everywhere()) {
      const [i = 0, j = 0] = spot.split(',').map(Number);
      expect(Math.abs(i * STEP)).toBeLessThan(56);
      expect(j * STEP).toBeGreaterThan(-51);
      expect(j * STEP).toBeLessThan(54);
    }
  });

  it('lets a player wade a little way into the shallows', () => {
    // The south beach ends where nothing is land any more.
    let south = -40;
    while (walk.onLand(0, south)) south -= 0.1;
    expect(walk.onLand(0, south - 0.6)).toBe(false);
    expect(walk.fits(0, south - 0.6)).toBe(true);
    expect(walk.fits(0, south - 2.4)).toBe(false);
  });

  it('does not let anyone climb the terrace except by the steps', () => {
    // Straight up the bank east of the steps, where its edge runs at a slant.
    expect(walk.crossesWall(-7, 21, -7, 18)).toBe(true);
    expect(walk.step(-7, 19.75, -7, 19.4)).toEqual({ x: -7, z: 19.75 });
    // Up the steps.
    expect(walk.crossesWall(-10, 21.8, -10, 20)).toBe(false);
  });

  it('can walk all round the island: the market street, the harbour, the quiet quarter, the wood, over the stream and up the cliff', () => {
    for (const [x, z] of [
      [0, 2], // The market street.
      [26, 26], // The harbour's front.
      [20, -20], // The lane past the houses.
      [28.5, -27], // The green before the inn.
      [0, -44.6], // The south beach.
      [-34.5, -18], // The wood.
      [-28, 20], // The footbridge over the stream.
      [-46, 0], // The clearing by the west beach.
      [41, 4], // The top of the cliff, by the lighthouse.
    ] as const) {
      expect(canReach(x, z, 1.3), `${x}, ${z}`).toBe(true);
    }
  });

  it('does not let anyone climb the cliff except by its stairs', () => {
    // Straight up the cliff's west face, and then up its stairs.
    expect(walk.crossesWall(35, -3, 39, -3)).toBe(true);
    expect(walk.crossesWall(STAIRS.x, STAIRS.z, STAIRS.x + 4, STAIRS.z)).toBe(false);
  });

  it('keeps players out of the stream and the pond except on the footbridge, and the pond alone is fished', () => {
    expect(walk.fits(-29, 10)).toBe(false);
    expect(walk.waterAt(-29, 10)).toBeUndefined();
    // The pond in the west of the island, at the stream's head.
    expect(walk.fits(-31, -6)).toBe(false);
    expect(walk.waterAt(-31, -6)?.habitat).toBe('pond');
    expect(walk.fits(-28, 20)).toBe(true);
  });

  it('slides a player along whatever blocks them', () => {
    // Walking into the front of the tackle shop at a slant keeps the sideways part.
    const front = onQuay('tackle', 0.1, 0);
    let z = front.z + 4;
    while (walk.fits(front.x, z - 0.02)) z -= 0.02;
    const to = walk.step(front.x, z, front.x + 0.3, z - 0.3);
    expect(to.x).toBeCloseTo(front.x + 0.3);
    expect(to.z).toBeCloseTo(z);
  });

  it('gives the room a little more room than the page', () => {
    // Where the page stops a player, the room still accepts them.
    for (const spot of everywhere()) {
      const [i = 0, j = 0] = spot.split(',').map(Number);
      expect(walk.fits(i * STEP, j * STEP, ROOM_SLACK)).toBe(true);
    }
    let x = SPAWN.x;
    while (walk.fits(x, SPAWN.z)) x += 0.01;
    expect(walk.fits(x + 0.05, SPAWN.z)).toBe(false);
    expect(walk.fits(x + 0.05, SPAWN.z, ROOM_SLACK)).toBe(true);
  });

  it('finds a way round what is in the way', () => {
    const counter = onQuay('tackle', 0, 3.4);
    const path = walk.route(SPAWN, counter);
    expect(path).toBeDefined();
    const corners = path ?? [];
    expect(corners.at(-1)).toEqual(counter);
    let from: { x: number; z: number } = SPAWN;
    for (const corner of corners) {
      expect(walk.crossesWall(from.x, from.z, corner.x, corner.z)).toBe(false);
      from = corner;
    }
    expect(walk.route(SPAWN, { x: 0, z: 60 })).toBeUndefined();
  });

  it('glances off a post walked into head on', () => {
    // Walking straight along the dock's edge into a lantern post.
    const lamp = SEA_MAP.obstacles.find(
      (spot) => spot.model === 'lantern-post' && spot.z === onQuay('pier', 0, 4).z,
    );
    if (!lamp) throw new Error('No lantern post on the dock');
    let at = { x: lamp.x - 0.2, z: lamp.z + 1.5 };
    expect(walk.fits(at.x, at.z)).toBe(true);
    for (let i = 0; i < 60; i++) at = walk.step(at.x, at.z, at.x, at.z - 0.06);
    expect(at.z).toBeLessThan(lamp.z - 0.5);
  });

  it('lets nobody walk over deep water, not even somebody who is there already', () => {
    expect(walk.step(0, 60, 0, 59.5)).toEqual({ x: 0, z: 60 });
  });

  it('lets a player back who is a hair past an edge, where the room allows it', () => {
    // Along the dock's edge: the farthest spot out that only the slack holds.
    const { z } = onQuay('pier', 0, 12);
    let x = 0;
    while (walk.fits(x, z)) x += 0.01;
    expect(walk.fits(x, z, ROOM_SLACK)).toBe(true);
    const back = walk.step(x, z, x - 0.06, z);
    expect(back.x).toBeLessThan(x);
    expect(walk.fits(back.x, back.z)).toBe(true);
  });

  it('knows whose water is where, out to the deep', () => {
    expect(walk.waterAt(0, 112)).toEqual({ area: 'lanternquay', habitat: 'shallows' });
    expect(walk.waterAt(0, -130)).toEqual({ area: 'open-sea', habitat: 'channels' });
    expect(walk.waterAt(-20, -378)).toEqual({ area: 'open-sea', habitat: 'channels' });
    expect(walk.waterAt(-20, -381)).toEqual({ area: 'open-sea', habitat: 'deep' });
    // The reef lies round the wreck, and shallower water round the farthest islet.
    expect(walk.waterAt(-216 + 24, 142 + 4)).toEqual({ area: 'open-sea', habitat: 'reef' });
    expect(walk.waterAt(-282, 398 + 40)).toEqual({ area: 'open-sea', habitat: 'channels' });
    expect(walk.waterAt(-282, 398 + 90)).toEqual({ area: 'open-sea', habitat: 'deep' });
  });

  it('knows the waters by how they look', () => {
    expect(walk.waterAt(0, 55)?.habitat).toBe('harbour');
    expect(walk.waterAt(-4, 40)?.habitat).toBe('harbour');
    // The pond is fished, and the stream that feeds it is not.
    expect(walk.waterAt(-31, -7)).toEqual({ area: 'lanternquay', habitat: 'pond' });
    expect(walk.waterAt(-29, 12)).toBeUndefined();
    // Off the cliff and down the east coast, and the open sea round the rest.
    expect(walk.waterAt(52, 14)?.habitat).toBe('rocks');
    expect(walk.waterAt(54, -20)?.habitat).toBe('rocks');
    expect(walk.waterAt(0, -60)?.habitat).toBe('shallows');
    expect(walk.waterAt(-62, 0)?.habitat).toBe('shallows');
    // Land and the dock are not water.
    expect(walk.waterAt(0, 0)).toBeUndefined();
    expect(walk.waterAt(0, 45)).toBeUndefined();
  });

  it('lands a cast from the end of the dock in the harbour', () => {
    const spot = castLanding(0, 51, 0, 0.6, CAST_RULES);
    expect(walk.waterAt(spot.x, spot.z)?.habitat).toBe('harbour');
  });
});

describe('the paths of Lanternquay', () => {
  /** The arrival quay's paving: from the pier to the terrace steps, to the fish stall and to the well; and the footbridge. */
  const ARRIVAL = [
    [
      [0, 34],
      [0, 27.4],
      [-3, 23],
      [-10, 22.6],
      [-10, 20.4],
    ],
    [
      [0, 27.4],
      [6.6, 22.4],
    ],
    // Over the footbridge, from the east bank to the west.
    [
      [-23, 20],
      [-28, 20],
      [-33.2, 20],
    ],
  ] as const;

  it('can all be walked from end to end without stopping', () => {
    for (const path of [...ISLAND_PATHS, ...ARRIVAL]) {
      const [first] = path;
      if (!first) continue;
      let at = { x: first[0], z: first[1] };
      expect(walk.fits(at.x, at.z), `${at.x}, ${at.z}`).toBe(true);
      for (const [x, z] of path.slice(1)) {
        const steps = Math.ceil(Math.hypot(x - at.x, z - at.z) / 0.1);
        const from = at;
        for (let k = 1; k <= steps; k++) {
          const to = {
            x: from.x + ((x - from.x) * k) / steps,
            z: from.z + ((z - from.z) * k) / steps,
          };
          at = walk.step(at.x, at.z, to.x, to.z);
          expect(
            Math.hypot(at.x - to.x, at.z - to.z),
            `stopped near ${to.x.toFixed(1)}, ${to.z.toFixed(1)}`,
          ).toBeLessThan(0.05);
        }
      }
    }
  });

  // One test for each, as the search for a way takes seconds on a busy computer.
  // Whoever is in the Bellows is walked up to in `bellows.test.ts`, and the castaways of Seven
  // Alone, who come to supper and have only planks to them, in `sevenAlone.test.ts`.
  it.each(
    TOWNSFOLK.people.filter(
      ({ x, z }) => insideOf(x, z) === undefined && placeAt(SEA, x, z)?.id !== 'seven-alone',
    ),
  )('can walk up to $name, who stands in the way', { timeout: 30_000 }, (person) => {
    // Whoever is not always there, or goes elsewhere one day, is in nobody's way.
    const goes = person.comes ?? person.later ?? person.travels ?? person.called;
    expect(walk.fits(person.x, person.z)).toBe(goes !== undefined);
    // Some spot within talking reach can be walked to from the spawn, or the islet's landing.
    const near = Array.from({ length: 16 }, (_, i) => ({
      x: person.x + (person.reach - 0.6) * Math.sin((i * Math.PI) / 8),
      z: person.z + (person.reach - 0.6) * Math.cos((i * Math.PI) / 8),
    })).filter((spot) => walk.fits(spot.x, spot.z));
    expect(near.some((spot) => walk.route(startFor(person), spot, 0.5, 700) !== undefined)).toBe(
      true,
    );
  });

  it('can walk out along both docks to their ends and berths', { timeout: 30_000 }, () => {
    for (const goal of [
      onQuay('eastDock', 0, 9.4),
      onQuay('eastDock', 6.6, 3.2),
      { x: BOAT_DOCK.x, z: BOAT_DOCK.z + 10.6 },
      onQuay('boatDock', -6.6, 3.2),
      onQuay('boatDock', -6.6, 7.8),
    ]) {
      expect(walk.route(SPAWN, goal), `${goal.x}, ${goal.z}`).toBeDefined();
    }
  });
});

describe('the islets', () => {
  const islets = SEA.places.slice(1);

  it.each(islets)('$name can be walked about from its landing, and not off it', (place) => {
    const spots = [...everywhere(startFor(place))].map((spot) => spot.split(',').map(Number));
    // Room to walk about: each spot is a quarter of a square metre.
    expect(spots.length).toBeGreaterThan(400);
    for (const [i = 0, j = 0] of spots) {
      expect(placeAt(SEA, i * STEP, j * STEP)).toBe(place);
    }
  });

  it('let a player climb onto the wreck by its plank, and up to the shrine', () => {
    const [reef, knoll] = ['brokenback-reef', 'tidelight-knoll'].map((id) =>
      islets.find((place) => place.id === id),
    );
    if (!reef || !knoll) throw new Error('No reef or knoll');
    expect(canReach(reef.x, reef.z - 5.5, 0.6)).toBe(true);
    expect(canReach(knoll.x, knoll.z - 0.6, 0.8)).toBe(true);
    // And round it to the arch in its side.
    expect(canReach(ALTAR.way.x, ALTAR.way.z, 0.8)).toBe(true);
  });
});

describe('Coral Steps', () => {
  const place = SEA.places.find((one) => one.id === 'coral-steps');
  if (!place) throw new Error('No Coral Steps');
  const landing = startFor(place);

  it('can be climbed to the top, on both sides of its stream, and the cove behind it reached', () => {
    // A spot on each step to either side of the stream, and the far beach.
    for (const [x, z] of [
      [-10, 10],
      [28, 6],
      [-10, -3],
      [22, -3],
      [-22, -14],
      [24, -13],
      [-8, -22],
      [20, -23],
      [21, 17],
    ] as const) {
      expect(canReach(place.x + x, place.z + z, 1.5), `${x}, ${z}`).toBe(true);
    }
  });

  it('is climbed only by its stairs', () => {
    const spots = everywhere(landing);
    for (const spot of spots) {
      const [i = 0, j = 0] = spot.split(',').map(Number);
      const [x, z] = [i * STEP - place.x, j * STEP - place.z];
      const here = stepAt(x, z);
      for (const [di, dj] of [
        [1, 0],
        [0, 1],
      ] as const) {
        if (!spots.has(`${i + di},${j + dj}`) || stepAt(x + di * STEP, z + dj * STEP) === here) {
          continue;
        }
        const to = walk.step(i * STEP, j * STEP, (i + di) * STEP, (j + dj) * STEP);
        if (to.x !== (i + di) * STEP || to.z !== (j + dj) * STEP) continue;
        const flight = CORAL_STEPS.flights.some(
          (one) => Math.abs(x - one.x) < 1.3 && Math.abs(z - one.z) < 1.3,
        );
        expect(flight, `${x}, ${z}`).toBe(true);
      }
    }
  });

  it('has a lagoon off its beach and a drop-off all round, from the dock and the broken edge', () => {
    for (const [x, z, facing, habitat] of [
      [-28, 40, 0, 'drop-off'],
      [-10, 20, 0, 'lagoon'],
      [0, 24, 0, 'lagoon'],
      [44, 8, Math.PI / 2, 'drop-off'],
    ] as const) {
      const spot = castLanding(place.x + x, place.z + z, facing, 0.8, CAST_RULES);
      expect(walk.waterAt(spot.x, spot.z), `${x}, ${z}`).toEqual({ area: 'coral-steps', habitat });
    }
  });

  it('has pools to fish at their own heights, each from beside it', () => {
    const spots = [...everywhere(landing)].map((spot) => {
      const [i = 0, j = 0] = spot.split(',').map(Number);
      return { x: i * STEP, z: j * STEP };
    });
    // Not the one behind a door of the Toll Rock, which is this area's water too.
    const isHere = ([x, z]: readonly [number, number] | readonly number[] = []) =>
      Math.hypot((x ?? 0) - place.x, (z ?? 0) - place.z) < 200;
    for (const pool of (SEA_MAP.pools ?? []).filter(
      ({ area, outline }) => area === 'coral-steps' && isHere(outline[0]),
    )) {
      const { outline, y } = pool;
      const [x, z] = [0, 1].map(
        (axis) => outline.reduce((sum, at) => sum + (at[axis] ?? 0), 0) / outline.length,
      ) as [number, number];
      const near = (spot: { x: number; z: number }) => Math.hypot(spot.x - x, spot.z - z) < 9;
      // Some place a player can stand, from which some cast lands in it.
      const fished = spots.filter(near).some((from) =>
        Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((facing) => {
          const at = castLanding(from.x, from.z, facing, 0.2, CAST_RULES);
          return walk.poolAt(at.x, at.z) === pool && walk.castReaches(from.x, from.z, at.x, at.z);
        }),
      );
      expect(fished, `the pool ${y} m up`).toBe(true);
    }
  });

  it('lets a line down to a lower pool or the sea, and never up to a higher one', () => {
    const at = (x: number, z: number) => [place.x + x, place.z + z] as const;
    const [low, broad, sea] = [at(7, 10), at(7, -2), at(-28, 46)];
    expect(walk.waterAt(...low)).toEqual({ area: 'coral-steps', habitat: 'pools' });
    expect(walk.waterAt(...broad)).toEqual({ area: 'coral-steps', habitat: 'second-step' });
    expect(walk.castReaches(...at(12, 0), ...low)).toBe(true);
    expect(walk.castReaches(...at(12, 5), ...broad)).toBe(false);
    expect(walk.castReaches(...at(-28, 40), ...sea)).toBe(true);
    expect(walk.castReaches(...at(-28, 40), ...low)).toBe(false);
  });

  it('has no fishing from a bridge into the bridge itself', () => {
    expect(walk.waterAt(place.x + 7, place.z + 6.55)).toBeUndefined();
  });

  it('keeps players out of its pools', () => {
    for (const pool of CORAL_STEPS.pools) {
      const middle = [0, 1].map(
        (axis) => pool.outline.reduce((sum, at) => sum + (at[axis] ?? 0), 0) / pool.outline.length,
      );
      const [x = 0, z = 0] = middle;
      expect(canReach(place.x + x, place.z + z, 1)).toBe(false);
    }
  });
});
