import { CONTENT } from '@fishly/content/secret';
import {
  type DraughtsMessage,
  type DraughtsView,
  draughtsMoves,
  type QuestRecord,
  type ToyMessage,
} from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Draughts } from './Draughts.ts';
import type { Seat } from './IslandRoom.ts';
import { Toys } from './Toys.ts';

type Message = DraughtsMessage | ToyMessage;

/** About what a message takes on its way: as text, which is a little more than it is packed. */
const bytes = (message: unknown): number => JSON.stringify(message).length;

function roomOf(count: number) {
  const world = { now: 1000, apart: false, isIdle: true, isOut: true, coins: 1e6, draw: 0.3 };
  const sent: { id: string; message: Message }[] = [];
  const kept: { record: QuestRecord; price?: number }[] = [];
  const played: string[] = [];
  const { x, z } = CONTENT.draughts;
  const makeSeat = (id: string, playerId = id): Seat =>
    ({
      id,
      playerId,
      placed: { x, z },
      host: {
        get idle() {
          return world.isIdle;
        },
      },
      bag: {
        spend: (price: number) => {
          if (world.coins < price) return false;
          world.coins -= price;
          return true;
        },
      },
    }) as unknown as Seat;
  const seats = Array.from({ length: count }, (_, i) => makeSeat(`p${i}`));
  const store = {
    setQuest: async (_: unknown, record: QuestRecord, { price }: { price?: number }) => {
      kept.push({ record, ...(price !== undefined && { price }) });
    },
  };
  const around = {
    content: CONTENT,
    seats: () => seats,
    seat: (id: string) => seats.find((one) => one.id === id),
    player: (id: string) => ({ name: `Angler ${id}` }),
    apart: () => world.apart,
    isTrading: () => false,
    isAtHelm: () => false,
    isHeld: () => false,
    inFight: () => false,
    standsBy: () => true,
    bagChanged: () => {},
    write: (_: Seat, run: (to: typeof store, who: object) => Promise<void>) => void run(store, {}),
    stands: (seat: Seat, spot: { x: number; z: number }, reach: number) =>
      Math.hypot(seat.placed.x - spot.x, seat.placed.z - spot.z) <= reach,
    send: (seat: Seat, _: string, message: Message) => sent.push({ id: seat.id, message }),
  } as unknown as Around;
  const to = (i: number): Message[] =>
    sent.filter(({ id }) => id === seats[i]?.id).map(({ message }) => message);
  const last = (i: number): Message | undefined => to(i).at(-1);
  const at = (i: number): Seat => seats[i] as Seat;
  return { world, sent, kept, played, seats, around, to, last, at, makeSeat };
}

describe('the draughts board', () => {
  function board(count: number) {
    const room = roomOf(count);
    const draughts = new Draughts(room.around, {
      now: () => room.world.now,
      draw: () => room.world.draw,
      played: ({ id }) => room.played.push(id),
    });
    const ask = (i: number, request: object) => draughts.receive(room.at(i), request);
    const view = (i: number): DraughtsView => {
      const message = room
        .to(i)
        .filter(({ type }) => type === 'game')
        .at(-1);
      if (message?.type !== 'game') throw new Error('No game');
      return message.game;
    };
    const pass = (seconds: number) => {
      for (let s = 0; s < seconds * 2; s++) {
        room.world.now += 0.5;
        draughts.tick();
      }
    };
    return { ...room, draughts, ask, view, pass };
  }

  it('sits two down who wait, takes only moves that may be made, and by whose turn it is', () => {
    const { ask, last, view } = board(3);
    ask(0, { type: 'wait' });
    expect(last(0)).toEqual({ type: 'table', mine: true });
    expect(last(2)).toEqual({ type: 'table', waits: 'Angler p0' });
    ask(1, { type: 'wait' });
    expect(last(2)).toEqual({ type: 'table' });
    // Whoever came second begins, by this draw.
    expect(view(1)).toMatchObject({ side: 0, against: 'Angler p0', turn: 0 });
    expect(view(0)).toMatchObject({ side: 1, against: 'Angler p1', turn: 0 });
    ask(0, { type: 'move', path: [20, 16] });
    expect(last(0)).toEqual({ type: 'refused', problem: 'move' });
    ask(1, { type: 'move', path: [8, 16] });
    expect(last(1)).toEqual({ type: 'refused', problem: 'move' });
    ask(1, { type: 'move', path: [8, 12] });
    expect(view(0)).toMatchObject({ turn: 1, last: [8, 12] });
  });

  it('never seats two who are apart, nor lets anybody play from afar', () => {
    const { ask, last, world, at } = board(2);
    world.apart = true;
    ask(0, { type: 'wait' });
    ask(1, { type: 'wait' });
    expect(last(1)).toEqual({ type: 'table', mine: true });
    at(1).placed.x += 30;
    ask(1, { type: 'house' });
    expect(last(1)).toEqual({ type: 'refused', problem: 'away' });
  });

  it('lets go of whoever walks off while they wait', () => {
    const { ask, last, at, pass } = board(1);
    ask(0, { type: 'wait' });
    at(0).placed.x += 30;
    pass(1);
    expect(last(0)).toEqual({ type: 'table' });
  });

  it('gives the game to the other when the clock runs out, or somebody gives up', () => {
    const { ask, view, pass, played } = board(2);
    ask(0, { type: 'wait' });
    ask(1, { type: 'wait' });
    pass(CONTENT.draughts.seconds.player - 1);
    expect(view(1).over).toBeUndefined();
    pass(1);
    expect(view(1).over).toEqual({ how: 'clock', won: false });
    expect(view(0).over).toEqual({ how: 'clock', won: true });
    ask(0, { type: 'wait' });
    ask(1, { type: 'wait' });
    ask(0, { type: 'giveUp' });
    expect(view(0).over).toEqual({ how: 'gaveUp', won: false });
    expect(played).toEqual([]);
  });

  it('keeps the game for a player who comes back with a new page, and how it ended', () => {
    const { ask, view, draughts, seats, makeSeat, to, pass } = board(2);
    ask(0, { type: 'wait' });
    ask(1, { type: 'wait' });
    ask(1, { type: 'move', path: [8, 12] });
    const [gone] = seats.splice(0, 1);
    draughts.left(gone as Seat);
    pass(10);
    seats.unshift(makeSeat('new', 'p0'));
    draughts.greet(seats[0] as Seat);
    expect(view(0)).toMatchObject({ side: 1, turn: 1, last: [8, 12], left: 35 });
    seats.splice(0, 1);
    pass(40);
    seats.unshift(makeSeat('newer', 'p0'));
    draughts.greet(seats[0] as Seat);
    expect(view(0).over).toEqual({ how: 'clock', won: false });
    const before = to(0).length;
    draughts.greet(seats[0] as Seat);
    expect(to(0)).toHaveLength(before);
  });

  it('plays the townsperson to an end, which is what the First is for', () => {
    const { ask, view, pass, world, played } = board(1);
    ask(0, { type: 'house' });
    let seed = 7;
    for (let i = 0; i < 400 && !view(0).over; i++) {
      const { board: now, side, turn } = view(0);
      seed = (seed * 48271) % 2147483647;
      world.draw = seed / 2147483647;
      if (turn !== side) pass(3);
      else {
        const moves = draughtsMoves(now, side);
        ask(0, { type: 'move', path: moves[seed % moves.length] });
      }
    }
    expect(view(0).over?.how).toBe('board');
    expect(view(0).against).toBeUndefined();
    expect(played).toEqual(['p0']);
  });

  it('sends little for a move', () => {
    const { ask, last } = board(2);
    ask(0, { type: 'wait' });
    ask(1, { type: 'wait' });
    ask(1, { type: 'move', path: [8, 12] });
    expect(bytes({ type: 'move', path: [8, 12] })).toBeLessThan(35);
    expect(bytes(last(0))).toBeLessThan(150);
  });
});

describe('fireworks and toys', () => {
  function box(count: number) {
    const room = roomOf(count);
    const toys = new Toys(room.around, {
      now: () => room.world.now,
      isOut: () => room.world.isOut,
    });
    for (const seat of room.seats) toys.arrived(seat);
    const ask = (i: number, request: object) => toys.receive(room.at(i), request);
    return { ...room, toys, ask };
  }
  const refused = (problem: string) => ({ type: 'refused', problem });
  const buy = { type: 'buy', toy: 'harbour-rocket', count: 5 };
  const use = { type: 'use', toy: 'harbour-rocket' };

  it('are paid for, kept, and used up one by one; a toy is not', () => {
    const { ask, last, kept, world, toys, at } = box(1);
    ask(0, use);
    expect(last(0)).toEqual(refused('none'));
    ask(0, buy);
    expect(kept[0]).toMatchObject({
      price: 200,
      record: { found: ['harbour-rocket:5'], count: 1 },
    });
    ask(0, use);
    expect(last(0)).toMatchObject({ type: 'lit', toy: 'harbour-rocket', by: 'p0' });
    expect(kept[1]?.record).toMatchObject({ found: ['harbour-rocket:4'], count: 2 });
    ask(0, { type: 'buy', toy: 'firefly-jar', count: 1 });
    ask(0, { type: 'buy', toy: 'firefly-jar', count: 1 });
    expect(last(0)).toEqual(refused('plenty'));
    world.now += 10;
    ask(0, { type: 'use', toy: 'firefly-jar' });
    expect(kept).toHaveLength(3);
    // Read again as it was saved.
    toys.arrived(at(0), [kept[2]?.record as QuestRecord]);
    expect(last(0)).toEqual({ type: 'box', box: { 'harbour-rocket': 4, 'firefly-jar': 1 } });
    world.coins = 10;
    ask(0, buy);
    expect(last(0)).toEqual(refused('coins'));
  });

  it('are seen by whoever is near, and not by who is apart or far off', () => {
    const { ask, at, sent, world } = box(3);
    ask(0, buy);
    at(2).placed.x += CONTENT.toys.seen + 1;
    const lit = () => sent.filter(({ message }) => message.type === 'lit').map(({ id }) => id);
    ask(0, use);
    expect(lit()).toEqual(['p0', 'p1']);
    world.apart = true;
    world.now += 5;
    ask(0, use);
    expect(lit()).toEqual(['p0', 'p1', 'p0']);
    expect(bytes(sent.find(({ message }) => message.type === 'lit')?.message)).toBeLessThan(75);
  });

  it('refuses without using anything up', () => {
    const { ask, last, kept, world } = box(1);
    ask(0, buy);
    ask(0, use);
    ask(0, use);
    expect(last(0)).toEqual(refused('rest'));
    world.now += 5;
    world.isIdle = false;
    ask(0, use);
    expect(last(0)).toEqual(refused('busy'));
    world.isIdle = true;
    world.isOut = false;
    ask(0, use);
    expect(last(0)).toEqual(refused('inside'));
    expect(kept).toHaveLength(2);
  });

  it('holds a crowd to so many at one spot', () => {
    const { spot } = CONTENT.toys.limits;
    const { ask, last } = box(spot + 1);
    for (let i = 0; i <= spot; i++) ask(i, buy);
    for (let i = 0; i <= spot; i++) ask(i, use);
    expect(last(spot)).toEqual(refused('crowded'));
  });
});
