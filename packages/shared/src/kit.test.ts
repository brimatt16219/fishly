import { ARCHES, CLOTHES, CLOTHES_POWERS, LOOKS, powerKey, RODS, VARIANTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { Passed } from './arches.ts';
import {
  actOf,
  doesHelp,
  homeInOrder,
  isRaceOver,
  type Racing,
  racedOn,
  racesRecord,
  readPlayRequest,
  readRaces,
  readSails,
  sailsRecord,
  startsOf,
} from './boatPlay.ts';
import { gearOf } from './gear.ts';
import {
  clothesGive,
  dressed,
  hasPiece,
  readKitRequest,
  readProp,
  wornUnderneath,
  writeProp,
} from './kit.ts';

const at = (cold: boolean) =>
  ({
    area: 'coral-steps',
    time: 'night',
    weather: 'clear',
    sky: { id: 'clear', effects: {} },
    streak: 0,
    cold,
  }) as unknown as Parameters<typeof gearOf>[1];

describe('clothes that help a little', () => {
  const rod = RODS[0];
  if (!rod) throw new Error('No rod');
  const plain = { rod, enchants: [], charms: [] };

  it('give what they say, on top of the rod, and only when they do', () => {
    const lantern = clothesGive(['hat:lantern']);
    const bare = gearOf(plain, at(false));
    const worn = gearOf({ ...plain, clothes: lantern }, at(false));
    expect(worn.stats.lure).toBe(bare.stats.lure + 5);
    const mittens = clothesGive(['hands:mittens']);
    expect(gearOf({ ...plain, clothes: mittens }, at(false)).stats).toEqual(bare.stats);
    expect(gearOf({ ...plain, clothes: mittens }, at(true)).stats.calm).toBe(bare.stats.calm + 2);
  });

  it('count two at most, whatever is saved, and nothing that has no power', () => {
    const found = ['hat:nothing', ...CLOTHES_POWERS.map(powerKey)];
    const on = wornUnderneath([{ quest: CLOTHES.record, count: 9, found } as never]);
    expect(on).toHaveLength(2);
    expect(on).not.toContain('hat:nothing');
    expect(clothesGive(found.slice(1))).toHaveLength(2);
  });

  it('take a free place when they are put on, and push nothing out', () => {
    const from = { ...LOOKS.starting, hat: 'none' };
    const to = { ...from, hat: 'lantern' };
    expect(dressed([], from, to)).toEqual(['hat:lantern']);
    expect(dressed(['hat:lantern'], to, from)).toEqual(['hat:lantern']);
    expect(dressed(['hat:crab', 'hat:otter'], from, to)).toEqual(['hat:crab', 'hat:otter']);
  });

  it('are of use only to whoever has the piece', () => {
    const deeds = { level: 1, chests: 0, quests: [], places: [] } as never;
    const rules = { fish: [], book: {} } as never;
    const mittens = { part: 'hands', style: 'mittens' } as const;
    expect(hasPiece(mittens, LOOKS, rules, [], deeds)).toBe(true);
    expect(hasPiece({ part: 'hat', style: 'no-hat' }, LOOKS, rules, [], deeds)).toBe(false);
  });

  it('are asked for in few words, and a propped rod is written as it is read', () => {
    expect(readKitRequest({ type: 'power', key: 'hat:crab', on: true })).toBeDefined();
    expect(readKitRequest({ type: 'power', key: 'hat:crab' })).toBeUndefined();
    expect(readKitRequest({ type: 'prop', rodId: 7 })).toBeUndefined();
    expect(readKitRequest({ type: 'prop', rodId: 'x'.repeat(99) })).toBeUndefined();
    const prop = { rodId: 'soup-drum-rod', x: 1.25, z: -30.5, facing: 3.14 };
    expect(readProp(writeProp(prop))).toEqual(prop);
    expect(readProp('')).toBeUndefined();
    expect(readProp('rod|1|x|2')).toBeUndefined();
  });
});

describe('sails in the colours of a fish', () => {
  it('are kept with the one that is worn, which is one of them', () => {
    const [coat = ''] = VARIANTS.coats.map(({ id }) => id);
    const sails = { known: [coat], worn: coat };
    expect(readSails([sailsRecord(sails)])).toEqual(sails);
    expect(readSails([sailsRecord({ known: [], worn: coat })]).worn).toBe('');
    expect(readPlayRequest({ type: 'coat', coat: 'made-up' })).toBeUndefined();
    expect(readPlayRequest({ type: 'coat', coat: null })).toEqual({ type: 'coat', coat: null });
  });
});

describe('a race through the arches', () => {
  const racer = (more: Partial<Racing> = {}): Racing => ({
    id: 'a',
    name: 'A',
    boat: 'rowboat',
    after: 5,
    ...more,
  });
  /** Through a gate of the course, a second either side of a moment. */
  const gate = (index: number, moment: number): [Passed, Passed] => {
    const { arch: which, way } = ARCHES.course[index] ?? { arch: 0, way: 1 };
    const arch = ARCHES.arches[which];
    if (!arch) throw new Error('No arch');
    const x = (arch.left + arch.right) / 2;
    return [
      { x, z: arch.z - way, at: moment - 1 },
      { x, z: arch.z + way, at: moment + 1 },
    ];
  };

  it('lets the slowest off first, by the swift times of the boats', () => {
    const [galleon = -1, cutter = -1] = startsOf(ARCHES, ['old-galleon', 'racing-cutter']);
    expect(galleon).toBe(0);
    expect(cutter).toBeCloseTo(49 - 26);
  });

  it('counts nobody who goes under the first arch before their time', () => {
    const early = racedOn(ARCHES, racer(), ...gate(0, 3));
    expect(early.early).toBe(true);
    expect(early.racer.run).toBeUndefined();
    const fair = racedOn(ARCHES, early.racer, ...gate(0, 9));
    expect(fair).toMatchObject({ gate: 0, racer: { run: { next: 1, from: 9 } } });
  });

  it('is home once all the gates are gone through, by the clock of the call', () => {
    let one = racer();
    ARCHES.course.forEach((_, index) => {
      ({ racer: one } = racedOn(ARCHES, one, ...gate(index, 10 + index * 4)));
    });
    expect(one.home).toBeCloseTo(10 + (ARCHES.course.length - 1) * 4);
    // Whatever they sail then changes nothing.
    expect(racedOn(ARCHES, one, ...gate(0, 90)).racer).toEqual(one);
  });

  it('is won by whoever is home first, and over when nobody is out', () => {
    const racers = [racer({ home: 40 }), racer({ id: 'b', home: 38 }), racer({ id: 'c' })];
    expect(isRaceOver(racers, 60)).toBe(false);
    expect(isRaceOver([...racers.slice(0, 2), racer({ id: 'c', out: true })], 60)).toBe(true);
    expect(isRaceOver(racers, 999)).toBe(true);
    expect(homeInOrder(racers).map(({ id }) => id)).toEqual(['b', 'a']);
    expect(readRaces([racesRecord({ sailed: 7, won: 3 })])).toEqual({ sailed: 7, won: 3 });
  });
});

describe('an act that helps', () => {
  it('helps once, and again only after its rest', () => {
    const boat = actOf('fishing-boat');
    const plain = actOf('rowboat');
    if (!boat || !plain) throw new Error('no such act');
    expect(doesHelp(plain, 0, undefined)).toBe(false);
    expect(doesHelp(boat, 10, undefined)).toBe(true);
    expect(doesHelp(boat, 16, 10)).toBe(false);
    expect(doesHelp(boat, 160, 10)).toBe(true);
  });
});
