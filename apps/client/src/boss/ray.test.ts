import { WEATHERBACK } from '@fishly/content';
import type { LineAttack, Mark } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { bossLines } from './bookPage';
import { drawLine } from './drawLine';
import { drawGlass, drawWeathers, RAY_ART } from './rayArt';
import { SeaMarks } from './SeaMarks';

const { speed, span } = WEATHERBACK.foam;
const wave = (id: number, lands: number, angle = 0): Mark => ({
  ...{ id, kind: 'foam', x: 100, z: 200, angle },
  ...{ size: WEATHERBACK.marks.foam.size, lands, warning: 5, lasts: 0 },
});

describe('the Weatherback on the page', () => {
  it('tells how long a wave still takes to a spot, before and behind its middle', () => {
    const marks = new SeaMarks(() => {});
    marks.add([wave(1, 7)], 50);
    expect(marks.nextFoam(50, { x: 100, z: 200 })?.left).toBeCloseTo(7);
    // It runs towards larger z, so whoever is farther along meets it later.
    expect(marks.nextFoam(50, { x: 100, z: 200 + speed })?.left).toBeCloseTo(8);
    expect(marks.nextFoam(50, { x: 130, z: 200 - speed })?.left).toBeCloseTo(6);
    expect(marks.nextFoam(58, { x: 100, z: 200 })).toBeUndefined();
  });

  it('tells of the nearer of two waves, and forgets them once they are through', () => {
    const marks = new SeaMarks(() => {});
    marks.add([wave(1, 7), wave(2, 13)], 0);
    expect(marks.nextFoam(0, { x: 100, z: 200 })?.mark.id).toBe(1);
    marks.update(8, 8, false);
    expect(marks.nextFoam(8, { x: 100, z: 200 })?.mark.id).toBe(2);
    marks.update(13 + span / speed + 1, 0, false);
    expect(marks.nextFoam(13, { x: 100, z: 200 + span * 3 })).toBeUndefined();
  });

  it('shows on the bar which way a gust blows, and that it blows', () => {
    const gust = (low: number, high: number, from: number): LineAttack => ({
      ...{ kind: 'gust', shown: 10, from, until: 120, low, high },
    });
    const drawn = (attacks: LineAttack[]) =>
      JSON.stringify(
        drawLine(
          120,
          {
            bar: 0.4,
            width: 0.25,
            mark: 0.5,
            grip: 1,
            inside: true,
            held: false,
            attacks,
            step: 60,
          },
          false,
          RAY_ART.pulled,
        ),
      );
    const looks = [[], [gust(0, 1, 30)], [gust(1, 0, 30)], [gust(0, 1, 90)]].map(drawn);
    expect(new Set(looks).size).toBe(4);
  });

  it('draws its meter and its three weathers, and hides them until it is met', () => {
    expect(JSON.stringify(drawGlass(0.2))).not.toBe(JSON.stringify(drawGlass(0.7)));
    expect(JSON.stringify(drawWeathers(true))).not.toBe(JSON.stringify(drawWeathers(false)));
    expect(bossLines(WEATHERBACK, undefined).length).toBeGreaterThan(0);
  });
});
