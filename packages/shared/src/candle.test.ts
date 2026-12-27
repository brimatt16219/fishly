import { INSIDE_ROOMS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  type AtGate,
  boatGateAt,
  comesOut,
  hasLamp,
  lampWater,
  readCandleRequest,
  readLamps,
  tooLarge,
  Wicks,
  warmCell,
} from './candle.ts';
import { insideAt } from './insides.ts';
import { oneTurn, type Pose, type Sailing, SeaMap, sail } from './sail.ts';
import { WalkMap } from './walk.ts';

const RULES = CONTENT.candle;
const map = CONTENT.maps.find(({ area }) => area === 'lanternquay');
if (!map) throw new Error('No sea');
const WALK = new WalkMap(map);
const SEA = new SeaMap(map, WALK);
const FITS = CONTENT.boats.filter((boat) => !tooLarge(RULES, boat));

/** Sails a boat by way of some spots until its bow is in a gate, as somebody would who looks where they go. */
function sailTo(boat: (typeof FITS)[number], from: Pose, by: { x: number; z: number }[]) {
  let at: Sailing = { ...from, vx: 0, vz: 0, spin: 0 };
  const left = [...by];
  for (let step = 0; step < 60 * 120; step++) {
    const found = boatGateAt(RULES, boat, at);
    if (found) return { found, at, seconds: step / 60 };
    const [next] = left;
    if (!next) break;
    if (left.length > 1 && Math.hypot(next.x - at.x, next.z - at.z) < 2.6) left.shift();
    const off = oneTurn(Math.atan2(next.x - at.x, next.z - at.z) - at.facing);
    const turn = Math.max(-1, Math.min(1, -off * 2));
    const ahead = Math.min(1, (Math.abs(off) > 0.5 ? 1 : 3.5) / boat.speed);
    at = sail(boat, at, { ahead, turn }, 1 / 60, SEA);
  }
  return { found: undefined, at, seconds: Number.POSITIVE_INFINITY };
}

const mid = (id: string) => {
  const room = INSIDE_ROOMS.find((one) => one.room.id === id);
  if (!room) throw new Error(id);
  return room.sea;
};

describe('the gates of Candlemouth', () => {
  it('let in the smallest boat and a good many others, and not the greatest', () => {
    expect(FITS.length).toBeGreaterThan(CONTENT.boats.length / 2);
    expect(FITS.map(({ id }) => id)).toContain('bathtub');
    expect(tooLarge(RULES, { length: 12, beam: 3 })).toBe('long');
    expect(tooLarge(RULES, { length: 8, beam: 4.4 })).toBe('broad');
  });

  it.each(FITS.map((boat) => [boat.id, boat] as const))('puts %s out on clear water', (_, boat) => {
    for (const gate of RULES.gates) {
      for (const from of ['a', 'b'] as const) {
        const at = comesOut(RULES, boat, gate[from]);
        const where = `${gate.id} ${from}`;
        expect(SEA.clearance(boat, at), where).toBeGreaterThan(0.1);
        expect(insideAt(INSIDE_ROOMS, at.x, at.z)?.room.id, where).toBe(gate[from].room);
        // Nobody is sent straight back.
        expect(boatGateAt(RULES, boat, at), where).toBeUndefined();
      }
    }
  });

  it('lets every boat that fits sail in, round all the halls and out again', () => {
    const gate = (id: string) => {
      const found = RULES.gates.find((one) => one.id === id);
      if (!found) throw new Error(id);
      return found;
    };
    const way: [string, AtGate['from'], [number, number][]][] = [
      ['candle-first', 'a', [[3, 2]]],
      ['candle-second', 'a', [[3, 3.4]]],
      ['candle-third', 'a', [[4, 3]]],
      ['candle-warm', 'a', [[-4, 4]]],
      ['candle-warm', 'b', [[0, 1]]],
      ['candle-round', 'a', [[-3, 0]]],
      ['candle-slit', 'b', [[-2, 2]]],
    ];
    for (const boat of FITS) {
      let at = comesOut(RULES, boat, gate('candle-slit').b);
      for (const [id, from, by] of way) {
        const side = gate(id)[from];
        const { x, z } = mid(side.room ?? '');
        const heads = (side.way / 180) * Math.PI;
        const lane = { x: side.x - Math.sin(heads) * 7, z: side.z - Math.cos(heads) * 7 };
        const spots = [...by.map(([dx, dz]) => ({ x: x + dx, z: z + dz })), lane];
        const past = { x: side.x + Math.sin(heads) * 3, z: side.z + Math.cos(heads) * 3 };
        const { found, seconds } = sailTo(boat, at, [...spots, past]);
        expect(found?.gate.id, `${boat.id} to ${id}`).toBe(id);
        expect(seconds, `${boat.id} to ${id}`).toBeLessThan(60);
        at = comesOut(RULES, boat, gate(id)[from === 'a' ? 'b' : 'a']);
      }
    }
  });

  it('holds a boat in its hall', () => {
    const [boat] = FITS;
    const hall = mid('candle-stubs');
    if (!boat) throw new Error('No boat');
    for (let way = 0; way < 16; way++) {
      const facing = (way / 16) * Math.PI * 2;
      let at: Sailing = { x: hall.x + 3, z: hall.z + 4, facing, vx: 0, vz: 0, spin: 0 };
      for (let i = 0; i < 60 * 12; i++) at = sail(boat, at, { ahead: 1, turn: 0 }, 1 / 60, SEA);
      expect(insideAt(INSIDE_ROOMS, at.x, at.z)?.room.id).toBe('candle-stubs');
      expect(SEA.clearance(boat, at)).toBeGreaterThan(-0.01);
    }
  });
});

describe('the lamps of Candlemouth', () => {
  it('make another water of each hall, and of nothing else', () => {
    const drip = { area: 'candlemouth', habitat: 'drip' } as const;
    expect(lampWater(RULES, drip, 'tallow')).toEqual(drip);
    expect(lampWater(RULES, drip, 'moss').habitat).toBe('drip-moss');
    expect(lampWater(RULES, { ...drip, habitat: 'comb' }, 'moss').habitat).toBe('comb');
    const sea = { area: 'open-sea', habitat: 'deep' } as const;
    expect(lampWater(RULES, sea, 'madder')).toEqual(sea);
  });

  it('call in every hall as many fish of every kind, but for the last', () => {
    const rarities = ['common', 'uncommon', 'rare', 'epic'];
    const known = CONTENT.areas.find(({ id }) => id === 'candlemouth')?.habitats ?? [];
    const kinds = new Map<string, Set<string>>();
    for (const { habitat } of RULES.halls) {
      for (const { id: lamp } of RULES.lamps) {
        const water = lampWater(RULES, { area: RULES.area, habitat }, lamp).habitat;
        expect(known.some(({ id }) => id === water)).toBe(true);
        const here = CONTENT.fish.filter((fish) =>
          (CONTENT.secrets[fish.id]?.habitats ?? []).includes(water),
        );
        const plain = here.filter(({ rarity }) => rarity !== 'legendary');
        expect(plain.map(({ rarity }) => rarity).sort()).toEqual([...rarities].sort());
        const all = kinds.get(habitat) ?? new Set();
        for (const { id } of here) all.add(id);
        kinds.set(habitat, all);
      }
    }
    // One lamp shows four fish of a hall, and all of them more than twice that.
    for (const all of kinds.values()) expect(all.size).toBeGreaterThan(8);
  });

  it('are kept, with nothing that was never bought', () => {
    expect(readLamps(RULES, 0, [])).toEqual({ count: 0, hung: 'tallow', owned: [] });
    const had = readLamps(RULES, 3, ['moss', 'moss', 'lantern']);
    expect(had).toEqual({ count: 3, hung: 'moss', owned: ['moss'] });
    expect(readLamps(RULES, 1, ['madder', 'moss']).hung).toBe('tallow');
    expect(hasLamp(RULES, had, 'tallow')).toBe(true);
    expect(hasLamp(RULES, had, 'madder')).toBe(false);
  });

  it('are asked for by name alone', () => {
    expect(readCandleRequest(RULES, { type: 'hang', lamp: 'moss' })).toEqual({
      type: 'hang',
      lamp: 'moss',
    });
    for (const bad of [null, 3, {}, { type: 'hang' }, { type: 'buy', lamp: 'sun' }]) {
      expect(readCandleRequest(RULES, bad)).toBeUndefined();
    }
  });

  it('each have a mark and a word of their own, besides the colour', () => {
    expect(new Set(RULES.lamps.map(({ mark }) => mark)).size).toBe(RULES.lamps.length);
    expect(new Set(RULES.lamps.map(({ shape }) => shape)).size).toBe(RULES.lamps.length);
  });
});

describe('the stubs and the cells', () => {
  it('burn on together once the last is lit, and then all go out', () => {
    const { wicks } = RULES;
    const stubs = new Wicks(wicks);
    const last = wicks.spots.length - 1;
    for (let i = 0; i < last; i++) expect(stubs.light(i, i)).toBe('one');
    expect(stubs.light(0, 10)).toBeUndefined();
    expect(stubs.allFor(10)).toBe(0);
    expect(stubs.light(last, 20)).toBe('last');
    expect(stubs.allFor(20)).toBe(wicks.lasts);
    expect(stubs.lit(20 + wicks.lasts - 1).every(Boolean)).toBe(true);
    expect(stubs.lit(20 + wicks.lasts + 1).some(Boolean)).toBe(false);
    expect(stubs.light(9, 30)).toBeUndefined();
  });

  it('are warm one at a time, each of them some time of the day, and never one twice running', () => {
    const { cells } = RULES;
    const day = Array.from({ length: 24 / cells.hours }, (_, i) =>
      warmCell(cells, i * cells.hours),
    );
    expect(new Set(day).size).toBe(cells.spots.length);
    day.forEach((cell, i) => {
      expect(cell).not.toBe(day[(i + 1) % day.length]);
    });
  });
});
