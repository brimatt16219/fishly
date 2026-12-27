import { SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { anHour } from './crews.ts';
import {
  cornersRest,
  drawCorner,
  drawLoad,
  drawMark,
  type GrabDraw,
  type GrabRecord,
  GrabRun,
  newHaul,
  plainParts,
  readGrabRecord,
  readGrabRequest,
  seeksCorner,
  teapotFish,
  wonOf,
  worthOf,
  writeGrabRecord,
} from './grab.ts';
import { WalkMap } from './walk.ts';

const { grab: RULES, grabOdds: ODDS } = CONTENT;
const NEW: GrabRecord = { hauls: 0, corners: [], since: 0, chests: 0, openedAt: 0 };
const NOW = Date.UTC(2026, 11, 27);
const { steps: STEPS } = RULES.tray;

/** Plays a load as a page does: winds while the tray swings less than `calm`, seen so many steps late. */
function play(draw: GrabDraw, calm: number, late = 14) {
  const haul = newHaul(RULES, draw);
  const grips: { hand: 0; held: boolean; step: number }[] = [];
  const swings: number[] = [];
  let held = false;
  let tray = haul.at(0);
  while (!tray.isOver) {
    swings.push(Math.abs(tray.tilt) + Math.abs(tray.turn) / 4);
    const seen = swings.at(-1 - late) ?? 0;
    const wants: boolean = held ? seen < calm : seen < calm * 0.55;
    if (wants !== held) {
      held = wants;
      grips.push({ hand: 0, held, step: tray.step });
      haul.set(grips);
    }
    tray = haul.at(tray.step + 1);
  }
  return { tray, grips };
}
const loadOf = (count: number, seed: number): string[] =>
  drawLoad(RULES, ODDS, NEW, { count, now: NOW, seed });

/** Over many trays of a crane: the share that is kept, and the seconds of one. */
function over(count: number, hard: number, calm: number): { kept: number; seconds: number } {
  let [kept, steps] = [0, 0];
  const trays = 120;
  for (let seed = 1; seed <= trays; seed++) {
    const { tray } = play({ load: loadOf(count, seed), seed, hard }, calm);
    kept += wonOf(tray).length / count;
    steps += tray.step;
  }
  return { kept: kept / trays, seconds: steps / trays / STEPS };
}

describe('the tray of a grab', () => {
  it('keeps nearly everything for a calm hand and little for one that only winds', () => {
    for (const { id, things, hard } of RULES.cranes) {
      const calm = over(things, hard, 0.12);
      const rash = over(things, hard, 9);
      expect(calm.kept, id).toBeGreaterThan(0.75);
      expect(calm.seconds, id).toBeLessThan(50);
      expect(rash.kept, id).toBeLessThan(0.55);
      expect(rash.seconds, id).toBeLessThan(calm.seconds);
    }
  });

  it('comes to the same end in the room as on the page', () => {
    for (let seed = 1; seed < 30; seed++) {
      const draw = { load: loadOf(4, seed), seed, hard: 1 };
      const { tray, grips } = play(draw, 0.14);
      const run = new GrabRun(RULES, draw, 100);
      for (const { hand, held, step } of grips) {
        expect(run.hear(hand, held, step, 100 + step / STEPS + 0.2)).toBe(true);
      }
      expect(run.settle(100 + tray.step / STEPS)).toBeUndefined();
      const end = run.settle(100 + tray.step / STEPS + 1.1);
      expect(end && wonOf(end)).toEqual(wonOf(tray));
    }
  });

  it('puts a word that comes late where the room is, and none later than now', () => {
    const run = new GrabRun(RULES, { load: ['tin'], seed: 1, hard: 0 }, 0);
    expect(run.hear(0, true, 10, 5)).toBe(false);
    expect(run.grips[0]?.step).toBe(4 * STEPS);
    expect(run.hear(0, false, 9_000, 6)).toBe(false);
    expect(run.grips[1]?.step).toBe(6 * STEPS + 6);
  });

  it('wins nothing on a tray that never came up', () => {
    const haul = newHaul(RULES, { load: ['tin', 'bell'], seed: 3, hard: 0 });
    const tray = haul.at(RULES.tray.most * STEPS + 1);
    expect(tray.isOver).toBe(true);
    expect(wonOf(tray)).toEqual([]);
  });
});

describe('the corners of a map', () => {
  it('are certain by the third haul without one, and never two in a load', () => {
    for (let seed = 0; seed < 300; seed++) {
      const load = drawLoad(RULES, ODDS, { ...NEW, since: 2 }, { count: 4, now: NOW, seed });
      expect(load.filter((id) => id === 'corner')).toHaveLength(1);
    }
  });

  it('do not come beside a map in hand, with all of them, or for a while after a chest', () => {
    expect(seeksCorner(RULES, NEW, NOW)).toBe(true);
    expect(seeksCorner(RULES, { ...NEW, map: 'reef' }, NOW)).toBe(false);
    expect(seeksCorner(RULES, { ...NEW, corners: [0, 1, 2, 3] }, NOW)).toBe(false);
    const after = { ...NEW, chests: 1, openedAt: NOW };
    expect(seeksCorner(RULES, after, NOW + 19 * 3_600_000)).toBe(false);
    expect(seeksCorner(RULES, after, NOW + 20 * 3_600_000)).toBe(true);
    expect(cornersRest(RULES, after, NOW + 3_600_000)).toBe(19 * 3_600_000);
  });

  it('are always one that is lacking', () => {
    for (let seed = 0; seed < 50; seed++) {
      expect([1, 3]).toContain(drawCorner(RULES, [0, 2], seed));
    }
  });

  it('lead to an island that one knows, or to open water', () => {
    const marks = (visited: string[]) =>
      new Set(
        Array.from({ length: 300 }, (_, seed) => drawMark(RULES, visited, seed)?.island ?? 'sea'),
      );
    expect(marks([])).toEqual(new Set(['sea']));
    expect(marks(['drizzle-end'])).toEqual(new Set(['sea', 'drizzle-end']));
  });

  it('are kept in one record, and anything odd in it is nothing', () => {
    const record = { hauls: 9, corners: [2, 0], since: 1, map: 'reef', chests: 3, openedAt: 5 };
    expect(readGrabRecord({ count: 9, found: writeGrabRecord(record) })).toEqual(record);
    expect(readGrabRecord(undefined)).toEqual(NEW);
    const odd = readGrabRecord({ count: 1, found: ['c:x,1,1,99', 's:-4', 't:no'] });
    expect(odd).toEqual({ ...NEW, hauls: 1, corners: [1] });
  });
});

describe('what a haul brings', () => {
  const hour = { coins: 60_000, xp: 6_000 };

  it('is less than fishing would in the time, and with the rod for it little more', () => {
    for (const { id, things, hard } of RULES.cranes) {
      for (const [times, most] of [
        [1, 0.75],
        [2, 1.3],
      ] as const) {
        let [coins, seconds] = [0, 0];
        for (let seed = 1; seed <= 150; seed++) {
          const { tray } = play({ load: loadOf(things, seed), seed, hard }, 0.12);
          coins += worthOf(RULES, wonOf(tray), hour, times).coins;
          // To take hold of the crane, to look at what came up, and the ready of a tray.
          seconds += tray.step / STEPS + 9;
        }
        const share = ((coins / seconds) * 3600) / hour.coins;
        expect(share, `${id} ${times}`).toBeLessThan(most);
        expect(share, `${id} ${times}`).toBeGreaterThan(0.25);
      }
    }
  });

  it('doubles all but a corner and a chest for a rod made for it', () => {
    const tray = ['bell', 'barrel', 'box', 'teapot', 'corner'];
    expect(worthOf(RULES, tray, hour)).toEqual({
      ...{ coins: 240, xp: 24, bait: { 'ships-biscuit': 2 } },
      ...{ parts: 1, fish: 1, corner: true, chest: false },
    });
    const twice = worthOf(RULES, tray, hour, 2);
    expect(twice).toMatchObject({ coins: 480, parts: 2, fish: 2, corner: true });
    expect(worthOf(RULES, ['chest'], hour, 2)).toEqual(worthOf(RULES, ['chest'], hour));
  });

  it('is a fish of the Drop out of a teapot, and nothing great', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      const fish = teapotFish(CONTENT, { time: 'day', weather: 'clear', season: 'winter' }, seed);
      const kind = CONTENT.fish.find(({ id }) => id === fish?.fishId);
      expect(CONTENT.secrets[kind?.id ?? '']?.habitats).toContain('drop');
      seen.add(kind?.rarity ?? '');
    }
    expect(seen).toEqual(new Set(['common', 'uncommon', 'rare']));
  });

  it('is plain parts, as many as it says', () => {
    const parts = plainParts(CONTENT, 3, 8);
    expect(Object.values(parts).reduce((sum, one) => sum + one, 0)).toBe(3);
  });

  it('gives a chest a quarter of an hour at most, once a day', () => {
    expect(RULES.chest.minutes).toBeLessThanOrEqual(15);
    expect(RULES.rests).toBeGreaterThanOrEqual(20);
    const first = anHour(CONTENT.week, 0);
    expect(worthOf(RULES, ['chest'], first).coins).toBeLessThan(first.coins / 4);
  });
});

describe('the places of it', () => {
  const walk = new WalkMap(SEA_MAP);
  const round = (x: number, z: number, out: number) =>
    Array.from({ length: 8 }, (_, i) => ({
      x: x + out * Math.sin((i * Math.PI) / 4),
      z: z + out * Math.cos((i * Math.PI) / 4),
    }));

  it('are where one can stand: the cranes, the table and every cross on land', () => {
    for (const { x, z } of [...RULES.cranes, RULES.table]) {
      expect(walk.fits(x, z), `${x}, ${z}`).toBe(true);
    }
    for (const { id, island, x, z } of RULES.marks) {
      if (island === undefined) continue;
      const place = SEA.places.find((one) => one.id === island);
      const out = Math.hypot(x - (place?.x ?? 0), z - (place?.z ?? 0));
      expect(out, id).toBeLessThan(place?.radius ?? 0);
      for (const spot of round(x, z, 1.2)) expect(walk.fits(spot.x, spot.z), id).toBe(true);
    }
  });

  it('are open water for the other crosses, and the Dregs for the grounds', () => {
    for (const { id, island, x, z } of RULES.marks) {
      if (island !== undefined) continue;
      for (const place of SEA.places) {
        expect(Math.hypot(x - place.x, z - place.z), id).toBeGreaterThan(place.radius + 20);
      }
    }
    for (const { x, z } of RULES.grounds.at) {
      for (const spot of [{ x, z }, ...round(x, z, 5)]) {
        expect(walk.waterAt(spot.x, spot.z)?.habitat, `${x}, ${z}`).toBe('dregs');
      }
    }
  });
});

describe('what a page asks', () => {
  it('is read, and anything else is nothing', () => {
    const haul = { type: 'haul', at: 'small' };
    expect(readGrabRequest({ ...haul, more: 1 })).toEqual(haul);
    expect(readGrabRequest({ type: 'grip', held: true, hand: 0, step: 12 })).toBeDefined();
    for (const bad of [
      undefined,
      'haul',
      { type: 'haul' },
      { type: 'haul', at: 'x'.repeat(30) },
      { type: 'grip', held: 1, hand: 0, step: 1 },
      { type: 'grip', held: true, hand: 2, step: 1 },
      { type: 'grip', held: true, hand: 0, step: 1.5 },
      { type: 'grip', held: true, hand: 0, step: -1 },
      { type: 'steal' },
    ]) {
      expect(readGrabRequest(bad)).toBeUndefined();
    }
  });
});
