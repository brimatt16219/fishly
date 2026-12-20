import { describe, expect, it } from 'vitest';
import { GLIDE_DELAY, Glide, type Spot, turnBetween } from './Glide';

const spot = (): Spot => ({ x: 0, z: 0, facing: 0 });

describe('smoothing another player', () => {
  it('has nowhere to draw them before the first report', () => {
    expect(new Glide().at(5, spot())).toBeUndefined();
  });

  it('draws them a little in the past, between the two reports either side', () => {
    const glide = new Glide();
    glide.push(1, { x: 0, z: 0, facing: 0 });
    glide.push(1.1, { x: 1, z: 2, facing: 0.4 });
    // Halfway between the reports, once the delay is taken off.
    const out = glide.at(1.05 + GLIDE_DELAY, spot());
    expect(out?.x).toBeCloseTo(0.5, 6);
    expect(out?.z).toBeCloseTo(1, 6);
    expect(out?.facing).toBeCloseTo(0.2, 6);
  });

  it('holds them at the first report before it, and at the last after it, never guessing ahead', () => {
    const glide = new Glide();
    glide.push(1, { x: 3, z: 0, facing: 0 });
    glide.push(1.1, { x: 4, z: 0, facing: 0 });
    expect(glide.at(1, spot())?.x).toBe(3);
    expect(glide.at(9, spot())?.x).toBe(4);
  });

  it('keeps the later of two reports that arrive in the same moment', () => {
    const glide = new Glide();
    glide.push(1, { x: 3, z: 0, facing: 0 });
    glide.push(1, { x: 5, z: 0, facing: 0 });
    expect(glide.at(1 + GLIDE_DELAY, spot())?.x).toBe(5);
  });

  it('keeps only the last second or so of reports', () => {
    const glide = new Glide();
    for (let i = 0; i < 40; i++) glide.push(i * 0.1, { x: i, z: 0, facing: 0 });
    // The oldest kept is report 24: earlier moments are held there.
    expect(glide.at(0.5, spot())?.x).toBe(24);
  });

  it('turns the short way round', () => {
    const glide = new Glide();
    glide.push(0, { x: 0, z: 0, facing: 3 });
    glide.push(0.1, { x: 0, z: 0, facing: -3 });
    const out = glide.at(0.05 + GLIDE_DELAY, spot());
    // Halfway from 3 to −3 through π, not through 0.
    expect(Math.abs(out?.facing ?? 0)).toBeGreaterThan(3);
  });
});

describe('the turn between two headings', () => {
  it('is the shorter way, either side', () => {
    expect(turnBetween(0, 1)).toBeCloseTo(1, 6);
    expect(turnBetween(1, 0)).toBeCloseTo(-1, 6);
    expect(turnBetween(3, -3)).toBeCloseTo(Math.PI * 2 - 6, 6);
    expect(turnBetween(0, Math.PI * 4 + 0.5)).toBeCloseTo(0.5, 6);
  });
});
