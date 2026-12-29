import { GUIDE, RODS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  beginsAt,
  GUIDE_FINISHED,
  type GuideEvent,
  goalLine,
  guideAfter,
  guideStep,
  isTaught,
  readGuideRequest,
  settled,
} from './guide.ts';

const ownsNothing = (): boolean => false;
const ownsTheRod = (rodId: string): boolean => rodId === GUIDE.rod;
const at = (id: string): number => GUIDE.steps.findIndex((step) => step.id === id);

describe('the guided first catch', () => {
  it('keeps every step where players are saved with it', () => {
    expect(GUIDE.steps.map((step) => step.id)).toEqual([
      ...['meet', 'catch', 'sell', 'save'],
      ...['cast', 'land', 'pack', 'book', 'rod', 'map'],
    ]);
  });

  it('runs from the boat to saving for the rod, one thing at a time', () => {
    const events: GuideEvent[] = [
      { type: 'landed' },
      { type: 'ashore' },
      { type: 'look', at: 'bag' },
      { type: 'sold' },
      { type: 'look', at: 'book' },
      { type: 'look', at: 'shop' },
      { type: 'look', at: 'chart' },
      { type: 'bought', rodId: GUIDE.rod },
    ];
    let step = beginsAt(GUIDE, 0, { isNew: true, showsBoat: true });
    const played = events.map((event) => {
      const { id } = guideStep(GUIDE, step) ?? {};
      // What belongs to another step does nothing here.
      const other: GuideEvent = event.type === 'landed' ? { type: 'ashore' } : { type: 'landed' };
      expect(guideAfter(GUIDE, step, other, ownsNothing)).toBe(step);
      step = guideAfter(GUIDE, step, event, ownsNothing);
      return id;
    });
    expect(played).toEqual(['cast', 'land', 'pack', 'sell', 'book', 'rod', 'map', 'save']);
    expect(step).toBe(GUIDE_FINISHED);
  });

  it('sees whoever sells before looking into the bag past both', () => {
    expect(guideAfter(GUIDE, at('pack'), { type: 'sold' }, ownsNothing)).toBe(at('book'));
    expect(guideAfter(GUIDE, at('book'), { type: 'sold' }, ownsNothing)).toBe(at('book'));
    expect(guideAfter(GUIDE, at('book'), { type: 'look', at: 'bag' }, ownsNothing)).toBe(
      at('book'),
    );
  });

  it('puts only new characters in the boat, and only where it can be shown', () => {
    const page = { isNew: true, showsBoat: true };
    expect(beginsAt(GUIDE, 0, page)).toBe(at('cast'));
    expect(beginsAt(GUIDE, 0, { ...page, isNew: false })).toBe(at('meet'));
    expect(beginsAt(GUIDE, 0, { ...page, showsBoat: false })).toBe(at('meet'));
    expect(beginsAt(GUIDE, GUIDE_FINISHED, page)).toBe(GUIDE_FINISHED);
    expect(beginsAt(GUIDE, at('sell'), page)).toBe(at('sell'));
    // Taken up again where it was, or ashore.
    for (const [id, ashore] of [
      ['cast', 'catch'],
      ['land', 'pack'],
    ] as const) {
      expect(beginsAt(GUIDE, at(id), { isNew: false, showsBoat: true })).toBe(at(id));
      expect(beginsAt(GUIDE, at(id), { isNew: false, showsBoat: false })).toBe(at(ashore));
    }
  });

  it('teaches until there is only the rod to save for', () => {
    expect(isTaught(GUIDE, at('map'))).toBe(true);
    expect(isTaught(GUIDE, at('save'))).toBe(false);
    expect(isTaught(GUIDE, GUIDE_FINISHED)).toBe(false);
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
    expect(step).toBe(at('book'));
    step = at('save');
    // Another rod is not the one saved for.
    step = guideAfter(GUIDE, step, { type: 'bought', rodId: 'lamplighter-rod' }, ownsNothing);
    expect(step).toBe(at('save'));
    step = guideAfter(GUIDE, step, { type: 'bought', rodId: GUIDE.rod }, ownsTheRod);
    expect(step).toBe(GUIDE_FINISHED);
  });

  it('passes over saving for a rod the player already owns', () => {
    expect(guideAfter(GUIDE, at('map'), { type: 'look', at: 'chart' }, ownsTheRod)).toBe(
      GUIDE_FINISHED,
    );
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

  it('reads only what a browser may say', () => {
    expect(readGuideRequest({ type: 'ashore' })).toEqual({ type: 'ashore' });
    expect(readGuideRequest({ type: 'look', at: 'book' })).toEqual({ type: 'look', at: 'book' });
    for (const at of ['toString', 7, undefined]) {
      expect(readGuideRequest({ type: 'look', at })).toBeUndefined();
    }
    expect(readGuideRequest({ type: 'talk' })).toEqual({ type: 'talk' });
    expect(readGuideRequest({ type: 'skip', step: 3 })).toEqual({ type: 'skip' });
    expect(readGuideRequest({ type: 'finish' })).toBeUndefined();
    expect(readGuideRequest('skip')).toBeUndefined();
    expect(readGuideRequest(null)).toBeUndefined();
  });
});
