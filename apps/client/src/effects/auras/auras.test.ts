import {
  BOAT_AURAS,
  BOAT_WAKES,
  BOATS,
  type GearAura,
  LOOK_AURAS,
  LOOKS,
  type LookStylePart,
  ROD_AURAS,
  RODS,
} from '@fishly/content';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { auraShare, GearAuras, MOST_MOTES } from './GearAuras';
import { aurasCount, CALM_SLOWER, countAt, layerMotes, type Mote } from './motes';
import { AURA_PIXELS } from './shapes';
import { auraOfLook } from './wearing';

const everyAura: [string, GearAura][] = [ROD_AURAS, BOAT_AURAS, LOOK_AURAS].flatMap((all) =>
  Object.entries(all),
);
const motesAt = (aura: GearAura, step: number, calm = false): Mote[] => {
  const seen: Mote[] = [];
  for (const layer of aura.layers) {
    layerMotes(layer, { step, seed: 3, share: 1, calm }, (mote) => seen.push({ ...mote }));
  }
  return seen;
};

describe('the auras of rods, boats and clothes', () => {
  it('belong to things that there are, and clothes with one are earned', () => {
    for (const id of Object.keys(ROD_AURAS)) expect(RODS.some((rod) => rod.id === id)).toBe(true);
    for (const id of [...Object.keys(BOAT_AURAS), ...Object.keys(BOAT_WAKES)]) {
      expect(BOATS.some((boat) => boat.id === id)).toBe(true);
    }
    for (const id of Object.keys(LOOK_AURAS)) {
      const [part = '', style] = id.split(':');
      const found = LOOKS.styles[part as LookStylePart]?.find((one) => one.id === style);
      expect(found?.earn, id).toBeDefined();
    }
  });

  it('grow with the climb: none on the first rods, and more on each main one after', () => {
    const main = RODS.filter(({ path }) => path === 'main').sort((a, b) => a.level - b.level);
    const powers = main.map(({ id }) => ROD_AURAS[id]?.power ?? 0);
    expect(powers).toEqual([...powers].sort((a, b) => a - b));
    expect(powers[0]).toBe(0);
    expect(powers.at(-1)).toBe(3);
    const counts = main.map(({ id }) => {
      const aura = ROD_AURAS[id];
      return aura ? aurasCount(aura) : 0;
    });
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
  });

  it('have pictures of seven by seven, with something in each', () => {
    for (const pixels of Object.values(AURA_PIXELS)) {
      expect(pixels.length).toBe(49);
      expect(pixels.some((ink) => ink > 0)).toBe(true);
    }
  });

  it('come out the same for the same step, and stay near the thing', () => {
    for (const [id, aura] of everyAura) {
      for (let step = 0; step < 200; step += 7) {
        const motes = motesAt(aura, step);
        expect(motes).toEqual(motesAt(aura, step));
        expect(motes.length).toBe(aurasCount(aura));
        for (const { left, dx, dy, along } of motes) {
          expect(left).toBeGreaterThanOrEqual(0);
          expect(left).toBeLessThanOrEqual(1);
          expect(Math.abs(dx), id).toBeLessThanOrEqual(80);
          expect(Math.abs(dy), id).toBeLessThanOrEqual(45);
          expect(along).toBeGreaterThanOrEqual(0);
          expect(along).toBeLessThanOrEqual(1.25);
        }
      }
    }
  });

  it('stand still for several steps for whoever asked for calm', () => {
    for (const [, aura] of everyAura) {
      const first = motesAt(aura, 0, true);
      expect(motesAt(aura, CALM_SLOWER - 1, true)).toEqual(first);
    }
  });

  it('thin out with quality, distance and a crowd, and never the player’s own but by quality', () => {
    const other = { own: false, quality: 1, distance: 5, rank: 0 };
    expect(auraShare(other)).toBe(1);
    expect(auraShare({ ...other, quality: 0.4 })).toBeCloseTo(0.4);
    expect(auraShare({ ...other, distance: 20 })).toBeLessThan(1);
    expect(auraShare({ ...other, distance: 60 })).toBe(0);
    expect(auraShare({ ...other, rank: 15 })).toBeLessThan(0.5);
    expect(auraShare({ own: true, quality: 1, distance: 0, rank: 19 })).toBe(1);
    const [layer] = ROD_AURAS['slowfrost-rod']?.layers ?? [];
    if (!layer) throw new Error('The dearest rod has none');
    expect(countAt(layer, 0.01)).toBe(1);
    expect(countAt(layer, 0)).toBe(0);
  });

  it('show the greatest alone of several things worn', () => {
    expect(auraOfLook(LOOKS.starting)).toBeUndefined();
    const dressed = { ...LOOKS.starting, hat: 'crown', back: 'rays' };
    expect(auraOfLook(dressed)).toBe(LOOK_AURAS['back:rays']);
  });
});

describe('drawing them', () => {
  const camera = new THREE.OrthographicCamera();
  camera.position.set(0, 20, 20);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const focus = new THREE.Vector3();
  const crowd = (count: number): GearAuras => {
    const auras = new GearAuras();
    auras.setPictureSize(400, 300);
    for (let i = 0; i < count; i++) {
      for (const on of ['rod', 'clothes'] as const) {
        const holder = auras.hold(on, i === 0, (along, _side, _over, out) => {
          out.set((i % 5) * 2 - 4, along, Math.floor(i / 5) * 2 - 4);
        });
        holder.aura = on === 'rod' ? ROD_AURAS['slowfrost-rod'] : LOOK_AURAS['back:rays'];
      }
    }
    return auras;
  };

  it('keeps twenty people with the dearest things well within one drawing', () => {
    const auras = crowd(20);
    auras.update(0.1, camera, 16, focus);
    expect(auras.drawn).toBeGreaterThan(60);
    expect(auras.drawn).toBeLessThan(MOST_MOTES / 2);
  });

  it('leaves the bobber free, and little in a boss’s fight', () => {
    const auras = crowd(1);
    auras.update(0.1, camera, 16, focus);
    const all = auras.drawn;
    auras.hushed = true;
    auras.update(0.1, camera, 16, focus);
    expect(auras.drawn).toBeLessThan(all / 3);
    auras.hushed = false;
    // Right where the rod is: nothing of its middle may be left.
    auras.bobber = new THREE.Vector3(-4, 0.5, -4);
    auras.update(0.1, camera, 16, focus);
    expect(auras.drawn).toBeLessThan(all);
  });

  it('throws nothing about for whoever asked for calm', () => {
    const auras = new GearAuras();
    const tip = new THREE.Vector3(0, 2, 0);
    auras.flourish(ROD_AURAS['moonrake-rod'], 'cast', tip, focus, true);
    auras.update(0.3, camera, 16, focus);
    expect(auras.drawn).toBeGreaterThan(0);
    for (let i = 0; i < 30; i++) auras.update(0.1, camera, 16, focus);
    expect(auras.drawn).toBe(0);
    auras.calm = true;
    auras.flourish(ROD_AURAS['moonrake-rod'], 'cast', tip, focus, true);
    auras.update(0.3, camera, 16, focus);
    expect(auras.drawn).toBe(0);
  });
});
