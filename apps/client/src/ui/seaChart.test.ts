import { SEA, SEA_MAP } from '@fishly/content';
import { WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { toEdge } from './edge';
import { besidePlayer, clearOf, metresAway, placesAhead } from './SeaMarks';
import {
  arrowhead,
  CHART_COLORS,
  chartFrame,
  chartName,
  drawChart,
  METRES_PER_PIXEL,
  nameSpots,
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
    const sands = SEA.places.find((place) => place.id === 'gullwing-bar');
    if (!sands) throw new Error('No sandbar');
    expect(cellAt(all, sands.x, sands.z)).toBe(5);
    expect(cellAt(['lanternquay'], sands.x, sands.z)).not.toBe(5);
  });

  it('writes no name over another, and none over a place', () => {
    const marks = SEA.places.map((place) => ({ ...place, name: chartName(SEA, place) }));
    const drawn = marks.map(({ name, x, z, radius }) => ({
      name,
      ...onChart(frame, x, z),
      half: Math.max(5, Math.round(radius / METRES_PER_PIXEL)),
    }));
    const spots = nameSpots(drawn, frame.width, frame.height);
    expect(spots[0]).toBeDefined();
    // Most have room for theirs. The rest are in the list under the chart.
    expect(spots.filter(Boolean).length).toBeGreaterThan(marks.length * 0.6);
    spots.forEach((one, i) => {
      if (!one) return;
      expect(one.x - one.wide / 2).toBeGreaterThanOrEqual(-1);
      expect(one.x + one.wide / 2).toBeLessThanOrEqual(frame.width + 1);
      for (const other of spots.slice(i + 1)) {
        if (!other || Math.abs(one.y - other.y) >= 9) continue;
        expect(Math.abs(one.x - other.x)).toBeGreaterThanOrEqual((one.wide + other.wide) / 2 - 1);
      }
    });
  });

  it('uses only its own colours', () => {
    const picture = withPlayer(SEA, drawChart(SEA, all, landAt), { x: 0, z: 0, facing: 0 });
    expect(Math.max(...picture.cells)).toBeLessThan(CHART_COLORS.length);
  });

  it('keeps the player on the picture however far out they are', () => {
    const chart = drawChart(SEA, all, landAt);
    const far = withPlayer(SEA, chart, { x: SEA.reach, z: -SEA.reach, facing: 1 });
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
      expect(placesAhead(SEA, place.x, place.z, 4)).toEqual([]);
      expect(placesAhead(SEA, place.x + place.radius + 5, place.z, 4)).toEqual([]);
      expect(placesAhead(SEA, place.x + place.radius + 40, place.z, 4)).not.toEqual([]);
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
