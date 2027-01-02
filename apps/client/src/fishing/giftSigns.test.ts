import {
  GEAR_AURA_SHAPES,
  type GearGives,
  GIFT_SIGNS,
  NOTHING_KEPT,
  OWN_SCENES,
  REEL_RULES,
  RODS,
} from '@fishly/content';
import { type CaughtFish, NO_HELP, reelSetup, startReel, stepReel } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { beforeGifts, GiftSigns, giftsAtWork, type SignsNow, signDue } from './giftSigns';

const PLAIN = ['driftwood-rod', 'quayside-rod', 'lamplighter-rod'];
const quiet = RODS.filter(({ id, gives }) => !gives?.moments?.length && !PLAIN.includes(id));
const NOW: SignsNow = {
  time: 'day',
  weather: 'clear',
  shoal: false,
  company: false,
  bait: false,
  kept: NOTHING_KEPT,
  missed: false,
};
const FISH: CaughtFish = {
  fishId: 'one',
  grams: 100,
  size: 'normal',
  value: 1,
  xp: 1,
  clean: false,
  isNew: false,
};
const givesOf = (id: string): GearGives => RODS.find((rod) => rod.id === id)?.gives ?? {};

describe('the signs of quiet gifts', () => {
  it('are there for every rod without a moment, but for the three plain ones', () => {
    expect(quiet).toHaveLength(74);
    const bare = quiet.filter(({ gives = {} }) =>
      Object.keys(gives).every(
        (gift) => !(gift in GIFT_SIGNS) && !OWN_SCENES.includes(gift as keyof GearGives),
      ),
    );
    expect(bare.map(({ id }) => id)).toEqual([]);
    for (const id of PLAIN) expect(Object.keys(givesOf(id))).toEqual([]);
  });

  it('are made of pictures that there are', () => {
    for (const sign of Object.values(GIFT_SIGNS)) expect(GEAR_AURA_SHAPES).toContain(sign.shape);
  });

  it('show a gift only when it is at work', () => {
    const wind = givesOf('windpipe-rod');
    expect(signDue(wind, 'cast', NOW)).toBeUndefined();
    expect(signDue(wind, 'cast', { ...NOW, weather: 'storm' })).toBe('when');
    const warm = givesOf('stovepipe-rod');
    expect(signDue(warm, 'cast', { ...NOW, area: 'coral-steps' })).toBeUndefined();
    expect(signDue(warm, 'cast', { ...NOW, area: 'frostspire-reach' })).toBe('inCold');
    const thumbs = givesOf('all-thumbs-rod');
    expect(signDue(thumbs, 'hooked', NOW)).toBeUndefined();
    expect(signDue(thumbs, 'hooked', { ...NOW, kept: { ...NOTHING_KEPT, falls: 1 } })).toBe(
      'falls',
    );
  });

  it('say nothing of the fish before it is landed', () => {
    for (const { gives = {} } of quiet) {
      for (const at of ['cast', 'bite', 'hooked', 'parted'] as const) {
        const shiny = { ...FISH, shiny: true, size: 'giant', coat: 'ambered' } as const;
        expect(signDue(gives, at, NOW, { fish: shiny })).toBe(signDue(gives, at, NOW));
      }
    }
  });

  it('show at the catch what the gift brought, and the plain ones only if nothing else was told', () => {
    const pane = givesOf('clearpane-rod');
    expect(signDue(pane, 'landed', NOW, { fish: FISH })).toBeUndefined();
    expect(signDue(pane, 'landed', NOW, { fish: { ...FISH, shiny: true } })).toBe('shiny');
    const moored = givesOf('mooring-rod');
    expect(signDue(moored, 'landed', NOW, { fish: { ...FISH, size: 'giant' } })).toBe('giants');
    expect(signDue(moored, 'landed', NOW, { fish: FISH })).toBe('heavier');
    expect(signDue(moored, 'landed', NOW, { fish: FISH, told: true })).toBeUndefined();
  });

  it('see the gifts of a fight as they work', () => {
    const rod = RODS.find(({ id }) => id === 'elder-rod');
    if (!rod) throw new Error('no elder');
    const setup = reelSetup(1, rod.stats, REEL_RULES, { ...NO_HELP, spares: 2, swaps: 3 });
    const state = startReel(setup);
    const seen: string[] = [];
    for (let step = 0; step < 400; step++) {
      const fish = step > 150 ? 0.95 : 0.5;
      const before = beforeGifts(state, false);
      stepReel(state, setup, fish, step % 20 < 8, false);
      seen.push(...giftsAtWork(before, state, setup, fish));
    }
    expect(seen.filter((gift) => gift === 'spares')).toHaveLength(1);
    expect(seen).toContain('swaps');
  });

  it('never crowd: one at a time, some time apart, and never for a gift of something else', () => {
    let seconds = 0;
    const shown: string[] = [];
    const signs = new GiftSigns({
      gives: () => givesOf('fourwater-rod'),
      now: () => NOW,
      seconds: () => seconds,
      show: (_, gift) => shown.push(gift),
    });
    signs.cast(false);
    signs.works('hearts');
    signs.works('strike');
    seconds = 0.5;
    signs.works('strike');
    seconds = 3;
    signs.works('strike');
    expect(shown).toEqual(['strike', 'strike']);
  });
});
