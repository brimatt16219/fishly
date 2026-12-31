import {
  BERTH_VISITORS,
  FESTIVAL_PAGE,
  FESTIVALS,
  type Festival,
  onQuay,
  SEA_EVENTS,
  SEA_MAP,
  SNOWED,
} from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { openWays } from './bell.ts';
import { type CatchConditions, catchTable } from './catch.ts';
import { calendarDay } from './comforts.ts';
import { deedSpot } from './festivalDeeds.ts';
import {
  festivalAt,
  festivalFish,
  festivalNext,
  loadsNeeded,
  readFestivalRequest,
  stageBuilt,
  staysNow,
} from './festivals.ts';
import { finishesBook } from './loadout.ts';
import { WalkMap } from './walk.ts';

const [june] = FESTIVALS as readonly [Festival];
const at = (text: string): number => Date.parse(`${text}Z`);

describe('the calendar of festivals', () => {
  it('begins and ends one at midnight of its days, every year again', () => {
    for (const year of [2026, 2027, 2028, 2100]) {
      expect(festivalAt(FESTIVALS, at(`${year}-06-11T23:59:59`))).toBeUndefined();
      const first = festivalAt(FESTIVALS, at(`${year}-06-12T00:00:00`));
      expect(first).toMatchObject({ year, day: 1, days: 16, secondsLeft: 16 * 86_400 });
      expect(festivalAt(FESTIVALS, at(`${year}-06-27T23:59:59`))).toMatchObject({
        day: 16,
        secondsLeft: 1,
      });
      expect(festivalAt(FESTIVALS, at(`${year}-06-28T00:00:00`))).toBeUndefined();
    }
  });

  it('runs one over the new year, with the year it began in', () => {
    const winter = {
      ...june,
      id: 'winter',
      from: { month: 12, day: 20 },
      to: { month: 1, day: 4 },
    };
    const both = [june, winter];
    expect(festivalAt(both, at('2026-12-31T23:59:59'))).toMatchObject({ year: 2026, day: 12 });
    expect(festivalAt(both, at('2027-01-01T00:00:00'))).toMatchObject({ year: 2026, day: 13 });
    expect(festivalAt(both, at('2027-01-04T12:00:00'))?.festival.id).toBe('winter');
    expect(festivalAt(both, at('2027-01-05T00:00:00'))).toBeUndefined();
    expect(festivalNext(both, at('2027-01-02T00:00:00'))).toMatchObject({
      festival: { id: 'shut-till-june' },
    });
    expect(festivalNext(both, at('2027-06-20T00:00:00'))?.festival.id).toBe('winter');
  });

  it('has at most one visitor at the guest berth, on their days alone, and the steward with his festival', () => {
    for (let day = at('2027-01-01T12:00:00'); day < at('2029-01-01T00:00:00'); day += 86_400_000) {
      const there = BERTH_VISITORS.filter(({ stays }) => staysNow(stays, day)).map(({ id }) => id);
      expect(there.length).toBeLessThanOrEqual(1);
      const isJune = festivalAt(FESTIVALS, day)?.festival.id === 'shut-till-june';
      expect(there.includes('lionel')).toBe(isJune);
    }
    const [bath] = BERTH_VISITORS;
    expect(bath && staysNow(bath.stays, at('2027-01-25T23:59:59'))).toBe(true);
    expect(bath && staysNow(bath.stays, at('2027-01-26T00:00:00'))).toBe(false);
  });

  it('counts the days to the next one, and says 1 on the day before', () => {
    expect(festivalNext(FESTIVALS, at('2027-06-11T08:00:00'))?.days).toBe(1);
    expect(festivalNext(FESTIVALS, at('2026-12-25T00:00:00'))?.days).toBe(169);
    expect(festivalNext(FESTIVALS, at('2027-06-28T00:00:00'))).toMatchObject({
      festival: { id: 'whos-there' },
      days: 112,
    });
    // While it is on, the next one is that of next year.
    expect(festivalNext([june], at('2027-06-12T00:00:00'))?.days).toBe(366);
  });

  it('agrees with the calendar over every day of eight years', () => {
    for (let now = at('2026-01-01T12:00:00'); now < at('2034-01-01T00:00:00'); now += 86_400_000) {
      const day = calendarDay(now).slice(5);
      const on = [
        ...(day >= '06-12' && day <= '06-27' ? ['shut-till-june'] : []),
        ...(day >= '10-18' && day <= '11-02' ? ['whos-there'] : []),
        ...(day >= '11-14' && day <= '11-29' ? ['seconds'] : []),
        ...(day >= '12-20' || day <= '01-04' ? ['little-muffling'] : []),
      ];
      const is = festivalAt(FESTIVALS, now);
      expect(is ? [is.festival.id] : [], calendarDay(now)).toEqual(on);
      if (is) expect(is.days).toBe(16);
    }
  });
});

describe('the fish of a festival', () => {
  const water: CatchConditions = {
    area: 'lanternquay',
    habitat: 'shallows',
    time: 'day',
    weather: 'clear',
    season: 'autumn',
    rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 10 },
  };
  const on = festivalAt(FESTIVALS, at('2027-06-15T12:00:00'));

  it('bite only while it lasts, and only at home', () => {
    expect(festivalFish(on, water)).toHaveLength(5);
    expect(festivalFish(on, { area: 'lanternquay', habitat: 'harbour' })).toHaveLength(3);
    expect(festivalFish(on, { area: 'coral-steps', habitat: 'pools' })).toEqual([]);
    expect(festivalFish(undefined, water)).toEqual([]);
    const without = catchTable(CONTENT, water);
    expect(without.some(({ fish }) => fish.area === FESTIVAL_PAGE)).toBe(false);
  });

  it('come out of the Common fish alone: nothing else gets rarer', () => {
    const without = catchTable(CONTENT, water);
    const table = catchTable(CONTENT, { ...water, visitors: festivalFish(on, water) });
    const theirs = table.filter(({ fish }) => fish.area === FESTIVAL_PAGE);
    expect(theirs).toHaveLength(5);
    const share = theirs.reduce((sum, { chance }) => sum + chance, 0);
    expect(share).toBeGreaterThan(0.1);
    expect(share).toBeLessThan(0.4);
    for (const { fish, chance } of without) {
      if (fish.rarity === 'common') continue;
      expect(table.find((one) => one.fish.id === fish.id)?.chance).toBeCloseTo(chance, 10);
    }
    expect(table.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(1, 10);
  });

  it('are asked for by no other page: the whole book is finished without them', () => {
    const others = CONTENT.fish.filter(({ area }) => area !== FESTIVAL_PAGE);
    const records = others.map(({ id }) => ({ fishId: id, catches: 1 }));
    const done = finishesBook(
      'lanternquay',
      CONTENT.fish,
      records as unknown as Parameters<typeof finishesBook>[2],
    );
    expect(done).toBe(true);
    expect(finishesBook(FESTIVAL_PAGE, CONTENT.fish, [])).toBe(false);
  });
});

describe.each(FESTIVALS.map((one) => [one.name, one] as const))('the dress of %s', (_, fair) => {
  const plain = { bell: false, quests: [], puzzles: [] };
  // As the room has it: every way that is open bars nobody.
  const undressed = new WalkMap(SEA_MAP).with(openWays(SEA_MAP.ways, plain));
  const dressed = new WalkMap(SEA_MAP).with(
    openWays(SEA_MAP.ways, { ...plain, festival: fair.id }),
  );
  // The middle of the street: the pier is a long way from everything.
  const start = onQuay('market', 0, 3);
  /** Whether one can stand within reach of it, on any side, coming from the dock. */
  const reaches = (map: WalkMap, { x, z, reach }: { x: number; z: number; reach: number }) =>
    Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((turn) => {
      const at = { x: x + Math.sin(turn) * reach, z: z + Math.cos(turn) * reach };
      return map.fits(at.x, at.z) && map.route(start, at) !== undefined;
    });

  it('stands on land, all of it', () => {
    for (const { model, x, z } of fair.dress) {
      const isOut = !dressed.onLand(x, z) && dressed.walkwayAt(x, z) === undefined;
      expect(isOut, `${model} at ${x}, ${z}`).toBe(false);
    }
  });

  it('is in nobody’s way: people, boards, docks and what quests ask for are reached as ever', () => {
    const near = ({ x, z }: { x: number; z: number }) => Math.hypot(x, z) < 60;
    const people = CONTENT.townsfolk.people.filter(near).map((one) => ({ ...one, reach: 1.8 }));
    const spots = CONTENT.quests.flatMap(({ steps }) =>
      steps.flatMap(({ task }) => ('spots' in task ? task.spots : [])),
    );
    const finds = CONTENT.comforts.shore.spots.filter(({ place }) => place === 'lanternquay');
    const asked = [
      ...people,
      ...[...spots, ...finds].filter(near).map(({ x, z }) => ({ x, z, reach: 1 })),
    ];
    expect(asked.length).toBeGreaterThan(20);
    for (const one of asked) {
      if (!reaches(undressed, one)) continue;
      expect(reaches(dressed, one), `${one.x}, ${one.z}`).toBe(true);
    }
  }, 30_000);

  it('leaves room at its stall, at what is built, and at every spot of what is done there', () => {
    const { deed } = fair;
    const spots = !deed ? [] : deed.kind === 'pass' ? deed.seats : deed.doors;
    const theirs = spots.flatMap(({ id }) => (deed && deedSpot(deed, id)) ?? []);
    expect(theirs).toHaveLength(spots.length);
    for (const spot of [fair.stall, fair.together, ...theirs]) {
      const at = `${spot.x}, ${spot.z}`;
      expect(reaches(dressed, { ...spot, reach: spot.reach - 0.3 }), at).toBe(true);
    }
  });

  it('stands clear of the cake table and of the tiny festivals with their parts', () => {
    const { cake, tiny } = SEA_EVENTS;
    const theirs = [
      { ...cake.table, room: 2.2 },
      ...tiny.festivals
        .filter(({ pole }) => Math.hypot(pole.x, pole.z) < 60)
        .flatMap(({ pole, broken }) => [
          { ...pole, room: 2 },
          ...(broken?.parts ?? []).map((part) => ({ ...part, room: 1 })),
        ]),
    ];
    expect(theirs.length).toBeGreaterThan(2);
    for (const { x, z, room } of theirs) {
      for (const wall of fair.walls) {
        const [xs, zs] = [wall.map((one) => one[0]), wall.map((one) => one[1])];
        const dx = Math.max(Math.min(...xs) - x, 0, x - Math.max(...xs));
        const dz = Math.max(Math.min(...zs) - z, 0, z - Math.max(...zs));
        expect(Math.hypot(dx, dz), `${x}, ${z}`).toBeGreaterThan(room);
      }
    }
  });

  it('is in the way only while its festival is on', () => {
    const id = `dress ${fair.id}`;
    // An open way bars nobody.
    expect(openWays(SEA_MAP.ways, plain)).toContain(id);
    expect(openWays(SEA_MAP.ways, { ...plain, festival: fair.id })).not.toContain(id);
    expect(openWays(SEA_MAP.ways, { ...plain, festival: 'another' })).toContain(id);
  });
});

it('the snow of Little Muffling lies on roofs that are there', () => {
  // It is laid on the island's own list of roofs, so none is left out and none is in the air.
  expect(SNOWED.length).toBeGreaterThan(15);
  for (const { x, y, z, turn = 0 } of SNOWED) {
    const under = SEA_MAP.obstacles.find(
      (one) =>
        Math.hypot(one.x - x, one.z - z) < 0.01 &&
        Math.abs(one.y - y) < 0.01 &&
        Math.abs((one.turn ?? 0) - turn) < 0.01,
    );
    expect(under, `the roof at ${x}, ${z}`).toBeDefined();
  }
});

describe('what is built together', () => {
  it('asks more of more players, up to a most', () => {
    expect([0, 1, 2, 3, 30].map((many) => loadsNeeded(june.together, many))).toEqual([
      10, 10, 16, 22, 60,
    ]);
  });

  it('shows the first load, and its last stage only when it is done', () => {
    const stages = Array.from({ length: 11 }, (_, i) => stageBuilt(june.together, i, 10));
    expect(stages[0]).toBe(0);
    expect(stages[1]).toBe(1);
    expect(stages[9]).toBe(4);
    expect(stages[10]).toBe(5);
    expect([...stages].sort((a, b) => a - b)).toEqual(stages);
    expect(new Set(stages).size).toBe(june.together.stages);
  });

  it('reads only what is a request', () => {
    expect(readFestivalRequest({ type: 'build', x: 1 })).toEqual({ type: 'build' });
    expect(readFestivalRequest({ type: 'buy', ware: 'beach-ball' })).toEqual({
      type: 'buy',
      ware: 'beach-ball',
    });
    for (const bad of [null, 'build', {}, { type: 'buy' }, { type: 'buy', ware: 'A b' }]) {
      expect(readFestivalRequest(bad)).toBeUndefined();
    }
  });
});
