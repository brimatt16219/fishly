import { GUIDE, RODS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  GUIDE_FINISHED,
  goalLine,
  guideAfter,
  guideStep,
  readGuideRequest,
  settled,
} from './guide.ts';

const ownsNothing = (): boolean => false;
const ownsTheRod = (rodId: string): boolean => rodId === GUIDE.rod;
const at = (id: string): number => GUIDE.steps.findIndex((step) => step.id === id);

describe('the guided first catch', () => {
  it('runs talk, catch, sell, then buying the rod', () => {
    expect(GUIDE.steps.map((step) => step.doneBy)).toEqual(['talk', 'landed', 'sold', 'bought']);
  });

  it('moves on only when the step in hand is done', () => {
    let step = 0;
    step = guideAfter(GUIDE, step, { type: 'landed' }, ownsNothing);
    expect(step).toBe(at('meet'));
    step = guideAfter(GUIDE, step, { type: 'talk' }, ownsNothing);
    expect(step).toBe(at('catch'));
    step = guideAfter(GUIDE, step, { type: 'sold' }, ownsNothing);
    expect(step).toBe(at('catch'));
    step = guideAfter(GUIDE, step, { type: 'landed' }, ownsNothing);
    expect(step).toBe(at('sell'));
    step = guideAfter(GUIDE, step, { type: 'sold' }, ownsNothing);
    expect(step).toBe(at('save'));
    // Another rod is not the one saved for.
    step = guideAfter(GUIDE, step, { type: 'bought', rodId: 'lamplighter-rod' }, ownsNothing);
    expect(step).toBe(at('save'));
    step = guideAfter(GUIDE, step, { type: 'bought', rodId: GUIDE.rod }, ownsTheRod);
    expect(step).toBe(GUIDE_FINISHED);
  });

  it('passes over saving for a rod the player already owns', () => {
    expect(guideAfter(GUIDE, at('sell'), { type: 'sold' }, ownsTheRod)).toBe(GUIDE_FINISHED);
    expect(settled(GUIDE, at('save'), ownsTheRod)).toBe(GUIDE_FINISHED);
    expect(settled(GUIDE, at('sell'), ownsTheRod)).toBe(at('sell'));
  });

  it('ends for good when skipped, and stays ended', () => {
    expect(guideAfter(GUIDE, at('catch'), { type: 'skip' }, ownsNothing)).toBe(GUIDE_FINISHED);
    expect(guideAfter(GUIDE, GUIDE_FINISHED, { type: 'talk' }, ownsNothing)).toBe(GUIDE_FINISHED);
    expect(guideStep(GUIDE, GUIDE_FINISHED)).toBeUndefined();
  });

  it('treats a step that is not a step as finished', () => {
    expect(settled(GUIDE, -1, ownsNothing)).toBe(GUIDE_FINISHED);
    expect(settled(GUIDE, 1.5, ownsNothing)).toBe(GUIDE_FINISHED);
    expect(settled(GUIDE, GUIDE.steps.length, ownsNothing)).toBe(GUIDE_FINISHED);
  });

  it('counts down the coins to the rod, then says where to buy it', () => {
    const save = GUIDE.steps[at('save')];
    const rod = RODS.find((entry) => entry.id === GUIDE.rod);
    if (!save || !rod) throw new Error('No save step or rod');
    expect(goalLine(save, 1250, rod.name)).toBe('Earn 1,250 more coins for the Quayside Rod');
    expect(goalLine(save, 0, rod.name)).toBe('Buy the Quayside Rod at the tackle shop');
    expect(goalLine(save, -40, rod.name)).toBe('Buy the Quayside Rod at the tackle shop');
  });

  it('reads only a talk or a skip from a browser', () => {
    expect(readGuideRequest({ type: 'talk' })).toEqual({ type: 'talk' });
    expect(readGuideRequest({ type: 'skip', step: 3 })).toEqual({ type: 'skip' });
    expect(readGuideRequest({ type: 'finish' })).toBeUndefined();
    expect(readGuideRequest('skip')).toBeUndefined();
    expect(readGuideRequest(null)).toBeUndefined();
  });
});
