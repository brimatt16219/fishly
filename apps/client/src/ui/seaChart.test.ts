import { SEA, SEA_MAP } from '@fishly/content';
import { WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { PLANNED } from '../../../../packages/content/src/planned.ts';
import { toEdge } from './edge';
import { besidePlayer, clearOf, metresAway, placesAhead } from './SeaMarks';
import {
  arrowhead,
  CHART_COLORS,
  chartFrame,
  chartNumbers,
  drawChart,
  leavesOut,
  nameSpots,
  nearFrame,
  onChart,
  withPlayer,
} from './seaChart';

const walk = new WalkMap(SEA_MAP);
const landAt = (x: number, z: number) => walk.landAt(x, z);
const all = SEA.places.map((place) => place.id);

describe('the sea chart', () => {
  const frame = chartFrame(SEA);

  it('fits on a phone held upright, at two CSS pixels to one of its own', () => {
    expect(frame.width * 2).toBeLessThanOrEqual(340);
    expect(frame.height * 2).toBeLessThanOrEqual(400);
  });

  it('draws a place landed on as land, and one not yet as a ring', () => {
    const cellAt = (visited: readonly string[], x: number, z: number) => {
      const picture = drawChart(SEA, visited, landAt);
      const at = onChart(frame, x, z);
      return picture.cells[at.y * picture.width + at.x];
    };
    const reach = SEA.places.find((place) => place.id === 'frostspire-reach');
    if (!reach) throw new Error('No Reach');
    // Land of one kind or another, and not the sea or its shallows.
    const isLand = (colour = 0) => colour >= 5 && colour <= 8;
    const near = [
      [104, 42],
      [120, 62],
      [-8, 27],
      [-64, 38],
      [-60, -60],
      [-80, -76],
      [-130, -58],
    ] as const;
    const seen = (visited: readonly string[]) =>
      near.filter(([x, z]) => isLand(cellAt(visited, reach.x + x, reach.z + z))).length;
    expect(seen(all)).toBeGreaterThan(4);
    expect(seen(['lanternquay'])).toBe(0);
  });

  /** With the places still to be built where the plan has them (`packages/content/src/planned.ts`). */
  const whole = {
    ...SEA,
    places: [
      ...SEA.places,
      ...PLANNED.filter(({ id }) => !SEA.places.some((place) => place.id === id)).map(
        ({ id, name, x, z, radius }) => ({ id, name, note: name, x, z, radius }),
      ),
    ],
  };

  it.each([
    ['now', SEA],
    ['with every place that is planned', whole],
  ])('names or numbers each place, none over another: %s', (_when, sea) => {
    const all = chartFrame(sea);
    expect(all.width * 2).toBeLessThanOrEqual(340);
    expect(all.height * 2).toBeLessThanOrEqual(400);
    // Far out only the large are named, and home, which comes first.
    const isHome = (id: string) => Number(id === 'lanternquay');
    const marks = [...sea.places]
      .filter(({ id, radius }) => !leavesOut(all) || radius >= 60 || isHome(id))
      .sort((a, b) => isHome(b.id) - isHome(a.id) || b.radius - a.radius)
      .map(({ name, x, z, radius }) => ({
        name,
        ...(name === 'Lanternquay' && { short: 'Home' }),
        ...onChart(all, x, z),
        half: Math.max(5, Math.round(radius / all.metres)),
      }));
    const spots = nameSpots(marks, all.width, all.height);
    // Home is always written, and so are the largest, which players find their way by.
    expect(spots.some(({ text }) => ['Lanternquay', 'Home'].includes(text))).toBe(true);
    expect(spots.map(({ text }) => text)).toContain('Mistmere Fen');
    const numbers = spots.map(({ text }) => text).filter((text) => /^\d+$/.test(text));
    expect(numbers).toEqual(numbers.map((_, i) => `${i + 1}`));
    expect([...chartNumbers(sea).values()]).toEqual(numbers);
    spots.forEach((one, i) => {
      expect(one.x - one.wide / 2).toBeGreaterThanOrEqual(-1);
      expect(one.x + one.wide / 2).toBeLessThanOrEqual(all.width + 1);
      for (const other of spots.slice(i + 1)) {
        if (Math.abs(one.y - other.y) >= 9) continue;
        expect(Math.abs(one.x - other.x)).toBeGreaterThanOrEqual((one.wide + other.wide) / 2 - 1);
      }
    });
  });

  it('has room for every name in the part round the player', () => {
    for (const { x, z } of whole.places) {
      const near = nearFrame({ x, z });
      const beside = whole.places.filter((place) => {
        const at = onChart(near, place.x, place.z);
        return at.x >= 4 && at.y >= 4 && at.x < near.width - 4 && at.y < near.height - 4;
      });
      expect(beside.length).toBeGreaterThan(0);
      expect([...chartNumbers(whole, [], near).values()].length).toBeLessThanOrEqual(3);
    }
  });

  it('marks the small places without a name once the sea is too wide for all of them', () => {
    expect(leavesOut(chartFrame(whole))).toBe(true);
    const wide = chartFrame(whole);
    expect(chartNumbers(whole).size).toBeLessThanOrEqual(3);
    const cellAt = (visited: readonly string[], { x, z }: { x: number; z: number }) => {
      const picture = drawChart(whole, visited, landAt);
      const at = onChart(wide, x, z);
      return picture.cells[at.y * picture.width + at.x];
    };
    const sands = whole.places.find(({ id }) => id === 'cinderbloom-beds') ?? { x: 0, z: 0 };
    expect(cellAt(['lanternquay', 'cinderbloom-beds'], sands)).not.toBe(
      cellAt(['lanternquay'], sands),
    );
  });

  it('keeps that part still until the player has gone some way', () => {
    const first = nearFrame({ x: 0, z: 0 });
    expect(nearFrame({ x: 80, z: -60 }, first)).toBe(first);
    expect(nearFrame({ x: 200, z: 0 }, first)).not.toBe(first);
    expect(nearFrame({ x: 0, z: 0 }, chartFrame(SEA))).toEqual(first);
  });

  it('uses only its own colours', () => {
    const picture = withPlayer(frame, drawChart(SEA, all, landAt), { x: 0, z: 0, facing: 0 });
    expect(Math.max(...picture.cells)).toBeLessThan(CHART_COLORS.length);
  });

  it('keeps the player on the picture however far out they are', () => {
    const chart = drawChart(SEA, all, landAt);
    const far = withPlayer(frame, chart, { x: SEA.reach, z: -SEA.reach, facing: 1 });
    expect(far.cells).not.toEqual(chart.cells);
    expect(far.cells.length).toBe(chart.cells.length);
  });

  it('turns the arrowhead with the way the player faces', () => {
    const tip = (eighth: number) => {
      const { cells } = arrowhead(eighth);
      const row = (y: number) => [...cells.slice(y * 5, y * 5 + 5)].filter(Boolean).length;
      const column = (x: number) => [0, 1, 2, 3, 4].filter((y) => cells[y * 5 + x]).length;
      return { up: row(0), down: row(4), left: column(0), right: column(4) };
    };
    // The tip is the side with a single pixel.
    expect(tip(0).down).toBe(1);
    expect(tip(2).right).toBe(1);
    expect(tip(4).up).toBe(1);
    expect(tip(6).left).toBe(1);
    expect(tip(-2)).toEqual(tip(6));
  });
});

describe('the arrows to the islands near', () => {
  it('stand to one side rather than over the player on a phone', () => {
    const frame = { left: 8, right: 367, top: 190, bottom: 450 };
    const [x, y] = [187, 406];
    const box = { left: 130, right: 300, top: 392, bottom: 450 };
    expect(besidePlayer(box, frame, x, y)).toEqual({ ...box, left: 197, right: 367 });
    const leaning = { ...box, left: 60, right: 230 };
    expect(besidePlayer(leaning, frame, x, y)).toEqual({ ...box, left: 8, right: 178 });
    const above = { ...box, top: 200, bottom: 258 };
    expect(besidePlayer(above, frame, x, y)).toEqual(above);
  });

  it('always show the way home, however far', () => {
    for (const [x, z] of [
      [0, 80],
      [-282, 470],
      [0, 610],
      [600, 0],
    ] as const) {
      const ahead = placesAhead(SEA, x, z, 3);
      expect(ahead.length).toBeLessThanOrEqual(3);
      expect(ahead.map(({ name }) => name)).toContain('Lanternquay');
    }
  });

  it("always show where the player's map leads, too", () => {
    const names = placesAhead(SEA, 560, 0, 2, 'gullwing-bar').map(({ name }) => name);
    expect(names.sort()).toEqual(['Gullwing Bar', 'Lanternquay']);
  });

  it('are put away alongside a place', () => {
    for (const place of SEA.places) {
      // A large place is as near as its nearest side.
      const side = place.half?.[0] ?? place.radius;
      expect(placesAhead(SEA, place.x, place.z, 4)).toEqual([]);
      expect(placesAhead(SEA, place.x + side + 5, place.z, 4)).toEqual([]);
      expect(placesAhead(SEA, place.x + side + 40, place.z, 4)).not.toEqual([]);
    }
  });

  it('say distances in tens of metres', () => {
    expect(metresAway(3)).toBe('10 m');
    expect(metresAway(247)).toBe('250 m');
  });

  it('stand where the way there leaves the screen', () => {
    const frame = { left: 0, right: 100, top: 0, bottom: 200 };
    expect(toEdge(frame, 550, 100)).toEqual({ x: 100, y: 100 });
    expect(toEdge(frame, 50, -900)).toEqual({ x: 50, y: 0 });
  });

  it('do not lie over one another', () => {
    const frame = { left: 0, right: 300, top: 0, bottom: 300 };
    const box = { left: 200, right: 300, top: 100, bottom: 130 };
    const placed = [box];
    for (let i = 0; i < 3; i++) {
      const next = clearOf(placed, box, frame);
      for (const other of placed) {
        expect(next.top >= other.bottom || next.bottom <= other.top).toBe(true);
      }
      placed.push(next);
    }
  });
});
