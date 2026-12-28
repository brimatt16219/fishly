import { FLEETING } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  bowlAfter,
  brightLightAt,
  doubtfulNow,
  doubtfulOut,
  doubtfulSpot,
  fleetingWater,
  isAtBowl,
  isDoubtfulGoing,
  isFleetingWater,
  isWicked,
  plateState,
  woodAge,
  woodGrown,
  woodNeeds,
  woodWorth,
} from './fleeting.ts';
import { WalkMap } from './walk.ts';

const { wood, bowls, doubtful, bright } = FLEETING;
const HOUR = 3_600_000;
const stage = { n: 3, given: 0, needs: 100, began: 0 };

describe('the Overnight Wood', () => {
  it('goes through its five ages and begins again', () => {
    expect([0, 1, 2, 3, 4, 5].map((n) => woodAge(wood, n).id)).toEqual([
      'seed',
      'spring',
      'summer',
      'orchard',
      'winter',
      'seed',
    ]);
  });

  it('grows with what it is given, slowly by itself, and stands for a while whatever it gets', () => {
    expect(woodGrown(wood, stage, 0)).toBe(0);
    expect(woodGrown(wood, { ...stage, given: 50 }, 0)).toBeCloseTo(0.5);
    expect(woodGrown(wood, { ...stage, given: 5000 }, HOUR * 0.5)).toBe(0.99);
    expect(woodGrown(wood, { ...stage, given: 5000 }, HOUR * wood.lasts.least)).toBe(1);
    expect(woodGrown(wood, stage, HOUR * wood.lasts.most * 0.5)).toBeCloseTo(0.5);
    expect(woodGrown(wood, stage, HOUR * wood.lasts.most)).toBe(1);
  });

  it('asks more of many than of few, within its bounds', () => {
    const needsAfter = (given: number, hours: number) =>
      woodNeeds(wood, { ...stage, given }, HOUR * hours);
    expect(needsAfter(0, 30)).toBe(wood.needs.least);
    expect(needsAfter(100, 5)).toBe(20 * wood.needs.hours);
    expect(needsAfter(1_000_000, 1)).toBe(wood.needs.most);
  });

  it('counts its own fish by their rarity, and no other', () => {
    const worth = (id: string) =>
      woodWorth(
        wood,
        CONTENT.fish.find((fish) => fish.id === id),
        CONTENT.secrets[id]?.habitats,
      );
    expect(worth('rootlet')).toBe(1);
    expect(worth('next-year')).toBe(20);
    expect(worth('perhapsling')).toBe(0);
    expect(worth('nothing')).toBe(0);
  });
});

describe('a wicked night of the wood', () => {
  const pond = { area: wood.area, habitat: 'pond-seed' };
  const at = (age: number, hour: number) =>
    fleetingWater(FLEETING, pond, { x: 0, z: 0 }, { hour, age, bowls: [] });

  it('comes from the summer on, from nine until five, and to no other age', () => {
    const ages = [0, 1, 2, 3, 4, 5].filter((age) => isWicked(wood, age, 23));
    expect(ages).toEqual([2, 3, 4]);
    const hours = [20.9, 21, 0, 4.9, 5, 12].filter((hour) => isWicked(wood, 2, hour));
    expect(hours).toEqual([21, 0, 4.9]);
  });

  it('makes other water of the pond, whose fish bite back', () => {
    expect(at(2, 12)).toEqual({ ...pond, habitat: 'pond-summer' });
    const { bites } = wood.wicked;
    expect(at(2, 22)).toEqual({ ...pond, habitat: 'wicked-summer', bites });
    expect(at(1, 22)).toEqual({ ...pond, habitat: 'pond-spring' });
  });

  it('pays half as much XP again, and keeps every fish that the day has', () => {
    const area = CONTENT.areas.find(({ id }) => id === wood.area);
    const lives = (water: string) =>
      CONTENT.fish
        .filter(({ id }) => CONTENT.secrets[id]?.habitats.includes(water))
        .map(({ id }) => id);
    for (const { habitat, wicked } of wood.ages) {
      if (!wicked) continue;
      const own = area?.habitats.find(({ id }) => id === wicked)?.baseXp;
      expect(own).toBe((area?.baseXp ?? 0) * 1.5);
      expect(lives(wicked)).toEqual(expect.arrayContaining(lives(habitat)));
      expect(lives(wicked).length).toBe(lives(habitat).length + 3);
    }
  });

  it('has fish that the root takes as well', () => {
    const thumbnip = CONTENT.fish.find(({ id }) => id === 'thumbnip');
    expect(woodWorth(wood, thumbnip, CONTENT.secrets.thumbnip?.habitats)).toBe(4);
  });
});

describe('the rain bowls', () => {
  it('fill in the rain, run dry after it, and slower with the stopper in', () => {
    const full = bowlAfter(bowls, { level: 0, plugged: false }, bowls.fills, true);
    expect(full.level).toBe(1);
    expect(bowlAfter(bowls, full, bowls.drains / 2, false).level).toBeCloseTo(0.5);
    const kept = { ...full, plugged: true };
    expect(bowlAfter(bowls, kept, bowls.kept / 2, false)).toEqual({ level: 0.5, plugged: true });
    expect(bowlAfter(bowls, kept, bowls.kept, false)).toEqual({ level: 0, plugged: false });
  });

  it('have water in them only while there is enough', () => {
    const [bowl] = bowls.bowls;
    const spot = { x: bowl?.x ?? 0, z: bowl?.z ?? 0 };
    const water = { area: bowls.area, habitat: bowls.habitat };
    const now = { hour: 12, age: 0 };
    expect(fleetingWater(FLEETING, water, spot, { ...now, bowls: [1, 0, 0] })).toEqual(water);
    expect(fleetingWater(FLEETING, water, spot, { ...now, bowls: [0.1, 1, 1] })).toBeUndefined();
  });

  it('can each be cast into from the ground about it, two steps back', () => {
    const walk = new WalkMap(SEA_MAP);
    for (const { x, z, id } of bowls.bowls) {
      expect(walk.waterAt(x, z), id).toMatchObject({ area: bowls.area, habitat: bowls.habitat });
      const from = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2)
        .map((a) => ({ x: x + Math.sin(a) * 3.4, z: z + Math.cos(a) * 3.4 }))
        .filter((spot) => walk.fits(spot.x, spot.z) && walk.castReaches(spot.x, spot.z, x, z));
      expect(from.length, id).toBeGreaterThan(6);
    }
  });

  it('say so to whoever stands too near', () => {
    const [bowl] = bowls.bowls;
    const { x = 0, z = 0 } = bowl ?? {};
    expect(isAtBowl(bowls, { x: x + 2.4, z }, { x: x - 2.4, z })).toBe(true);
    expect(isAtBowl(bowls, { x: x + 3.4, z }, { x, z })).toBe(false);
    expect(isAtBowl(bowls, { x: x + 9, z }, { x: x + 6, z })).toBe(false);
  });
});

describe('Doubtful Isle', () => {
  const night = { hour: 22, weather: 'fog', day: 4, moonless: false } as const;

  it('stands somewhere on nights of fog or without a moon, and at no other time', () => {
    expect(doubtfulNow(doubtful, night)).toEqual(doubtfulSpot(doubtful, 4));
    expect(doubtfulNow(doubtful, { ...night, weather: 'clear', moonless: true })).toBeDefined();
    expect(doubtfulNow(doubtful, { ...night, weather: 'clear' })).toBeUndefined();
    expect(doubtfulNow(doubtful, { ...night, hour: 12 })).toBeUndefined();
    expect(doubtfulNow(doubtful, { ...night, hour: 5.9 })).toBeDefined();
    expect(doubtfulNow(doubtful, { ...night, hour: 6 })).toBeUndefined();
  });

  it('is at each of its spots in turn, and never twice running', () => {
    const at = Array.from({ length: 8 }, (_, day) => JSON.stringify(doubtfulSpot(doubtful, day)));
    expect(new Set(at).size).toBe(8);
  });

  it('says that it will go, and lets a boat out the way it sailed', () => {
    expect(isDoubtfulGoing(doubtful, 5.5)).toBe(true);
    expect(isDoubtfulGoing(doubtful, 23)).toBe(false);
    const out = doubtfulOut(doubtful, { x: 10, z: 20 }, Math.PI / 2);
    expect(out.x).toBeCloseTo(10 + doubtful.outside);
    expect(out.z).toBeCloseTo(20);
    // Clear of the fog, so that nobody is taken straight in again.
    expect(doubtful.outside).toBeGreaterThan(doubtful.enters + 8);
  });

  it('answers a plate on another night only', () => {
    expect([undefined, 7, 6].map((last) => plateState(last, 7))).toEqual([
      'empty',
      'left',
      'answered',
    ]);
  });
});

describe('Brightfoot', () => {
  it('turns through its three lights again and again', () => {
    const seen = Array.from({ length: 24 }, (_, hour) => brightLightAt(bright, hour));
    // Each comes twice in the hours that a rainbow stands.
    for (const light of [0, 1, 2]) {
      expect(seen.slice(6, 18).filter((one) => one === light)).toHaveLength(4);
    }
  });
});

it('nobody is set a task for a week in a water that may not be there', () => {
  for (const habitat of ['pond-summer', 'rain-bowl', 'doubtful-water', 'green-light']) {
    expect(isFleetingWater(FLEETING, habitat)).toBe(true);
  }
  expect(isFleetingWater(FLEETING, 'kettle')).toBe(false);
});
