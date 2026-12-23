import { BOATS, type Boat, PLAYTEST } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { between, type Sailing } from '../sail.ts';
import { believed, Course, onStretch, type Stretch } from './course.ts';
import { RoomClock, readPlaytestRequest } from './messages.ts';
import { easedApart, hookAt, towed } from './tow.ts';
import { TowFight } from './towFight.ts';
import { playTow, type TrialCrew } from './towTrial.ts';

const RULES = PLAYTEST.tow;
const boatOf = (id: string): Boat => {
  const found = BOATS.find((boat) => boat.id === id);
  if (!found) throw new Error(`No boat called ${id}`);
  return found;
};
const THREE: TrialCrew[] = ['fishing-boat', 'catamaran', 'ketch'].map((id) => ({
  boat: boatOf(id),
}));
const FROM = { x: 0, z: 26, facing: 1.5 };

const straight = (speed: number): Stretch => ({
  ...{ kind: 'swims', from: 0, seconds: 99, was: speed, speed, bend: 0 },
  ...{ x: 0, z: 0, facing: 0, vx: 0, vz: 0 },
});

describe('a way told ahead', () => {
  it('goes from one stretch into the next without a jump, however it bends and settles', () => {
    const course = new Course();
    let last: Stretch = { ...straight(3), seconds: 2, bend: 0.1 };
    course.add(last);
    for (const [speed, bend] of [
      [7, -0.02],
      [10, 0],
      [2, 0.05],
    ] as const) {
      const from = last.from + last.seconds;
      last = { ...last, ...onStretch(last, from), from, was: last.speed, speed, bend };
      course.add(last);
    }
    let before = course.at(0);
    for (let t = 0; t < 8; t += 0.05) {
      const at = course.at(t);
      expect(
        Math.hypot((at?.x ?? 0) - (before?.x ?? 0), (at?.z ?? 0) - (before?.z ?? 0)),
      ).toBeLessThan(0.55);
      before = at;
    }
  });

  it('is believed of a page only as far as its delay may explain', () => {
    expect(believed(99.7, 100)).toBe(99.7);
    expect(believed(140, 100)).toBeCloseTo(100.05);
    expect(believed(3, 100)).toBeCloseTo(99.2);
    const clock = new RoomClock();
    for (const late of [0.3, 0.1, 0.5]) clock.hear(10, 510 + late);
    expect(clock.at(510.1)).toBeCloseTo(10, 2);
  });

  it('reads only what a page may say', () => {
    const hand = { type: 'hand', t: 1, held: true, backs: 0, idle: 0 };
    expect(readPlaytestRequest(hand)).toEqual(hand);
    expect(readPlaytestRequest({ ...hand, t: Number.NaN })).toBeUndefined();
    expect(readPlaytestRequest({ type: 'win' })).toBeUndefined();
  });
});

describe('a boat that is towed', () => {
  it('leans out of the way of a mark whatever boat it is, and comes back by itself', () => {
    const { radius, warning } = RULES.swing.marks;
    for (const boat of BOATS) {
      for (const speed of [RULES.moods.swims.speed, RULES.moods.runs.speed]) {
        const way = straight(speed);
        let at: Sailing = { x: 0, z: -24, facing: 0, vx: 0, vz: speed, spin: 0 };
        const go = (seconds: number, turn: number, from: number): void => {
          for (let t = 0; t < seconds; t += 1 / 30) {
            const hook = hookAt(RULES, 0, (moment) => onStretch(way, moment), from + t);
            if (hook) at = towed(RULES, boat, at, { ahead: 0, turn }, hook, 1 / 30);
          }
        };
        go(4, 0, 0);
        expect(Math.abs(at.x), boat.id).toBeLessThan(0.1);
        // Half a second goes by before anybody has seen it.
        go(warning - 0.5, 1, 4);
        expect(Math.abs(at.x), boat.id).toBeGreaterThan(radius + 1.5);
        go(6, 0, 4 + warning);
        expect(Math.abs(at.x), boat.id).toBeLessThan(4);
      }
    }
  });

  it('is eased apart from another instead of ramming it', () => {
    const [a, b] = [boatOf('ketch'), boatOf('catamaran')];
    let one: Sailing = { x: 0, z: 0, facing: 0, vx: 0, vz: 0, spin: 0 };
    const other = { x: 0.3, z: 1, facing: 0.4 };
    for (let t = 0; t < 4; t += 0.05) one = easedApart(a, one, [{ boat: b, at: other }], 0.05);
    expect(between(a, one, b, other)).toBeGreaterThan(0.5);
  });
});

describe('the tow', () => {
  it('can be won by one boat alone, a rowboat too, and by three', () => {
    for (const way of ['swing', 'haul'] as const) {
      for (const crews of [
        [{ boat: boatOf('rowboat') }],
        [{ boat: boatOf('racing-cutter') }],
        THREE,
      ]) {
        const { end, seconds } = playTow(RULES, way, crews, 7);
        expect(end).toBe('won');
        expect(seconds).toBeGreaterThan(70);
        expect(seconds).toBeLessThan(160);
      }
    }
  });

  it('plays the same at 200 and at 400 milliseconds there and back', () => {
    const quick = playTow(RULES, 'swing', THREE, 3);
    for (const delay of [0.1, 0.2]) {
      const slow = playTow(
        RULES,
        'swing',
        THREE.map((crew) => ({ ...crew, delay })),
        3,
      );
      expect(slow.end).toBe('won');
      expect(Math.abs(slow.seconds - quick.seconds)).toBeLessThan(quick.seconds * 0.15);
      expect(slow.tallies.reduce((sum, { parted }) => sum + parted, 0)).toBeLessThanOrEqual(1);
    }
  });

  it('strains a hand on the page as it does in the room', () => {
    // Without strikes, which no page can know of before it is told.
    const quiet = { ...RULES, swing: { ...RULES.swing, struck: 0, wet: 0 } };
    const crews = THREE.map((crew) => ({ ...crew, delay: 0.1, careless: 1 }));
    // A page speaks ten times a second, and a hand may change in between.
    expect(playTow(quiet, 'swing', crews, 5).strainOff).toBeLessThan(0.18);
  });

  it('strikes a boat whose wheel nobody touches, and seldom one that leans', () => {
    const boat = boatOf('fishing-boat');
    const stiff = playTow(RULES, 'swing', [{ boat, stiff: true }], 2);
    const leans = playTow(RULES, 'swing', [{ boat, careless: 0 }], 2);
    expect(stiff.tallies[0]?.struck ?? 0).toBeGreaterThan(stiff.marks * 0.6);
    expect(leans.tallies[0]?.struck ?? 0).toBeLessThan(leans.marks * 0.25);
  });

  it('is no good to whoever only holds on', () => {
    const boat = boatOf('fishing-boat');
    const holds = playTow(RULES, 'swing', [{ boat, holdsOn: true }], 2);
    const plays = playTow(RULES, 'swing', [{ boat }], 2);
    expect(holds.seconds).toBeGreaterThan(plays.seconds * 1.5);
  });

  it('goes on for the others when one falls silent, whose line comes off', () => {
    const crews = THREE.map((crew, i) => (i === 1 ? { ...crew, silentFrom: 30 } : crew));
    const { end, seconds, on } = playTow(RULES, 'swing', crews, 4);
    expect(end).toBe('won');
    expect((on[1] ?? 1) * seconds).toBeLessThan(42);
    expect(on[0]).toBeGreaterThan(0.9);
  });

  it('gives every boat a hook of its own, and takes no line from too far off or twice', () => {
    const fight = new TowFight(RULES, 'swing', { x: 0, z: 0 }, 3, 1, 0, FROM);
    THREE.forEach(({ boat }, i) => {
      fight.join(`b${i}`, boat, { x: i * 10 - 10, z: 0, facing: 0 }, 0);
      fight.board(`p${i}`, `b${i}`);
    });
    fight.join('far', boatOf('rowboat'), { x: 0, z: -40, facing: 0 }, 0);
    fight.board('late', 'far');
    expect(fight.throw('late', 0.1)).toBe(false);
    for (let i = 0; i < 3; i++) expect(fight.throw(`p${i}`, 0.1)).toBe(true);
    expect(fight.throw('p0', 0.2)).toBe(false);
    expect(
      new Set(
        fight
          .view()
          .lines.filter(({ on }) => on)
          .map(({ slot }) => slot),
      ).size,
    ).toBe(3);
    // The hand is gone, and the boat's line with it. Its hook is free for the next.
    fight.dropHand('p1');
    expect(fight.isOn('b1')).toBe(false);
    expect(fight.isOn('b0')).toBe(true);
    fight.letGo('b2');
    expect(fight.tick(0.3).filter(({ type }) => type === 'told')).toHaveLength(5);
  });
});
