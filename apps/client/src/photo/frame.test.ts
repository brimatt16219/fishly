import { describe, expect, it } from 'vitest';
import { calledBack, cutOf, fileName, type Moment, panned, previewTimes, whyNot } from './frame';

const calm: Moment = {
  isConnected: true,
  stage: 'idle',
  ails: 0,
  isFighting: false,
  isGoing: false,
  isTaken: false,
  awake: 0,
  x: 2,
  z: 19,
};

describe('when a picture may be framed', () => {
  it('is in peace, with the line in or out', () => {
    expect(whyNot(calm)).toBeUndefined();
    expect(whyNot({ ...calm, stage: 'waiting' })).toBeUndefined();
  });

  it('is not with a fish on, in a fight, in the cold or without the room', () => {
    for (const now of [
      { stage: 'bite' },
      { stage: 'fighting' },
      { stage: 'charging' },
      { isFighting: true },
      { ails: 3 },
      { isGoing: true },
      { isTaken: true },
      { isConnected: false },
    ]) {
      expect(whyNot({ ...calm, ...now })).toEqual(expect.any(String));
    }
  });

  it('ends as soon as anything is up with the player, so that nobody hides behind it', () => {
    expect(calledBack(calm, calm)).toBeUndefined();
    const waits = { ...calm, stage: 'waiting' };
    expect(calledBack(waits, { ...waits, stage: 'idle' })).toBeUndefined();
    for (const now of [
      { stage: 'bite' },
      { isFighting: true },
      { awake: 1 },
      { ails: 1 },
      { isGoing: true },
      { x: 5 },
      { isConnected: false },
    ]) {
      expect(calledBack(waits, { ...waits, ...now })).toEqual(expect.any(String));
    }
  });

  it('goes on where a great boss was awake already, far away', () => {
    const began = { ...calm, awake: 1 };
    expect(calledBack(began, began)).toBeUndefined();
  });
});

describe('the frame', () => {
  it('keeps the player in the picture however far it is moved', () => {
    const seen = { width: 20, height: 10 };
    expect(panned({ x: 0, y: 0 }, { x: 100, y: -100 }, seen)).toEqual({ x: 8, y: -4 });
    expect(panned({ x: 8, y: 0 }, { x: -1, y: 1 }, seen)).toEqual({ x: 7, y: 1 });
    // Brought nearer, the frame comes back with the edge.
    expect(panned({ x: 8, y: 4 }, { x: 0, y: 0 }, { width: 10, height: 5 })).toEqual({
      x: 4,
      y: 2,
    });
  });
});

describe('a saved picture', () => {
  it('has whole game pixels only, and is made larger by whole numbers', () => {
    // A computer at 1 screen pixel a point, a phone at 3, and a large screen.
    for (const [width, height, scale] of [
      [1280, 800, 2],
      [1170, 2532, 5],
      [3840, 2160, 6],
      [1283, 801, 3],
    ] as const) {
      const cut = cutOf(width, height, scale);
      expect([cut.width % scale, cut.height % scale]).toEqual([0, 0]);
      expect(width - cut.width).toBeLessThan(scale);
      expect(Number.isInteger(cut.times)).toBe(true);
      expect(Math.max(cut.width, cut.height) * cut.times).toBeGreaterThanOrEqual(1920);
    }
    expect(cutOf(1280, 800, 2).times).toBe(2);
    expect(cutOf(3840, 2160, 6).times).toBe(1);
  });

  it('is shown at a whole number of pixels for each of its own', () => {
    expect(previewTimes({ width: 640, height: 400 }, { width: 700, height: 420 })).toBe(1);
    expect(previewTimes({ width: 234, height: 506 }, { width: 740, height: 1300 })).toBe(2);
    expect(previewTimes({ width: 640, height: 400 }, { width: 300, height: 200 })).toBe(1);
  });

  it('is named by the day and the time', () => {
    expect(fileName(new Date(2026, 0, 5, 9, 7, 3))).toBe('fishly-2026-01-05-090703.png');
  });
});
