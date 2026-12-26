import { BOBBERS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { notesOf, VOICES, voiceOf } from './bobberRecipes';

describe('the voices of the bobbers', () => {
  it('are all heard, and each is of something', () => {
    const heard = new Set(BOBBERS.map(({ id }) => voiceOf(id)));
    expect([...heard].sort()).toEqual([...VOICES].sort());
    expect(voiceOf('red-cap')).toBe('wood');
    expect(voiceOf('blown-ink-beads-fish')).toBe('glass');
    expect(voiceOf('bath-duck')).toBe('animal');
  });

  it('say the same each time, and hardly any two of them the same', () => {
    const made = BOBBERS.filter(({ id }) => !id.startsWith('blown-'));
    const words = made.map(({ id }) => `${voiceOf(id)} ${notesOf(id).map(Math.round).join()}`);
    expect(new Set(words).size).toBeGreaterThan(made.length * 0.85);
    for (const { id } of BOBBERS) {
      expect(notesOf(id)).toEqual(notesOf(id));
      for (const hertz of notesOf(id)) {
        expect(hertz).toBeGreaterThan(100);
        expect(hertz).toBeLessThan(2100);
      }
    }
  });
});
