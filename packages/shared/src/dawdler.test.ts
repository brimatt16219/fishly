import { BOATS, CAST_RULES, DAWDLER, SEA } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  carriedOn,
  DawdlerRound,
  dawdlerWater,
  freeHitch,
  gapBeside,
  hitchedAt,
  nudgedOff,
} from './dawdler.ts';
import { deckHeight, fitsDeck, toSea, walkDeck } from './sail.ts';

const round = new DawdlerRound(DAWDLER);
const boatOf = (id: string) => {
  const boat = BOATS.find((one) => one.id === id);
  if (!boat) throw new Error(`No boat ${id}`);
  return boat;
};

/** Where each place still to be built goes, from section 8 of `docs/build-plan.md`. */
const PLANNED: readonly (readonly [string, number, number, number])[] = [
  ['open-palm', 146, 34, 18],
  ['drizzle-end', -156, -26, 18],
  ['kettle-rock', 62, -186, 20],
  ['snuffed-light', -74, 214, 22],
  ['windfall-orchard', 276, 96, 36],
  ['long-legs', -392, 54, 36],
  ['whistling-arches', 336, -100, 30],
  ['mothwick-wood', -96, -352, 36],
  ['skyglass-flats', 388, 300, 40],
  ['quarterholm', -470, -478, 38],
  ['stopclock', 500, 60, 16],
  ['weighhouse', -470, 238, 16],
  ['emberjaw-caldera', 520, -470, 72],
  ['glasswrack', 660, -330, 18],
  ['slagwater-cut', 340, -440, 36],
  ['cinderbloom-beds', 430, -640, 18],
  ['kitehook-bluff', 226, -566, 36],
];

describe('the round of the Dawdler', () => {
  const steps = Array.from({ length: 2880 }, (_, i) => round.at((i * round.seconds) / 2880));

  it('keeps clear of every place, those to come too, of the mist and of the edge of the sea', () => {
    // Its own reach, the boats tied up to it, and a cast off the farthest of them.
    const berth = 34;
    const places = [
      ...SEA.places.map(({ id, x, z, radius }) => [id, x, z, radius] as const),
      ...PLANNED,
    ];
    for (const [id, x, z, radius] of places) {
      const near = Math.min(...steps.map((at) => Math.hypot(at.x - x, at.z - z))) - radius;
      expect(near, id).toBeGreaterThan(berth);
    }
    for (const mist of SEA.mists) {
      const place = SEA.places.find(({ id }) => id === mist.place);
      if (!place) throw new Error('No place in the mist');
      const near = Math.min(...steps.map((at) => Math.hypot(at.x - place.x, at.z - place.z)));
      expect(near - mist.edge, mist.place).toBeGreaterThan(berth);
    }
    const far = Math.max(...steps.map((at) => Math.hypot(at.x, at.z)));
    expect(far).toBeLessThan(SEA.reach - 60);
  });

  it('is slow enough for a barrel raft, and never stands still for long or jumps', () => {
    const [step, seconds] = [0.1, round.seconds];
    let quickest = 0;
    let turning = 0;
    let before = round.at(0);
    for (let t = step; t < seconds; t += step) {
      const now = round.at(t);
      quickest = Math.max(quickest, Math.hypot(now.x - before.x, now.z - before.z) / step);
      const turn = Math.abs(
        Math.atan2(Math.sin(now.facing - before.facing), Math.cos(now.facing - before.facing)),
      );
      turning = Math.max(turning, turn / step);
      before = now;
    }
    expect(quickest).toBeLessThan(1.6);
    // Degrees a second: nobody on it is swung about.
    expect((turning * 180) / Math.PI).toBeLessThan(7);
    expect(round.length / seconds).toBeGreaterThan(0.6);
    // Round and round, without a stumble where it begins again.
    const [end, start] = [round.at(seconds - 0.001), round.at(0)];
    expect(Math.hypot(end.x - start.x, end.z - start.z)).toBeLessThan(0.05);
    expect(round.at(seconds + 12.5)).toEqual(round.at(12.5));
  });

  it('comes nearest to a spot when it says it does', () => {
    const at = round.at(round.nearest({ x: 230, z: 190 }));
    expect(Math.hypot(at.x - 230, at.z - 190)).toBeLessThan(12);
  });
});

describe('its shell', () => {
  const { body, pond, bell, people } = DAWDLER;

  it('can be climbed from a ledge on either side to the garden, and down the other', () => {
    for (const side of [1, -1]) {
      let at = { x: side * 6.6, z: 0.3 };
      expect(deckHeight(body, at.x, at.z)).toBe(0.66);
      for (let i = 0; i < 400 && Math.abs(at.x + side * 6.6) > 0.1; i++) {
        at = walkDeck(body, at, { x: at.x - side * 0.06, z: at.z });
      }
      expect(at.x).toBeCloseTo(-side * 6.6, 0);
    }
  });

  it('lets a player to the bell and to whoever lives there, and not into the pond', () => {
    for (const { x, z, reach } of [bell, ...people]) {
      const near = Array.from({ length: 16 }, (_, i) => ({
        x: x + Math.sin((i * Math.PI) / 8) * (reach - 0.5),
        z: z + Math.cos((i * Math.PI) / 8) * (reach - 0.5),
      }));
      expect(near.some((spot) => fitsDeck(body, spot.x, spot.z))).toBe(true);
    }
    for (const [x, z] of pond.outline) expect(fitsDeck(body, x * 0.9, z)).toBe(false);
  });

  it('has a pond that a cast from the garden lands in, and stirred water off its ledges', () => {
    const at = round.at(300);
    const cast = (x: number, z: number, facing: number, far: number) => {
      const from = toSea(at, x, z);
      const way = at.facing + facing;
      return dawdlerWater(DAWDLER, at, {
        x: from.x + Math.sin(way) * far,
        z: from.z + Math.cos(way) * far,
      });
    };
    expect(cast(0, 1, Math.PI, 3.4)).toBe('pond');
    expect(cast(0, 1, Math.PI, CAST_RULES.distance.most)).toBe('back');
    expect(cast(6.6, 0, Math.PI / 2, 3)).toBe('stirred');
    expect(cast(2, 0.4, Math.PI / 2, CAST_RULES.distance.most)).toBe('stirred');
    expect(dawdlerWater(DAWDLER, at, { x: at.x + 40, z: at.z })).toBeUndefined();
  });
});

describe('boats beside it', () => {
  const at = round.at(900);

  it('are moved off its side when they lie in its way, whichever way they point', () => {
    for (const boat of BOATS) {
      for (const [x, z] of [
        [0, 9],
        [3, 10],
        [-6.5, 2],
        [0.001, 0],
      ] as const) {
        for (const turn of [0, 1, 2.5]) {
          const lies = { ...toSea(at, x, z), facing: at.facing + turn };
          const there = nudgedOff(DAWDLER, at, boat, lies);
          expect(there, boat.id).toBeDefined();
          if (there) expect(gapBeside(DAWDLER, at, boat, there), boat.id).toBeGreaterThan(-0.3);
        }
      }
      const clear = { ...toSea(at, 24, 0), facing: 0 };
      expect(nudgedOff(DAWDLER, at, boat, clear)).toBeUndefined();
    }
  });

  it('lie clear of it and of each other when they are tied up', () => {
    for (const boat of BOATS) {
      DAWDLER.hitches.forEach((_, spot) => {
        const lies = hitchedAt(DAWDLER, at, boat, spot);
        expect(gapBeside(DAWDLER, at, boat, lies), `${boat.id} at ${spot}`).toBeGreaterThan(0.2);
      });
    }
    expect(freeHitch(DAWDLER, [])).toBe(0);
    expect(freeHitch(DAWDLER, [0, 1])).toBe(2);
    expect(freeHitch(DAWDLER, [0, 1, 2, 3, 4, 5, 0])).toBe(1);
  });

  it('are carried along with it', () => {
    const later = round.at(960);
    const boat = boatOf('rowboat');
    const [lay, lies] = [at, later].map((pose) => hitchedAt(DAWDLER, pose, boat, 1));
    if (!lay || !lies) throw new Error('No boat');
    const moved = carriedOn(at, later, lay);
    expect(moved.x).toBeCloseTo(lies.x);
    expect(moved.z).toBeCloseTo(lies.z);
  });
});
