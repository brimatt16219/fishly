import { BRUSHWORK } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  beastAt,
  beastName,
  beastSwims,
  brushAtRest,
  brushWater,
  isRight,
  layNext,
  slotAt,
  squareAt,
  stroke,
} from './brushwork.ts';

const { strokes, rests, kinds, slots, squares, first, way } = BRUSHWORK;

describe('the bones of Brushwork Cove', () => {
  it('gives a bone with the last stroke, and then rests', () => {
    const state = brushAtRest(BRUSHWORK);
    for (let i = 1; i < strokes; i++) {
      expect(stroke(BRUSHWORK, state, 0, 100, 0)).toEqual({ isFree: false });
    }
    const last = stroke(BRUSHWORK, state, 0, 100, 0);
    expect(last).toMatchObject({ isFree: true, bone: { slot: 0 } });
    expect(stroke(BRUSHWORK, state, 0, 100 + rests - 1, 0)).toBeUndefined();
    expect(stroke(BRUSHWORK, state, 0, 100 + rests, 0)).toEqual({ isFree: false });
  });

  it('gives every bone once, and then none that is new', () => {
    const state = brushAtRest(BRUSHWORK);
    const seen = new Set<string>();
    const left = slots.length * (kinds - 1);
    for (let i = 0; i < left + 1; i++) {
      let last: ReturnType<typeof stroke>;
      for (let k = 0; k < strokes; k++) {
        last = stroke(BRUSHWORK, state, 1, i * 1000 + 1, ((i * 7) % 10) / 10);
      }
      if (last?.isFree && last.bone) seen.add(`${last.bone.slot}/${last.bone.kind}`);
      else expect(i).toBe(left);
    }
    expect(seen.size).toBe(left);
  });

  it('lays only what has been found, round and round', () => {
    const state = brushAtRest(BRUSHWORK);
    expect(layNext(BRUSHWORK, state, 1)).toBe(false);
    expect(state.laid).toEqual(first);
    state.found[1] = [true, true, false, true];
    const seen = [0, 1, 2].map(() => {
      layNext(BRUSHWORK, state, 1);
      return state.laid[1];
    });
    expect(seen).toEqual([3, 0, 1]);
  });

  it('is wrong in the morning, and right only with four of one animal', () => {
    expect(isRight(first)).toBe(false);
    expect(isRight([2, 2, 2, 2])).toBe(true);
    expect(isRight([2, 2, 2, 1])).toBe(false);
    expect(beastName(BRUSHWORK, [0, 1, 2, 3])).toBe('the Tiptoe Loftlog');
  });

  it('swims from dusk to dawn, in the cove', () => {
    expect([20, 23, 0, 4.5].every((hour) => beastSwims(BRUSHWORK, hour))).toBe(true);
    expect([5.5, 12, 19].some((hour) => beastSwims(BRUSHWORK, hour))).toBe(false);
    for (let now = 0; now < way.seconds; now++) {
      const { x, z } = beastAt(BRUSHWORK, now);
      expect(Math.abs(x - way.x)).toBeLessThanOrEqual(way.wide + 1e-9);
      expect(Math.abs(z - way.z)).toBeLessThanOrEqual(way.long + 1e-9);
    }
  });

  it('changes the water of the cove only while something swims', () => {
    const cove = { area: BRUSHWORK.area, habitat: BRUSHWORK.quiet };
    expect(brushWater(BRUSHWORK, cove, undefined)).toBe(cove);
    expect(brushWater(BRUSHWORK, cove, [1, 1, 1, 1]).habitat).toBe('right-beast');
    expect(brushWater(BRUSHWORK, cove, first).habitat).toBe('wrong-beast');
    const other = { area: BRUSHWORK.area, habitat: 'running-sand' };
    expect(brushWater(BRUSHWORK, other, first)).toBe(other);
  });

  it('has squares and places at the table that do not reach into each other', () => {
    squares.forEach((spot, i) => {
      expect(squareAt(BRUSHWORK, spot)).toBe(i);
      expect(slotAt(BRUSHWORK, spot)).toBeUndefined();
    });
    slots.forEach(({ x, z }, i) => {
      expect(slotAt(BRUSHWORK, { x, z: z + 1.4 })).toBe(i);
    });
  });
});
