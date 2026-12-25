import { BOATS, QUESTS, RIDER_NECKS, SEA_MAP, TOWNSFOLK } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { ABOARD, newQuest, type QuestRecord, questAfter, questGoal } from './quests.ts';
import { RIDE_BOAT, riderSeat, ridesNow, shareOfWay, whereAbouts } from './rides.ts';
import { fitsDeck, SeaMap } from './sail.ts';
import { WalkMap } from './walk.ts';

const RIDES = QUESTS.flatMap((quest) =>
  quest.steps.flatMap(({ task }, step) => (task.by === 'ride' ? [{ quest, task, step }] : [])),
);
const personOf = (id: string) => {
  const person = TOWNSFOLK.people.find((one) => one.id === id);
  if (!person) throw new Error(`Nobody is called ${id}`);
  return person;
};
const onStep = (quest: string, step: number, found: string[] = []): QuestRecord => ({
  ...newQuest(quest),
  step,
  found,
});

describe('people taken along by boat', () => {
  it('sit on the deck of every boat there is, clear of its helm', () => {
    for (const boat of BOATS) {
      const { x, z } = riderSeat(boat);
      expect(fitsDeck(boat, x, z), boat.id).toBe(true);
      const helm = Math.hypot(x - boat.helm.x, z - boat.helm.z);
      expect(helm, boat.id).toBeGreaterThan(0.45);
    }
  });

  it('have a neck for their head when they sit', () => {
    for (const { task } of RIDES)
      expect(RIDER_NECKS[task.person], task.person).toBeGreaterThan(0.4);
  });

  it('wait where one can stand, near a landing, and get out where a boat can lie', () => {
    const walk = new WalkMap(SEA_MAP);
    const sea = new SeaMap(SEA_MAP, walk);
    for (const { quest, task } of RIDES) {
      expect(walk.fits(task.from.x, task.from.z), quest.id).toBe(true);
      for (const { person, x, z } of quest.steps.flatMap(({ stands }) => stands ?? [])) {
        expect(walk.fits(x, z), `${quest.id}: ${person}`).toBe(true);
      }
      const berths = CONTENT.boatDocks
        .flatMap(({ moorings }) => moorings)
        .filter((one) => Math.hypot(one.x - task.from.x, one.z - task.from.z) <= RIDE_BOAT - 2);
      expect(berths.length, `${quest.id}: a berth by them`).toBeGreaterThan(0);
      for (const boat of BOATS) {
        const { x, z, reach } = task.to;
        // On some side of the place, turned one way or the other.
        const lies = [0, 0.4, 0.9].some((share) =>
          [0, 1, 2, 3, 4, 5, 6, 7].some((i) => {
            const at = {
              x: x + Math.sin((i * Math.PI) / 4) * reach * share,
              z: z + Math.cos((i * Math.PI) / 4) * reach * share,
            };
            return [0, 1.57].some((facing) => sea.clearance(boat, { ...at, facing }) > 0);
          }),
        );
        expect(lies, `${quest.id}, ${boat.id}`).toBe(true);
      }
    }
  });

  it.each(RIDES.map((one) => [one.quest.id, one] as const))(
    '%s goes from the landing to its end',
    (_, { quest, task, step }) => {
      const { person, to } = task;
      const bell = task.bell === undefined ? {} : { bell: task.bell + 1 };
      const there = { type: 'setDown', person, x: to.x, z: to.z, ...bell } as const;
      const waiting = onStep(quest.id, step);
      expect(questAfter(quest, waiting, there, CONTENT), 'not aboard yet').toBeUndefined();
      const on = questAfter(quest, waiting, { type: 'rode', person, on: true }, CONTENT);
      expect(on?.found).toEqual([ABOARD]);
      if (!on) return;
      expect(ridesNow(QUESTS, [on])[0]?.aboard).toBe(true);
      const goal = quest.steps[step];
      if (goal) expect(questGoal(goal, on)).toBe(task.aboard);
      // Somebody else getting out, or the wrong place.
      expect(questAfter(quest, on, { ...there, person: 'nobody' }, CONTENT)).toBeUndefined();
      const early = { ...there, x: task.from.x, z: task.from.z };
      expect(questAfter(quest, on, early, CONTENT)).toBeUndefined();
      if (task.bell !== undefined) {
        const silent = { type: 'setDown', person, x: to.x, z: to.z } as const;
        expect(questAfter(quest, on, silent, CONTENT)).toBeUndefined();
      }
      expect(questAfter(quest, on, { type: 'rode', person, on: false }, CONTENT)?.found).toEqual(
        [],
      );
      expect(questAfter(quest, on, there, CONTENT)).toMatchObject({ step: step + 1, found: [] });
      expect(shareOfWay(task, task.from)).toBe(0);
      expect(shareOfWay(task, to)).toBe(1);
    },
  );
});

describe('where people are', () => {
  it('is at the landing, then nowhere ashore, then where the next step has them', () => {
    const cuthbert = personOf('cuthbert');
    const at = (records: QuestRecord[]) => whereAbouts(cuthbert, QUESTS, records);
    const task = QUESTS.find(({ id }) => id === 'no-in-person')?.steps[0]?.task;
    if (task?.by !== 'ride') throw new Error('No ride');
    expect(at([])).toMatchObject({ x: cuthbert.x, z: cuthbert.z });
    expect(at([onStep('no-in-person', 0)])).toMatchObject({ x: task.from.x, z: task.from.z });
    expect(at([onStep('no-in-person', 0, [ABOARD])])).toBeUndefined();
    expect(at([onStep('no-in-person', 1)])?.z).toBeGreaterThan(2000);
    expect(at([{ ...onStep('no-in-person', 2), done: true }])).toMatchObject({ x: cuthbert.x });
  });

  it('is nowhere for one who is only called, until a step says where', () => {
    const gentleman = personOf('gentleman');
    expect(whereAbouts(gentleman, QUESTS, [])).toBeUndefined();
    expect(whereAbouts(gentleman, QUESTS, [onStep('softly-please', 0)])).toBeDefined();
    const over = { ...onStep('softly-please', 2), done: true };
    expect(whereAbouts(gentleman, QUESTS, [over])).toBeUndefined();
  });

  it('is on the green for Pim from the ride on, and for good', () => {
    const pim = personOf('pim');
    const quest = QUESTS.find(({ id }) => id === 'somebody-sat-here');
    const ride = quest?.steps.findIndex(({ task }) => task.by === 'ride') ?? -1;
    for (const step of [ride + 1, ride + 2, ride + 3]) {
      const now = whereAbouts(pim, QUESTS, [onStep('somebody-sat-here', step)]);
      expect(now?.z).toBe(pim.later?.z);
    }
  });
});
