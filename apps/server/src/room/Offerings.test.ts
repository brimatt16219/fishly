import { OFFERINGS } from '@fishly/content';
import type { QuestRecord, RodMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { OFFERED_RECORD, Offerings } from './Offerings.ts';

const [door] = OFFERINGS;
if (!door) throw new Error('No door');
interface Fish {
  id: string;
  fishId: string;
  value: number;
  favourite?: boolean;
  coat?: string;
}

/** A room with the door in it, and players who stand at it with these fish in their bags. */
function room(...bags: Fish[][]) {
  const now = { seconds: 0 };
  const told: { to: string; message: RodMessage }[] = [];
  const writes: { who: string; record: QuestRecord; given: string[] }[] = [];
  const seats = bags.map((fish, i) => {
    const bag = [...fish];
    const seat = {
      id: `p${i}`,
      placed: { x: door?.x ?? 0, z: door?.z ?? 0 },
      host: { idle: true },
      bag: {
        view: () => ({ fish: bag }),
        handOver: (ids: string[]) => {
          for (const id of ids)
            bag.splice(
              bag.findIndex((one) => one.id === id),
              1,
            );
        },
      },
    };
    return { seat: seat as unknown as Seat, raw: seat, bag };
  });
  const around = {
    stands: ({ placed }: Seat, at: { x: number; z: number }, reach: number) =>
      Math.hypot(placed.x - at.x, placed.z - at.z) <= reach,
    isTrading: () => false,
    bagChanged: () => undefined,
    player: (id: string) => ({ name: id }),
    seats: () => seats.map(({ seat }) => seat),
    send: ({ id }: Seat, _: string, message: RodMessage) => told.push({ to: id, message }),
    write: (seat: Seat, run: (store: unknown, who: string) => void) =>
      run(
        {
          setQuest: (who: string, record: QuestRecord, { given = [] }: { given?: string[] }) =>
            writes.push({ who, record, given }),
        },
        seat.id,
      ),
  };
  const offerings = new Offerings(around as unknown as Around, () => now.seconds);
  for (const { seat } of seats) offerings.arrived(seat);
  return { offerings, seats, now, told, writes };
}

const ofKinds = (kinds: readonly string[], of = 'a'): Fish[] =>
  kinds.map((fishId, i) => ({ id: `${of}${i}`, fishId, value: 10 }));

describe('a door that asks for something', () => {
  it('opens at once for whoever has its key in hand, and costs them nothing', () => {
    const locked = door as { key?: string };
    locked.key = 'day-job-rod';
    try {
      const { offerings, seats, writes } = room(ofKinds(door.fish), []);
      const [has, not] = seats;
      if (!has || !not) throw new Error('nobody is here');
      Object.assign(has.raw.host, { rodInHand: { id: 'day-job-rod' } });
      Object.assign(not.raw.host, { rodInHand: { id: 'quayside-rod' } });
      expect(offerings.lay(not.seat, door.id)).toBe('fish');
      expect(offerings.lay(has.seat, door.id)).toBeUndefined();
      expect(offerings.isOpen(door.id)).toBe(true);
      expect(has.bag).toHaveLength(door.fish.length);
      expect(writes).toHaveLength(0);
    } finally {
      delete locked.key;
    }
  });

  it('takes one plain fish of each kind, the cheapest, and no favourite or coat', () => {
    const [kind = ''] = door.fish;
    const { offerings, seats, writes } = room([
      { id: 'dear', fishId: kind, value: 90 },
      { id: 'cheap', fishId: kind, value: 5 },
      { id: 'loved', fishId: kind, value: 1, favourite: true },
      { id: 'frozen', fishId: kind, value: 2, coat: 'frozen' },
    ]);
    const [one] = seats;
    if (!one) throw new Error('Nobody');
    expect(offerings.lay(one.seat, door.id)).toBeUndefined();
    expect(one.bag.map(({ id }) => id)).toEqual(['dear', 'loved', 'frozen']);
    // The fish go in the same write that says they were laid in.
    expect(writes.at(-1)).toMatchObject({ record: { quest: OFFERED_RECORD }, given: ['cheap'] });
    // That finger is shut now.
    expect(offerings.lay(one.seat, door.id)).toBe('fish');
    expect(offerings.isOpen(door.id)).toBe(false);
  });

  it('opens for a minute once strangers have filled it together, and then asks again', () => {
    const { offerings, seats, now, told } = room(
      ofKinds(door.fish.slice(0, 2), 'a'),
      ofKinds(door.fish.slice(2), 'b'),
      [],
    );
    const [one, two] = seats;
    if (!one || !two) throw new Error('Nobody');
    offerings.lay(one.seat, door.id);
    expect(offerings.isOpen(door.id)).toBe(false);
    offerings.lay(two.seat, door.id);
    expect(offerings.isOpen(door.id)).toBe(true);
    // Also whoever gave nothing is told.
    expect(told.filter(({ to }) => to === 'p2').at(-1)?.message).toMatchObject({
      open: door.stays,
    });
    now.seconds = door.stays - 1;
    offerings.tick();
    expect(offerings.isOpen(door.id)).toBe(true);
    now.seconds = door.stays;
    offerings.tick();
    expect(offerings.isOpen(door.id)).toBe(false);
    expect(told.at(-1)?.message).toMatchObject({ type: 'door', laid: [] });
  });

  it('keeps what somebody laid in for when they come back, and opens for nobody without it', () => {
    const { offerings, seats, writes } = room(
      ofKinds(door.fish.slice(0, 4), 'a'),
      ofKinds(door.fish.slice(4), 'b'),
    );
    const [one, two] = seats;
    if (!one || !two) throw new Error('Nobody');
    offerings.lay(one.seat, door.id);
    const saved = writes.at(-1)?.record;
    offerings.left(one.seat);
    offerings.lay(two.seat, door.id);
    expect(offerings.isOpen(door.id)).toBe(false);
    offerings.arrived(one.seat, saved ? [saved] : []);
    expect(offerings.isOpen(door.id)).toBe(false);
  });

  it('is out of reach from afar and from a deck', () => {
    const { offerings, seats } = room(ofKinds(door.fish));
    const [one] = seats;
    if (!one) throw new Error('Nobody');
    one.raw.placed.x += 6;
    expect(offerings.lay(one.seat, door.id)).toBe('away');
    expect(offerings.lay(one.seat, 'no-such-door')).toBe('away');
  });
});
