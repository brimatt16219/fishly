import { CHOIR, ISLES, SEA } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { placeSky } from './chart.ts';
import { songAt } from './choir.ts';
import { humAt, waterNow } from './isles.ts';

const place = SEA.places.find(({ id }) => id === 'the-upbeat');
if (!place) throw new Error('no Upbeat');

describe('the Upbeat', () => {
  it('hums for the hour before the song of the Choir changes, and never as it does', () => {
    for (let hour = 0; hour < 24; hour += 0.25) {
      const { hums, left } = humAt(ISLES, hour);
      expect(hums, `${hour}`).toBe(Math.floor(hour) % 4 === 3);
      if (hums) expect(songAt(CHOIR, hour).left).toBeCloseTo(left);
      else expect(humAt(ISLES, hour + left).hums).toBe(true);
    }
  });

  it('has another water in its middle meanwhile, and nowhere else', () => {
    const at = (habitat: string, hour: number) =>
      waterNow(ISLES, { area: 'midway-isles', habitat }, hour).habitat;
    expect(at('dry-middle', 3.5)).toBe('humming-middle');
    expect(at('dry-middle', 4)).toBe('dry-middle');
    expect(at('under-the-cloud', 3.5)).toBe('under-the-cloud');
  });

  it('is wet all round and dry in the middle, whatever the real sky does', () => {
    const sky = (x: number, z: number) => placeSky(SEA, place.x + x, place.z + z).weather;
    expect(sky(0, 0)).toBe('clear');
    expect(sky(0, 9)).toBe('clear');
    expect(sky(0, 16)).toBe('rain');
    expect(sky(-30, 0)).toBe('rain');
    expect(sky(45, 0)).toBeUndefined();
  });
});
