import { describe, expect, it } from 'vitest';
import { pinchSteps, WheelSteps } from './CameraInput';

const push = (
  deltaY: number,
  timeStamp: number,
  more: { deltaMode?: number; ctrlKey?: boolean } = {},
) => ({ deltaY, timeStamp, deltaMode: 0, ctrlKey: false, ...more });

describe('the wheel', () => {
  it('is one step for one notch, nearer as it turns up', () => {
    const wheel = new WheelSteps();
    expect(wheel.add(push(-100, 0))).toBe(1);
    expect(wheel.add(push(-100, 40))).toBe(1);
    expect(wheel.add(push(120, 80))).toBe(-1);
    expect(wheel.add(push(3, 120, { deltaMode: 1 }))).toBe(-1);
  });

  it('gathers the small pushes of a touchpad, and forgets them once it rests', () => {
    const wheel = new WheelSteps();
    const given = Array.from({ length: 30 }, (_, i) => wheel.add(push(10, i * 16)));
    expect(given.filter((step) => step === -1)).toHaveLength(3);
    expect(given.filter((step) => step > 0)).toHaveLength(0);
    const other = new WheelSteps();
    expect(other.add(push(90, 0))).toBe(0);
    expect(other.add(push(20, 1000))).toBe(0);
  });

  it('is one step however hard it is spun, and takes less of a pinch', () => {
    const wheel = new WheelSteps();
    expect(wheel.add(push(-900, 0))).toBe(1);
    expect(wheel.add(push(-15, 2000, { ctrlKey: true }))).toBe(1);
  });
});

describe('two fingers', () => {
  it('make steps as they go apart and together', () => {
    expect(pinchSteps(100, 110)).toBe(0);
    expect(pinchSteps(100, 125)).toBe(1);
    expect(pinchSteps(100, 160)).toBe(2);
    expect(pinchSteps(100, 80)).toBe(-1);
    expect(pinchSteps(0, 80)).toBe(0);
  });
});
