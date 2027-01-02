import {
  DAWDLER,
  FISH,
  LANTERN_DRIFT,
  PAST_FOLK,
  PUZZLES,
  type Puzzle,
  QUAY_SPAWN,
  QUESTS,
  type Quest,
  type QuestStep,
  type QuestTask,
  RAFTMARKET,
  RARITIES,
  REQUESTS,
  TOWNSFOLK,
  type Townsperson,
} from '@fishly/content';
import {
  type BagFish,
  newQuest,
  newRequest,
  type QuestEvent,
  type QuestRecord,
  questAfter,
  type RequestView,
} from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { QuestLog, type QuestLogOptions } from './QuestLog';

const never = (what: string): never => {
  throw new Error(`No ${what}`);
};
const questOf = (id: string): Quest => QUESTS.find((quest) => quest.id === id) ?? never(id);
const personOf = (id: string): Townsperson =>
  [...TOWNSFOLK.people, ...DAWDLER.people, ...RAFTMARKET.people, ...LANTERN_DRIFT.people].find(
    (person) => person.id === id,
  ) ?? never(id);
const puzzleOf = (id: string): Puzzle => PUZZLES.find((puzzle) => puzzle.id === id) ?? never(id);
const stepAt = (id: string, step: number): QuestStep =>
  questOf(id).steps[step] ?? never(`step ${step} of ${id}`);
const taskOf = <T extends QuestTask['by']>(id: string, step: number, by: T) => {
  const { task } = stepAt(id, step);
  if (task.by !== by) throw new Error(`Step ${step} of ${id} is not to ${by}`);
  return task as Extract<QuestTask, { by: T }>;
};

/** A quest that has been taken, at some step. */
const at = (quest: string, step = 0, change: Partial<QuestRecord> = {}): QuestRecord => ({
  ...newQuest(quest),
  step,
  ...change,
});
const finished = (quest: string): QuestRecord =>
  at(quest, questOf(quest).steps.length, { done: true });
/** What somebody who asks for fish wants now, if anything. */
const asks = (person: string, wants: readonly string[] = [], done = 0): RequestView => ({
  person,
  done,
  wants: wants.map((fishId) => ({ fish: fishId, coins: 78, xp: 34 })),
});
const fish = (fishId: string, change: Partial<BagFish> = {}): BagFish => ({
  id: `${fishId}-${change.grams ?? 100}`,
  fishId,
  grams: 100,
  size: 'normal',
  value: 5,
  favourite: false,
  ...change,
});
const fishes = (fishId: string, count: number): BagFish[] =>
  Array.from({ length: count }, (_, i) => fish(fishId, { grams: 100 + i }));

const MINUTE = 60_000;
/** The room's clock as each test begins. */
const NOON = Date.UTC(2026, 11, 22, 12);
/** Where players arrive on Lanternquay. */
const QUAY = { x: QUAY_SPAWN.x, z: QUAY_SPAWN.z };

/**
 * A log over the real game data, with the bag, the player and both clocks in
 * the test's hands. `kept` is the quest this browser says was followed on the
 * last visit.
 */
function page(kept: string | null = null, changes: Partial<QuestLogOptions> = {}) {
  const bag: BagFish[] = [];
  const player = { level: 1, visited: ['lanternquay'] };
  const clock = { room: NOON, here: NOON };
  const written: (string | null)[] = [];
  const log = new QuestLog({
    quests: QUESTS,
    puzzles: PUZZLES,
    requests: REQUESTS,
    people: [
      ...TOWNSFOLK.people,
      ...DAWDLER.people,
      ...RAFTMARKET.people,
      ...LANTERN_DRIFT.people,
      ...PAST_FOLK,
    ],
    carried: () => bag,
    standing: () => player,
    kept: { read: () => kept, write: (quest) => written.push(quest) },
    now: () => clock.here,
    oldest: () => ({ x: 630, z: 860, reach: 11 }),
    stormSpot: () => ({ x: 1000, z: 350, reach: 2 }),
    ...changes,
  });
  const tell = (quests: QuestRecord[], requests: RequestView[] = []) =>
    log.set({ type: 'quests', quests, requests, places: [], now: clock.room });
  return { log, bag, player, clock, written, tell };
}

describe('what the room has said of quests', () => {
  it('is nothing at first, and then nothing is offered', () => {
    const { log, bag, tell } = page('supper-for-six');
    bag.push(...fishes('dock-sprat', 6));
    expect(log.ready).toBe(false);
    expect(log.followed).toBeUndefined();
    expect(log.goal()).toBeUndefined();
    expect(log.target(QUAY)).toBeUndefined();
    expect([...log.underWay(), ...log.done(), ...log.offers(), ...log.things()]).toEqual([]);
    for (const { id } of TOWNSFOLK.people) {
      expect(log.matters(id)).toEqual([]);
      expect(log.mark(id)).toBeUndefined();
      expect(log.request(id)).toBeUndefined();
    }
    tell([]);
    expect(log.ready).toBe(true);
    expect(log.offers()).not.toEqual([]);
  });

  it('is listed with the followed quest first, and the rest as they were taken', () => {
    const { log, tell } = page('a-good-axe');
    tell([
      at('the-shy-pond', 1),
      finished('three-cuttings'),
      at('what-the-tide-took'),
      at('a-good-axe'),
      finished('supper-for-six'),
    ]);
    const listed = () => log.underWay().map(({ quest, followed }) => [quest.id, followed]);
    expect(listed()).toEqual([
      ['a-good-axe', true],
      ['the-shy-pond', false],
      ['what-the-tide-took', false],
    ]);
    expect(log.underWay()[1]).toEqual({
      quest: questOf('the-shy-pond'),
      record: at('the-shy-pond', 1),
      parts: [],
      step: stepAt('the-shy-pond', 1),
      goal: stepAt('the-shy-pond', 1).goal,
      followed: false,
      mayGiveUp: true,
    });
    log.follow(undefined);
    expect(listed().map(([id]) => id)).toEqual([
      'the-shy-pond',
      'what-the-tide-took',
      'a-good-axe',
    ]);
    // Those done are in the order of the game data, however they were done.
    expect(log.done()).toEqual([questOf('supper-for-six'), questOf('three-cuttings')]);
  });

  it('offers what the player may take now, and never twice', () => {
    const { log, player, tell } = page();
    tell([]);
    const offered = () => log.offers().map(({ id }) => id);
    expect(offered()).toEqual(
      // The letter in the first bottle is nobody's to offer: it begins where it lies.
      QUESTS.filter(({ needs, exams, starts }) => !needs && !exams && !starts).map(({ id }) => id),
    );
    player.level = questOf('the-old-watchers').needs?.level ?? 0;
    expect(offered()).toContain('the-old-watchers');
    tell([at('supper-for-six'), finished('the-old-watchers')]);
    expect(offered()).not.toContain('supper-for-six');
    expect(offered()).not.toContain('the-old-watchers');
  });

  it('shows what waits for a level alone, of people the player has met', () => {
    const { log, player, tell } = page();
    const quest = questOf('a-light-that-answers');
    const level = quest.needs?.level ?? 0;
    player.visited.push('coral-steps');
    const closed = () => log.closed().find((one) => one.quest === quest)?.level;
    expect(log.closed()).toEqual([]);
    player.level = level - 1;
    tell([]);
    expect(closed()).toBeUndefined();
    log.greeted(quest.giver);
    expect(closed()).toBe(level);
    expect(log.closed().every((one) => one.level > player.level)).toBe(true);
    // One that is under way goes on, whatever level it asks for now.
    tell([at(quest.id)]);
    log.greeted(quest.giver);
    expect(closed()).toBeUndefined();
    expect(log.underWay().map((one) => one.quest)).toEqual([quest]);
    tell([]);
    log.greeted(quest.giver);
    player.level = level;
    expect(closed()).toBeUndefined();
    expect(log.offers()).toContain(quest);
  });

  it('has everybody name the level, once, in their own words or in those of the many', () => {
    const { log, player, tell } = page();
    player.level = 1;
    tell([]);
    for (const { id } of TOWNSFOLK.people) log.greeted(id);
    for (const { quest } of log.closed()) {
      const said = log.soon(quest.giver);
      const levels = log.closed().filter((one) => one.quest.giver === quest.giver);
      const next = Math.min(...levels.map((one) => one.level));
      expect([quest.id, said.filter((line) => line.includes(` ${next}`)).length]).toEqual([
        quest.id,
        1,
      ]);
    }
  });

  it('offers an exam to whoever has the rod, and a passed trial again for nothing', () => {
    const { log, player, tell } = page();
    Object.assign(player, { rods: ['driftwood-rod'] });
    tell([]);
    expect(log.offers().flatMap(({ exams }) => exams ?? [])).toEqual(['driftwood-rod']);
    tell([at('exam-driftwood', 1)]);
    expect(log.passedWith('pip')).toEqual([]);
    tell([finished('exam-driftwood')]);
    expect(log.passedWith('pip').map(({ quest }) => quest.id)).toEqual(['exam-driftwood']);
    expect(log.passedWith('bascombe')).toEqual([]);
  });

  it('offers a quest that waits for a landing once the place is on the chart', () => {
    const later = QUESTS.filter(
      ({ needs }) => needs?.visited === 'coral-steps' && needs.quests === undefined,
    );
    const { log, player, tell } = page();
    player.level = Math.max(...later.map(({ needs }) => needs?.level ?? 1));
    tell([]);
    const offered = () => log.offers().filter((quest) => later.includes(quest));
    expect(offered()).toEqual([]);
    expect(log.mark('odalys')).toBeUndefined();
    player.visited.push('coral-steps');
    expect(offered()).toEqual(later);
    expect(log.mark('odalys')).toBe('offer');
  });

  it('passes over what is not in the game data', () => {
    const { log, tell } = page();
    tell([]);
    const over = at('the-last-herring', 2, { done: true });
    tell([at('the-lost-herring'), over], [asks('nobody', [], 3)]);
    log.setPuzzle({ puzzle: 'the-herring-wheel', state: [1], lit: [0] });
    expect(log.underWay()).toEqual([]);
    expect(log.done()).toEqual([]);
    expect(log.followed).toBeUndefined();
    expect(log.things()).toEqual([]);
    expect(log.request('nobody')).toBeUndefined();
    expect(log.pieces().some(({ lit }) => lit)).toBe(false);
    // Nor does it stand in the way of one that is.
    tell([over, at('a-good-axe'), at('the-lost-herring')]);
    expect(log.followed).toBe('a-good-axe');
  });

  it('tells what there is to say to somebody, the most pressing first', () => {
    const { log, tell } = page();
    const about = (person: string) => log.matters(person).map((matter) => matter.about);
    tell([]);
    expect(about('nell')).toEqual(['offer']);
    tell([at('what-the-tide-took')]);
    expect(about('nell')).toEqual(['waiting']);
    tell([at('what-the-tide-took', 1), at('a-parcel-for-tamsin')]);
    expect(about('nell')).toEqual(['tell']);
    expect([about('hattie'), about('tamsin')]).toEqual([['waiting'], ['tell']]);
    tell([finished('what-the-tide-took')]);
    expect(about('nell')).toEqual([]);
  });
});

describe('what a new list says has just happened', () => {
  /** The news of a list, by the ids of the quests and the keys of the things. */
  const newsOf = (news: ReturnType<QuestLog['set']>) => ({
    taken: news.taken.map(({ id }) => id),
    seen: news.seen.map(({ key }) => key),
    ...(news.ends.length > 0 && { ends: news.ends }),
  });
  const nothing = { taken: [], seen: [] };

  it('is nothing on the first list, nor when the room says the same again', () => {
    const { tell } = page();
    const list = [at('what-the-tide-took', 0, { found: ['west'] }), finished('three-cuttings')];
    expect(newsOf(tell(list))).toEqual(nothing);
    expect(newsOf(tell(list))).toEqual(nothing);
  });

  it('is a quest taken, and each thing seen to', () => {
    const { tell } = page();
    tell([at('a-good-axe')]);
    expect(newsOf(tell([at('a-good-axe'), at('what-the-tide-took')]))).toEqual({
      taken: ['what-the-tide-took'],
      seen: [],
    });
    const floats = (found: string[]) =>
      tell([at('a-good-axe'), at('what-the-tide-took', 0, { found })]);
    expect(newsOf(floats(['west']))).toEqual({ taken: [], seen: ['what-the-tide-took/west'] });
    // Two at once, as after a connection that was lost for a moment.
    expect(newsOf(floats(['west', 'nets', 'east'])).seen).toEqual([
      'what-the-tide-took/nets',
      'what-the-tide-took/east',
    ]);
  });

  it('is the last thing of a step too, with the spot it was at', () => {
    const { tell } = page();
    tell([at('a-good-axe')]);
    const { taken, seen } = tell([at('a-good-axe', 1)]);
    const { spots } = taskOf('a-good-axe', 0, 'find');
    expect(seen.map(({ spot }) => spot)).toEqual(spots);
    expect(taken).toEqual([]);
    // What is planted stays, but it is seen to all the same.
    const beds = page();
    beds.tell([at('three-cuttings', 0, { found: ['near', 'far'] })]);
    expect(newsOf(beds.tell([at('three-cuttings', 1)])).seen).toEqual(['three-cuttings/middle']);
  });

  it('is nothing when a quest is given up, and it may be taken again as new', () => {
    const { log, tell } = page('what-the-tide-took');
    tell([at('what-the-tide-took', 0, { found: ['west'] }), at('a-good-axe')]);
    expect(log.underWay().map(({ mayGiveUp }) => mayGiveUp)).toEqual([true, true]);
    expect(newsOf(tell([at('a-good-axe')]))).toEqual(nothing);
    // What is left is followed in its place, and Nell has it to offer again.
    expect(log.followed).toBe('a-good-axe');
    expect(log.mark('nell')).toBe('offer');
    expect(newsOf(tell([at('a-good-axe'), at('what-the-tide-took')])).taken).toEqual([
      'what-the-tide-took',
    ]);
  });

  it('is nothing when a step or a quest ends in any other way', () => {
    const { tell } = page();
    tell([at('what-the-tide-took', 1), at('the-shy-pond'), at('clean-hands')]);
    const next = [
      finished('what-the-tide-took'),
      at('the-shy-pond', 1),
      at('clean-hands', 0, { count: 2 }),
    ];
    expect(newsOf(tell(next))).toEqual(nothing);
  });
});

describe('the quest that is followed', () => {
  it('is the one this browser kept, and none if the player chose none', () => {
    const taken = [at('supper-for-six'), at('the-shy-pond')];
    const kept = page('the-shy-pond');
    kept.tell(taken);
    expect(kept.log.followed).toBe('the-shy-pond');
    const { log, tell, written } = page('');
    tell(taken);
    expect(log.followed).toBeUndefined();
    expect(log.underWay().some(({ followed }) => followed)).toBe(false);
    expect([...written, ...kept.written]).toEqual([]);
  });

  it('is a quest just taken, and is kept for the next visit', () => {
    const { log, tell, written } = page('the-shy-pond');
    tell([at('the-shy-pond')]);
    tell([at('the-shy-pond'), at('a-good-axe')]);
    expect(log.followed).toBe('a-good-axe');
    expect(written).toEqual(['a-good-axe']);
    // Told the same again, as the room does, nothing changes.
    tell([at('the-shy-pond'), at('a-good-axe')]);
    expect(written).toEqual(['a-good-axe']);
  });

  it('is the last taken, when several come at once or the one before it ends', () => {
    const { log, tell } = page();
    tell([]);
    tell([at('the-shy-pond'), at('a-good-axe'), finished('three-cuttings')]);
    expect(log.followed).toBe('a-good-axe');
    tell([at('the-shy-pond'), finished('a-good-axe'), at('supper-for-six')]);
    expect(log.followed).toBe('supper-for-six');
  });

  it('stays as its steps go by, and moves on to the next under way when it is done', () => {
    const { log, tell, written } = page('a-good-axe');
    const others = [at('what-the-tide-took'), at('the-shy-pond')];
    tell([...others, at('a-good-axe')]);
    tell([...others, at('a-good-axe', 1)]);
    expect(log.followed).toBe('a-good-axe');
    tell([...others, finished('a-good-axe')]);
    expect(log.followed).toBe('what-the-tide-took');
    // One that is not followed may be done without a word.
    tell([others[0] ?? never('quest'), finished('the-shy-pond'), finished('a-good-axe')]);
    expect(log.followed).toBe('what-the-tide-took');
    tell([finished('what-the-tide-took'), finished('the-shy-pond'), finished('a-good-axe')]);
    expect(log.followed).toBeUndefined();
    expect(log.goal()).toBeUndefined();
    expect(written).toEqual(['what-the-tide-took', null]);
  });

  it.each([
    ['has kept none, as on a second device', null],
    ['has kept one gone from the game', 'the-lost-herring'],
    ['has kept one done on another device', 'three-cuttings'],
    ['has kept one that somebody else follows', 'the-shy-pond'],
  ])('is the first under way when this browser %s', (_, kept) => {
    const { log, tell, written } = page(kept);
    tell([finished('three-cuttings'), at('supper-for-six'), at('a-good-axe')]);
    expect(log.followed).toBe('supper-for-six');
    const alone = page(kept);
    alone.tell([finished('three-cuttings')]);
    expect(alone.log.followed).toBeUndefined();
    // It may be another player's choice, so it is left as it was.
    expect([...written, ...alone.written]).toEqual([]);
  });

  it('is left alone once the player follows none, until they take another', () => {
    const { log, tell, written } = page('a-good-axe');
    tell([at('a-good-axe'), at('supper-for-six')]);
    log.follow(undefined);
    expect(log.followed).toBeUndefined();
    tell([at('a-good-axe', 1), at('supper-for-six')]);
    tell([finished('a-good-axe'), at('supper-for-six')]);
    expect(log.followed).toBeUndefined();
    tell([finished('a-good-axe'), at('supper-for-six'), at('the-shy-pond')]);
    expect(log.followed).toBe('the-shy-pond');
    expect(written).toEqual(['', 'the-shy-pond']);
  });

  it('can only be one that is under way', () => {
    const { log, tell, written } = page('a-good-axe');
    log.follow('a-good-axe');
    expect(log.followed).toBeUndefined();
    tell([at('a-good-axe'), at('the-shy-pond'), finished('three-cuttings')]);
    for (const quest of ['three-cuttings', 'supper-for-six', 'the-lost-herring']) {
      log.follow(quest);
      expect(log.followed, quest).toBe('a-good-axe');
    }
    log.follow('a-good-axe');
    expect(written).toEqual([]);
    log.follow('the-shy-pond');
    expect(log.followed).toBe('the-shy-pond');
    expect(written).toEqual(['the-shy-pond']);
  });
});

describe('the goal line', () => {
  /** The goal of a quest at a step, as the page would show it. */
  const goalAt = (record: QuestRecord, bag: BagFish[] = []): string | undefined => {
    const one = page(record.quest);
    one.bag.push(...bag);
    one.tell([record]);
    expect(one.log.underWay()[0]?.goal).toBe(one.log.goal());
    return one.log.goal();
  };

  it('is that of the followed quest, whatever else is under way', () => {
    const { log, tell } = page('the-shy-pond');
    tell([at('a-good-axe'), at('the-shy-pond')]);
    expect(log.goal()).toBe(stepAt('the-shy-pond', 0).goal);
    log.follow('a-good-axe');
    expect(log.goal()).toBe(stepAt('a-good-axe', 0).goal);
    log.follow(undefined);
    expect(log.goal()).toBeUndefined();
  });

  it('counts things found and fish landed', () => {
    const floats = stepAt('what-the-tide-took', 0).goal;
    expect(goalAt(at('what-the-tide-took'))).toBe(`${floats} 0/5`);
    expect(goalAt(at('what-the-tide-took', 0, { found: ['west', 'east'] }))).toBe(`${floats} 2/5`);
    const clean = stepAt('clean-hands', 0).goal;
    expect(goalAt(at('clean-hands', 0, { count: 3 }))).toBe(`${clean} 3/5`);
  });

  it('counts only fish that may be handed over, and no more than are wanted', () => {
    const supper = stepAt('supper-for-six', 0).goal;
    const keepsakes = [
      fish('dock-sprat', { favourite: true }),
      fish('dock-sprat', { shiny: true }),
      fish('dock-sprat', { coat: 'mossback' }),
      fish('kelp-wrasse'),
    ];
    expect(goalAt(at('supper-for-six'), keepsakes)).toBe(`${supper} 0/6`);
    const more = (count: number) => [...keepsakes, ...fishes('dock-sprat', count)];
    expect(goalAt(at('supper-for-six'), more(2))).toBe(`${supper} 2/6`);
    expect(goalAt(at('supper-for-six'), more(9))).toBe(`${supper} 6/6`);
  });

  it('has no count where there is only one thing to do', () => {
    for (const [quest, step] of [
      ['what-the-tide-took', 1],
      ['the-shy-pond', 0],
      ['a-good-axe', 0],
      ['the-curators-eye', 0],
      ['out-of-blue', 0],
      ['the-old-watchers', 0],
    ] as const) {
      expect(goalAt(at(quest, step)), quest).toBe(stepAt(quest, step).goal);
    }
  });
});

describe('where the followed quest leads', () => {
  /** Where a quest leads from a spot, once it has come so far. */
  const leads = (record: QuestRecord, from = QUAY, bag: BagFish[] = []) => {
    const one = page(record.quest);
    one.bag.push(...bag);
    one.tell([record]);
    return one.log.target(from);
  };
  const there = (id: string) => {
    const { x, z, reach } = personOf(id);
    return { x, z, reach, person: id };
  };

  it('is the person to talk to', () => {
    expect(leads(at('what-the-tide-took', 1))).toEqual(there('nell'));
    expect(leads(at('a-parcel-for-tamsin'))).toEqual(there('tamsin'));
  });

  it('is whoever wants fish only once every one of them is in the bag', () => {
    const supper = at('supper-for-six');
    expect(leads(supper)).toBeUndefined();
    expect(leads(supper, QUAY, fishes('dock-sprat', 5))).toBeUndefined();
    const favourite = fish('dock-sprat', { favourite: true });
    expect(leads(supper, QUAY, [...fishes('dock-sprat', 5), favourite])).toBeUndefined();
    expect(leads(supper, QUAY, fishes('dock-sprat', 6))).toEqual(there('petra'));
  });

  it('is nowhere for fish that may bite anywhere', () => {
    expect(leads(at('clean-hands'))).toBeUndefined();
    expect(leads(at('the-curators-eye'))).toBeUndefined();
    expect(leads(at('clean-hands', 1))).toEqual(there('bascombe'));
  });

  it('is the nearest spot still open', () => {
    const { spots, reach } = taskOf('what-the-tide-took', 0, 'find');
    const spot = (id: string) => {
      const { x, z } = spots.find((one) => one.id === id) ?? never(id);
      return { x, z, reach };
    };
    const nell = personOf('nell');
    expect(leads(at('what-the-tide-took'), nell)).toEqual(spot('nets'));
    expect(leads(at('what-the-tide-took', 0, { found: ['nets'] }), nell)).toEqual(spot('anchor'));
    expect(leads(at('what-the-tide-took', 0, { found: ['nets'] }), { x: 30, z: -46 })).toEqual(
      spot('east'),
    );
  });

  it('is the place to stand, at any hour', () => {
    const { x, z, reach } = taskOf('the-shy-pond', 0, 'visit');
    expect(leads(at('the-shy-pond'))).toEqual({ x, z, reach });
  });

  it('is not said for a step whose place is for the player to work out', () => {
    for (const [quest, step] of [
      ['a-good-axe', 0],
      ['the-other-foot', 0],
      ['the-old-watchers', 0],
      ['the-jugs-song', 1],
    ] as const) {
      expect(stepAt(quest, step).hidden, quest).toBe(true);
      expect(leads(at(quest, step)), quest).toBeUndefined();
    }
  });

  it('is the nearest piece of a puzzle not lit yet, where a puzzle is not a secret', () => {
    const open = QUESTS.map((quest) => ({
      ...quest,
      steps: quest.steps.map((step) => ({ ...step, hidden: undefined })),
    }));
    const { log, tell } = page('the-old-watchers', { quests: open });
    const { pieces, reach } = puzzleOf('old-watchers');
    const owl = (id: string) => {
      const { x, z } = pieces.find((piece) => piece.id === id) ?? never(id);
      return { x, z, reach };
    };
    const market = pieces.findIndex(({ id }) => id === 'market');
    const petra = personOf('petra');
    tell([at('the-old-watchers')]);
    expect(log.target(petra)).toEqual(owl('market'));
    const state = pieces.map(({ turn = 0 }) => turn);
    log.setPuzzle({ puzzle: 'old-watchers', state, lit: [market] });
    expect(log.target(petra)).not.toEqual(owl('market'));
    expect(log.target(owl('beach'))).toEqual(owl('beach'));
    log.setPuzzle({ puzzle: 'old-watchers', state, lit: pieces.map((_, i) => i) });
    expect(log.target(petra)).toBeUndefined();
  });

  it('is nowhere when no quest is followed', () => {
    const { log, tell } = page('');
    tell([at('what-the-tide-took', 1)]);
    expect(log.target(QUAY)).toBeUndefined();
    log.follow('what-the-tide-took');
    expect(log.target(QUAY)).toEqual(there('nell'));
  });

  it('is somewhere for every other step there is', () => {
    const fromTheCaldera =
      FISH.find((one) => one.area === 'emberjaw-caldera' && one.rarity === 'rare')?.id ?? '';
    /** The very kind that is asked for, or one from the page that is. */
    const asked = ({ fish: kind, area }: { fish?: string; area?: string }) =>
      FISH.filter((one) => one.id === kind || one.area === area)
        .slice(0, 1)
        .map((one) => fish(one.id));
    for (const { id, steps } of QUESTS) {
      steps.forEach(({ hidden, task }, step) => {
        const bag =
          task.by === 'bring'
            ? fishes(task.fish, task.count)
            : task.by === 'show' ||
                (task.by === 'gather' && task.parts.some((part) => part.task.by === 'show'))
              ? [
                  fish('dock-sprat', { coat: 'mossback' }),
                  fish(fromTheCaldera),
                  ...(task.by === 'show' ? asked(task.wants) : []),
                ]
              : [];
        // Where the round of the crown begins, the page that shows it says.
        if (task.by === 'sail' && task.course) return;
        // Fish are wherever they bite, for a hook or for the bird, days go by everywhere, and a hunt comes anywhere.
        const anywhere = (one: { by: string }) =>
          ['catch', 'dive', 'wait', 'shelter'].includes(one.by);
        const isSaid =
          !hidden &&
          !(task.by === 'gather' ? task.parts.every((p) => anywhere(p.task)) : anywhere(task));
        expect(leads(at(id, step), QUAY, bag) !== undefined, `${id}, step ${step}`).toBe(isSaid);
      });
    }
  });
});

describe('what is there only while the spirit bell rings', () => {
  const ROPE = { x: -299.6, z: -224.1, reach: 2 };
  const ringing = (since: number | undefined, record: QuestRecord) => {
    const one = page(record.quest, { bell: { since: () => since, rope: ROPE } });
    const news = one.tell([record]);
    return { ...one, news };
  };

  it('says when a thing that comes a little after the stroke has come', () => {
    const quest = 'the-one-who-is-not-there';
    const { bell = never('bell') } = taskOf(quest, 3, 'find');
    let since: number | undefined;
    const { log, tell } = page(quest, { bell: { since: () => since, rope: ROPE } });
    tell([at(quest, 3)]);
    for (const [now, waits] of [
      [undefined, true],
      [0, true],
      [bell, false],
    ] as const) {
      since = now;
      expect(log.waitsForBell()).toBe(waits);
      expect(log.things().some(({ open }) => open)).toBe(!waits);
    }
    tell([at(quest, 4)]);
    since = undefined;
    expect(log.waitsForBell()).toBe(false);
  });

  it('leads to the bell first, and then to the place', () => {
    const card = at('the-second-bell', 1);
    expect(ringing(undefined, card).log.target(QUAY)).toEqual(ROPE);
    expect(ringing(5, card).log.target(QUAY)).toMatchObject({ reach: 1.2 });
  });

  it('is in the world only while it rings', () => {
    const card = at('the-second-bell', 1);
    expect(ringing(undefined, card).log.things()).toEqual([]);
    expect(ringing(5, card).log.things()).toMatchObject([{ model: 'supper-card', open: true }]);
  });

  it('gives what was written there to read once it is seen to', () => {
    const { tell } = ringing(5, at('the-second-bell', 1));
    const { read } = tell([at('the-second-bell', 2)]);
    expect(read?.title).toBe('The Second Bell');
    expect(read?.lines).toHaveLength(1);
  });

  it('leads round the sunk lamps by those nobody has turned, as none shows that it is right', () => {
    const { log } = ringing(undefined, at('the-second-bell', 4));
    const lamps = PUZZLES.find(({ id }) => id === 'five-sunk-lamps')?.pieces ?? [];
    const [first] = lamps;
    if (!first) throw new Error('no lamps');
    expect(log.target(first)).toMatchObject({ x: first.x, z: first.z });
    const state = lamps.map(({ turn = 0 }, i) => (i === 0 ? turn + 1 : turn));
    log.setPuzzle({ puzzle: 'five-sunk-lamps', state, lit: [] });
    expect(log.target(first)).not.toMatchObject({ x: first.x, z: first.z });
  });

  it('leaves the sole at the stall for good', () => {
    const { log } = ringing(undefined, { ...at('a-new-doormat', 1), done: true });
    expect(log.things()).toMatchObject([{ model: 'doormat', variant: 1, open: false }]);
  });
});

describe('the signs over heads', () => {
  it('show a quest to offer, and then who waits to be told', () => {
    const { log, tell } = page();
    tell([]);
    expect(log.mark('nell')).toBe('offer');
    // A quest for a higher level is not on offer yet, and Corin has none.
    expect(log.mark('morwen')).toBeUndefined();
    expect(log.mark('corin')).toBeUndefined();
    tell([at('what-the-tide-took')]);
    expect(log.mark('nell')).toBeUndefined();
    tell([at('what-the-tide-took', 1)]);
    expect(log.mark('nell')).toBe('tell');
    tell([finished('what-the-tide-took')]);
    expect(log.mark('nell')).toBeUndefined();
    // The end of an errand may be somebody other than who asked, and followed or not.
    tell([at('a-parcel-for-tamsin'), at('a-good-axe')]);
    expect(log.followed).toBe('a-good-axe');
    expect([log.mark('hattie'), log.mark('tamsin')]).toEqual([undefined, 'tell']);
  });

  it('show who waits for fish only once they can all be handed over', () => {
    const { log, bag, tell } = page();
    tell([at('supper-for-six')]);
    bag.push(...fishes('dock-sprat', 5), fish('dock-sprat', { blessed: true }));
    expect(log.mark('petra')).toBeUndefined();
    bag.push(fish('dock-sprat', { grams: 30 }));
    expect(log.mark('petra')).toBe('tell');
  });

  it('show somebody who asked for a fish in the bag that can be given up', () => {
    const { log, bag, tell } = page();
    const petra = asks('petra', ['pebble-perch', 'kelp-wrasse']);
    tell([finished('supper-for-six')], [petra, asks('tamsin')]);
    expect(log.mark('petra')).toBeUndefined();
    bag.push(fish('kelp-wrasse', { favourite: true }), fish('kelp-wrasse', { shiny: true }));
    bag.push(fish('dock-sprat'));
    // One from before they asked is not what they want.
    bag.push(fish('kelp-wrasse', { grams: 400 }));
    expect(log.mark('petra')).toBeUndefined();
    bag.push(fish('kelp-wrasse', { grams: 900, fresh: true }));
    expect(log.toBring('kelp-wrasse')?.grams).toBe(900);
    expect(log.mark('petra')).toBe('wanted');
    expect(log.mark('tamsin')).toBeUndefined();
  });

  it('show the most pressing of several', () => {
    // Petra has a second favour to ask here, as nobody has two in the game yet.
    const second: Quest = { ...questOf('the-shy-pond'), id: 'second-helpings', giver: 'petra' };
    const { log, bag, tell } = page(null, { quests: [...QUESTS, second] });
    const wanted = [asks('petra', ['kelp-wrasse'])];
    bag.push(...fishes('dock-sprat', 6), fish('kelp-wrasse', { fresh: true }));
    tell([], wanted);
    expect(log.mark('petra')).toBe('offer');
    tell([at('supper-for-six')], wanted);
    expect(log.mark('petra')).toBe('tell');
    bag.length = 0;
    bag.push(fish('kelp-wrasse', { fresh: true }));
    expect(log.mark('petra')).toBe('offer');
    tell([at('supper-for-six'), at(second.id)], wanted);
    expect(log.mark('petra')).toBe('wanted');
  });
});

describe('fish that people ask for', () => {
  it('are told as the room has them, by those who ask', () => {
    const { log, tell } = page();
    const petra = asks('petra', ['kelp-wrasse', 'dock-sprat'], 4);
    tell([], [petra, asks('tamsin')]);
    expect(log.request('petra')).toEqual(petra);
    expect(log.request('tamsin')?.wants).toEqual([]);
    expect(log.request('nell')).toBeUndefined();
  });

  it('are given up the lightest first, but no favourite or special one', () => {
    const { log, bag } = page();
    bag.push(
      fish('dock-sprat', { grams: 300 }),
      fish('dock-sprat', { grams: 10, favourite: true }),
      fish('dock-sprat', { grams: 11, blessed: true }),
      fish('dock-sprat', { grams: 200 }),
      fish('kelp-wrasse', { grams: 1 }),
    );
    expect(log.toGive('dock-sprat').map(({ grams }) => grams)).toEqual([200, 300]);
    expect(bag).toHaveLength(5);
  });
});

describe('what there is to see where a quest sends people', () => {
  const night = { time: 'night', weather: 'clear' } as const;

  it('is small lights over the pond by night, from the taking of the quest until Pip hears of them', () => {
    const { log, tell } = page();
    const { sight } = taskOf('the-shy-pond', 0, 'visit');
    expect(sight?.kind).toBe('lights');
    expect(log.lights(night)).toEqual([]);
    tell([]);
    expect(log.lights(night)).toEqual([]);
    tell([at('a-good-axe'), at('the-shy-pond')]);
    expect(log.lights(night)).toEqual([sight]);
    expect(log.lights({ ...night, time: 'dusk' })).toEqual([]);
    tell([at('a-good-axe'), at('the-shy-pond', 1)]);
    expect(log.lights(night)).toEqual([sight]);
    tell([at('a-good-axe'), finished('the-shy-pond')]);
    expect(log.lights(night)).toEqual([]);
  });

  it('is nothing of a step still to come', () => {
    const pond = questOf('the-shy-pond');
    const talkFirst: Quest = { ...pond, steps: [...pond.steps].reverse() };
    const { log, tell } = page(null, { quests: [talkFirst] });
    tell([at(pond.id)]);
    expect(log.lights(night)).toEqual([]);
    tell([at(pond.id, 1)]);
    expect(log.lights(night)).toHaveLength(1);
  });

  it('is a burst at the lamp as the step there ends, once and not on joining', () => {
    const { sight } = taskOf('the-old-watchers', 1, 'visit');
    expect(sight?.kind).toBe('flare');
    const { log, tell } = page();
    expect(tell([at('the-old-watchers', 1)]).ends).toEqual([]);
    expect(tell([at('the-old-watchers', 1)]).ends).toEqual([]);
    expect(log.lights(night)).toEqual([]);
    expect(tell([at('the-old-watchers', 2)]).ends).toEqual([sight]);
    expect(tell([at('the-old-watchers', 2)]).ends).toEqual([]);
    expect(tell([finished('the-old-watchers')]).ends).toEqual([]);
    // On a page opened since, it is long over.
    expect(page().tell([at('the-old-watchers', 2)]).ends).toEqual([]);
  });
});

describe('what quests put in the world', () => {
  const standing = (log: QuestLog) =>
    log.things().map(({ spot, model, open }) => [spot.id, model, open]);

  it('stands there from the taking of a quest until it is seen to', () => {
    const { log, tell } = page();
    tell([]);
    expect(log.things()).toEqual([]);
    tell([at('what-the-tide-took')]);
    const { spots, reach, label, model } = taskOf('what-the-tide-took', 0, 'find');
    const all = log.things();
    expect(all).toEqual(
      spots.map((spot) => ({
        key: `what-the-tide-took/${spot.id}`,
        quest: 'what-the-tide-took',
        spot,
        reach,
        label,
        model,
        open: true,
      })),
    );
    tell([at('what-the-tide-took', 0, { found: ['anchor', 'east'] })]);
    // Picked up, a float is gone; the others are the same as they were.
    expect(log.things()).toEqual(all.filter(({ spot }) => !['anchor', 'east'].includes(spot.id)));
    tell([at('what-the-tide-took', 1)]);
    expect(log.things()).toEqual([]);
  });

  it('leaves behind what was planted, for good', () => {
    const { log, tell } = page();
    const bed = 'coral-bed';
    const cutting = 'coral-cutting';
    tell([at('three-cuttings', 0, { found: ['middle'] })]);
    expect(standing(log)).toEqual([
      ['near', bed, true],
      ['middle', cutting, false],
      ['far', bed, true],
    ]);
    const planted = [
      ['near', cutting, false],
      ['middle', cutting, false],
      ['far', cutting, false],
    ];
    tell([at('three-cuttings', 1)]);
    expect(standing(log)).toEqual(planted);
    tell([finished('three-cuttings')]);
    expect(standing(log)).toEqual(planted);
    // Finished stays finished, though the quest may have had fewer steps in those days.
    tell([at('three-cuttings', 0, { done: true })]);
    expect(standing(log)).toEqual(planted);
  });

  it('may be only the ground, with nothing standing on it', () => {
    const { log, tell } = page();
    tell([at('the-jugs-song', 0, { found: ['west'] })]);
    expect(standing(log)).toEqual([
      ['west', 'tied-ribbon', false],
      ['east', undefined, true],
      ['top', undefined, true],
    ]);
    // A footprint is part of its island, before and after it is measured.
    tell([at('the-other-foot')]);
    expect(standing(log)).toEqual([['foot', undefined, true]]);
    tell([at('the-other-foot', 1)]);
    expect(standing(log)).toEqual([]);
  });

  it('does not give away a step to come', () => {
    const song = questOf('the-jugs-song');
    const [ribbons, bowls, last] = song.steps;
    if (!ribbons || !bowls || !last) throw new Error('The song is shorter than it was');
    const { log, tell } = page(null, { quests: [{ ...song, steps: [bowls, ribbons, last] }] });
    tell([at(song.id)]);
    expect(log.things()).toEqual([]);
    tell([at(song.id, 1)]);
    expect(log.things()).toHaveLength(3);
  });

  it('is there for a hidden step too, to be found by looking', () => {
    const { log, tell } = page();
    tell([at('a-good-axe')]);
    expect(standing(log)).toEqual([['axe', 'lost-axe', true]]);
  });

  it('has a key of its own for each thing, over every quest at once', () => {
    const { log, tell } = page();
    for (const records of [QUESTS.map(({ id }) => at(id)), QUESTS.map(({ id }) => finished(id))]) {
      tell(records);
      const keys = log.things().map(({ key }) => key);
      expect(keys.length).toBeGreaterThan(0);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
});

// How the owls face here is made up: the page never learns what is right, only what is lit.
describe('the pieces of the puzzles', () => {
  const owls = puzzleOf('old-watchers');
  const bowls = puzzleOf('jugs-song');
  const pieces = (log: QuestLog, puzzle: Puzzle) =>
    log.pieces().filter((piece) => piece.puzzle === puzzle);

  it('all stand there before anybody has said a word, as nobody has touched them', () => {
    const { log } = page();
    expect(log.pieces()).toEqual(
      PUZZLES.flatMap((puzzle) =>
        puzzle.pieces.map((spot, index) => ({
          puzzle,
          index,
          spot,
          facing: spot.turn ?? 0,
          lit: false,
          open: false,
        })),
      ),
    );
  });

  it('can be touched only while the player is asked to solve them', () => {
    const { log, tell } = page();
    const open = (puzzle: Puzzle) => pieces(log, puzzle).map((piece) => piece.open);
    const all = (puzzle: Puzzle, value: boolean) => puzzle.pieces.map(() => value);
    tell([]);
    expect(open(owls)).toEqual(all(owls, false));
    tell([at('the-old-watchers'), at('the-jugs-song')]);
    expect(open(owls)).toEqual(all(owls, true));
    // The song is only asked for once the ribbons are tied.
    expect(open(bowls)).toEqual(all(bowls, false));
    tell([at('the-old-watchers', 1), at('the-jugs-song', 1)]);
    expect(open(owls)).toEqual(all(owls, false));
    expect(open(bowls)).toEqual(all(bowls, true));
    tell([finished('the-old-watchers'), finished('the-jugs-song')]);
    expect(log.pieces().some((piece) => piece.open)).toBe(false);
  });

  it('face as the room says, and are lit when they are right', () => {
    const { log, tell } = page();
    tell([at('the-old-watchers')]);
    log.setPuzzle({ puzzle: owls.id, state: [7, 5, 6, 2, 4], lit: [1, 3] });
    const shown = pieces(log, owls);
    expect(shown.map(({ facing }) => facing)).toEqual([7, 5, 6, 2, 4]);
    expect(shown.map(({ lit }) => lit)).toEqual([false, true, false, true, false]);
    // One puzzle says nothing of another.
    expect(pieces(log, bowls).some(({ lit }) => lit)).toBe(false);
  });

  it('that are struck never turn, and go dark after a wrong one', () => {
    const { log, tell } = page();
    tell([at('the-jugs-song', 1)]);
    log.setPuzzle({ puzzle: bowls.id, state: [3, 1], lit: [3, 1] });
    const shown = pieces(log, bowls);
    expect(shown.map(({ facing }) => facing)).toEqual([0, 0, 0, 0, 0]);
    expect(shown.map(({ lit }) => lit)).toEqual([false, true, false, true, false]);
    log.setPuzzle({ puzzle: bowls.id, state: [], lit: [] });
    expect(pieces(log, bowls).some(({ lit }) => lit)).toBe(false);
  });

  it('stay as they were solved', () => {
    const { log, tell } = page();
    const solved = { puzzle: owls.id, state: [7, 5, 6, 2, 4], lit: [0, 1, 2, 3, 4] };
    tell([at('the-old-watchers', 1)]);
    log.setPuzzle(solved);
    tell([finished('the-old-watchers')]);
    const shown = pieces(log, owls);
    expect(shown.map(({ facing }) => facing)).toEqual(solved.state);
    expect(shown.every(({ lit, open }) => lit && !open)).toBe(true);
  });
});

describe('a quest from first to last', () => {
  it('leads from its giver to each spot and back again, by the rules the room uses', () => {
    const quest = questOf('three-cuttings');
    const odalys = personOf('odalys');
    const { log, player: standing, tell } = page();
    tell([]);
    expect(log.mark('odalys')).toBeUndefined();
    standing.level = quest.needs?.level ?? 1;
    standing.visited.push('coral-steps');
    expect(log.mark('odalys')).toBe('offer');

    let record = newQuest(quest.id);
    const happens = (event: QuestEvent): void => {
      record = questAfter(quest, record, event, { fish: FISH, rarities: RARITIES }) ?? record;
      tell([record]);
    };
    tell([record]);
    expect(log.followed).toBe(quest.id);
    expect(log.mark('odalys')).toBeUndefined();

    let player: { x: number; z: number } = odalys;
    const planted: string[] = [];
    const goals: (string | undefined)[] = [];
    while (log.things().some(({ open }) => open) && planted.length < 10) {
      goals.push(log.goal());
      const target = log.target(player) ?? never('way to the next bed');
      const { spot } =
        log.things().find((one) => one.open && one.spot.x === target.x) ?? never('bed there');
      player = target;
      planted.push(spot.id);
      happens({ type: 'used', spot: spot.id });
    }
    expect(planted).toEqual(['near', 'middle', 'far']);
    const { goal } = stepAt(quest.id, 0);
    expect(goals).toEqual([`${goal} 0/3`, `${goal} 1/3`, `${goal} 2/3`]);

    expect(log.goal()).toBe(stepAt(quest.id, 1).goal);
    expect(log.target(player)?.person).toBe('odalys');
    expect(log.mark('odalys')).toBe('tell');
    happens({ type: 'told', person: 'odalys' });
    // They are given a day to take, and she says how it went.
    happens({ type: 'clock', now: 1_000, day: 10 });
    expect(log.mark('odalys')).toBeUndefined();
    happens({ type: 'clock', now: 1_010, day: 10 });
    expect(log.mark('odalys')).toBe('tell');
    happens({ type: 'told', person: 'odalys' });
    expect(log.done()).toEqual([quest]);
    expect(log.underWay()).toEqual([]);
    expect(log.followed).toBeUndefined();
    expect(log.mark('odalys')).toBeUndefined();
    expect(log.things().map(({ model }) => model)).toEqual(planted.map(() => 'coral-cutting'));
  });
});

describe('the deed for a rod', () => {
  const deed = questOf('a-lamp-for-the-late');
  const rod = deed.opens ?? '';
  const standing = (rods?: string[]) => ({
    standing: () => ({ level: 10, visited: ['lanternquay'], rods }),
  });
  const amos = personOf('amos');

  it('is led to from the shop: to whoever asks for it, and then on through its steps', () => {
    const { log, tell } = page(null, standing(['driftwood-rod']));
    tell([]);
    expect(log.leadTo(deed.id)).toBe(true);
    expect(log.goal()).toBe('Talk to Amos Gutteridge');
    expect(log.target(QUAY)).toMatchObject({ x: amos.x, z: amos.z, person: 'amos' });
    tell([at(deed.id)]);
    expect(log.goal()).toBe(`${stepAt(deed.id, 0).goal} 0/3`);
    expect(log.followed).toBe(deed.id);
    log.follow(undefined);
    expect(log.goal()).toBeUndefined();
    expect(log.leadTo(deed.id)).toBe(true);
    expect(log.goal()).toBeDefined();
  });

  it('leads nowhere before its level, and is not asked of whoever has the rod', () => {
    const { log, tell, player } = page();
    tell([]);
    expect(player.level).toBeLessThan(deed.needs?.level ?? 0);
    expect(log.leadTo(deed.id)).toBe(false);
    expect(log.goal()).toBeUndefined();
    const owner = page(null, standing([rod]));
    owner.tell([]);
    expect(owner.log.offers().map(({ id }) => id)).not.toContain(deed.id);
    // It comes before anything else its giver asks.
    const other = page(null, standing([]));
    other.tell([]);
    expect(other.log.matters('amos')[0]).toMatchObject({ about: 'offer', quest: { id: deed.id } });
  });

  it('has its rod to be seen until the player has their own', () => {
    const models = (rods?: string[]) => {
      const { log, tell } = page(null, standing(rods));
      tell([]);
      return log.things().map(({ model }) => model);
    };
    // Before the bag is known nothing is said of what they lack.
    expect(models()).toEqual([]);
    expect(models([])).toContain(rod);
    expect(models([rod])).not.toContain(rod);
    expect(models([rod])).toContain('moonrake-rod');
  });
});
