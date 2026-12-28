import { describe, expect, it } from 'vitest';
import { bannerTop } from './lowStack';

describe('where a banner stands', () => {
  it('is under the panel at the top, and higher only where its foot would be lost', () => {
    expect(bannerTop(180, 240, 844)).toBe(180);
    expect(bannerTop(330, 580, 844)).toBe(256);
    // Taller than the screen: its beginning is what one reads.
    expect(bannerTop(330, 900, 844)).toBe(8);
  });
});
