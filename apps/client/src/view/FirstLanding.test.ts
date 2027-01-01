import {
  DAWDLER,
  FLIGHT_ROOMS,
  FLIGHTS,
  type Flight,
  INSIDE_ROOMS,
  LANTERN_DRIFT,
  OFF_CHART,
  RAFTMARKET,
  SEA,
} from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { FirstLanding, type FirstView, type FlightGround } from './FirstLanding';
import { curveThrough, flightAt } from './flight';

const STANDS: FlightGround = { toWorld: (spot) => spot, toPlace: (spot) => spot };
const OVER: Flight = {
  place: 'here',
  line: '',
  seconds: 4,
  stops: [
    [10, 2, 0],
    [20, 4, 0],
  ],
};
const HOME = { x: 0, y: 0, z: 5 };

/** A landing played at 30 frames a second. */
function play(view: FirstView = 'glide') {
  const told: string[] = [];
  const landing = new FirstLanding({
    begins: ({ place }) => told.push(`begins ${place}`),
    ends: ({ place }) => told.push(`ends ${place}`),
  });
  let now = 0;
  const seen: { x: number; y: number; z: number }[] = [];
  const run = (seconds: number, isFree = true, isThere = true) => {
    for (const until = now + seconds; now < until; now += 1 / 30) {
      landing.update({ seconds: now, isFree, isThere, view });
      const focus = { ...HOME };
      landing.lead(focus, now);
      seen.push(focus);
    }
    return seen[seen.length - 1] ?? HOME;
  };
  return { landing, told, seen, run, skip: () => landing.skip(now) };
}

describe('the first landing on a place', () => {
  it('flies from the player to its last stop and back, without a jump', () => {
    const { landing, told, seen, run } = play();
    landing.landed(OVER, STANDS);
    expect(run(6)).toEqual(HOME);
    expect(told).toEqual(['begins here', 'ends here']);
    expect(Math.max(...seen.map(({ x }) => x))).toBeCloseTo(20, 1);
    seen.forEach((spot, i) => {
      const before = seen[i - 1] ?? spot;
      expect(Math.hypot(spot.x - before.x, spot.y - before.y, spot.z - before.z)).toBeLessThan(1.5);
    });
  });

  it('plays once', () => {
    const { landing, told, run } = play();
    landing.landed(OVER, STANDS);
    run(20);
    expect(told).toHaveLength(2);
  });

  it('waits until the player is free, and lets it be if that takes long or they leave', () => {
    const busy = play();
    busy.landing.landed(OVER, STANDS);
    busy.run(5, false);
    expect(busy.told).toEqual([]);
    busy.run(1);
    expect(busy.landing.going).toBe(true);

    const long = play();
    long.landing.landed(OVER, STANDS);
    long.run(30, false);
    long.run(5);
    expect(long.told).toEqual([]);

    const gone = play();
    gone.landing.landed(OVER, STANDS);
    gone.run(1, false);
    gone.run(1, true, false);
    gone.run(5);
    expect(gone.told).toEqual([]);
  });

  it('waits for the page to have the player ashore, when the room tells of the landing first', () => {
    const { landing, told, run } = play();
    landing.landed(OVER, STANDS);
    run(0.3, false, false);
    run(1);
    expect(landing.going).toBe(true);
    expect(told).toEqual(['begins here']);

    const never = play();
    never.landing.landed(OVER, STANDS);
    never.run(5, true, false);
    never.run(5);
    expect(never.told).toEqual([]);
  });

  it('breaks off at once when something needs the player', () => {
    const { landing, told, run } = play();
    landing.landed(OVER, STANDS);
    run(2);
    expect(landing.going).toBe(true);
    expect(run(0.02, false)).toEqual(HOME);
    expect(landing.going).toBe(false);
    expect(told).toEqual(['begins here', 'ends here']);
  });

  it('is skipped by a press, and is back within a third of a second', () => {
    const { landing, run, skip } = play();
    expect(skip()).toBe(false);
    landing.landed(OVER, STANDS);
    const away = run(2.2);
    expect(away.x).toBeGreaterThan(5);
    expect(skip()).toBe(true);
    // It comes back from where it was, not by way of the rest.
    expect(run(0.05).x).toBeLessThanOrEqual(away.x);
    expect(run(0.3)).toEqual(HOME);
    expect(landing.going).toBe(false);
  });

  it('does not take the press that was meant for walking on', () => {
    const { landing, run, skip } = play();
    landing.landed(OVER, STANDS);
    run(0.5);
    expect(landing.going).toBe(true);
    expect(skip()).toBe(true);
    run(0.5);
    expect(landing.going).toBe(true);
  });

  it('is one still picture, or a name alone, for whoever asks for that', () => {
    const still = play('still');
    still.landing.landed(OVER, STANDS);
    still.run(4);
    const spots = new Set(still.seen.map(({ x }) => x));
    expect([...spots].sort()).toEqual([0, 20]);
    expect(still.told).toHaveLength(2);

    const name = play('name');
    name.landing.landed(OVER, STANDS);
    name.run(4);
    expect(new Set(name.seen.map(({ x }) => x)).size).toBe(1);
    expect(name.told).toHaveLength(2);
  });

  it('goes along with a place that walks', () => {
    const { landing, run } = play();
    let at = 0;
    landing.landed(OVER, {
      toWorld: ({ x, y, z }) => ({ x: x + at, y, z }),
      toPlace: ({ x, y, z }) => ({ x: x - at, y, z }),
    });
    run(0.6);
    at = 100;
    expect(run(2.2).x).toBeGreaterThan(110);
  });
});

describe('the way a flight takes', () => {
  it('passes through every stop at an even pace', () => {
    const at = curveThrough([
      { x: 0, y: 0, z: 0 },
      { x: 10, y: 0, z: 0 },
      { x: 10, y: 0, z: 10 },
    ]);
    expect(at(0)).toEqual({ x: 0, y: 0, z: 0 });
    const end = at(1);
    expect(end.x).toBeCloseTo(10);
    expect(end.z).toBeCloseTo(10);
    const strides = Array.from({ length: 20 }, (_, i) => {
      const [a, b] = [at(i / 20), at((i + 1) / 20)];
      return Math.hypot(b.x - a.x, b.z - a.z);
    });
    expect(Math.max(...strides) / Math.min(...strides)).toBeLessThan(1.15);
  });
});

/** What a flight may rest at that stands higher than 12 m over the sea. */
const HIGHEST: Readonly<Record<string, number>> = {
  'frostspire-reach': 20,
  swelter: 22,
  'stormcrown-isles': 21,
  'sunken-choir': 24,
  // The lamp in the top window of the Tall Story.
  crookgable: 20,
  // The room of rose glass at the top of the Evenglass.
  rosewater: 24,
  // The Pilot Light, 46 m high.
  glowering: 40,
  // The great arch, and the lake on the Crown.
  highlorn: 46,
  // The top of the rock that fell.
  nodaway: 30,
  // The tallest tower of the castle.
  duskquill: 64,
  // The crater of Old Flint, 74 m high.
  thunderhearth: 44,
  // The great face of Old Punctual, 108 m high.
  longwhile: 42,
  // The tree under the dome, which stands on the terrace.
  gracefall: 18,
  // The lamps on the arm of Grand Patience.
  burnishaw: 40,
  // The sun in the crown of the Perch.
  owlight: 20,
  // Over the lake, which lies twelve metres up.
  overlock: 14,
  // The kettle on its summit.
  simmerdown: 13,
};

describe('the flights of the game', () => {
  // A room of an inside may have one as well, and none has to.
  const rooms = INSIDE_ROOMS.map(({ sea }) => sea).filter(({ id }) =>
    FLIGHT_ROOMS.some((one) => one === id),
  );
  const places = [...SEA.places, ...OFF_CHART, ...rooms, DAWDLER, RAFTMARKET, LANTERN_DRIFT];

  it('are there for every place, one each', () => {
    const all = places.map(({ id }) => id).sort();
    expect(FLIGHTS.map(({ place }) => place).sort()).toEqual(all);
    const within = [...OFF_CHART, ...rooms].map((place) => place.id);
    for (const id of FLIGHT_ROOMS) expect(within).toContain(id);
  });

  it('stay over their place, and last three to six seconds', () => {
    for (const { place, seconds, stops, line } of FLIGHTS) {
      const radius = places.find(({ id }) => id === place)?.radius ?? 0;
      expect(seconds, place).toBeGreaterThanOrEqual(3);
      expect(seconds, place).toBeLessThanOrEqual(6);
      expect(stops.length, place).toBeGreaterThan(0);
      for (const [x, y, z] of stops) {
        expect(Math.hypot(x, z), place).toBeLessThan(radius);
        expect(y, place).toBeGreaterThanOrEqual(0);
        // The palm of a titan and the bowl of a temple are higher up than any other ground, and his lantern hangs over it.
        expect(y, place).toBeLessThanOrEqual(HIGHEST[place] ?? 12);
      }
      expect(line.length, place).toBeGreaterThan(5);
      // One line of the banner on a phone.
      expect(line.length, place).toBeLessThanOrEqual(42);
    }
  });

  it('rest long enough to see what is there', () => {
    for (const flight of FLIGHTS) {
      const frames = Array.from({ length: 180 }, (_, i) => flightAt(flight, i / 30));
      const resting = frames.filter(({ out, back, over }) => out === 1 && back === 0 && !over);
      expect(resting.length / 30, flight.place).toBeGreaterThan(0.85);
    }
  });
});
