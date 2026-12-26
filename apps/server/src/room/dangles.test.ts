import { DANGLES, INSIDE_ROOMS } from '@fishly/content';
import { type DanglesMessage, insideAt } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Dangles } from './Dangles.ts';
import type { Seat } from './IslandRoom.ts';

const { ride, warns, rises, swings, tugs } = DANGLES;
const isle = (id: string) => {
  const found = DANGLES.isles.find((one) => one.id === id);
  if (!found) throw new Error(id);
  return found;
};
const bobber = INSIDE_ROOMS.find(({ room }) => room.id === DANGLES.bobber)?.sea ?? { x: 0, z: 0 };

/** A room with nothing in it but the Dangles, and players who only stand and fish. */
function world() {
  const clock = { now: 48 };
  const seats = new Map<string, Seat>();
  const said: { id: string; message: DanglesMessage }[] = [];
  const pulled: string[] = [];
  /** Whose quest asks for a bait on the loose line, and who had one taken. */
  const wants = new Set<string>();
  const letDown: string[] = [];
  const around = {
    seats: () => seats.values(),
    seat: (id: string) => seats.get(id),
    send: (seat: Seat, _: string, message: DanglesMessage) => said.push({ id: seat.id, message }),
    isHeld: () => false,
  } as unknown as Around;
  const dangles = new Dangles(around, DANGLES, {
    now: () => clock.now,
    draw: () => 0.99,
    seed: () => 7,
    wants: (seat) => wants.has(seat.id),
    letDown: (seat) => void letDown.push(seat.id),
    roomOf: ({ placed }) => insideAt(INSIDE_ROOMS, placed.x, placed.z)?.room.id,
    putAshore: (seat, { x, z }) => {
      seat.placed = { ...seat.placed, x, z };
    },
  });
  const sit = (id: string, { x, z }: { x: number; z: number }) => {
    const host = { busy: false, pullIn: () => pulled.push(id) };
    const seat = { id, placed: { x, z, facing: 0, at: 0 }, host } as unknown as Seat;
    seats.set(id, seat);
    return { seat, host };
  };
  const pass = (seconds: number) => {
    for (const end = clock.now + seconds; clock.now < end; ) {
      clock.now += 0.25;
      dangles.tick();
    }
  };
  const bite = (...hands: Seat[]) => {
    clock.now = Math.ceil(clock.now / swings) * swings;
    for (let good = 0; good < tugs; clock.now += swings) {
      for (const seat of hands) {
        if (good++ < tugs) dangles.receive(seat, { type: 'tug', at: clock.now });
      }
    }
    clock.now -= swings;
  };
  return { clock, seats, said, pulled, wants, letDown, dangles, sit, pass, bite };
}

describe('the ride', () => {
  it('takes everybody in the bobber up together, and nobody else', () => {
    const { dangles, sit, pass, said } = world();
    const { seat: a } = sit('a', bobber);
    const { seat: b } = sit('b', { x: bobber.x + 1, z: bobber.z });
    const { seat: c } = sit('c', { x: 0, z: 0 });
    dangles.ring(a);
    pass(ride.seconds - 1);
    expect(a.placed.x).toBe(bobber.x);
    // Another pull of the rope starts nothing anew.
    dangles.ring(b);
    pass(1.5);
    for (const { placed } of [a, b]) {
      expect(insideAt(INSIDE_ROOMS, placed.x, placed.z)?.room.id).toBe(DANGLES.room);
    }
    expect(Math.hypot(a.placed.x - b.placed.x, a.placed.z - b.placed.z)).toBeGreaterThan(0.9);
    expect(c.placed.x).toBe(0);
    const caught = said.filter(({ message }) => message.type === 'caught').map(({ id }) => id);
    expect(caught.sort()).toEqual(['a', 'b']);
  });

  it('has its door shut while it is under water, and open again after', () => {
    const { dangles, sit, pass } = world();
    dangles.ring(sit('a', bobber).seat);
    expect(dangles.bars('dangles-door')).toBe(false);
    pass(ride.under + 0.5);
    expect(dangles.bars('dangles-door')).toBe(true);
    expect(dangles.bars('some-other-door')).toBe(false);
    pass(ride.seconds);
    expect(dangles.bars('dangles-door')).toBe(false);
  });
});

describe('an isle', () => {
  it('goes up under two who tug, and leaves them where they stand', () => {
    const { dangles, sit, pass, bite, said } = world();
    const post = isle('askew').post ?? { x: 0, z: 0 };
    const { seat: a } = sit('a', { x: post.x + 1, z: post.z });
    const { seat: b } = sit('b', { x: post.x - 1, z: post.z });
    expect(dangles.level).toContain('askew-drippings');
    bite(a, b);
    pass(warns.up + rises + 1);
    expect(a.placed.x).toBe(post.x + 1);
    expect(b.placed.x).toBe(post.x - 1);
    expect(dangles.level).toContain('askew-sunny');
    expect(dangles.level).not.toContain('askew-drippings');
    expect(said.some(({ id, message }) => id === 'b' && message.type === 'view')).toBe(true);
  });

  it('is not moved by somebody who is not at its post', () => {
    const { dangles, sit, said, clock } = world();
    const { x, z } = isle('askew');
    dangles.receive(sit('a', { x: x + 6, z: z - 4 }).seat, { type: 'tug', at: clock.now });
    dangles.receive(sit('b', { x: 0, z: 0 }).seat, { type: 'tug', at: clock.now });
    expect(said).toEqual([]);
  });

  it('waits until a fish is landed, and takes in lines that only lie there', () => {
    const { dangles, sit, pass, bite, pulled } = world();
    const { post = { x: 0, z: 0 }, x, z } = isle('askew');
    const { seat } = sit('a', post);
    const { host } = sit('fisher', { x, z });
    bite(seat);
    host.busy = true;
    pass(warns.up + rises + 20);
    expect(dangles.level).toContain('askew-drippings');
    host.busy = false;
    pass(rises + 3);
    expect(dangles.level).toContain('askew-sunny');
    expect(pulled).toContain('fisher');
  });

  it('sets whoever stays on a bridge on firm ground as it folds', () => {
    const { sit, pass, bite } = world();
    const bridge = DANGLES.bridges.find(({ id }) => id === 'askew-drippings') ?? { x: 0, z: 0 };
    const { seat: idle } = sit('idle', { x: bridge.x, z: bridge.z });
    bite(sit('a', isle('askew').post ?? { x: 0, z: 0 }).seat);
    pass(warns.up + 30);
    expect(Math.hypot(idle.placed.x - bridge.x, idle.placed.z - bridge.z)).toBeGreaterThan(4);
  });
});

describe('a pond', () => {
  const spot = (id: string) => {
    const outline = isle(id).pond?.outline ?? [];
    const sum = outline.reduce((at, [x, z]) => ({ x: at.x + x, z: at.z + z }), { x: 0, z: 0 });
    return { x: sum.x / outline.length, z: sum.z / outline.length };
  };

  it('has the fish of the one that falls into it, and none are caught while it slops about', () => {
    const { dangles, sit, pass, bite } = world();
    const water = (id: string) => dangles.water({ habitat: 'x' }, spot(id).x, spot(id).z);
    expect(water('askew').habitat).toBe('sunny-pond');
    expect(water('drippings').habitat).toBe('wet-pond');
    bite(sit('a', isle('askew').post ?? { x: 0, z: 0 }).seat);
    pass(warns.up + 1);
    expect(water('askew').shut).toBeDefined();
    pass(rises);
    // Level with the Sunny Side now, and over the Drippings.
    expect(water('askew')).toEqual({ habitat: 'askew-pond' });
    expect(water('drippings').habitat).toBe('askew-pond');
  });

  it('leaves every other water alone', () => {
    const { dangles } = world();
    const plain = { habitat: 'harbour' };
    expect(dangles.water(plain, 0, 30)).toBe(plain);
  });
});

describe('the loose line', () => {
  const { loose } = DANGLES;
  const news = ({ said }: ReturnType<typeof world>): string[] =>
    said.flatMap(({ message }) => (message.type === 'bait' ? [message.news] : []));
  /** Lets time pass until something was said of a bait that is not a twitch. */
  const until = (room: ReturnType<typeof world>, what: string): void => {
    for (let i = 0; i < 200 && !news(room).includes(what); i++) room.pass(0.25);
  };

  it('is only for somebody whose quest asks for it, and who is there', () => {
    const room = world();
    const { seat } = room.sit('a', loose);
    room.dangles.receive(seat, { type: 'bait' });
    expect(news(room)).toEqual([]);
    room.wants.add('a');
    const { seat: far } = room.sit('b', { x: loose.x + 5, z: loose.z });
    room.wants.add('b');
    room.dangles.receive(far, { type: 'bait' });
    expect(news(room)).toEqual([]);
    room.dangles.receive(seat, { type: 'bait' });
    expect(news(room)).toEqual(['hung']);
  });

  it('is pulled at the bite, after at least two twitches, by one player alone', () => {
    const room = world();
    const { seat } = room.sit('a', loose);
    room.wants.add('a');
    room.dangles.receive(seat, { type: 'bait' });
    until(room, 'bite');
    expect(news(room).filter((one) => one === 'twitch').length).toBeGreaterThanOrEqual(2);
    room.dangles.receive(seat, { type: 'pull' });
    expect(news(room).at(-1)).toBe('down');
    expect(room.letDown).toEqual(['a']);
    // It is over: another pull brings nothing.
    room.dangles.receive(seat, { type: 'pull' });
    expect(room.letDown).toEqual(['a']);
  });

  it('gives nothing to whoever pulls too soon or too late, and can be tried again', () => {
    const room = world();
    const { seat } = room.sit('a', loose);
    room.wants.add('a');
    room.dangles.receive(seat, { type: 'bait' });
    until(room, 'twitch');
    room.dangles.receive(seat, { type: 'pull' });
    expect(news(room).at(-1)).toBe('early');
    room.dangles.receive(seat, { type: 'bait' });
    until(room, 'missed');
    expect(room.letDown).toEqual([]);
    room.dangles.receive(seat, { type: 'bait' });
    expect(news(room).at(-1)).toBe('hung');
  });

  it('comes in again when its player walks off', () => {
    const room = world();
    const { seat } = room.sit('a', loose);
    room.wants.add('a');
    room.dangles.receive(seat, { type: 'bait' });
    seat.placed.x += 6;
    room.pass(0.25);
    expect(news(room).at(-1)).toBe('missed');
  });
});
