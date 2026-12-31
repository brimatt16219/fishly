import { UNMOVED } from '@fishly/content';
import { SEA_MAP, UNMOVED_AT } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import {
  alongWay,
  type GardenEvent,
  type GardenState,
  gardenAside,
  gardenStands,
  gardenWater,
  gardenWays,
  isGardenNight,
  type Looker,
  newGarden,
  nightFalls,
  seenNow,
  seesSpot,
  shutHedges,
  stepGarden,
  wayLength,
} from './unmoved.ts';
import { WalkMap } from './walk.ts';

const RULES = UNMOVED;
const walk = new WalkMap(SEA_MAP);
/** On the way of Gracefall that goes by before its gate. */
const quay = { x: UNMOVED_AT.x, z: UNMOVED_AT.z + 21 };
const STEP = 0.25;

/** Turns so that they see him with the snuffer and not her: or, if they cannot see him, just not her. */
function turned(state: GardenState, spot: { x: number; z: number }): Looker {
  const [she, him] = gardenStands(RULES, state);
  const shut = shutHedges(RULES, state);
  const ways = Array.from({ length: 24 }, (_, i) => ({ ...spot, facing: (i * Math.PI) / 12 }));
  const kind = ways.filter((by) => !she || !seesSpot(RULES, shut, by, she));
  const good = kind.find((by) => him && seesSpot(RULES, shut, by, him));
  return good ?? kind[0] ?? { ...spot, facing: 0 };
}

/**
 * Plays a whole night: somebody keeps between the two on her way, turned to him with the
 * snuffer, and goes after her when she waits; `helpers` more stay before him and look at him.
 */
function night(plan: number, helpers: number) {
  let state: GardenState = nightFalls(RULES, plan);
  const route = RULES.plans[plan]?.route ?? [];
  let at = state.lantern - 1.2;
  let goes = false;
  const events: GardenEvent[] = [];
  let seconds = 0;
  for (; seconds < 900 && !state.isOpen; seconds += STEP) {
    const ahead = state.lantern - at;
    if (ahead > 4.6) goes = true;
    if (ahead < 1.3) goes = false;
    // She has been sent back past them: they walk back too.
    if (ahead < 1) at = Math.max(0, state.lantern - 1.2);
    if (goes) at += 3.5 * STEP;
    // On the side of the walk where she does not come by: her way may turn back upon itself.
    const on = alongWay(route, at);
    const she = alongWay(route, state.lantern);
    const [me = on] = [0.9, -0.9]
      .map((by) => ({
        x: on.x + by * Math.cos(on.facing),
        z: on.z - by * Math.sin(on.facing),
        facing: on.facing,
      }))
      .sort((a, b) => Math.hypot(b.x - she.x, b.z - she.z) - Math.hypot(a.x - she.x, a.z - she.z));
    const lookers: Looker[] = [goes ? me : turned(state, me)];
    for (let i = 0; i < helpers; i++) {
      lookers.push(turned(state, alongWay(route, state.snuffer + 1.2)));
    }
    const next = stepGarden(RULES, state, lookers, STEP);
    state = next.state;
    events.push(...next.events);
  }
  return { state, events, seconds };
}

describe('the garden of the Unmoved', () => {
  it('has its night from nine until five', () => {
    const nights = [20.9, 21, 0, 4.9, 5, 12].map((hour) => isGardenNight(RULES, hour));
    expect(nights).toEqual([false, true, true, true, false, false]);
  });

  it('has seven nights, each with a way of its own that ends before a hedge of the court', () => {
    expect(RULES.plans).toHaveLength(7);
    expect(new Set(RULES.plans.map(({ route }) => route.join('|'))).size).toBe(7);
    for (const { route, court, walks } of RULES.plans) {
      expect(wayLength(route)).toBeGreaterThan(45);
      expect(RULES.gates[court]).toBeDefined();
      expect(walks).toHaveLength(10);
    }
  });

  it('lets them walk through no hedge, on any night', () => {
    RULES.plans.forEach((plan, i) => {
      const shut = shutHedges(RULES, { ...nightFalls(RULES, i), isOpen: true });
      for (const way of [plan.route, ...plan.walks]) {
        for (let metres = 0; metres < wayLength(way); metres += 0.25) {
          const { x, z } = alongWay(way, metres);
          const into = shut.filter(({ along, ...hedge }) => {
            const [w, d] = along === 'x' ? [2.5, 0.42] : [0.42, 2.5];
            return Math.abs(x - hedge.x) < w && Math.abs(z - hedge.z) < d;
          });
          expect(into, `night ${i}, ${x - UNMOVED_AT.x} ${z - UNMOVED_AT.z}`).toEqual([]);
        }
      }
    });
  });

  it('shuts nobody in: from every walk there is a way out to the garden before it, by day and on each night', {
    timeout: 30_000,
  }, () => {
    const states = [newGarden(RULES), ...RULES.plans.map((_, i) => nightFalls(RULES, i))];
    states.forEach((state, n) => {
      const open = walk.with(gardenWays(RULES, state));
      for (let row = 1; row < 6; row++) {
        for (let column = 0; column < 7; column++) {
          if (row === 4 && column >= 2 && column <= 4) continue;
          const spot = { x: UNMOVED_AT.x - 15 + column * 5, z: UNMOVED_AT.z - 18.5 + row * 5 };
          expect(open.route(quay, spot, 0.9, 45), `${n - 1}: ${column}, ${row}`).toBeDefined();
        }
      }
      // The court only with the lantern.
      const court = { x: UNMOVED_AT.x, z: UNMOVED_AT.z - 17.2 };
      expect(open.route(quay, court, 0.3, 42), `court ${n - 1}`).toBeUndefined();
      if (!state.isNight) return;
      const there = walk.with(gardenWays(RULES, { ...state, isOpen: true }));
      expect(there.route(quay, court, 0.3, 42), `open court ${n - 1}`).toBeDefined();
    });
  });

  it('sees what is before one, near enough, and not through a hedge', () => {
    const by: Looker = { x: UNMOVED_AT.x, z: UNMOVED_AT.z + 11, facing: 0 };
    const spot = (x: number, z: number) => ({ x: by.x + x, z: by.z + z });
    expect(seesSpot(RULES, [], by, spot(0, 5))).toBe(true);
    expect(seesSpot(RULES, [], by, spot(0, 11))).toBe(false);
    expect(seesSpot(RULES, [], by, spot(0, -5))).toBe(false);
    expect(seesSpot(RULES, [], by, spot(0, -0.5))).toBe(true);
    expect(seesSpot(RULES, [], by, spot(4, 1))).toBe(false);
    const hedge = { x: by.x, z: by.z + 2, along: 'x' } as const;
    expect(seesSpot(RULES, [hedge], by, spot(0, 5))).toBe(false);
    expect(seesSpot(RULES, [hedge], by, spot(0, 1))).toBe(true);
  });

  it('moves nobody who is seen, and nobody at all while no player is there', () => {
    let state = nightFalls(RULES, 2);
    expect(stepGarden(RULES, state, [], 60).state).toBe(state);
    // Turns about in the front of the garden, and looks at whatever is there.
    for (let i = 0; i < 400; i++) {
      const lookers = [{ x: UNMOVED_AT.x, z: UNMOVED_AT.z + 11, facing: i / 7 }];
      const seen = seenNow(RULES, state, lookers);
      const before = gardenStands(RULES, state);
      state = stepGarden(RULES, state, lookers, STEP).state;
      gardenStands(RULES, state).forEach((now, n) => {
        if (seen[n]) expect(now).toEqual(before[n]);
      });
    }
    expect(state.others.some((metres) => metres > 5)).toBe(true);
  });

  it('keeps her waiting while nobody is near, and while she is looked at', () => {
    const state = nightFalls(RULES, 0);
    const [she = { x: 0, z: 0, facing: 0 }] = gardenStands(RULES, state);
    const gone = (dz: number, facing: number, seconds: number) =>
      stepGarden(RULES, state, [{ x: she.x, z: she.z + dz, facing }], seconds).state.lantern;
    expect(gone(6.5, 0, 5)).toBe(state.lantern);
    expect(gone(3, Math.PI, 5)).toBe(state.lantern);
    expect(gone(3, 0, 1)).toBeGreaterThan(state.lantern);
  });

  it('puts her light out when nobody minds him, and she goes back to her last rest and no farther', () => {
    let state = nightFalls(RULES, 1);
    const route = RULES.plans[1]?.route ?? [];
    let darks = 0;
    for (let i = 0; i < 1600 && !state.isOpen; i++) {
      // Always just before her, and looks where she goes.
      const { rest } = state;
      const next = stepGarden(RULES, state, [alongWay(route, state.lantern + 1.5)], STEP);
      state = next.state;
      expect(state.rest).toBeGreaterThanOrEqual(rest);
      expect(state.lantern).toBeGreaterThanOrEqual(state.rest);
      if (next.events.includes('dark')) darks++;
    }
    expect(darks).toBeGreaterThan(0);
    expect(state.isOpen).toBe(false);
  });

  it('can be finished by one alone on each of its nights, and no later by two', () => {
    RULES.plans.forEach((_, plan) => {
      const alone = night(plan, 0);
      const two = night(plan, 1);
      expect(alone.state.isOpen, `night ${plan} alone`).toBe(true);
      expect(two.state.isOpen, `night ${plan}, two`).toBe(true);
      // A night is eight minutes.
      expect(alone.seconds, `night ${plan} alone`).toBeLessThan(300);
      expect(two.seconds, `night ${plan}, two`).toBeLessThanOrEqual(alone.seconds);
    });
  });

  it('has water in the court only while it is open', () => {
    const pool = { area: RULES.area, habitat: RULES.habitat };
    const canal = { area: RULES.area, habitat: 'stone-canal' };
    expect(gardenWater(RULES, pool, false)).toBeUndefined();
    expect(gardenWater(RULES, pool, true)).toBe(pool);
    expect(gardenWater(RULES, canal, false)).toBe(canal);
  });

  it('hands out whoever is in the court at dawn, and sets aside whoever is in a hedge', () => {
    const court = { x: UNMOVED_AT.x + 6, z: UNMOVED_AT.z - 18 };
    expect(gardenAside(RULES, { ...nightFalls(RULES, 3), isOpen: true }, court)).toBeUndefined();
    const out = gardenAside(RULES, newGarden(RULES, 3), court);
    expect(out?.from).toBe('court');
    expect(walk.fits(out?.x ?? 0, out?.z ?? 0)).toBe(true);
    RULES.plans.forEach((_, plan) => {
      const state = nightFalls(RULES, plan);
      const now = walk.with(gardenWays(RULES, state));
      for (const { id, along, x, z } of RULES.gates.slice(0, 9)) {
        for (const side of [-0.3, 0.3]) {
          const spot = along === 'x' ? { x, z: z + side } : { x: x + side, z };
          const to = gardenAside(RULES, state, spot);
          if (!to) continue;
          expect(now.fits(to.x, to.z), `${id} ${side}`).toBe(true);
          expect(now.route(to, quay), `${id} ${side}`).toBeDefined();
        }
      }
    });
  });
});
