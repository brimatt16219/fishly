import { DREAMS, inRoom } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { dreamLeft, dreamWater, readDreamRequest, wordOf } from './dreams.ts';
import { type Done, hasDone } from './insides.ts';

describe('what the giant dreams', () => {
  const fishOf = (habitat: string) =>
    CONTENT.fish.filter(({ id }) => CONTENT.secrets[id]?.habitats.includes(habitat));

  it('has a water of its own for each word, with fish that no other has', () => {
    const seen = new Set<string>();
    for (const { habitat } of DREAMS.words) {
      const fish = fishOf(habitat);
      expect(fish.length, habitat).toBeGreaterThanOrEqual(3);
      for (const { id } of fish) {
        expect(seen.has(id), id).toBe(false);
        seen.add(id);
      }
    }
  });

  it('begins with the word, is deepest at its end, and is then over', () => {
    const [sea] = DREAMS.words;
    if (!sea) throw new Error('He dreams of nothing');
    const { lasts, deepest, area } = DREAMS;
    expect(dreamLeft(DREAMS, 0)).toBe(lasts);
    expect(dreamWater(DREAMS, sea.id, 1)).toEqual({ area, habitat: sea.habitat });
    expect(dreamWater(DREAMS, sea.id, lasts - deepest.last)).toEqual({
      area,
      habitat: sea.habitat,
      wait: deepest.wait,
    });
    expect(dreamWater(DREAMS, sea.id, lasts)).toBeUndefined();
    expect(dreamWater(DREAMS, 'taxes', 1)).toBeUndefined();
    expect(wordOf(DREAMS, 'night')?.quest).toBe('in-one-ear');
  });

  it('lets one in under his eyelid only while there is a dream, and into the exchange by night', () => {
    const awake: Done = { records: [], places: ['very-small-door'], time: 'day' };
    expect(hasDone({ dreams: true }, awake)).toBe(false);
    expect(hasDone({ dreams: true }, { ...awake, dreams: true })).toBe(true);
    const door = { found: 'very-small-door', time: ['night'] } as const;
    expect(hasDone(door, awake)).toBe(false);
    expect(hasDone(door, { ...awake, time: 'night' })).toBe(true);
    expect(hasDone(door, { records: [], places: [], time: 'night' })).toBe(false);
  });

  it('is whispered in one form only, by the horn', () => {
    expect(readDreamRequest({ type: 'whisper', word: 'sea' })).toBeDefined();
    expect(readDreamRequest({ type: 'whisper' })).toBeUndefined();
    expect(readDreamRequest({ type: 'whisper', word: 'x'.repeat(30) })).toBeUndefined();
    const ear = inRoom('his-ear', 0, 0);
    expect(Math.hypot(DREAMS.horn.x - ear.x, DREAMS.horn.z - ear.z)).toBeLessThan(9);
  });
});
