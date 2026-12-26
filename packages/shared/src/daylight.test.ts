import { type Beast, DAYLIGHT, OLD_DAYLIGHT_SHAPE as SHAPE } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  type BeastRun,
  beastRound,
  bowSpot,
  byItsHead,
  fernsFor,
  inHollow,
  isGreenNight,
  isNear,
  isStill,
  kindOf,
  lagOf,
  ledgeAfter,
  lightReach,
  nextStand,
  onTheWalk,
  outOfLight,
  ownHour,
  perchAt,
  poseAt,
  readDaylightRequest,
  ringBreath,
  shied,
  walkTrail,
  wayBetween,
  wouldBow,
} from './daylight.ts';

const { beasts, hours, light, stands, lift } = DAYLIGHT;
type Outline = readonly (readonly number[])[];
const get = (id: string): Beast => {
  const beast = beasts.find((one) => one.id === id);
  if (!beast) throw new Error(id);
  return beast;
};
const every = (step: number): number[] =>
  Array.from({ length: Math.round(24 / step) }, (_, i) => i * step);
const inside = (outline: Outline, x: number, z: number): boolean => {
  let is = false;
  outline.forEach(([ax = 0, az = 0], i) => {
    const [bx = 0, bz = 0] = outline.at(i - 1) ?? [];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) is = !is;
  });
  return is;
};
/** A spot of the sea on the island's own map. */
const home = (x: number, z: number): [number, number] => [
  x - light.x + SHAPE.light.x,
  z - light.z + SHAPE.light.z,
];

describe('the rounds of the twelve', () => {
  it('have them all in the ring before the first breath, and none in the thirteenth place', () => {
    for (const hour of [hours.breathes, 20, hours.rises]) {
      const at = beasts.map((beast) => beastRound(DAYLIGHT, beast, hour));
      expect(at.map(({ stand }) => stand)).toEqual(beasts.map(() => 'ring'));
      expect(at.map(({ walked }) => walked)).toEqual(beasts.map(() => undefined));
    }
    expect(beasts.map(({ ring }) => ring)).not.toContain(6);
    // The oldest looks out, and everybody else at the light.
    for (const beast of beasts) {
      const { x, z, facing } = poseAt(DAYLIGHT, beast, 20);
      const inwards = Math.sin(facing) * (light.x - x) + Math.cos(facing) * (light.z - z);
      expect(inwards > 0).toBe(beast.id !== DAYLIGHT.oldest);
    }
  });

  it('go by themselves, never faster than they walk, and do not jump', () => {
    for (const beast of beasts) {
      const { speed } = kindOf(DAYLIGHT, beast);
      let last = poseAt(DAYLIGHT, beast, 23.99);
      for (const hour of every(0.01)) {
        const pose = poseAt(DAYLIGHT, beast, hour);
        const far = Math.hypot(pose.x - last.x, pose.z - last.z);
        if (far > speed * 0.6 + 0.01) expect.fail(`${beast.name} jumps at ${hour}`);
        const by = pose.facing - last.facing;
        if (Math.abs(Math.atan2(Math.sin(by), Math.cos(by))) > 0.75)
          expect.fail(`${beast.name} spins at ${hour}`);
        last = pose;
      }
    }
  });

  it('come to every place with time to spare, and never two to one place', () => {
    for (const beast of beasts) {
      const seen = every(0.02).map((hour) => beastRound(DAYLIGHT, beast, hour));
      for (const { stand } of beast.round) {
        const stays = seen.filter((one) => one.stand === stand && one.walked === undefined);
        expect(stays.length * 0.02, `${beast.name} at ${stand}`).toBeGreaterThan(0.75);
      }
    }
    for (const hour of every(0.05)) {
      const taken = beasts
        .map((beast) => beastRound(DAYLIGHT, beast, hour))
        .filter(({ stand, walked }) => stand !== 'ring' && walked === undefined)
        .map(({ stand }) => stand);
      expect(new Set(taken).size, `at ${hour}: ${taken}`).toBe(taken.length);
    }
  });

  it('keep out of the water, the tar and the cliff, and on the land', () => {
    const land = Object.values(SHAPE.land);
    const { tarGreat, tarHigh, tarLow, ...pools } = SHAPE.pools;
    const never: Outline[] = [SHAPE.lake, ...Object.values(pools), ...SHAPE.hollows, SHAPE.ridge];
    const tars: Outline[] = [tarGreat, tarHigh, tarLow];
    for (const beast of beasts) {
      for (const hour of every(0.02)) {
        const { x, z, aloft } = poseAt(DAYLIGHT, beast, hour);
        if (aloft > 0) continue;
        const [hx, hz] = home(x, z);
        const where = `${beast.name} at ${hour.toFixed(2)}: ${hx.toFixed(1)}, ${hz.toFixed(1)}`;
        if (!land.some((part) => inside(part, hx, hz))) expect.fail(`${where} is no land`);
        if (never.some((part) => inside(part, hx, hz))) expect.fail(`${where} is in the way`);
        // Those with armour stand in the tar to their knees, and nobody else does.
        if (beast.kind !== 'armoured' && tars.some((part) => inside(part, hx, hz)))
          expect.fail(`${where} is tar`);
      }
    }
  });

  it('never crowd a phone: no more than five near one another by day', () => {
    for (const hour of every(0.1).filter((at) => at > 22.6 || at < 17.4)) {
      const at = beasts.map((beast) => poseAt(DAYLIGHT, beast, hour));
      for (const { x, z } of at) {
        const near = at.filter((other) => Math.hypot(other.x - x, other.z - z) < 30).length;
        expect(near, `at ${hour.toFixed(1)}`).toBeLessThan(6);
      }
    }
  });

  it('go by the roads', () => {
    const way = wayBetween(DAYLIGHT, 'lw', 'fp');
    expect(way[0]).toEqual(DAYLIGHT.nodes.lw);
    expect(way.at(-1)).toEqual(DAYLIGHT.nodes.fp);
    expect(way.length).toBeGreaterThan(3);
  });
});

describe('the walk of the oldest', () => {
  const oldest = get(DAYLIGHT.oldest);
  const walker = onTheWalk(DAYLIGHT, oldest);
  const { walk } = DAYLIGHT;

  it('parts from its round as it leaves the ring, and is back on it in the day, without a jump', () => {
    const leaves = walk.round[0]?.until ?? 0;
    const same = every(0.05).filter((hour) => hour >= walk.over && hour < leaves);
    for (const hour of same)
      expect(poseAt(DAYLIGHT, walker, hour)).toEqual(poseAt(DAYLIGHT, oldest, hour));
    let last = poseAt(DAYLIGHT, walker, 23.99);
    for (const hour of every(0.01)) {
      const pose = poseAt(DAYLIGHT, walker, hour);
      expect(Math.hypot(pose.x - last.x, pose.z - last.z)).toBeLessThan(1.2);
      expect(Math.abs(pose.y - last.y)).toBeLessThan(0.25);
      last = pose;
    }
  });

  it('goes slowly by the roads into the sea, is there long before the light rises, and stays till dawn', () => {
    const by = every(0.01).map((hour) => ({ hour, at: beastRound(DAYLIGHT, walker, hour) }));
    const walks = by.filter(({ at }) => at.stand === walk.stand && at.walked !== undefined);
    // A good two minutes beside it, and no more than four.
    expect(walks.length * 0.01 * DAYLIGHT.hour).toBeGreaterThan(110);
    expect(walks.length * 0.01 * DAYLIGHT.hour).toBeLessThan(240);
    const stays = by.filter(({ at }) => at.stand === walk.stand && at.walked === undefined);
    expect(stays.some(({ hour }) => hour === hours.dawn || Math.abs(hour - 6) < 0.02)).toBe(true);
    const { x, z, y } = poseAt(DAYLIGHT, walker, 5);
    expect(y).toBeLessThan(0);
    // Farther out than the last grey sand, where it has always stopped.
    expect(x).toBeGreaterThan(poseAt(DAYLIGHT, oldest, 5).x + 8);
    expect(Object.values(SHAPE.land).some((part) => inside(part, ...home(x, z)))).toBe(false);
  });

  it('is only for the oldest, and leaves where it has trodden behind it', () => {
    for (const beast of beasts.filter(({ id }) => id !== DAYLIGHT.oldest))
      expect(onTheWalk(DAYLIGHT, beast)).toBe(beast);
    expect(walkTrail(DAYLIGHT, oldest, 12)).toEqual([]);
    const [half, whole] = [walkTrail(DAYLIGHT, oldest, 22.6), walkTrail(DAYLIGHT, oldest, 4)];
    expect(half.length).toBeGreaterThan(2);
    expect(whole.length).toBeGreaterThan(half.length);
    const { x, z } = poseAt(DAYLIGHT, walker, 4);
    expect(whole[0]?.[0]).toBeCloseTo(x);
    expect(whole[0]?.[1]).toBeCloseTo(z);
  });
});

it('turns its head away from somebody who ran at it, and back again', () => {
  const chimney = get('beast-chimney');
  const run: BeastRun = { lag: 0, mood: 'shies', hour: 12, since: 100 };
  expect(shied(DAYLIGHT, run, 100)).toBe(0);
  expect(shied(DAYLIGHT, run, 102)).toBe(1);
  expect(shied(DAYLIGHT, run, 100 + lift.shies.seconds)).toBe(0);
  expect(shied(DAYLIGHT, { ...run, mood: 'bows' }, 102)).toBe(0);
  const [there, away] = [undefined, run].map((one) => perchAt(DAYLIGHT, chimney, one, 12, 102));
  if (!there || !away) throw new Error('it has no head');
  expect(Math.hypot(there.x - away.x, there.z - away.z)).toBeGreaterThan(2);
});

describe('the light', () => {
  it('sinks in the evening, rises, and reaches further after a full ring until dawn', () => {
    expect(lightReach(DAYLIGHT, 12, false)).toBe(light.usual);
    expect(lightReach(DAYLIGHT, 20, false)).toBe(light.dusk);
    expect(lightReach(DAYLIGHT, 23, false)).toBe(light.usual);
    expect(lightReach(DAYLIGHT, 23, true)).toBe(light.full);
    expect(lightReach(DAYLIGHT, 3, true)).toBe(light.full);
    expect(lightReach(DAYLIGHT, 7, true)).toBe(light.usual);
    // It never jumps, whatever the ring was.
    for (const full of [true, false]) {
      let last = lightReach(DAYLIGHT, 23.99, full);
      for (const hour of every(0.01)) {
        const now = lightReach(DAYLIGHT, hour, full);
        expect(Math.abs(now - last), `at ${hour}`).toBeLessThan(2.5);
        last = now;
      }
    }
  });

  it('has the hollows in the stone, filled only on a night after a full ring', () => {
    for (const hollow of SHAPE.hollows) {
      const [x = 0, z = 0] = hollow[0] ?? [];
      const out = outOfLight(DAYLIGHT, x - SHAPE.light.x + light.x, z - SHAPE.light.z + light.z);
      expect(out).toBeGreaterThan(light.usual);
      expect(out).toBeLessThan(light.full);
    }
    expect(isGreenNight(DAYLIGHT, 22, true)).toBe(true);
    expect(isGreenNight(DAYLIGHT, 5, true)).toBe(true);
    expect(isGreenNight(DAYLIGHT, 6.1, true)).toBe(false);
    expect(isGreenNight(DAYLIGHT, 22, false)).toBe(false);
    expect(isGreenNight(DAYLIGHT, 20, true)).toBe(false);
  });

  it('is breathed on in the evening alone', () => {
    expect(ringBreath(DAYLIGHT, 19)).toBeUndefined();
    expect(ringBreath(DAYLIGHT, 20.5)).toBeUndefined();
    expect(ringBreath(DAYLIGHT, hours.breathes)).toBeCloseTo(0);
    expect(ringBreath(DAYLIGHT, hours.breathes + DAYLIGHT.breath / 120)).toBeCloseTo(1);
  });

  it('keeps ferns green for whoever comes often', () => {
    const most = DAYLIGHT.ferns.length;
    expect([0, 2, 3, 4, 100].map((count) => fernsFor(DAYLIGHT, count))).toEqual([0, 0, 1, 2, most]);
    for (const [x, z] of DAYLIGHT.ferns) {
      const out = outOfLight(DAYLIGHT, x, z);
      expect(out).toBeGreaterThan(light.usual);
      expect(out).toBeLessThan(light.full);
    }
  });

  it('knows who stands in the seventh hollow', () => {
    const { x, z, halfX } = DAYLIGHT.hollow;
    expect(inHollow(DAYLIGHT, x, z)).toBe(true);
    expect(inHollow(DAYLIGHT, x + halfX + 0.1, z)).toBe(false);
  });
});

describe('being lifted', () => {
  const chimney = get('beast-chimney');

  it('is offered where one stands, and not in the evening or shortly before it goes', () => {
    expect(wouldBow(DAYLIGHT, chimney, undefined, 12)).toBe(true);
    expect(wouldBow(DAYLIGHT, chimney, undefined, 18)).toBe(false);
    expect(wouldBow(DAYLIGHT, chimney, undefined, 20)).toBe(false);
    expect(wouldBow(DAYLIGHT, chimney, undefined, 9.4)).toBe(false);
    // While it bows to somebody it does not begin again.
    const run: BeastRun = { lag: 0, mood: 'bows', hour: 12, since: 0 };
    expect(wouldBow(DAYLIGHT, chimney, run, 12)).toBe(false);
  });

  it('comes down to firm ground, and holds them over water', () => {
    const over: Record<string, Outline> = {
      'the deep of the lake': SHAPE.deep,
      'the pool in the ferns': SHAPE.pools.fernGreat,
      'the grey pool': SHAPE.pools.rimPool,
    };
    const land = Object.values(SHAPE.land);
    for (const beast of beasts) {
      for (const { stand, until } of beast.round.slice(1)) {
        const hour = until - 0.1;
        const name = `${beast.name} at ${stand}`;
        const run: BeastRun = { lag: 0, mood: 'waits', hour, since: 0 };
        const low = perchAt(DAYLIGHT, beast, run, hour, 1);
        const [x, z] = bowSpot(DAYLIGHT, beast, hour);
        const isHead = byItsHead(kindOf(DAYLIGHT, beast));
        if (isHead) expect(Math.hypot(low.x - x, low.z - z)).toBeLessThan(0.01);
        // Nobody is put down farther from a back than a jump.
        else expect(Math.hypot(low.x - x, low.z - z), name).toBeLessThan(8);
        expect(isNear(DAYLIGHT, beast, hour, { x: x + 2, z })).toBe(true);
        const [hx, hz] = home(x, z);
        expect(
          land.some((part) => inside(part, hx, hz)),
          name,
        ).toBe(true);
        const wet: Outline[] = [SHAPE.lake, ...Object.values(SHAPE.pools), ...SHAPE.hollows];
        expect(
          wet.some((part) => inside(part, hx, hz)),
          name,
        ).toBe(false);
        const water = over[stands[stand]?.over ?? ''];
        if (!water) continue;
        // A cast straight ahead lands in it.
        const { x: px, z: pz, facing } = perchAt(DAYLIGHT, beast, undefined, hour, 0);
        const lands = [3, 5, 7, 9].some((far) =>
          inside(water, ...home(px + Math.sin(facing) * far, pz + Math.cos(facing) * far)),
        );
        expect(lands, `${name} casts`).toBe(true);
      }
    }
  });

  it('makes one late, by its own hour, and only by that', () => {
    const run: BeastRun = { lag: 0.3, hour: 3, since: 0 };
    expect(ownHour(run, 12)).toBeCloseTo(11.7);
    expect(ownHour({ ...run, mood: 'waits' }, 12)).toBe(3);
    expect(lagOf(23.9, 0.2)).toBeCloseTo(0.3);
    expect(lagOf(11, 8)).toBeCloseTo(-3);
    expect(isStill(DAYLIGHT, chimney, undefined, 12)).toBe(true);
    expect(isStill(DAYLIGHT, chimney, undefined, 9.7)).toBe(false);
  });

  it('takes whoever gets on one that flies up to the ledge', () => {
    const shutter = get('beast-shutter');
    expect(ledgeAfter(DAYLIGHT, shutter, 'camp')).toBe('ledgeEast');
    expect(ledgeAfter(DAYLIGHT, shutter, 'ledgeEast')).toBeUndefined();
    expect(ledgeAfter(DAYLIGHT, chimney, 'west')).toBeUndefined();
    expect(nextStand(chimney, 'west', 1)).toBe('pool');
    expect(nextStand(chimney, 'west', 12)).toBe('ring');
    expect(lift.places).toBe(4);
  });

  it('reads only what a page may ask', () => {
    expect(readDaylightRequest({ type: 'up', beast: 3 })).toEqual({ type: 'up', beast: 3 });
    expect(readDaylightRequest({ type: 'down', beast: 3 })).toEqual({ type: 'down' });
    const wrong = [null, 'up', {}, { type: 'up' }, { type: 'up', beast: 1.5 }];
    for (const raw of [...wrong, { type: 'up', beast: 900 }])
      expect(readDaylightRequest(raw)).toBeUndefined();
  });
});
