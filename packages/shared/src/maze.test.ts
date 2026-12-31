import { LISTENERS, TURNABOUT } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import {
  awayFromMaze,
  gateCells,
  goesTo,
  hedgesOf,
  inMiddle,
  isBare,
  mazeDay,
  mazeOf,
  newStands,
  stepsToMiddle,
} from './maze.ts';
import { createRandom } from './random.ts';
import { WalkMap } from './walk.ts';

const { count, cell, x, z } = TURNABOUT;
/** Some three years of the game, and days far off. */
const DAYS = [...Array.from({ length: 1000 }, (_, i) => i), 24_817, 1_000_003, 2_147_483_000];
const FIRST = [x - ((count - 1) * cell) / 2, z - ((count - 1) * cell) / 2] as const;
const middleOf = (i: number, j: number) => ({ x: FIRST[0] + i * cell, z: FIRST[1] + j * cell });
const sea = new WalkMap(SEA_MAP);
const mapOf = (day: number): WalkMap =>
  sea.laidWith(`maze ${day}`, () => hedgesOf(TURNABOUT, mazeOf(TURNABOUT, day)));

describe('the Turnabout', () => {
  it('can be walked from every cell to the middle, on every day, and not at once from a gate', () => {
    const seen = new Set<string>();
    for (const day of DAYS) {
      const plan = mazeOf(TURNABOUT, day);
      const steps = stepsToMiddle(TURNABOUT, plan);
      expect(Math.min(...steps), `day ${day}`).toBeGreaterThanOrEqual(0);
      for (const [i, j] of gateCells(TURNABOUT)) {
        expect(steps[j * count + i], `day ${day}`).toBeGreaterThanOrEqual(TURNABOUT.least);
      }
      seen.add(JSON.stringify([plan.east, plan.south]));
    }
    expect(seen.size).toBe(DAYS.length);
  });

  it('is the same however often it is worked out, and has a hedge for each that it says', () => {
    for (const day of [3, 77]) {
      const plan = mazeOf(TURNABOUT, day);
      expect(mazeOf(TURNABOUT, day)).toEqual(plan);
      const stand = [...plan.east, ...plan.south].filter(Boolean).length;
      expect(hedgesOf(TURNABOUT, plan)).toHaveLength(stand);
      expect(stand).toBeGreaterThan(70);
    }
  });

  it('is walked as it is drawn: through what is open and through no hedge', () => {
    for (const day of [1, 2, 3, 500]) {
      const map = mapOf(day);
      const { east, south } = mazeOf(TURNABOUT, day);
      for (let j = 0; j < count; j++) {
        for (let i = 0; i < count; i++) {
          // The pool lies in the middle, and one goes round it.
          if (inMiddle(TURNABOUT, [i, j])) continue;
          const here = middleOf(i, j);
          expect(map.fits(here.x, here.z), `${day}: ${i} ${j}`).toBe(true);
          for (const [di, dj, shut] of [
            [1, 0, east[j * count + i]],
            [0, 1, south[j * count + i]],
          ] as const) {
            if (i + di >= count || j + dj >= count || inMiddle(TURNABOUT, [i + di, j + dj]))
              continue;
            const to = middleOf(i + di, j + dj);
            expect(map.straight(here, to), `${day}: ${i} ${j} to ${di} ${dj}`).toBe(!shut);
            expect(map.crossesWall(here.x, here.z, to.x, to.z)).toBe(shut);
          }
        }
      }
    }
  });

  it('leads from both gates to the water in the middle, and out again', () => {
    const outside = [
      { x: x - (count * cell) / 2 - 2, z },
      { x, z: z + (count * cell) / 2 + 2 },
    ];
    for (const day of [1, 9, 40]) {
      const map = mapOf(day);
      const shore = { x: x + 3.6, z: z + 3.6 };
      for (const gate of outside) {
        expect(map.route(gate, shore, 0.5, 60), `day ${day}`).toBeDefined();
        expect(map.route(shore, gate, 0.5, 60), `day ${day}`).toBeDefined();
      }
    }
  });

  it('leaves the lanes two metres wide and more', () => {
    const map = mapOf(12);
    const plan = mazeOf(TURNABOUT, 12);
    // From a hedge on one side of a lane to a hedge on the other.
    const at = plan.east.findIndex((shut, k) => shut && k % count > 0 && plan.east[k - 1] === true);
    const { x: mx, z: mz } = middleOf(at % count, Math.floor(at / count));
    expect(map.fits(mx - 0.95, mz) && map.fits(mx + 0.95, mz)).toBe(true);
  });

  it('keeps the maze of whoever is in it when the day changes, until they are well out', () => {
    const inside = middleOf(1, 1);
    const before = (count * cell) / 2;
    expect(mazeDay(TURNABOUT, inside, 4, 5)).toBe(4);
    expect(mazeDay(TURNABOUT, { x: x - before - 3, z }, 4, 5)).toBe(4);
    expect(mazeDay(TURNABOUT, { x: x - before - TURNABOUT.keeps - 1, z }, 4, 5)).toBe(5);
    // Whoever has none yet, or comes in by the door of the game, has that of today.
    expect(mazeDay(TURNABOUT, inside, undefined, 5)).toBe(5);
    expect(awayFromMaze(TURNABOUT, inside.x, inside.z)).toBe(0);
  });

  it('keeps only the last few days, and gives the same map for the same day', () => {
    const map = mapOf(100);
    expect(mapOf(100)).toBe(map);
    for (const day of [101, 102, 103, 104]) mapOf(day);
    expect(mapOf(100)).not.toBe(map);
    // What is not walked goes by the map as it is.
    expect(sea.fits(middleOf(0, 0).x + cell / 2, middleOf(0, 0).z)).toBe(true);
  });
});

describe('the Listeners', () => {
  const random = createRandom(5);
  const stands = newStands(LISTENERS, random);

  it('stand on six plinths of ten, each on its own', () => {
    expect(new Set(stands).size).toBe(LISTENERS.statues);
    expect(LISTENERS.plinths).toHaveLength(10);
    const bare = LISTENERS.plinths.filter(({ id }) => isBare(LISTENERS, stands, id));
    expect(bare).toHaveLength(4);
  });

  it('go to an empty plinth when nobody is about, and nowhere while somebody could see it', () => {
    const [first = 0] = stands;
    const from = LISTENERS.plinths[first];
    if (!from) throw new Error('There is no such plinth');
    const to = goesTo(LISTENERS, stands, 0, [], random);
    expect(to).toBeDefined();
    expect(stands).not.toContain(to);
    expect(goesTo(LISTENERS, stands, 0, [from], random)).toBeUndefined();
    // Nor to a plinth that somebody stands by.
    for (let i = 0; i < 50; i++) {
      const by = LISTENERS.plinths.filter((_, k) => !stands.includes(k)).slice(0, 2);
      const next = goesTo(LISTENERS, stands, 0, by, random);
      const plinth = LISTENERS.plinths[next ?? -1];
      if (!plinth) continue;
      for (const one of by) {
        expect(Math.hypot(one.x - plinth.x, one.z - plinth.z)).toBeGreaterThan(LISTENERS.unseen);
      }
    }
  });

  it('leave every plinth empty now and then for somebody who walks about', () => {
    // Somebody goes from plinth to plinth and waits four minutes at each, and the others move meanwhile.
    let now = newStands(LISTENERS, random);
    const read = new Set<string>();
    for (let round = 0; round < 30 && read.size < 10; round++) {
      for (const plinth of LISTENERS.plinths) {
        if (isBare(LISTENERS, now, plinth.id)) read.add(plinth.id);
        for (let i = 0; i < LISTENERS.statues; i++) {
          const to = goesTo(LISTENERS, now, i, [plinth], random);
          if (to !== undefined) now = now.map((at, k) => (k === i ? to : at));
        }
      }
    }
    expect(read.size).toBe(10);
  });
});
