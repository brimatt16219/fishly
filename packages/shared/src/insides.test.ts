import {
  CUPS,
  FLEETING,
  HALF_PINT,
  HIDDEN_PLACES,
  INSIDE_ROOMS,
  INSIDES,
  NIGHT,
  QUAY_SPAWN,
  RAIN_IDS,
  SEA_MAP,
  TOWNSFOLK,
} from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { courseSeconds, cupAt, legSeconds, readCupRequest } from './cups.ts';
import {
  type Done,
  hasDone,
  insideAt,
  isOpen,
  isWalkedInto,
  outOf,
  readDoorRequest,
  type Threshold,
  thresholdsOf,
  wayThrough,
} from './insides.ts';
import { WalkMap } from './walk.ts';

const shut = new WalkMap(SEA_MAP);
/** With the old streets of the Fen standing, and what lies under its kitchen: every way there ever is. */
const sea = shut.with((SEA_MAP.ways ?? []).map(({ id }) => id));
const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
/** Where one steps ashore on each island that has insides. */
const LANDINGS: Readonly<Record<string, { x: number; z: number }>> = {
  'coral-steps': { x: 103, z: 408 },
  lanternquay: QUAY_SPAWN,
  // Both are on Glowering now, each with its own landing.
  candlemouth: { x: -618 - 46, z: -72 + 88.2 },
  hollowkeel: { x: -239.4, z: 209 },
  crookgable: { x: -88, z: 454 },
  burnishaw: { x: 310, z: 643 },
  highlorn: { x: 479, z: -73 },
  'frostspire-reach': { x: 78.4, z: -873 },
  'mistmere-fen': { x: -316 + 38, z: -236 + 32.6 },
  'emberjaw-caldera': { x: 548.3, z: -433.2 },
  swelter: { x: 492, z: -822.8 },
  'old-daylight': { x: 600, z: 820 + 72 },
  lashings: { x: -676.6, z: 347.4 },
  'stormcrown-isles': { x: 1020, z: 335.6 },
  'sunken-choir': { x: -230, z: 805 },
  'the-dangles': { x: -840, z: -680 + 14 },
  godsdeep: { x: -985 + 4, z: 130 + 23 },
  // All of Nodaway, from its jetty in the south.
  nodaway: { x: 900, z: -700 + 84 },
  'moon-basin': { x: 900, z: -700 + 84 },
  // On Owlight now, from its long jetty.
  'windfall-orchard': { x: 321, z: 195 },
  // Both on Rosewater now, from their own landings.
  'the-lowering': { x: -10 + 54, z: -566 - 60 + 28 },
  dullstone: { x: -360, z: -615 + 15.6 },
  'ebb-street': { x: -10 + 72, z: -566 + 12 + 25.2 },
  // All of Longwhile now, from its jetty in the south.
  longwhile: { x: -545, z: -367 },
  weighhouse: { x: -545, z: -367 },
  quarterholm: { x: -545, z: -367 },
  'upturned-glass': { x: -545, z: -367 },
  // The landing in the sea cave.
  glowering: { x: -618 + 12, z: -72 + 42 },
  // From the landing below Emberwick.
  thunderhearth: { x: 753, z: -352 + 86 },
  // From the jetty of Duskquill.
  duskquill: { x: 565 - 4, z: 310 + 94 },
  overlock: { x: -618 + 82, z: -72 + 15.2 },
  plughole: { x: -640 + 4, z: 600 + 13 },
  'lending-rocks': { x: 664, z: 277 },
  'tidelight-knoll': { x: 180, z: -262.8 },
};
const nothing: Done = { records: [], places: [] };
const everything: Done = {
  records: CONTENT.quests.map(({ id }) => ({ quest: id, step: 99, done: true })),
  places: HIDDEN_PLACES.map(({ id }) => id),
  time: 'night',
  dreams: true,
  rains: RAIN_IDS,
  ranks: { bailers: 5, searchers: 5, overdue: 5 },
  rods: CONTENT.rods,
  songs: ['low', 'high', 'between'],
  moonless: true,
  fought: CONTENT.bosses.map(({ id }) => id),
};
/** The drowned city lies, and the ledges below Soundings, in a place of its own between the sea and all other rooms. */
const isCity = (id: string) =>
  id.startsWith('choir-') ||
  id.startsWith('deep-') ||
  id === 'dangles-isles' ||
  id === 'upright-fleet' ||
  id === 'enough' ||
  // The beach that is shut till June lies under an open sky, by the layers of the Half-Pint.
  id === 'shut-beach';
/** One comes by boat to these, and steps ashore on a jetty. */
const isSailedTo = (id: string) => id === FLEETING.doubtful.room || id === 'enough';
const isNight = (id: string) => NIGHT.rooms.includes(id);
/** The nearest that two outlines come to each other. */
const gapOf = (one: (typeof INSIDE_ROOMS)[number], other: (typeof INSIDE_ROOMS)[number]) => {
  const line = ({ room, sea: at }: typeof one) =>
    room.shape.shell.flatMap(([x, z], i, all) => {
      const [nx, nz] = all[(i + 1) % all.length] ?? [x, z];
      return Array.from({ length: 12 }, (_, k) => ({
        x: at.x + x + ((nx - x) * k) / 12,
        z: at.z + z + ((nz - z) * k) / 12,
      }));
    });
  const others = line(other);
  return Math.min(...line(one).flatMap((a) => others.map((b) => Math.hypot(a.x - b.x, a.z - b.z))));
};
/** As far as the longest hall is from end to end. */
const FAR = 110;
const isCave = (id: string) => id.startsWith('glow-');
/** Ways of a line, which reach some caves that no door leads to: one is carried through, and gets off elsewhere. */
const isRiddenTo = (id: string) => id === 'glow-siding' || id === 'glow-reach';
/** A spot in a water: its middle, or beside it where an isle or a crossing lies in the middle. */
const wetOf = (at: { x: number; z: number }, outline: readonly (readonly [number, number])[]) => {
  const [mx, mz] = outline
    .reduce(([sx, sz], [x, z]) => [sx + x, sz + z] as const, [0, 0] as const)
    .map((sum) => sum / outline.length) as [number, number];
  const spots = [0, 0.3, 0.5, 0.7].flatMap((share) =>
    (share ? outline : outline.slice(0, 1)).map(([x, z]) => ({
      x: at.x + mx + (x - mx) * share,
      z: at.z + mz + (z - mz) * share,
    })),
  );
  return spots.find(({ x, z }) => shut.waterAt(x, z) && !shut.fits(x, z)) ?? spots[0];
};
const door = (id: string, side: 'a' | 'b'): Threshold => {
  const found = doors.find((one) => one.door.id === id && one.side === side);
  if (!found) throw new Error(id);
  return found;
};

describe('the rooms of every inside', () => {
  it('lie apart from each other and from everything else', () => {
    INSIDE_ROOMS.forEach((here, i) => {
      const { sea: one, room } = here;
      for (const there of INSIDE_ROOMS.slice(i + 1)) {
        const { sea: other } = there;
        // Its halls are so long that circles round them say little, so their walls are measured.
        if (isCity(room.id) && isCity(there.room.id)) {
          expect(gapOf(here, there), `${room.id} ${there.room.id}`).toBeGreaterThan(40);
          continue;
        }
        const apart = Math.hypot(one.x - other.x, one.z - other.z) - one.radius - other.radius;
        // Nobody sees 40 m on a computer, nor 60 with the wide view.
        expect(apart).toBeGreaterThan(60);
      }
      expect(one.z).toBeGreaterThan(isCity(room.id) ? 1600 : 2500);
    });
  });

  for (const { inside, room, sea: place } of INSIDE_ROOMS) {
    describe(room.id, () => {
      const here = doors.filter((one) => one.room === room.id);
      // Nobody walks into a night: they fall asleep, and lie on its bank.
      const lain = NIGHT.lies.angles.map((angle) => ({
        room: room.id,
        x: place.x + Math.sin(angle) * NIGHT.lies.out,
        z: place.z + Math.cos(angle) * NIGHT.lies.out,
      }));
      const hall = HALF_PINT.halls.find((one) => one.room === room.id);
      const stands = isNight(room.id)
        ? lain
        : // One comes to the banker's hall in the Half-Pint, and climbs out of its pool.
          hall
          ? [{ room: room.id, x: hall.x, z: hall.z }]
          : // One sails to Doubtful Isle, and steps ashore on its jetty.
            isSailedTo(room.id)
            ? [{ room: room.id, x: place.x, z: place.z + 7 }]
            : doors.filter((one) => one.to.room === room.id).map(({ to }) => to);

      // Whoever is on a line is carried through its rooms, and gets off out of doors.
      it.skipIf(inside.noWayOut === 'line' || isRiddenTo(room.id))(
        'has somewhere to stand by each of its doors, and a way from any to any other',
        () => {
          expect(stands.length).toBeGreaterThan(0);
          for (const stand of stands) {
            expect(sea.fits(stand.x, stand.z)).toBe(true);
            expect(insideAt(INSIDE_ROOMS, stand.x, stand.z)?.room.id).toBe(room.id);
            for (const one of here) {
              // To within its reach, which is all that its button or its threshold asks.
              const spot = [0, 0.2, 0.4, 0.6, 0.8, 1]
                .flatMap((share) =>
                  Array.from({ length: 12 }, (_, i) => ({
                    x: one.x + Math.sin((i / 6) * Math.PI) * one.reach * share * 0.95,
                    z: one.z + Math.cos((i / 6) * Math.PI) * one.reach * share * 0.95,
                  })),
                )
                .find(({ x, z }) => sea.fits(x, z) && sea.route(stand, { x, z }, 0.25, FAR));
              expect(spot, `${one.door.id} from ${stand.x}, ${stand.z}`).toBeDefined();
            }
          }
        },
      );

      it('lets nobody walk out of it, into its water or off its shelves', () => {
        const { shell } = room.shape;
        for (const [x, z] of shell) expect(sea.fits(place.x + x, place.z + z)).toBe(false);
        for (const { outline, drains, song } of Object.values(room.shape.pools ?? {})) {
          const [mx, mz] = outline
            .reduce(([sx, sz], [x, z]) => [sx + x, sz + z] as const, [0, 0] as const)
            .map((sum) => sum / outline.length) as [number, number];
          const [from] = stands;
          if (!from) continue;
          // What the bell drains is walked on while it rings, and not before.
          // In the middle of such a water is the isle, but for that behind Enough.
          const aside = isSailedTo(room.id) && mz > -15 ? 26 : 0;
          const goal = isCave(room.id)
            ? wetOf(place, outline)
            : { x: place.x + mx, z: place.z + mz + aside };
          if (!goal) throw new Error(room.id);
          expect(shut.route(from, goal, 0.25, FAR)).toBeUndefined();
          if (!drains && !song) expect(sea.route(from, goal, 0.25, FAR)).toBeUndefined();
        }
      });

      it('has water where it says, and none round it', () => {
        for (const { pool, area, habitat } of room.pools ?? []) {
          const outline = room.shape.pools?.[pool]?.outline ?? [];
          const [x, z] = outline
            .reduce(([sx, sz], [cx, cz]) => [sx + cx, sz + cz] as const, [0, 0] as const)
            .map((sum) => sum / outline.length) as [number, number];
          const spot = isCave(room.id) ? wetOf(place, outline) : { x: place.x + x, z: place.z + z };
          expect(spot && shut.waterAt(spot.x, spot.z)).toMatchObject({ area, habitat });
        }
        // A river goes on past the two ends of its room, so that it does not stop in the picture.
        const beyond = place.radius + 3;
        const [bx, bz] = inside.noWayOut === 'line' ? [0, beyond] : [beyond, 0];
        expect(sea.waterAt(place.x + bx, place.z + bz)).toBeUndefined();
      });

      it('is lit so that the way on is seen, and has everybody and everything within reach', () => {
        const [from] = stands;
        if (!from) return;
        const wanted = [
          ...TOWNSFOLK.people,
          ...HIDDEN_PLACES,
          ...CONTENT.quests.flatMap(({ steps }) =>
            steps.flatMap(({ task }) =>
              task.by === 'find' ? task.spots.map((spot) => ({ ...spot, reach: task.reach })) : [],
            ),
          ),
          // The chimney in the cloud is come to in a punt, as `punts.test.ts` has it.
        ].filter(
          ({ id, x, z }) =>
            id !== 'mind-the-chimney' && insideAt(INSIDE_ROOMS, x, z)?.room.id === room.id,
        );
        for (const { id, x, z, reach } of wanted) {
          const near = Array.from({ length: 48 }, (_, i) => ({
            x: x + Math.sin(i * 0.9) * reach * (0.35 + 0.6 * ((i % 8) / 8)),
            z: z + Math.cos(i * 0.9) * reach * (0.35 + 0.6 * ((i % 8) / 8)),
          })).find((spot) => sea.fits(spot.x, spot.z) && sea.route(from, spot, 0.25, FAR));
          expect(near, id).toBeDefined();
        }
      });
    });
  }
});

describe('a room that the bell empties', () => {
  const rooms = INSIDE_ROOMS.filter(({ room }) =>
    Object.values(room.shape.pools ?? {}).some(({ drains }) => drains),
  );

  it('has firm ground for everybody who is caught on its floor', () => {
    expect(rooms.length).toBeGreaterThan(0);
    for (const { room } of rooms) {
      const firm = doors.filter(({ to }) => to.room === room.id && shut.fits(to.x, to.z));
      expect(firm.length, room.id).toBeGreaterThan(0);
    }
  });

  it('has a floor to walk on while it is dry, and water to cast into while it is not', () => {
    for (const { room, sea: place } of rooms) {
      for (const { outline, drains } of Object.values(room.shape.pools ?? {})) {
        if (!drains) continue;
        const [x, z] = outline
          .reduce(([sx, sz], [cx, cz]) => [sx + cx, sz + cz] as const, [0, 0] as const)
          .map((sum) => sum / outline.length) as [number, number];
        expect(shut.poolAt(place.x + x, place.z + z)?.drains).toBe(true);
      }
    }
  });
});

describe('doors', () => {
  it('stand where one can walk to them out of doors, and put nobody down in a wall', () => {
    for (const one of doors.filter(({ room }) => room === undefined)) {
      const back = doors.find(({ door: { id }, side }) => id === one.door.id && side !== one.side);
      if (!back) continue;
      expect(sea.fits(back.to.x, back.to.z), one.door.id).toBe(true);
      expect(Math.hypot(back.to.x - one.x, back.to.z - one.z)).toBeLessThan(one.reach);
      // From the landing of its island.
      const landing = LANDINGS[one.inside.of];
      expect(landing, one.inside.of).toBeDefined();
      expect(landing && sea.route(landing, back.to, 0.5, 320), one.door.id).toBeDefined();
    }
  }, 60_000);

  it('open to whoever has done what they ask, and always from within', () => {
    const back = door('cup-house-back', 'a');
    expect(isOpen(back, nothing)).toBe(false);
    const at = (step: number): Done => ({
      records: [{ quest: 'cups-that-went-under', step, done: false }],
      places: [],
    });
    expect(isOpen(back, at(1))).toBe(false);
    expect(isOpen(back, at(2))).toBe(true);
    expect(isOpen(back, everything)).toBe(true);
    expect(isOpen(door('cup-house-back', 'b'), nothing)).toBe(true);
    expect(hasDone({ found: 'wet-way' }, nothing)).toBe(false);
    expect(hasDone({ found: 'wet-way' }, everything)).toBe(true);
    // Without a step named, only the end of a quest counts.
    expect(hasDone({ quest: { id: 'cups-that-went-under' } }, at(4))).toBe(false);
  });

  it('are walked into from inside, and knocked at from outside', () => {
    expect(isWalkedInto(door('cup-house-door', 'a'))).toBe(false);
    expect(isWalkedInto(door('cup-house-door', 'b'))).toBe(true);
    expect(isWalkedInto(door('scullery-lift', 'a'))).toBe(false);
  });

  it('lead from anywhere to anywhere, one after another', () => {
    const outside = { x: 112, z: 390 };
    expect(wayThrough(doors, outside, 'cup-house', nothing)?.door.id).toBe('cup-house-door');
    // The back door is shut to them, but there is another way.
    expect(wayThrough(doors, outside, 'high-shelf', nothing)?.door.id).toBe('wet-way');
    expect(wayThrough(doors, outside, 'scullery', everything)?.door.id).toBeDefined();
    const shelf = { room: 'high-shelf', x: 0, z: 0 };
    expect(wayThrough(doors, shelf, 'cup-house', everything)?.door.id).toBe('scullery-lift');
    expect(wayThrough(doors, shelf, undefined, nothing)?.door.id).toBe('scullery-lift');
    expect(wayThrough(doors, shelf, 'high-shelf', nothing)).toBeUndefined();
    const studio = { room: 'studio', x: 0, z: 0 };
    expect(wayThrough(doors, studio, 'scullery', nothing)?.door.id).toBe('studio-door');
    for (const { room, inside } of INSIDE_ROOMS) {
      const out = outOf(doors, room.id);
      if (
        inside.noWayOut === 'line' ||
        room.id === 'glow-reach' ||
        HALF_PINT.halls.some((hall) => hall.room === room.id)
      ) {
        // The way out is the boat one came in.
        expect(out, room.id).toBeUndefined();
        continue;
      }
      if (inside.of === 'swallow') {
        // She swims about, so no door of hers leads to a fixed place: the room lets one out, from her porch.
        expect(out, room.id).toBeUndefined();
        const porch = wayThrough(doors, { room: room.id, x: 0, z: 0 }, 'swallow-porch', nothing);
        expect(porch !== undefined || room.id === 'swallow-porch', room.id).toBe(true);
        continue;
      }
      expect(out && sea.fits(out.x, out.z), room.id).toBe(true);
      expect(wayThrough(doors, { room: room.id, x: 0, z: 0 }, undefined, nothing)).toBeDefined();
    }
  });

  it('are asked for in one form only', () => {
    expect(readDoorRequest({ type: 'through', door: 'wet-way', side: 'a' })).toBeDefined();
    expect(readDoorRequest({ type: 'through', door: 'wet-way', side: 'c' })).toBeUndefined();
    expect(readDoorRequest({ type: 'through', door: 4, side: 'a' })).toBeUndefined();
    expect(readDoorRequest(null)).toBeUndefined();
  });
});

describe('a cup on the stream', () => {
  for (const course of CUPS.courses) {
    it(`keeps to the water all the way: ${course.id}`, () => {
      const whole = courseSeconds(CUPS, course);
      expect(whole).toBeGreaterThan(120);
      expect(whole).toBeLessThan(260);
      const legs = new Set<number>();
      for (let t = 0; t < whole; t += 0.5) {
        const at = cupAt(CUPS, course, t);
        expect(at).toBeDefined();
        // Under a bridge nothing can be cast, but the water runs on.
        if (!at?.floats || sea.onWalkway(at.x, at.z)) continue;
        legs.add(at.leg);
        expect(sea.waterAt(at.x, at.z), `${t} s: ${at.x - 128}, ${at.z - 380}`).toBeDefined();
        if (at.y > 0) expect(sea.poolAt(at.x, at.z)?.y).toBeCloseTo(at.y, 5);
      }
      expect(legs.size).toBe(course.legs.length);
      expect(cupAt(CUPS, course, whole + 0.1)).toBeUndefined();
      expect(cupAt(CUPS, course, -1)).toBeUndefined();
    });

    it(`stays long enough on each for a cast, a bite and a fight: ${course.id}`, () => {
      for (const leg of course.legs) expect(legSeconds(CUPS, leg)).toBeGreaterThan(22);
    });
  }

  it('is set on the water beside where it is taken from the rack', () => {
    const { x, z, reach } = CUPS.start;
    expect(sea.fits(x, z)).toBe(true);
    const from = cupAt(CUPS, CUPS.courses[0] as (typeof CUPS.courses)[number], 0);
    expect(Math.hypot((from?.x ?? 0) - x, (from?.z ?? 0) - z)).toBeLessThan(reach + 1.5);
    expect(readCupRequest({ type: 'float', course: 'stair' })).toBeDefined();
    expect(readCupRequest({ type: 'float' })).toBeUndefined();
  });
});
