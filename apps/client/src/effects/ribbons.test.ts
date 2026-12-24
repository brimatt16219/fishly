import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { puffSize } from '../isles/Steam';
import { POOL } from '../render/light';
import { hasSides } from '../render/outline';
import { bandAt, DIVE, JOINTS, MOST_RIBBONS, Ribbons, widthAt } from './Ribbons';
import { Winding, windingAt } from './Winding';

const camera = new THREE.OrthographicCamera();
const PIXELS = 16;

describe('ribbons', () => {
  it('are whole pixels wide, never under one, and nothing at their end', () => {
    const widths = Array.from({ length: 20 }, (_, i) => widthAt(i / 20, 3));
    expect(widths.every((wide) => Number.isInteger(wide) && wide >= 1)).toBe(true);
    expect(widths).toEqual([...widths].sort((a, b) => b - a));
    expect(widthAt(1, 3)).toBe(0);
  });

  it('go from pale to deep in three bands', () => {
    expect([0, 0.3, 0.9].map(bandAt)).toEqual([0, 1, 2]);
  });

  it('go by themselves once nothing leads them', () => {
    const ribbons = new Ribbons();
    const at = new THREE.Vector3();
    for (let i = 0; i < 40; i++) {
      ribbons.trail('one', at.set(i * 0.2, 0, 0), DIVE);
      ribbons.update(1 / 60, camera, PIXELS);
    }
    expect(ribbons.alive).toBe(1);
    expect(ribbons.mesh.visible).toBe(true);
    expect(ribbons.mesh.geometry.drawRange.count).toBeLessThanOrEqual((JOINTS - 1) * 6);
    ribbons.update(DIVE.lasts + 0.01, camera, PIXELS);
    expect(ribbons.alive).toBe(0);
    expect(ribbons.mesh.visible).toBe(false);
  });

  it('are never more than there is room for', () => {
    const ribbons = new Ribbons();
    for (let i = 0; i < MOST_RIBBONS + 5; i++) {
      ribbons.trail(`${i}`, new THREE.Vector3(), DIVE);
    }
    expect(ribbons.alive).toBe(MOST_RIBBONS);
  });

  it('wind up round a rare fish only, and not with flashes turned off', () => {
    const drawn = (fish: string, calm: boolean): number => {
      const ribbons = new Ribbons();
      const winding = new Winding(ribbons);
      winding.begin(fish, calm);
      winding.update(0.1, new THREE.Vector3());
      return ribbons.alive;
    };
    expect(drawn('godsash', false)).toBe(1);
    expect(drawn('godsash', true)).toBe(0);
    expect(drawn('dock-sprat', false)).toBe(0);
    const [from, to] = [0, 1].map((share) => windingAt(share, new THREE.Vector3()));
    expect(to?.y).toBeGreaterThan(from?.y ?? 0);
  });
});

describe('what is laid over the picture', () => {
  it('has rings that are fainter the farther out they are', () => {
    const covers = POOL.map(([, cover]) => cover);
    expect(covers).toEqual([...covers].sort((a, b) => b - a));
  });

  it('leaves the edges of what lies under it alone', () => {
    const light = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    expect(hasSides(light)).toBe(false);
    expect(hasSides(new THREE.MeshBasicNodeMaterial())).toBe(true);
    // Drawn after the sea, but solid.
    expect(hasSides(new THREE.MeshBasicNodeMaterial({ transparent: true }))).toBe(true);
  });
});

describe('steam', () => {
  it('swells for half of its life and then shrinks in four steps', () => {
    expect(puffSize(0.5, 0.2, 1)).toBeGreaterThan(puffSize(0.1, 0.2, 1));
    // Without the swelling, what is left is the steps alone.
    const left = Array.from({ length: 100 }, (_, i) => puffSize(0.5 + i / 201, 1, 1));
    const steps = [...new Set(left.map((size) => size.toFixed(3)))];
    expect(steps).toEqual(['1.000', '0.800', '0.600', '0.400', '0.200']);
  });
});
