import { AREAS, type AreaId, FISH, PARTS, STOCK, WEEK, type WeekNeed } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { CaughtFish } from './messages.ts';
import {
  dealWeek,
  prizeParts,
  readWeekRequest,
  scarcest,
  swapTask,
  type WeekEvent,
  type WeekPlayer,
  type WeekProgress,
  weekAfter,
  weekAreas,
  weekAt,
  weekFish,
} from './week.ts';

const HOUR = 3_600_000;
const kindOf = (id: string) => {
  const kind = WEEK.kinds.find((one) => one.id === id);
  if (!kind) throw new Error(`No kind ${id}`);
  return kind;
};

function player(areas: readonly AreaId[], has: readonly WeekNeed[] = []): WeekPlayer {
  const open = new Set(areas);
  return {
    areas: open,
    has: new Set(has),
    waters: AREAS.filter(({ id }) => open.has(id)).flatMap(({ id, habitats }) =>
      habitats.map((habitat) => ({ area: id, habitat: habitat.id })),
    ),
    fish: weekFish(FISH, open, new Set(FISH.map(({ id }) => id))),
  };
}
const beginner = player(['lanternquay']);
const sailor = player(['lanternquay', 'coral-steps', 'open-sea'], ['boat', 'trap', 'altar']);

describe('the week', () => {
  it('turns on Monday at midnight, also over New Year', () => {
    const monday = Date.UTC(2026, 11, 28);
    expect(weekAt(monday - 1).week + 1).toBe(weekAt(monday).week);
    expect(weekAt(monday - 1).secondsLeft).toBe(1);
    expect(weekAt(monday).secondsLeft).toBe((7 * 24 * HOUR) / 1000);
    expect(weekAt(Date.UTC(2027, 0, 1)).week).toBe(weekAt(monday).week);
    expect(weekAt(Date.UTC(2027, 0, 4)).week).toBe(weekAt(monday).week + 1);
  });
});

describe('dealing a table', () => {
  it('gives nine jobs, three of each group and no kind twice, the same for a seed', () => {
    for (const who of [beginner, sailor]) {
      for (let seed = 0; seed < 400; seed++) {
        const tasks = dealWeek(WEEK, who, seed);
        expect(tasks).toHaveLength(9);
        expect(new Set(tasks.map(({ kindId }) => kindId)).size).toBe(9);
        const groups = tasks.map(({ kindId }) => kindOf(kindId).group);
        expect(groups[0]).toBe('line');
        expect(groups[8]).toBe('else');
        for (const group of ['line', 'where', 'else']) {
          expect(groups.filter((one) => one === group)).toHaveLength(3);
        }
        expect(dealWeek(WEEK, who, seed)).toEqual(tasks);
      }
    }
  });

  it('deals nothing that the player cannot do', () => {
    for (let seed = 0; seed < 400; seed++) {
      for (const { kindId, about, goal, coins } of dealWeek(WEEK, beginner, seed)) {
        const kind = kindOf(kindId);
        expect(kind.needs).toBeUndefined();
        expect(coins).toBe(WEEK.bands[0]?.coins);
        if (kindId === 'water') expect(about).toMatch(/^lanternquay\//);
        if (kindId === 'waters') expect(goal).toBeLessThanOrEqual(beginner.waters.length);
        if (kindId === 'fish') {
          const fish = FISH.find(({ id }) => id === about);
          expect(fish?.area).toBe('lanternquay');
          expect(['common', 'uncommon']).toContain(fish?.rarity);
        }
      }
    }
  });

  it('pays by the farthest area the player fishes in', () => {
    const [task] = dealWeek(WEEK, sailor, 5);
    expect(task?.coins).toBe(WEEK.bands[1]?.coins);
  });

  it('deals from the first area alone to somebody with no boat', () => {
    const fished = new Set<AreaId>(['lanternquay', 'coral-steps', 'open-sea']);
    const areas = (level: number, boat: boolean) => [...weekAreas(AREAS, { fished, level, boat })];
    expect(areas(40, false)).toEqual(['lanternquay']);
    expect(areas(40, true)).toEqual(['lanternquay', 'coral-steps', 'open-sea']);
    expect(areas(13, true)).toEqual(['lanternquay', 'open-sea']);
  });

  it('changes a job for another of its group that is not on the table', () => {
    for (let seed = 0; seed < 200; seed++) {
      const tasks = dealWeek(WEEK, beginner, seed);
      for (const slot of [0, 4, 8]) {
        const other = swapTask(WEEK, beginner, tasks, slot, seed * 31);
        expect(tasks.map(({ kindId }) => kindId)).not.toContain(other?.kindId);
        const [before, after] = [tasks[slot]?.kindId, other?.kindId].map((id) => kindOf(id ?? ''));
        expect(after?.group).toBe(before?.group);
      }
    }
  });
});

const fish = (more: Partial<CaughtFish> = {}): CaughtFish => ({
  fishId: 'pier-darter',
  grams: 640,
  size: 'normal',
  value: 5,
  xp: 40,
  clean: true,
  isNew: false,
  ...more,
});
type Landed = Extract<WeekEvent, { on: 'landed' }>;
const landed = (more: Partial<CaughtFish> = {}, at: Partial<Landed> = {}): Landed => ({
  on: 'landed',
  fish: fish(more),
  water: { area: 'lanternquay', habitat: 'harbour', time: 'night', weather: 'rain' },
  shoal: false,
  baited: false,
  ...at,
});

/** How far a job comes with these things done in turn. */
function countOf(
  id: string,
  events: readonly WeekEvent[],
  goal = 100,
  about: string | null = null,
) {
  let progress: WeekProgress = { count: 0, seen: [] };
  for (const event of events) {
    const rarityOf = (fishId: string) => FISH.find((one) => one.id === fishId)?.rarity;
    progress = weekAfter(kindOf(id), { about, goal }, progress, event, rarityOf) ?? progress;
  }
  return progress.count;
}

describe('what moves a job on', () => {
  it('counts fish that are what it asks for, up to the goal', () => {
    const rare = FISH.find(({ rarity }) => rarity === 'rare')?.id ?? '';
    expect(countOf('land', [landed(), landed()])).toBe(2);
    expect(countOf('land', [landed(), landed()], 1)).toBe(1);
    expect(countOf('rare', [landed(), landed({ fishId: rare })])).toBe(1);
    expect(countOf('night', [landed()])).toBe(1);
    expect(countOf('twilight', [landed()])).toBe(0);
    expect(countOf('weather', [landed()])).toBe(1);
    expect(countOf('coat', [landed(), landed({ coat: 'mossback' })])).toBe(1);
    expect(countOf('sized', [landed(), landed({ size: 'tiny' })])).toBe(1);
    expect(countOf('bait', [landed(), landed({}, { baited: true })])).toBe(1);
    expect(countOf('bare', [landed(), landed({}, { baited: true })])).toBe(1);
    expect(countOf('shoal', [landed(), landed({}, { shoal: true })])).toBe(1);
    expect(countOf('water', [landed()], 9, 'lanternquay/harbour')).toBe(1);
    expect(countOf('water', [landed()], 9, 'lanternquay/rocks')).toBe(0);
    expect(countOf('fish', [landed(), landed({ fishId: rare })], 3, 'pier-darter')).toBe(1);
  });

  it('begins a run again at one that is not clean', () => {
    const [clean, not] = [landed(), landed({ clean: false })];
    expect(countOf('clean-run', [clean, clean, not, clean], 6)).toBe(1);
    expect(countOf('clean', [clean, clean, not, clean])).toBe(3);
    // A run that is long enough is done for good.
    expect(countOf('clean-run', [clean, clean, not], 2)).toBe(2);
  });

  it('adds up kilograms with the grams left over, XP and coins', () => {
    expect(countOf('kilos', [landed(), landed(), landed(), landed(), landed()])).toBe(3);
    // One giant would be the whole of it.
    expect(countOf('kilos', [landed({ fishId: 'the-counterpane' })])).toBe(0);
    expect(countOf('xp', [landed(), landed()])).toBe(80);
    expect(
      countOf('sell', [
        { on: 'sold', coins: 70 },
        { on: 'sold', coins: 50 },
      ]),
    ).toBe(100);
    expect(
      countOf('parts', [
        { on: 'part', count: 2 },
        { on: 'part', count: 1 },
      ]),
    ).toBe(3);
  });

  it('counts each kind, water and hall once', () => {
    expect(countOf('kinds', [landed(), landed(), landed({ fishId: 'kelp-wrasse' })])).toBe(2);
    expect(countOf('waters', [landed(), landed()])).toBe(1);
    const event = landed();
    if (event.on !== 'landed') throw new Error('not landed');
    const by = (rod?: string): WeekEvent => ({
      ...event,
      water: { ...event.water, ...(rod && { rod }) },
    });
    expect(countOf('rods', [by('a'), by('b'), by('a'), by()], 3)).toBe(2);
    const seen = (hall: string) => ({ on: 'visited', hall }) as const;
    expect(countOf('visit', [seen('a'), seen('a'), seen('b')])).toBe(2);
  });

  it('leaves every other kind alone', () => {
    const events: WeekEvent[] = [
      { on: 'made' },
      { on: 'drawn' },
      { on: 'crate' },
      { on: 'hauled' },
    ];
    for (const id of ['make', 'draw', 'crates', 'nets']) expect(countOf(id, events)).toBe(1);
    for (const id of ['chest', 'land', 'bring', 'traps']) expect(countOf(id, events)).toBe(0);
  });
});

describe('prizes', () => {
  it('are plain parts of areas the player fishes in', () => {
    for (let seed = 0; seed < 100; seed++) {
      const given = prizeParts(PARTS, STOCK, beginner, 5, seed);
      expect(Object.values(given).reduce((sum, count) => sum + count, 0)).toBe(5);
      for (const id of Object.keys(given)) {
        const part = PARTS.find((one) => one.id === id);
        expect(part?.area).toBe('lanternquay');
        expect(part?.from.by === 'area' && part.from.every).toBeLessThanOrEqual(STOCK.rare);
      }
    }
  });

  it('end with the part the player has fewest of, never a rare one', () => {
    const held = new Map([
      ['tarred-twine', 9],
      ['sea-oak', 2],
      ['harbour-amber', 0],
      ['clay-relic', 0],
    ]);
    expect(scarcest(PARTS, STOCK, held)).toBe('sea-oak');
    expect(scarcest(PARTS, STOCK, new Map())).toBeUndefined();
  });
});

describe('what a page asks of the week', () => {
  it('reads each request and nothing else', () => {
    expect(readWeekRequest({ type: 'look', week: 3 })).toEqual({ type: 'look' });
    const swap = { type: 'swap', slot: 8, kindId: 'clean-run' };
    expect(readWeekRequest(swap)).toEqual(swap);
    for (const wrong of [
      null,
      'look',
      { type: 'pay' },
      { ...swap, slot: 9 },
      { ...swap, slot: 1.5 },
    ]) {
      expect(readWeekRequest(wrong)).toBeUndefined();
    }
    expect(readWeekRequest({ type: 'swap', slot: 1 })).toBeUndefined();
  });
});
