import { type GearGives, PUZZLES, SEA, SEA_MAP } from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  broughtBy,
  holeFor,
  IceGrid,
  litWater,
  nextWhite,
  oilNeeded,
  readFrostRequest,
  sawnAt,
  sawProblem,
  slideAt,
  whiteAt,
} from './frost.ts';
import { gearOf, type Moment } from './gear.ts';
import { drawnOrder } from './quests.ts';
import { reelResult, reelSetup, startReel, stepReel } from './reel.ts';
import { WalkMap } from './walk.ts';
import { weatherKind } from './weather.ts';

/** Frostspire Reach: what follows from the hour, its ice, the frost at the bar, and the way up him. */
const RULES = CONTENT.frost;
const grid = new IceGrid(RULES);
const { lake } = RULES;

describe('the hours of the Reach', () => {
  it('has the snow wake, come down and lie a while, four times a day', () => {
    expect(slideAt(RULES, 10).state).toBe('still');
    expect(slideAt(RULES, 10.8).state).toBe('wakes');
    expect(slideAt(RULES, 11.1)).toMatchObject({ state: 'goes' });
    expect(slideAt(RULES, 11.9).state).toBe('still');
    expect(broughtBy(RULES, 11.1)).toBeUndefined();
    expect(broughtBy(RULES, 12.8)).toBeCloseTo(1);
    // Over midnight as over noon.
    expect(slideAt(RULES, 23.5).state).toBe('goes');
    expect(broughtBy(RULES, 0.8)).toBeCloseTo(1);
  });

  it('has the blizzard come and go by degrees', () => {
    expect(whiteAt(RULES, 12)).toBe(0);
    expect(whiteAt(RULES, 13.58)).toBeGreaterThan(0);
    expect(whiteAt(RULES, 13.58)).toBeLessThan(1);
    expect(whiteAt(RULES, 14.5)).toBe(1);
    expect(whiteAt(RULES, 15.6)).toBe(0);
    expect(nextWhite(RULES, 23)).toBeCloseTo(3);
  });
});

describe('the ice', () => {
  it('is rubbed in squares round where one stands, never off the lake or over what is kept', () => {
    const free = { x: lake.x + 6, z: lake.z + 6 };
    const squares = grid.round(free.x, free.z, lake.rubs);
    expect(squares.length).toBeGreaterThan(6);
    for (const square of squares) {
      const { x, z } = grid.middle(square);
      expect(grid.at(x, z)).toBe(square);
      expect(grid.covers(x, z)).toBe(true);
    }
    const [kept] = lake.avoid;
    if (!kept) throw new Error('Nothing is kept');
    expect(grid.round(kept.x, kept.z, 0.6)).toEqual([]);
  });

  it('is sawn a step before one, and not at its shore, over what is kept, or by another hole', () => {
    const at = sawnAt(RULES, lake.x, lake.z, 0);
    expect(at).toEqual({ x: lake.x, z: lake.z + RULES.hole.ahead });
    expect(sawProblem(RULES, grid, [], at.x, at.z)).toBeUndefined();
    expect(sawProblem(RULES, grid, [{ x: at.x + 1, z: at.z }], at.x, at.z)).toBe('near');
    expect(sawProblem(RULES, grid, [], lake.x + 60, lake.z)).toBe('edge');
    const [kept] = lake.avoid;
    expect(sawProblem(RULES, grid, [], kept?.x ?? 0, kept?.z ?? 0)).toBe('kept');
  });

  it('has a line go into the hole one looks at', () => {
    const holes = [
      { id: 1, x: 0, z: 3 },
      { id: 2, x: 3, z: 0 },
      { id: 3, x: 0, z: 30 },
    ];
    expect(holeFor(RULES, holes, 0, 0, 0)?.id).toBe(1);
    expect(holeFor(RULES, holes, 0, 0, Math.PI / 2)?.id).toBe(2);
    expect(holeFor(RULES, holes, 0, 0, Math.PI)).toBeUndefined();
  });
});

describe('the lantern', () => {
  it('makes another water of the pool while it burns, and takes more oil the more there are', () => {
    const pool = { area: RULES.area, habitat: RULES.lantern.pool };
    expect(litWater(RULES, pool, false)).toBe(pool);
    expect(litWater(RULES, pool, true).habitat).toBe(RULES.lantern.becomes);
    const other = { area: RULES.area, habitat: 'rime-lake' };
    expect(litWater(RULES, other, true)).toBe(other);
    expect(oilNeeded(RULES, 1)).toBe(RULES.lantern.fills.least);
    expect(oilNeeded(RULES, 40)).toBe(RULES.lantern.fills.most);
  });

  it('hears only what a page may ask', () => {
    expect(readFrostRequest({ type: 'light' })).toEqual({ type: 'light' });
    expect(readFrostRequest({ type: 'saw', facing: Number.NaN })).toBeUndefined();
    expect(readFrostRequest({ type: 'melt' })).toBeUndefined();
    expect(readFrostRequest('saw')).toBeUndefined();
  });
});

describe('frost at the bar', () => {
  const RATE = CONTENT.reel.stepsPerSecond;
  const setup = reelSetup(
    1,
    { lure: 0, luck: 0, control: 30, calm: 30, strength: 100 },
    CONTENT.reel,
    { fill: 0.1, start: 0.4, drain: 0, slack: 1, strike: 0, frost: { seconds: 2, melts: 2 } },
  );
  /** With the bar on the fish or off it, and a hand that works the reel or lies still. */
  const play = (
    state: ReturnType<typeof startReel>,
    seconds: number,
    on: boolean,
    works = true,
  ) => {
    for (let i = 0; i < seconds * RATE; i++) {
      const holding = works && i % 8 < 4;
      stepReel(state, setup, on ? state.bar : state.bar > 0.5 ? 0 : 1, holding);
    }
  };

  it('takes a fish after so many seconds on it, and then for good', () => {
    const state = startReel(setup);
    play(state, 1, true);
    expect(state.frost).toBeCloseTo(0.5, 1);
    play(state, 1.1, true);
    expect(state.frost).toBe(1);
    play(state, 1, false);
    expect(state.frost).toBe(1);
  });

  it('melts off it, faster than it came', () => {
    const state = startReel(setup);
    play(state, 1, true);
    play(state, 0.3, false);
    expect(state.frost).toBeLessThan(0.25);
  });

  it('gives nothing to a reel that nobody works', () => {
    const state = startReel(setup);
    // It is helped for a moment, as with everything that gear gives at the reel, and no longer.
    play(state, 8, true, false);
    expect(state.frost).toBeLessThan(1);
  });

  it('counts only for a fish that is landed, and is not told of any other rod', () => {
    const state = startReel(setup);
    play(state, 3, true);
    expect(reelResult(state, setup).frosted).toBe(false);
    state.outcome = 'landed';
    expect(reelResult(state, setup).frosted).toBe(true);
    const plain = { ...setup };
    delete plain.frost;
    expect(reelResult(state, plain)).not.toHaveProperty('frosted');
  });

  it('is there in the waters of the Reach alone', () => {
    const rod = CONTENT.rods.find(({ id }) => id === 'slowfrost-rod');
    if (!rod) throw new Error('No Slowfrost');
    const at: Moment = {
      area: 'frostspire-reach',
      time: 'day',
      sky: weatherKind(CONTENT.weather, 'clear'),
      streak: 0,
    };
    const worn = { rod, enchants: [] as { gives: GearGives }[], charms: [] };
    expect(gearOf(worn, at).frost?.coat).toBe('rimeclad');
    expect(gearOf(worn, at).reel.frost).toBeDefined();
    const home = gearOf(worn, { ...at, area: 'lanternquay' });
    expect(home.frost).toBeUndefined();
    expect(home.reel.frost).toBeUndefined();
  });
});

describe('a tune of one’s own', () => {
  it('is the same for one player always, holds every piece once, and differs between players', () => {
    const pieces = PUZZLES.find(({ sings }) => sings)?.pieces.length ?? 0;
    expect(pieces).toBe(6);
    const mine = drawnOrder('player one', 'marrow-cells', pieces);
    expect(drawnOrder('player one', 'marrow-cells', pieces)).toEqual(mine);
    expect([...mine].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    const all = new Set(
      Array.from({ length: 40 }, (_, i) => drawnOrder(`p${i}`, 'marrow-cells', pieces).join()),
    );
    expect(all.size).toBeGreaterThan(30);
  });
});

describe('the way up him', () => {
  const place = SEA.places.find(({ id }) => id === 'frostspire-reach');
  if (!place) throw new Error('No Reach');
  const walk = new WalkMap(SEA_MAP);
  const at = (x: number, z: number) => ({ x: place.x + x, z: place.z + z });

  it('is walked from the quay to the pool in his hand', () => {
    const way: [string, number, number][] = [
      ['the shelf', 136, 82],
      ['the welt', 121, 60],
      ['the ankle', 92, 26],
      ['the gate', 62, 27],
      ['the pillar', 30, 26],
      ['the far bank', -8, 27],
      ['the lake', -52, 40],
      ['the doors', -80, 22],
      ['the foot of the arm', -56, -15],
      ['the first shelf', -66, -32],
      ['the second shelf', -72, -56],
      ['the third shelf', -62, -76],
      ['the wrist', -112, -56],
      ['the palm', -124.3, -52],
    ];
    let from = at(138.4, 87.6);
    for (const [name, x, z] of way) {
      const to = at(x, z);
      expect(walk.route(from, to, 0.5, 200), name).toBeDefined();
      from = to;
    }
  });

  it('has as much on every part of it as a dense area has', () => {
    const coral = ISLETS.find(({ id }) => id === 'coral-steps');
    const dense = ((coral?.things.length ?? 0) + (coral?.lamps.length ?? 0)) / 7800;
    for (const { part, things, lamps, land } of ISLETS.filter(
      ({ part }) => part?.of === place.id,
    )) {
      const ground = Object.values(land).reduce((sum, outline) => {
        const twice = outline.reduce((all, [x, z], i) => {
          const [nx = 0, nz = 0] = outline[(i + 1) % outline.length] ?? [];
          return all + x * nz - nx * z;
        }, 0);
        return sum + Math.abs(twice) / 2;
      }, 0);
      expect((things.length + lamps.length) / ground, part?.box.join()).toBeGreaterThan(
        dense * 0.3,
      );
    }
  });
});
