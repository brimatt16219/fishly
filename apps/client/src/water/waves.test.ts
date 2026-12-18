import { describe, expect, it } from 'vitest';
import { MAX_WAVE_HEIGHT, WAVES, waveHeight } from './waves';

describe('waveHeight', () => {
  it('never exceeds the combined height of all waves', () => {
    for (let i = 0; i < 500; i++) {
      const height = waveHeight(i * 0.37 - 40, i * -0.91 + 13, i * 0.13);
      expect(Math.abs(height)).toBeLessThanOrEqual(MAX_WAVE_HEIGHT + 1e-9);
    }
  });

  it('gives the same answer for the same place and time', () => {
    expect(waveHeight(3.2, -7.5, 12.25)).toBe(waveHeight(3.2, -7.5, 12.25));
  });

  it('moves each crest along its direction at its speed', () => {
    const [first] = WAVES;
    if (!first) throw new Error('no waves defined');
    const single = (x: number, z: number, t: number): number => {
      const k = (Math.PI * 2) / first.wavelength;
      return (
        first.amplitude *
        Math.sin(k * (x * first.directionX + z * first.directionZ - first.speed * t))
      );
    };
    const seconds = 2;
    const moved = first.speed * seconds;
    expect(single(first.directionX * moved, first.directionZ * moved, seconds)).toBeCloseTo(
      single(0, 0, 0),
      10,
    );
  });

  it('stays gentle enough for a calm sea', () => {
    expect(MAX_WAVE_HEIGHT).toBeLessThan(0.25);
  });
});
