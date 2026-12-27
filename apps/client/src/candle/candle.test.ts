import { CANDLEMOUTH_RULES as RULES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { boatWay } from './ways';
import { lampPicture } from './words';

const gate = (id: string) => RULES.gates.find((one) => one.id === id);

describe('the way a boat is led through Candlemouth', () => {
  it('goes by the fewest gates, in and out', () => {
    expect(boatWay(RULES.gates, undefined, 'candle-stubs')).toBe(gate('candle-slit')?.a);
    expect(boatWay(RULES.gates, 'candle-stubs', undefined)).toBe(gate('candle-first')?.b);
    expect(boatWay(RULES.gates, 'candle-runs', undefined)).toBeDefined();
    expect(boatWay(RULES.gates, 'candle-drip', 'candle-burn')).toBe(gate('candle-round')?.b);
  });

  it('is none to where one is, nor through a gate that is shut', () => {
    expect(boatWay(RULES.gates, 'candle-drip', 'candle-drip')).toBeUndefined();
    const open = RULES.gates.filter(({ opens }) => !opens);
    expect(boatWay(open, 'candle-burn', 'candle-comb')).toBeUndefined();
  });
});

describe('the lamps', () => {
  it('are told apart by the mark in them, without any colour', () => {
    const pictures = RULES.lamps.map(({ mark }) => lampPicture(mark).cells.join());
    expect(new Set(pictures).size).toBe(RULES.lamps.length);
  });
});
