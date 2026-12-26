import {
  AREAS,
  BOAT_DOCKS,
  FISH,
  HIDDEN_PLACES,
  PUZZLES,
  pageOf,
  QUESTS,
  RARITIES,
  RODS,
  SEA_MAP,
  WEEK,
} from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import { liquidOf, mayCastInto } from './liquid.ts';
import { newQuest, type QuestEvent, questAfter, stepOf, touchPuzzle } from './quests.ts';
import { WalkMap } from './walk.ts';
import { weekAfter } from './week.ts';

/** What there is to do at Emberjaw Caldera: its fish, its rods, its errands and its tale. */
const AREA = 'emberjaw-caldera';
const local = pageOf(FISH, AREA);
const waters = AREAS.find(({ id }) => id === AREA)?.habitats ?? [];
const rod = (id: string) => {
  const one = RODS.find((entry) => entry.id === id);
  if (!one) throw new Error(`No ${id}`);
  return one;
};
const quest = (id: string) => {
  const one = QUESTS.find((entry) => entry.id === id);
  if (!one) throw new Error(`No ${id}`);
  return one;
};

describe('the fish of the Caldera', () => {
  it('are seventeen, spread over the rarities as everywhere, and most live in lava', () => {
    const count = (rarity: string) => local.filter((fish) => fish.rarity === rarity).length;
    expect(RARITIES.map(({ id }) => count(id))).toEqual([5, 5, 3, 2, 1, 1, 0, 0, 0, 0]);
    const inLava = local.filter(({ id }) =>
      CONTENT.secrets[id]?.habitats.some(
        (habitat) => liquidOf(AREAS, { area: AREA, habitat }) === 'lava',
      ),
    );
    expect(inLava.length).toBeGreaterThanOrEqual(12);
  });

  it('sleep, from Rare up, but for the last, which is a toy with a button for an eye', () => {
    const shut = local.filter(({ look }) => look.eyesAt?.shut).map(({ id }) => id);
    const rare = local.filter(({ rarity }) => rarity !== 'common' && rarity !== 'uncommon');
    expect(shut).toEqual(rare.map(({ id }) => id).filter((id) => id !== 'threadbare'));
  });

  it('are enough for half of the page with the free rod of Kettle Rock, and all but one of them', () => {
    const now = { area: AREA, time: 'night', weather: 'clear', season: 'spring' } as const;
    const hooked = new Set(
      waters.flatMap(({ id: habitat }) =>
        catchTable(CONTENT, { ...now, habitat, rod: rod('pothook-rod').stats }).flatMap(
          ({ fish, chance }) => (chance > 0 ? fish.id : []),
        ),
      ),
    );
    expect(local.map(({ id }) => id).filter((id) => !hooked.has(id))).toEqual(['threadbare']);
  });
});

describe("Ysolt's rods", () => {
  const sold = RODS.filter(({ soldIn }) => soldIn === AREA);

  it('make a real choice: the quickest and the luckiest up to here would burn', () => {
    expect(sold.map(({ id, heatproof }) => [id, heatproof === true])).toEqual([
      ['toothpick-rod', true],
      ['quickmatch-rod', false],
      ['longstraw-rod', false],
      ['cradlerail-rod', true],
      ['hundredheat-rod', true],
    ]);
    const most = (stat: 'lure' | 'luck') =>
      RODS.filter(
        ({ soldIn, id, level }) =>
          // The Hundredheat is the last rod of the place.
          level <= rod('hundredheat-rod').level &&
          soldIn !== 'frostspire-reach' &&
          soldIn !== 'sunken-choir' &&
          soldIn !== 'godsdeep' &&
          id !== 'not-today-rod' &&
          id !== 'still-on-line-rod',
      ).sort((a, b) => b.stats[stat] - a.stats[stat])[0]?.id;
    expect(most('lure')).toBe('quickmatch-rod');
    expect(most('luck')).toBe('longstraw-rod');
    for (const id of ['quickmatch-rod', 'longstraw-rod']) {
      expect(mayCastInto(rod(id), 'lava')).toBe(false);
    }
  });

  it('can all but the free one hook what is in the Throat', () => {
    const toy = local.find(({ id }) => id === 'threadbare');
    for (const one of RODS.filter(({ heatproof }) => heatproof)) {
      expect(one.stats.strength >= (toy?.weight.min ?? 0), one.id).toBe(one.id !== 'pothook-rod');
    }
  });
});

describe('the errands of the Caldera', () => {
  const walk = new WalkMap(SEA_MAP);
  /** Whether somebody who lands there can come within reach of a spot on foot. */
  const comes = (x: number, z: number, reach: number): boolean => {
    const [dock] = [...BOAT_DOCKS].sort(
      (a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z),
    );
    return [0.85, 0.5, 0.15].some((share) =>
      Array.from({ length: 8 }, (_, i) => ({
        x: x + Math.sin((i * Math.PI) / 4) * reach * share,
        z: z + Math.cos((i * Math.PI) / 4) * reach * share,
      })).some(
        (to) => dock && walk.fits(to.x, to.z) && walk.route(dock, to, 0.35, 120) !== undefined,
      ),
    );
  };
  // The trial and the exams (`trial.test.ts`), the deeds for its rods (`deeds.test.ts`) and what is behind his doors (`insides.test.ts`) have tests of their own.
  const own = QUESTS.filter(
    ({ id, giver, opens, exams }) =>
      opens === undefined &&
      exams === undefined &&
      !['one-giant-lower-front', 'when-the-hammer-falls'].includes(id) &&
      ['tam', 'maud', 'ysolt', 'posy', 'barnaby'].includes(giver),
  );

  it('are four, the tale of the clock, and a tale in which no two steps are done in the same way', () => {
    expect(own.map(({ id, kind }) => [id, kind])).toEqual([
      ['under-the-pillow', 'errand'],
      ['something-loud', 'errand'],
      ['he-said-hm', 'errand'],
      ['thirty-teeth', 'errand'],
      ['something-to-hold', 'chain'],
      ['the-tick', 'main'],
    ]);
    const labels = quest('something-to-hold').steps.map(({ task }) =>
      task.by === 'find' ? task.label : task.by === 'talk' ? task.person : task.by,
    );
    expect(new Set(labels).size).toBe(8);
  });

  it('lead only to spots that can be walked to', { timeout: 60_000 }, () => {
    for (const { steps } of own) {
      for (const { task } of steps) {
        if (task.by !== 'find') continue;
        for (const { id, x, z } of task.spots) expect(comes(x, z, task.reach), id).toBe(true);
      }
    }
    for (const piece of PUZZLES.find(({ id }) => id === 'iron-hand')?.pieces ?? []) {
      expect(comes(piece.x, piece.z, 1.3), piece.id).toBe(true);
    }
  });

  it('send the listener out on the water beside his ear, off the land', () => {
    const task = quest('something-to-hold').steps[1]?.task;
    if (task?.by !== 'visit') throw new Error('No ear');
    expect(walk.fits(task.x, task.z)).toBe(false);
    const { x, z } = task;
    const at = { type: 'at', x, z, time: 'night', weather: 'clear' } as const;
    const tale = quest('something-to-hold');
    const now = { ...newQuest(tale.id), step: 1 };
    expect(questAfter(tale, now, at, CONTENT)).toBeUndefined();
    expect(questAfter(tale, now, { ...at, afloat: true }, CONTENT)).toMatchObject({ step: 2 });
    expect(walk.waterAt(task.x, task.z)?.habitat).toBe('warm-shore');
  });

  it('begin the tale when he is sung to sleep, and by nothing else', () => {
    const tale = quest('something-to-hold');
    const moved = (event: QuestEvent) => questAfter(tale, newQuest(tale.id), event, CONTENT);
    expect(moved({ type: 'sailed' })).toBeUndefined();
    expect(moved({ type: 'told', person: 'barnaby' })).toBeUndefined();
    expect(moved({ type: 'lulled' })).toMatchObject({ step: 1, done: false });
  });

  it('say the order of the chimes in the words of the stone hand', () => {
    const tale = quest('something-to-hold');
    const task = tale.steps[2]?.task;
    const read = task?.by === 'find' ? (task.reads ?? []).join(' ').toLowerCase() : '';
    const puzzle = PUZZLES.find(({ id }) => id === 'iron-hand');
    const answer = CONTENT.answers['iron-hand'];
    if (!puzzle || !answer) throw new Error('No chimes');
    const heard = [...puzzle.pieces]
      .map(({ id }, piece) => ({ piece, at: read.search(id) }))
      .sort((a, b) => a.at - b.at)
      .map(({ piece }) => piece);
    expect(heard).toEqual(answer.pieces);
    let state: readonly number[] = [];
    let solved = false;
    for (const piece of heard) ({ state, solved } = touchPuzzle(puzzle, answer, state, piece));
    expect(solved).toBe(true);
    // The step after the hand is theirs.
    expect(stepOf(tale, { ...newQuest(tale.id), step: 3 })?.task).toEqual({
      by: 'solve',
      puzzle: 'iron-hand',
    });
  });

  it('hide four places that can be walked to, one of which sneezes, beside the way into his chest', {
    timeout: 60_000,
  }, () => {
    // What lies in the Bellows is far off the map, and tested with it.
    const hidden = HIDDEN_PLACES.filter(({ island, z }) => island === AREA && z < 0);
    expect(hidden).toHaveLength(6);
    expect(hidden.map(({ id }) => id)).toContain('the-bellows');
    for (const { id, x, z, reach } of hidden) expect(comes(x, z, reach), id).toBe(true);
    const ways = hidden.flatMap(({ leads }) => leads ?? []);
    expect(ways.length).toBeGreaterThan(0);
    for (const { x, z } of ways) expect(walk.fits(x, z)).toBe(true);
  });
});

describe('the jobs of the week at the Caldera', () => {
  const kind = (id: string) => {
    const one = WEEK.kinds.find((entry) => entry.id === id);
    if (!one) throw new Error(`No ${id}`);
    return one;
  };
  const none = { count: 0, seen: [] };
  const rarityOf = () => 'common';
  const landed = (lava: boolean) =>
    ({
      on: 'landed',
      fish: { fishId: 'hiccup', grams: 200, xp: 32, clean: true, size: 'usual' },
      water: { area: AREA, habitat: 'throat', time: 'day', weather: 'clear' },
      shoal: false,
      baited: false,
      lava,
    }) as unknown as Parameters<typeof weekAfter>[3];

  it('count fish out of lava, and him sung to sleep', () => {
    const lava = { about: null, goal: 30 };
    expect(weekAfter(kind('lava'), lava, none, landed(true), rarityOf)?.count).toBe(1);
    expect(weekAfter(kind('lava'), lava, none, landed(false), rarityOf)).toBeUndefined();
    const song = { about: null, goal: 1 };
    expect(weekAfter(kind('lullaby'), song, none, { on: 'lulled' }, rarityOf)?.count).toBe(1);
  });
});
