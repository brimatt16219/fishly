import { INSIDE_ROOMS, INSIDES, inRoom, RAIN_IDS, SEA_MAP, TEMPLE } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { type Done, isOpen, thresholdsOf } from './insides.ts';
import {
  allBack,
  dialsRight,
  markAt,
  newTemple,
  platesRead,
  readRains,
  readTempleRequest,
  stoneAt,
  strike,
  type TempleAnswers,
  type TempleState,
  templeAnswers,
  threadsRight,
  tiltThread,
  tread,
  wheelWater,
  writeRains,
} from './temple.ts';
import { WalkMap } from './walk.ts';

/** The five rooms of the temple of Swelter: each can be done by everybody, and no two are asked the same. */
const PLAYERS = Array.from({ length: 200 }, (_, i) => `player-${i}`);
const { drizzle, steam, downpour, dew } = TEMPLE;
const fresh = (owner: string): { answers: TempleAnswers; state: TempleState } => {
  const answers = templeAnswers(TEMPLE, owner);
  return { answers, state: newTemple(TEMPLE, answers) };
};
const middleOf = (stone: number) => ({
  x: drizzle.first.x + (stone % drizzle.columns) * drizzle.size,
  z: drizzle.first.z - Math.floor(stone / drizzle.columns) * drizzle.size,
});
/** The way over the floor from one stone that does not ring to the next, never aslant. */
function wayOver({ rings }: TempleAnswers): number[] {
  const { columns, rows } = drizzle;
  const starts = Array.from({ length: columns }, (_, i) => i).filter((i) => !rings[i]);
  const queue = starts.map((at) => [at]);
  const seen = new Set(starts);
  for (let way = queue.shift(); way; way = queue.shift()) {
    const at = way.at(-1) ?? 0;
    if (at >= columns * (rows - 1)) return way;
    const near = [
      at + columns,
      ...(at % columns > 0 ? [at - 1] : []),
      ...(at % columns < columns - 1 ? [at + 1] : []),
    ];
    for (const next of near) {
      if (rings[next] !== false || seen.has(next)) continue;
      seen.add(next);
      queue.push([...way, next]);
    }
  }
  return [];
}

describe('what the temple asks', () => {
  it('is the same for a player whenever they come, and another thing for another', () => {
    expect(templeAnswers(TEMPLE, 'a')).toEqual(templeAnswers(TEMPLE, 'a'));
    const different = (what: keyof TempleAnswers) =>
      new Set(PLAYERS.map((owner) => templeAnswers(TEMPLE, owner)[what].join())).size;
    expect(different('rings')).toBeGreaterThan(120);
    expect(different('marks')).toBeGreaterThan(120);
    expect(different('plates')).toBeGreaterThan(60);
    expect(different('hangs')).toBe(2 ** dew.pegs.length);
  });

  it('is never done before anybody has touched it', () => {
    for (const owner of PLAYERS) {
      const { answers, state } = fresh(owner);
      expect(dialsRight(answers, state)).toBe(false);
      expect(threadsRight(answers, state)).toBe(false);
      for (const [i, figure] of answers.plates.entries()) expect(state.dials[i]).not.toBe(figure);
    }
  });
});

describe('drizzle', () => {
  it('lets everybody over who walks on the stones that do not ring', () => {
    for (const owner of PLAYERS) {
      const { answers, state } = fresh(owner);
      const way = wayOver(answers);
      expect(way.length, owner).toBeGreaterThanOrEqual(drizzle.rows);
      const from = middleOf(way[0] ?? 0);
      for (const at of way.map(middleOf)) {
        // Half way between two is a seam, and harmless.
        expect(tread(TEMPLE, answers, state, (from.x + at.x) / 2, (from.z + at.z) / 2)).not.toBe(
          'rang',
        );
        expect(tread(TEMPLE, answers, state, at.x, at.z)).not.toBe('rang');
        Object.assign(from, at);
      }
      expect(state.rows).toBe(drizzle.rows);
      expect(tread(TEMPLE, answers, state, from.x, drizzle.over - 0.3)).toBe('over');
    }
  });

  it('has whoever steps on one that rings begin again', () => {
    const { answers, state } = fresh('a');
    const [first = 0] = wayOver(answers);
    const { x, z } = middleOf(first);
    expect(tread(TEMPLE, answers, state, x, z)).toBe('on');
    const loud = middleOf(answers.rings.indexOf(true));
    expect(tread(TEMPLE, answers, state, loud.x, loud.z)).toBe('rang');
    expect(state.rows).toBe(0);
  });

  it('is not got over along the seams, nor from the other side', () => {
    const { answers, state } = fresh('a');
    const seam = drizzle.first.x + drizzle.size / 2;
    for (let z = drizzle.first.z + 1; z > drizzle.over - 1; z -= 0.1) {
      expect(tread(TEMPLE, answers, state, seam, z)).toBeUndefined();
    }
    const way = wayOver(answers).reverse().map(middleOf);
    for (const { x, z } of way) tread(TEMPLE, answers, state, x, z);
    expect(state.rows).toBeLessThan(drizzle.rows);
    expect(tread(TEMPLE, answers, state, seam, drizzle.over - 0.5)).toBeUndefined();
  });

  it('has every stone where a foot can stand', () => {
    const walk = new WalkMap(SEA_MAP);
    for (let stone = 0; stone < drizzle.columns * drizzle.rows; stone++) {
      const { x, z } = middleOf(stone);
      expect(walk.fits(x, z), `${stone}`).toBe(true);
      expect(stoneAt(TEMPLE, x, z)?.stone).toBe(stone);
    }
  });
});

describe('downpour', () => {
  it('shows one figure at each height, and opens to them from the lowest up', () => {
    const { answers, state } = fresh('a');
    expect(markAt(answers, state)).toBeNull();
    const seen = Array.from({ length: downpour.marks }, (_, i) =>
      markAt(answers, { ...state, level: i + 1 }),
    );
    expect(seen).toEqual(answers.marks);
    expect(new Set(seen).size).toBe(downpour.marks);
    const came = seen.map((figure) => strike(answers, state, figure ?? 0));
    expect(came).toEqual([...seen.slice(1).map(() => 'on'), 'done']);
  });

  it('begins again at a wrong one, which may be the first again', () => {
    const { answers, state } = fresh('a');
    const [first = 0, second = 0, third = 0] = answers.marks;
    strike(answers, state, first);
    strike(answers, state, second);
    // Touching one twice is no mistake.
    expect(strike(answers, state, second)).toBe('on');
    const other = downpour.stones.findIndex((_, i) => !answers.marks.includes(i));
    expect(strike(answers, state, other)).toBe('wrong');
    expect(state.struck).toEqual([]);
    strike(answers, state, first);
    expect(strike(answers, state, third)).toBe('wrong');
  });
});

describe('steam', () => {
  it('can be read plate by plate, but never with a vent open on both sides', () => {
    const { answers, state } = fresh('a');
    expect(platesRead(answers, state)).toEqual(answers.plates.map(() => null));
    const read = new Map<number, number>();
    for (const vent of steam.vents.keys()) {
      const open = steam.vents.map((_, i) => i === vent);
      platesRead(answers, { open }).forEach((figure, i) => {
        if (figure !== null) read.set(i, figure);
      });
    }
    expect(steam.plates.map((_, i) => read.get(i))).toEqual(answers.plates);
    expect(platesRead(answers, { open: steam.vents.map(() => true) })).toEqual(
      answers.plates.map(() => null),
    );
  });

  it('has each plate between its two vents', () => {
    steam.plates.forEach((plate, i) => {
      const away = steam.vents.map(({ x, z }) => Math.hypot(plate.x - x, plate.z - z));
      const nearest = [...away.keys()].sort((a, b) => (away[a] ?? 0) - (away[b] ?? 0)).slice(0, 2);
      expect(nearest.sort()).toEqual([i, (i + 1) % steam.vents.length].sort());
    });
  });
});

describe('dew', () => {
  it('runs together for everybody who begins at the top', () => {
    for (const owner of PLAYERS) {
      const { answers, state } = fresh(owner);
      for (const thread of dew.pegs.keys()) {
        if (state.tilts[thread] !== answers.hangs[thread]) tiltThread(state, thread);
      }
      expect(threadsRight(answers, state)).toBe(true);
    }
  });
});

describe('what is kept of it', () => {
  it('are the rains, and the wheel once all five are back', () => {
    expect(readRains([])).toEqual({ back: [], wheel: null });
    expect(readRains(['steam', 'hail', 'wheel:dew'])).toEqual({ back: ['steam'], wheel: null });
    const all = readRains([...RAIN_IDS]);
    expect(all.wheel).toBe('drizzle');
    expect(allBack(all)).toBe(true);
    expect(readRains(writeRains({ ...all, wheel: 'dew' })).wheel).toBe('dew');
  });

  it('makes the cistern another water for each rain, and touches no other', () => {
    const cistern = { area: 'swelter', habitat: 'cistern' };
    const waters = RAIN_IDS.map((rain) => wheelWater(TEMPLE, cistern, rain).habitat);
    expect(new Set(waters).size).toBe(RAIN_IDS.length);
    expect(wheelWater(TEMPLE, cistern, null)).toEqual(cistern);
    const basin = { area: 'swelter', habitat: 'basin' };
    expect(wheelWater(TEMPLE, basin, 'dew')).toEqual(basin);
  });

  it('opens the way on out of each room by its own rain, and the rest by all five', () => {
    const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
    const nothing: Done = { records: [], places: [] };
    const open = (id: string, done: Done): boolean => {
      const door = doors.find((one) => one.door.id === id && one.side === 'a');
      if (!door) throw new Error(id);
      return isOpen(door, done);
    };
    for (const rain of RAIN_IDS) {
      expect(open(`asking-${rain}`, nothing)).toBe(true);
      expect(open(`hall-${rain}`, nothing)).toBe(false);
      expect(open(`hall-${rain}`, { ...nothing, rains: [rain] })).toBe(true);
    }
    for (const id of ['asking-house', 'asking-cave', 'behind-the-fall']) {
      expect(open(id, { ...nothing, rains: RAIN_IDS.slice(1) })).toBe(false);
      expect(open(id, { ...nothing, rains: RAIN_IDS })).toBe(true);
    }
  });
});

describe('what a page may ask', () => {
  it('is a hand on something that is there, or nothing', () => {
    expect(readTempleRequest({ type: 'chain', up: true })).toEqual({ type: 'chain', up: true });
    expect(readTempleRequest({ type: 'dial', at: 2 })).toEqual({ type: 'dial', at: 2 });
    expect(readTempleRequest({ type: 'wheel', rain: 'dew' })).toBeDefined();
    for (const bad of [
      null,
      { type: 'chain' },
      { type: 'stone', at: -1 },
      { type: 'stone', at: 1.5 },
      { type: 'vent', at: 40 },
      { type: 'wheel', rain: 'hail' },
      { type: 'solve' },
    ]) {
      expect(readTempleRequest(bad)).toBeUndefined();
    }
  });

  it('lies in the room it belongs to', () => {
    const middle = inRoom('steam-room', 0, 0);
    for (const { x, z } of [...steam.vents, ...steam.plates, ...steam.dials]) {
      expect(Math.hypot(x - middle.x, z - middle.z)).toBeLessThan(5.5);
    }
  });
});
