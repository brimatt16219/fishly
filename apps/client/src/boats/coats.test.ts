import { VARIANTS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { PALETTE } from '../models/palette';
import { wearCoat } from './coats';

const rgb = (color: THREE.ColorRepresentation) => new THREE.Color(color).toArray();

describe('a sail in the colours of a fish', () => {
  const paints = [rgb(PALETTE.canvas), rgb(PALETTE.canvasRed), rgb(PALETTE.woodPale)];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(paints.flat(), 3));
  const mesh = new THREE.Mesh(geometry);
  const colors = () => {
    const { array } = mesh.geometry.getAttribute('color');
    return [0, 1, 2].map((i) => [...array.slice(i * 3, i * 3 + 3)].map((v) => v.toFixed(3)));
  };
  const plain = colors();

  it('dyes the cloth and leaves the spars, and comes off again', () => {
    for (const { id, look } of VARIANTS.coats) {
      wearCoat(mesh, id);
      const [side, back, spar] = colors();
      expect(side).toEqual(rgb(look.colors.side).map((v) => v.toFixed(3)));
      expect(back).toEqual(rgb(look.colors.back).map((v) => v.toFixed(3)));
      expect(spar).toEqual(plain[2]);
    }
    wearCoat(mesh, '');
    expect(mesh.geometry).toBe(geometry);
  });
});
