import { BOAT_DOCKS, BOATS, type Boat, LANTERNQUAY_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  ashoreFrom,
  BOARD_REACH,
  chooseMooring,
  deckDistance,
  deckHeight,
  fitsDeck,
  moored,
  nearestDeck,
  oneTurn,
  type Pose,
  type Sailing,
  SEA_REACH,
  SeaMap,
  sail,
  toBoat,
  toSea,
  walkDeck,
} from './sail.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(LANTERNQUAY_MAP);
const sea = new SeaMap(LANTERNQUAY_MAP, walk);

function boat(id: string): Boat {
  const found = BOATS.find((entry) => entry.id === id);
  if (!found) throw new Error(`No boat ${id}`);
  return found;
}

const still = (at: Pose): Sailing => ({ ...at, vx: 0, vz: 0 });
/** Sails a boat with the same push for some seconds, so many steps a second. */
function run(
  b: Boat,
  from: Sailing,
  push: { x: number; z: number } | undefined,
  seconds: number,
  steps = 30,
) {
  let at = from;
  for (let i = 0; i < seconds * steps; i++) at = sail(b, at, push, 1 / steps, sea);
  return at;
}
const OUT = still({ x: 0, z: 70, facing: 0 });

describe('places on a boat', () => {
  it('turn with it, and back again', () => {
    const at = { x: 10, z: 20, facing: Math.PI / 2 };
    // The bow points to +x, so a metre ahead is a metre along x.
    expect(toSea(at, 0, 1).x).toBeCloseTo(11);
    const there = toSea(at, 0.4, -1.3);
    const back = toBoat(at, there.x, there.z);
    expect(back.x).toBeCloseTo(0.4);
    expect(back.z).toBeCloseTo(-1.3);
  });
});

describe('sailing', () => {
  it('reaches full speed in the time it says, and no more', () => {
    for (const b of BOATS) {
      const at = run(b, OUT, { x: 0, z: 1 }, b.gather + 0.2);
      expect(Math.hypot(at.vx, at.vz), b.id).toBeCloseTo(b.speed, 1);
    }
  });

  it('swings round toward the push instead of turning at once', () => {
    const skiff = boat('sailing-skiff');
    const soon = run(skiff, OUT, { x: 1, z: 0 }, 0.3);
    expect(soon.facing).toBeGreaterThan(0.1);
    expect(soon.facing).toBeLessThan(0.8);
    const later = run(skiff, OUT, { x: 1, z: 0 }, 4);
    expect(later.facing).toBeCloseTo(Math.PI / 2, 2);
    expect(later.vx).toBeCloseTo(skiff.speed, 1);
  });

  it('runs on a little when let go, then lies still', () => {
    const galleon = boat('old-galleon');
    const going = run(galleon, OUT, { x: 0, z: 1 }, 6);
    const soon = run(galleon, going, undefined, 1);
    expect(soon.z - going.z).toBeGreaterThan(3);
    const later = run(galleon, going, undefined, 12);
    expect(Math.hypot(later.vx, later.vz)).toBe(0);
  });

  it('stops at the shore and gets off it again', () => {
    const rowboat = boat('rowboat');
    const start = still({ x: 0, z: -80, facing: 0 });
    const ashore = run(rowboat, start, { x: 0, z: 1 }, 25);
    expect(ashore.z).toBeLessThan(-40);
    expect(sea.clearance(rowboat, ashore)).toBeGreaterThan(-0.1);
    expect(sea.clearance(rowboat, ashore)).toBeLessThan(0.6);
    const off = run(rowboat, ashore, { x: 0, z: -1 }, 6);
    expect(off.z).toBeLessThan(ashore.z - 8);
  });

  it('is never held by a dock it lies against, unless pushed into it', () => {
    const stuck: string[] = [];
    for (const b of BOATS) {
      for (const dock of BOAT_DOCKS) {
        for (const mooring of dock.moorings) {
          if (b.length > mooring.length || b.beam > mooring.beam) continue;
          for (let i = 0; i < 8; i++) {
            const wanted = (i * Math.PI) / 4;
            const push = { x: Math.sin(wanted), z: Math.cos(wanted) };
            const from = moored(mooring);
            const at = run(b, still(from), push, 18, 15);
            const away = Math.hypot(at.x - from.x, at.z - from.z);
            const off = Math.abs(oneTurn(wanted - at.facing));
            const free = [push, { x: push.x, z: 0 }, { x: 0, z: push.z }].some(
              ({ x, z }) =>
                Math.hypot(x, z) > 0.5 &&
                sea.allows(b, at, { ...at, x: at.x + x * 0.08, z: at.z + z * 0.08 }),
            );
            if (away < 2 && off > 0.2 && free)
              stuck.push(
                `${b.id} ${dock.name} ${mooring.x} way ${i} off ${off.toFixed(1)} away ${away.toFixed(1)}`,
              );
          }
        }
      }
    }
    expect(stuck).toEqual([]);
  }, 30_000);

  it('goes no farther than the sea does', () => {
    const at = run(boat('racing-cutter'), OUT, { x: 0, z: 1 }, 15);
    expect(Math.hypot(at.x, at.z)).toBeLessThanOrEqual(SEA_REACH);
  });
});

describe('the moorings', () => {
  const berths = BOAT_DOCKS.flatMap((dock) =>
    dock.moorings.flatMap((mooring, index) =>
      BOATS.filter((b) => b.length <= mooring.length && b.beam <= mooring.beam).map((b) => ({
        name: `${b.id} at ${dock.name} ${index}`,
        b,
        at: moored(mooring),
      })),
    ),
  );

  it('lie at docks a player can stand at', () => {
    for (const dock of BOAT_DOCKS) expect(walk.fits(dock.x, dock.z), dock.name).toBe(true);
  });

  it('have clear water, a dock to step from and to, and a way out to sea', () => {
    for (const { name, b, at } of berths) {
      expect(sea.clearance(b, at), name).toBeGreaterThan(0);
      let near = Number.POSITIVE_INFINITY;
      let spot = { x: 0, z: 0 };
      for (let x = at.x - 9; x <= at.x + 9; x += 0.5) {
        for (let z = at.z - 9; z <= at.z + 9; z += 0.5) {
          const away = deckDistance(b, at, x, z);
          if (away < near && walk.fits(x, z)) [near, spot] = [away, { x, z }];
        }
      }
      expect(near, name).toBeLessThan(BOARD_REACH);
      const here = toBoat(at, spot.x, spot.z);
      expect(ashoreFrom(at, nearestDeck(b, here), walk), name).toBeDefined();
      const ways = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);
      const out = ways.some((way) => {
        const there = run(b, still(at), { x: Math.sin(way), z: Math.cos(way) }, 6, 10);
        return Math.hypot(there.x - at.x, there.z - at.z) > 8;
      });
      expect(out, name).toBe(true);
    }
  }, 60_000);

  it('give a called boat the first free one that takes it', () => {
    const [yard] = BOAT_DOCKS;
    if (!yard) throw new Error('No dock');
    const rowboat = boat('rowboat');
    const first = chooseMooring(rowboat, yard, []);
    expect(first).toBe(yard.moorings[0]);
    if (!first) return;
    expect(chooseMooring(rowboat, yard, [{ boat: rowboat, at: moored(first) }])).toBe(
      yard.moorings[1],
    );
    const large = chooseMooring(boat('old-galleon'), yard, []);
    expect(large?.length).toBeGreaterThan(14);
    // With every one taken, it still gets one.
    const all = yard.moorings.map((one) => ({ boat: rowboat, at: moored(one) }));
    expect(chooseMooring(rowboat, yard, all)).toBeDefined();
  });
});

describe('decks', () => {
  /** Walks in a straight line in small steps, as the page does. */
  const stroll = (b: Boat, from: { x: number; z: number }, dx: number, dz: number, far: number) => {
    let at = from;
    for (let i = 0; i < far / 0.05; i++) {
      at = walkDeck(b, at, { x: at.x + dx * 0.05, z: at.z + dz * 0.05 });
    }
    return at;
  };

  it('hold the helm, and keep a player on them whichever way they walk', () => {
    for (const b of BOATS) {
      expect(fitsDeck(b, b.helm.x, b.helm.z), b.id).toBe(true);
      for (let i = 0; i < 16; i++) {
        const way = (i * Math.PI) / 8;
        const end = stroll(b, b.helm, Math.sin(way), Math.cos(way), 16);
        expect(fitsDeck(b, end.x, end.z), b.id).toBe(true);
      }
    }
  });

  it('lead round a mast', () => {
    const cutter = boat('racing-cutter');
    const end = stroll(cutter, { x: 0.05, z: 0 }, 0, 1, 3);
    expect(end.z).toBeGreaterThan(1.4);
  });

  it('go up and down by the steps only', () => {
    const galleon = boat('old-galleon');
    // Off the quarterdeck where there are no steps: stopped at its edge.
    const edge = stroll(galleon, { x: -1, z: -4.5 }, 0, 1, 4);
    expect(deckHeight(galleon, edge.x, edge.z)).toBe(2.45);
    // Down the steps, to the main deck.
    const down = stroll(galleon, { x: 1.3, z: -4.5 }, 0, 1, 4);
    expect(deckHeight(galleon, down.x, down.z)).toBe(1.25);
    const up = stroll(galleon, { x: 0, z: 2.5 }, 0, 1, 2);
    expect(deckHeight(galleon, up.x, up.z)).toBe(1.85);
  });

  it('are found from ashore, clear of masts', () => {
    const ketch = boat('ketch');
    const spot = nearestDeck(ketch, { x: 0, z: 1.75 });
    expect(fitsDeck(ketch, spot.x, spot.z)).toBe(true);
  });
});
