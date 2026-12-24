import { CAVES } from '@fishly/content';
import { TURNTURTLE_AT } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { iceLeft, mayTurn, NO_DEEDS, nextWarm } from './caves.ts';
import { chilled } from './rodKept.ts';
import { floorSpot, isOnHull, turnLasts, turtleAt, turtleWays } from './turtle.ts';
import { inside } from './walk.ts';

const { turtle, larder } = CAVES;
const { stirs, rolls, up, tires } = turtle;
const OVER = stirs + rolls;

describe('how Turnturtle lies', () => {
  it('goes over, stays up and goes back, by the seconds since her oars were pulled', () => {
    const phase = (since: number | undefined) => turtleAt(turtle, since).phase;
    expect(phase(undefined)).toBe('lies');
    expect(phase(0)).toBe('stirs');
    expect(phase(stirs + 0.1)).toBe('rolls');
    expect(phase(OVER)).toBe('up');
    expect(phase(OVER + up - tires + 1)).toBe('tires');
    expect(phase(OVER + up + 0.1)).toBe('returns');
    expect(phase(turnLasts(turtle))).toBe('lies');
  });

  it('is a boat from half way over to half way back, and never jumps on the way', () => {
    let before = turtleAt(turtle, 0);
    let changes = 0;
    for (let since = 0; since <= turnLasts(turtle) + 1; since += 0.1) {
      const now = turtleAt(turtle, since);
      expect(Math.abs(now.round - before.round)).toBeLessThan(0.1);
      expect(now.isUp).toBe(now.round >= 0.5);
      if (now.isUp !== before.isUp) changes++;
      before = now;
    }
    expect(changes).toBe(2);
  });

  it('holds neither set of walls against a page a moment behind', () => {
    const half = stirs + rolls / 2;
    expect(turtleWays(turtle, half - 3, 1.5)).toBe('lies');
    expect(turtleWays(turtle, half - 1, 1.5)).toBe('either');
    expect(turtleWays(turtle, half + 1, 1.5)).toBe('either');
    expect(turtleWays(turtle, half + 3, 1.5)).toBe('up');
    expect(turtleWays(turtle, half - 1)).toBe('lies');
  });

  it('stands everybody who was on her on her floor, out of the well and not far off', () => {
    let on = 0;
    for (let x = -26; x <= 26; x += 1) {
      for (let z = -16; z <= 12; z += 1) {
        const from = { x: TURNTURTLE_AT.x + x, z: TURNTURTLE_AT.z + z };
        if (!isOnHull(turtle, from.x, from.z)) continue;
        on++;
        const to = floorSpot(turtle, from, () => true);
        expect(inside(turtle.inside, to.x, to.z)).toBe(true);
        expect(inside(turtle.well, to.x, to.z)).toBe(false);
        expect(Math.hypot(to.x - from.x, to.z - from.z)).toBeLessThan(6);
      }
    }
    expect(on).toBeGreaterThan(200);
  });

  it('may be turned once a day, by whoever has set her right', () => {
    const mended = { ...NO_DEEDS, mended: true };
    expect(mayTurn(NO_DEEDS, 5_000, 1_000)).toBe(false);
    expect(mayTurn(mended, 5_000, 1_000)).toBe(true);
    expect(mayTurn({ ...mended, turnedAt: 4_500 }, 5_000, 1_000)).toBe(false);
    expect(mayTurn({ ...mended, turnedAt: 4_000 }, 5_000, 1_000)).toBe(true);
    // A clock that was set back shuts nobody out.
    expect(mayTurn({ ...mended, turnedAt: 9_000 }, 5_000, 1_000)).toBe(true);
  });
});

describe('the ice in the larder', () => {
  it('gives way to each warm thing once, in the order of the slate', () => {
    const ids = larder.things.map(({ id }) => id);
    const [first = '', second = ''] = ids;
    expect(iceLeft(CAVES, NO_DEEDS)).toBe(ids.length);
    expect(nextWarm(CAVES, NO_DEEDS)).toBeUndefined();
    const both = { ...NO_DEEDS, warm: [second, first] };
    expect(nextWarm(CAVES, both)?.id).toBe(first);
    expect(nextWarm(CAVES, { ...both, thawed: [first] })?.id).toBe(second);
    expect(iceLeft(CAVES, { ...both, thawed: ids })).toBe(0);
  });

  it('left a rod that warms to whoever stays in the cold, and forgets it indoors', () => {
    const chill = { seconds: 60, most: 5, each: {} };
    expect(chilled(chill, 0, 90, 'cold')).toBe(90);
    expect(chilled(chill, 290, 90, 'cold')).toBe(300);
    expect(chilled(chill, 90, 30, 'mild')).toBe(60);
    expect(chilled(chill, 10, 30, 'mild')).toBe(0);
    expect(chilled(chill, 300, 1, 'indoors')).toBe(0);
  });
});
