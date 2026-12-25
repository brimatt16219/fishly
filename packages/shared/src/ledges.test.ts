import { LEDGE_RULES as RULES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { draughtWater, hearsSteps, isInRow, readLedgeRequest, rowAt } from './ledges.ts';

const { row, draught } = RULES;
/** The hour of the game, so many seconds into a day. */
const into = (seconds: number): number => seconds / 60;

describe('the seven of the Dormitory', () => {
  it('snore and hush in turns that follow from the hour, and do not jump at midnight', () => {
    expect(rowAt(RULES, into(0.1))).toMatchObject({ isLoud: true });
    const hushed = rowAt(RULES, into(row.snores + 0.5));
    expect(hushed.isLoud).toBe(false);
    expect(hushed.since).toBeCloseTo(0.5);
    expect(hushed.left).toBeCloseTo(row.hushes - 0.5);
    expect(rowAt(RULES, into(24 * 60 - 0.1))).toMatchObject({ isLoud: false });
  });

  it('hear nobody while they snore, nor in the first moment of the hush', () => {
    expect(hearsSteps(RULES, into(1))).toBe(false);
    expect(hearsSteps(RULES, into(row.snores + row.grace - 0.1))).toBe(false);
    expect(hearsSteps(RULES, into(row.snores + row.grace + 0.1))).toBe(true);
  });

  it('listen between the two doors alone, so that whoever is blown back may stand there', () => {
    expect(isInRow(RULES, row.x)).toBe(true);
    expect(isInRow(RULES, row.back.x)).toBe(false);
  });
});

describe('the Draught', () => {
  it('makes a bite sooner and luckier, and costs some of the start, and never a longer wait', () => {
    expect(draughtWater(RULES, { habitat: 'table-water' })).toEqual({
      habitat: 'table-water',
      wait: draught.wait,
      temporaryLuck: draught.luck,
      depth: { wait: 1, longer: draught.longer },
    });
    expect(draughtWater(RULES, { wait: 0.5, temporaryLuck: 1.2 })).toMatchObject({
      wait: 0.5,
      temporaryLuck: 1.2 * draught.luck,
    });
  });

  it('takes one request, and nothing that only looks like it', () => {
    expect(readLedgeRequest({ type: 'corner', more: 1 })).toEqual({ type: 'corner' });
    for (const bad of [null, 'corner', {}, { type: 'tuck' }]) {
      expect(readLedgeRequest(bad)).toBeUndefined();
    }
  });
});
