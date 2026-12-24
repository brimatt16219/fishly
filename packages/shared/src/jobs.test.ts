import { JOBS, RARITIES, TOWN_IDS, TOWNS, TOWNSFOLK } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  boardOf,
  dealFavours,
  FAVOUR,
  favoursDue,
  fishToShow,
  isPlain,
  type Job,
  type JobEvent,
  type JobFacts,
  jobAfter,
  jobLacks,
  jobMinutes,
  jobPay,
  readJobRequest,
  tagOf,
} from './jobs.ts';
import type { CaughtFish } from './messages.ts';
import { saleValue } from './reward.ts';
import { averageGrams } from './weight.ts';

const { fish, rules } = CONTENT;
const facts: JobFacts = {
  jobs: JOBS,
  towns: TOWNS,
  people: TOWNSFOLK.people,
  worth: (id) => {
    const species = fish.find((one) => one.id === id);
    return species ? saleValue(species.pricePerKg, averageGrams(species, rules), rules) : 0;
  },
};
const DAYS = Array.from({ length: 400 }, (_, i) => 20_000 + i);
const town = (id: string) => {
  const found = TOWNS.find((one) => one.id === id);
  if (!found) throw new Error(id);
  return found;
};
const NOBODY = { level: 1, has: new Set<never>(), visited: new Set<string>() };

describe('a board of jobs', () => {
  it('has eight tags every day, no two alike, and the same for everybody', () => {
    for (const one of TOWNS) {
      for (const day of DAYS) {
        const jobs = boardOf(facts, one, day);
        expect(jobs.map(({ slot }) => slot)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
        expect(new Set(jobs.map(({ tag }) => tag)).size).toBe(8);
      }
      expect(boardOf(facts, one, 20_001)).toEqual(boardOf(facts, one, 20_001));
      expect(boardOf(facts, one, 20_001)).not.toEqual(boardOf(facts, one, 20_002));
    }
  });

  it('always has five that anybody can do who stands before it, with the first rod and no boat', () => {
    for (const one of TOWNS) {
      for (const day of DAYS) {
        const open = boardOf(facts, one, day).filter((job) => {
          const tag = tagOf(JOBS, job);
          return tag && !jobLacks(tag, job.about, NOBODY) && isPlain(tag);
        });
        expect(open.length, `${one.id} on ${day}`).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it('never has one fish count for two waters, nor asks for the same thing twice', () => {
    for (const one of TOWNS) {
      for (const day of DAYS) {
        const catches = boardOf(facts, one, day).flatMap((job) => {
          const ask = tagOf(JOBS, job)?.ask;
          return ask?.by === 'catch' ? [{ ask, about: job.about }] : [];
        });
        expect(catches.filter(({ ask }) => ask.fish).length).toBeLessThanOrEqual(1);
        expect(catches.filter(({ ask }) => !ask.fish && !ask.waters).length).toBeLessThanOrEqual(1);
        const waters = catches.flatMap(({ ask, about }) => (ask.waters ? [about] : []));
        expect(new Set(waters).size).toBe(waters.length);
      }
    }
  });

  it('gets to every tag in time', () => {
    for (const one of TOWNS) {
      const seen = new Set(DAYS.flatMap((day) => boardOf(facts, one, day).map(({ tag }) => tag)));
      expect([...seen].sort()).toEqual(JOBS.tags[one.id].map(({ id }) => id).sort());
    }
  });

  it('tells whoever lacks something what it is', () => {
    const parcel = JOBS.tags.lanternquay.find(({ id }) => id === 'lq-parcel');
    const traps = JOBS.tags.lanternquay.find(({ id }) => id === 'lq-traps');
    if (!parcel || !traps) throw new Error('No such tags');
    expect(jobLacks(parcel, 'coral-steps', NOBODY)).toEqual({ lacks: 'boat' });
    const sailor = { ...NOBODY, has: new Set(['boat'] as const) };
    expect(jobLacks(parcel, 'coral-steps', sailor)).toEqual({
      lacks: 'place',
      town: 'coral-steps',
    });
    const been = { ...sailor, visited: new Set(['coral-steps']) };
    expect(jobLacks(parcel, 'coral-steps', been)).toBeUndefined();
    expect(jobLacks(traps, null, been)).toEqual({ lacks: 'trap' });
  });
});

it('names only fish that the first rod can lift', () => {
  const first = CONTENT.rods[0]?.stats.strength ?? 0;
  for (const { id, ask } of [...Object.values(JOBS.tags).flat(), ...JOBS.asked]) {
    if (ask.by !== 'catch' && ask.by !== 'bring') continue;
    for (const one of ask.fish ?? []) {
      expect(fish.find((species) => species.id === one)?.weight.max, id).toBeLessThanOrEqual(first);
    }
  }
});

describe('what a job pays', () => {
  it('is a little more than fishing for the same time, and no more than that', () => {
    for (const one of TOWNS) {
      for (const day of DAYS.slice(0, 60)) {
        for (const job of boardOf(facts, one, day)) {
          const tag = tagOf(JOBS, job);
          if (!tag) throw new Error(job.tag);
          const fishing = (one.hour.xp * jobMinutes(facts, tag, job.about, one)) / 60;
          const besides = tag.ask.by === 'catch' ? fishing : 0;
          // Rounding moves the smallest by a step of five.
          expect(job.xp + besides, job.tag).toBeLessThan(fishing * 1.25 + 5);
        }
      }
    }
  });

  it('pays fish that are handed over as a stall does, and something for the way', () => {
    const quay = town('lanternquay');
    const tag = JOBS.tags.lanternquay.find(({ id }) => id === 'lq-gulls');
    if (tag?.ask.by !== 'bring') throw new Error('No such tag');
    const { coins } = jobPay(facts, tag, 'dock-sprat', quay);
    expect(coins).toBeGreaterThan(facts.worth('dock-sprat') * tag.ask.count);
  });

  it('pays a parcel by its way', () => {
    const quay = town('lanternquay');
    const tag = JOBS.tags.lanternquay.find(({ id }) => id === 'lq-parcel');
    if (!tag) throw new Error('No such tag');
    const near = jobPay(facts, tag, 'coral-steps', quay);
    const far = jobPay(facts, tag, 'emberjaw-caldera', quay);
    expect(far.coins).toBeGreaterThan(near.coins);
  });
});

describe('what moves a job on', () => {
  const with_ = { fish, rarities: RARITIES, people: TOWNSFOLK.people };
  const job = (tag: string, about: string | null, count = 0, goal = 3) => ({
    tag,
    about,
    count,
    goal,
  });
  const moved = (id: string, town: Job['town'], about: string | null, event: JobEvent, count = 0) =>
    jobAfter(
      tagOf(JOBS, { town, tag: id }) ??
        (() => {
          throw new Error(id);
        })(),
      job(id, about, count),
      event,
      with_,
    );
  const sprat: CaughtFish = {
    fishId: 'dock-sprat',
    grams: 50,
    size: 'normal',
    value: 2,
    xp: 5,
    clean: true,
    isNew: false,
  };
  const landed = (
    change: Partial<CaughtFish> = {},
    water: Partial<Extract<JobEvent, { type: 'landed' }>['water']> = {},
  ): JobEvent => ({
    type: 'landed',
    fish: { ...sprat, ...change },
    water: { area: 'lanternquay', habitat: 'harbour', time: 'day', weather: 'clear', ...water },
  });

  it('counts fish out of the water that was drawn, and no other', () => {
    const about = 'lanternquay/harbour';
    expect(moved('lq-water', 'lanternquay', about, landed())).toBe(1);
    expect(
      moved('lq-water', 'lanternquay', about, landed({}, { habitat: 'rocks' })),
    ).toBeUndefined();
    expect(moved('lq-water', 'lanternquay', about, landed(), 3)).toBeUndefined();
  });

  it('counts the kind, the hour and a clean catch', () => {
    expect(moved('lq-kind', 'lanternquay', 'dock-sprat', landed())).toBe(1);
    expect(moved('lq-kind', 'lanternquay', 'pebble-perch', landed())).toBeUndefined();
    expect(moved('lq-night', 'lanternquay', null, landed())).toBeUndefined();
    expect(moved('lq-night', 'lanternquay', null, landed({}, { time: 'night' }))).toBe(1);
    expect(moved('lq-clean', 'lanternquay', null, landed({ clean: false }))).toBeUndefined();
  });

  it('counts deeds, and a lullaby once though two hear of it', () => {
    expect(moved('lq-traps', 'lanternquay', null, { on: 'trapped', count: 2 })).toBe(2);
    expect(moved('lq-traps', 'lanternquay', null, { on: 'trapped', count: 9 })).toBe(3);
    expect(moved('ec-lull', 'emberjaw-caldera', null, { type: 'lulled' })).toBe(1);
    expect(moved('ec-lull', 'emberjaw-caldera', null, { on: 'lulled' })).toBeUndefined();
  });

  it('knows who was talked to, and who was waved at from near by', () => {
    const greeted: JobEvent = { type: 'greeted', person: 'pip' };
    expect(moved('lq-supper', 'lanternquay', 'pip', greeted)).toBe(1);
    expect(moved('lq-supper', 'lanternquay', 'nell', greeted)).toBeUndefined();
    const morwen = TOWNSFOLK.people.find(({ id }) => id === 'morwen') ?? { x: 0, z: 0 };
    const wave = (x: number): JobEvent => ({
      type: 'did',
      emote: 'wave',
      x: morwen.x + x,
      z: morwen.z,
      time: 'day',
      weather: 'clear',
    });
    expect(moved('fv-bascombe-wave', FAVOUR, null, wave(2))).toBe(1);
    expect(moved('fv-bascombe-wave', FAVOUR, null, wave(9))).toBeUndefined();
  });

  it('finds a fish in the bag to show', () => {
    const wants = { by: 'show', wants: { area: 'lanternquay', rarity: 'uncommon' } } as const;
    const bag = [{ fishId: 'dock-sprat' }, { fishId: 'kelp-wrasse' }];
    expect(fishToShow(wants, bag, with_)?.fishId).toBe('kelp-wrasse');
    expect(fishToShow(wants, bag.slice(0, 1), with_)).toBeUndefined();
  });
});

describe('favours', () => {
  const met = new Set(['bascombe', 'petra', 'nell', 'pip', 'gideon']);
  const deal = (sets: number, waiting: Job[] = [], who = met) =>
    dealFavours(facts, { met: who, waiting }, { today: 20_000, sets }, 7);

  it('come three a day, and wait for whoever stays away, up to nine', () => {
    const due = (last: number | undefined, waiting: number) =>
      favoursDue(JOBS.favours, { today: 100, last, waiting });
    expect(due(undefined, 0)).toBe(1);
    expect(due(99, 0)).toBe(1);
    expect(due(100, 0)).toBe(0);
    // Three days away, or three hundred.
    expect(due(97, 0)).toBe(3);
    expect(due(1, 0)).toBe(3);
    expect(due(98, 5)).toBe(1);
    expect(due(98, 9)).toBe(0);
    // A clock set back.
    expect(due(101, 0)).toBe(0);
  });

  it('are asked only by people one knows, each a different thing', () => {
    const dealt = deal(3);
    expect(dealt).toHaveLength(9);
    expect(new Set(dealt.map(({ tag }) => tag)).size).toBe(9);
    for (const job of dealt) {
      const tag = tagOf(JOBS, job);
      expect(tag && 'person' in tag && met.has(tag.person)).toBe(true);
      expect(job.coins).toBeGreaterThan(0);
    }
    const first = deal(1).map((job) => tagOf(JOBS, job));
    expect(
      new Set(first.map((tag) => (tag && 'person' in tag ? tag.person : undefined))).size,
    ).toBe(3);
  });

  it('do not ask again for what waits, and wait until one knows three people', () => {
    const waiting = deal(1);
    const more = deal(2, waiting);
    expect(more.some(({ tag }) => waiting.some((job) => job.tag === tag))).toBe(false);
    expect(deal(1, [], new Set(['bascombe', 'petra']))).toEqual([]);
  });
});

it('reads requests, and nothing else', () => {
  const read = (value: unknown) => readJobRequest(value, TOWN_IDS);
  expect(read({ type: 'look', at: 'lashings' })).toEqual({ type: 'look', at: 'lashings' });
  expect(read({ type: 'look', at: 'atlantis' })).toBeUndefined();
  expect(read({ type: 'take', at: 'swelter', day: 5, slot: 7 })).toBeDefined();
  expect(read({ type: 'take', at: 'swelter', day: 5.5, slot: 7 })).toBeUndefined();
  expect(read({ type: 'drop', town: FAVOUR, day: 5, slot: 2 })).toBeDefined();
  expect(read({ type: 'hand', at: 'swelter', town: 'x', day: 5, slot: 2 })).toBeUndefined();
  expect(read({ type: 'pay', at: 'swelter', day: 5, slot: 2 })).toBeUndefined();
  expect(read(null)).toBeUndefined();
});
