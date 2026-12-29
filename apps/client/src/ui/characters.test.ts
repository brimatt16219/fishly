import { describe, expect, it } from 'vitest';
import { playedOn } from './CharacterList';

describe('the list of characters', () => {
  it('says when each was last played by the days of whoever looks', () => {
    const now = new Date(2026, 11, 28, 0, 30);
    const on = (...at: [number, number, number, number]) =>
      playedOn(new Date(...at).toISOString(), now);
    expect(on(2026, 11, 28, 0)).toBe('Played today');
    expect(on(2026, 11, 27, 1)).toBe('Played yesterday');
    expect(on(2026, 11, 26, 23)).toMatch(/^Played .*26/);
    expect(on(2026, 11, 26, 23)).not.toContain('2026');
    expect(on(2025, 11, 26, 23)).toContain('2025');
  });
});
