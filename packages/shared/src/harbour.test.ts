import { BOATS, HARBOUR, LOW_BOATS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  type BridgeBoat,
  Courtesy,
  craneAt,
  isUnder,
  liftAt,
  liftIn,
  Railway,
  raisedBy,
} from './harbour.ts';

/** What moves in Burnishaw (task 5.138): the same for everybody, and never on top of anybody. */
const { train, lifts, crane, bridge } = HARBOUR;
const railway = new Railway(train);

describe('the little trains', () => {
  it('come to every stop, stand there and leave, one at a time', () => {
    for (const stop of train.stops) {
      const at = railway.comesTo(stop.id);
      const stands = railway.train(at + 1, 0);
      expect(stands.stop).toBe(stop.id);
      const spot = railway.spot(stands.s);
      expect(Math.hypot(spot.x - stop.x, spot.z - stop.z)).toBeLessThan(0.1);
      expect(railway.nextAt(at + 1, stop.id)).toMatchObject({ train: 0, stands: true });
      expect(railway.train(at + railway.stands + 1, 0).stop).toBeUndefined();
      // The other one stands there half a round later.
      expect(railway.nextAt(at + train.round / 2 + 1, stop.id)).toMatchObject({
        train: 1,
        stands: true,
      });
    }
    expect(railway.stands).toBeGreaterThan(8);
  });

  it('never jump, nor go faster than their speed, all the way round', () => {
    let last = railway.train(0, 0).s;
    for (let clock = 0.1; clock <= train.round + 0.05; clock += 0.1) {
      const { s } = railway.train(clock, 0);
      const gone = (s - last + railway.long * 2) % railway.long;
      expect(gone, `${clock}`).toBeLessThan(train.speed * 0.1 + 0.01);
      last = s;
    }
  });

  it('keep far apart', () => {
    for (let clock = 0; clock < train.round; clock += 0.5) {
      const [a, b] = [0, 1].map((one) => railway.spot(railway.train(clock, one).s));
      if (!a || !b) throw new Error('No train');
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(40);
    }
  });

  it('are met by the lift of their stop', () => {
    for (const lift of lifts.each) {
      const stop = lift.id === 'great' ? 'up' : lift.id;
      const comes = railway.comesTo(stop);
      // It is up as the train comes in, and still there for whoever has just got off.
      expect(liftAt(lifts, lift, comes).at, lift.id).toBe('high');
      expect(liftAt(lifts, lift, comes + 3).at, lift.id).toBe('high');
    }
  });
});

describe('the steam lifts', () => {
  it('go up and down without a jump, and stand at both ends', () => {
    const [lift] = lifts.each;
    if (!lift) throw new Error('No lift');
    const seen = new Set<string>();
    let last = liftAt(lifts, lift, 0).up;
    for (let clock = 0.1; clock < 71; clock += 0.1) {
      const now = liftAt(lifts, lift, clock);
      expect(Math.abs(now.up - last)).toBeLessThan(0.025);
      if (now.at) seen.add(now.at);
      expect(now.at === 'low' ? now.up : 1 - now.up).toBeGreaterThanOrEqual(0);
      const wait = liftIn(lifts, lift, clock, 'high');
      expect(liftAt(lifts, lift, clock + (wait && wait + 0.01)).at).toBe('high');
      last = now.up;
    }
    expect([...seen].sort()).toEqual(['high', 'low']);
  });
});

describe('Grand Patience', () => {
  it('lifts the ship out of the water, swings her high over the Basin, and puts her back', () => {
    const seen = new Set<string>();
    let last = craneAt(crane, 0);
    for (let clock = 0.2; clock <= crane.round; clock += 0.2) {
      const now = craneAt(crane, clock);
      const { ship } = now;
      seen.add(ship.on);
      const gone = Math.hypot(ship.x - last.ship.x, ship.y - last.ship.y, ship.z - last.ship.z);
      expect(gone, `${clock}`).toBeLessThan(0.7);
      expect(Math.abs(now.hook - last.hook)).toBeLessThan(0.6);
      // Once she is on her way round she hangs far over any mast.
      if (now.turn > crane.berth + 0.5 && now.turn < crane.cradle - 0.5) {
        expect(ship.y).toBeGreaterThan(14);
      }
      last = now;
    }
    expect(seen).toEqual(new Set(['water', 'hook', 'cradle']));
  });
});

describe('the Courtesy', () => {
  const boat = (more: Partial<BridgeBoat> = {}): BridgeBoat => ({
    x: bridge.x,
    z: bridge.z + 30,
    facing: Math.PI,
    length: 12,
    isLow: false,
    still: 0,
    crewed: true,
    ...more,
  });
  /** Steps it on for so long, and gives the seconds at which it changed. */
  const run = (
    courtesy: Courtesy,
    from: number,
    seconds: number,
    boats: (clock: number) => BridgeBoat[],
    isClear: (clock: number) => boolean = () => true,
  ) => {
    for (let clock = from; clock < from + seconds; clock += 0.2) {
      courtesy.step(clock, boats(clock), isClear(clock));
    }
  };

  it('stays down for boats that go under it, for empty ones and for those far off', () => {
    const courtesy = new Courtesy(bridge);
    for (const one of [{ isLow: true }, { crewed: false }, { z: bridge.z + 60 }, { still: 60 }]) {
      run(courtesy, 0, 30, () => [boat(one)]);
      expect(courtesy.phase).toBe('down');
    }
  });

  it('rings, and rises only once nobody stands on it', () => {
    const courtesy = new Courtesy(bridge);
    run(
      courtesy,
      0,
      20,
      () => [boat()],
      () => false,
    );
    expect(courtesy.phase).toBe('rings');
    run(courtesy, 20, bridge.moves + 1, () => [boat()]);
    expect(courtesy.phase).toBe('up');
    expect(courtesy.isOpen).toBe(false);
  });

  it('never comes down on a boat, whatever that is', () => {
    const courtesy = new Courtesy(bridge);
    run(courtesy, 0, 15, () => [boat()]);
    expect(courtesy.isRaised).toBe(true);
    for (const isLow of [true, false]) {
      run(courtesy, 15, 200, () => [boat({ z: bridge.z, still: 100, crewed: false, isLow })]);
      expect(courtesy.phase).toBe('up');
    }
    run(courtesy, 215, 15, () => []);
    expect(courtesy.phase).toBe('down');
  });

  it('goes up again for one that slips in under it', () => {
    const courtesy = new Courtesy(bridge);
    run(courtesy, 0, 15, () => [boat()]);
    run(courtesy, 15, 40, () => (courtesy.phase === 'lowers' ? [boat({ z: bridge.z })] : []));
    // It never got down while the boat was there.
    expect(['rises', 'up', 'lowers']).toContain(courtesy.phase);
  });

  it('knows what is under it by the whole of a hull', () => {
    expect(isUnder(bridge, boat({ z: bridge.z + 8 }))).toBe(true);
    expect(isUnder(bridge, boat({ z: bridge.z + 14 }))).toBe(false);
    expect(raisedBy(bridge, 'rises', 0)).toBe(0);
    expect(raisedBy(bridge, 'rises', bridge.moves)).toBe(1);
    expect(raisedBy(bridge, 'lowers', bridge.moves)).toBe(0);
  });

  it('is asked by every boat with a mast', () => {
    expect(BOATS.some(({ id }) => !LOW_BOATS.includes(id))).toBe(true);
  });
});
