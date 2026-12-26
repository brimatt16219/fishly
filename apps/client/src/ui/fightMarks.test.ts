import { FISH, SEA } from '@fishly/content';
import { type ReelSetup, type ReelState, SIGNS, type SignId } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Arrivals, phraseOf } from '../audio/arrivalRecipes';
import { fightSound } from '../audio/fightRecipes';
import { fightPicture, fightWords } from './fightMarks';
import { inOrder } from './SeaMarks';

const state = {
  step: 100,
  bar: 0.5,
  ways: { rime: Array(24).fill(0), shovedAt: -1_000, startledAt: -1_000 },
} as unknown as ReelState;
const setup = { ways: { swell: 0.5 } } as unknown as ReelSetup;
const sign = (id: SignId, share = 0.5) => ({
  id,
  share,
  isOwn: SIGNS.indexOf(id) >= SIGNS.indexOf('lamp-round'),
});

describe('what a fight shows and says', () => {
  it('shows something and says something for every sign', () => {
    for (const id of SIGNS) {
      if (id === 'none') continue;
      const words = fightWords(sign(id), state, setup);
      expect(words, id).toBeTruthy();
      // One line on a phone.
      expect(words?.length, words).toBeLessThanOrEqual(38);
      if (id === 'frosts' || id === 'shies') continue;
      expect(Object.keys(fightPicture(sign(id), 0.4, state, setup) ?? {}), id).not.toEqual([]);
    }
  });

  it('never says which fish it is', () => {
    const said = SIGNS.flatMap((id) =>
      [0, 0.5, 1].map((share) => fightWords(sign(id, share), state, setup) ?? ''),
    );
    for (const { name } of FISH) expect(said.some((words) => words.includes(name))).toBe(false);
  });

  it('says first what slows the bar', () => {
    const rime = Array(24).fill(200);
    const frosted = { ...state, ways: { ...state.ways, rime } } as ReelState;
    const cold = { ways: { frost: { after: 1, melts: 1, slow: 0.5 } } } as unknown as ReelSetup;
    expect(fightWords(sign('slides'), frosted, cold)).toContain('Frost');
  });

  it('is heard once as it begins, and a singer by the note it goes to', () => {
    expect(fightSound(sign('lamp-round', 0), sign('none', 0))?.effect).toBe('fightOwn');
    expect(fightSound(sign('lamp-round', 0.2), sign('lamp-round', 0))).toBeUndefined();
    expect(fightSound(sign('sings', 0.2), sign('sings', 0.9))).toMatchObject({
      effect: 'fightNote',
      options: { note: 7 },
    });
  });
});

describe('the marks at the edge of a small screen', () => {
  it('put what matters first, and then what is near', () => {
    const mark = (name: string, away: number, first = false) => ({ name, away, first, x: 0, z: 0 });
    const marks = [mark('far', 300), mark('near', 80), mark('great', 610, true)];
    expect(inOrder(marks).map(({ name }) => name)).toEqual(['great', 'near', 'far']);
  });
});

describe('the phrase of a place', () => {
  it('is the same each time, short, and no two places share one', () => {
    const all = SEA.places.map(({ id }) => JSON.stringify(phraseOf(id)));
    expect(new Set(all).size).toBe(all.length);
    for (const { id } of SEA.places) {
      const { notes } = phraseOf(id);
      expect(notes.length).toBe(6);
      expect(notes.at(-1)?.at).toBeLessThan(4);
      expect(notes.every(({ hertz }) => hertz > 100 && hertz < 1_000)).toBe(true);
    }
  });

  it('is heard on arriving, and not again for stepping off and on', () => {
    const arrivals = new Arrivals();
    expect(arrivals.update('hush', 0)).toBeUndefined();
    expect(arrivals.update('hush', 2)).toBe('hush');
    expect(arrivals.update('hush', 3)).toBeUndefined();
    arrivals.update(undefined, 10);
    arrivals.update('hush', 20);
    expect(arrivals.update('hush', 22)).toBeUndefined();
    // Long away, it greets one again.
    arrivals.update(undefined, 30);
    arrivals.update('hush', 1_000);
    expect(arrivals.update('hush', 1_002)).toBe('hush');
  });
});
