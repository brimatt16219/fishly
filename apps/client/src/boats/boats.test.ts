import { BOATS, type Boat, SEA, SEA_MAP } from '@fishly/content';
import { type BoatRequest, mistsOf, type Pose, SeaMap, WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Glide } from '../online/Glide';
import { MAX_WAVE_HEIGHT } from '../water/waves';
import { Crew } from './Crew';
import { Follow } from './Follow';
import { rideSwell } from './swell';

const boatOf = (id: string): Boat => {
  const boat = BOATS.find((entry) => entry.id === id);
  if (!boat) throw new Error(`No boat ${id}`);
  return boat;
};

function crewOf(id: string, at: Pose, ownId = 'me', letIn = false) {
  const boat = boatOf(id);
  const asked: BoatRequest[] = [];
  const turned: string[] = [];
  const crew = new Crew({
    ownId: () => ownId,
    boat: (ownerId) => (ownerId === 'me' ? { boat, at } : undefined),
    ask: (request) => asked.push(request),
    sea: new SeaMap(SEA_MAP, new WalkMap(SEA_MAP)),
    mists: mistsOf(SEA),
    letIn: () => letIn,
    turnedBack: (mist) => turned.push(mist.place),
    walkSpeed: 4,
    tiedAt: () => undefined,
    keepOff: () => undefined,
  });
  return { crew, boat, asked, turned };
}

const OUT: Pose = { x: 0, z: 70, facing: 0 };
const run = (crew: Crew, seconds: number, push?: { x: number; z: number }): number => {
  let walked = 0;
  for (let t = 0; t < seconds; t += 1 / 60) walked += crew.step(1 / 60, push, 14);
  return walked;
};
const steer = (crew: Crew, seconds: number, ahead: number, turn = 0): void => {
  for (let t = 0; t < seconds; t += 1 / 60) crew.step(1 / 60, undefined, 14, { ahead, turn });
};

describe('the page aboard a boat', () => {
  it('takes the helm on boarding its own boat, sails, reports, and stops', () => {
    const { crew, boat, asked } = crewOf('sailing-skiff', OUT);
    crew.placed({ ...boat.helm, facing: 0, aboard: 'me' });
    expect(crew.atHelm).toBe(true);
    crew.report();
    expect(asked).toEqual([]);
    steer(crew, 3, 1);
    expect(Math.hypot(crew.way.x, crew.way.z)).toBeGreaterThan(boat.speed * 0.8);
    crew.report();
    expect(asked.at(-1)).toMatchObject({ type: 'sail' });
    run(crew, 10);
    expect(crew.way).toEqual({ x: 0, z: 0 });
    crew.report();
    const count = asked.length;
    crew.report();
    expect(asked).toHaveLength(count);
  });

  it('stops when slowed, lies still a moment, and then backs', () => {
    const { crew, boat } = crewOf('rowboat', OUT);
    crew.placed({ ...boat.helm, facing: 0, aboard: 'me' });
    steer(crew, 3, 1);
    steer(crew, 1.2, -1);
    expect(crew.way).toEqual({ x: 0, z: 0 });
    steer(crew, 1.2, -1);
    expect(crew.way.z).toBeLessThan(-0.5);
    // Lying still already, it backs at once.
    run(crew, 3);
    steer(crew, 0.3, -1);
    expect(crew.way.z).toBeLessThan(-0.3);
  });

  it('walks the deck once the helm is left, and takes it again from near by', () => {
    const { crew, boat, asked } = crewOf('ketch', OUT);
    crew.placed({ ...boat.helm, facing: 0, aboard: 'me' });
    crew.leaveHelm();
    expect(crew.canTakeHelm).toBe(true);
    expect(run(crew, 0.4, { x: 1, z: 0 })).toBeGreaterThan(0.5);
    expect(crew.way).toEqual({ x: 0, z: 0 });
    crew.takeHelm();
    expect(asked.at(-1)).toEqual({ type: 'helm' });
    crew.placed({ ...boat.helm, facing: 0, aboard: 'me' });
    expect(crew.atHelm).toBe(true);
  });

  it('walks across the deck the way the player pushes, however the boat lies', () => {
    const { crew } = crewOf('ketch', { ...OUT, facing: Math.PI / 2 }, 'guest');
    crew.placed({ x: 0, z: -2, facing: 0, aboard: 'me' });
    expect(crew.atHelm).toBe(false);
    // The bow points to +x on the island, so pushing that way walks toward the bow.
    run(crew, 0.1, { x: 1, z: 0 });
    expect(crew.aboard?.z).toBeGreaterThan(-2);
    expect(crew.own).toBeUndefined();
  });

  it('stays where the room puts the boat, and waits when it may not set off', () => {
    const { crew, boat } = crewOf('rowboat', OUT);
    crew.placed({ ...boat.helm, facing: 0, aboard: 'me' });
    steer(crew, 1, 1);
    crew.corrected(OUT);
    expect(crew.own?.at).toMatchObject(OUT);
    crew.held();
    steer(crew, 0.5, 1);
    expect(crew.own?.at).toMatchObject(OUT);
    crew.placed({ x: 2, z: 25, facing: 0 });
    expect(crew.aboard).toBeUndefined();
    expect(crew.own).toBeUndefined();
  });
});

describe('a boat on the waves', () => {
  it('rides within the height of the waves and never tips far', () => {
    for (const boat of BOATS) {
      for (let t = 0; t < 40; t += 0.7) {
        const { lift, pitch, roll } = rideSwell(boat, { x: t, z: 60, facing: t }, t);
        expect(Math.abs(lift)).toBeLessThanOrEqual(MAX_WAVE_HEIGHT);
        expect(Math.abs(pitch)).toBeLessThan(0.1);
        expect(Math.abs(roll)).toBeLessThan(0.12);
      }
    }
  });
});

describe("another player's boat", () => {
  it('runs evenly though the room is heard from at uneven times', () => {
    const glide = new Glide();
    const follow = new Follow();
    const at: Pose = { x: 0, z: 0, facing: 0 };
    const to: Pose = { x: 0, z: 0, facing: 0 };
    // Four metres a second, told of every 0.1 s and up to 0.05 s late.
    const late = [0, 0.05, 0.02, 0.05, 0, 0.03, 0.01, 0.05];
    const heard = Array.from({ length: 60 }, (_, i) => ({
      at: i * 0.1 + (late[i % late.length] ?? 0),
      x: i * 0.4,
    }));
    const speeds: number[] = [];
    for (let now = 0; now < 5; now += 1 / 60) {
      for (let next = heard[0]; next && next.at <= now; next = heard[0]) {
        glide.push(next.at, { x: next.x, z: 0, facing: 0 });
        heard.shift();
      }
      const was = at.x;
      if (glide.at(now, to)) follow.step(at, to, 1 / 60);
      if (now > 1.5) speeds.push((at.x - was) * 60);
    }
    expect(Math.min(...speeds)).toBeGreaterThan(3.2);
    expect(Math.max(...speeds)).toBeLessThan(4.8);
    // And not left far behind.
    expect(at.x).toBeGreaterThan(5 * 4 - 2.2);
  });

  it('comes to rest where it is told, never past it', () => {
    const follow = new Follow();
    const at: Pose = { x: 0, z: 0, facing: 3 };
    const to: Pose = { x: 2, z: -1, facing: -3 };
    let farthest = 0;
    for (let i = 0; i < 120; i++) {
      follow.step(at, to, 1 / 60);
      farthest = Math.max(farthest, at.x);
    }
    expect(farthest).toBeLessThanOrEqual(2);
    expect(at.x).toBeCloseTo(2, 3);
    expect(at.z).toBeCloseTo(-1, 3);
    expect(at.facing).toBeCloseTo(-3, 3);
  });
});

describe('the mist round Mistmere Fen', () => {
  const [mist] = mistsOf(SEA);
  if (!mist) throw new Error('No mist');
  const from = (angle: number, far: number): Pose => ({
    x: mist.x + Math.sin(angle) * far,
    z: mist.z + Math.cos(angle) * far,
    facing: angle + Math.PI,
  });
  const farOut = (at: Pose | undefined): number =>
    at ? Math.hypot(at.x - mist.x, at.z - mist.z) : Number.NaN;
  const AHEAD = { ahead: 1, turn: 0 };

  // A test for each: all of them in one are too many for a slow machine.
  it.each(BOATS)(
    'turns the $name round, from every side, and lets it go again outside',
    ({ id }) => {
      for (let i = 0; i < 8; i++) {
        const { crew, turned, boat } = crewOf(id, from((i * Math.PI) / 4 + 0.45, 150));
        crew.placed({ ...boat.helm, facing: 0, aboard: 'me' });
        let nearest = Number.POSITIVE_INFINITY;
        let heldFor = 0;
        for (let t = 0; t < 60 && !(turned.length > 0 && !crew.isTurnedBack); t += 1 / 20) {
          crew.step(1 / 20, undefined, 10, AHEAD);
          nearest = Math.min(nearest, farOut(crew.own?.at));
          if (crew.isTurnedBack) heldFor += 1 / 20;
        }
        expect(turned, `${id} from side ${i}`).toEqual(['mistmere-fen']);
        expect(nearest).toBeGreaterThan(mist.nearest);
        expect(heldFor).toBeLessThan(12);
        expect(farOut(crew.own?.at)).toBeGreaterThanOrEqual(mist.edge);
      }
    },
  );

  it('lets a boat with a light in, by the way through and no other', () => {
    const { crew, turned, boat } = crewOf('racing-cutter', from(-Math.PI / 2, 150), 'me', true);
    crew.placed({ ...boat.helm, facing: 0, aboard: 'me' });
    for (let t = 0; t < 30; t += 1 / 20) crew.step(1 / 20, undefined, 10, AHEAD);
    expect(turned).toEqual([]);
    // Up against the reeds, on the wrong side of the island.
    expect(farOut(crew.own?.at)).toBeGreaterThan(mist.narrows - 1);
  });
});
