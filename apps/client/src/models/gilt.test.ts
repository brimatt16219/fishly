import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { gild, gilt } from './gilt';

function shapeOf(...colours: number[]): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const values = colours.flatMap((colour) => new THREE.Color(colour).toArray());
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(values, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(values, 3));
  return geometry;
}

describe('the gilding of a rod', () => {
  it('turns every colour into gold and keeps dark darker than light', () => {
    const colours = gilt(shapeOf(0x102030, 0x4f84a8, 0xffffff));
    const light = [0, 1, 2].map((i) => colours.getX(i) + colours.getY(i));
    expect(light[0]).toBeLessThan(light[1] ?? 0);
    expect(light[1]).toBeLessThan(light[2] ?? 0);
    for (let i = 0; i < 3; i++) expect(colours.getX(i)).toBeGreaterThan(colours.getZ(i));
  });

  it('leaves the shape that others share as it was, and what shines of itself', () => {
    const [shape, lamp] = [shapeOf(0x4f84a8), shapeOf(0x8ff0ff)];
    const own = shape.getAttribute('color');
    const rod = new THREE.Group().add(new THREE.Mesh(shape), new THREE.Mesh(lamp));
    const [stick, light] = rod.children as THREE.Mesh[];
    if (light) light.name = 'glow';
    gild(rod);
    expect(shape.getAttribute('color')).toBe(own);
    expect(stick?.geometry.getAttribute('color')).not.toBe(own);
    expect(stick?.geometry.getAttribute('position')).toBe(shape.getAttribute('position'));
    expect(light?.geometry).toBe(lamp);
  });
});
