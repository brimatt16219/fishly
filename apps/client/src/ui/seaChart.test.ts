import { SEA, SEA_MAP } from '@fishly/content';
import { WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { PLANNED } from '../../../../packages/content/src/planned.ts';
import { toEdge } from './edge';
import { besidePlayer, clearOf, metresAway, placesAhead } from './SeaMarks';
import {
  arrowhead,
  CHART_COLORS,
  ChartSheet,
  chartSteps,
  type Known,
  LEAST_ACROSS,
  onChart,
  placePicture,
  putPlayer,
  putRose,
  putSign,
  viewAt,
} from './seaChart';

const walk = new WalkMap(SEA_MAP);
const landAt = (x: number, z: number) => walk.landAt(x, z);
/** The room there is for it, in its own pixels: on a phone held upright, and on a computer. */
const PHONE = { width: 180, height: 350 };
const DESKTOP = { width: 390, height: 255 };

describe('the sea chart', () => {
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
  const drawnAs = (known: Known, id: string, metres = 8) => {
    const place = SEA.places.find((one) => one.id === id);
    if (!place) throw new Error(`No ${id}`);
    return placePicture(place, landAt, metres, known);
  };

  it.each([
    ['now', SEA],
    ['with every place that is planned', whole],
  ])('shows every place at its first step and has two nearer ones: %s', (_when, sea) => {
    for (const room of [PHONE, DESKTOP]) {
      const steps = chartSteps(sea, room.width, room.height);
      expect(steps).toHaveLength(3);
      expect(steps).toEqual([...steps].sort((a, b) => b - a));
      const metres = steps[0] ?? 1;
      const view = viewAt(sea, { x: 0, z: 0 }, { ...room, metres });
      for (const place of sea.places) {
        const { x, y } = onChart(sea, metres, place);
        expect(x - view.left).toBeGreaterThan(3);
        expect(y - view.top).toBeGreaterThan(3);
        expect(x - view.left).toBeLessThan(room.width - 3);
        expect(y - view.top).toBeLessThan(room.height - 3);
      }
    }
  });

  it('draws no place over another, however small they are drawn', () => {
    const metres = chartSteps(SEA, PHONE.width, PHONE.height)[0] ?? 8;
    SEA.places.forEach((one, i) => {
      for (const other of SEA.places.slice(i + 1)) {
        const apart = Math.hypot(one.x - other.x, one.z - other.z) / metres;
        const half = ({ radius }: { radius: number }) =>
          Math.max(LEAST_ACROSS / 2, radius / metres);
        expect(apart, `${one.id} and ${other.id}`).toBeGreaterThan(half(one) + half(other));
      }
    });
  });

  it('draws a place landed on in its colours, and one not yet as one dark shape', () => {
    for (const { id } of SEA.places) {
      const colours = (known: Known) => new Set(drawnAs(known, id).sprite.cells);
      const [landed, seen] = [colours('landed'), colours('seen')];
      // Nothing, the shape and its rim.
      expect(seen.size, id).toBe(3);
      expect(landed.size, id).toBeGreaterThan(3);
      const dark = [...seen].filter(Boolean);
      expect(dark.some((colour) => landed.has(colour))).toBe(false);
    }
  });

  it('gives each place an outline of its own', () => {
    const shapes = SEA.places.map(({ id }) => drawnAs('seen', id).sprite.cells.join(''));
    expect(new Set(shapes).size).toBe(shapes.length);
  });

  it('says of a mist only that it is there', () => {
    const { cells } = drawnAs('unheard', 'mistmere-fen').sprite;
    expect(new Set(cells).size).toBe(2);
  });

  it('keeps a spot on the same pixel however the chart is dragged', () => {
    const sheet = new ChartSheet(SEA, landAt, () => 'landed', 8);
    const first = viewAt(SEA, { x: 0, z: 0 }, { width: 100, height: 100, metres: 8 });
    const next = { ...first, left: first.left + 7, top: first.top - 5 };
    const [a, b] = [sheet.draw(first), sheet.draw(next)];
    for (const [x, y] of [
      [20, 20],
      [50, 60],
      [80, 33],
    ] as const) {
      expect(b.cells[(y + 5) * 100 + x - 7]).toBe(a.cells[y * 100 + x]);
    }
  });

  it('stays over the sea there is when it is dragged away', () => {
    const size = { width: 100, height: 100, metres: 4 };
    const far = viewAt(SEA, { x: 9_999, z: 9_999 }, size);
    expect(viewAt(SEA, { x: 99_999, z: 99_999 }, size)).toEqual(far);
  });

  it('moves what stands on a small place outwards with it, and leaves the open sea', () => {
    const place = SEA.places.find(({ id }) => id === 'stopclock');
    if (!place) throw new Error('No Stopclock');
    const middle = onChart(SEA, 8, place);
    const shore = onChart(SEA, 8, { x: place.x + place.radius, z: place.z });
    expect(shore.x - middle.x).toBeGreaterThan(place.radius / 8 + 2);
    expect(onChart(SEA, 8, { x: 80, z: -90 })).toEqual({ x: 10, y: -12 });
  });

  it('uses only its own colours', () => {
    const view = viewAt(SEA, { x: 0, z: 0 }, { ...PHONE, metres: 8 });
    const picture = new ChartSheet(SEA, landAt, () => 'landed', 8).draw(view);
    putRose(picture);
    putSign(picture, 'home', { x: 20, y: 20 });
    putPlayer(picture, { x: 5, y: 5 }, 0);
    expect(Math.max(...picture.cells)).toBeLessThan(CHART_COLORS.length);
    expect(Math.min(...picture.cells)).toBeGreaterThan(0);
  });

  it('keeps the player on the picture however far out they are', () => {
    const view = viewAt(SEA, { x: 0, z: 0 }, { ...PHONE, metres: 8 });
    const sheet = new ChartSheet(SEA, landAt, () => 'landed', 8);
    const [picture, before] = [sheet.draw(view), sheet.draw(view)];
    putPlayer(picture, { x: 5_000, y: -5_000 }, 1);
    expect(picture.cells).not.toEqual(before.cells);
    expect(picture.cells.length).toBe(before.cells.length);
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
