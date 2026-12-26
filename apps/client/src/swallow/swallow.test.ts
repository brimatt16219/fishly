import { SWALLOW } from '@fishly/content';
import { SwallowRoad } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import {
  BREATH_FRAMES,
  beatOf,
  breathOf,
  clockWords,
  DEPTH,
  lieOf,
  newsLines,
  newsOf,
} from './state';

/** What the page works out of the Swallow by itself. */
const road = new SwallowRoad(SWALLOW);

describe('the Swallow on the page', () => {
  it('comes up, lies with her mouth open, and goes right under', () => {
    expect(lieOf({ phase: 'rising', sunk: 1 }, 0).y).toBeCloseTo(-DEPTH);
    const up = lieOf({ phase: 'up', sunk: 0 }, 3);
    expect(Math.abs(up.y)).toBeLessThan(0.1);
    expect(up.jaw).toBe(0);
    expect(lieOf({ phase: 'sinking', sunk: 0.5 }, 3).tail).toBeGreaterThan(0.4);
    expect(lieOf({ phase: 'sinking', sunk: 0.3 }, 3).jaw).toBeLessThan(-0.3);
  });

  it('breathes as she lies there, and not under water', () => {
    const frames = new Set<number | undefined>();
    for (let into = 0; into < 7; into += 0.05) frames.add(breathOf({ phase: 'up', into }));
    expect(frames.size).toBe(BREATH_FRAMES + 1);
    expect(breathOf({ phase: 'under', into: 0.1 })).toBeUndefined();
  });

  it('has a heart that rests between two beats', () => {
    expect(beatOf(1, false)).toEqual({ frame: 0, beat: 0 });
    expect(beatOf(2, false).beat).toBe(1);
    expect(beatOf(2, true).beat).toBe(0);
  });

  it('tells the notice board where she is, and where she comes up next', () => {
    const open = newsOf(road, road.opensAt(0));
    expect(newsLines(open)[0]).toContain(SWALLOW.breaths[0]?.words);
    expect(newsLines(open)[0]).toContain(SWALLOW.breaths[1]?.words);
    const under = newsOf(road, SWALLOW.up + 5);
    expect(under.shuts).toBeUndefined();
    expect(newsLines(under)[0]).toContain(SWALLOW.breaths[1]?.words);
    expect(newsLines(undefined)).toEqual([]);
    expect(clockWords(61.2)).toBe('1:02');
  });
});
