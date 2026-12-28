import {
  INSIDE_ROOMS,
  OVERLOCK_RULES as LIFT,
  type LineId,
  LONG_WAY_DOWN,
  NINEPENNY_LINE,
} from '@fishly/content';
import { gatesOf, insideAt, type LineMessage, LineTrack, outOfLock, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** What carries one about, through a real room: the Ninepenny Line, the Long Way Down and the lift of the Overlock. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const roomOf = ({ x, z }: { x: number; z: number }) => insideAt(INSIDE_ROOMS, x, z)?.room.id;
const from = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  Math.hypot(a.x - b.x, a.z - b.z);

interface Run {
  car: number;
  leg: number;
  s: number;
  leaves?: number;
  stop?: string;
}
interface Inner {
  fleet: {
    carry: (id: string, at: object, now: number) => void;
    of: (
      id: string,
    ) => { boat: { id: string; length: number }; at: { x: number; z: number } } | undefined;
  };
  lines: { lines: Map<LineId, { runs: Map<number, Run> }> };
  lift: { lock: { level: number; ride?: { kind: string; since: number } } };
}
const inner = (page: Page) => page.server as unknown as Inner;
const runOf = (page: Page, line: LineId): Run | undefined => {
  const car = Number(page.seat.aboard?.ownerId.split('-').at(-1));
  return inner(page).lines.lines.get(line)?.runs.get(car);
};
const heard = (page: Page): LineMessage[] => (page.heard[ROOM.line] ?? []) as LineMessage[];
const refusal = (page: Page) =>
  heard(page)
    .filter(({ type }) => type === 'refused')
    .at(-1);

const board = async (page: Page, { id, board: at }: typeof NINEPENNY_LINE): Promise<Run> => {
  page.stand(at.x, at.z);
  page.room.send(ROOM.line, { type: 'board', line: id });
  await until(() => runOf(page, id) !== undefined, 'a seat');
  const run = runOf(page, id);
  if (!run) throw new Error('no car');
  return run;
};
/** Has a car just before the end of a leg, going. */
const near = (run: Run, line: typeof NINEPENNY_LINE, leg: string, back = 0.3): void => {
  const track = new LineTrack(line);
  delete run.leaves;
  run.leg = track.indexOf(leg);
  run.s = track.long(run.leg) - back;
};

describe('the Ninepenny Line', () => {
  it('takes whoever stands at it along, the second with the first, from room to room', async () => {
    const [a, b, far] = [
      await pages.join('line-a'),
      await pages.join('line-b'),
      await pages.join('line-far'),
    ];
    far.room.send(ROOM.line, { type: 'board', line: 'ninepenny-line' });
    await until(() => refusal(far) !== undefined, 'a no');
    const run = await board(a, NINEPENNY_LINE);
    await board(b, NINEPENNY_LINE);
    expect(b.seat.aboard?.ownerId).toBe(a.seat.aboard?.ownerId);
    expect(from(a.seat.placed, b.seat.placed)).toBeGreaterThan(0.4);
    near(run, NINEPENNY_LINE, 'trestle-out');
    await until(() => roomOf(a.seat.placed) === 'mine-blue', 'the Blue Level');
    expect(roomOf(b.seat.placed)).toBe('mine-blue');
    expect(a.seat.visited).toContain('ninepenny-line');
    // It goes on by itself, and they with it.
    const before = { ...a.seat.placed };
    await wait(700);
    expect(from(a.seat.placed, before)).toBeGreaterThan(0.6);
    // One gets off halfway: they stand on the platform, and the other rides on.
    b.room.send(ROOM.line, { type: 'off' });
    await until(() => !b.seat.aboard, 'solid ground');
    expect(from(b.seat.placed, NINEPENNY_LINE.off)).toBeLessThan(0.1);
    expect(a.seat.aboard).toBeDefined();
    // The next one finds another car waiting.
    const second = await board(b, NINEPENNY_LINE);
    expect(second.car).not.toBe(run.car);
    near(run, NINEPENNY_LINE, 'trestle-back');
    await until(() => !a.seat.aboard, 'the end of the line');
    expect(heard(a).at(-1)?.type === 'cars' || heard(a).some((one) => one.type === 'off')).toBe(
      true,
    );
    expect(NINEPENNY_LINE.arrives.some((spot) => from(a.seat.placed, spot) < 0.1)).toBe(true);
    b.room.send(ROOM.line, { type: 'off' });
    await until(() => !b.seat.aboard, 'solid ground');
    await until(() => inner(b).lines.lines.get('ninepenny-line')?.runs.size === 0, 'no cars out');
  }, 40_000);

  it('goes on without whoever has gone, and is back once nobody is on it', async () => {
    const [a, b] = [await pages.join('gone-a'), await pages.join('gone-b')];
    const run = await board(a, NINEPENNY_LINE);
    await board(b, NINEPENNY_LINE);
    near(run, NINEPENNY_LINE, 'mine-yellow', 20);
    await until(() => roomOf(b.seat.placed) === 'mine-yellow', 'the Yellow Level');
    // Whoever is saved in there is saved on the platform.
    const outside = (b.server as unknown as { outOfDoors: (seat: object) => object }).outOfDoors(
      b.seat,
    );
    expect(outside).toEqual(NINEPENNY_LINE.off);
    await a.room.leave(true);
    await wait(500);
    expect(b.seat.aboard).toBeDefined();
    const s = run.s;
    await wait(500);
    expect(run.s).toBeGreaterThan(s);
    const { server } = b;
    await b.room.leave(true);
    const { runs } = (server as unknown as Inner).lines.lines.get('ninepenny-line') ?? {};
    await until(() => runs?.size === 0, 'an empty line');
  }, 40_000);

  it('is braked by whoever is on it, and has pots to be snatched while it goes', async () => {
    const page = await pages.join('brake');
    const run = await board(page, NINEPENNY_LINE);
    const track = new LineTrack(NINEPENNY_LINE);
    const [blue] = NINEPENNY_LINE.hooks;
    if (!blue) throw new Error('no hooks');
    delete run.leaves;
    run.leg = track.indexOf(blue.leg);
    run.s = blue.at - 8;
    page.room.send(ROOM.line, { type: 'snatch' });
    await until(() => refusal(page) !== undefined, 'a miss');
    expect(refusal(page)).toMatchObject({ problem: 'missed' });
    run.s = blue.at - 0.6;
    page.room.send(ROOM.line, { type: 'brake', on: true });
    await until(() => run.stop === 'brake', 'the brake');
    page.room.send(ROOM.line, { type: 'snatch' });
    await until(() => (refusal(page) as { problem: string }).problem === 'still', 'a no');
    page.room.send(ROOM.line, { type: 'brake', on: false });
    await until(() => run.stop === undefined, 'no brake');
    page.room.send(ROOM.line, { type: 'snatch' });
    await until(() => heard(page).some(({ type }) => type === 'snatched'), 'the pot');
    page.room.send(ROOM.line, { type: 'snatch' });
    await until(() => (refusal(page) as { problem: string }).problem === 'had', 'only one');
  }, 30_000);

  it('holds still while somebody has a fish on', async () => {
    const page = await pages.join('holds');
    const run = await board(page, NINEPENNY_LINE);
    near(run, NINEPENNY_LINE, 'mine-red', 25);
    await until(() => roomOf(page.seat.placed) === 'mine-red', 'the Red Level');
    Object.defineProperty(page.seat.host, 'busy', { value: true, configurable: true });
    await until(() => run.stop === 'fish', 'a fish');
    page.room.send(ROOM.line, { type: 'off' });
    await until(() => refusal(page) !== undefined, 'a no');
    expect(page.seat.aboard).toBeDefined();
    Object.defineProperty(page.seat.host, 'busy', { value: false, configurable: true });
    await until(() => run.stop === undefined, 'going on');
  }, 30_000);
});

describe('the Long Way Down', () => {
  it('goes the way they lean, and puts them ashore where the river ends', async () => {
    const page = await pages.join('raft');
    const run = await board(page, LONG_WAY_DOWN);
    near(run, LONG_WAY_DOWN, 'trickle', 3);
    await until(() => roomOf(page.seat.placed) === 'river-trickle', 'the Trickle');
    page.room.send(ROOM.line, { type: 'lean', to: 1 });
    await until(() => LONG_WAY_DOWN.legs[run.leg]?.id === 'to-chatter', 'the right arm');
    near(run, LONG_WAY_DOWN, 'to-chatter');
    await until(() => roomOf(page.seat.placed) === 'river-chatter', 'the Chatter');
    near(run, LONG_WAY_DOWN, 'out');
    await until(() => !page.seat.aboard, 'the end of the river');
    expect(LONG_WAY_DOWN.arrives.some((spot) => from(page.seat.placed, spot) < 0.1)).toBe(true);
  }, 30_000);
});

describe('the lift of the Overlock', () => {
  const boatAt = (page: Page) => inner(page).fleet.of(page.id)?.at ?? { x: 0, z: 0 };
  const float = async (page: Page, boat = 'fishing-boat'): Promise<void> => {
    page.room.send(ROOM.clock, { afloat: { boat, x: LIFT.foot.x, z: LIFT.foot.z + 24 } });
    await until(
      () => inner(page).fleet.of(page.id)?.boat.id === boat && !!page.seat.aboard,
      'a boat',
    );
  };
  /** Has the bow of a player's boat in one of the mouths, as its page would say it. */
  const sailIn = async (page: Page, side: typeof LIFT.foot): Promise<void> => {
    const { fleet } = inner(page);
    const turn = (side.way / 180) * Math.PI;
    const back = (fleet.of(page.id)?.boat.length ?? 5) / 2 + 0.5;
    const at = { x: side.x - Math.sin(turn) * back, z: side.z - Math.cos(turn) * back };
    fleet.carry(page.id, { ...at, facing: turn }, performance.now());
    page.room.send(ROOM.boat, { type: 'sail', ...at, facing: turn });
    await wait(300);
  };
  /** The lift goes on at once to the end of what it does. */
  const hurry = async (page: Page): Promise<void> => {
    const { ride } = inner(page).lift.lock;
    if (ride) ride.since -= 60;
    await wait(450);
  };

  it('takes a boat up with a guest aboard, whom nobody can lose on the way', async () => {
    const [owner, guest] = [await pages.join('lift-owner'), await pages.join('lift-guest')];
    await float(owner);
    guest.seat.aboard = { ownerId: owner.id, on: { x: 0, z: 0, facing: 0, at: 0 } };
    await sailIn(owner, LIFT.foot);
    const { lock } = inner(owner).lift;
    expect(lock.ride).toMatchObject({ kind: 'up', owner: owner.id });
    for (const page of [owner, guest]) {
      expect(page.heard[ROOM.lock]).toContainEqual({ type: 'taken', way: 'up' });
    }
    // Neither sails, nor gets off, for as long as it hangs there.
    await wait(3200);
    expect(from(boatAt(owner), LIFT.tub)).toBeLessThan(0.5);
    owner.room.send(ROOM.boat, { type: 'sail', x: LIFT.foot.x, z: LIFT.foot.z + 9, facing: 0 });
    guest.room.send(ROOM.boat, { type: 'ashore' });
    await wait(300);
    expect(from(boatAt(owner), LIFT.tub)).toBeLessThan(0.5);
    expect(guest.seat.aboard).toBeDefined();
    await hurry(owner);
    for (const { seat } of [owner, guest]) expect(roomOf(seat.placed)).toBe('overlock-lake');
    expect(guest.heard[ROOM.lock]).toContainEqual({ type: 'out', at: 'lake' });
    // On the lake it sails like any boat, and a word from before moves nothing.
    const at = boatAt(owner);
    owner.room.send(ROOM.boat, { type: 'sail', x: LIFT.foot.x, z: LIFT.foot.z, facing: 0 });
    await wait(200);
    expect(boatAt(owner)).toEqual(at);
    owner.room.send(ROOM.boat, { type: 'sail', x: at.x, z: at.z - 1, facing: Math.PI });
    await until(() => boatAt(owner).z < at.z - 0.5, 'the lake');
    // Its owner goes: the guest stands on the ledge, where the stair is.
    await owner.room.leave(true);
    await until(() => !guest.seat.aboard, 'the ledge');
    expect(from(guest.seat.placed, LIFT.shore)).toBeLessThan(0.1);
  }, 40_000);

  it('goes on when the owner leaves halfway, and the guest is on the landing', async () => {
    const [owner, guest] = [await pages.join('half-owner'), await pages.join('half-guest')];
    await until(() => inner(guest).lift.lock.ride === undefined, 'a quiet lift');
    await float(owner);
    guest.seat.aboard = { ownerId: owner.id, on: { x: 0, z: 0, facing: 0, at: 0 } };
    const { lock } = inner(guest).lift;
    if (lock.level === 1) await wait(400);
    await sailIn(owner, LIFT.foot);
    for (let i = 0; i < 3 && lock.ride?.kind !== 'up'; i++) await hurry(owner);
    expect(lock.ride?.kind).toBe('up');
    await owner.room.leave(true);
    await until(() => !guest.seat.aboard, 'the landing');
    expect(roomOf(guest.seat.placed)).toBeUndefined();
    expect(from(guest.seat.placed, LIFT.tub)).toBeLessThan(40);
    await hurry(guest);
    expect(lock.ride?.kind).not.toBe('up');
  }, 40_000);

  it('lets one wait for another, comes for whoever waits, and lets boats down again', async () => {
    const [a, b] = [await pages.join('first-up'), await pages.join('second-up')];
    const { lock } = inner(a).lift;
    lock.level = 0;
    delete lock.ride;
    await float(a, 'old-galleon');
    await float(b);
    await sailIn(a, LIFT.foot);
    expect(lock.ride).toMatchObject({ kind: 'up', owner: a.id });
    await sailIn(b, LIFT.foot);
    expect(b.heard[ROOM.lock]).toContainEqual({ type: 'waits', why: 'busy' });
    expect(roomOf(boatAt(b))).toBeUndefined();
    await hurry(a);
    expect(roomOf(boatAt(a))).toBe('overlock-lake');
    // B has only waited: the tub comes down for them, and takes them.
    await until(() => lock.ride?.kind === 'comes', 'the tub');
    await hurry(a);
    await until(() => (lock.ride as { owner?: string })?.owner === b.id, 'their turn');
    await hurry(a);
    expect(roomOf(boatAt(b))).toBe('overlock-lake');
    // And down again, out into the open sea.
    const { boat } = inner(a).fleet.of(a.id) ?? { boat: { length: 5 } };
    await sailIn(a, LIFT.top);
    expect(lock.ride).toMatchObject({ kind: 'down', owner: a.id });
    await hurry(a);
    expect(from(boatAt(a), outOfLock(LIFT, boat, 0))).toBeLessThan(0.5);
    expect(a.heard[ROOM.lock]).toContainEqual({ type: 'out', at: 'sea' });
  }, 40_000);
});

describe('the old pike, when the river is high', () => {
  interface Raced extends Run {
    isRace?: true;
    chase?: { seed: number; time: number; lead: number };
  }
  const chaseOf = (page: Page) => (runOf(page, 'long-way-down') as Raced | undefined)?.chase;
  const rules = LONG_WAY_DOWN.chase;
  if (!rules) throw new Error('no chase');
  const track = new LineTrack(LONG_WAY_DOWN);
  const raced = (page: Page) => heard(page).filter(({ type }) => type === 'raced');
  /** Leans every page as `way` says of the stone or the arm that comes next, until it is over. */
  const race = async (all: readonly Page[], way: (side: -1 | 1) => -1 | 1): Promise<void> => {
    const [first] = all;
    if (!first) return;
    await until(() => chaseOf(first) !== undefined, 'something behind');
    for (let last: string | undefined; raced(first).length === 0; await wait(60)) {
      const [run, chase] = [runOf(first, 'long-way-down'), chaseOf(first)];
      if (!run || !chase) continue;
      const next = gatesOf(track, rules, chase.seed, run.leg).find(({ s }) => s > run.s);
      const key = next && `${run.leg} ${next.s}`;
      if (!next || key === last) continue;
      last = key;
      for (const { room } of all) {
        room.send(ROOM.line, { type: 'steer', way: way(next.side), time: chase.time });
      }
    }
  };
  const rain = async (page: Page): Promise<void> => {
    page.room.send(ROOM.clock, { weather: 'rain' });
    await until(() => heard(page).some((one) => one.type === 'river' && one.high), 'high water');
  };

  it('is beaten by two on one raft, who are both paid once for it', async () => {
    const [a, b] = [await pages.join('pike-a'), await pages.join('pike-b')];
    await rain(a);
    const run = (await board(a, LONG_WAY_DOWN)) as Raced;
    await board(b, LONG_WAY_DOWN);
    expect(b.seat.aboard?.ownerId).toBe(a.seat.aboard?.ownerId);
    expect(run.isRace).toBe(true);
    near(run, LONG_WAY_DOWN, 'spring');
    await until(() => chaseOf(a) !== undefined, 'something behind');
    // Nobody casts now, whatever their page says.
    a.room.send(ROOM.fishing, { type: 'cast', x: 0, z: 0, facing: 0, power: 1 });
    await wait(200);
    expect(a.seat.host.busy).toBe(false);
    await race([a, b], (side) => side);
    for (const page of [a, b]) {
      const [end] = raced(page);
      expect(end).toMatchObject({ type: 'raced', first: true, wins: 1 });
      expect(raced(page)).toHaveLength(1);
    }
    // It comes ashore by itself, and nothing is behind it any more.
    expect(chaseOf(a)).toBeUndefined();
    near(run, LONG_WAY_DOWN, 'out');
    await until(() => !a.seat.aboard && !b.seat.aboard, 'the sea');
  }, 110_000);

  it('passes whoever leans the wrong way, and takes nothing; a quiet raft has nothing behind it', async () => {
    const [page, calm] = [await pages.join('pike-wet'), await pages.join('pike-calm')];
    await rain(page);
    const coins = page.seat.bag.coins;
    const run = await board(page, LONG_WAY_DOWN);
    // Somebody who wants none of it does not get on with them.
    calm.stand(LONG_WAY_DOWN.board.x, LONG_WAY_DOWN.board.z);
    calm.room.send(ROOM.line, { type: 'board', line: 'long-way-down', quiet: true });
    await until(() => refusal(calm) !== undefined, 'no room at the landing yet');
    near(run, LONG_WAY_DOWN, 'spring');
    await wait(300);
    calm.room.send(ROOM.line, { type: 'board', line: 'long-way-down', quiet: true });
    await until(() => runOf(calm, 'long-way-down') !== undefined, 'a quiet raft');
    expect((runOf(calm, 'long-way-down') as Raced).isRace).toBeUndefined();
    await race([page], (side) => (side === 1 ? -1 : 1));
    expect(raced(page)).toEqual([{ type: 'raced', first: false }]);
    expect(page.seat.bag.coins).toBe(coins);
    expect(page.seat.aboard).toBeDefined();
    expect(chaseOf(calm)).toBeUndefined();
  }, 60_000);
});
