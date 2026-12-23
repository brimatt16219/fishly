import { describe, expect, it } from 'vitest';
import { CASTS_OFF_SECONDS, RaftClock } from './RaftClock';

describe('the stay of Raftmarket on the page', () => {
  it('knows nothing before the room has said, and then runs the seconds down', () => {
    const clock = new RaftClock();
    expect(clock.at(10, false)).toBeUndefined();
    expect(clock.left(10)).toBeUndefined();
    clock.hear(7, 100, 10);
    expect(clock.at(10, true)).toMatchObject({ stay: { number: 7 }, castsOff: false });
    expect(clock.left(40)).toBeCloseTo(70, 5);
    expect(clock.left(400)).toBe(0);
  });

  it('is at the next berth at once where nobody sees it go', () => {
    const clock = new RaftClock();
    clock.hear(7, 1, 0);
    clock.at(0, false);
    clock.hear(8, 1440, 1);
    expect(clock.at(1, false)).toMatchObject({ stay: { number: 8 }, castsOff: false });
  });

  it('gives whoever sees it go a moment of dark first, and says so once', () => {
    const clock = new RaftClock();
    clock.hear(7, 1, 0);
    clock.at(0, true);
    clock.hear(8, 1440, 1);
    expect(clock.at(1, true)).toMatchObject({ stay: { number: 7 }, castsOff: true });
    expect(clock.at(1.1, true)).toMatchObject({ stay: { number: 7 }, castsOff: false });
    // Whoever walks out of its sight in the dark does not change its mind.
    expect(clock.at(1.2, false)).toMatchObject({ stay: { number: 7 }, castsOff: false });
    expect(clock.at(1 + CASTS_OFF_SECONDS, true)).toMatchObject({ stay: { number: 8 } });
  });
});
