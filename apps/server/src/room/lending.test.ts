import { type BookId, INSIDE_ROOMS, LENDING } from '@fishly/content';
import { type MidwayMessage, type QuestRecord, readLent } from '@fishly/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Lending } from './Lending.ts';

const { bang, tunes, box, shelves } = LENDING;
const DAY = 86_400_000;

interface Player {
  seat: Seat;
  room: string | undefined;
  heard: MidwayMessage[];
  did: string[];
  saved: Map<string, QuestRecord>;
}

let now = 0;
let wall = 0;
let roll = 0;
let players: Player[] = [];
let lending: Lending;
const of = (seat: Seat): Player => {
  const found = players.find((one) => one.seat === seat);
  if (!found) throw new Error('Nobody of that name is here');
  return found;
};

function join(id: string, saved = new Map<string, QuestRecord>()): Player {
  const seat = { id, placed: { x: 0, z: 0, facing: 0 } } as unknown as Seat;
  const player: Player = { seat, room: undefined, heard: [], did: [], saved };
  players.push(player);
  lending.arrived(seat, [...saved.values()]);
  lending.greet(seat);
  return player;
}
/** Stands them at a spot of a room, round its middle. */
function stand(player: Player, room: string, { x, z }: { x: number; z: number }): void {
  const sea = INSIDE_ROOMS.find((one) => one.room.id === room)?.sea;
  if (!sea) throw new Error(`No room ${room}`);
  player.room = room;
  Object.assign(player.seat.placed, { x: sea.x + x, z: sea.z + z });
}
const spotOf = (room: string, { x, z }: { x: number; z: number }) => {
  const sea = INSIDE_ROOMS.find((one) => one.room.id === room)?.sea;
  return { x: (sea?.x ?? 0) + x, z: (sea?.z ?? 0) + z };
};
const last = <T extends MidwayMessage['type']>({ heard }: Player, type: T) =>
  heard.filter((one): one is Extract<MidwayMessage, { type: T }> => one.type === type).at(-1);
const pass = (seconds: number) => {
  for (let i = 0; i < seconds; i++) {
    now += 1;
    lending.tick();
  }
};
const borrow = (player: Player, book: BookId) => {
  stand(player, LENDING.room, shelves[book]);
  return lending.borrow(player.seat, book);
};

beforeEach(() => {
  now = 1000;
  wall = Date.UTC(2026, 11, 27, 12);
  roll = 0;
  players = [];
  const around = {
    content: { lending: LENDING },
    seats: () => players.map(({ seat }) => seat),
    send: (seat: Seat, _channel: string, message: MidwayMessage) => of(seat).heard.push(message),
    write: (seat: Seat, run: (store: unknown, who: unknown) => Promise<void>) => {
      const setQuest = async (_who: unknown, record: QuestRecord) => {
        of(seat).saved.set(record.quest, record);
      };
      void run({ setQuest }, {});
    },
  } as unknown as Around;
  lending = new Lending(around, {
    now: () => now,
    wall: () => wall,
    hour: () => 5,
    roll: () => roll,
    roomOf: (seat) => of(seat).room,
    did: (seat, act) => of(seat).did.push(act),
  });
});

describe('borrowing', () => {
  it('takes one book at a time, from its own shelf', () => {
    const a = join('a');
    expect(lending.borrow(a.seat, 'bang')).toBe('away');
    stand(a, LENDING.room, shelves.tunes);
    expect(lending.borrow(a.seat, 'errata')).toBe('away');
    expect(borrow(a, 'bang')).toBeUndefined();
    expect(lending.out(a.seat)).toBe('bang');
    expect(borrow(a, 'errata')).toBe('out');
    expect(borrow(a, 'bang')).toBe('out');
    expect(lending.out(a.seat)).toBe('bang');
  });

  it('tells a page that comes back which book is out and how many lamps are lit', () => {
    const a = join('a');
    borrow(a, 'bang');
    lending.force(a.seat, { charge: 12 });
    const again = join('b', a.saved);
    expect(last(again, 'lending')).toMatchObject({ out: 'bang' });
    expect(last(again, 'strikes')).toMatchObject({ charge: 12 });
  });

  it('gives a book back at the box, late in words only', () => {
    const a = join('a');
    borrow(a, 'window');
    expect(lending.bringBack(a.seat)).toBe('away');
    wall += 3 * DAY;
    stand(a, LENDING.room, box);
    expect(lending.bringBack(a.seat)).toBeUndefined();
    expect(last(a, 'brought-back')).toEqual({ type: 'brought-back', book: 'window', late: 3 });
    expect(lending.out(a.seat)).toBeUndefined();
    expect(lending.bringBack(a.seat)).toBe('none-out');
    expect(borrow(a, 'window')).toBeUndefined();
    stand(a, LENDING.room, box);
    lending.bringBack(a.seat);
    expect(last(a, 'brought-back')?.late).toBe(0);
    expect(readLent(a.saved.get('lending-rocks')).read).toEqual(['window']);
  });

  it('is kept over a visit, and is nobody else’s', () => {
    const a = join('a');
    const b = join('b');
    borrow(a, 'fingers');
    expect(lending.out(b.seat)).toBeUndefined();
    lending.left(a.seat);
    expect(lending.out(a.seat)).toBeUndefined();
    const again = join('a2', a.saved);
    expect(lending.out(again.seat)).toBe('fingers');
  });
});

describe('Forty Tunes', () => {
  const step = (player: Player, note: 'low' | 'middle' | 'high') => {
    const stone = tunes.stones.find((one) => one.note === note);
    if (stone) stand(player, 'book-tunes', stone);
    return lending.stepOn(player.seat, note);
  };
  const water = { area: 'lending-rocks' as const, habitat: 'tune-pool' };

  it('answers whoever plays it back, and nobody beside them', () => {
    const a = join('a');
    const b = join('b');
    b.heard.length = 0;
    stand(b, 'book-tunes', { x: 0, z: 4 });
    expect(step(a, 'low')).toBeUndefined();
    const asks = last(a, 'pool-tune')?.notes ?? [];
    expect(asks).toHaveLength(tunes.more + 1);
    for (const note of asks) step(a, note);
    expect(a.did).toEqual(['answer']);
    expect(last(a, 'pool-answers')?.lasts).toBe(tunes.lasts);
    const spot = spotOf('book-tunes', { x: 0, z: -2 });
    expect(lending.wait(a.seat, water, spot)).toBe(tunes.wait);
    expect(lending.wait(b.seat, water, spot)).toBeUndefined();
    expect(b.heard).toEqual([]);
    pass(tunes.lasts + 1);
    expect(lending.wait(a.seat, water, spot)).toBeUndefined();
    expect(last(a, 'pool-answers')?.lasts).toBe(0);
  });

  it('keeps two tunes apart, and forgets one that nobody plays back', () => {
    const a = join('a');
    const b = join('b');
    step(a, 'low');
    roll = 0.9;
    step(b, 'high');
    const first = last(a, 'pool-tune')?.notes;
    expect(last(b, 'pool-tune')?.notes[0]).toBe('high');
    expect(first?.[0]).toBe('low');
    pass(tunes.forgets + 1);
    expect(last(a, 'pool-tune')?.heard).toBe('forgotten');
    step(a, 'high');
    expect(last(a, 'pool-tune')?.heard).toBe('asks');
  });

  it('is played from the stones alone', () => {
    const a = join('a');
    stand(a, 'book-tunes', { x: 0, z: -7 });
    expect(lending.stepOn(a.seat, 'low')).toBe('away');
    stand(a, 'book-bang', tunes.stones[0] ?? { x: 0, z: 0 });
    expect(lending.stepOn(a.seat, 'low')).toBe('away');
  });
});

describe('A Short History of Bang', () => {
  const say = (player: Player, strike: number, said: number) => {
    const stone = bang.stones[said - 1];
    if (stone) stand(player, 'book-bang', stone);
    return lending.count(player.seat, strike, said);
  };
  const water = { area: 'lending-rocks', habitat: 'bang-pool' };

  it('strikes for everybody in it alike, and for nobody else', () => {
    const [a, b, c] = [join('a'), join('b'), join('c')];
    for (const { heard } of [a, b, c]) heard.length = 0;
    pass(5);
    expect(a.heard).toEqual([]);
    stand(a, 'book-bang', { x: 0, z: 4 });
    stand(b, 'book-bang', { x: 1, z: 4 });
    pass(1);
    expect(last(a, 'strike')).toEqual({ type: 'strike', strike: 1, gap: 1 });
    expect(last(b, 'strike')).toEqual(last(a, 'strike'));
    expect(c.heard).toEqual([]);
    pass(bang.every);
    expect(last(a, 'strike')?.strike).toBe(2);
  });

  it('takes one number from each player for each strike, and none before its bang', () => {
    const [a, b] = [join('a'), join('b')];
    roll = 0.5;
    stand(a, 'book-bang', { x: 0, z: 4 });
    pass(1);
    expect(last(a, 'strike')?.gap).toBe(3);
    expect(say(a, 1, 3)).toBe('early');
    now += 3;
    expect(say(a, 1, 2)).toBeUndefined();
    expect(last(a, 'counted')).toEqual({ type: 'counted', right: false, gap: 3 });
    // Told how many it was, they cannot say it after all.
    expect(say(a, 1, 3)).toBe('said');
    expect(a.did).toEqual([]);
    expect(say(b, 1, 3)).toBeUndefined();
    expect(b.did).toEqual(['count']);
    expect(last(b, 'strikes')).toEqual({ type: 'strikes', charge: bang.right, by: 'count' });
    expect(say(b, 9, 3)).toBe('said');
    expect(say(b, 1, 7)).toBe('away');
  });

  it('owes the coat once it is full, to that player alone, and keeps it over a visit', () => {
    const [a, b] = [join('a'), join('b')];
    for (let i = 0; i < bang.full + 5; i++) lending.landed(a.seat, water, false);
    expect(lending.owedCoat('a', water)).toBe(bang.coat);
    expect(lending.owedCoat('b', water)).toBeUndefined();
    expect(lending.owedCoat('a', { ...water, habitat: 'tune-pool' })).toBeUndefined();
    lending.left(a.seat);
    const again = join('a2', a.saved);
    expect(lending.owedCoat('a2', water)).toBe(bang.coat);
    lending.landed(again.seat, water, true);
    expect(lending.owedCoat('a2', water)).toBeUndefined();
    expect(last(again, 'strikes')).toEqual({ type: 'strikes', charge: 0, by: 'worn' });
    expect(b.saved.size).toBe(0);
  });
});
