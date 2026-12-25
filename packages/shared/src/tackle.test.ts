import { FISH, MARK_PICTURES, ROD_JOBS, RODS, type Rod } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable, rollCatch } from './catch.ts';
import { gearOf, type Worn } from './gear.ts';
import { outlineOf } from './passers.ts';
import { keptAfterCatch, nothingKept } from './rodKept.ts';
import {
  allDone,
  borrowing,
  isLendable,
  type JobsDone,
  jobsAfter,
  type LandedOn,
  readJobs,
  readTackle,
  readTackleRequest,
  ringsOn,
  suitsJob,
  type Tackle,
  writeJobs,
  writeTackle,
} from './tackle.ts';

const rod = (id: string): Rod => {
  const found = RODS.find((one) => one.id === id);
  if (!found) throw new Error(`No rod ${id}`);
  return found;
};
const at = {
  area: 'coral-steps',
  time: 'day',
  streak: 0,
  sky: CONTENT.weather.kinds.find(({ id }) => id === 'clear'),
} as Parameters<typeof gearOf>[1];
const worn = (id: string, more: Partial<Worn> = {}): Worn => ({
  rod: rod(id),
  enchants: [],
  charms: [],
  ...more,
});

const here = (more: Partial<CatchConditions> = {}): CatchConditions => ({
  area: 'coral-steps',
  habitat: CONTENT.areas.find(({ id }) => id === 'coral-steps')?.habitats[0]?.id ?? '',
  time: 'day',
  weather: 'clear',
  season: 'spring',
  rod: { lure: 50, luck: 100, control: 20, calm: 20, strength: 5_000 },
  ...more,
});
type Table = ReturnType<typeof catchTable>;
const total = (table: Table, test: (one: Table[number]) => boolean): number =>
  table.filter(test).reduce((sum, { chance }) => sum + chance, 0);
const STATS = ['lure', 'luck', 'control', 'calm', 'strength'] as const;

describe('What the late rods do', () => {
  it('has a line of small ones on the bent pin, and as many Giants as ever', () => {
    const { tinies } = gearOf(worn('pinhook-rod'), at);
    const seen = { tiny: 0, plain: 0, giants: 0, before: 0 };
    for (let seed = 1; seed <= 3_000; seed += 1) {
      const one = rollCatch(CONTENT, here({ gear: { tinies } }), seed);
      const two = rollCatch(CONTENT, here(), seed);
      expect(one?.fishId).toBe(two?.fishId);
      if (one?.size === 'tiny') seen.tiny += 1;
      if (two?.size === 'tiny') seen.plain += 1;
      if (one?.size === 'giant') seen.giants += 1;
      if (two?.size === 'giant') seen.before += 1;
    }
    expect(seen.tiny / seen.plain).toBeGreaterThan(5);
    expect(seen.giants).toBe(seen.before);
  });

  it('brings what somebody asked for, and lifts no rarity past its ceiling', () => {
    const { asked } = gearOf(worn('errand-pole-rod'), at);
    const plain = catchTable(CONTENT, here());
    for (const { fish, chance } of plain) {
      const table = catchTable(CONTENT, here({ gear: { asked }, asked: [fish.id] }));
      expect(total(table, (one) => one.fish.id === fish.id)).toBeGreaterThanOrEqual(chance - 1e-9);
      const same = (one: Table[number]): boolean => one.fish.rarity === fish.rarity;
      const { most } = CONTENT.odds.tiers[fish.rarity];
      expect(total(table, same)).toBeLessThanOrEqual(Math.max(most, total(plain, same)) + 1e-9);
    }
    // One that has others of its rarity beside it to take from.
    const one = plain.find(({ fish, chance }) =>
      plain.some((other) => other.fish.rarity === fish.rarity && other.chance > chance),
    );
    const id = one?.fish.id ?? '';
    const table = catchTable(CONTENT, here({ gear: { asked }, asked: [id] }));
    expect(total(table, ({ fish }) => fish.id === id)).toBeGreaterThan(1.3 * (one?.chance ?? 1));
    // Nobody asked, or the rod does not know: all is as it was.
    expect(catchTable(CONTENT, here({ gear: { asked } }))).toEqual(plain);
    expect(catchTable(CONTENT, here({ asked: [id] }))).toEqual(plain);
  });

  it('plays the whole chord after eight clean catches, once', () => {
    const { gives = {} } = rod('whole-chord-rod');
    let kept = nothingKept();
    const sure = (): boolean =>
      gearOf(worn('whole-chord-rod', { kept }), at).coats.some(
        ({ id, chance }) => id === 'bellcast' && chance === 1,
      );
    kept = keptAfterCatch(kept, gives, { clean: false }).kept;
    expect(kept.turns).toBe(0);
    for (let i = 0; i < 8; i += 1) {
      expect(sure()).toBe(false);
      kept = keptAfterCatch(kept, gives, { clean: true }).kept;
    }
    expect(sure()).toBe(true);
    kept = keptAfterCatch(kept, gives, { clean: true }).kept;
    expect(kept.turns).toBe(0);
    expect(sure()).toBe(false);
  });

  it('puts a ring on the old stick for half a page, and never makes it the best there is', () => {
    const rings = rod('same-old-stick-rod').gives?.rings;
    if (!rings) throw new Error('It has no rings');
    expect(ringsOn(rings, FISH, () => false)).toBe(0);
    expect(ringsOn(rings, FISH, () => true)).toBe(rings.areas.length);
    const page = FISH.filter(({ area }) => area === 'swelter');
    const half = new Set(page.slice(0, Math.ceil(page.length / 2)).map(({ id }) => id));
    expect(ringsOn(rings, FISH, (id) => half.has(id))).toBe(1);

    const stats = (count: number) => gearOf(worn('same-old-stick-rod', { rings: count }), at).stats;
    for (let count = 1; count <= 8; count += 1) {
      for (const stat of STATS) {
        expect(stats(count)[stat]).toBeGreaterThan(stats(count - 1)[stat]);
      }
    }
    const last = gearOf(worn('night-light-rod'), at).stats;
    for (const stat of STATS) expect(stats(8)[stat]).toBeLessThanOrEqual(last[stat]);
  });

  it('borrows the gift of another rod and nothing else of it', () => {
    const any = rod('any-old-rod');
    for (const other of RODS) {
      const now = borrowing(any, other);
      expect(now.id).toBe(any.id);
      expect(now.stats).toBe(any.stats);
      if (!isLendable(other)) expect(now).toBe(any);
      else expect([now.gives, now.coat]).toEqual([other.gives, other.coat]);
    }
    expect(isLendable(any)).toBe(false);
    expect(borrowing(rod('driftwood-rod'), rod('wick-rod'))).toBe(rod('driftwood-rod'));
  });

  it('draws a family with its bait, in many waters', () => {
    for (const bait of CONTENT.baits.filter(({ kin }) => kin)) {
      let waters = 0;
      const isKin = ({ fish }: Table[number]): boolean => outlineOf(fish) === bait.kin;
      for (const { fish } of FISH.map((one) => ({ fish: one }))) {
        const habitat = CONTENT.secrets[fish.id]?.habitats[0] ?? '';
        if (outlineOf(fish) !== bait.kin) continue;
        const where = here({ area: fish.area, habitat, past: true });
        const plain = catchTable(CONTENT, where);
        const table = catchTable(CONTENT, { ...where, bait: bait.id });
        expect(total(table, isKin)).toBeGreaterThanOrEqual(total(plain, isKin) - 1e-9);
        if (total(table, isKin) > total(plain, isKin) + 1e-9) waters += 1;
      }
      expect(waters, bait.id).toBeGreaterThan(20);
    }
  });
});

const FISHED: LandedOn = {
  area: 'lanternquay',
  time: 'day',
  weather: 'clear',
  rarity: 'common',
  grams: 2_700,
  size: 'normal',
  coat: false,
  clean: true,
  baited: false,
  shoal: false,
  lava: false,
};

describe('The jobs of a rod', () => {
  it('counts what suits, whole kilograms, and runs that a miss ends', () => {
    const jobs = [
      { goal: 5, area: 'lanternquay' },
      { goal: 5, kilos: true },
      { goal: 2, clean: true, inARow: true },
    ] as const;
    let done = jobsAfter(jobs, undefined, FISHED);
    expect(done.counts).toEqual([1, 2, 1]);
    done = jobsAfter(jobs, done, undefined);
    expect(done.counts).toEqual([1, 2, 0]);
    done = jobsAfter(jobs, done, { ...FISHED, clean: false, area: 'swelter' });
    expect(done.counts).toEqual([1, 4, 0]);
    done = jobsAfter(jobs, jobsAfter(jobs, done, FISHED), FISHED);
    expect(done.counts).toEqual([3, 5, 2]);
    // What is done stays done.
    expect(jobsAfter(jobs, done, undefined)).toBe(done);
    expect(allDone(jobs, done)).toBe(false);
    done = jobsAfter(jobs, jobsAfter(jobs, done, FISHED), FISHED);
    expect(allDone(jobs, done)).toBe(true);
    expect(allDone(jobs, undefined)).toBe(false);
  });

  it('can all be done by some fish or other', () => {
    for (const [id, jobs] of Object.entries(ROD_JOBS)) {
      for (const job of jobs) {
        const fish: LandedOn = {
          ...FISHED,
          area: job.area ?? 'open-sea',
          time: job.time?.[0] ?? 'day',
          weather: job.weather?.[0] ?? 'clear',
          rarity: job.rarity ?? 'common',
          size: job.size ?? 'normal',
          coat: true,
          baited: true,
          shoal: true,
          lava: true,
        };
        expect(suitsJob(job, fish), id).toBe(true);
      }
    }
  });
});

describe('The records', () => {
  it('come back as they were written', () => {
    const tackle: Tackle = {
      drawers: [
        { rod: 'wick-rod', bobber: 'cork', charms: ['a', 'b'], bait: 'lugworm' },
        null,
        { rod: 'driftwood-rod', bobber: 'cork', charms: [] },
      ],
      marks: [null, { picture: 'star', x: -120, z: 44 }],
      lent: 'wick-rod',
    };
    expect(readTackle(writeTackle(tackle))).toEqual(tackle);
    const jobs = new Map<string, JobsDone>([
      ['wick-rod', { counts: [1, 2, 3] }],
      ['driftwood-rod', { counts: [25, 15, 5], gilded: true }],
    ]);
    expect(readJobs(writeJobs(jobs))).toEqual(jobs);
  });

  it('take nothing from a page or a record that is not what it should be', () => {
    const lines = ['mark:0:skull:1:2', 'mark:0:star:1.5:2', 'mark:99:star:1:2', 'drawer:0'];
    expect(readTackle(lines)).toEqual({ drawers: [], marks: [] });
    for (const bad of [
      null,
      'mark',
      { type: 'mark', mark: 0, picture: 'a rude word', x: 1, z: 1 },
      { type: 'mark', mark: 0, picture: 'star', x: 1e9, z: 1 },
      { type: 'mark', mark: -1, picture: 'star', x: 1, z: 1 },
      { type: 'keep', drawer: 1.5 },
      { type: 'gild', rod: 'wick-rod', on: 'yes' },
      { type: 'lend' },
    ]) {
      expect(readTackleRequest(bad)).toBeUndefined();
    }
    const mark = { type: 'mark', mark: 1, picture: MARK_PICTURES[0], x: 4, z: -9 };
    expect(readTackleRequest({ ...mark, more: 'words' })).toEqual(mark);
    expect(readTackleRequest({ type: 'lend', rod: null })).toEqual({ type: 'lend', rod: null });
  });
});
