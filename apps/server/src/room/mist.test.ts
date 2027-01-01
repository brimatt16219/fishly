import { BOAT_DOCKS, BOATS, SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  EMPTY_WATER,
  mistsOf,
  type Pose,
  type Sailing,
  SeaMap,
  sail,
  steerOut,
  WalkMap,
} from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Fleet } from './Fleet.ts';

/** The mist round Mistmere Fen, as the room keeps it: who gets in, by which way, and that everybody gets out. */
const walk = new WalkMap(SEA_MAP);
const [mist] = mistsOf(SEA);
const dock = BOAT_DOCKS.find(({ name }) => name === 'Mistmere Fen');
if (!mist || !dock) throw new Error('The Fen has no mist or no dock');
const STEP = 0.1;

const farOut = ({ x, z }: { x: number; z: number }) => Math.hypot(x - mist.x, z - mist.z);
const still = (at: Pose): Sailing => ({ ...at, vx: 0, vz: 0, spin: 0 });

/** Steers a boat through a list of spots by its owner's page, and tells the room of each step. */
function follow(fleet: Fleet, way: readonly { x: number; z: number }[], lit: boolean) {
  const afloat = fleet.of('me');
  if (!afloat) throw new Error('No boat out');
  const sea = new SeaMap(SEA_MAP, walk);
  let at = still(afloat.at);
  let now = 0;
  for (const to of way) {
    for (let i = 0; i < 900 && Math.hypot(to.x - at.x, to.z - at.z) > 3; i++) {
      const wanted = Math.atan2(to.x - at.x, to.z - at.z);
      const off = Math.atan2(Math.sin(wanted - at.facing), Math.cos(wanted - at.facing));
      // Slowing for the bends, as anybody would.
      const speed = Math.hypot(at.vx, at.vz);
      const ahead = Math.abs(off) > 0.5 ? (speed > 1 ? -0.4 : 0.25) : speed > 5 ? -0.4 : 0.6;
      at = sail(afloat.boat, at, { ahead, turn: Math.max(-1, Math.min(1, -off * 2)) }, STEP, sea);
      now += STEP * 1000;
      if (fleet.sail('me', at, now, lit).corrected) return { reached: false, at };
    }
    if (Math.hypot(to.x - at.x, to.z - at.z) > 3) return { reached: false, at };
  }
  return { reached: true, at };
}

const inSea = ([x, z]: readonly [number, number]) => ({ x: x + mist.x, z: z + mist.z });
const LANE = (
  [
    [95.5, 71.4],
    [87.7, 60.8],
    [78.9, 55.4],
    [68.5, 52.4],
    [58.2, 50],
    [49.9, 46.2],
  ] as const
).map(inSea);
/** Past the pier's end, for a boat in one of the small berths, and straight ahead for one in the large. */
const FROM_BERTH = { small: inSea([42.3, 44.4]), large: inSea([47.4, 37.6]) };
const OUTSIDE = inSea([112, 96]);

describe('the mist round Mistmere Fen', () => {
  it('lets every boat out by the lane without a light', () => {
    for (const boat of BOATS) {
      const fleet = new Fleet(CONTENT, walk);
      expect(fleet.call('me', boat, dock, 0), boat.id).toBeDefined();
      const large = (fleet.of('me')?.at.x ?? 0) - mist.x > 40;
      const way = [FROM_BERTH[large ? 'large' : 'small'], ...[...LANE].reverse(), OUTSIDE];
      expect(follow(fleet, way, false).reached, boat.id).toBe(true);
      expect(farOut(fleet.of('me')?.at ?? mist)).toBeGreaterThan(mist.edge);
    }
  });

  it('lets a boat in only for a light, and lets it stay once in', () => {
    const boat = BOATS.find(({ id }) => id === 'rowboat');
    if (!boat) throw new Error('No rowboat');
    const start = (): Fleet => {
      const fleet = new Fleet(CONTENT, walk);
      fleet.call('me', boat, dock, 0);
      const afloat = fleet.of('me');
      if (afloat) Object.assign(afloat, { at: { ...OUTSIDE, facing: -2.4 }, letIn: false });
      return fleet;
    };
    expect(follow(start(), LANE, true).reached).toBe(true);
    const dark = follow(start(), LANE, false);
    expect(dark.reached).toBe(false);
    expect(farOut(dark.at)).toBeGreaterThan(mist.nearest - 3);
    // The one with the light goes ashore on the way: the boat is still let through.
    const fleet = start();
    expect(follow(fleet, LANE.slice(0, 3), true).reached).toBe(true);
    expect(follow(fleet, LANE.slice(3), false).reached).toBe(true);
  });

  it('believes a boat that is being turned round, wherever the mist takes it', () => {
    for (let i = 0; i < 16; i++) {
      for (const boat of BOATS) {
        const fleet = new Fleet(CONTENT, walk);
        fleet.call('me', boat, dock, 0);
        const angle = (i * Math.PI) / 8;
        const at = {
          x: mist.x + Math.sin(angle) * mist.turns,
          z: mist.z + Math.cos(angle) * mist.turns,
          facing: angle + Math.PI,
        };
        const afloat = fleet.of('me');
        if (!afloat) throw new Error('No boat out');
        Object.assign(afloat, { at, letIn: false });
        // At full speed straight in, as fast as it goes.
        let sailing: Sailing = {
          ...at,
          vx: Math.sin(at.facing) * boat.speed,
          vz: Math.cos(at.facing) * boat.speed,
          spin: 0,
        };
        for (let t = STEP; farOut(sailing) < mist.edge; t += STEP) {
          sailing = sail(boat, sailing, steerOut(mist, sailing), STEP, EMPTY_WATER);
          expect(fleet.sail('me', sailing, t * 1000).corrected, `${boat.id} at ${i}`).toBe(false);
          expect(t).toBeLessThan(15);
        }
      }
    }
  }, 60_000);

  it('keeps a boat with a light to the way through', () => {
    const boat = BOATS.find(({ id }) => id === 'rowboat');
    if (!boat) throw new Error('No rowboat');
    const fleet = new Fleet(CONTENT, walk);
    fleet.call('me', boat, dock, 0);
    const afloat = fleet.of('me');
    if (afloat) afloat.at = { x: mist.x - 114.5, z: mist.z, facing: Math.PI / 2 };
    const spot = { x: mist.x - 112, z: mist.z, facing: Math.PI / 2 };
    expect(fleet.sail('me', spot, 1000, true).corrected).toBe(true);
  });

  it('puts away a boat left empty at the dock, and no other', () => {
    const boat = BOATS.find(({ id }) => id === 'rowboat');
    const yard = BOAT_DOCKS[0];
    if (!boat || !yard || !dock.clears) throw new Error('No rowboat');
    const fleet = new Fleet(CONTENT, walk);
    fleet.call('here', boat, dock, 0);
    fleet.call('aboard', boat, dock, 0);
    fleet.call('home', boat, yard, 0);
    const later = dock.clears * 1000 + 1;
    expect(fleet.overstayed(later - 1000, (id) => id === 'aboard')).toEqual([]);
    expect(fleet.overstayed(later, () => false)).toEqual(['here']);
  });
});
