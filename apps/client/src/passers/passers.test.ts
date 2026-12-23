import { OUTLINE_IDS, PASSERS } from '@fishly/content';
import type { PasserSeen } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { Passers } from './Passers';
import { cornersOf } from './shapes';

const PIXELS = 16;

const camera = (): THREE.OrthographicCamera => {
  const made = new THREE.OrthographicCamera(-20, 20, 12, -12, 1, 200);
  made.position.set(40, 38, 40);
  made.lookAt(0, 0, 0);
  made.updateMatrixWorld();
  return made;
};
const frame = {
  camera: camera(),
  pixelsPerMetre: PIXELS,
  dark: 0,
  delta: 1 / 60,
  walkers: [],
  bobbers: [],
  shoal: [],
};
const make = () => {
  const rings: number[] = [];
  const passers = new Passers({
    poolAt: () => undefined,
    isLava: () => false,
    isLamp: () => false,
    ripple: (x) => rings.push(x),
    flick: (x) => rings.push(x),
  });
  return { passers, rings };
};
const school: PasserSeen = {
  id: 3,
  kind: 'fry',
  count: 9,
  x: 4,
  z: -2,
  roam: 2.5,
  seed: 99,
  age: 40,
  taken: [],
  turned: [],
};
/** The spot, the way and the thickness each fish of an outline is drawn at. */
const drawn = (passers: Passers, kind = 'fry') => {
  const mesh = passers.group.children.find(({ name }) => name === `passers ${kind}`);
  if (!(mesh instanceof THREE.InstancedMesh)) throw new Error('It is not drawn');
  const { at } = (
    passers as unknown as {
      flocks: Map<string, { at: THREE.InstancedBufferAttribute }>;
    }
  ).flocks.get(kind) as { at: THREE.InstancedBufferAttribute };
  if (!mesh.visible) return [];
  return Array.from(
    { length: mesh.count },
    (_, i) => new THREE.Vector3(at.getX(i), at.getY(i), at.getZ(i)),
  );
};

describe('the outlines', () => {
  it('are whole triangles, as long as they say and narrower than long', () => {
    for (const kind of OUTLINE_IDS) {
      const corners = cornersOf(kind);
      expect(corners.length % 3).toBe(0);
      expect(corners.length / 3).toBeLessThan(80);
      const along = corners.map((corner) => corner.along);
      expect(Math.max(...along)).toBeCloseTo(0.5, 0);
      expect(Math.min(...along)).toBeCloseTo(-0.5, 0);
      expect(Math.max(...corners.map(({ across }) => Math.abs(across)))).toBeLessThan(0.6);
      // The nose leads and the tail swings.
      const nose = corners.find((corner) => corner.along === Math.max(...along));
      expect(nose?.sway).toBeLessThan(0.02);
    }
  });
});

describe('the page', () => {
  it('draws every fish that is there on whole pixels of the picture', () => {
    const { passers } = make();
    passers.hear({ type: 'passers', came: [{ ...school, taken: [2, 5] }] });
    passers.update(frame);
    const all = drawn(passers);
    expect(all).toHaveLength(7);
    const [right, up] = [new THREE.Vector3(), new THREE.Vector3()];
    right.setFromMatrixColumn(frame.camera.matrixWorld, 0);
    up.setFromMatrixColumn(frame.camera.matrixWorld, 1);
    for (const spot of all) {
      for (const axis of [right, up]) {
        const pixels = spot.dot(axis) * PIXELS;
        expect(Math.abs(pixels - Math.floor(pixels) - 0.5)).toBeLessThan(0.01);
      }
    }
  });

  it('says a cast is beside one where the room would, and finds each fish for whatever aims at it', () => {
    const { passers } = make();
    passers.hear({ type: 'passers', came: [school] });
    const [middle] = passers.seen;
    if (!middle) throw new Error('It is not there');
    expect(passers.beside(middle.x, middle.z, 0)).toBe('fry');
    expect(passers.beside(middle.x + 9, middle.z, 0)).toBeUndefined();
    const near = passers.near(middle.x, middle.z, 4);
    expect(near).toHaveLength(9);
    expect(near[0]?.away).toBeLessThanOrEqual(near[8]?.away ?? 0);
    passers.hear({ type: 'passers', fish: [{ id: 3, fish: near[0]?.fish ?? 0, taken: true }] });
    expect(passers.near(middle.x, middle.z, 4)).toHaveLength(8);
  });

  it('parts a school round somebody who stands in it', () => {
    const { passers } = make();
    passers.hear({ type: 'passers', came: [school] });
    const [middle] = passers.seen;
    if (!middle) throw new Error('It is not there');
    const from = (spots: THREE.Vector3[]): number => {
      const ahead = new THREE.Vector3().setFromMatrixColumn(frame.camera.matrixWorld, 2);
      return Math.min(
        ...spots.map((spot) => {
          // Back along the way it was brought towards the camera, to the water.
          const at = spot.clone().addScaledVector(ahead, -spot.y / ahead.y);
          return Math.hypot(at.x - middle.x, at.z - middle.z);
        }),
      );
    };
    passers.update(frame);
    const before = from(drawn(passers));
    passers.update({ ...frame, walkers: [middle] });
    expect(from(drawn(passers))).toBeGreaterThan(before + 0.5);
  });

  it('lets those go that went, in fright or not, and forgets all with the connection', async () => {
    const { passers } = make();
    passers.hear({ type: 'passers', came: [school, { ...school, id: 4, x: 12 }] });
    passers.hear({ type: 'passers', gone: [{ id: 3, fright: true }] });
    expect(passers.beside(4, -2, 0)).toBeUndefined();
    await new Promise((resolve) => setTimeout(resolve, 650));
    passers.update(frame);
    expect(passers.seen.map(({ id }) => id)).toEqual([4]);
    passers.forget();
    passers.update(frame);
    expect(drawn(passers)).toHaveLength(0);
  });

  it('has room for every school that can be about at once', () => {
    const { passers } = make();
    const came = Array.from({ length: 8 }, (_, i) => ({ ...school, id: i, count: 15, x: i * 6 }));
    passers.hear({ type: 'passers', came });
    passers.update(frame);
    expect(drawn(passers).length).toBe(120);
    expect(PASSERS.outlines).toHaveLength(OUTLINE_IDS.length);
  });
});
