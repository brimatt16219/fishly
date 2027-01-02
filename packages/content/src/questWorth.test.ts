import { describe, expect, it } from 'vitest';
import { LEVELS, QUESTS, type Quest } from './index.ts';
import { LATER_LINES, laterLine } from './questsClosed.ts';
import { homeLevel, withWorth } from './questWorth.ts';
import { LONGEST_TALK_LINE } from './validate.ts';

const byId = new Map(QUESTS.map((quest) => [quest.id, quest]));
const questOf = (id: string): Quest => {
  const quest = byId.get(id);
  if (!quest) throw new Error(`There is no quest ${id}`);
  return quest;
};
/** From which level on a quest can be had at all: its own, and those of what comes before it. */
const firstAt = (id: string): number => {
  const { needs } = questOf(id);
  return Math.max(needs?.level ?? 1, ...(needs?.quests ?? []).map(firstAt));
};

describe('the level of a quest', () => {
  it('is asked for by every quest that pays well', () => {
    const open = QUESTS.filter(({ needs }) => needs?.level === undefined);
    expect(open.filter(({ prize }) => prize.xp >= 2_000 || prize.coins >= 10_000)).toEqual([]);
  });

  it('is never under that of a quest it waits for, so that the book tells the truth', () => {
    for (const { id, needs } of QUESTS) {
      if (needs?.level !== undefined) expect([id, firstAt(id)]).toEqual([id, needs.level]);
    }
  });

  it('can be reached', () => {
    for (const { id } of QUESTS) expect(firstAt(id)).toBeLessThan(LEVELS.cap);
  });

  it('keeps nobody from the first quests, nor from what is asked on Lanternquay', () => {
    for (const id of ['what-the-tide-took', 'supper-for-six', 'the-shy-pond', 'a-good-axe']) {
      expect([id, firstAt(id)]).toEqual([id, 1]);
    }
    // What begins at the first island has no level by the rule: only where its writer gave it one.
    expect(QUESTS.filter(({ needs }) => needs?.level === undefined).length).toBeGreaterThan(20);
    expect(firstAt('the-old-watchers')).toBeLessThanOrEqual(6);
  });
});

describe('what a quest pays', () => {
  it('is whole and never nothing', () => {
    for (const { id, prize } of QUESTS) {
      expect([id, Number.isInteger(prize.xp) && prize.xp > 0]).toEqual([id, true]);
      expect([id, Number.isInteger(prize.coins) && prize.coins > 0]).toEqual([id, true]);
    }
  });

  it('never lifts anybody by more levels than an hour of play does', () => {
    for (const quest of QUESTS) {
      const level = Math.max(firstAt(quest.id), homeLevel(quest));
      // Levels are quick at first: about eight in an hour at level 15, and one and a half at 60.
      const most = level < 30 ? 7 : 2;
      const next = LEVELS.scale * (level + (level * level) / 100);
      const ease = Math.min(1, LEVELS.ease.least + level / LEVELS.ease.until);
      if (level < 10) continue;
      expect([quest.id, quest.prize.xp / (next * ease) < most]).toEqual([quest.id, true]);
    }
  });

  it('is more for a longer quest, for a harder one and for one farther out', () => {
    const quest = questOf('three-callers');
    const pay = (one: Partial<Quest>) => withWorth({ ...quest, ...one }).prize.xp;
    const [first] = quest.steps;
    if (!first) throw new Error('It has no step');
    expect(pay({ steps: [...quest.steps, ...quest.steps] })).toBeGreaterThan(pay({}));
    expect(pay({ kind: 'riddle' })).toBeGreaterThan(pay({ kind: 'errand' }));
    const hidden = quest.steps.map((step) => ({ ...step, hidden: true as const }));
    expect(pay({ steps: hidden })).toBeGreaterThan(pay({}));
    expect(pay({ needs: { level: 200 } })).toBeGreaterThan(pay({ needs: { level: 100 } }));
  });
});

describe('what is said to somebody too low for a quest', () => {
  it('names the level, fits in the talk, and is not the same from everybody', () => {
    for (const line of LATER_LINES) {
      expect(line.split('{level}')).toHaveLength(2);
      expect(line.length).toBeLessThanOrEqual(LONGEST_TALK_LINE);
    }
    const said = new Set(QUESTS.map(({ id }) => laterLine(id, 40).replace('40', '{level}')));
    expect(said.size).toBe(LATER_LINES.length);
    expect(laterLine('supper-for-six', 75)).toContain('75');
  });
});
