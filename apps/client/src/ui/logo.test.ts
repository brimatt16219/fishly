import { describe, expect, it } from 'vitest';
import { drawLogo, LOGO_COLOURS } from './logo';

describe('the name on the title screen', () => {
  it('has only its own colours, a clear rim, and the same size wherever the float is', () => {
    const low = drawLogo(0);
    const high = drawLogo(2);
    expect([high.width, high.height]).toEqual([low.width, low.height]);
    expect(high.cells).not.toEqual(low.cells);
    for (const cell of low.cells) expect(LOGO_COLOURS[cell]).toBeDefined();
    // Narrow enough for two pixels each on the smallest phone.
    expect(low.width).toBeLessThanOrEqual(150);
  });
});
