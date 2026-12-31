import { onQuay, type Puzzle, type Quest } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { openWays } from './bell.ts';
import type { CaughtFish } from './messages.ts';
import {
  freshPuzzle,
  holdsNow,
  type LandedIn,
  litPieces,
  mattersWith,
  mayGiveUp,
  mayTake,
  newQuest,
  type PuzzleState,
  peopleMet,
  type QuestEvent,
  type QuestRecord,
  questAfter,
  questGoal,
  readQuestRequest,
  requestGift,
  requestRarities,
  rightPieces,
  solvedPuzzle,
  startsHere,
  stepCount,
  toDo,
  toHandOver,
  touchPuzzle,
  waitLeft,
} from './quests.ts';
import { WalkMap } from './walk.ts';

const questOf = (id: string): Quest => {
  const quest = CONTENT.quests.find((one) => one.id === id);
  if (!quest) throw new Error(`No quest ${id}`);
  return quest;
};
const puzzleOf = (id: string): Puzzle => {
  const puzzle = CONTENT.puzzles.find((one) => one.id === id);
  if (!puzzle) throw new Error(`No puzzle ${id}`);
  return puzzle;
};
const answerOf = (id: string) => {
  const answer = CONTENT.answers[id];
  if (!answer) throw new Error(`No answer to ${id}`);
  return answer;
};
const caught = (fishId: string, clean = true): CaughtFish => ({
  fishId,
  grams: 100,
  size: 'normal',
  value: 1,
  xp: 1,
  clean,
  isNew: false,
});
const harbour: LandedIn = {
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'day',
  weather: 'clear',
};
/** A quest after several events, each of which may make no difference. */
const having = (quest: Quest, events: readonly QuestEvent[], from = newQuest(quest.id)) =>
  events.reduce((record, event) => questAfter(quest, record, event, CONTENT) ?? record, from);

describe('taking a quest', () => {
  const standing = { level: 1, visited: ['lanternquay'], records: [] as QuestRecord[] };
  const quest = questOf('the-old-watchers');

  it('waits for the level, and is taken once', () => {
    expect(mayTake(quest, { ...standing, level: 5 })).toBe(false);
    expect(mayTake(quest, { ...standing, level: 6 })).toBe(true);
    const records = [newQuest(quest.id)];
    expect(mayTake(quest, { ...standing, level: 6, records })).toBe(false);
  });

  it('waits for quests before it to be finished, not only begun', () => {
    const second: Quest = { ...quest, id: 'second', needs: { quests: [quest.id] } };
    const begun = newQuest(quest.id);
    expect(mayTake(second, { ...standing, records: [begun] })).toBe(false);
    expect(mayTake(second, { ...standing, records: [{ ...begun, done: true }] })).toBe(true);
  });

  it('is offered by its giver, who then waits, and hears the end before anything else', () => {
    const nell = questOf('what-the-tide-took');
    const about = (records: QuestRecord[]) =>
      mattersWith('nell', CONTENT.quests, { ...standing, records }).map((one) => one.about);
    expect(about([])).toEqual(['offer']);
    expect(about([newQuest(nell.id)])).toEqual(['waiting']);
    expect(about([{ ...newQuest(nell.id), step: 1 }])).toEqual(['tell']);
    expect(about([{ ...newQuest(nell.id), step: 2, done: true }])).toEqual([]);
    expect(mattersWith('pip', CONTENT.quests, { ...standing, records: [] })).toHaveLength(1);
  });
});

describe('giving a quest up', () => {
  const at = (id: string, step: number, found: string[] = []): QuestRecord => ({
    ...newQuest(id),
    step,
    found,
  });
  /** The first step from which a quest is kept, or how many it has if it can always be given up. */
  const keptFrom = (quest: Quest): number =>
    [...quest.steps.keys()].find((step) => !mayGiveUp(quest, at(quest.id, step))) ??
    quest.steps.length;

  it('is for errands, chains, deeds and exams that are still under way', () => {
    for (const quest of CONTENT.quests) {
      const may = ['errand', 'chain', 'deed', 'exam'].includes(quest.kind) && !quest.starts;
      expect(mayGiveUp(quest, newQuest(quest.id)), quest.id).toBe(may);
      const done = { ...at(quest.id, quest.steps.length), done: true };
      expect(mayGiveUp(quest, done), quest.id).toBe(false);
    }
  });

  it('is over once a step has taken fish, or given a light', () => {
    const kept = CONTENT.quests
      .filter((quest) => mayGiveUp(quest, newQuest(quest.id)))
      .filter((quest) => keptFrom(quest) < quest.steps.length)
      .map((quest) => [quest.id, keptFrom(quest)]);
    expect(Object.fromEntries(kept)).toEqual({
      'the-long-rope': 1,
      'one-fish-short': 1,
      'something-loud': 1,
      'three-kettles': 1,
      // Its first letter has a plank laid, and one may be standing beyond it.
      'to-whom-it-may-concern': 1,
      'something-to-hold': 6,
      'a-warm-wall': 4,
      'four-pots': 4,
      halfway: 4,
      // A lamp that may be lit on any evening, and a lantern that the mist knows.
      'a-can-of-oil': 2,
      'a-light-that-answers': 2,
    });
    for (const { quest, from } of CONTENT.sea.mists) {
      expect(keptFrom(questOf(quest)), quest).toBeLessThanOrEqual(from);
    }
  });

  it('goes by the parts of a step that are ticked off, whatever their order', () => {
    const quest: Quest = {
      ...questOf('the-shy-pond'),
      steps: [
        {
          goal: 'Both',
          task: {
            by: 'gather',
            parts: [
              {
                id: 'word',
                goal: 'A word',
                task: { by: 'talk', person: 'nell', lines: ['Yes?'] },
              },
              {
                id: 'coin',
                goal: 'A coin',
                task: { by: 'talk', person: 'pip', lines: ['Ta.'], coins: 5 },
              },
            ],
          },
        },
        { goal: 'Back', task: { by: 'talk', person: 'pip', lines: ['Done.'] } },
      ],
    };
    expect(mayGiveUp(quest, at(quest.id, 0, ['word']))).toBe(true);
    expect(mayGiveUp(quest, at(quest.id, 0, ['coin']))).toBe(false);
    expect(mayGiveUp(quest, at(quest.id, 1))).toBe(false);
  });
});

describe('the steps of a quest', () => {
  it('counts only clean catches where it asks for them', () => {
    const quest = questOf('clean-hands');
    const land = (clean: boolean): QuestEvent => ({
      type: 'landed',
      fish: caught('dock-sprat', clean),
      water: harbour,
    });
    const some = having(quest, [land(true), land(false), land(true)]);
    expect(some).toMatchObject({ step: 0, count: 2 });
    const step = quest.steps[0];
    if (!step) throw new Error('No step');
    expect(questGoal(step, some)).toBe(`${step.goal} 2/5`);
    const all = having(quest, [land(true), land(true), land(true)], some);
    expect(all).toMatchObject({ step: 1, count: 0, done: false });
    expect(having(quest, [{ type: 'told', person: 'nell' }], all)).toBe(all);
    // He was the end of it once. Whoever stood here then is asked for a bow, and loses nothing.
    const told = having(quest, [{ type: 'told', person: 'bascombe' }], all);
    expect(told).toMatchObject({ step: 2, done: false });
    const bow = {
      type: 'did',
      emote: 'bow',
      ...onQuay('pier', -1, 7.4),
      time: 'day',
      weather: 'clear',
    } as const;
    const ends = having(quest, [bow, { type: 'told', person: 'bascombe' }], told);
    expect(ends.done).toBe(true);
  });

  it('leaves the fish with the player where people only look at it', () => {
    for (const [id, step, person, fishId] of [
      ['out-of-blue', 0, 'tobias', 'tessera-dragonet'],
      ['thirty-teeth', 1, 'posy', 'toothbrush-goby'],
      ['three-warm-things', 1, 'ivar', 'footwarmer'],
    ] as const) {
      const quest = questOf(id);
      const at = { ...newQuest(id), step };
      const show = (fish: string): QuestEvent => ({ type: 'shown', person, fish: caught(fish) });
      expect(having(quest, [show('dock-sprat')], at), id).toBe(at);
      const after = having(quest, [show(fishId)], at);
      expect(after.done || after.step === step + 1, id).toBe(true);
    }
  });

  it('counts a fish as rare as asked or rarer, from the right waters', () => {
    const quest = questOf('the-curators-eye');
    const of = (rarity: string, area = 'lanternquay') =>
      CONTENT.fish.find((fish) => fish.rarity === rarity && fish.area === area)?.id ?? '';
    const land = (fishId: string, water: LandedIn): QuestEvent => ({
      type: 'landed',
      fish: caught(fishId),
      water,
    });
    expect(having(quest, [land(of('uncommon'), harbour)]).step).toBe(0);
    expect(having(quest, [land(of('rare'), harbour)]).step).toBe(1);
    expect(having(quest, [land(of('epic'), harbour)]).step).toBe(1);
    const far = { ...harbour, area: 'coral-steps' as const };
    expect(having(quest, [land(of('rare', 'coral-steps'), far)]).step).toBe(0);
  });

  it('counts each spot once', () => {
    const quest = questOf('what-the-tide-took');
    const use = (spot: string): QuestEvent => ({ type: 'used', spot });
    const two = having(quest, [use('west'), use('west'), use('nowhere'), use('nets')]);
    expect(two.found).toEqual(['west', 'nets']);
    const all = having(quest, [use('anchor'), use('traps'), use('east')], two);
    expect(all).toMatchObject({ step: 1, found: [] });
  });

  it('waits for the place and the hour', () => {
    const quest = questOf('the-shy-pond');
    const at = (dx: number, time: 'day' | 'night'): QuestEvent => ({
      type: 'at',
      ...onQuay('pond', dx, -3.9),
      time,
      weather: 'clear',
    });
    expect(having(quest, [at(3.3, 'day'), at(20, 'night')]).step).toBe(0);
    expect(having(quest, [at(3.8, 'night')]).step).toBe(1);
  });

  it('goes by the hour and the weather only where a step asks for them', () => {
    const now = { time: 'night', weather: 'rain' } as const;
    expect(holdsNow({}, now)).toBe(true);
    expect(holdsNow({ time: ['dusk', 'night'] }, now)).toBe(true);
    expect(holdsNow({ time: ['dawn', 'day'] }, now)).toBe(false);
    expect(holdsNow({ weather: ['fog', 'rain'] }, now)).toBe(true);
    expect(holdsNow({ time: ['night'], weather: ['fog'] }, now)).toBe(false);
  });

  it('never moves a finished quest', () => {
    const quest = questOf('supper-for-six');
    const done = having(quest, [{ type: 'told', person: 'petra' }]);
    expect(done.done).toBe(true);
    expect(questAfter(quest, done, { type: 'told', person: 'petra' }, CONTENT)).toBeUndefined();
  });
});

describe('where quests send people', () => {
  const [map] = CONTENT.maps;
  if (!map) throw new Error('No map');
  const walk = new WalkMap(map);
  /** The same with the streets of the past, as while the spirit bell rings. */
  const past = walk.with(openWays(map.ways, { bell: true, quests: [], puzzles: [] }));
  const canStandBy = (x: number, z: number, reach: number, on = walk): boolean => {
    for (let i = -12; i <= 12; i++) {
      for (let j = -12; j <= 12; j++) {
        const [dx, dz] = [i * 0.25, j * 0.25];
        if (Math.hypot(dx, dz) < reach - 0.3 && on.fits(x + dx, z + dz)) return true;
      }
    }
    return false;
  };

  it('is always somewhere a player can stand', () => {
    for (const { id, steps } of CONTENT.quests) {
      for (const { task } of steps) {
        const spots =
          task.by === 'find'
            ? task.spots.map((spot) => ({ ...spot, reach: task.reach }))
            : task.by === 'visit'
              ? [task]
              : [];
        for (const { x, z, reach } of spots) {
          // What is there only while the spirit bell rings is reached by its streets.
          const bell = 'bell' in task && task.bell !== undefined;
          // Somewhere out on the water one comes by boat.
          const afloat = task.by === 'visit' && task.afloat && walk.waterAt(x, z) !== undefined;
          const there = afloat || canStandBy(x, z, reach, bell ? past : walk);
          expect(there, `${id} at ${x}, ${z}`).toBe(true);
        }
      }
    }
    for (const { id, pieces, reach } of CONTENT.puzzles) {
      for (const { x, z } of pieces) expect(canStandBy(x, z, reach), id).toBe(true);
    }
  });

  it('puts nothing down in the middle of what stands there already', () => {
    const finds = CONTENT.quests.flatMap(({ steps }) =>
      steps.flatMap(({ task }) => (task.by === 'find' ? [task] : [])),
    );
    expect(finds.length).toBeGreaterThan(0);
    for (const { model: same, spots, bell } of finds) {
      for (const { id, x, z, stands } of spots) {
        const model = stands ?? same;
        if (model === undefined) continue;
        const [x0, z0, x1, z1] = map.footprints[model]?.[0] ?? [0, 0, 0, 0];
        const half = Math.min(x1 - x0, z1 - z0) / 2;
        expect(half, model).toBeGreaterThan(0);
        // Somebody 0.3 m to each side could stand anywhere on the ground it covers.
        const out = Math.max(0, half - 0.3);
        for (let i = 0; i < 12; i++) {
          const [dx, dz] = [Math.cos((i / 6) * Math.PI) * out, Math.sin((i / 6) * Math.PI) * out];
          const on = bell === undefined ? walk : past;
          expect(on.fits(x + dx, z + dz), `${model} ${id}`).toBe(true);
        }
      }
    }
  });
});

describe('puzzles', () => {
  it('turns a piece an eighth at a time until all face as they should', () => {
    const puzzle = puzzleOf('old-watchers');
    const answer = answerOf(puzzle.id);
    let state: PuzzleState = freshPuzzle(puzzle);
    let solved = false;
    let touches = 0;
    puzzle.pieces.forEach((_, piece) => {
      while (state[piece] !== answer.pieces[piece]) {
        expect(solved).toBe(false);
        ({ state, solved } = touchPuzzle(puzzle, answer, state, piece));
        touches += 1;
      }
    });
    expect(solved).toBe(true);
    expect(touches).toBeLessThan(puzzle.pieces.length * 8);
    expect(state).toEqual(solvedPuzzle(puzzle, answer));
    expect(litPieces(puzzle, answer, state)).toHaveLength(puzzle.pieces.length);
  });

  it('plays in order, and begins again after a wrong one', () => {
    const puzzle = puzzleOf('jugs-song');
    const answer = answerOf(puzzle.id);
    const [first, second, third] = answer.pieces;
    if (first === undefined || second === undefined || third === undefined) throw new Error();
    let state = touchPuzzle(puzzle, answer, [], first).state;
    state = touchPuzzle(puzzle, answer, state, second).state;
    expect(state).toEqual([first, second]);
    // Struck twice, it only rings.
    expect(touchPuzzle(puzzle, answer, state, first)).toEqual({ state, solved: false });
    const last = answer.pieces.at(-1) ?? 0;
    expect(touchPuzzle(puzzle, answer, state, last)).toEqual({
      state: [],
      solved: false,
      wrong: true,
    });
    const all = answer.pieces.reduce(
      (now, piece) => touchPuzzle(puzzle, answer, now.state, piece),
      { state: [] as PuzzleState, solved: false },
    );
    expect(all.solved).toBe(true);
  });

  it('has each stone owl look at the lighthouse when it is solved', () => {
    const puzzle = puzzleOf('old-watchers');
    const light = onQuay('lighthouse');
    puzzle.pieces.forEach(({ x, z }, i) => {
      const eighths = Math.round(Math.atan2(light.x - x, light.z - z) / (Math.PI / 4));
      expect(answerOf(puzzle.id).pieces[i]).toBe((eighths + 8) % 8);
    });
  });
});

describe('what people ask for', () => {
  it('asks for rarer fish as more are brought', () => {
    const { requests } = CONTENT;
    expect(requestRarities(requests, 0)).toEqual(['common', 'uncommon']);
    expect(requestRarities(requests, 4)).toEqual(['common', 'uncommon']);
    expect(requestRarities(requests, 5)).toContain('rare');
    expect(requestRarities(requests, 500)).toContain('epic');
    expect([0, 1, 5, 6, 10].map((done) => requestGift(requests, done) !== undefined)).toEqual([
      false,
      false,
      true,
      false,
      true,
    ]);
  });

  it('never takes a favourite or a special fish, and takes the lightest first', () => {
    const fish = (grams: number, more = {}) => ({
      fishId: 'dock-sprat',
      grams,
      favourite: false,
      ...more,
    });
    const carried = [
      fish(300),
      fish(10, { favourite: true }),
      fish(11, { shiny: true }),
      fish(12, { blessed: true }),
      fish(13, { coat: 'mossback' }),
      fish(200),
      { ...fish(1), fishId: 'other' },
    ];
    expect(toHandOver(carried, 'dock-sprat').map(({ grams }) => grams)).toEqual([200, 300]);
  });
});

describe('reading a request', () => {
  it('takes only what makes sense', () => {
    expect(readQuestRequest({ type: 'take', quest: 'clean-hands' })).toEqual({
      type: 'take',
      quest: 'clean-hands',
    });
    expect(readQuestRequest({ type: 'giveUp', quest: 'clean-hands' })).toBeDefined();
    expect(readQuestRequest({ type: 'touch', puzzle: 'jugs-song', piece: 2 })).toBeDefined();
    for (const wrong of [
      undefined,
      'take',
      {},
      { type: 'take' },
      { type: 'take', quest: 'A B' },
      { type: 'giveUp' },
      { type: 'use', quest: 'clean-hands' },
      { type: 'touch', puzzle: 'jugs-song', piece: -1 },
      { type: 'touch', puzzle: 'jugs-song', piece: 0.5 },
      { type: 'win', quest: 'clean-hands' },
    ]) {
      expect(readQuestRequest(wrong)).toBeUndefined();
    }
  });
});

describe('steps that wait for the spirit bell', () => {
  const [visit, card] = [
    { by: 'visit', x: 0, z: 0, reach: 2, bell: 55 },
    { by: 'find', label: 'Read', reach: 1, spots: [{ id: 'a', x: 0, y: 0, z: 0 }], bell: 0 },
  ] as const;
  const quest: Quest = {
    id: 'q',
    name: 'Q',
    kind: 'main',
    giver: 'g',
    ask: [],
    steps: [
      { goal: 'v', task: visit },
      { goal: 'c', task: card },
    ],
    prize: { coins: 0, xp: 0 },
  };
  const none = { fish: [], rarities: [] };
  const at = (bell?: number) =>
    ({
      type: 'at',
      x: 0,
      z: 0,
      time: 'day',
      weather: 'clear',
      ...(bell !== undefined && { bell }),
    }) as const;

  it('do not count while it is silent, nor too soon after the stroke', () => {
    expect(questAfter(quest, newQuest('q'), at(), none)).toBeUndefined();
    expect(questAfter(quest, newQuest('q'), at(54), none)).toBeUndefined();
    expect(questAfter(quest, newQuest('q'), at(56), none)?.step).toBe(1);
    const second = { ...newQuest('q'), step: 1 };
    expect(questAfter(quest, second, { type: 'used', spot: 'a' }, none)).toBeUndefined();
    expect(questAfter(quest, second, { type: 'used', spot: 'a', bell: 3 }, none)?.done).toBe(true);
  });

  it('a puzzle that lights together shows nothing before all of it is right', () => {
    const puzzle: Puzzle = {
      id: 'p',
      kind: 'turn',
      label: 'Turn',
      reach: 1,
      model: 'm',
      lift: 0,
      together: true,
      pieces: [0, 1].map((i) => ({ id: `${i}`, x: i, y: 0, z: 0, turn: 0 })),
    };
    const answer = { pieces: [1, 1] };
    expect(litPieces(puzzle, answer, [1, 0])).toEqual([]);
    expect(rightPieces(puzzle, answer, [1, 0])).toEqual([0]);
    expect(litPieces(puzzle, answer, [1, 1])).toEqual([0, 1]);
  });
});

it('a curtain on the Crown of Highlorn begins its errand once it is drawn, and not as one walks by', () => {
  const quest = questOf('gone-ahead');
  const { x, z } = quest.starts ?? { x: 0, z: 0 };
  const at = { x, z, time: 'day', weather: 'clear' } as const;
  expect(startsHere(quest, at)).toBe(false);
  expect(startsHere(quest, at, true)).toBe(true);
  expect(startsHere(quest, { ...at, time: 'night' }, true)).toBe(false);
  expect(startsHere(quest, { ...at, x: x + 3 }, true)).toBe(false);
  // And one that begins by itself is not to be asked for from afar.
  expect(startsHere(questOf('a-step-down'), { ...at, time: 'night' }, true)).toBe(false);
});

describe('the long riddle', () => {
  const quest = questOf('a-step-down');
  const none = { fish: [], rarities: [] };
  const at = (step: number): QuestRecord => ({ ...newQuest(quest.id), step });
  const stepWith = (id: string): number =>
    quest.steps.findIndex(
      ({ task }) => task.by === 'find' && task.spots.some((spot) => spot.id === id),
    );

  it('begins by itself on the footbridge by night, and nobody offers it', () => {
    const { x, z } = quest.starts ?? { x: 0, z: 0 };
    expect(startsHere(quest, { x, z, time: 'night', weather: 'clear' })).toBe(true);
    expect(startsHere(quest, { x, z, time: 'day', weather: 'clear' })).toBe(false);
    expect(startsHere(quest, { x: x + 9, z, time: 'night', weather: 'clear' })).toBe(false);
    const records = (quest.needs?.quests ?? []).map((id) => ({ ...newQuest(id), done: true }));
    const standing = { level: 60, visited: ['coral-steps'], records };
    expect(mayTake(quest, standing)).toBe(true);
    const offered = mattersWith(quest.giver, [quest], standing);
    expect(offered).toEqual([]);
  });

  it('takes a spot only at its hour and in its weather', () => {
    const dig = at(stepWith('bar'));
    const used = { type: 'used', spot: 'bar', weather: 'clear' } as const;
    expect(questAfter(quest, dig, { ...used, time: 'day' }, none)).toBeUndefined();
    expect(questAfter(quest, dig, { ...used, time: 'dawn' }, none)?.step).toBe(dig.step + 1);
  });

  it('wants the bowls in their order, and begins again after a wrong one', () => {
    const start = at(stepWith('bowl-beach'));
    const strike = (record: QuestRecord, ...spots: string[]): QuestRecord =>
      spots.reduce(
        (now, spot) => questAfter(quest, now, { type: 'used', spot }, none) ?? now,
        record,
      );
    const two = strike(start, 'bowl-beach', 'bowl-village');
    expect(two.found).toHaveLength(2);
    expect(strike(two, 'bowl-summit').found).toEqual([]);
    const all = ['bowl-beach', 'bowl-village', 'bowl-second', 'bowl-third', 'bowl-summit'];
    expect(strike(two, 'bowl-summit', ...all).step).toBe(start.step + 1);
  });
});

describe('steps to show, wait, gather, wave and keep still', () => {
  const water = { ...harbour, rod: 'driftwood-rod' };
  const at = { ...onQuay('pier', -0.1, 18.6), time: 'dusk', weather: 'clear' } as const;

  it('shows somebody a fish that they mean, and no other', () => {
    const quest = questOf('still-wet');
    const shown = (fish: { fishId: string; coat?: string; shiny?: true }, person = 'corin') =>
      questAfter(quest, newQuest(quest.id), { type: 'shown', person, fish }, CONTENT);
    expect(shown({ fishId: 'dock-sprat' })).toBeUndefined();
    expect(shown({ fishId: 'dock-sprat', coat: 'mossback' }, 'marisol')).toBeUndefined();
    expect(shown({ fishId: 'dock-sprat', coat: 'mossback' })?.step).toBe(1);
    expect(shown({ fishId: 'dock-sprat', shiny: true })?.step).toBe(1);
  });

  it('waits from the first look at the clock, also while nobody looks', () => {
    const quest = questOf('still-wet');
    const day = 1000;
    const start = having(quest, [{ type: 'clock', now: 50_000, day }], {
      ...newQuest(quest.id),
      step: 1,
    });
    expect(start).toMatchObject({ step: 1, found: ['50000'] });
    const task = quest.steps[1]?.task;
    if (task?.by !== 'wait') throw new Error('It waits no longer');
    expect(waitLeft(task, start, { now: 50_500, day })).toBe(1500);
    expect(having(quest, [{ type: 'clock', now: 51_999, day }], start)).toBe(start);
    expect(having(quest, [{ type: 'clock', now: 900_000, day }], start).step).toBe(2);
  });

  it('gathers several things in any order, each once', () => {
    const quest = questOf('nobody-in-particular');
    const told = (person: string): QuestEvent => ({ type: 'told', person });
    const bow = {
      type: 'did',
      emote: 'bow',
      ...onQuay('guilds', 0, 0),
      time: 'day',
      weather: 'clear',
    } as const;
    const two = having(quest, [told('alder'), told('alder'), { ...bow, emote: 'wave' }, bow]);
    expect(two).toMatchObject({ step: 0, found: ['alder', 'bow'] });
    const [step] = quest.steps;
    if (!step) throw new Error('No step');
    expect(stepCount(step.task, two)).toEqual({ have: 2, need: 4 });
    expect(toDo(step, two).map(({ part }) => part?.id)).toEqual(['gideon', 'enid']);
    const standing = { level: 20, visited: [], records: [two] };
    expect(mattersWith('gideon', [quest], standing)[0]).toMatchObject({
      about: 'tell',
      part: { id: 'gideon' },
    });
    expect(mattersWith('alder', [quest], standing)).toEqual([]);
    expect(mattersWith('ida', [quest], standing)[0]?.about).toBe('waiting');
    expect(having(quest, [told('gideon'), told('enid')], two)).toMatchObject({
      step: 1,
      found: [],
    });
  });

  it('keeps count within a part', () => {
    const quest: Quest = {
      ...questOf('nobody-in-particular'),
      steps: [
        {
          goal: 'Both',
          task: {
            by: 'gather',
            parts: [
              { id: 'two', goal: 'Land 2', task: { by: 'catch', count: 2 } },
              { id: 'moths', goal: 'Catch 3 moths', task: { by: 'net', count: 3 } },
            ],
          },
        },
      ],
    };
    const landed: QuestEvent = { type: 'landed', fish: caught('dock-sprat'), water };
    const one = having(quest, [landed]);
    expect(one.found).toEqual(['two:1']);
    expect(having(quest, [landed, landed]).found).toEqual(['two']);
    expect(having(quest, [landed, landed, { type: 'netted', count: 3 }]).done).toBe(true);
  });

  it('counts fish on the rod that was named, and a moment without a step', () => {
    const quest = questOf('the-old-stick');
    const landed = (rod: string): QuestEvent => ({
      type: 'landed',
      fish: caught('dock-sprat'),
      water: { ...water, rod },
    });
    expect(having(quest, [landed('quayside-rod')]).count).toBe(0);
    expect(having(quest, [landed('driftwood-rod')]).count).toBe(1);
    const still = { ...newQuest(quest.id), step: 2 };
    const stood = (seconds: number, change = {}) =>
      having(quest, [{ type: 'at', ...at, still: seconds, ...change }], still).step;
    expect(stood(19)).toBe(2);
    expect(stood(20)).toBe(3);
    expect(stood(60, { time: 'day' })).toBe(2);
    expect(stood(60, { z: 10 })).toBe(2);
  });

  it('reads who has been talked to, and what a page asks of it', () => {
    expect([...peopleMet(['odd-gate:20000', 'ida:0', 'bad', 'x:-1'])]).toEqual([
      ['odd-gate', 20000],
      ['ida', 0],
    ]);
    const item = '0b7a4b1e-3c55-4c0e-9a43-3f6a0a7d1c11';
    expect(readQuestRequest({ type: 'show', quest: 'still-wet', item })).toEqual({
      type: 'show',
      quest: 'still-wet',
      item,
    });
    expect(readQuestRequest({ type: 'tell', quest: 'a', part: 'B!' })).toBeUndefined();
    expect(readQuestRequest({ type: 'greet', person: 'ida' })).toEqual({
      type: 'greet',
      person: 'ida',
    });
  });
});
