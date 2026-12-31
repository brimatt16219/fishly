import { INSIDE_ROOMS, INSIDES, type Quest, type QuestTask, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { openWays } from './bell.ts';
import { findingsDue, findingsOf, findingWord } from './findings.ts';
import { insideAt, thresholdsOf } from './insides.ts';
import type { CaughtFish } from './messages.ts';
import {
  deedFor,
  mattersWith,
  mayTake,
  newQuest,
  type QuestEvent,
  type QuestRecord,
  questAfter,
} from './quests.ts';
import { levelAt, unlocksReached, xpToReach } from './reward.ts';
import { SeaMap } from './sail.ts';
import { titleEarned } from './titles.ts';
import { WalkMap } from './walk.ts';

const DEEDS = CONTENT.quests.filter(({ opens }) => opens !== undefined);
const main = CONTENT.rods.filter(({ path }) => path === 'main');
const caught = (fishId: string): CaughtFish => ({
  fishId,
  grams: 100,
  size: 'normal',
  value: 1,
  xp: 1,
  clean: true,
  isNew: false,
});

/** What a player does for a task, one thing after another. */
function doing(task: QuestTask): QuestEvent[] {
  const when = {
    time: ('time' in task && task.time?.[0]) || 'day',
    weather: ('weather' in task && task.weather?.[0]) || 'clear',
  } as const;
  const bell = 'bell' in task && task.bell !== undefined ? { bell: task.bell + 1 } : {};
  switch (task.by) {
    case 'talk':
    case 'bring':
      return [{ type: 'told', person: task.person, ...bell }];
    case 'find':
      return task.spots.map(({ id }) => ({ type: 'used', spot: id, ...when, ...bell }));
    case 'visit':
      return [{ type: 'at', x: task.x, z: task.z, ...when, ...bell, afloat: task.afloat ?? false }];
    case 'still':
      return [{ type: 'at', x: task.x, z: task.z, ...when, still: task.seconds }];
    case 'emote':
      return [{ type: 'did', emote: task.emote, x: task.x, z: task.z, ...when }];
    case 'wait':
      return [
        { type: 'clock', now: 1000, day: 100 },
        { type: 'clock', now: 1000 + task.days * 100, day: 100 },
      ];
    case 'show': {
      const fish = CONTENT.fish.find(
        ({ area, rarity }) => area === task.wants.area && rarity === task.wants.rarity,
      );
      return [{ type: 'shown', person: task.person, fish: caught(fish?.id ?? '') }];
    }
    case 'catch': {
      const { area, habitat = '' } = task;
      const fish = CONTENT.fish.find((one) => one.area === area);
      if (!area) throw new Error('A deed says where its fish is caught.');
      return [{ type: 'landed', fish: caught(fish?.id ?? ''), water: { area, habitat, ...when } }];
    }
    case 'pour':
      return [
        { type: 'poured', water: task.water - 1 },
        { type: 'poured', water: task.water },
      ];
    case 'ring':
      return [{ type: 'breathed', evenings: task.count }];
    case 'song':
      return Array.from({ length: task.count }, () => ({
        type: 'songChanged' as const,
        room: task.room,
      }));
    case 'storm':
      return Array.from({ length: task.count }, () => ({
        type: 'storm' as const,
        what: task.what,
      }));
    case 'gather':
      return task.parts.flatMap((part) => doing(part.task));
    default:
      throw new Error(`Nothing here does ${task.by}`);
  }
}

describe('the deeds for the main rods', () => {
  it('are there for every main rod but the first two, at the level of the rod', () => {
    expect(main.map(({ id }) => deedFor(id, CONTENT.quests)?.needs?.level)).toEqual([
      undefined,
      undefined,
      ...main.slice(2).map(({ level }) => level),
    ]);
  });

  it.each(DEEDS.map((quest) => [quest.id, quest] as const))(
    '%s can be done to its end',
    (_, quest) => {
      let record: QuestRecord = newQuest(quest.id);
      for (const [at, { task }] of quest.steps.entries()) {
        expect(record.step).toBe(at);
        for (const event of doing(task))
          record = questAfter(quest, record, event, CONTENT) ?? record;
      }
      expect(record.done).toBe(true);
    },
  );

  it('lead only to where one can walk from a landing, or lie in a boat', {
    timeout: 60_000,
  }, () => {
    const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
    const present = new WalkMap(SEA_MAP);
    const past = present.with(openWays(SEA_MAP.ways, { bell: true, quests: [], puzzles: [] }));
    const sea = new SeaMap(SEA_MAP, present);
    const [boat] = CONTENT.boats;
    if (!boat) throw new Error('No boat');
    const comes = (map: WalkMap, x: number, z: number, reach: number): boolean => {
      // Down in a room one comes by its door.
      const room = insideAt(INSIDE_ROOMS, x, z)?.room.id;
      const way = doors.find(({ to }) => room !== undefined && to.room === room)?.to;
      const [dock] = (way ? [way] : [...CONTENT.boatDocks]).sort(
        (a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z),
      );
      const far = dock ? Math.max(120, 2.5 * Math.hypot(dock.x - x, dock.z - z)) : 0;
      return [0.85, 0.5, 0.15].some((share) =>
        Array.from({ length: 8 }, (_, i) => ({
          x: x + Math.sin((i * Math.PI) / 4) * reach * share,
          z: z + Math.cos((i * Math.PI) / 4) * reach * share,
        })).some(
          (to) => dock && map.fits(to.x, to.z) && map.route(dock, to, 0.35, far) !== undefined,
        ),
      );
    };
    const check = (task: QuestTask, name: string): void => {
      const map = 'bell' in task && task.bell !== undefined ? past : present;
      if (task.by === 'gather') for (const part of task.parts) check(part.task, part.id);
      if (task.by === 'find') {
        for (const { x, z, id } of task.spots) expect(comes(map, x, z, task.reach), id).toBe(true);
      }
      if (task.by === 'still' || task.by === 'emote' || (task.by === 'visit' && !task.afloat)) {
        expect(comes(map, task.x, task.z, task.reach), name).toBe(true);
      }
      if (task.by === 'visit' && task.afloat) {
        expect(sea.clearance(boat, { x: task.x, z: task.z, facing: 0 }), name).toBeGreaterThan(0.5);
      }
    };
    for (const { steps } of DEEDS) for (const { task, goal } of steps) check(task, goal);
  });

  it('are each another thing to do', () => {
    // What each is about is the kind of step no other before it is made of.
    const kinds = ({ steps }: Quest): string =>
      steps.map(({ task, hidden }) => (hidden ? `hidden ${task.by}` : task.by)).join();
    expect(new Set(DEEDS.map(kinds)).size).toBe(DEEDS.length);
    for (const { steps, id } of DEEDS) {
      // One fish held to the end may be what a deed is about, but never a list of them.
      const fish = steps.flatMap(({ task }) => (task.by === 'catch' ? [task.count] : []));
      expect(
        fish.reduce((sum, count) => sum + count, 0),
        id,
      ).toBeLessThanOrEqual(1);
    }
  });

  it('are asked of nobody who has the rod, and stay with whoever is in the middle of one', () => {
    const [quest] = DEEDS;
    if (!quest?.opens) throw new Error('No deed');
    const standing = { level: 300, visited: [], records: [] as QuestRecord[] };
    expect(mayTake(quest, standing)).toBe(true);
    expect(mayTake(quest, { ...standing, rods: [quest.opens] })).toBe(false);
    const records = [newQuest(quest.id)];
    const theirs = mattersWith(quest.giver, [quest], {
      ...standing,
      records,
      rods: [quest.opens],
    });
    expect(theirs[0]?.about).toBe('waiting');
  });
});

describe('XP for finding things', () => {
  const [home, ...away] = CONTENT.sea.places;
  const none = { visited: [home?.id ?? ''], rods: ['driftwood-rod'], caught: [] };

  it('is nothing for home and the first rod, and once for each thing after them', () => {
    expect(findingsOf(CONTENT, none)).toEqual([]);
    const has = {
      visited: [home?.id ?? '', 'coral-steps', 'dawdler'],
      rods: ['driftwood-rod', 'quayside-rod'],
      caught: CONTENT.fish.filter(({ area }) => area === 'coral-steps').map(({ id }) => id),
    };
    const due = findingsDue(CONTENT, has, new Set());
    expect(due.map(findingWord)).toEqual([
      'place:coral-steps',
      'place:dawdler',
      'rod:quayside-rod',
      'page:coral-steps',
    ]);
    expect(due.every(({ xp }) => Number.isInteger(xp) && xp > 0)).toBe(true);
    expect(findingsDue(CONTENT, has, new Set(due.map(findingWord)))).toEqual([]);
    expect(findingsOf(CONTENT, { ...has, caught: has.caught.slice(1) })).toHaveLength(3);
  });

  it('never makes a climb by itself', () => {
    const { levels } = CONTENT;
    const sum = (all: readonly { xp: number }[]) => all.reduce((total, { xp }) => total + xp, 0);
    const everywhere = [...away.map(({ id }) => id), ...CONTENT.sea.wanderers];
    const places = findingsOf(CONTENT, { ...none, visited: everywhere });
    // Every place there is, over an hour or so at sea: about what fishing brings by level 15.
    expect(levelAt(sum(places), levels).level).toBeLessThanOrEqual(15);
    const all = findingsOf(CONTENT, {
      visited: everywhere,
      rods: CONTENT.rods.map(({ id }) => id),
      caught: CONTENT.fish.map(({ id }) => id),
    });
    // About a hundredth of the whole climb. It grows a little with each new page of the book.
    expect(sum(all)).toBeLessThan(xpToReach(levels.cap, levels) / 85);
  });
});

describe('what a level brings', () => {
  it('is a title every few levels, and at the last one', () => {
    const at = CONTENT.titles.flatMap(({ earn }) => (earn.by === 'level' ? earn.level : []));
    expect(at.at(-1)).toBe(CONTENT.levels.cap);
    at.forEach((level, i) => {
      expect(level - (at[i - 1] ?? 0)).toBeLessThanOrEqual(level <= 30 ? 4 : 10);
    });
    const earned = (level: number) => titleEarned('level-30', CONTENT, () => 0, { level });
    expect([earned(29), earned(30), earned(31)]).toEqual([false, true, true]);
  });

  it('is told in the banner: the rod with its deed, and the title', () => {
    const opened = unlocksReached(5, 6, CONTENT);
    expect(opened).toContain('Lamplighter Rod, for a deed');
    expect(opened).toContain('The title "Bait on Both Hands"');
    expect(unlocksReached(13, 14, CONTENT)).toContain('Derrick Rod at the shop');
  });
});
