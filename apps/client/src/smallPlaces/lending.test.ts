import { INSIDE_ROOMS, inRoom, LENDING } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { bookAt, bookSpot, lateBy, played, StrikeClock } from './lending';

/** Runs a clock over these frames, and says after how many seconds each step came. */
function run(clock: StrikeClock, frames: readonly number[]): [string, number][] {
  const steps: [string, number][] = [];
  let seconds = 0;
  for (const delta of frames) {
    seconds += delta;
    const step = clock.step(delta);
    if (step) steps.push([step, Math.round(seconds * 10) / 10]);
  }
  return steps;
}
const tenths = (count: number) => Array.from({ length: count }, () => 0.1);

describe('a strike on the page', () => {
  it('bangs as many seconds after its flash as the room said', () => {
    const clock = new StrikeClock();
    clock.begin(7, 3);
    expect(clock.isWaiting).toBe(true);
    const [flash, bang] = run(clock, tenths(60));
    expect(flash).toEqual(['flash', 0.1]);
    expect(bang?.[0]).toBe('bang');
    expect((bang?.[1] ?? 0) - 0.1).toBeCloseTo(3, 0);
    expect(clock.heard).toBe(7);
    expect(clock.isWaiting).toBe(false);
  });

  it('is shown again from its flash if the page stood still before its bang', () => {
    const clock = new StrikeClock();
    clock.begin(8, 2);
    const steps = run(clock, [...tenths(10), 3, ...tenths(40)]);
    expect(steps.map(([step]) => step)).toEqual(['flash', 'flash', 'bang']);
    expect((steps[2]?.[1] ?? 0) - (steps[1]?.[1] ?? 0)).toBeCloseTo(2, 0);
  });

  it('is still the last one that was heard until the next has banged', () => {
    const clock = new StrikeClock();
    clock.begin(1, 1);
    run(clock, tenths(20));
    clock.begin(2, 4);
    run(clock, tenths(5));
    expect(clock.heard).toBe(1);
    expect(clock.isWaiting).toBe(true);
  });
});

describe('the books on the page', () => {
  it('are known by where one stands', () => {
    for (const { id, room } of LENDING.books) expect(bookAt(inRoom(room, 0, 4))).toBe(id);
    expect(bookAt(inRoom(LENDING.room, 0, 4))).toBeUndefined();
    expect(bookAt({ x: 0, z: 0 })).toBeUndefined();
  });

  it('are where a quest that asks for their trick leads', () => {
    const within = (act: 'answer' | 'count') => {
      const at = bookSpot(act);
      return at && bookAt(at);
    };
    expect(within('answer')).toBe('tunes');
    expect(within('count')).toBe('bang');
    expect(bookSpot('weigh')).toBeUndefined();
    expect(INSIDE_ROOMS.length).toBeGreaterThan(0);
  });

  it('plays on where it was after a standstill', () => {
    expect(played(0.05)).toBe(0.05);
    expect(played(3)).toBeLessThan(0.5);
    expect(lateBy(1)).toBe('one day');
    expect(lateBy(3)).toBe('3 days');
  });
});
