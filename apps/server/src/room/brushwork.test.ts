import { BRUSHWORK } from '@fishly/content';
import type { MidwayMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Brushwork } from './Brushwork.ts';
import type { Seat } from './IslandRoom.ts';

const { squares, slots, strokes, pause, rests, swims, first } = BRUSHWORK;
type Told = Extract<MidwayMessage, { type: 'cove' }>;

function room() {
  const time = { now: 1000, hour: 12 };
  const said: { id: string; message: MidwayMessage }[] = [];
  const did: string[] = [];
  const seat = (id: string) =>
    ({ id, placed: { x: BRUSHWORK.x, z: BRUSHWORK.z + 12 } }) as unknown as Seat;
  const [a, b] = [seat('a'), seat('b')];
  const cove = new Brushwork(
    {
      seats: () => [a, b],
      send: ({ id }: Seat, _: string, message: MidwayMessage) => said.push({ id, message }),
    } as unknown as Around,
    {
      now: () => time.now,
      hour: () => time.hour,
      roll: () => 0,
      did: ({ id }, act) => did.push(`${id} ${act}`),
    },
  );
  const goes = (who: Seat, spot: { x: number; z: number } | undefined) =>
    Object.assign(who, { placed: spot });
  const wait = (seconds: number) => {
    time.now += seconds;
    cove.tick();
  };
  const last = () => said.filter(({ message }) => message.type === 'cove').at(-1)?.message as Told;
  cove.tick();
  return { cove, a, b, goes, wait, last, said, did, time };
}
const quiet = { area: BRUSHWORK.area, habitat: BRUSHWORK.quiet };

describe('Brushwork Cove in the room', () => {
  it('counts a bone for everybody who brushed for it', () => {
    const { cove, a, b, goes, wait, last, did } = room();
    expect(cove.brush(a)).toBe('away');
    goes(a, squares[0]);
    goes(b, squares[0]);
    for (let i = 0; i < strokes; i++) {
      expect(cove.brush(i === 0 ? b : a)).toBeUndefined();
      wait(pause);
    }
    expect(did.sort()).toEqual(['a bone', 'b bone']);
    expect(last().found).toEqual([2, 1, 1, 1]);
    expect(last().squares[0]).toBe(-1);
    expect(cove.brush(a)).toBe('settles');
    wait(rests);
    expect(last().squares[0]).toBe(0);
  });

  it('takes no more strokes than a hand can do', () => {
    const { cove, a, goes, last } = room();
    goes(a, squares[1]);
    for (let i = 0; i < 9; i++) cove.brush(a);
    expect(last().squares[1]).toBe(1);
  });

  it('has what lies on the table swim at night, and tells all who are there', () => {
    const { cove, a, goes, wait, last, did, time } = room();
    expect(cove.water(quiet)).toBe(quiet);
    time.hour = 21;
    wait(1);
    expect(last().beast).toEqual(first);
    expect(did).toEqual(['a beast', 'b beast']);
    expect(cove.water(quiet).habitat).toBe('wrong-beast');
    goes(a, slots[0]);
    expect(cove.lay(a)).toBe('lone');
    cove.force();
    // Three bones that are not the body's own, turned until all are of the second animal.
    [1, 0, 3, 2].forEach((times, slot) => {
      goes(a, slots[slot]);
      for (let i = 0; i < times; i++) expect(cove.lay(a)).toBeUndefined();
    });
    expect(last().beast).toBeUndefined();
    expect(cove.water(quiet)).toBe(quiet);
    wait(swims.dives);
    expect(last().beast).toEqual([1, 1, 1, 1]);
    expect(cove.water(quiet).habitat).toBe('right-beast');
  });

  it('leaves it swimming for a while to somebody else who fishes there', () => {
    const { cove, a, b, goes, wait, last, time } = room();
    time.hour = 21;
    wait(1);
    cove.force();
    // Their own line keeps nobody from the table.
    cove.water(quiet, a);
    goes(a, slots[0]);
    cove.water(quiet, b);
    expect(cove.lay(a)).toBe('fished');
    expect(last().beast).toEqual(first);
    wait(swims.stays);
    expect(cove.lay(a)).toBeUndefined();
    expect(last().beast).toBeUndefined();
  });

  it('is not held under by somebody who lays it again and again', () => {
    const { cove, a, goes, wait, last, time } = room();
    time.hour = 21;
    wait(1);
    cove.force();
    goes(a, slots[0]);
    for (let i = 0; i <= swims.most; i++) {
      expect(cove.lay(a)).toBeUndefined();
      if (i < swims.most) expect(last().beast).toBeUndefined();
      wait(1);
      if (last().beast) break;
    }
    expect(last().beast).toBeDefined();
  });

  it('lies mixed again in the morning', () => {
    const { cove, wait, last, time } = room();
    time.hour = 21;
    wait(1);
    cove.force();
    time.hour = 6;
    wait(1);
    expect(last()).toMatchObject({ found: [1, 1, 1, 1], laid: first });
    expect(last().beast).toBeUndefined();
  });
});
