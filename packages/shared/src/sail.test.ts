import { BOAT_DOCKS, BOATS, type Boat, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  ashoreFrom,
  BOARD_REACH,
  chooseMooring,
  DRIFT,
  deckDistance,
  deckHeight,
  fitsDeck,
  moored,
  nearestDeck,
  oneTurn,
  type Pose,
  type Sailing,
  SeaMap,
  type Steer,
  sail,
  toBoat,
  toSea,
  walkDeck,
} from './sail.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const sea = new SeaMap(SEA_MAP, walk);

function boat(id: string): Boat {
  const found = BOATS.find((entry) => entry.id === id);
  if (!found) throw new Error(`No boat ${id}`);
  return found;
}

const still = (at: Pose): Sailing => ({ ...at, vx: 0, vz: 0, spin: 0 });
/** Sails a boat with the helm held one way for some seconds, so many steps a second. */
function run(b: Boat, from: Sailing, steer: Partial<Steer>, seconds: number, steps = 30) {
  let at = from;
  for (let i = 0; i < seconds * steps; i++) {
    at = sail(b, at, { ...DRIFT, ...steer }, 1 / steps, sea);
  }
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
      const at = run(b, OUT, { ahead: 1 }, b.gather + 0.2);
      expect(Math.hypot(at.vx, at.vz), b.id).toBeCloseTo(b.speed, 1);
    }
  });

  it('turns to its own right and left, whichever way it heads', () => {
    const skiff = boat('sailing-skiff');
    for (const facing of [0, 1, 2.5, -2]) {
      const from = still({ x: 0, z: 70, facing });
      for (const turn of [1, -1]) {
        const at = run(skiff, from, { ahead: 1, turn }, 1);
        // On a boat, with the bow at +z, its right is -x.
        expect(Math.sign(toBoat(from, at.x, at.z).x)).toBe(-turn);
      }
    }
  });

  it('turns while the wheel is over, and soon goes straight again', () => {
    const skiff = boat('sailing-skiff');
    const turning = run(skiff, OUT, { ahead: 1, turn: -1 }, 1);
    expect(turning.facing).toBeGreaterThan(0.5);
    const letGo = run(skiff, turning, { ahead: 1 }, 0.3);
    expect(letGo.facing - turning.facing).toBeLessThan(0.2);
    expect(run(skiff, letGo, { ahead: 1 }, 1).facing).toBeCloseTo(letGo.facing, 5);
  });

  it('turns where it lies, without going anywhere', () => {
    const at = run(boat('rowboat'), OUT, { turn: 1 }, 2);
    expect(Math.abs(at.facing)).toBeGreaterThan(0.8);
    expect(Math.hypot(at.x - OUT.x, at.z - OUT.z)).toBeLessThan(0.01);
  });

  it('runs on a little when let go, then lies still', () => {
    const galleon = boat('old-galleon');
    const going = run(galleon, OUT, { ahead: 1 }, 6);
    const soon = run(galleon, going, {}, 1);
    expect(soon.z - going.z).toBeGreaterThan(3);
    const later = run(galleon, going, {}, 12);
    expect(Math.hypot(later.vx, later.vz)).toBe(0);
  });

  it('is slowed much sooner than it stops by itself, and backs only when let', () => {
    for (const b of BOATS) {
      const going = run(b, OUT, { ahead: 1 }, b.gather + 0.2);
      const braked = run(b, going, { ahead: -1 }, b.gather * 0.7);
      expect(Math.hypot(braked.vx, braked.vz), b.id).toBeCloseTo(0, 5);
      expect(run(b, going, {}, b.gather * 0.7).vz, b.id).toBeGreaterThan(b.speed / 2);
      expect(run(b, braked, { ahead: -1 }, 2).z, b.id).toBeCloseTo(braked.z, 5);
      const backed = run(b, braked, { ahead: -1, astern: true }, 3);
      expect(backed.z, b.id).toBeLessThan(braked.z - 0.5);
      expect(Math.hypot(backed.vx, backed.vz), b.id).toBeLessThan(b.speed * 0.45);
    }
  });

  it('stops at the shore and gets off it again', () => {
    const rowboat = boat('rowboat');
    const start = still({ x: 0, z: -80, facing: 0 });
    const ashore = run(rowboat, start, { ahead: 1 }, 25);
    expect(ashore.z).toBeLessThan(-40);
    expect(sea.clearance(rowboat, ashore)).toBeGreaterThan(-0.1);
    expect(sea.clearance(rowboat, ashore)).toBeLessThan(0.6);
    const off = run(rowboat, ashore, { ahead: -1, astern: true }, 8);
    expect(off.z).toBeLessThan(ashore.z - 5);
  });

  it('is walked off a dock that stops it turning', () => {
    const rowboat = boat('rowboat');
    const mooring = BOAT_DOCKS[1]?.moorings[0];
    if (!mooring) throw new Error('No mooring');
    for (const turn of [1, -1]) {
      let at = still(moored(mooring));
      let turned = 0;
      for (let i = 0; i < 8 * 30; i++) {
        const next = sail(rowboat, at, { ahead: 0, turn }, 1 / 30, sea);
        turned += Math.abs(oneTurn(next.facing - at.facing));
        at = next;
      }
      expect(turned).toBeGreaterThan(Math.PI);
    }
  });

  it('goes no farther than the sea does', () => {
    const near = still({ x: 0, z: SEA_MAP.reach - 60, facing: 0 });
    const at = run(boat('racing-cutter'), near, { ahead: 1 }, 15);
    expect(Math.hypot(at.x, at.z)).toBeLessThanOrEqual(SEA_MAP.reach);
    expect(Math.hypot(at.x, at.z)).toBeGreaterThan(SEA_MAP.reach - 5);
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
      // Out to sea by going ahead, with a turn or two on the way, and no backing.
      const out = [0, 1, 2, 3].some((first) =>
        [0, 1, -1].some((turn) =>
          [0, 1, -1].some((next) => {
            const off = run(
              b,
              still(at),
              { ahead: 1, turn: first === 0 ? turn : 0 },
              first || 1,
              10,
            );
            const turned = run(b, off, { ahead: 1, turn: next }, 1, 10);
            const there = run(b, turned, { ahead: 1 }, 5, 10);
            return Math.hypot(there.x - at.x, there.z - at.z) > 10;
          }),
        ),
      );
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
