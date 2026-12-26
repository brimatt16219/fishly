import { DAYLIGHT } from '@fishly/content';
import { bowSpot, type DaylightMessage, ownHour, type QuestRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Daylight } from './Daylight.ts';
import type { Seat } from './IslandRoom.ts';

/** The beasts of Old Daylight, with a clock of its own and players who are only what it asks of them. */
interface Player {
  id: string;
  placed: { x: number; z: number };
  aboard: { ownerId: string } | undefined;
  inside: undefined;
  /** Seconds they have stood still. */
  stood: number;
  pulled: string[];
  /** Whether they carry some of the light for the oldest. */
  lamp: boolean;
  host: { busy: boolean; pullIn(line: string): void };
  told: DaylightMessage[];
}
function world(startsAt: number, names: readonly string[] = ['one']) {
  let now = 1000;
  const hour = (): number => (startsAt + (now - 1000) / DAYLIGHT.hour) % 24;
  const players = names.map((id): Player => {
    const pulled: string[] = [];
    const host = { busy: false, pullIn: (line: string) => void pulled.push(line) };
    const placed = { x: 0, z: 0 };
    const told: DaylightMessage[] = [];
    const free = { aboard: undefined, inside: undefined, stood: 0, lamp: false };
    return { id, placed, ...free, pulled, host, told };
  });
  const seats = players as unknown as Seat[];
  const mine = (seat: Seat): Player => seat as unknown as Player;
  const kept: QuestRecord[] = [];
  const done: string[] = [];
  const room = {
    seats: () => seats,
    seat: (id: string) => seats.find((one) => one.id === id),
    send: (seat: Seat, _: string, message: DaylightMessage) => void mine(seat).told.push(message),
    isTrading: () => false,
    isHeld: () => false,
    stands: (seat: Seat, { x, z }: { x: number; z: number }, reach: number) =>
      Math.hypot(mine(seat).placed.x - x, mine(seat).placed.z - z) <= reach,
  } as unknown as Around;
  const daylight = new Daylight(room, DAYLIGHT, {
    hour,
    now: () => now,
    climbOn: (seat, back) => {
      mine(seat).aboard = { ownerId: back.rules.id };
    },
    putAshore: (seat, spot) => {
      mine(seat).aboard = undefined;
      mine(seat).placed = { ...spot };
    },
    still: (seat) => mine(seat).stood,
    stood: (_, record) => void kept.push(record),
    filled: () => void done.push('full'),
    wantsWalk: (seat) => mine(seat).lamp,
    walkedOut: (seat) => void done.push(seat.id),
  });
  const go = (seconds: number): void => {
    for (let i = 0; i < seconds * 10; i++) {
      now += 0.1;
      for (const one of players) one.stood += 0.1;
      daylight.tick();
    }
  };
  const until = (is: () => boolean, most = 400): void => {
    const from = now;
    while (!is() && now - from < most) go(0.1);
    expect(is(), 'it came to it in time').toBe(true);
  };
  const at = (name: string): number => DAYLIGHT.beasts.findIndex(({ id }) => id === name);
  const moodOf = (index: number) => {
    const last = [...(players[0]?.told ?? [])].reverse().find((one) => one.type === 'now');
    return last?.beasts.find(({ beast }) => beast === index)?.mood;
  };
  const standBy = (player: Player, index: number): void => {
    const beast = DAYLIGHT.beasts[index];
    if (!beast) throw new Error('no such beast');
    const [x, z] = bowSpot(DAYLIGHT, beast, ownHour(undefined, hour()));
    player.placed = { x, z };
    player.stood = 0;
  };
  const ask = (player: Player, request: object): string | undefined => {
    const before = player.told.length;
    daylight.receive(player as unknown as Seat, request);
    const refused = player.told.slice(before).find((one) => one.type === 'refused');
    return refused?.problem;
  };
  return { daylight, players, kept, done, go, until, at, moodOf, standBy, ask, hour };
}
const first = (players: readonly Player[]): Player => {
  const [one] = players;
  if (!one) throw new Error('nobody is there');
  return one;
};

describe('a great beast in the room', () => {
  it('bows to one who stands still, lifts them, carries them on and puts them down', () => {
    const { daylight, players, go, until, at, moodOf, standBy, ask } = world(1);
    const one = first(players);
    const chimney = at('beast-chimney');
    standBy(one, chimney);
    go(0.5);
    expect(moodOf(chimney)).toBeUndefined();
    until(() => moodOf(chimney) === 'waits', 6);
    expect(ask(one, { type: 'up', beast: chimney })).toBeUndefined();
    expect(one.aboard?.ownerId).toBe('beast-chimney');
    until(() => moodOf(chimney) === 'lifts', 5);
    expect(daylight.isStill(chimney)).toBe(false);
    until(() => daylight.isStill(chimney), 6);
    const from = daylight.perch(chimney);
    // It goes on to where it is wanted by its own hour, and whoever is on it comes along.
    until(() => !daylight.isStill(chimney), 200);
    expect(one.pulled).toContain('It walks on.');
    expect(ask(one, { type: 'down' })).toBe('moving');
    until(() => daylight.isStill(chimney), 120);
    const to = daylight.perch(chimney);
    expect(Math.hypot(to.x - from.x, to.z - from.z)).toBeGreaterThan(8);
    expect(ask(one, { type: 'down' })).toBeUndefined();
    until(() => one.aboard === undefined, 6);
    expect(Math.hypot(one.placed.x - to.x, one.placed.z - to.z)).toBeLessThan(14);
    // And bows to nobody for a while.
    go(6);
    expect(moodOf(chimney)).not.toBe('bows');
  });

  it('lifts its head again when nobody gets on, and is by the clock again', () => {
    const { players, go, until, at, moodOf, standBy } = world(1);
    const one = first(players);
    const chimney = at('beast-chimney');
    standBy(one, chimney);
    until(() => moodOf(chimney) === 'waits', 6);
    one.placed = { x: 0, z: 0 };
    until(() => moodOf(chimney) === 'lifts', 12);
    go(8);
    const last = [...one.told].reverse().find((message) => message.type === 'now');
    expect(last?.beasts).toEqual([]);
  });

  it('takes four, and nobody who is far off, busy or before it has bowed', () => {
    const { players, until, at, moodOf, standBy, ask } = world(1, ['a', 'b', 'c', 'd', 'e']);
    const chimney = at('beast-chimney');
    const last = players[4];
    if (!last) throw new Error('nobody');
    for (const one of players) standBy(one, chimney);
    expect(ask(last, { type: 'up', beast: chimney })).toBe('away');
    until(() => moodOf(chimney) === 'waits', 6);
    last.host.busy = true;
    expect(ask(last, { type: 'up', beast: chimney })).toBe('busy');
    last.host.busy = false;
    const { placed } = last;
    last.placed = { x: placed.x + 12, z: placed.z };
    expect(ask(last, { type: 'up', beast: chimney })).toBe('away');
    last.placed = placed;
    for (const one of players.slice(0, 4))
      expect(ask(one, { type: 'up', beast: chimney })).toBeUndefined();
    expect(ask(last, { type: 'up', beast: chimney })).toBe('full');
    // Full, it waits for nobody else.
    until(() => moodOf(chimney) === 'lifts', 0.5);
  });

  it('puts everybody down before the light sinks', () => {
    const { players, until, at, moodOf, standBy, ask, hour } = world(15.5);
    const one = first(players);
    const chimney = at('beast-chimney');
    standBy(one, chimney);
    until(() => moodOf(chimney) === 'waits', 6);
    ask(one, { type: 'up', beast: chimney });
    until(() => one.aboard === undefined, 400);
    expect(hour()).toBeLessThan(18);
    expect(one.placed).not.toEqual({ x: 0, z: 0 });
  });

  it('may be left by the roots of the shelf, by whoever stands there', () => {
    const { players, ask } = world(12);
    const one = first(players);
    expect(ask(one, { type: 'roots' })).toBe('away');
    one.placed = { x: DAYLIGHT.roots.x, z: DAYLIGHT.roots.z };
    expect(ask(one, { type: 'roots' })).toBeUndefined();
    expect(one.placed).toEqual(DAYLIGHT.roots.to);
  });
});

describe('somebody who runs at a beast', () => {
  it('has it turn its head away for a while, and bow only afterwards', () => {
    const { players, go, until, at, moodOf, standBy } = world(1);
    const one = first(players);
    const chimney = at('beast-chimney');
    standBy(one, chimney);
    const { x, z } = one.placed;
    one.placed = { x: x + 4, z };
    go(1);
    for (let left = 4; left > 0; left -= 0.4) {
      one.placed = { x: x + left, z };
      one.stood = 0;
      go(0.1);
    }
    expect(moodOf(chimney)).toBe('shies');
    go(DAYLIGHT.lift.shies.seconds - 1);
    expect(moodOf(chimney)).toBe('shies');
    until(() => moodOf(chimney) === 'waits', 14);
  });

  it('leaves it alone if they come at a walk', () => {
    const { players, go, at, moodOf, standBy } = world(1);
    const one = first(players);
    const chimney = at('beast-chimney');
    standBy(one, chimney);
    const { x, z } = one.placed;
    for (let left = 4; left > 0; left -= 0.15) {
      one.placed = { x: x + left, z };
      one.stood = 0;
      go(0.1);
    }
    expect(moodOf(chimney)).toBeUndefined();
  });
});

describe('the walk to the sea', () => {
  const oldest = DAYLIGHT.beasts.findIndex(({ id }) => id === DAYLIGHT.oldest);
  const walks = ({ told }: Player): boolean =>
    [...told].reverse().find((one) => one.type === 'now')?.walk === true;
  /** Keeps a player beside the oldest for so many seconds. */
  const keepBeside = (
    { daylight, go }: ReturnType<typeof world>,
    player: Player,
    seconds: number,
  ): void => {
    for (let i = 0; i < seconds; i++) {
      const { x, z } = daylight.perch(oldest);
      player.placed = { x, z: z + 3 };
      go(1);
    }
  };

  it('begins with somebody who has a lamp, and pays whoever kept up', () => {
    const all = world(20.8, ['one', 'two', 'three']);
    const [one, two, three] = all.players;
    if (!one || !two || !three) throw new Error('nobody');
    one.lamp = true;
    two.lamp = true;
    // Two sets out with them and stays behind; three has no lamp to carry.
    const { x, z } = all.daylight.perch(oldest);
    two.placed = { x, z };
    three.placed = { x, z };
    keepBeside(all, one, 10);
    expect(walks(one)).toBe(true);
    keepBeside(all, one, 300);
    expect(all.done).toEqual(['one']);
    expect(two.told.some(({ type }) => type === 'lagged')).toBe(true);
    expect(three.told.some(({ type }) => type === 'lagged')).toBe(false);
    // And in the morning it is on its round again, once.
    all.go(60 * 12);
    expect(walks(one)).toBe(false);
    expect(all.done).toEqual(['one']);
  });

  it('does not begin with nobody there, or with nobody who has a lamp', () => {
    const all = world(20.8);
    const one = first(all.players);
    keepBeside(all, one, 60);
    expect(walks(one)).toBe(false);
    one.lamp = true;
    one.placed = { x: 0, z: 0 };
    all.go(60);
    expect(walks(one)).toBe(false);
  });

  it('is over early for nobody when the clock is put on', () => {
    const all = world(20.8);
    const one = first(all.players);
    one.lamp = true;
    keepBeside(all, one, 60);
    expect(walks(one)).toBe(true);
    one.lamp = false;
    keepBeside(all, one, 300);
    expect(all.done).toEqual([]);
  });
});

describe('the ring in the evening', () => {
  const { hollow, hollows, hours } = DAYLIGHT;

  it('counts an evening once, for whoever stood there long enough, and fills the hollows', () => {
    const { daylight, players, kept, until, hour } = world(hours.breathes - 0.1, ['in', 'out']);
    const [one, other] = players;
    if (!one || !other) throw new Error('nobody');
    one.placed = { x: hollow.x, z: hollow.z };
    expect(daylight.holds(hollows)).toBe(false);
    expect(daylight.holds('daylight-lake')).toBe(true);
    until(() => hour() >= hours.rises + 0.05);
    expect(kept).toHaveLength(1);
    expect(kept[0]?.count).toBe(1);
    expect([...one.told].reverse().find(({ type }) => type === 'evenings')).toMatchObject({
      stood: true,
    });
    expect(other.told.some(({ type }) => type === 'evenings')).toBe(false);
    until(() => hour() >= hours.up && hour() < 23);
    expect(daylight.holds(hollows)).toBe(true);
    until(() => hour() > hours.dawn && hour() < 7, 900);
    expect(daylight.holds(hollows)).toBe(false);
    expect(kept).toHaveLength(1);
  });

  it('is not full for one who only runs through', () => {
    const { daylight, players, kept, go, until, hour } = world(hours.breathes + 0.01);
    const one = first(players);
    one.placed = { x: hollow.x, z: hollow.z };
    go(hollow.stands - 2);
    one.placed = { x: 0, z: 0 };
    until(() => hour() >= hours.up);
    expect(kept).toHaveLength(0);
    expect(daylight.holds(hollows)).toBe(false);
  });
});
