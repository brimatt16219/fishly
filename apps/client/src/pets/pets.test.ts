import { readFileSync } from 'node:fs';
import { PET_JOINTS, PETS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { Heel } from './Heel';

const catalog = JSON.parse(
  readFileSync(new URL('../../public/models/catalog.json', import.meta.url), 'utf8'),
) as { models: { name: string; group: string; variants: unknown[] }[] };
const model = (name: string) => catalog.models.find((one) => one.name === name);

describe('the models of the animals', () => {
  it('has a body, a head and joints for each, and each hat', () => {
    for (const { id } of PETS.kinds) {
      expect(model(`pet-${id}`), id).toMatchObject({ group: 'pets' });
      expect(model(`pet-${id}`)?.variants, id).toHaveLength(5);
      expect(model(`pet-${id}-head`)?.variants, id).toHaveLength(2);
      expect(PET_JOINTS[id], id).toBeDefined();
    }
    for (const { id } of PETS.hats) expect(model(`pet-hat-${id}`), id).toBeDefined();
    expect(model('pet-heart')).toBeDefined();
  });
});

describe('an animal at the heel', () => {
  const FRAME = 1 / 30;
  const at = (x: number, z: number, y = 0) => ({ x, y, z });

  it('walks where its player walked, round a corner, and stops a little way off', () => {
    const heel = new Heel();
    heel.update(FRAME, at(0, 0), 0);
    let widest = 0;
    let player = at(0, 0);
    // Six metres along one wall, then six along the next: never across the corner.
    for (let i = 0; i < 120; i++) {
      player = i < 60 ? at(0, (i + 1) * 0.1) : at((i - 59) * 0.1, 6);
      heel.update(FRAME, player, 0);
      widest = Math.max(widest, Math.min(heel.at.x, 6 - heel.at.z));
    }
    expect(widest).toBeLessThan(0.35);
    for (let i = 0; i < 90; i++) heel.update(FRAME, player, 0);
    expect(heel.walks).toBe(false);
    const away = Math.hypot(player.x - heel.at.x, player.z - heel.at.z);
    expect(away).toBeGreaterThan(0.7);
    expect(away).toBeLessThan(1.5);
  });

  it('is simply there after a door or a jump', () => {
    const heel = new Heel();
    heel.update(FRAME, at(0, 0), 0);
    heel.update(FRAME, at(300, 40, 5), 0);
    expect(heel.at).toEqual({ x: 300, y: 5, z: 40 });
  });

  it('starts at the side where there is room, and never over an edge', () => {
    const heel = new Heel();
    heel.update(FRAME, at(0, 0), 0, () => 0);
    expect(heel.at.x).toBeCloseTo(0.9);
    heel.lose();
    heel.update(FRAME, at(0, 0), 0, (x) => (x > 0.5 ? -2 : 0));
    expect(heel.at.x).toBeCloseTo(-0.9);
  });
});
