import { BREATH, OFF_CHART, SEA, SEA_MAP } from '@fishly/content';
import { CHEST } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { openWays } from './bell.ts';
import { breathAt, breathWater, ledgesHold, opensBellows } from './bellows.ts';
import { castLanding } from './cast.ts';
import { catchTable } from './catch.ts';
import { placeAt } from './chart.ts';
import { BELLOWS_AT, insideOf } from './hall.ts';
import { readIsleRequest } from './isles.ts';
import { WalkMap } from './walk.ts';

const shut = new WalkMap(SEA_MAP);
const none = { bell: false, quests: [], puzzles: [] };
const dry = shut.with(openWays(SEA_MAP.ways, { ...none, breath: true }));
const { entrance, door, out } = BREATH;
/** The two that are never covered, and the lake between them and the door. */
const quest = CONTENT.quests.find(({ id }) => id === 'say-ninety-nine');
const [bone, heart] = (quest?.steps ?? []).flatMap(({ task }) =>
  task.by === 'find' ? task.spots : [],
);
if (!bone || !heart) throw new Error('Nothing to listen at');

describe('the Bellows', () => {
  it('is a floor of its own beyond the sea, on no chart, clear of the Low Hold', () => {
    expect(OFF_CHART.find(({ id }) => id === 'bellows')).toMatchObject(BELLOWS_AT);
    expect(BELLOWS_AT.z - BELLOWS_AT.radius).toBeGreaterThan(SEA.reach);
    for (const spot of [entrance, door, bone, heart]) {
      expect(insideOf(spot.x, spot.z)).toBe('bellows');
    }
    expect(insideOf(CONTENT.hold.entrance.x, CONTENT.hold.entrance.z)).toBe('hold');
    expect(placeAt(SEA, entrance.x, entrance.z)).toBeUndefined();
    expect(insideOf(out.x, out.z)).toBeUndefined();
    expect(placeAt(SEA, out.x, out.z)?.id).toBe('emberjaw-caldera');
  });

  it('has a hatch behind the forge that can be walked to and come out by', () => {
    const hatch = CONTENT.hidden.find(({ id }) => id === BREATH.hidden);
    const dock = CONTENT.boatDocks.find(({ name }) => name === 'Emberjaw Caldera');
    if (!hatch || !dock) throw new Error('No hatch or no dock');
    expect(shut.fits(out.x, out.z)).toBe(true);
    expect(shut.route(dock, out, 0.4, 90)).toBeDefined();
    expect(Math.hypot(out.x - hatch.x, out.z - hatch.z)).toBeLessThan(hatch.reach);
  });

  it('breathes once in three hours, by the clock alone, and always warns first', () => {
    const { first, every, sinks, rises, warns, climbs } = BREATH;
    expect(breathAt(BREATH, first)).toMatchObject({ state: 'in', height: 1 });
    expect(breathAt(BREATH, first + sinks)).toMatchObject({ state: 'in', height: 0 });
    expect(breathAt(BREATH, first + rises - warns / 2)).toMatchObject({ state: 'warns' });
    expect(breathAt(BREATH, first + rises)).toMatchObject({ state: 'out', height: 0 });
    expect(breathAt(BREATH, first + rises + climbs).height).toBeCloseTo(1);
    let before = breathAt(BREATH, 0);
    for (let hour = 0.01; hour < 24; hour += 0.01) {
      const now = breathAt(BREATH, hour);
      // It never rises but after the warning, and never leaps.
      if (now.state === 'out' && before.state !== 'out') expect(before.state).toBe('warns');
      expect(Math.abs(now.height - before.height)).toBeLessThan(0.06);
      expect(now.left).toBeGreaterThan(0);
      expect(breathAt(BREATH, hour + every * 8).state).toBe(now.state);
      // Wherever the ledges hold, the lava is under them.
      const level = CHEST.low + (CHEST.high - CHEST.low) * now.height;
      if (ledgesHold(BREATH, hour)) expect(level).toBeLessThan(CHEST.ledge);
      before = now;
    }
  });

  it('has ledges to its breastbone and its heart while he breathes in, and none while he does not', () => {
    expect(shut.fits(entrance.x, entrance.z)).toBe(true);
    for (const spot of [bone, heart]) {
      expect(shut.fits(spot.x, spot.z)).toBe(true);
      expect(dry.route(entrance, spot, 0.3)).toBeDefined();
      expect(shut.route(entrance, spot, 0.4)).toBeUndefined();
      // And the way back.
      expect(dry.route(spot, entrance, 0.3)).toBeDefined();
    }
    const steps = dry.route(entrance, heart, 0.3) ?? [];
    let [length, at] = [0, entrance as { x: number; z: number }];
    for (const step of steps) {
      length += Math.hypot(step.x - at.x, step.z - at.z);
      at = step;
    }
    // Out to the heart and back in the time there is, with half of it to spare.
    const seconds = (BREATH.rises - BREATH.sinks) * 60;
    expect((2 * length) / CONTENT.world.walkSpeed).toBeLessThan(seconds / 2);
  });

  it('has a doctor who stands in the way, and can be walked up to', () => {
    const doctor = CONTENT.townsfolk.people.find(({ id }) => id === 'phyllida');
    if (!doctor) throw new Error('No doctor');
    expect(shut.fits(doctor.x, doctor.z)).toBe(false);
    const near = Array.from({ length: 16 }, (_, i) => ({
      x: doctor.x + (doctor.reach - 0.6) * Math.sin((i * Math.PI) / 8),
      z: doctor.z + (doctor.reach - 0.6) * Math.cos((i * Math.PI) / 8),
    }));
    expect(near.some((spot) => shut.fits(spot.x, spot.z) && shut.route(entrance, spot))).toBe(true);
  });

  it('lets nobody out of it but by the door', () => {
    for (const [x, z] of [
      [0, 30],
      [30, 0],
      [-30, 0],
      [0, -30],
      [20, 20],
      [-20, -20],
    ] as const) {
      const to = { x: BELLOWS_AT.x + x, z: BELLOWS_AT.z + z };
      expect(dry.route(entrance, to, 0.5), `${x}, ${z}`).toBeUndefined();
    }
  });

  it('is asked to be left in the way the Low Hold is', () => {
    expect(readIsleRequest({ type: 'climb' })).toEqual({ type: 'climb' });
  });

  const table = (habitat: string) =>
    catchTable(CONTENT, {
      area: BREATH.area,
      habitat,
      time: 'night',
      weather: 'clear',
      season: 'winter',
      rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 1000 },
    }).map(({ fish: { id } }) => id);

  it('has other fish as the lava rises, and its greatest under the heart, out of reach from the door', () => {
    const [low, high] = [BREATH.first + 0.5, BREATH.first + 2];
    const pool = (habitat: string) => ({ area: BREATH.area, habitat });
    expect(breathWater(BREATH, pool('banked-fire'), low).habitat).toBe('banked-fire');
    expect(breathWater(BREATH, pool('banked-fire'), high).habitat).toBe('risen-fire');
    expect(breathWater(BREATH, pool('heart-fire'), low).habitat).toBe('banked-fire');
    expect(breathWater(BREATH, pool('heart-fire'), high).habitat).toBe('heart-fire');
    const dew = pool('breath-dew');
    expect(breathWater(BREATH, dew, high)).toBe(dew);
    expect(table('banked-fire')).toContain('grateperch');
    expect(table('risen-fire')).not.toContain('grateperch');
    expect(table('risen-fire')).toContain('leather-bellowsfish');
    expect(table('risen-fire')).not.toContain('kindleheart');
    expect(table('heart-fire')).toContain('kindleheart');

    const waters = (from: { x: number; z: number }) =>
      new Set(
        Array.from({ length: 48 * 11 }, (_, i) => {
          const way = (Math.floor(i / 11) * Math.PI) / 24;
          const { x, z } = castLanding(from.x, from.z, way, (i % 11) / 10, CONTENT.cast);
          return shut.waterAt(x, z)?.habitat;
        }),
      );
    expect(waters(entrance)).toContain('banked-fire');
    expect(waters(heart)).toContain('heart-fire');
    // From nowhere by the door does an ordinary cast reach it.
    for (let x = -30; x <= 30; x++) {
      for (let z = -30; z <= 30; z++) {
        const from = { x: BELLOWS_AT.x + x, z: BELLOWS_AT.z + z };
        if (!shut.fits(from.x, from.z) || !shut.route(entrance, from, 0.5)) continue;
        const reaches = waters(from);
        // But for the corner of the bay that runs up to the pool of dew.
        if (reaches.has('heart-fire')) expect(reaches.has('breath-dew')).toBe(true);
      }
    }
  }, 60_000);

  it('has water that any rod may be cast into, beside the door', () => {
    const dew = SEA_MAP.pools?.find(({ habitat }) => habitat === 'breath-dew');
    expect(dew?.liquid).toBeUndefined();
    const reaches = Array.from({ length: 48 }, (_, i) => {
      const { x, z } = dew?.outline.reduce(
        (sum, [cx, cz]) => ({
          x: sum.x + cx / dew.outline.length,
          z: sum.z + cz / dew.outline.length,
        }),
        { x: 0, z: 0 },
      ) ?? { x: 0, z: 0 };
      const way = (i * Math.PI) / 24;
      return { x: x + 4.5 * Math.sin(way), z: z + 4.5 * Math.cos(way) };
    }).some((spot) => shut.fits(spot.x, spot.z) && shut.route(entrance, spot, 0.4));
    expect(reaches).toBe(true);
    expect(table('breath-dew').sort()).toEqual(['coughdrop', 'perspirat']);
  });

  it('opens to whoever has half of the page of the Caldera, and stays open to whoever has been in', () => {
    const page = CONTENT.fish.filter(({ area }) => area === 'emberjaw-caldera');
    const record = (fishId: string) => ({
      fishId,
      catches: 1,
      bestGrams: 1,
      shiny: false,
      giant: false,
      coats: [],
      lastShiny: 0,
      firstAt: 0,
    });
    const half = page.slice(0, Math.ceil(page.length / 2)).map(({ id }) => record(id));
    const book = half as unknown as Parameters<typeof opensBellows>[2];
    expect(opensBellows(BREATH, CONTENT, [], [])).toBe(false);
    expect(opensBellows(BREATH, CONTENT, [...book].slice(1), [])).toBe(false);
    expect(opensBellows(BREATH, CONTENT, book, [])).toBe(true);
    // The page will grow. A door once opened does not shut again.
    expect(opensBellows(BREATH, CONTENT, [], [BREATH.hidden])).toBe(true);
  });
});
