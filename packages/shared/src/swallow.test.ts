import { SEA, SWALLOW } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { mistsOf } from './mist.ts';
import { oneTurn } from './sail.ts';
import { atMouth, readSwallowRequest, SwallowRoad, seaPassed, swallowSeconds } from './swallow.ts';

const road = new SwallowRoad(SWALLOW);
const each = SWALLOW.up + SWALLOW.under;
/** How wide she is under water, half of it. */
const SIDE = 9;

describe('the road of the Swallow', () => {
  it('is a round of fifty minutes, the same for everybody at a moment', () => {
    expect(road.seconds).toBe(50 * 60);
    const now = Date.UTC(2027, 3, 1, 12, 34, 56);
    expect(swallowSeconds(SWALLOW, now)).toBe(swallowSeconds(SWALLOW, now + road.seconds * 1000));
  });

  it('is up at every place for three minutes, open for nearly all of them', () => {
    SWALLOW.breaths.forEach(({ x, z }, breath) => {
      const start = breath * each;
      expect(road.at(start + 1)).toMatchObject({ x, z, breath, phase: 'rising' });
      expect(road.at(road.opensAt(breath))).toMatchObject({ x, z, phase: 'up', sunk: 0 });
      expect(road.at(start + SWALLOW.up - 1)).toMatchObject({ x, z, phase: 'sinking' });
      expect(road.at(start + SWALLOW.up)).toMatchObject({ phase: 'under', sunk: 1 });
      expect(road.at(road.opensAt(breath)).left).toBeGreaterThan(150);
    });
  });

  it('never jumps or spins, and never makes the way that a Rowboat makes', () => {
    let last = road.at(-0.5);
    for (let s = 0; s < road.seconds; s += 0.5) {
      const now = road.at(s);
      expect(Math.hypot(now.x - last.x, now.z - last.z)).toBeLessThan(4 * 0.5);
      expect(Math.abs(oneTurn(now.facing - last.facing))).toBeLessThan(0.16);
      expect(Math.abs(now.sunk - last.sunk)).toBeLessThan(0.12);
      last = now;
    }
  });

  it('keeps clear of every place, the mist and the edge of the sea', () => {
    const mists = mistsOf(SEA);
    for (let s = 0; s < road.seconds; s += 2) {
      const { x, z } = road.at(s);
      expect(Math.hypot(x, z)).toBeLessThan(SEA.reach - 60);
      for (const place of SEA.places) {
        const away = Math.hypot(place.x - x, place.z - z) - place.radius;
        expect(away, `${place.id} at ${s}`).toBeGreaterThan(SIDE);
      }
      for (const { x: mx, z: mz, edge } of mists) {
        expect(Math.hypot(mx - x, mz - z)).toBeGreaterThan(edge + SIDE);
      }
    }
  });

  it('says where she breathes next, and how long until she is open', () => {
    expect(road.next(road.opensAt(2) + 5)).toEqual({ breath: 2, opens: 0 });
    for (const s of [each - 1, SWALLOW.up - 2, SWALLOW.up + 60, road.seconds - 1]) {
      const { breath, opens } = road.next(s);
      expect(road.at(s + opens + 0.01)).toMatchObject({ breath, phase: 'up' });
      expect(road.at(s + opens - 0.5).phase).toBe('rising');
    }
  });
});

describe('a mouthful', () => {
  it('is of every sea on her road at some time, and mostly of the open one', () => {
    const seconds = SWALLOW.seas.map(() => 0);
    for (let s = 0; s < road.seconds; s++) {
      const sea = seaPassed(SWALLOW, road.at(s));
      seconds[sea] = (seconds[sea] ?? 0) + 1;
    }
    for (const spent of seconds) expect(spent).toBeGreaterThan(90);
    expect(seconds[0]).toBeGreaterThan(road.seconds * 0.5);
  });

  it('is of water that anybody may fish in, and nothing that burns', () => {
    for (const { area } of SWALLOW.seas) {
      expect(['open-sea', 'emberjaw-caldera', 'coral-steps', 'frostspire-reach']).toContain(area);
    }
    expect(SWALLOW.seas.map(({ habitat }) => habitat)).not.toContain('lava');
  });
});

describe('her mouth', () => {
  const her = road.at(road.opensAt(0));
  const boat = { ...SWALLOW.body, length: 4, beam: 1.6 };
  const ahead = (metres: number) => ({
    x: her.x + Math.sin(her.facing) * metres,
    z: her.z + Math.cos(her.facing) * metres,
    facing: 0,
  });
  it('is before her, and not beside or behind her', () => {
    expect(atMouth(SWALLOW, her, boat, ahead(19))).toBe(true);
    expect(atMouth(SWALLOW, her, boat, ahead(40))).toBe(false);
    expect(atMouth(SWALLOW, her, boat, ahead(-19))).toBe(false);
  });
});

describe('what a page may ask', () => {
  it('is one of six things, and nothing else is read', () => {
    expect(readSwallowRequest({ type: 'pepper', more: 1 })).toEqual({ type: 'pepper' });
    for (const bad of [undefined, null, 'in', {}, { type: 'fly' }, { type: 3 }, []]) {
      expect(readSwallowRequest(bad)).toBeUndefined();
    }
  });
});
