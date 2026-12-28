import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  fromPintWhale,
  isPintFlame,
  isPintLit,
  isPintOpen,
  nearestPintSwim,
  type PintDrift,
  pintBuoyAt,
  pintFindAt,
  pintFinds,
  pintFishAt,
  pintFoundOf,
  pintLayer,
  pintLies,
  pintMileAt,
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
const [GREEN, CORKS, SNOW, LAMPS, ROAD] = RULES.layers;
if (!GREEN || !CORKS || !SNOW || !LAMPS || !ROAD) throw new Error('no layers');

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
    expect(isPintOpen(LAMPS, ['stove'])).toBe(false);
    expect(isPintOpen(ROAD, ['bell'])).toBe(true);
    expect(pintWide(RULES, ['third-pane', 'nose'])).toBe(20);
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
      for (const { id } of layer.lights?.buoys ?? []) has.push(id);
      for (const { to } of layer.ways) {
        const hall = 'room' in to && RULES.halls.find(({ room }) => room === to.room);
        if (hall && isPintOpen(hall.find, has, has)) has.push(hall.find.id);
      }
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

describe('five lights and nine milestones', () => {
  it('has a flame where one comes down, and at whatever burns', () => {
    const [first] = LAMPS.lights?.buoys ?? [];
    if (!first) throw new Error('no lights');
    expect(isPintFlame(LAMPS, new Set(), { x: 0, z: 0 })).toBe(true);
    expect(isPintFlame(LAMPS, new Set(), first)).toBe(false);
    expect(isPintFlame(LAMPS, new Set([first.id]), first)).toBe(true);
    expect(pintBuoyAt(LAMPS, first)?.id).toBe(first.id);
    expect(isPintLit(LAMPS, new Set(), first)).toBe(false);
    expect(isPintLit(LAMPS, new Set([first.id]), { x: first.x + 8, z: first.z })).toBe(true);
    expect(isPintFlame(GREEN, new Set(), { x: 0, z: 0 })).toBe(false);
  });

  it('is five lights that the bell waits for', () => {
    const bell = RULES.halls.find(({ find }) => find.id === 'bell')?.find;
    const five = (LAMPS.lights?.buoys ?? []).map(({ id }) => id);
    expect(five).toHaveLength(5);
    expect(bell && isPintOpen(bell, [], five.slice(1))).toBe(false);
    expect(bell && isPintOpen(bell, [], five)).toBe(true);
  });

  it('has every milestone within reach of the road, in the order in which one comes to them', () => {
    const passed: number[] = [];
    ROAD.chain.forEach(([bx, bz], i) => {
      const [ax, az] = ROAD.chain[i - 1] ?? [bx, bz];
      for (let t = 0; t <= 1; t += 0.02) {
        const at = pintMileAt(ROAD, { x: ax + (bx - ax) * t, z: az + (bz - az) * t });
        if (at !== undefined && passed.at(-1) !== at) passed.push(at);
      }
    });
    expect(passed).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('has a jelly go over the chain, and whoever is under it is in it', () => {
    const { whales } = LAMPS;
    if (!whales) throw new Error('no jelly');
    let nearest = 99;
    for (let now = 0; now < whales.takes; now += 0.5)
      for (const jelly of pintWhalesAt(LAMPS, now))
        for (const [x, z] of LAMPS.chain)
          nearest = Math.min(nearest, fromPintWhale(jelly, { x, z }));
    expect(nearest).toBe(0);
    const [jelly] = pintWhalesAt(LAMPS, 45);
    expect(jelly && fromPintWhale(jelly, { x: jelly.x + 14, z: jelly.z })).toBeCloseTo(2);
  });

  it('names whatever may be found', () => {
    const ids = pintFinds(RULES).map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { id } of RULES.pieces) expect(ids).toContain(id);
    for (const { xp } of pintFinds(RULES)) expect(xp).toBeGreaterThan(0);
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
