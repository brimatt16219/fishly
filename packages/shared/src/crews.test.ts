import { BOAT_DOCKS, INSIDE_ROOMS, INSIDES, type QuestTask, SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  anHour,
  type CrewPlayer,
  type CrewState,
  crewPay,
  crewRank,
  fillJobs,
  hasWork,
  newCrewState,
  planOf,
  readCrewRecord,
  readCrewRequest,
  swapsLeft,
  writeCrewRecord,
} from './crews.ts';
import { thresholdsOf } from './insides.ts';
import { mayTake, newQuest, questAfter } from './quests.ts';
import { WalkMap } from './walk.ts';

const { crews: RULES } = CONTENT;
const never = (what: string): never => {
  throw new Error(`No ${what}`);
};
const crewOf = (id: string) => RULES.crews.find((crew) => crew.id === id) ?? never(id);
const [bailers, overdue] = [crewOf('bailers'), crewOf('overdue')];
const isJob = (id: string): boolean => RULES.jobs.some(({ quest }) => quest.id === id);
const sailor: CrewPlayer = {
  level: 100,
  hasBoat: true,
  visited: SEA.places.map(({ id }) => id),
};
const swimmer: CrewPlayer = { level: 1, hasBoat: false, visited: ['lashings'] };

describe('the ranks of a crew', () => {
  it('go by trust alone, and trust only ever adds up', () => {
    expect(crewRank(bailers, 0)).toBe(0);
    let last = 0;
    for (let trust = 0; trust <= 80; trust++) {
      const rank = crewRank(bailers, trust);
      expect(rank).toBeGreaterThanOrEqual(last);
      last = rank;
    }
    expect(last).toBe(5);
  });

  it('open the third crew once both others have no higher to give, and the two from the start', () => {
    const { crews } = RULES;
    expect(crews.map((crew) => hasWork(crew, {}, crews))).toEqual([
      true,
      true,
      false,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);
    expect(hasWork(overdue, { bailers: 5, searchers: 4 }, crews)).toBe(false);
    expect(hasWork(overdue, { bailers: 5, searchers: 5 }, crews)).toBe(true);
  });
});

describe('the jobs that lie open', () => {
  it('are three for everybody at every rank, none twice, and none beyond what they can do', () => {
    for (const crew of RULES.crews) {
      for (const { trust } of [{ trust: 0 }, ...crew.ranks]) {
        for (const who of [swimmer, sailor]) {
          for (let seed = 0; seed < 20; seed++) {
            const jobs = fillJobs(RULES, crew, { ...newCrewState(), trust }, who, seed);
            expect(jobs).toHaveLength(3);
            expect(new Set(jobs.map(({ id }) => planOf(id))).size).toBe(3);
            for (const { id } of jobs) {
              const job = RULES.jobs.find(({ quest }) => quest.id === id) ?? never(id);
              expect(job.rank).toBe(Math.max(1, crewRank(crew, trust)));
              if (!who.hasBoat) expect(job.needs, id).toBeUndefined();
            }
          }
        }
      }
    }
  });

  it('never bring back at once the one just done, nor one of another rank that is the same', () => {
    const done = 'bailers-leaks-2';
    const state: CrewState = {
      ...newCrewState(),
      trust: 9,
      open: [{ id: 'bailers-lamps-1', taken: true }],
    };
    for (let seed = 0; seed < 60; seed++) {
      const jobs = fillJobs(RULES, bailers, state, sailor, seed, [done]);
      expect(jobs[0]).toEqual({ id: 'bailers-lamps-1', taken: true });
      const plans = jobs.slice(1).map(({ id }) => planOf(id));
      expect(plans).not.toContain('bailers-leaks');
      expect(plans).not.toContain('bailers-lamps');
    }
  });

  it('are kept as they were, with trust as the count that no write may lower', () => {
    const state: CrewState = {
      trust: 12,
      open: [
        { id: 'bailers-lamps-2', taken: true },
        { id: 'bailers-leaks-2', taken: false },
      ],
      swapped: { day: 20_500, count: 1 },
      flies: true,
    };
    const record = writeCrewRecord('bailers', state);
    expect(record.count).toBe(12);
    expect(readCrewRecord(record, isJob)).toEqual(state);
    // One that has left the game since is dealt anew.
    const old = { ...record, found: [...record.found, 'open:bailers-gone-2'] };
    expect(readCrewRecord(old, isJob).open).toHaveLength(2);
    expect(readCrewRecord(undefined, isJob)).toEqual(newCrewState());
  });

  it('may be changed once a day', () => {
    expect(swapsLeft(RULES, { swapped: { day: 0, count: 0 } }, 20_500)).toBe(1);
    expect(swapsLeft(RULES, { swapped: { day: 20_500, count: 1 } }, 20_500)).toBe(0);
    expect(swapsLeft(RULES, { swapped: { day: 20_500, count: 1 } }, 20_501)).toBe(1);
  });

  it('are never offered as a quest is', () => {
    const standing = { level: 200, visited: sailor.visited, records: [] };
    for (const { quest } of RULES.jobs) expect(mayTake(quest, standing)).toBe(false);
  });
});

describe('what a job pays', () => {
  it('is what fishing brings in the time it takes, and a fifth of that for the fishing in it', () => {
    const hour = { coins: 6_000, xp: 1_200 };
    expect(crewPay({ minutes: { fishing: 0, away: 10 } }, RULES, hour)).toEqual({
      coins: 1_000,
      xp: 200,
    });
    expect(crewPay({ minutes: { fishing: 10, away: 0 } }, RULES, hour)).toEqual({
      coins: 200,
      xp: 40,
    });
  });

  it('grows with the place a player fishes in, as the week does', () => {
    const hours = CONTENT.week.bands.map((_, band) => anHour(CONTENT.week, band).coins);
    expect(hours).toEqual([...hours].sort((a, b) => a - b));
    // Section 7 of the design bible: about 1,900 coins an hour at Lanternquay.
    expect(hours[0]).toBeGreaterThan(1_500);
    expect(hours[0]).toBeLessThan(2_500);
  });
});

describe('every job', () => {
  const walk = new WalkMap(SEA_MAP);
  const spots = (task: QuestTask): { x: number; z: number; reach: number }[] => {
    switch (task.by) {
      case 'find':
        return task.spots.map(({ x, z }) => ({ x, z, reach: task.reach }));
      case 'visit':
        return task.afloat ? [] : [task];
      case 'emote':
      case 'still':
        return [task];
      case 'gather':
        return task.parts.flatMap((part) => spots(part.task));
      default:
        return [];
    }
  };
  /** Where one comes ashore, and where one steps out of a door into a room: `insides.test.ts` walks to those. */
  const starts = [
    ...BOAT_DOCKS,
    ...thresholdsOf(INSIDES, INSIDE_ROOMS).flatMap(({ to }) => (to.room ? [to] : [])),
  ];
  /** Whether somebody who comes ashore at the nearest dock, or in at a door, gets to within reach of a spot. */
  const isReached = (spot: { x: number; z: number; reach: number }): boolean => {
    const away = (dock: { x: number; z: number }): number =>
      Math.hypot(dock.x - spot.x, dock.z - spot.z);
    const [dock] = [...starts].sort((a, b) => away(a) - away(b));
    if (!dock || away(dock) > 130) return false;
    const near = spot.reach * 0.7;
    for (let turn = 0; turn < 8; turn++) {
      for (const out of [0, near * 0.5, near]) {
        const to = {
          x: spot.x + Math.sin(turn * 0.785) * out,
          z: spot.z + Math.cos(turn * 0.785) * out,
        };
        if (walk.fits(to.x, to.z) && walk.route(dock, to, 0.4, 130)) return true;
      }
    }
    return false;
  };

  it('sends a player only where one can walk to', () => {
    const seen = new Map<string, boolean>();
    const lost: string[] = [];
    const tale = CONTENT.quests.find(({ id }) => id === CONTENT.parrot.quest) ?? never('tale');
    for (const { id, steps } of [...RULES.jobs.map(({ quest }) => quest), tale]) {
      for (const spot of steps.flatMap(({ task }) => spots(task))) {
        const key = `${spot.x.toFixed(1)} ${spot.z.toFixed(1)}`;
        if (!seen.has(key)) seen.set(key, isReached(spot));
        if (!seen.get(key)) lost.push(`${id} at ${key}`);
      }
    }
    expect(lost).toEqual([]);
  }, 60_000);

  it('sends a boat only where there is sea', () => {
    for (const { quest } of RULES.jobs) {
      const tasks = quest.steps.flatMap(({ task }) =>
        task.by === 'gather' ? task.parts.map((part) => part.task) : [task],
      );
      for (const task of tasks) {
        if (task.by !== 'visit' || !task.afloat) continue;
        expect(walk.waterAt(task.x, task.z)?.area, quest.id).toBe('open-sea');
        for (const { id, x, z, radius } of SEA.places) {
          expect(Math.hypot(x - task.x, z - task.z), `${quest.id}, ${id}`).toBeGreaterThan(
            radius + task.reach,
          );
        }
      }
    }
  });

  it('comes to an end by what the room sees, step by step', () => {
    const leaks = RULES.jobs.find(({ quest }) => quest.id === 'bailers-leaks-1') ?? never('leaks');
    let record = newQuest(leaks.quest.id);
    for (const spot of ['rope', 'garden', 'soup']) {
      expect(record.done).toBe(false);
      record = questAfter(leaks.quest, record, { type: 'used', spot }, CONTENT) ?? never(spot);
    }
    expect(record.done).toBe(true);
  });
});

describe('a request about the crews', () => {
  it('is read only as one of those there are', () => {
    expect(readCrewRequest({ type: 'look', crew: 'bailers' })).toEqual({
      type: 'look',
      crew: 'bailers',
    });
    expect(readCrewRequest({ type: 'fly', crew: null })).toEqual({ type: 'fly', crew: null });
    for (const bad of [
      null,
      'look',
      { type: 'look', crew: 'pirates' },
      { type: 'take', crew: 'bailers', job: '../x' },
      { type: 'buy', ware: 'iron', price: -1 },
      { type: 'buy', ware: 'iron', price: 1.5 },
      { type: 'offer', ware: 'iron', price: 10 },
      { type: 'parrot', comes: 'yes' },
    ]) {
      expect(readCrewRequest(bad)).toBeUndefined();
    }
  });
});
