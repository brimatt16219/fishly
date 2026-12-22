import { describe, expect, it } from 'vitest';
import { DEAD_ZONE, knobOffset, stickPush, stickSteer } from './stick';

describe('stickPush', () => {
  it('gives nothing while the thumb rests near the centre', () => {
    expect(stickPush(0, 0, 40)).toEqual({ x: 0, y: 0 });
    expect(stickPush(40 * DEAD_ZONE, 0, 40)).toEqual({ x: 0, y: 0 });
    expect(stickPush(3, -4, 40)).toEqual({ x: 0, y: 0 });
  });

  it('gives a full push at full reach', () => {
    expect(stickPush(40, 0, 40)).toEqual({ x: 1, y: 0 });
  });

  it('points up the screen when the thumb moves up', () => {
    const push = stickPush(0, -40, 40);
    expect(push.x).toBe(0);
    expect(push.y).toBe(1);
  });

  it('never gives more than a full push', () => {
    const push = stickPush(300, 400, 40);
    expect(Math.hypot(push.x, push.y)).toBeCloseTo(1);
    expect(push.x).toBeCloseTo(0.6);
    expect(push.y).toBeCloseTo(-0.8);
  });

  it('grows evenly from the dead zone to full reach', () => {
    const half = stickPush(40 * (DEAD_ZONE + (1 - DEAD_ZONE) / 2), 0, 40);
    expect(half.x).toBeCloseTo(0.5);
  });

  it('gives nothing for a stick with no reach', () => {
    expect(stickPush(10, 10, 0)).toEqual({ x: 0, y: 0 });
  });
});

describe('knobOffset', () => {
  it('follows the thumb inside the reach', () => {
    expect(knobOffset(10, -5, 40)).toEqual({ x: 10, y: -5 });
  });

  it('stops at the reach', () => {
    const offset = knobOffset(300, 400, 40);
    expect(offset.x).toBeCloseTo(24);
    expect(offset.y).toBeCloseTo(32);
  });
});

describe('stickSteer', () => {
  it('speeds up when pushed up, slows when pulled down, and turns sideways', () => {
    expect(stickSteer({ x: 0, y: 0 })).toEqual({ ahead: 0, turn: 0 });
    expect(stickSteer({ x: 0, y: 1 })).toEqual({ ahead: 1, turn: 0 });
    expect(stickSteer({ x: 0, y: -0.5 })).toEqual({ ahead: -0.5, turn: 0 });
    expect(stickSteer({ x: -1, y: 0 })).toEqual({ ahead: 0, turn: -1 });
  });

  it('does both in full in a corner, and forgives a thumb a little off straight', () => {
    const corner = stickSteer({ x: Math.SQRT1_2, y: Math.SQRT1_2 });
    expect(corner.ahead).toBeCloseTo(1);
    expect(corner.turn).toBeCloseTo(1);
    expect(stickSteer({ x: 0.2, y: 0.95 }).turn).toBe(0);
  });
});
