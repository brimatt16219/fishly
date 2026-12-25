import { GODSDEEP, type Lip } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  answerAt,
  deepWater,
  depthCosts,
  eased,
  isAnswered,
  isUnderLip,
  letDown,
  lipAt,
  marksBelow,
  marksOf,
  metresOut,
} from './deep.ts';

const [hole, ledge, brink] = GODSDEEP.line.lips;
if (!hole || !ledge || !brink) throw new Error('No edges');
const water = { area: 'godsdeep', habitat: 'first-rope', time: 'day' } as const;

function middle(outline: Lip['outline']): { x: number; z: number } {
  const all = outline.reduce((sum, [x, z]) => ({ x: sum.x + x, z: sum.z + z }), { x: 0, z: 0 });
  return { x: all.x / outline.length, z: all.z / outline.length };
}

describe('an edge of the Godsdeep', () => {
  it('takes a line from every side of it, a step inside its water', () => {
    for (const lip of GODSDEEP.line.lips) {
      const mid = middle(lip.outline);
      let found = 0;
      for (const [x, z] of lip.outline) {
        const far = Math.hypot(x - mid.x, z - mid.z);
        const at = lipAt(GODSDEEP, x + (x - mid.x) / far, z + (z - mid.z) / far);
        if (!at) continue;
        found++;
        expect(at.lip.id).toBe(lip.id);
        expect(isUnderLip(GODSDEEP, at.x, at.z)).toBe(true);
      }
      expect(found, lip.id).toBeGreaterThanOrEqual(lip.outline.length - 2);
    }
  });

  it('is none from afar, or from in the water', () => {
    const [x, z] = hole.outline[0] ?? [0, 0];
    expect(lipAt(GODSDEEP, x + 30, z + 30)).toBeUndefined();
    const mid = middle(hole.outline);
    expect(lipAt(GODSDEEP, mid.x, mid.z)).toBeUndefined();
  });
});

describe('the line', () => {
  it('runs down past each mark in turn, and stays at the last', () => {
    const { runs } = GODSDEEP.line;
    const names = [0.5, 1.5, 2.5, 9].map((marks) => {
      const out = letDown(GODSDEEP, ledge, marks * runs);
      return marksOf(GODSDEEP, ledge)[marksBelow(GODSDEEP, ledge, out)]?.name;
    });
    expect(names).toEqual(['Dusk', 'Table', 'Ink', 'Ink']);
    expect(letDown(GODSDEEP, ledge, 60)).toBe(1);
    expect(metresOut(GODSDEEP, ledge, 1)).toBe(900);
    expect(metresOut(GODSDEEP, hole, 0)).toBe(0);
    expect(metresOut(GODSDEEP, brink, 0)).toBe(300);
  });

  it('hangs in the water of the mark it stops at, and leaves other areas alone', () => {
    expect(deepWater(GODSDEEP, water, hole, 0.2).habitat).toBe('first-rope');
    expect(deepWater(GODSDEEP, water, hole, 0.9)).toEqual({ ...water, habitat: 'last-daylight' });
    expect(deepWater(GODSDEEP, water, brink, 1).habitat).toBe('his-water');
    expect(deepWater(GODSDEEP, { ...water, area: 'coral-steps' }, brink, 1).habitat).toBe(
      'first-rope',
    );
  });

  it('takes nothing for a share that is none', () => {
    for (const out of [Number.NaN, -3, Number.POSITIVE_INFINITY]) {
      expect(marksBelow(GODSDEEP, ledge, out)).toBe(0);
    }
    expect(marksBelow(GODSDEEP, ledge, 40)).toBe(2);
  });

  it('is slower and longer the deeper it goes, and less so with a rod made for it', () => {
    expect(depthCosts(GODSDEEP, 0)).toEqual({ wait: 1, longer: 0 });
    const bare = depthCosts(GODSDEEP, 2);
    const helped = eased(bare, 0.5);
    expect(bare.wait).toBeGreaterThan(helped.wait);
    expect(helped.wait).toBeGreaterThan(1);
    expect(helped.longer).toBeCloseTo(bare.longer / 2);
  });
});

describe('the light that answers', () => {
  it('stays a while and goes on, and only a line beside it is answered', () => {
    const { answer } = GODSDEEP;
    const first = answerAt(GODSDEEP, 3);
    expect(answerAt(GODSDEEP, 3 + answer.stays * 0.5)).toEqual(first);
    expect(answerAt(GODSDEEP, 3 + answer.stays)).not.toEqual(first);
    expect(isAnswered(GODSDEEP, first.x + 1, first.z, 3)).toBe(true);
    expect(isAnswered(GODSDEEP, first.x + 6, first.z, 3)).toBe(false);
  });
});
