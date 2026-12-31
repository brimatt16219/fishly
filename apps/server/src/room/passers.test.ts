import { onQuay, SEA_MAP, TURNABOUT } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { memberAt, outlineRule, passerAt, ROOM, WalkMap } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Eye, Passers, type PasserWorld, type SkyOver } from './Passers.ts';
import { type Page, TestPages, until } from './testPages.ts';

const { passers: rules, passerOdds: odds, sea } = CONTENT;
const FLIGHT = CONTENT.cast.flightSeconds;
const walk = new WalkMap(SEA_MAP);

/** Repeatable, so that a failure can be looked at. */
function rolls(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1_103_515_245) + 12_345) >>> 0;
    return state / 4_294_967_296;
  };
}

const CLEAR: SkyOver = { time: 'day', weather: 'clear', season: 'summer' };
const seaOf = (more: Partial<PasserWorld> = {}, seed = 5): Passers =>
  new Passers(
    CONTENT,
    walk,
    {
      comes: () => true,
      waterAt: (x, z) => walk.waterAt(x, z),
      skyAt: () => CLEAR,
      dangerFrom: () => Number.POSITIVE_INFINITY,
      ...more,
    },
    rolls(seed),
  );
/** On the old quay, over the harbour. */
const QUAY: Eye = { id: 'one', ...onQuay('pier', 0, 12) };
/** Lets so many seconds pass, in the room's steps. */
const pass = (all: Passers, eyes: readonly Eye[], from: number, to: number): void => {
  for (let now = from; now < to; now += 0.5) all.tick(now, eyes);
};
/** One put where nothing else is. */
const alone = (kind: 'fry' | 'fish' | 'great', count: number, at = onQuay('pier', 0, 26)) => {
  const all = seaOf();
  const id = all.call(at.x, at.z, 0, { kind, count, lasts: 1000 });
  if (id === undefined) throw new Error('There is no room for it there');
  const passer = all.seen(0)[0];
  if (!passer) throw new Error('It is not there');
  return { all, id, passer };
};

describe('fish that swim by', () => {
  it('are two or three about whoever is there, there already, and none where nobody is', () => {
    const all = seaOf();
    all.tick(0, []);
    expect(all.seen(0)).toHaveLength(0);
    all.tick(1, [QUAY]);
    const first = all.seen(1);
    expect(first.length).toBeGreaterThanOrEqual(2);
    expect(first.length).toBeLessThanOrEqual(odds.about.most);
    expect(first.some(({ age }) => age > 1)).toBe(true);
    pass(all, [QUAY], 1, 1200);
    expect(all.seen(1200).length).toBeLessThanOrEqual(odds.about.most);
    // Others have come and gone since.
    const ids = new Set(first.map(({ id }) => id));
    expect(all.seen(1200).every(({ id }) => !ids.has(id))).toBe(true);
    all.tick(1201, [{ id: 'one', x: 300, z: -300 }]);
    expect(all.seen(1201).every(({ x }) => x > 200)).toBe(true);
  });

  it('are seen by the half dozen in the still pools of Gracefall, in two shapes and more', () => {
    // On the way beside the long pool, west of the hedges.
    const eye: Eye = { id: 'one', x: TURNABOUT.x - 73, z: TURNABOUT.z + 24 };
    const all = seaOf();
    const kinds = new Set<string>();
    let least = 99;
    for (let now = 0; now < 1500; now += 0.5) {
      all.tick(now, [eye]);
      const here = all.seen(now);
      for (const { kind } of here) kinds.add(kind);
      if (now > 60) least = Math.min(least, here.length);
      expect(here.length).toBeLessThanOrEqual(6);
    }
    expect(least).toBeGreaterThanOrEqual(2);
    expect(kinds.size).toBeGreaterThanOrEqual(3);
  });

  it('come in every water that has any, stay in it, and lie clear of the shore', () => {
    const met = new Map<string, Set<string>>();
    // The districts too: the small waters of a big island lie far from its middle.
    const places = [...sea.places, ...sea.districts].map(({ x, z, radius }) => ({ x, z, radius }));
    let id = 0;
    let looked = 0;
    let strayed = 0;
    for (const { x, z, radius } of places) {
      for (let i = 0; i < 40; i++) {
        const turn = (i / 40) * Math.PI * 2;
        const out = radius * (0.15 + 0.95 * ((i * 7) % 10) * 0.1);
        const eye = { id: String(++id), x: x + Math.sin(turn) * out, z: z + Math.cos(turn) * out };
        const all = seaOf({}, id * 31);
        all.tick(0, [eye]);
        for (const { kind, at, ...passer } of all.seen(0)) {
          const water = walk.waterAt(passer.x, passer.z);
          const key = water?.habitat ?? 'none';
          met.set(key, (met.get(key) ?? new Set()).add(kind));
          for (let t = 0; t < 40; t += 2) {
            const spot = passerAt(rules, { ...passer, kind }, t);
            const there = walk.waterAt(spot.x, spot.z)?.habitat;
            looked++;
            const isAground = walk.onLand(spot.x, spot.z) && !walk.poolAt(spot.x, spot.z);
            // A stone may lie in its way, and where two waters meet the corner of one may be cut.
            if (isAground || (there !== undefined && there !== key)) strayed++;
          }
          expect(at.x).toBeTypeOf('number');
        }
      }
    }
    expect(strayed / looked).toBeLessThan(0.01);
    for (const habitat of [
      'shallows',
      'harbour',
      'rocks',
      'pools',
      'lagoon',
      'slowfire',
      'throat',
    ]) {
      expect(met.has(habitat), habitat).toBe(true);
    }
    for (const habitat of ['windfall-stream', 'lamplit-pools', 'blossom-pond', 'drizzle-water']) {
      expect(met.has(habitat), habitat).toBe(true);
    }
    for (const habitat of Object.keys(odds.without)) expect(met.has(habitat), habitat).toBe(false);
  });

  it('are more for a crowd, and one crowd has the same ones', () => {
    const all = seaOf();
    const crowd = Array.from({ length: 20 }, (_, i) => ({ id: `p${i}`, x: i % 5, z: 44 }));
    pass(all, crowd, 0, 400);
    expect(all.seen(400).length).toBeLessThanOrEqual(odds.about.most + 3);
    expect(all.seen(400).length).toBeGreaterThan(1);
  });

  it('go under before a boat that comes over them, and lie nowhere near one', () => {
    let boat = Number.POSITIVE_INFINITY;
    const all = seaOf({ dangerFrom: () => boat });
    all.tick(0, [QUAY]);
    all.news(0, [QUAY]);
    const before = all.seen(0).length;
    boat = 1;
    all.tick(1, [QUAY]);
    expect(all.seen(1)).toHaveLength(0);
    const gone = all.news(1, [QUAY]).get('one')?.gone;
    expect(gone).toHaveLength(before);
    expect(gone?.every(({ fright }) => fright)).toBe(true);
  });

  it('go when their water turns into another', () => {
    let habitat = 'harbour';
    const all = seaOf({ waterAt: () => ({ area: 'lanternquay', habitat }) });
    all.call(0, 34, 0, { kind: 'fry', lasts: 500 });
    all.tick(1, [QUAY]);
    expect(all.seen(1).length).toBeGreaterThan(0);
    habitat = 'rolling-boil';
    all.tick(2, [QUAY]);
    expect(all.seen(2)).toHaveLength(0);
  });
});

describe('what a line does', () => {
  it('has one fish of a school to itself, and another line another', () => {
    const { all, id, passer } = alone('fry', 9);
    const at = passerAt(rules, passer, 10 + FLIGHT);
    for (const seat of ['one', 'two']) {
      expect(all.tempt(seat, at.x + 1, at.z, 10, FLIGHT)).toBe('fry');
      all.thrown(seat, at.x + 1, at.z, 10, FLIGHT);
    }
    all.tick(10.1, [QUAY]);
    // Nothing is told before the bobbers are down.
    expect(all.seen(10.1)[0]?.turned).toEqual([]);
    all.tick(11.5, [QUAY]);
    const turned = all.seen(11.5)[0]?.turned ?? [];
    expect(new Set(turned.map(({ fish }) => fish)).size).toBe(2);
    all.bitten('one');
    all.left('two');
    expect(all.seen(12).find((one) => one.id === id)).toMatchObject({ turned: [] });
    expect(all.seen(12).find((one) => one.id === id)?.taken).toHaveLength(1);
  });

  it('has a single one whole: nobody else has it until that line is in, and it is gone with the bite', () => {
    const { all, passer } = alone('great', 1, { x: 100, z: 250 });
    const at = passerAt(rules, passer, FLIGHT);
    expect(all.tempt('one', at.x, at.z, 0, FLIGHT)).toBe('great');
    all.thrown('one', at.x, at.z, 0, FLIGHT);
    expect(all.tempt('two', at.x, at.z, 0, FLIGHT)).toBeUndefined();
    all.left('one');
    expect(all.tempt('two', at.x, at.z, 0, FLIGHT)).toBe('great');
    all.thrown('two', at.x, at.z, 0, FLIGHT);
    all.bitten('two');
    const eye = { id: 'one', x: 100, z: 240 };
    all.tick(1, [eye]);
    expect(all.seen(1).some(({ id }) => id === passer.id)).toBe(false);
  });

  it('tells of no more than is drawn: not how long one stays, nor when the bobber is taken', () => {
    const { all, passer } = alone('fish', 6);
    all.news(0, []);
    const at = passerAt(rules, passer, 5 + FLIGHT);
    all.tempt('one', at.x, at.z, 5, FLIGHT);
    all.thrown('one', at.x, at.z, 5, FLIGHT);
    all.tick(6.5, [QUAY]);
    const told = all.news(6.5, [QUAY]).get('one');
    const mine = told?.came?.find(({ id }) => id === passer.id);
    expect(Object.keys(mine ?? {}).sort()).toEqual(
      ['age', 'count', 'id', 'kind', 'roam', 'seed', 'taken', 'turned', 'x', 'z'].sort(),
    );
    all.bitten('one');
    all.tick(7, [QUAY]);
    expect(all.news(7, [QUAY]).get('one')?.fish).toEqual([
      { id: passer.id, fish: expect.any(Number), taken: true },
    ]);
  });
});

describe('what hunts them, or calls them', () => {
  it('finds every fish near a spot, takes one, and nobody has it twice', () => {
    const { all, id, passer } = alone('fry', 5);
    const at = passerAt(rules, passer, 20);
    const near = all.near(at.x, at.z, 20, 4);
    expect(near).toHaveLength(5);
    expect(near[0]?.away).toBeLessThanOrEqual(near[4]?.away ?? 0);
    expect(near[0]).toMatchObject({
      kind: 'fry',
      water: { area: 'lanternquay', habitat: 'harbour' },
    });
    const first = near[0]?.fish ?? -1;
    expect(near[0]).toMatchObject(memberAt(rules, passer, first, 20));
    expect(all.take(id, first)).toBe(true);
    expect(all.take(id, first)).toBe(false);
    expect(all.take(999, 0)).toBe(false);
    expect(all.near(at.x, at.z, 20, 4)).toHaveLength(4);
    // What is left of a school when few are left goes.
    for (const { fish } of near.slice(1, 4)) all.take(id, fish);
    all.tick(21, [QUAY]);
    expect(all.seen(21).some((one) => one.id === id)).toBe(false);
  });

  it('says which schools are about a spot, and no more once a school has broken up', () => {
    const { all, id, passer } = alone('fry', 9);
    const at = passerAt(rules, passer, 5);
    expect(all.schoolsNear(at.x, at.z, 5)).toEqual(['fry']);
    expect(all.schoolsNear(at.x + 40, at.z, 5)).toEqual([]);
    for (let fish = 0; fish < 7; fish++) all.take(id, fish);
    expect(all.schoolsNear(at.x, at.z, 5)).toEqual([]);
    const one = alone('great', 1);
    expect(one.all.schoolsNear(one.passer.x, one.passer.z, 0)).toEqual([]);
  });

  it('calls a school where there is room for one, of an outline that the water has', () => {
    const all = seaOf();
    const id = all.call(0, 58, 0, { kind: 'fry', count: 8, lasts: 60 });
    expect(all.seen(0)).toMatchObject([{ id, kind: 'fry', count: 8 }]);
    // There is nothing long and thin in the harbour, and no water on the market street.
    expect(all.call(0, 58, 0, { kind: 'ribbon' })).toBeUndefined();
    expect(all.call(0, 0, 0)).toBeUndefined();
    all.scare(0, 58, 10, 1);
    expect(all.seen(1)).toHaveLength(0);
  });
});

describe('in a room', () => {
  const pages = new TestPages();
  beforeAll(() => pages.open(() => ({ fishSwim: true })), 30_000);
  afterAll(() => pages.close());
  const now = (): number => performance.now() / 1000;
  const of = (page: Page): Passers => (page.server as unknown as { passers: Passers }).passers;

  it('tells a page of those near it, and a cast beside one says so and bites a little sooner', async () => {
    const page = await pages.join('seen-one');
    page.stand(0, 51);
    await until(() => page.last(ROOM.passers, 'passers') !== undefined, 'word of the fish');
    const all = of(page);
    all.scare(0, 51, 60, now());
    const id = all.call(0, 58, now(), { kind: 'fry', count: 9, lasts: 60 });
    expect(id).toBeDefined();
    const passer = all.seen(now()).find((one) => one.id === id);
    if (!passer) throw new Error('It is not there');
    const at = passerAt(rules, passer, passer.age + FLIGHT);
    const { x, z } = page.seat.placed;
    const { least, most } = CONTENT.cast.distance;
    const power = Math.min(
      1,
      Math.max(0, (Math.hypot(at.x - x, at.z - z) - least) / (most - least)),
    );
    const facing = Math.atan2(at.x - x, at.z - z);
    page.room.send(ROOM.fishing, { type: 'cast', x, z, facing, power });
    await until(() => page.last(ROOM.fishing, 'fishing') !== undefined, 'the cast');
    expect(page.last(ROOM.fishing, 'fishing')).toMatchObject({ seen: 'fry' });
    await until(
      () => (all.seen(now()).find((one) => one.id === id)?.turned.length ?? 0) > 0,
      'one to turn',
    );
    page.room.send(ROOM.fishing, { type: 'cancel' });
    await until(
      () => all.seen(now()).find((one) => one.id === id)?.turned.length === 0,
      'it to go back',
    );
    // Nothing the page heard names a fish.
    const heard = JSON.stringify([page.heard[ROOM.fishing], page.heard[ROOM.passers]]);
    for (const { id: fishId } of CONTENT.fish) expect(heard).not.toContain(`"${fishId}"`);
    expect(outlineRule(rules, 'fry').near).toBeGreaterThan(2);
  }, 20_000);
});
