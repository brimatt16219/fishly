import { readFileSync } from 'node:fs';
import { HAZARD_KINDS, HAZARDS, LOOKS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { ail } from '../character/ailing';
import { dress, type WornLibrary } from '../character/dress';
import { POSE_KEYS, restPose } from '../character/pose';
import type { Catalog, Piece } from '../models/ModelLibrary';
import { gearOpens, gearWays } from '../ui/weatherWords';
import { covers } from './Edges';

const catalog = JSON.parse(
  readFileSync(new URL('../../public/models/catalog.json', import.meta.url), 'utf8'),
) as Catalog;
const names = new Set(catalog.models.map(({ name }) => name));

describe('gear against cold, storm and depth', () => {
  it('has a model for every part of a body, in a file of its own', () => {
    for (const { id, picked } of HAZARDS.gear) {
      // A sprig is worn behind an ear and nowhere else.
      if (picked) {
        expect(names, id).toContain(`gear-${id}-head`);
        continue;
      }
      const base = id === 'glass-clogs' ? 'oilskins' : id;
      expect(names, id).toContain(`gear-${id}-shin`);
      for (const limb of ['torso', 'upper', 'lower', 'thigh', 'head']) {
        expect(names, id).toContain(`gear-${base}-${limb}`);
      }
    }
    const ours = catalog.models.filter(({ name }) => name.startsWith('gear-'));
    expect(new Set(ours.map(({ group }) => group))).toEqual(new Set(['weather-gear']));
  });

  it('covers all of the clothes, hair and hat, but never the face', () => {
    const asked: string[] = [];
    const library: WornLibrary = {
      has: () => true,
      partsOf: (name): Piece[] => {
        asked.push(name);
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const colours = new Float32Array(geometry.getAttribute('position').count * 3);
        geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
        return [{ slot: 'solid', geometry }];
      },
    };
    const look = { ...LOOKS.starting, hat: 'cap', beard: 'full', back: 'pack' };
    dress(look, library, undefined, '', 'canvas-suit');
    expect(asked.filter((name) => !name.startsWith('gear-canvas-suit-'))).toEqual([
      `face-${look.face}`,
    ]);
    asked.length = 0;
    dress(look, library, undefined, '', 'felted-coat');
    expect(asked).toContain('beard-full');
    expect(asked.some((name) => /^(hat|hairStyle|topStyle|back)-/.test(name))).toBe(false);
  });

  it('is a sprig behind an ear, over nothing, where it was picked', () => {
    const asked: string[] = [];
    const library: WornLibrary = {
      has: () => true,
      partsOf: (name): Piece[] => {
        asked.push(name);
        return [];
      },
    };
    dress({ ...LOOKS.starting, hat: 'cap' }, library, undefined, '', 'sweet-nod');
    expect(asked).toContain('gear-sweet-nod-head');
    expect(asked).toContain('hat-cap');
    expect(asked.filter((name) => name.startsWith('gear-'))).toHaveLength(1);
  });

  it('is told of in words that fit a phone', () => {
    for (const gear of HAZARDS.gear) {
      for (const line of [...gearOpens(gear), ...gearWays(gear)]) {
        expect(line.length, line).toBeLessThan(60);
      }
    }
  });
});

describe('somebody without it', () => {
  it('shows it more at every step, by at least a pixel, and is never bent out of shape', () => {
    for (const kind of HAZARD_KINDS) {
      let before = 0;
      for (const step of [1, 2, 3]) {
        let most = 0;
        for (let t = 0; t < 6; t += 0.05) {
          const pose = restPose();
          ail(pose, { kind, step }, t, true);
          for (const key of POSE_KEYS) expect(Math.abs(pose[key]), key).toBeLessThan(2.2);
          most = Math.max(most, Math.abs(pose.lean) + Math.abs(pose.headPitch));
        }
        expect(most).toBeGreaterThan(before);
        before = most;
      }
    }
  });

  it('sees the edge of the picture close in, and always themselves in the middle of it', () => {
    const [width, height] = [130, 281];
    const share = (step: number): number => {
      let painted = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) if (covers(step, x, y, width, height)) painted++;
      }
      return painted / (width * height);
    };
    const [one, two, three] = [1, 2, 3].map(share);
    expect(one).toBeGreaterThan(0.02);
    expect(two).toBeGreaterThan((one ?? 0) + 0.1);
    expect(three).toBeGreaterThan((two ?? 0) + 0.1);
    expect(three).toBeLessThan(0.65);
    for (let x = 50; x < 80; x++) expect(covers(3, x, 140, width, height)).toBe(false);
  });
});
