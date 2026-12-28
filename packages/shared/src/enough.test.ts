import { FISH } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  type GoldEvent,
  type GoldRecord,
  goldUnder,
  hasAllGold,
  onTheScales,
  readGoldRecord,
  seekGold,
  throughHaze,
  weighsPlain,
  withCorner,
  writeGoldRecord,
} from './enough.ts';

const { enough, goldOdds } = CONTENT;
const NONE: GoldRecord = { corners: [], tries: {}, laid: false };
const rarityOf = (fishId: string) => FISH.find(({ id }) => id === fishId)?.rarity;
const player = (seed: number, level = 150) => ({ level, rarityOf, seed });
const landed = (area: string, rarity: string): GoldEvent =>
  ({
    type: 'landed',
    fish: { fishId: FISH.find((one) => one.rarity === rarity)?.id },
    water: { area },
  }) as unknown as GoldEvent;

const EVENTS: Readonly<Record<string, GoldEvent>> = {
  fish: landed('stormcrown-isles', 'rare'),
  chest: { type: 'acted', act: 'chest', count: 1 } as GoldEvent,
  trap: { on: 'trapped', count: 1 } as GoldEvent,
  job: { type: 'paid' },
};

describe('the map in five corners', () => {
  it('brings every corner by its sure try, whatever the luck', () => {
    for (const [id, event] of Object.entries(EVENTS)) {
      const sure = goldOdds[id]?.sure ?? 0;
      for (let luck = 1; luck <= 60; luck++) {
        let record = NONE;
        let tries = 0;
        while (!record.corners.includes(id) && tries < 1000) {
          tries += 1;
          record = seekGold(enough, goldOdds, record, event, player(luck * 1000 + tries))
            ?.record as GoldRecord;
        }
        expect(tries, id).toBeLessThanOrEqual(sure);
        expect(record.tries[id]).toBeUndefined();
      }
    }
  });

  it('gives odds for each corner but the one that is looked for', () => {
    const chanced = enough.corners.filter(({ from }) => from.by !== 'look').map(({ id }) => id);
    expect(Object.keys(goldOdds).sort()).toEqual([...chanced].sort());
    expect(enough.corners).toHaveLength(5);
  });

  it('gives nothing below its level, for another fish, or twice', () => {
    const { fish, chest } = EVENTS as Record<string, GoldEvent>;
    if (!fish || !chest) throw new Error('No events');
    const seek = (record: GoldRecord, event: GoldEvent, level?: number) =>
      seekGold(enough, goldOdds, record, event, player(5, level));
    expect(seek(NONE, fish, enough.level - 1)).toBeUndefined();
    expect(seek(NONE, landed('stormcrown-isles', 'common'))).toBeUndefined();
    expect(seek(NONE, landed('lanternquay', 'rare'))).toBeUndefined();
    expect(seek(withCorner(NONE, 'chest'), chest)).toBeUndefined();
  });

  it('is kept and read back', () => {
    const record = { corners: ['chair', 'job'], tries: { fish: 7, trap: 31 }, laid: true };
    expect(readGoldRecord({ found: writeGoldRecord(record) })).toEqual(record);
    expect(readGoldRecord(undefined)).toEqual(NONE);
  });

  it('is whole with all five', () => {
    const all = enough.corners.map(({ id }) => id);
    expect(hasAllGold(enough, { corners: all })).toBe(true);
    expect(hasAllGold(enough, { corners: all.slice(1) })).toBe(false);
  });

  it('has one under the chair', () => {
    const chair = enough.corners.find(({ from }) => from.by === 'look')?.from;
    if (chair?.by !== 'look') throw new Error('No chair');
    expect(goldUnder(enough, chair)?.id).toBe('chair');
    expect(goldUnder(enough, { x: chair.x + chair.reach + 1, z: chair.z })).toBeUndefined();
  });
});

describe('the haze', () => {
  const { haze, leaves } = enough;
  const middle = { x: 700, z: 2400 };
  const near = { x: haze.x + 5, z: haze.z, facing: -Math.PI / 2 };
  const out = { middle, isWithin: false, hasMap: false };

  it('leaves alone whoever is far from it', () => {
    const far = { x: haze.x + haze.enters + 1, z: haze.z, facing: 0 };
    expect(throughHaze(enough, far, out)).toBeUndefined();
    expect(throughHaze(enough, far, { ...out, hasMap: true })).toBeUndefined();
  });

  it('turns a boat without the map back the way it came, clear of the haze', () => {
    const went = throughHaze(enough, near, out);
    expect(went?.did).toBe('turned');
    expect(went?.to.x).toBeCloseTo(haze.x + haze.outside);
    expect(went?.to.z).toBeCloseTo(haze.z);
    // It points away, so that sailing on does not bring it back.
    expect(Math.sin(went?.to.facing ?? 0)).toBeCloseTo(1);
    expect(haze.outside).toBeGreaterThan(haze.enters + 5);
  });

  it('turns one back that is in the very middle', () => {
    const went = throughHaze(enough, { x: haze.x, z: haze.z, facing: 1 }, out);
    const { x = 0, z = 0 } = went?.to ?? {};
    expect(Math.hypot(x - haze.x, z - haze.z)).toBeCloseTo(haze.outside);
  });

  it('lets one with the map in, and out again without being taken straight back', () => {
    const went = throughHaze(enough, near, { ...out, hasMap: true });
    if (!went) throw new Error('Nothing happened');
    expect(went.did).toBe('in');
    const within = { ...out, isWithin: true, hasMap: true };
    expect(throughHaze(enough, went.to, within)).toBeUndefined();
    const edge = { x: middle.x, z: middle.z + leaves + 1, facing: 0 };
    const left = throughHaze(enough, edge, within);
    expect(left?.did).toBe('out');
    if (!left) return;
    expect(throughHaze(enough, left.to, { ...out, hasMap: true })).toBeUndefined();
  });

  it('lets anybody out, with a map or none', () => {
    const edge = { x: middle.x + leaves + 1, z: middle.z, facing: 2 };
    expect(throughHaze(enough, edge, { ...out, isWithin: true })?.did).toBe('out');
  });
});

describe('the scales', () => {
  const { scales } = enough;
  const kind = (id: string) => {
    const found = FISH.find((one) => one.id === id);
    if (!found) throw new Error(`No fish ${id}`);
    return found;
  };

  it('find gold worth nothing and plain fish worth most', () => {
    for (const id of scales.gilt) expect(weighsPlain(enough, kind(id)), id).toBe(0);
    const plain = Object.keys(scales.plain).map((id) => weighsPlain(enough, kind(id)));
    expect(Math.min(...plain)).toBeGreaterThan(scales.worth.common ?? 0);
  });

  it('are full after a day, and empty on the next', () => {
    let share = { all: 0, day: '', today: 0 };
    let full = false;
    for (let i = 0; i < 4; i++) {
      const laid = onTheScales(enough, share, '2026-12-27', 3);
      expect(laid).toBeDefined();
      if (!laid) return;
      ({ share, full } = laid);
    }
    expect(full).toBe(true);
    expect(onTheScales(enough, share, '2026-12-27', 3)).toBeUndefined();
    expect(onTheScales(enough, share, '2026-12-28', 3)?.share.today).toBe(3);
  });

  it('do not go down for what weighs nothing', () => {
    expect(onTheScales(enough, { all: 0, day: '', today: 0 }, '2026-12-27', 0)).toBeUndefined();
  });
});
