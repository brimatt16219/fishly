import { KITE } from '@fishly/content';
import { BLUFF_TOP, KITEHOOK_AT, SEA_MAP } from '@fishly/content/lanternquay';
import { inside, WalkMap } from '@fishly/shared';
import { expect, it } from 'vitest';
import { drawKite } from '../ui/FishingHud';
import { KiteCast } from './KiteCast';

const walk = new WalkMap(SEA_MAP);
const kite = new KiteCast(walk, () => 'clear');

it('turns whoever stands at the brink to the cloud, whichever way they look', () => {
  const { x, z } = { x: KITEHOOK_AT.x + 5.8, z: KITEHOOK_AT.z + 0.5 };
  expect(kite.fliesFrom(x, z)).toBe(true);
  for (let i = 0; i < 16; i++) {
    const way = kite.way(x, z, (i / 8) * Math.PI);
    expect(way, `${i}`).toBeDefined();
    expect(kite.isOver(x, z, way ?? 0)).toBe(true);
  }
  // Somebody who looks out over it already is not turned at all.
  expect(kite.way(x, z, Math.PI / 2)).toBe(Math.PI / 2);
});

it('leaves whoever stands inland where they are', () => {
  expect(kite.way(KITEHOOK_AT.x - 11, KITEHOOK_AT.z - 3, 0)).toBeUndefined();
});

it('finds room to stand and fly along most of the brink', () => {
  let brink = 0;
  let good = 0;
  for (let x = -20; x <= 10; x += 0.5) {
    for (let z = -21; z <= 12; z += 0.5) {
      const spot = { x: KITEHOOK_AT.x + x, z: KITEHOOK_AT.z + z };
      if (!inside(BLUFF_TOP, x, z) || !walk.fits(spot.x, spot.z)) continue;
      // Within two metres of the edge on the side of the cloud.
      if (walk.waterAt(spot.x + 2, spot.z)?.habitat !== KITE.habitat) continue;
      brink++;
      if (kite.way(spot.x, spot.z, 0) !== undefined) good++;
    }
  }
  expect(brink).toBeGreaterThan(40);
  expect(good).toBe(brink);
});

it('draws a gauge for every height, the layer the bait is in lit', () => {
  const bands = KITE.bands.map(({ name }, i) => ({ name, end: KITE.bands[i + 1]?.from ?? 1 }));
  const pictures = [0, 0.5, 1].map((out) => drawKite(out, kite.band(out), bands));
  const [low] = pictures;
  for (const { width, height, cells } of pictures) {
    expect([width, height]).toEqual([low?.width, low?.height]);
    expect(cells).toHaveLength(width * height);
  }
  expect(new Set(pictures.map(({ cells }) => cells.join())).size).toBe(3);
});
