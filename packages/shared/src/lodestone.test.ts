import { LODESTONE } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { lodeSlide, lodeWater } from './lodestone.ts';

const away = ({ x, z }: { x: number; z: number }) => Math.hypot(x - LODESTONE.x, z - LODESTONE.z);
const from = (r: number, way = 0.4) => ({
  x: LODESTONE.x + r * Math.sin(way),
  z: LODESTONE.z + r * Math.cos(way),
});
const pool = { area: LODESTONE.area, habitat: LODESTONE.open };

describe('the pool of Lodestone Rock', () => {
  it('draws a bobber straight to the stone, always as fast, and holds it there', () => {
    expect(away(lodeSlide(LODESTONE, from(10), 5))).toBeCloseTo(8);
    expect(away(lodeSlide(LODESTONE, from(10), 60))).toBeCloseTo(LODESTONE.stops);
    const near = from(LODESTONE.stops - 0.2);
    expect(lodeSlide(LODESTONE, near, 5)).toBe(near);
  });

  it('takes it the same way in one long step or in many short ones', () => {
    let spot = from(10);
    for (let i = 0; i < 600; i++) spot = lodeSlide(LODESTONE, spot, 1 / 60);
    const once = lodeSlide(LODESTONE, from(10), 10);
    expect(spot.x).toBeCloseTo(once.x);
    expect(spot.z).toBeCloseTo(once.z);
  });

  it('is another water round each thing of iron and at the foot of the stone', () => {
    expect(lodeWater(LODESTONE, pool, from(3)).habitat).toBe('stone-foot');
    for (const iron of LODESTONE.irons) {
      expect(lodeWater(LODESTONE, pool, iron).habitat).toBe(iron.habitat);
    }
    const sea = { area: LODESTONE.area, habitat: 'open-water' };
    expect(lodeWater(LODESTONE, sea, from(3))).toBe(sea);
  });

  it('has a way through between the irons, all the way to the stone', () => {
    const clear = Array.from({ length: 72 }, (_, i) => (i * Math.PI) / 36).filter((way) =>
      [5, 6, 7, 8, 9, 10].every(
        (r) => lodeWater(LODESTONE, pool, from(r, way)).habitat === LODESTONE.open,
      ),
    );
    expect(clear.length).toBeGreaterThan(10);
  });
});
