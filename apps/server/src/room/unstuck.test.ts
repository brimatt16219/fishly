import { STUCK_WAIT_SECONDS } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { stuckLanding, Unstuck, type UnstuckHost } from './Unstuck.ts';

const placeOf = ({ x }: { x: number }) => (x < 100 ? 'home' : x < 200 ? 'far' : undefined);

describe('the landing for somebody stuck', () => {
  const home = { x: 0, z: 0 };
  const far = { x: 150, z: 0 };

  it('is on the island they stand on, though another is nearer', () => {
    expect(stuckLanding({ x: 99, z: 0 }, [home, far], placeOf)).toBe(home);
  });

  it('is the nearest of all where their island has none, or they are on none', () => {
    expect(stuckLanding({ x: 260, z: 0 }, [home, far], placeOf)).toBe(far);
    expect(stuckLanding({ x: 120, z: 0 }, [home], placeOf)).toBe(home);
  });
});

let players = 0;

function world(how: Partial<UnstuckHost> = {}, extra: Partial<Seat> = {}) {
  const put: { x: number; z: number }[] = [];
  const told: object[] = [];
  let now = 1_000_000;
  players += 1;
  const seat = { id: `p${players}`, host: { busy: false }, ...extra } as unknown as Seat;
  const host: UnstuckHost = {
    isTrading: () => false,
    isFighting: () => false,
    isCarried: () => false,
    toHallDoor: () => false,
    roomOf: () => undefined,
    wayOut: () => undefined,
    landing: () => ({ x: 1, z: 2 }),
    put: (_, spot) => put.push(spot),
    ...how,
  };
  const room = { send: (_: Seat, __: string, message: object) => told.push(message) };
  const unstuck = new Unstuck(room as unknown as Around, host, () => now);
  return {
    put,
    told,
    ask: () => unstuck.receive(seat),
    wait: (seconds: number) => {
      now += seconds * 1000;
    },
  };
}

describe('"I am stuck"', () => {
  it('puts a player at the landing, and then not again for a while', () => {
    const { ask, wait, put, told } = world();
    ask();
    wait(10);
    ask();
    expect(put).toEqual([{ x: 1, z: 2 }]);
    expect(told[1]).toEqual({
      type: 'refused',
      problem: 'wait',
      seconds: STUCK_WAIT_SECONDS - 10,
    });
    wait(STUCK_WAIT_SECONDS);
    ask();
    expect(put).toHaveLength(2);
  });

  it('never takes anybody out of a fight, a trade, a fish on the line or a boat', () => {
    const cases: [string, Partial<UnstuckHost>, Partial<Seat>][] = [
      ['fight', { isFighting: () => true }, {}],
      ['trading', { isTrading: () => true }, {}],
      ['fishing', {}, { host: { busy: true } as Seat['host'] }],
      ['aboard', {}, { aboard: { ownerId: 'x' } as Seat['aboard'] }],
      ['away', { isCarried: () => true }, {}],
    ];
    for (const [problem, how, extra] of cases) {
      const { ask, put, told } = world(how, extra);
      ask();
      expect(told).toEqual([{ type: 'refused', problem }]);
      expect(put).toEqual([]);
    }
  });

  it('leaves a room only by a door that is open, and a refusal costs no wait', () => {
    let open = false;
    const { ask, put, told } = world({
      roomOf: () => 'cellar',
      wayOut: () => (open ? { x: 5, z: 5 } : undefined),
    });
    ask();
    open = true;
    ask();
    expect(told).toEqual([{ type: 'refused', problem: 'shut' }, { type: 'moved' }]);
    expect(put).toEqual([{ x: 5, z: 5 }]);
  });
});
