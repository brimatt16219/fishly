import { HANDS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type Nudged, ROOM } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import type { Around } from './around.ts';
import { Hands } from './Hands.ts';
import type { Seat } from './IslandRoom.ts';

const MINUTE = 60_000;
const water: Water = {
  area: 'open-sea',
  habitat: 'channels',
  time: 'day',
  weather: 'clear',
  season: 'spring',
};

function table(name: string) {
  let now = 1_000_000;
  const seat = { id: `${name}-page`, playerId: name } as unknown as Seat;
  const other = { id: `${name}-friend`, playerId: `${name}-2` } as unknown as Seat;
  const sent: { to: string; nudged: Nudged }[] = [];
  const warmed: string[] = [];
  const room = {
    content: CONTENT,
    seats: () => [seat, other],
    apart: () => false,
    send: (to: Seat, channel: string, nudged: Nudged) => {
      if (channel === ROOM.nudged) sent.push({ to: to.id, nudged });
    },
  } as unknown as Around;
  const hands = new Hands(
    room,
    ({ id }) => warmed.push(id),
    () => now,
  );
  const nudge = (fishId: string) => {
    sent.length = 0;
    hands.holds(seat.id, fishId, 8);
    hands.nudge(seat);
    return sent.find(({ to }) => to === seat.id)?.nudged.help;
  };
  const wait = (milliseconds: number): void => {
    now += milliseconds;
  };
  return { seat, other, sent, warmed, hands, nudge, wait };
}

describe('a fish in the hands', () => {
  it('does its act once for each time it is held up, for all to see', () => {
    const { seat, other, sent, hands } = table('puffer');
    hands.nudge(seat);
    expect(sent).toEqual([]);
    hands.holds(seat.id, 'caltrop-puffer', 8);
    hands.nudge(seat);
    const nudged = { playerId: seat.id, act: 'puff' };
    expect(sent).toEqual([
      { to: other.id, nudged },
      { to: seat.id, nudged },
    ]);
    hands.nudge(seat);
    expect(sent).toHaveLength(2);
  });

  it('does nothing once it is put away, and nothing if it is a fish that does nothing', () => {
    const { seat, sent, hands, wait } = table('late');
    hands.holds(seat.id, 'caltrop-puffer', 8);
    wait(9000);
    hands.nudge(seat);
    hands.holds(seat.id, 'dock-sprat', 8);
    hands.nudge(seat);
    expect(sent).toEqual([]);
  });

  it('helps with one cast, and rests, in every room of the server', () => {
    const { hands, seat, nudge, wait } = table('early');
    expect(nudge('cockcrow')).toBe('given');
    expect(hands.water(seat.id, water)).toEqual({ wait: HANDS.hurry });
    expect(hands.water(seat.id, { ...water, wait: 0.6 }).wait).toBeCloseTo(0.6 * HANDS.hurry);
    hands.cast(seat.id);
    expect(hands.water(seat.id, water)).toEqual({});
    expect(nudge('reveille')).toBe('rests');
    // Another page of the same player, in another room.
    expect(table('early').nudge('cockcrow')).toBe('rests');
    wait(HANDS.rests.hurry * MINUTE);
    expect(nudge('cockcrow')).toBe('given');
    wait(HANDS.waits * 1000);
    expect(hands.water(seat.id, water)).toEqual({});
  });

  it('brings luck for a while, over whatever casts, and warmth at once', () => {
    const { hands, seat, warmed, nudge, wait } = table('lucky');
    nudge('fortune-fin');
    hands.cast(seat.id);
    expect(hands.water(seat.id, water)).toEqual({ temporaryLuck: HANDS.luck.times });
    wait(HANDS.luck.seconds * 1000);
    expect(hands.water(seat.id, water)).toEqual({});
    nudge('footwarmer');
    expect(warmed).toEqual([seat.id]);
  });

  it('asks somebody greater along, to the water where they live and nowhere else', () => {
    const { hands, seat, nudge } = table('asking');
    nudge('ropeback-mackerel');
    const comes = [{ fishId: 'moonbell-opah', chance: HANDS.fetch }];
    expect(hands.water(seat.id, water)).toEqual({ comes });
    expect(hands.water(seat.id, { ...water, area: 'lanternquay', habitat: 'harbour' })).toEqual({});
  });
});
