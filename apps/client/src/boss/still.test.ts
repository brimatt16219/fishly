import { STILL_ON_LINE } from '@fishly/content';
import { bedMark, bedMetres, bedOut } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { drawDeep } from '../ui/FishingHud';
import { Lowering } from './Lowering';
import { fingerAt } from './Still';
import { drawNight, STILL_ART } from './stillArt';

const { marks } = STILL_ON_LINE.depths;
const line = () =>
  new Lowering({
    names: marks.map(({ name }) => name),
    out: (seconds) => bedOut(STILL_ON_LINE, seconds),
    mark: (out) => bedMark(STILL_ON_LINE, out),
    metres: (out) => bedMetres(STILL_ON_LINE, out),
  });

describe('a line that is let down for something great', () => {
  it('runs while the button is held, and gives the mark where it was let go', () => {
    const lowering = line();
    lowering.begin(10, { lies: 2 });
    let now = 10;
    while (lowering.gauge?.mark !== 2) {
      now += 1 / 60;
      expect(lowering.update(now, true, { lies: 2 })).toBeUndefined();
    }
    const out = lowering.update(now, false);
    expect(bedMark(STILL_ON_LINE, out ?? 0)).toBe(2);
    expect(lowering.isOn).toBe(false);
    expect(lowering.update(now + 1, false)).toBeUndefined();
  });

  it('stops at the last mark, and gives nothing once it is stopped', () => {
    const lowering = line();
    lowering.begin(0);
    lowering.update(60, true);
    expect(lowering.gauge).toMatchObject({ out: 1, mark: marks.length - 1 });
    lowering.stop();
    expect(lowering.update(61, false)).toBeUndefined();
  });

  it('shows on its gauge where the fish lies, and where nothing is', () => {
    const lowering = line();
    lowering.begin(0);
    const plain = lowering.gauge;
    if (!plain) throw new Error('No gauge');
    const seen = [plain, { ...plain, lies: 3 }, { ...plain, not: [0, 1] }].map((gauge) =>
      drawDeep(gauge).cells.join(),
    );
    expect(new Set(seen).size).toBe(3);
  });
});

it('draws a finger from before it lands until it has gone up again', () => {
  expect(fingerAt(0.8)).toBeUndefined();
  expect(fingerAt(0.4)).toBeGreaterThan(fingerAt(0.1) ?? 9);
  expect(fingerAt(-0.2)).toBe(0);
  expect(fingerAt(-1)).toBeGreaterThan(4);
  expect(fingerAt(-2)).toBeUndefined();
});

it('draws its night within the width given', () => {
  for (const [phase] of STILL_ON_LINE.phases.entries()) {
    expect(STILL_ART.strength(120, phase, 0.5, 0.6).width).toBe(120);
  }
  const waking = [0, 0.5, 1].map((share) => STILL_ART.minds?.(90, share));
  for (const sprite of waking) expect(sprite?.width).toBe(90);
  expect(new Set(waking.map((sprite) => sprite?.cells.join())).size).toBe(3);
  expect(drawNight(true).cells).not.toEqual(drawNight(false).cells);
});
