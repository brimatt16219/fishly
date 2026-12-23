import { ISLES, SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages } from './testPages.ts';

/** Waters in which fish always bite sooner, as a cast finds them in the room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

interface Water {
  habitat: string;
  wait?: number;
}
type WaterAt = (x: number, z: number, from: { x: number; z: number }) => Water | undefined;

const waterAt = (page: Page, x: number, z: number): Water | undefined => {
  const { options } = page.seat.host as unknown as { options: { waterAt: WaterAt } };
  return options.waterAt(x, z, { x, z: z + 3 });
};

describe('a quick water', () => {
  it('is quick for as long as it is there: the kettle only while it boils', async () => {
    const page = await pages.join('quick-kettle');
    const { state } = page.server as unknown as { state: { hour: number; paused: boolean } };
    state.paused = true;
    const place = SEA.places.find(({ id }) => id === 'kettle-rock');
    if (!place) throw new Error('No Kettle Rock');
    const calm = ISLES.kettle.every / 2;
    state.hour = calm;
    // Somewhere in the pool.
    const steps = Array.from({ length: 33 }, (_, i) => (i - 16) * 0.8);
    const spot = steps
      .flatMap((x) => steps.map((z) => ({ x: place.x + x, z: place.z + z })))
      .find(({ x, z }) => waterAt(page, x, z)?.habitat === 'kettle');
    if (!spot) throw new Error('No pool');
    expect(waterAt(page, spot.x, spot.z)?.wait).toBeUndefined();
    state.hour = ISLES.kettle.boils / 2;
    expect(waterAt(page, spot.x, spot.z)).toMatchObject({
      habitat: 'rolling-boil',
      wait: CONTENT.quickWaters['rolling-boil'],
    });
    await page.leave();
  }, 20_000);
});
