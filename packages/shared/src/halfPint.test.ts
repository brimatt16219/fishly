import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  fromPintWhale,
  isPintOpen,
  nearestPintSwim,
  type PintDrift,
  pintFindAt,
  pintFishAt,
  pintFoundOf,
  pintLayer,
  pintLies,
  pintStep,
  pintWayAt,
  pintWhalesAt,
  pintWhalesIn,
  pintWide,
  readPintRequest,
} from './halfPint.ts';
import { kindsOf } from './passers.ts';
import { newQuest } from './quests.ts';

const RULES = CONTENT.halfPint;
const [GREEN, SNOW] = RULES.layers;
if (!GREEN || !SNOW) throw new Error('no layers');

describe('the Half-Pint', () => {
  it('gathers way, stops by herself and stays within the layer', () => {
    let at: PintDrift = { x: 0, z: 0, vx: 0, vz: 0 };
    for (let i = 0; i < 90; i++) at = pintStep(RULES, 80, at, { x: 1, z: 0 });
    expect(at.vx).toBeGreaterThan(RULES.speed * 0.8);
    expect(at.vx).toBeLessThanOrEqual(RULES.speed);
    for (let i = 0; i < 90; i++) at = pintStep(RULES, 80, at, { x: 0, z: 0 });
    expect(Math.hypot(at.vx, at.vz)).toBeLessThan(RULES.still);
    for (let i = 0; i < 1500; i++) at = pintStep(RULES, 80, at, { x: 1, z: 1 });
    expect(Math.hypot(at.x, at.z)).toBeLessThanOrEqual(80.001);
  });

  it('sees farther with each pane, and goes down only with what a layer asks', () => {
    expect(pintWide(RULES, [])).toBe(8);
    expect(pintWide(RULES, ['lamp', 'second-pane'])).toBe(12);
    expect(pintWide(RULES, ['second-pane', 'third-pane'])).toBe(16);
    expect(isPintOpen(GREEN, [])).toBe(true);
    expect(isPintOpen(SNOW, ['lamp'])).toBe(false);
    expect(isPintOpen(SNOW, ['stove'])).toBe(true);
    expect(pintLayer(RULES, 'nowhere')).toBeUndefined();
  });

  it('lies beside the others at an entry, and never on one', () => {
    for (const entry of RULES.entries) {
      const [a, b] = [pintLies(entry, 0), pintLies(entry, 1)];
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(RULES.body.beam);
    }
  });

  it('keeps what was found, and finds each thing where it lies and once', () => {
    expect(pintFoundOf(undefined)).toEqual([]);
    expect(pintFoundOf([{ ...newQuest('half-pint-finds'), found: ['lamp'] }])).toEqual(['lamp']);
    for (const layer of RULES.layers) {
      for (const { id, x, z } of layer.finds) {
        if (x === undefined || z === undefined) continue;
        expect(pintFindAt(layer, RULES, { x, z }, [])?.id, id).toBe(id);
        expect(pintFindAt(layer, RULES, { x, z }, [id])?.id, id).not.toBe(id);
      }
      for (const way of layer.ways) expect(pintWayAt(layer, way)?.id).toBe(way.id);
    }
  });

  it('can be gone through to the end: each part lies where the ones before it lead', () => {
    const has: string[] = [];
    for (const layer of RULES.layers) {
      expect(isPintOpen(layer, has), layer.id).toBe(true);
      for (const { id, needs } of layer.finds) if (!needs || has.includes(needs)) has.push(id);
      for (const way of layer.ways) expect(isPintOpen(way, has), way.id).toBe(true);
    }
  });
});

describe('what swims under her', () => {
  it('stays where it is while a light has it, and goes on from there', () => {
    const charm = { lost: 3, since: 100, until: 109 };
    const [a, b] = [pintFishAt(GREEN, 0, 0, charm, 101), pintFishAt(GREEN, 0, 0, charm, 108)];
    expect(a).toEqual(b);
    const before = pintFishAt(GREEN, 0, 0, { lost: 3 }, 100);
    expect(a?.x).toBeCloseTo(before?.x ?? 0);
    const on = pintFishAt(GREEN, 0, 0, charm, 109.05);
    expect(Math.hypot((on?.x ?? 0) - (a?.x ?? 0), (on?.z ?? 0) - (a?.z ?? 0))).toBeLessThan(0.2);
    expect(pintFishAt(GREEN, 0, 0, { lost: 0, gone: 50 }, 49)).toBeUndefined();
  });

  it('is found by whoever lies over it, unless it is away', () => {
    const at = pintFishAt(GREEN, 2, 1, undefined, 40) ?? { x: 0, z: 0 };
    expect(nearestPintSwim(GREEN, [], 40, at)?.index).toBe(2);
    const away = [undefined, undefined, { lost: 0, gone: 99 }];
    expect(nearestPintSwim(GREEN, away, 40, at)?.index).not.toBe(2);
  });

  it('is of a shape that fish of that water have', () => {
    for (const layer of RULES.layers) {
      const kinds = Object.entries(kindsOf(CONTENT, layer.area, layer.habitat)).map(
        ([kind, all]) => (all.length > 1 ? kind : ''),
      );
      for (const { kind } of layer.swims) expect(kinds, layer.id).toContain(kind);
    }
  });

  it('comes in whales, over the chain and out of the other side', () => {
    const { whales } = SNOW;
    if (!whales) throw new Error('no whales');
    expect(pintWhalesAt(GREEN, 10)).toEqual([]);
    expect(pintWhalesAt(SNOW, whales.takes / 2)).toHaveLength(whales.pod.length);
    expect(pintWhalesAt(SNOW, whales.takes + 1)).toEqual([]);
    expect(pintWhalesIn(SNOW, whales.takes + 1)).toBeCloseTo(whales.every - whales.takes - 1);
    // Whoever lies by the ear, or follows the chain back from it, has them under the window.
    let nearest = 99;
    for (let now = 0; now < whales.takes; now += 0.5) {
      for (const whale of pintWhalesAt(SNOW, now)) {
        nearest = Math.min(nearest, fromPintWhale(whale, { x: 24, z: -31 }));
      }
    }
    expect(nearest).toBeLessThan(5);
    const [whale] = pintWhalesAt(SNOW, 30);
    expect(whale && fromPintWhale(whale, whale)).toBe(0);
  });
});

describe('what a page may ask', () => {
  it('is read, or is nothing', () => {
    expect(readPintRequest({ type: 'in' })).toEqual({ type: 'in' });
    expect(readPintRequest({ type: 'in', owner: 'abc' })).toEqual({ type: 'in', owner: 'abc' });
    expect(readPintRequest({ type: 'dive', layer: 3 })).toBeUndefined();
    expect(readPintRequest({ type: 'helm', x: 1, z: Number.NaN, vx: 0, vz: 0 })).toBeUndefined();
    expect(readPintRequest({ type: 'lamp', x: 1, z: 2 })).toEqual({ type: 'lamp', x: 1, z: 2 });
    expect(readPintRequest('up')).toBeUndefined();
  });
});
