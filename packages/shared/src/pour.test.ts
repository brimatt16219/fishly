import { POUR, SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { bookEntry } from './book.ts';
import { type CatchConditions, catchTable } from './catch.ts';
import {
  newPour,
  type PourState,
  pouredWater,
  rainFills,
  readPourRequest,
  roadAt,
  spentBits,
  tipJug,
} from './pour.ts';
import { rainAt } from './rain.ts';
import { WalkMap } from './walk.ts';

const { jugs, roads } = POUR;
const alone = () => false;
const court = jugs.flatMap(({ shelf }, i) => (shelf === 0 ? [i] : []));
const basin = { area: POUR.area, habitat: POUR.habitat };
const waterOf = (state: PourState, road: number, now: number) =>
  pouredWater(POUR, state, basin, roads[road]?.x ?? 0, now);

/** One player who tips a jug, walks to the next in `walks` seconds, and so on down, by the sides given. */
function carry(
  state: PourState,
  start: number,
  sides: readonly (0 | 1)[],
  walks: number,
  by = 'a',
) {
  let [jug, now] = [start, 100];
  for (const side of [...sides, 0 as const]) {
    const done = tipJug(POUR, state, { jug, side, by, fresh: true, helps: alone }, now);
    if ('problem' in done) throw new Error(done.problem);
    if (done.poured.road !== undefined) return { ...done.poured, now };
    jug = done.poured.to ?? -1;
    now += walks;
  }
  throw new Error('It never got to the Basin');
}

describe('the jugs of Swelter', () => {
  it('lead from the court to all six roads, whichever way one turns', () => {
    const ends = new Set<number>();
    for (const start of court) {
      const own = new Set<number>();
      for (let bits = 0; bits < 16; bits++) {
        const sides = [0, 1, 2, 3].map((i) => ((bits >> i) & 1) as 0 | 1);
        const { road = -1, water } = carry(newPour(), start, sides, 8);
        expect(water).toBe(5);
        ends.add(road);
        own.add(road);
      }
      // The turns one takes matter: no jug of the court has only one end.
      expect(own.size).toBeGreaterThanOrEqual(2);
    }
    expect([...ends].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('can be carried down by one player on foot', () => {
    const place = SEA.places.find(({ id }) => id === POUR.place);
    if (!place) throw new Error('No Swelter');
    const walk = new WalkMap(SEA_MAP);
    const near = (i: number) => {
      const jug = jugs[i];
      if (!jug) throw new Error(`No jug ${i}`);
      // A little behind it or beside it, wherever there is ground.
      const spot = [0, 1, 2, 3, 4, 5, 6, 7]
        .map((k) => ({
          x: jug.x + Math.sin((k * Math.PI) / 4) * 1.9,
          z: jug.z - Math.cos((k * Math.PI) / 4) * 1.9,
        }))
        .find(({ x, z }) => walk.fits(x, z));
      if (!spot) throw new Error(`Nobody can stand by jug ${i}`);
      return spot;
    };
    let longest = 0;
    jugs.forEach(({ to }, i) => {
      for (const next of to ?? []) {
        const route = walk.route(near(i), near(next), 0.5, 80);
        if (!route) throw new Error(`No way from jug ${i} to ${next}`);
        const metres = route.reduce((sum, at, k) => {
          const from = route[k - 1];
          return from ? sum + Math.hypot(at.x - from.x, at.z - from.z) : 0;
        }, 0);
        longest = Math.max(longest, metres / CONTENT.world.walkSpeed);
      }
    });
    // The water waits far longer than the longest walk, and is one's own for most of it.
    expect(longest).toBeLessThan(POUR.stands / 3);
    expect(longest).toBeLessThan(POUR.own + POUR.flight + 6);
  });

  it('turn a stretch of the Basin for as long as jugs came down, and only that', () => {
    const state = newPour();
    const { road = -1, now } = carry(state, court[2] ?? 0, [0, 1, 0, 1], 8);
    expect(waterOf(state, road, now)).toEqual(basin);
    const lands = now + POUR.flight;
    expect(waterOf(state, road, lands + 1)).toEqual({
      ...basin,
      habitat: roads[road]?.habitat,
      poured: 5,
    });
    for (let other = 0; other < 6; other++) {
      if (other !== road) expect(waterOf(state, other, lands + 1)).toEqual(basin);
    }
    expect(waterOf(state, road, lands + 5 * POUR.lasts - 1).habitat).toBe(roads[road]?.habitat);
    expect(waterOf(state, road, lands + 5 * POUR.lasts + 1)).toEqual(basin);
    const river = { area: POUR.area, habitat: 'steeped-river' };
    expect(pouredWater(POUR, state, river, roads[road]?.x ?? 0, lands + 1)).toEqual(river);
  });

  it('go quicker and further in company, whose water runs together', () => {
    const state = newPour();
    const low = jugs.findIndex(({ to }) => to === null);
    const over = jugs.flatMap(({ to }, i) => (to?.includes(low) ? [i] : []));
    expect(over.length).toBeGreaterThanOrEqual(2);
    for (const [i, jug] of over.entries()) {
      const side = jugs[jug]?.to?.indexOf(low) === 1 ? 1 : 0;
      const by = `player ${i}`;
      const done = tipJug(POUR, state, { jug, side, by, fresh: true, helps: alone }, 10);
      expect(done).toMatchObject({ poured: { to: low, water: 1 } });
    }
    expect(state.loads.get(low)).toMatchObject({ water: over.length, by: 'player 0' });
  });
});

describe('spite', () => {
  const jug = court[0] ?? 0;
  const next = jugs[jug]?.to?.[0] ?? -1;
  const tip = (state: PourState, by: string, now: number, at = next, fresh = true) =>
    tipJug(POUR, state, { jug: at, side: 0, by, fresh, helps: alone }, now);

  it('cannot take a pour from whoever carries it, nor by adding to it', () => {
    const state = newPour();
    tip(state, 'one', 0, jug);
    expect(tip(state, 'two', 1)).toMatchObject({ problem: 'comes' });
    expect(tip(state, 'two', 5)).toMatchObject({ problem: 'theirs' });
    // Another pours into the same jug: the water grows, and is still the first one's.
    const beside = jugs.findIndex(({ to }, i) => i !== jug && to?.includes(next));
    const side = jugs[beside]?.to?.indexOf(next) === 1 ? 1 : 0;
    tipJug(POUR, state, { jug: beside, side, by: 'two', fresh: true, helps: alone }, 6);
    expect(state.loads.get(next)).toMatchObject({ by: 'one', water: 2 });
    expect(tip(state, 'two', 9)).toMatchObject({ problem: 'theirs' });
    expect(tip(state, 'one', 9)).toMatchObject({ poured: { water: 3 } });
  });

  it('lets a friend send it on at once, and anybody after a while', () => {
    for (const [helps, now] of [
      [() => true, 5],
      [alone, POUR.flight + POUR.own + 0.1],
    ] as const) {
      const state = newPour();
      tip(state, 'one', 0, jug);
      const done = tipJug(POUR, state, { jug: next, side: 1, by: 'two', fresh: true, helps }, now);
      expect(done).toMatchObject({ poured: { water: 2 } });
    }
  });

  it('cannot shorten or weaken what runs in the Basin', () => {
    const state = newPour();
    const low = jugs.findIndex(({ to }) => to === null);
    const road = jugs[low]?.road ?? 0;
    state.runs.set(road, { from: 0, until: 460, water: 9 });
    tip(state, 'two', 10, low);
    expect(state.runs.get(road)).toMatchObject({ from: 0, water: 9 });
    expect(state.runs.get(road)?.until).toBeGreaterThanOrEqual(460);
    // And nobody can have it run for ever.
    for (let now = 11; now < 40; now++) tip(state, 'two', now, low);
    expect(state.runs.get(road)?.until).toBeLessThanOrEqual(39 + POUR.flight + POUR.most);
  });

  it('gets nothing out of a jug that one has had, before it rains again', () => {
    expect(tip(newPour(), 'one', 0, jug, false)).toEqual({ problem: 'dry' });
    const rules = { every: 6, from: 3, falls: 1.5, warns: 0.2, dries: 1, storm: 2, risen: 0.45 };
    const at = (hour: number) => rainAt({ ...rules, under: { rain: 0, storm: 0 } }, hour);
    expect(rainFills(POUR, at(3.01), 0)).toBe(true);
    expect(rainFills(POUR, at(3.01), 29)).toBe(false);
    expect(rainFills(POUR, at(4.4), 29)).toBe(true);
    expect(rainFills(POUR, at(5), 29)).toBe(true);
  });
});

describe('what a page may ask', () => {
  it('is a jug and a side, and nothing else', () => {
    expect(readPourRequest({ type: 'tip', jug: 3, side: 1 })).toEqual({
      type: 'tip',
      jug: 3,
      side: 1,
    });
    for (const bad of [
      null,
      'tip',
      { type: 'tip', jug: 3 },
      { type: 'tip', jug: 3.5, side: 0 },
      { type: 'tip', jug: -1, side: 0 },
      { type: 'tip', jug: 99, side: 0 },
      { type: 'tip', jug: 1, side: 2 },
      { type: 'fill', jug: 1, side: 0 },
    ]) {
      expect(readPourRequest(bad)).toBeUndefined();
    }
    expect(spentBits([0, 4])).toBe(17);
    expect(roadAt(POUR, (roads[3]?.x ?? 0) + 1)).toBe(3);
  });
});

describe('the fish of the Basin', () => {
  const rod = CONTENT.rods.reduce((a, b) => (a.stats.strength > b.stats.strength ? a : b)).stats;
  const chances = (habitat: string, poured?: number) => {
    const at: CatchConditions = {
      ...{ area: 'swelter', habitat, time: 'night', weather: 'rain', season: 'autumn', rod },
      ...(poured && { poured }),
    };
    return new Map(catchTable(CONTENT, at).map(({ fish, chance }) => [fish.id, chance]));
  };

  it('are other ones by every road, and one great one lives by each', () => {
    const base = new Set(chances('basin').keys());
    const great = roads.map(({ habitat }) => {
      const here = [...chances(habitat, 1).keys()].filter((id) => !base.has(id));
      expect(here).toHaveLength(2);
      return here.find((id) => id !== 'brimlet');
    });
    expect(new Set(great).size).toBe(6);
  });

  it('bring the two greatest only with a pour of five', () => {
    for (const { habitat } of roads) {
      expect(chances(habitat, 4).has('fivefall')).toBe(false);
      expect(chances(habitat, 4).has('what-they-asked-for')).toBe(false);
      expect(chances(habitat, 5).get('fivefall')).toBeGreaterThan(0);
      expect(chances(habitat, 12).get('what-they-asked-for')).toBeGreaterThan(0);
    }
  });

  it('have their odds told in the book as if the pour had come down', () => {
    const record = {
      fishId: 'fivefall',
      catches: 5000,
      heaviestGrams: 1,
      giant: false,
      tiny: false,
    };
    const entry = bookEntry(
      CONTENT,
      { ...record, shiny: false, blessed: false, coats: [] } as never,
      {
        ...{ time: 'dusk', weather: 'clear', season: 'spring', rod },
      },
    );
    expect(entry.prefers?.poured).toBe(5);
    expect(entry.odds?.every(({ chance }) => chance > 0)).toBe(true);
  });
});
