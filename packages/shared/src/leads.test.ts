import { HUNTS, INSIDE_ROOMS, type LeadTask, QUESTS, SEA_MAP, SHELTER } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { leadsNow, lodgersOf, shareOfLead, wadesAt } from './leads.ts';
import { ABOARD, newQuest, type QuestRecord, questAfter, questGoal } from './quests.ts';
import { WalkMap } from './walk.ts';

const LEADS = QUESTS.flatMap((quest) =>
  quest.steps.flatMap(({ task }, step) => (task.by === 'lead' ? [{ quest, task, step }] : [])),
);
const walk = new WalkMap(SEA_MAP);

/** How long the shortest way is on which nobody ever wades, in metres, or nothing if there is none. */
function dryWay({ from, to }: LeadTask): number | undefined {
  const step = 0.4;
  const seen = new Set(['0,0']);
  let edge: [number, number][] = [[0, 0]];
  for (let far = 0; edge.length > 0 && far < 600; far++) {
    const next: [number, number][] = [];
    for (const [i, k] of edge) {
      if (Math.hypot(from.x + i * step - to.x, from.z + k * step - to.z) <= to.reach)
        return far * step;
      const around: [number, number][] = [
        [i + 1, k],
        [i - 1, k],
        [i, k + 1],
        [i, k - 1],
      ];
      for (const [a, b] of around) {
        const [x, z] = [from.x + a * step, from.z + b * step];
        if (seen.has(`${a},${b}`) || !walk.fits(x, z) || wadesAt(walk, x, z)) continue;
        seen.add(`${a},${b}`);
        next.push([a, b]);
      }
    }
    edge = next;
  }
  return undefined;
}

describe('something small that is walked home', () => {
  it.each(LEADS.map((one) => [one.quest.id, one] as const))(
    '%s has a dry way home, and it is not the straight one',
    (_, { task }) => {
      const { from, to } = task;
      expect(walk.fits(from.x, from.z)).toBe(true);
      expect(wadesAt(walk, from.x, from.z)).toBe(false);
      expect(dryWay(task)).toBeGreaterThan(Math.hypot(from.x - to.x, from.z - to.z) - to.reach);
      const isWet = (_one: unknown, i: number) =>
        wadesAt(walk, from.x + ((to.x - from.x) * i) / 200, from.z + ((to.z - from.z) * i) / 200);
      expect(Array.from({ length: 200 }).some(isWet)).toBe(true);
    },
  );

  it('comes along once asked, goes back when wet, and is home only if it was led', () => {
    expect(LEADS.length).toBeGreaterThan(0);
    for (const { quest, task, step } of LEADS) {
      const waits: QuestRecord = { ...newQuest(quest.id), step };
      const { x, z } = task.to;
      const home = { type: 'at', x, z, time: 'day', weather: 'clear' } as const;
      expect(questAfter(quest, waits, home, CONTENT)).toBeUndefined();
      const led = questAfter(quest, waits, { type: 'led', on: true }, CONTENT);
      if (!led) throw new Error(`${quest.id}: nothing comes along`);
      expect(led.found).toEqual([ABOARD]);
      const goal = quest.steps[step];
      if (goal) expect(questGoal(goal, led)).toBe(task.along);
      expect(leadsNow(QUESTS, [led])[0]?.isLed).toBe(true);
      expect(questAfter(quest, led, { type: 'led', on: true }, CONTENT)).toBeUndefined();
      expect(questAfter(quest, led, { ...home, afloat: true }, CONTENT)).toBeUndefined();
      const start = { ...home, x: task.from.x, z: task.from.z };
      expect(questAfter(quest, led, start, CONTENT)).toBeUndefined();
      expect(questAfter(quest, led, { type: 'led', on: false }, CONTENT)?.found).toEqual([]);
      expect(questAfter(quest, led, home, CONTENT)).toMatchObject({ step: step + 1, found: [] });
      expect(shareOfLead(task, task.from)).toBe(0);
      expect(shareOfLead(task, task.to)).toBe(1);
    }
  });
});

describe('the Lie-Down', () => {
  it('has a bed, a line and a label for one animal from every hunt', () => {
    const hunts = HUNTS.hunts.map(({ id }) => id).sort();
    expect(SHELTER.lodgers.map(({ hunt }) => hunt).sort()).toEqual(hunts);
    expect(SHELTER.beds).toHaveLength(SHELTER.lodgers.length);
    const words = SHELTER.lodgers.flatMap(({ name, line, label }) => [name, line, label]);
    expect(new Set(words).size).toBe(words.length);
    // An empty bed never says which hunt its animal comes from.
    for (const { name } of HUNTS.hunts)
      for (const { label } of SHELTER.lodgers) expect(label).not.toContain(name);
    expect(INSIDE_ROOMS.some(({ room }) => room.id === SHELTER.room)).toBe(true);
  });

  it('counts a hunt once, however often it was helped in, and none only heard of', () => {
    expect(lodgersOf(SHELTER, [])).toEqual([]);
    const records = [
      { hunt: 'yawnshell', met: 9 },
      { hunt: 'old-douse', met: 0 },
      { hunt: 'no-such-hunt', met: 3 },
    ];
    expect(lodgersOf(SHELTER, records)).toEqual(['yawnshell']);
  });

  it('counts the hunts from before a quest was taken, and never twice', () => {
    const quest = QUESTS.find(({ id }) => id === 'seven-and-one-snores');
    if (!quest) throw new Error('No such quest');
    const at = { type: 'at', x: 0, z: 0, time: 'day', weather: 'clear' } as const;
    const three = questAfter(quest, newQuest(quest.id), { ...at, lodgers: 3 }, CONTENT);
    if (!three) throw new Error('Nothing was counted');
    expect(three).toMatchObject({ step: 0, count: 3 });
    expect(questAfter(quest, three, { ...at, lodgers: 3 }, CONTENT)).toBeUndefined();
    expect(questAfter(quest, three, { ...at, lodgers: 7 }, CONTENT)).toMatchObject({ step: 1 });
    expect(questAfter(quest, newQuest(quest.id), { ...at, lodgers: 9 }, CONTENT)?.step).toBe(1);
  });
});
