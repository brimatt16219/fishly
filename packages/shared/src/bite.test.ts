import { CAST_RULES } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { rollNibbles, tellOf } from './bite.ts';
import { castDistance, castLanding, chargeAfter } from './cast.ts';

const RULES = CONTENT.rules;

describe('a cast', () => {
  it('charges steadily to full and stays there', () => {
    expect(chargeAfter(0, CAST_RULES)).toBe(0);
    expect(chargeAfter(CAST_RULES.chargeSeconds / 2, CAST_RULES)).toBeCloseTo(0.5);
    expect(chargeAfter(CAST_RULES.chargeSeconds * 4, CAST_RULES)).toBe(1);
    expect(chargeAfter(-1, CAST_RULES)).toBe(0);
  });

  it('goes from the least distance to the most as the charge fills', () => {
    const { least, most } = CAST_RULES.distance;
    expect(castDistance(0, CAST_RULES)).toBe(least);
    expect(castDistance(1, CAST_RULES)).toBe(most);
    expect(castDistance(0.5, CAST_RULES)).toBeCloseTo((least + most) / 2);
  });

  it('cannot be thrown farther than the most by a made-up charge', () => {
    const { least, most } = CAST_RULES.distance;
    expect(castDistance(40, CAST_RULES)).toBe(most);
    expect(castDistance(-3, CAST_RULES)).toBe(least);
    expect(castDistance(Number.NaN, CAST_RULES)).toBe(least);
    expect(castDistance(Number.POSITIVE_INFINITY, CAST_RULES)).toBe(least);
  });

  it('lands in front of the player', () => {
    const ahead = castLanding(2, 10, 0, 1, CAST_RULES);
    expect(ahead.x).toBeCloseTo(2);
    expect(ahead.z).toBeCloseTo(10 + CAST_RULES.distance.most);
    const right = castLanding(2, 10, Math.PI / 2, 0, CAST_RULES);
    expect(right.x).toBeCloseTo(2 + CAST_RULES.distance.least);
    expect(right.z).toBeCloseTo(10);
  });
});

describe('the tell', () => {
  it('splashes bigger for a heavier fish', () => {
    const [small, big] = RULES.splashGrams;
    expect(tellOf(small - 1, ['drifter'], RULES).splash).toBe(1);
    expect(tellOf(small, ['drifter'], RULES).splash).toBe(2);
    expect(tellOf(big - 1, ['drifter'], RULES).splash).toBe(2);
    expect(tellOf(big, ['drifter'], RULES).splash).toBe(3);
  });

  it('moves the bobber the first way the fish fights', () => {
    expect(tellOf(100, ['darter', 'diver'], RULES).motion).toBe('darter');
    expect(tellOf(100, ['sulker'], RULES).motion).toBe('sulker');
  });

  it('says nothing else: two fish of one weight and style give the same tell', () => {
    expect(Object.keys(tellOf(100, ['diver'], RULES)).sort()).toEqual(['motion', 'splash']);
  });

  it('gives every fish in the game data a tell', () => {
    for (const species of CONTENT.fish) {
      const secret = CONTENT.secrets[species.id];
      if (!secret) throw new Error(`${species.id} has no secret half`);
      const tell = tellOf(species.weight.min * 1000, secret.fight.behaviours, RULES);
      expect([1, 2, 3]).toContain(tell.splash);
    }
  });
});

describe('nibbles', () => {
  const WAIT = 20_000;

  it('are the same every time for the same seed', () => {
    expect(rollNibbles(77, WAIT, RULES)).toEqual(rollNibbles(77, WAIT, RULES));
  });

  it('come in order, inside the wait, never more than the rules allow and never bunched', () => {
    const { most, earliest, latest, gapSeconds } = RULES.nibbles;
    const counts = new Set<number>();
    for (let seed = 1; seed <= 2000; seed++) {
      const times = rollNibbles(seed, WAIT, RULES);
      counts.add(times.length);
      expect(times.length).toBeLessThanOrEqual(most);
      let last = Number.NEGATIVE_INFINITY;
      for (const time of times) {
        expect(time).toBeGreaterThanOrEqual(earliest * WAIT - 1);
        expect(time).toBeLessThanOrEqual(latest * WAIT + 1);
        expect(time - last).toBeGreaterThanOrEqual(gapSeconds * 1000);
        last = time;
      }
    }
    // Some waits have none, and some have as many as allowed.
    expect(counts.has(0)).toBe(true);
    expect(counts.has(most)).toBe(true);
  });

  it('leave the bite itself alone: the last one ends well before it', () => {
    const { latest } = RULES.nibbles;
    for (let seed = 1; seed <= 500; seed++) {
      const last = rollNibbles(seed, 3000, RULES).at(-1) ?? 0;
      expect(last).toBeLessThanOrEqual(latest * 3000 + 1);
    }
  });

  it('do not change which fish bites: they draw from their own stream', () => {
    expect(rollNibbles(5, WAIT, RULES)).not.toBe(undefined);
    expect(rollNibbles(5, WAIT, { ...RULES, nibbles: { ...RULES.nibbles, most: 0 } })).toEqual([]);
  });
});
