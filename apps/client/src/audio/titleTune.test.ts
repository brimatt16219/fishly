import { describe, expect, it } from 'vitest';
import { TUNE_LASTS, tuneNotes } from './titleTune';

describe('the tune of the title', () => {
  it('is in order, ends before it begins again, and stays in hearing', () => {
    const notes = tuneNotes();
    expect(notes[0]?.at).toBe(0);
    notes.forEach((note, i) => {
      expect(note.at).toBeGreaterThanOrEqual(notes[i - 1]?.at ?? 0);
      expect(note.at).toBeLessThan(TUNE_LASTS);
      expect(note.hertz).toBeGreaterThan(130);
      expect(note.hertz).toBeLessThan(1000);
    });
  });
});
