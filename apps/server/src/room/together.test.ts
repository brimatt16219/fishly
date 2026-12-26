import { CONTENT } from '@fishly/content/secret';
import { type QuestRecord, seatsOf, TOGETHER_RECORD, type TogetherMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Together } from './Together.ts';

const { together: RULES } = CONTENT;
const bench = seatsOf(
  CONTENT.maps.flatMap(({ obstacles }) => obstacles),
  CONTENT.social.seats,
).filter(({ x, z }) => Math.hypot(x - RULES.bench.x, z - RULES.bench.z) < 1);

/** A room of so many, whose clock and hour the test sets. */
function roomOf(count: number) {
  const world = { now: 1000, hour: 22, friends: true };
  const kept: { id: string; record: QuestRecord }[] = [];
  const sent: { id: string; message: TogetherMessage }[] = [];
  const poses = new Map<string, string>();
  const seats = Array.from(
    { length: count },
    (_, i) =>
      ({
        id: `p${i}`,
        placed: { x: 0, z: 0 },
        stillSince: -1e9,
        host: { busy: false },
      }) as unknown as Seat,
  );
  const around = {
    content: CONTENT,
    seats: () => seats,
    seat: (id: string) => seats.find((one) => one.id === id),
    player: (id: string) => ({ pose: poses.get(id) ?? '', name: id }),
    areFriends: () => world.friends,
    isHeld: () => false,
    stands: (seat: Seat, spot: { x: number; z: number }, reach: number) =>
      Math.hypot(seat.placed.x - spot.x, seat.placed.z - spot.z) <= reach,
    send: (seat: Seat, _: string, message: TogetherMessage) => sent.push({ id: seat.id, message }),
  } as unknown as Around;
  const together = new Together(around, RULES, {
    now: () => world.now,
    hour: () => world.hour,
    draw: () => 0.4,
    kept: ({ id }, record) => kept.push({ id, record }),
  });
  for (const seat of seats) together.arrived(seat);
  const pass = (seconds: number) => {
    for (let s = 0; s < seconds; s++) {
      world.now++;
      together.tick(1);
    }
  };
  const at = (i: number, spot: { x: number; z: number }, pose = '') => {
    const seat = seats[i];
    if (!seat) throw new Error('Nobody');
    Object.assign(seat.placed, { x: spot.x, z: spot.z });
    poses.set(seat.id, pose);
    return seat;
  };
  const did = (i: number) => together.done(seats[i] as Seat);
  const last = <Type extends TogetherMessage['type']>(type: Type) =>
    [...sent].reverse().find(({ message }) => message.type === type)?.message as
      | Extract<TogetherMessage, { type: Type }>
      | undefined;
  return { world, together, kept, sent, seats, pass, at, did, last };
}

describe('the late bench', () => {
  it('has two seats', () => expect(bench).toHaveLength(2));

  it('is for two at night, once each', () => {
    const room = roomOf(2);
    room.at(0, RULES.bench, `sit:${bench[0]?.id}`);
    room.pass(RULES.bench.seconds + 5);
    expect(room.did(0)).toEqual([]);
    room.at(1, RULES.bench, `sit:${bench[1]?.id}`);
    room.world.hour = 12;
    room.pass(RULES.bench.seconds + 5);
    expect(room.did(0)).toEqual([]);
    room.world.hour = 2;
    room.pass(RULES.bench.seconds + 1);
    expect([room.did(0), room.did(1)]).toEqual([['bench'], ['bench']]);
    room.pass(200);
    expect(room.kept).toHaveLength(2);
    expect(room.kept[0]?.record).toMatchObject({ quest: TOGETHER_RECORD, found: ['bench'] });
  });

  it('begins again when one of them gets up', () => {
    const room = roomOf(2);
    room.at(0, RULES.bench, `sit:${bench[0]?.id}`);
    room.at(1, RULES.bench, `sit:${bench[1]?.id}`);
    room.pass(RULES.bench.seconds - 5);
    room.at(1, RULES.bench);
    room.pass(1);
    room.at(1, RULES.bench, `sit:${bench[1]?.id}`);
    room.pass(RULES.bench.seconds - 5);
    expect(room.did(0)).toEqual([]);
  });
});

describe('sitting in company', () => {
  it('needs four, near each other, for a minute in all, on any days', () => {
    const room = roomOf(4);
    const spot = { x: 5, z: 5 };
    for (const i of [0, 1, 2]) room.at(i, { x: spot.x + i, z: spot.z }, 'sit');
    room.pass(RULES.raft.seconds + 5);
    room.at(3, { x: 60, z: 5 }, 'sit');
    room.pass(RULES.raft.seconds + 5);
    expect(room.did(0)).toEqual([]);
    room.at(3, { x: 6, z: 7 }, 'cross');
    room.pass(40);
    expect(room.did(0)).toEqual([]);
    // What was sat is saved, and goes on another day.
    const saved = [...room.kept].reverse().find(({ id }) => id === 'p0')?.record;
    expect(saved?.count).toBe(30);
    room.together.arrived(room.seats[0] as Seat, saved ? [saved] : []);
    room.pass(31);
    expect(room.did(0)).toEqual(['raft']);
  });
});

describe('errands for two friends', () => {
  const [left, right] = RULES.errands.rope.ends;

  it('has them hold both ends of the rope, and nobody alone or with a stranger', () => {
    const room = roomOf(2);
    room.at(0, left);
    room.pass(30);
    room.at(1, right);
    room.world.friends = false;
    room.pass(30);
    expect(room.did(0)).toEqual([]);
    room.world.friends = true;
    room.pass(RULES.errands.rope.seconds + 1);
    expect([room.did(0), room.did(1)]).toEqual([['rope'], ['rope']]);
  });

  it('has one wave back in time, from the other end', () => {
    const room = roomOf(2);
    const [near, far] = RULES.errands.wave.ends;
    const [a, b] = [room.at(0, near), room.at(1, near)];
    room.together.waved(a);
    room.together.waved(b);
    room.at(1, far);
    room.world.now += RULES.errands.wave.seconds + 1;
    room.together.waved(b);
    expect(room.did(0)).toEqual([]);
    room.together.waved(a);
    expect([room.did(0), room.did(1)]).toEqual([['wave'], ['wave']]);
    expect(room.last('done')).toMatchObject({ now: 'wave', with: 'p0' });
  });
});

describe('games on the beach', () => {
  it('cannot be kept up by one, and brings nothing but the count', () => {
    const room = roomOf(2);
    const [a, b] = [room.at(0, RULES.ball), room.at(1, RULES.ball)];
    room.together.receive(a, { type: 'ball' });
    const ball = room.last('ball')?.ball;
    if (!ball) throw new Error('No ball');
    expect(ball.touches).toBe(1);
    Object.assign(a.placed, ball.to);
    Object.assign(b.placed, ball.to);
    room.together.receive(b, { type: 'ball' });
    expect(room.last('missed')?.problem).toBe('early');
    room.world.now += ball.flight;
    room.together.receive(a, { type: 'ball' });
    expect(room.last('missed')?.problem).toBe('twice');
    room.together.receive(b, { type: 'ball' });
    expect(room.last('ball')?.ball.touches).toBe(2);
    room.world.now += 10;
    room.together.watchBall();
    expect(room.last('ball')).toMatchObject({ fell: 2, best: 2 });
    expect(room.kept).toEqual([]);
  });

  it('shows a castle once, and stands it for all if it is built right', () => {
    const room = roomOf(1);
    const a = room.at(0, RULES.castle);
    room.together.receive(a, { type: 'look' });
    const plan = room.last('plan')?.towers ?? [];
    expect(plan).toHaveLength(RULES.castle.towers);
    room.together.receive(a, { type: 'build', towers: plan.map(() => 0) });
    expect(room.last('built')?.right).toBe(0);
    // That one is gone: it is looked at anew.
    room.together.receive(a, { type: 'build', towers: plan });
    expect(room.last('castle')?.towers).toEqual([]);
    room.together.receive(a, { type: 'look' });
    room.together.receive(a, { type: 'build', towers: plan });
    expect(room.last('castle')).toMatchObject({ towers: plan, by: 'p0' });
    room.pass(RULES.castle.stands + 2);
    expect(room.last('castle')?.towers).toEqual([]);
    expect(room.kept).toEqual([]);
  });

  it('hears nothing that is not a request', () => {
    const room = roomOf(1);
    const a = room.at(0, RULES.castle);
    const before = room.sent.length;
    for (const bad of [null, 'ball', { type: 'build', towers: [9] }, { type: 'give' }])
      room.together.receive(a, bad);
    expect(room.sent).toHaveLength(before);
  });
});
