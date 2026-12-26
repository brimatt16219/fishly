import { POD } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { POD_RECORD, type PodMessage, type QuestRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Pod } from './Pod.ts';

/** A room of one, whose clock the test moves. */
function roomOf() {
  let now = 0;
  const kept: QuestRecord[] = [];
  const sent: PodMessage[] = [];
  const seat = { id: 'a', aboard: { ownerId: 'a' }, placed: { x: 0, z: 0 } } as unknown as Seat;
  const around = {
    content: CONTENT,
    seats: () => [seat],
    send: (_: Seat, __: string, message: PodMessage) => sent.push(message),
  } as unknown as Around;
  const pod = new Pod(around, {
    now: () => now,
    kept: (_, record) => kept.push(record),
    changed: () => {},
  });
  now = pod.road.into(0, 100) * 1000;
  /** Lets so many seconds pass with the player so many metres to the side of the first whale. */
  const pass = (seconds: number, aside = 15) => {
    for (let s = 0; s < seconds; s++) {
      now += 1000;
      const at = pod.road.at(pod.seconds);
      const first = at && pod.road.whales(at)[0];
      if (first) {
        seat.placed.x = first.x - Math.cos(first.facing) * -aside;
        seat.placed.z = first.z + Math.sin(first.facing) * -aside;
      }
      pod.tick();
    }
  };
  return { pod, seat, kept, sent, pass };
}

describe('keeping the travelling whales company', () => {
  it('counts whole minutes beside them on a boat, and saves each', () => {
    const { pod, seat, kept, sent, pass } = roomOf();
    pod.arrived(seat);
    expect(sent).toEqual([{ minutes: 0 }]);
    pass(125);
    expect(pod.minutes(seat)).toBe(2);
    expect(kept.map(({ quest, count }) => [quest, count])).toEqual([
      [POD_RECORD, 1],
      [POD_RECORD, 2],
    ]);
    expect(sent.at(-1)).toEqual({ minutes: 2, passed: true });
  });

  it('counts nothing far off, on foot, or while they are away', () => {
    const { pod, seat, kept, pass } = roomOf();
    pod.arrived(seat);
    pass(90, 200);
    seat.aboard = undefined;
    pass(90);
    seat.aboard = { ownerId: 'a' } as never;
    pod.choose(undefined, { crossing: 0, into: pod.road.takes + 5 });
    pass(90);
    expect(kept).toHaveLength(0);
  });

  it('goes on from what was saved', () => {
    const { pod, seat, pass } = roomOf();
    pod.arrived(seat, [{ quest: POD_RECORD, count: 7 } as QuestRecord]);
    pass(62);
    expect(pod.minutes(seat)).toBe(8);
  });

  it('has its fish wait in the wake alone, and none for a great fish or a closed water', () => {
    const { pod } = roomOf();
    const at = pod.road.at(pod.seconds);
    if (!at) throw new Error('They are gone');
    const { x, z } = pod.road.spot(at.crossing, at.metres - 30);
    const sea = { area: 'open-sea' } as const;
    expect(pod.visitors(sea, x, z)).toEqual(POD.fish);
    expect(pod.water(sea, x, z).wait).toBeLessThan(1);
    expect(pod.visitors(sea, x + 80, z + 80)).toEqual([]);
    expect(pod.visitors({ area: 'lanternquay' }, x, z)).toEqual([]);
    expect(pod.visitors({ ...sea, lone: true }, x, z)).toEqual([]);
  });
});
