import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  bountyAt,
  countsFor,
  crestText,
  dayOf,
  finishOf,
  fishPoints,
  goalOf,
  goalPart,
  goalTarget,
  guildNameFits,
  guildNameKey,
  guildTagFits,
  heirOf,
  mayDo,
  mayRemove,
  monthOf,
  nextSize,
  pointsKept,
  readCrest,
  readGuildRequest,
  tanksOpen,
  weekOf,
} from './guild.ts';
import type { CaughtFish } from './messages.ts';
import { titleEarned, titleWords } from './titles.ts';

const rules = CONTENT.guilds;
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;
/** A Monday, 0:00 UTC. */
const MONDAY = Date.UTC(2027, 0, 4);

describe('ranks', () => {
  it('lets no officer put out another, and nobody the founder', () => {
    expect(mayRemove('founder', 'officer')).toBe(true);
    expect(mayRemove('founder', 'member')).toBe(true);
    expect(mayRemove('officer', 'member')).toBe(true);
    expect(mayRemove('officer', 'officer')).toBe(false);
    expect(mayRemove('officer', 'founder')).toBe(false);
    expect(mayRemove('founder', 'founder')).toBe(false);
    expect(mayRemove('member', 'member')).toBe(false);
    expect(mayDo('officer', 'crest')).toBe(false);
    expect(mayDo('member', 'invite')).toBe(false);
  });

  it('gives a guild to the one chosen, or the longest officer, or the longest member', () => {
    const founder = { id: 'f', rank: 'founder', since: 0 } as const;
    const old = { id: 'old', rank: 'member', since: 1 } as const;
    const young = { id: 'young', rank: 'member', since: 9 } as const;
    const officer = { id: 'officer', rank: 'officer', since: 5 } as const;
    expect(heirOf([founder, young, old])?.id).toBe('old');
    expect(heirOf([founder, young, old, officer])?.id).toBe('officer');
    expect(heirOf([founder, young, old, officer], 'young')?.id).toBe('young');
    expect(heirOf([founder, old], 'gone')?.id).toBe('old');
    expect(heirOf([founder])).toBeUndefined();
  });
});

describe('names, tags and crests', () => {
  it('takes one name whatever the capitals and spaces', () => {
    expect(guildNameKey('Reed Folk')).toBe(guildNameKey('reEDfolk'));
    for (const name of ['Reedfolk', 'The Tide Pools'])
      expect(guildNameFits(name, rules)).toBe(true);
    for (const name of ['Re', 'Reed  Folk', ' Reed', 'Reed-Folk', 'Reed1', 'A'.repeat(21)]) {
      expect(guildNameFits(name, rules), name).toBe(false);
    }
    for (const tag of ['RE', 'REED']) expect(guildTagFits(tag, rules)).toBe(true);
    for (const tag of ['R', 'REEDS', 'reed', 'R1']) expect(guildTagFits(tag, rules)).toBe(false);
  });

  it('reads back the crest it writes, and nothing else', () => {
    const crest = { shape: 'round', symbol: 'fish', field: 3, mark: 8 };
    expect(readCrest(crestText(crest), rules)).toEqual(crest);
    for (const text of [
      'round/fish/3/3',
      'round/fish/3/12',
      'round/skull/3/8',
      'round/fish/3/8/9',
      'round/fish/-1/8',
      '',
      7,
    ]) {
      expect(readCrest(text, rules), String(text)).toBeUndefined();
    }
  });
});

describe('the bounty', () => {
  const days = Array.from({ length: 1100 }, (_, i) => MONDAY + i * DAY);

  it('brings each fish equally often, and never within three days', () => {
    const fish = days.map((at) => bountyAt(at, rules).fish);
    for (const { id } of rules.bounty.fish) {
      const times = fish.filter((one) => one === id).length;
      expect(Math.abs(times - days.length / rules.bounty.fish.length)).toBeLessThanOrEqual(2);
    }
    fish.forEach((id, index) => {
      expect(fish.slice(index + 1, index + 1 + rules.bounty.restDays)).not.toContain(id);
    });
  });

  it('is open 360 minutes of each day, and each hour of the day once in four days', () => {
    const hours = new Set<number>();
    for (let day = 0; day < 4; day++) {
      let open = 0;
      for (let minute = 0; minute < 24 * 60; minute++) {
        const at = MONDAY + day * DAY + minute * 60_000;
        if (!bountyAt(at, rules).open) continue;
        open++;
        hours.add(Math.floor(minute / 60));
      }
      expect(open).toBe(360);
    }
    expect(hours.size).toBe(24);
  });

  it('says to the millisecond when that changes, over midnight too', () => {
    for (let at = MONDAY; at < MONDAY + 5 * DAY; at += 17 * 60_000 + 3) {
      const now = bountyAt(at, rules);
      expect(now.left).toBeGreaterThan(0);
      expect(bountyAt(at + now.left - 1, rules).open).toBe(now.open);
      // Every fourth day ends in its hour, and the next begins with its own: another fish then.
      const then = bountyAt(at + now.left, rules);
      expect(then.open !== now.open || then.fish !== now.fish).toBe(true);
      expect(then.open || now.open).toBe(true);
    }
  });

  it('counts only for its fish in its hour', () => {
    const at = MONDAY + (dayOf(MONDAY) % rules.bounty.everyHours) * HOUR;
    const bounty = bountyAt(at, rules);
    expect(bounty.open).toBe(true);
    const species = CONTENT.fish.find(({ id }) => id === bounty.fish);
    if (!species) throw new Error('no such fish');
    const plain = rules.points.fish[species.rarity] ?? 0;
    expect(fishPoints(species, rules, bounty)).toBe(plain + bounty.points);
    expect(fishPoints(species, rules, { ...bounty, open: false })).toBe(plain);
    expect(fishPoints(species, rules, { ...bounty, fish: 'another' })).toBe(plain);
  });
});

describe('weeks and goals', () => {
  it('begins a week on Monday and a month on the 1st, in UTC', () => {
    expect(weekOf(MONDAY)).toBe(weekOf(MONDAY - 1) + 1);
    expect(weekOf(MONDAY + 7 * DAY - 1)).toBe(weekOf(MONDAY));
    expect(monthOf(Date.UTC(2027, 0, 1))).toBe('2027-01');
    expect(monthOf(Date.UTC(2027, 0, 1) - 1)).toBe('2026-12');
    for (let day = 0; day < 30_000; day++) {
      const at = day * DAY + 5;
      if (monthOf(at) !== new Date(at).toISOString().slice(0, 7)) throw new Error(`Day ${day}`);
    }
  });

  it('never has the same goal two weeks in a row', () => {
    for (let week = 2900; week < 3100; week++) {
      expect(goalOf(week, rules).id).not.toBe(goalOf(week + 1, rules).id);
    }
  });

  it('is sized by those who play, and at least for three', () => {
    const goal = rules.goals.find(({ id }) => id === 'full-nets');
    if (!goal) throw new Error('no such goal');
    expect([0, 3, 10, 50].map((active) => goalTarget(goal, active, rules))).toEqual([
      180, 180, 600, 3000,
    ]);
    expect(goalPart(goal, rules)).toBe(20);
  });

  it('counts what it says', () => {
    const fish: CaughtFish = {
      fishId: 'dock-sprat',
      grams: 50,
      size: 'tiny',
      clean: true,
      value: 1,
      xp: 1,
      isNew: false,
    };
    const counts = (id: string, one: CaughtFish, rarity: 'common' | 'epic', night: boolean) => {
      const goal = rules.goals.find((entry) => entry.id === id);
      if (!goal) throw new Error(`no goal ${id}`);
      return countsFor(goal, one, rarity, night ? 'night' : 'day');
    };
    expect(counts('full-nets', fish, 'common', false)).toBe(true);
    expect(counts('good-eye', fish, 'common', false)).toBe(false);
    expect(counts('good-eye', fish, 'epic', false)).toBe(true);
    expect(counts('clean-hands', { ...fish, clean: false }, 'common', false)).toBe(false);
    expect(counts('night-lines', fish, 'common', true)).toBe(true);
    expect(counts('night-lines', fish, 'common', false)).toBe(false);
    expect(counts('odd-ones', fish, 'common', false)).toBe(false);
    expect(counts('odd-ones', { ...fish, coat: 'mossback' }, 'common', false)).toBe(true);
    expect(counts('big-and-small', fish, 'common', false)).toBe(true);
    expect(counts('big-and-small', { ...fish, size: 'normal' }, 'common', false)).toBe(false);
  });

  it('stops at the most a week', () => {
    expect(pointsKept(250, 0, rules)).toBe(250);
    expect(pointsKept(250, rules.points.aWeek - 40, rules)).toBe(40);
    expect(pointsKept(250, rules.points.aWeek, rules)).toBe(0);
  });
});

describe('what a guild opens', () => {
  it('opens more tanks with each size, and all of them with the last', () => {
    expect(nextSize(10, rules)?.places).toBe(20);
    expect(nextSize(50, rules)).toBeUndefined();
    const last = rules.sizes.at(-1)?.places ?? 0;
    expect(new Set(tanksOpen(last, rules))).toEqual(
      new Set(CONTENT.aquarium.tanks.map(({ id }) => id)),
    );
    expect(tanksOpen(10, rules)).toEqual(rules.sizes[0]?.tanks);
  });

  it('gives a finish to each place up to the fiftieth', () => {
    expect([1, 2, 3, 4, 10, 11, 50, 51].map((place) => finishOf(place, rules))).toEqual([
      'gold',
      'silver',
      'silver',
      'bronze',
      'bronze',
      'painted',
      'painted',
      undefined,
    ]);
  });

  it('gives a title for points over all months', () => {
    expect(titleWords('steady-oar', CONTENT)).toBe('Steady Oar');
    expect(titleEarned('steady-oar', CONTENT, () => 9999, { guildPoints: 9_999 })).toBe(false);
    expect(titleEarned('steady-oar', CONTENT, () => 0, { guildPoints: 10_000 })).toBe(true);
  });
});

describe('requests', () => {
  const id = '235800c9-7461-49c7-9e59-d537d6bb6520';
  it('takes what a page may send', () => {
    for (const request of [
      { type: 'look' },
      { type: 'find', words: '' },
      { type: 'ask', guildId: id },
      { type: 'answer', id, yes: false },
      { type: 'handOver', ref: null },
      { type: 'pay', coins: 100 },
      { type: 'gift', giftId: 'roe', month: '2027-01' },
      { type: 'place', tankId: 'first-light', kind: 'plant', place: 0, decorId: null },
      { type: 'doors', open: true },
    ]) {
      expect(readGuildRequest(request)).toEqual(request);
    }
    expect(
      readGuildRequest({
        type: 'found',
        name: ' Reedfolk ',
        tag: 'reed',
        crest: 'round/fish/3/8',
        words: ['relaxed'],
        joining: 'open',
        coins: 0,
      }),
    ).toEqual({
      type: 'found',
      name: 'Reedfolk',
      tag: 'REED',
      crest: 'round/fish/3/8',
      words: ['relaxed'],
      joining: 'open',
    });
  });

  it('takes nothing else', () => {
    for (const request of [
      null,
      'look',
      { type: 'pay', coins: 0 },
      { type: 'pay', coins: -5 },
      { type: 'pay', coins: 1.5 },
      { type: 'pay', coins: Number.MAX_VALUE },
      { type: 'ask', guildId: 'x' },
      { type: 'rank', ref: id, rank: 'founder' },
      { type: 'gift', giftId: 'roe', month: 'now' },
      { type: 'find', words: 'a'.repeat(41) },
      { type: 'joining', joining: 'all', words: [] },
      { type: 'say', text: '   ' },
      { type: 'drop table' },
    ]) {
      expect(readGuildRequest(request), JSON.stringify(request)).toBeUndefined();
    }
  });
});
